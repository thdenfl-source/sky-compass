#!/usr/bin/env python3
"""임시 — 키 없이 받을 수 있는 해상 기상 자료(파고 모델 · 기상청 특보 페이지)를 시험한다."""
import os, sys, time, urllib.request
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
log = []
tries = {
    "kma_met_latest.html": "https://www.weather.go.kr/w/special-report/list.do?reportId=met:202612061500:60",
    "kma_inf_latest.html": "https://www.weather.go.kr/w/special-report/list.do?reportId=inf:202612061730:17",
    "kma_warning_js.js": "https://www.weather.go.kr/w/resources/js/app-2021/weather-warning.js?ver=202612011900",
    "kma_app_warning_js.js": "https://www.weather.go.kr/w/resources/js/app-2021/app-weather-warning.js?ver=202612011900",
    "kma_warning_list.html": "https://www.weather.go.kr/w/weather/warning/list.do",
    "openmeteo_marine.json": "https://marine-api.open-meteo.com/v1/marine?latitude=34.5,37.5&longitude=128.5,125.5&hourly=wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height&timezone=UTC&forecast_days=1",
    "kma_special_overall.html": "https://www.weather.go.kr/w/special-report/overall.do",
    "kma_special_list.html": "https://www.weather.go.kr/w/special-report/list.do",
    "kma_wrn_rss.xml": "https://www.weather.go.kr/w/rss/warning.do",
    "kma_wrn_xml.xml": "https://www.kma.go.kr/XML/warning/wrn_now.xml",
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
