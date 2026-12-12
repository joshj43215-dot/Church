import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, readdir, rename, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceItems = [
  "src",
  "public",
  "scripts",
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "tsconfig.json",
  "eslint.config.mjs",
  "postcss.config.mjs",
  "next-env.d.ts",
];

export function getBackupRoot() {
  return process.env.BUILD_BACKUP_DIR || path.join(os.homedir(), "Developer", "church-website-build-backups");
}

function stamp() {
  const date = new Date();
  const part = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${part(date.getMonth() + 1)}${part(date.getDate())}-${part(date.getHours())}${part(date.getMinutes())}${part(date.getSeconds())}`;
}

function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return "";
  }
}

async function copyIfPresent(source, destination) {
  if (!existsSync(source)) return;
  await cp(source, destination, { recursive: true, force: true });
}

async function trimBackups(backupRoot, keep) {
  const entries = await readdir(backupRoot, { withFileTypes: true });
  const ids = entries
    .filter((entry) => entry.isDirectory() && /^\d{8}-\d{6}$/.test(entry.name))
    .map((entry) => entry.name)
    .sort()
    .reverse();

  for (const id of ids.slice(keep)) {
    await rm(path.join(backupRoot, id), { recursive: true, force: true });
  }
}

export async function createBackup({ quiet = false } = {}) {
  const backupRoot = getBackupRoot();
  const id = stamp();
  const destination = path.join(backupRoot, id);

  await mkdir(path.join(destination, "build"), { recursive: true });
  await mkdir(path.join(destination, "source"), { recursive: true });
  await mkdir(path.join(destination, "git"), { recursive: true });

  await copyIfPresent(path.join(root, ".next"), path.join(destination, "build", ".next"));

  for (const item of sourceItems) {
    await copyIfPresent(path.join(root, item), path.join(destination, "source", item));
  }

  await writeFile(path.join(destination, "git", "HEAD.txt"), git(["log", "-1", "--format=%H%n%ad%n%s", "--date=iso-strict"]));
  await writeFile(path.join(destination, "git", "status.txt"), git(["status", "--porcelain=v1", "-uall"]));
  await writeFile(path.join(destination, "git", "tracked.patch"), git(["diff", "--binary"]));
  await writeFile(path.join(destination, "git", "staged.patch"), git(["diff", "--cached", "--binary"]));

  await writeFile(
    path.join(destination, "manifest.json"),
    `${JSON.stringify(
      {
        id,
        createdAt: new Date().toISOString(),
        root,
        node: process.version,
        head: git(["rev-parse", "HEAD"]).trim(),
        includes: [".next", ...sourceItems, "git metadata"],
        excludes: [".env.local", "node_modules", "desktop-mac/.build"],
      },
      null,
      2,
    )}\n`,
  );

  const latestTemp = path.join(backupRoot, `latest.${id}.tmp`);
  await writeFile(latestTemp, `${id}\n`);
  await rename(latestTemp, path.join(backupRoot, "latest.txt"));

  const latestLink = path.join(backupRoot, "latest");
  await rm(latestLink, { force: true });
  await symlink(destination, latestLink, "dir");

  await trimBackups(backupRoot, 20);

  if (!quiet) console.log(`Backup: ${destination}`);
  return destination;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createBackup().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
