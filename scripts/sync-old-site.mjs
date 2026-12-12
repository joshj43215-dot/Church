#!/usr/bin/env node
/**
 * Safe auto-sync from stbenedictmission.org -> this site.
 * - Downloads NEW newsletter PDFs locally and adds missing newsletter issues.
 * - Downloads NEW images found on old gallery page and appends missing gallery items.
 * - Checks other old-site pages for changes and writes a report (NO text overwrite).
 * - If content changed: backs up, writes local content, patches Supabase, rebuilds/restarts.
 *
 * Safe mode by default: never rewrites existing text/copy.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const CONTENT_PATH = path.join(ROOT, "src/content/site-content.json");
const REPORT_DIR = path.join(ROOT, "data-sync-reports");
const NEWS_DIR = path.join(ROOT, "public/newsletters");
const GALLERY_DIR = path.join(ROOT, "public/images/synced");
const STATE_PATH = path.join(REPORT_DIR, "state.json");
const OLD = "https://stbenedictmission.org";

const PAGES_TO_WATCH = [
  ["/", "home"],
  ["/news-letter-mass-times.html", "newsletter"],
  ["/events.html", "events"],
  ["/gallery.html", "gallery"],
  ["/administration.html", "administration"],
  ["/committee.html", "downloads"],
  ["/safe-guarding.html", "safeguarding"],
  ["/contact%20us.html", "contact"],
  ["/church-group/catechism.html", "group-catechism"],
  ["/church-group/choir.html", "group-choir"],
  ["/church-group/cml.html", "group-cml"],
  ["/church-group/smym.html", "group-smym"],
];

function log(...a){ console.log(`[sync ${new Date().toISOString()}]`, ...a); }
function hash(s){ return createHash("sha256").update(s).digest("hex"); }

async function readJson(p, fallback){ try { return JSON.parse(await readFile(p,"utf8")); } catch { return fallback; } }
async function ensureDir(p){ await mkdir(p,{recursive:true}); }

async function loadEnv(){
  try{
    const raw=await readFile(path.join(ROOT,'.env.local'),'utf8');
    for(const line of raw.split(/\r?\n/)){
      const t=line.trim(); if(!t||t.startsWith('#')) continue;
      const i=t.indexOf('='); if(i<0) continue;
      const k=t.slice(0,i).trim(); let v=t.slice(i+1).trim();
      if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) v=v.slice(1,-1);
      if(k && process.env[k]===undefined) process.env[k]=v;
    }
  }catch{}
}

async function fetchText(url){
  for(let attempt=1; attempt<=3; attempt++){
    const res=await fetch(url,{headers:{'user-agent':'stbenedict-sync/1.0'}});
    if(res.status===429 && attempt<3){ await new Promise(r=>setTimeout(r, 1500*attempt)); continue; }
    if(!res.ok) throw new Error(`${res.status} ${url}`);
    return await res.text();
  }
}

async function download(url, dest){
  try{ await stat(dest); return false; }catch{} // exists
  const res=await fetch(url,{headers:{'user-agent':'stbenedict-sync/1.0'}});
  if(!res.ok) throw new Error(`download ${res.status} ${url}`);
  const buf=Buffer.from(await res.arrayBuffer());
  await ensureDir(path.dirname(dest));
  await writeFile(dest, buf);
  return true;
}

function decodeHtml(s){ return s.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g,' '); }

function parseNewsletterIssues(html){
  // one.com pages put href after class/style attrs
  const re=/<a\b[^>]*href="(\/onewebmedia\/[^"]+\.pdf)"[^>]*>\s*([^<]+?)\s*<\/a>/gi;
  const out=[]; let m;
  while((m=re.exec(html))){
    const hrefPath=decodeHtml(m[1]);
    const label=m[2].replace(/\s+/g,' ').trim();
    const yearMatch=label.match(/\b(20\d{2})\b/);
    if(!yearMatch) continue;
    const year=yearMatch[1];
    const fileName=decodeURIComponent(path.basename(hrefPath)).replace(/[^A-Za-z0-9._ -]+/g,'').replace(/\s+/g,' ').trim();
    out.push({label, year, remoteUrl: OLD + hrefPath, fileName});
  }
  // dedupe by label+year
  const seen=new Set();
  return out.filter(i=>{const k=i.year+'|'+i.label; if(seen.has(k)) return false; seen.add(k); return true;});
}

function monthIndex(label){
  const m=label.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})/i);
  const names=["January","February","March","April","May","June","July","August","September","October","November","December"];
  if(!m) return 999;
  return names.indexOf(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase())*40 + parseInt(m[2],10);
}

async function syncNewsletters(content, state, report){
  const html=await fetchText(OLD+"/news-letter-mass-times.html");
  const issues=parseNewsletterIssues(html);
  report.newslettersFound=issues.length;
  let downloaded=0, added=0;
  await ensureDir(NEWS_DIR);

  // download new PDFs
  for(const issue of issues){
    const dest=path.join(NEWS_DIR, issue.fileName);
    try{ if(await download(issue.remoteUrl, dest)) { downloaded++; report.downloadedPdfs.push(issue.fileName); } }
    catch(e){ report.warnings.push(`pdf ${issue.label}: ${e.message}`); }
  }

  // update content.pages.newsletter.years (add missing issues only)
  const nl=content.pages?.newsletter;
  if(!nl || !Array.isArray(nl.years)) { report.warnings.push('newsletter content structure missing'); return {downloaded,added}; }
  const byYear=new Map(nl.years.map(y=>[y.year,y]));
  for(const issue of issues){
    let y=byYear.get(issue.year);
    if(!y){
      y={id:`year-${issue.year}`, year:issue.year, issues:[]};
      nl.years.push(y); byYear.set(issue.year,y); report.warnings.push(`created year ${issue.year}`);
    }
    const existing=y.issues.find(i=>i.label===issue.label);
    const localHref=`/newsletters/${issue.fileName}`;
    if(existing){
      // safe: point existing issue to local copy if we have it (no text rewrite)
      const dest=path.join(NEWS_DIR, issue.fileName);
      try{ await stat(dest); if(existing.href!==localHref){ existing.href=localHref; added++; } }catch{}
      continue;
    }
    const id=`nl-${issue.year}-${String(y.issues.length+1).padStart(3,'0')}-${monthIndex(issue.label)}`;
    y.issues.push({id, href: localHref, label: issue.label});
    added++; addedThisRun++;
  }
  // sort issues within year by month/day desc? old site lists chronologically; keep ascending by date
  for(const y of nl.years){
    y.issues.sort((a,b)=>monthIndex(a.label)-monthIndex(b.label));
  }
  // sort years desc
  nl.years.sort((a,b)=>Number(b.year)-Number(a.year));
  return {downloaded, added};
}

function extractImageUrls(html){
  const re=/https:\/\/impro\.usercontent\.one[^"'\s)]+/g;
  const set=new Set(); let m; while((m=re.exec(html))) set.add(m[0].replace(/&amp;/g,'&'));
  return [...set];
}

async function syncGalleryImages(content, report){
  // Safe: download new images referenced on old gallery page into public/images/synced/
  // and append ONLY new items, capped, no text rewrites/removals/reordering of existing.
  let html=''; try{ html=await fetchText(OLD+'/gallery.html'); }catch(e){ report.warnings.push('gallery fetch: '+e.message); return {downloaded:0,added:0}; }
  const urls=extractImageUrls(html).filter(u=>/resize=1200|sourceContentType=image/i.test(u));
  let downloaded=0, added=0;
  await ensureDir(GALLERY_DIR);
  const albums = content.pages?.gallery?.albums;
  if(!Array.isArray(albums)) return {downloaded:0,added:0};
  const existingSrcs = new Set(albums.map(a=>a?.image?.src).filter(Boolean));
  const existingIds = new Set(albums.map(a=>a?.id).filter(Boolean));
  const MAX_SYNCED_TOTAL = 12;
  const MAX_ADD_PER_RUN = 6;
  let syncedCount = albums.filter(a=>String(a?.id||'').startsWith('synced-')).length;

  for(const url of urls){
    const clean=url.split('?')[0];
    const base=decodeURIComponent(path.basename(clean)).replace(/[^A-Za-z0-9._-]+/g,'-').slice(-80) || 'image.jpg';
    if(/logo|icon|banner|bg|background|sprite|screenshot|community|whatsapp-image/i.test(base)) continue;
    const dest=path.join(GALLERY_DIR, base);
    const localSrc=`/images/synced/${base}`;
    try{ if(await download(url, dest)) { downloaded++; report.downloadedImages.push(base); } }
    catch(e){ continue; }

    if(existingSrcs.has(localSrc) || existingSrcs.has(url)) continue;
    if([...existingSrcs].some(s=>typeof s==='string' && s.endsWith('/'+base))) continue;
    if(added >= MAX_ADD_PER_RUN) continue;
    if(syncedCount >= MAX_SYNCED_TOTAL) break;

    let idBase = 'synced-' + base.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
    let id=idBase, n=2; while(existingIds.has(id)) { id=idBase+'-'+n++; }
    existingIds.add(id); existingSrcs.add(localSrc);
    albums.push({
      id,
      href: OLD + '/gallery.html',
      image: { alt: 'Photo from parish gallery', src: localSrc },
      title: 'Photo from parish gallery'
    });
    added++; syncedCount++;
  }
  if(downloaded>0) report.notes.push(`Gallery images downloaded to public/images/synced/ (${downloaded} new). Added ${added} new gallery item(s) (capped).`);
  return {downloaded, added};
}

async function checkPages(state, report){
  const prev=state.pageHashes||{};
  const next={...prev};
  for(const [p,name] of PAGES_TO_WATCH){
    try{
      await new Promise(r=>setTimeout(r, 500));
      const html=await fetchText(OLD+p);
      const h=hash(html);
      next[name]=h;
      if(prev[name] && prev[name]!==h) report.changedPages.push(name+' ('+p+')');
      if(!prev[name]) report.notes.push('first-seen '+name);
    }catch(e){ report.warnings.push(`watch ${name}: ${e.message}`); }
  }
  state.pageHashes=next;
}

async function patchSupabase(content, report){
  const base=(process.env.NEXT_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'');
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secret=process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_PASSWORD;
  if(!base||!key||!secret){ report.warnings.push('supabase not configured - local only'); return false; }
  const headers={apikey:key,Authorization:'Bearer '+key,'x-admin-secret':secret,'Content-Type':'application/json',Prefer:'return=minimal'};
  const res=await fetch(base+'/rest/v1/site_content?id=eq.main',{method:'PATCH',headers,body:JSON.stringify({content,updated_at:new Date().toISOString()})});
  report.supabaseStatus=res.status;
  return res.ok;
}

async function backup(content){
  const ts=new Date().toISOString().replace(/[:.]/g,'-');
  const dir=path.join('/Users/joshjophin/Desktop/church-website-build-backups', 'autosync-'+ts);
  await ensureDir(dir);
  await writeFile(path.join(dir,'site-content.json'), JSON.stringify(content,null,2));
  return dir;
}

function rebuildIfRunning(){
  // rebuild+restart local prod (site is served from this machine)
  const b=spawnSync('npm',['run','build'],{cwd:ROOT,stdio:'inherit',timeout:15*60*1000});
  if(b.status!==0) return false;
  // restart next on 3001
  const lsof=spawnSync('lsof',['-ti','tcp:3001'],{encoding:'utf8'});
  for(const pid of (lsof.stdout||'').trim().split(/\s+/).filter(Boolean)){
    const cmd=spawnSync('ps',['-p',pid,'-o','command='],{encoding:'utf8'}).stdout||'';
    const cwd=spawnSync('lsof',['-a','-p',pid,'-d','cwd','-Fn'],{encoding:'utf8'}).stdout||'';
    if(cmd.includes('next-server') && cwd.includes('Developer/church-website')){
      try{ process.kill(Number(pid),'SIGTERM'); }catch{}
    }
  }
  spawnSync('sleep',['2']);
  const out=spawnSync('bash',['-lc','PORT=3001 nohup npm run start -- -p 3001 > /tmp/church-next-3001.log 2>&1 & echo started'],{cwd:ROOT,encoding:'utf8'});
  return true;
}

async function main(){
  await loadEnv();
  await ensureDir(REPORT_DIR);
  const state=await readJson(STATE_PATH,{pageHashes:{}});
  const content=await readJson(CONTENT_PATH);
  const report={time:new Date().toISOString(), downloadedPdfs:[], downloadedImages:[], changedPages:[], warnings:[], notes:[], newslettersFound:0, addedIssues:0, addedImages:0, supabaseStatus:null, rebuilt:false};

  await checkPages(state, report).catch(e=>report.warnings.push('checkPages '+e.message));
  const nl=await syncNewsletters(content,state,report).catch(e=>{report.warnings.push('newsletter '+e.message); return {downloaded:0,added:0};});
  report.addedIssues=nl.added;
  const gal=await syncGalleryImages(content,report).catch(e=>{report.warnings.push('gallery '+e.message); return {downloaded:0,added:0};});
  report.addedImages=gal.added;
  report.downloadedGalleryImages=gal.downloaded;

  const changed = nl.added>0 || nl.downloaded>0 || gal.added>0; // only content-changing imports trigger rebuild
  if(changed){
    report.backupDir=await backup(content);
    await writeFile(CONTENT_PATH, JSON.stringify(content,null,2)+'\n','utf8');
    await patchSupabase(content, report).catch(e=>report.warnings.push('supabase '+e.message));
    report.rebuilt=rebuildIfRunning();
  } else {
    report.notes.push('no new newsletter/issues to import; text not rewritten');
  }

  state.lastRun=report.time;
  await writeFile(STATE_PATH, JSON.stringify(state,null,2)+'\n');
  const reportPath=path.join(REPORT_DIR, `report-${report.time.replace(/[:.]/g,'-')}.json`);
  await writeFile(reportPath, JSON.stringify(report,null,2)+'\n');
  log('done. changed=',changed,'addedIssues=',report.addedIssues,'downloadedPdfs=',report.downloadedPdfs.length,'changedPages=',report.changedPages.length);
  log('report:',reportPath);
}
main().catch(e=>{ console.error(e); process.exit(1); });
