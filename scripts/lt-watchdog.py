#!/usr/bin/env python3
"""Keep the public localtunnel (stbenedict-saltley.loca.lt -> :3001) alive.

Checks the public URL every 20s. If the local site (:3001) is down it
restarts the Next.js production server first; then, after 2 consecutive
public failures, it kills any stale tunnel processes and restarts
localtunnel (directly via node, no npm), retrying until the reserved
subdomain is granted again.
Run: nohup python3 scripts/lt-watchdog.py > /tmp/church-lt-watchdog.log 2>&1 &
"""
import glob
import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.request

PUBLIC = "https://stbenedict-saltley.loca.lt/"
LOCAL = "http://127.0.0.1:3001/"
ROOT = "/Users/joshjophin/Developer/church-website"
LT_CANDIDATES = [
    "/Users/joshjophin/Developer/.lt/node_modules/localtunnel/bin/lt.js",
    "/private/var/folders/97/04bf8q554fl612xh2w_lvvch0000gn/T/opencode/"
    "npm-cache-lt/_npx/75ac80b86e83d4a2/node_modules/localtunnel/bin/lt.js",
]
# launchd gives jobs a minimal PATH without node; resolve it explicitly so
# spawning the tunnel client cannot crash this watchdog (which would make
# launchd restart it, killing any healthy tunnel in the process).
NODE_BIN = shutil.which("node") or next(
    (p for p in ("/usr/local/bin/node", "/opt/homebrew/bin/node") if os.path.exists(p)),
    "node",
)
LOG = "/tmp/church-lt-watchdog.log"
NEXT_LOG = "/tmp/church-next-3001.log"


def log(msg):
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {msg}"
    print(line, flush=True)
    try:
        with open(LOG, "a") as f:
            f.write(line + "\n")
    except OSError:
        pass


def check(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "lt-watchdog"})
        with urllib.request.urlopen(req, timeout=12) as r:
            return r.status
    except Exception:
        return 0


def find_lt_js():
    for candidate in LT_CANDIDATES:
        if os.path.exists(candidate):
            return candidate
    patterns = [
        "/private/var/folders/*/T/opencode/**/localtunnel/bin/lt.js",
        os.path.expanduser("~/.npm/_npx/**/localtunnel/bin/lt.js"),
    ]
    found = []
    for pattern in patterns:
        found.extend(glob.glob(pattern, recursive=True))
    if not found:
        return None
    found.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return found[0]


def start_next_server():
    """(Re)start the production Next server on :3001; True once it answers."""
    log("local site down - restarting Next server on :3001")
    try:
        out = open(NEXT_LOG, "a")
        subprocess.Popen(
            ["npm", "run", "start", "--", "-p", "3001"],
            cwd=ROOT,
            stdout=out,
            stderr=subprocess.STDOUT,
            start_new_session=True,
        )
    except Exception as exc:  # noqa: BLE001 - watchdog must keep looping
        log(f"could not spawn Next server: {exc}")
        return False
    for _ in range(30):
        time.sleep(1)
        if check(LOCAL) == 200:
            log("local site healthy again")
            return True
    log("Next server did not come up within 30s")
    return False


def ensure_local():
    if check(LOCAL) == 200:
        return True
    return start_next_server()


def kill_tunnels():
    subprocess.run(["pkill", "-9", "-f", "localtunnel/bin/lt.js"], capture_output=True)
    subprocess.run(["pkill", "-9", "-f", "npm exec localtunnel"], capture_output=True)
    time.sleep(2)


def start_tunnel(lt_js):
    """Spawn localtunnel; return (proc, ok) once it reports our subdomain."""
    out = open("/tmp/church-lt-watchdog-tunnel.log", "w")
    try:
        proc = subprocess.Popen(
            [NODE_BIN, lt_js, "--port", "3001", "--subdomain", "stbenedict-saltley"],
            stdout=out,
            stderr=subprocess.STDOUT,
            start_new_session=True,
        )
    except OSError as exc:
        log(f"could not start tunnel: {exc}")
        return None, False
    for _ in range(15):
        time.sleep(1)
        try:
            txt = open("/tmp/church-lt-watchdog-tunnel.log").read()
        except OSError:
            txt = ""
        if "stbenedict-saltley.loca.lt" in txt:
            return proc, True
        if "your url is" in txt or proc.poll() is not None:
            break
    return proc, False


def restart():
    ensure_local()
    lt_js = find_lt_js()
    if not lt_js:
        log("ERROR: localtunnel lt.js not found in npm cache")
        return False
    kill_tunnels()
    for attempt in range(1, 21):
        ensure_local()
        proc, ok = start_tunnel(lt_js)
        log(f"restart attempt {attempt}: ok={ok} pid={getattr(proc, 'pid', None)}")
        if ok:
            time.sleep(3)
            if check(PUBLIC) == 200:
                log("public URL healthy again")
                return True
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except Exception:
            pass
        time.sleep(10)
    log("ERROR: could not reacquire subdomain after 20 attempts")
    return False


def main():
    log(f"watchdog started (lt.js={find_lt_js()})")
    fails = 0
    while True:
        code = check(PUBLIC)
        if code == 200:
            if fails:
                log("public URL recovered on its own")
            fails = 0
        else:
            fails += 1
            local = check(LOCAL)
            log(f"public check failed ({code}) #{fails}; local={local}")
            if fails >= 2:
                restart()
                fails = 0
        time.sleep(20)


if __name__ == "__main__":
    sys.exit(main())
