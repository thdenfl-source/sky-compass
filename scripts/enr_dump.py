#!/usr/bin/env python3
"""임시 — eAIP ENR 페이지(2 · 3 · 4 · 5)와 목차를 내려받고, 기상청 API 허브 해상 자료 주소를 시험한다."""
import datetime as dt, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aip_scrape as A

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
log = []
# ── 기상청 해상 자료 시험(키는 적지 않는다) ─────────────────────────
key = os.environ.get("KMA_AUTHKEY", "")
log.append(f"KMA key {'있음' if key else '없음'}")
if key:
    os.makedirs(f"{out}/kma", exist_ok=True)
    now = dt.datetime.utcnow() + dt.timedelta(hours=9)
    tm = now.strftime("%Y%m%d%H00")
    tries = {
        "wrn_now_data": f"wrn_now_data.php?fe=f&tm=&disp=0&help=1",
        "wrn_now_data_new": f"wrn_now_data_new.php?fe=f&tm=&disp=0&help=1",
        "wrn_reg": f"wrn_reg.php?tmfc=0&disp=0&help=1",
        "kma_buoy": f"kma_buoy.php?tm={tm}&stn=0&help=1",
        "kma_buoy2": f"kma_buoy2.php?tm={tm}&stn=0&help=1",
        "kma_lhaws2": f"kma_lhaws2.php?tm={tm}&stn=0&help=1",
        "sea_obs": f"sea_obs.php?tm={tm}&stn=0&help=1",
        "stn_inf_buoy": f"stn_inf.php?inf=BUOY&stn=&tm=&help=1",
        "stn_inf_lh": f"stn_inf.php?inf=LH&stn=&tm=&help=1",
    }
    for name, q in tries.items():
        u = "https://apihub.kma.go.kr/api/typ01/url/" + q + "&authKey=" + key
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "navaid-probe/1.0"})
            with urllib.request.urlopen(req, timeout=40) as r:
                b = r.read()
            t = b.decode("euc-kr", "replace") if b[:200].count(b"\xb0") else b.decode("utf-8", "replace")
            t = t.replace(key, "KEY")
            open(f"{out}/kma/{name}.txt", "w", encoding="utf-8").write(t[:60000])
            log.append(f"kma {name} ok {len(b)}")
        except Exception as e:  # noqa: BLE001
            log.append(f"kma {name} fail {str(e).replace(key, 'KEY')[:200]}")
        time.sleep(1)
# ── eAIP ENR ───────────────────────────────────────────────────────
cli = A.Client(pause=1.5)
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
menu = cli.get(f"{base}/KR-menu-en-GB.html")
open(f"{out}/KR-menu-en-GB.html", "w", encoding="utf-8").write(menu)
pages = []
for m in re.finditer(r"KR-(ENR-[\d.]+|GEN-3\.[\d.]+)-en-GB\.html", menu):
    if m.group(0) not in pages:
        pages.append(m.group(0))
log.append(f"eff {eff} next {nxt} pages {' '.join(pages)}")
for p in pages:
    if not re.match(r"KR-ENR-[2345]\.", p):
        continue
    try:
        h = cli.get(f"{base}/{p}")
        open(f"{out}/{p}", "w", encoding="utf-8").write(h)
        log.append(f"{p} ok {len(h)}")
    except Exception as e:  # noqa: BLE001
        log.append(f"{p} fail {e!r}")
open(f"{out}/log.txt", "w").write("\n".join(log) + "\n")
print("\n".join(log))
