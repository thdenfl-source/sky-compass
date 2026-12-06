#!/usr/bin/env python3
"""임시 — 키 없이 받을 수 있는 해상 기상 자료(파고 모델 · 기상청 특보 페이지)를 시험한다."""
import os, sys, time, urllib.request
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
log = []
tries = {
    "kma_wrn_frag.html": "https://www.weather.go.kr/w/wnuri-fct2021/weather/warning.do",
    "kma_wrn_frag_main.html": "https://www.weather.go.kr/w/wnuri-fct2021/main/warning.do",
    "kma_met_dated.html": "https://www.weather.go.kr/w/special-report/list.do?date=2026-12-06&reportId=met%3A202612061500%3A60",
    "kma_sea_warn.html": "https://www.weather.go.kr/w/ocean/forecast/daily-forecast.do",
}
for name, u in tries.items():
    try:
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (navaid-probe)"})
        with urllib.request.urlopen(req, timeout=40) as r:
            b = r.read()
            ct = r.headers.get("Content-Type", "")
        open(f"{out}/{name}", "wb").write(b[:400000])
        log.append(f"{name} ok {len(b)} {ct}")
    except Exception as e:  # noqa: BLE001
        log.append(f"{name} fail {str(e)[:200]}")
    time.sleep(1)
open(f"{out}/log.txt", "w").write("\n".join(log) + "\n")
print("\n".join(log))
