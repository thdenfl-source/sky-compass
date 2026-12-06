#!/usr/bin/env python3
"""임시 — 비행장 AD 2 TEXT(HTML)와 AD 2.22 이후의 그림(VFR 보고지점 그림 등)을 내려받는다."""
import datetime as dt, os, re, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aip_scrape as A

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
cli = A.Client(pause=1.5)
import time
_get0 = cli.get
def _get(path, tries=6):
    for k in range(tries):
        try:
            return _get0(path)
        except Exception as e:  # noqa: BLE001
            print(f"retry {k} {path} {e!r}", flush=True)
            cli.base = None
            time.sleep(30)
    raise RuntimeError("give up " + path)
cli.get = _get
eff, nxt = A.pick_airac(cli.get(f"{A.ROOT}/history-en-GB.html", tries=20), dt.date.today())
base = f"{A.ROOT}/{eff}-AIRAC/html/eAIP"
ads = A.menu_aerodromes(cli.get(f"{base}/KR-menu-en-GB.html"))
log = [f"eff {eff} next {nxt} ads {' '.join(ads)}"]
for icao in ads:
    try:
        h = cli.get(f"{base}/KR-AD-2.{icao}-en-GB.html")
    except Exception as e:  # noqa: BLE001
        log.append(f"{icao} html fail {e!r}"); continue
    open(f"{out}/KR-AD-2.{icao}-en-GB.html", "w", encoding="utf-8").write(h)
    i = h.find("AD 2.22")
    imgs = []
    for m in re.finditer(r'<img[^>]+src="([^"]+)"', h):
        src = m.group(1)
        if "application_pdf" in src or "/images/" in src:
            continue
        if m.start() < i and not re.search(r"vfr|report", src, re.I):
            continue
        if src not in imgs:
            imgs.append(src)
    os.makedirs(f"{out}/img/{icao}", exist_ok=True)
    for k, src in enumerate(imgs[:40]):
        p = urllib.parse.urlsplit(src)
        path = urllib.parse.quote(urllib.parse.unquote(p.path))
        name = f"{k:02d}_" + re.sub(r"[^\w.\-]+", "_", os.path.basename(urllib.parse.unquote(p.path)))
        try:
            if cli.n:
                import time; time.sleep(cli.pause)
            body = None
            for b in A.HOSTS:
                try:
                    import urllib.request
                    req = urllib.request.Request(b + path, headers={"User-Agent": A.UA})
                    with urllib.request.urlopen(req, timeout=60) as r:
                        body = r.read(); break
                except Exception as e:  # noqa: BLE001
                    err = e
            if body is None:
                raise err
            open(f"{out}/img/{icao}/{name}", "wb").write(body)
            log.append(f"{icao} img {name} {len(body)}")
        except Exception as e:  # noqa: BLE001
            log.append(f"{icao} img fail {src} {e!r}")
open(f"{out}/log.txt", "w").write("\n".join(log) + "\n")
print("\n".join(log))
