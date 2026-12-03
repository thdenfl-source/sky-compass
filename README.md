# SkyCompass — GPS 보조 항법(배포판)

VFR·헬기 조종사를 위한 GPS 보조 항법 웹앱(PWA)과 설치형 앱(Capacitor)의 배포 저장소입니다.

> 공식 항법장비가 아닙니다. 상황 인식을 돕는 보조 도구입니다.

- **개발판:** [thdenfl-source/Map](https://github.com/thdenfl-source/Map). 새 기능은 그곳에서 먼저 만들고 옮겨 옵니다.
- **웹 배포:** GitHub Pages(main 가지의 맨 위 폴더)
- **안드로이드 시험 APK:** Actions → 안드로이드 APK → Run workflow([`native/README.md`](native/README.md))
- **안드로이드 출시 AAB(서명):** Actions → 안드로이드 출시 빌드 → Run workflow(서명 비밀값 필요, [`native/README.md`](native/README.md) '출시 빌드')
- **앱 버전:** `js/00-app.js`의 `APP_VERSION` + `sw.js` 캐시 번호 → 화면에는 `1.0.0 (v506)`
- **스토어 자료:** [`docs/store/`](docs/store)
- **법·약관 검토 메모:** [`docs/legal-review.md`](docs/legal-review.md)
- **실제 기기 점검 목록:** [`docs/device-checklist.md`](docs/device-checklist.md)

## 구조

| 경로 | 내용 |
|---|---|
| `index.html`, `js/`, `css/`, `vendor/` | 앱(빌드 없음). 스크립트 순서가 곧 실행 순서입니다 |
| `data/`, `points/` | 내장 자료 |
| `sw.js` | 오프라인 캐시(앱 캐시 이름 `skycompass-app-vNNN`) |
| `native/` | 설치형 앱(Capacitor 7): 백그라운드 위치, Wi-Fi ADS-B 수신기 |
| `tests/` | 회귀 테스트: `CHROMIUM_PATH=… node tests/run.mjs` |
| `scripts/` | 자료 수집기(aip · atis · notam · wx 워크플로가 돌린다)와 단위 시험 |

## 자료 업데이트

ATIS·NOTAM·AIP·기상 자료는 이 저장소의 정기 수집 작업(`.github/workflows/aip · atis · notam · wx`)이 `…-data` 가지에 올리고, 앱은 `raw.githubusercontent.com`에서 읽습니다(`js/00-app.js`의 `relayFetch`).

- 앱은 **이 저장소의 가지를 먼저** 읽고, 없거나 안 받아지면 **개발판(Map)의 가지**를 읽습니다. 그래서 이 저장소의 수집 작업이 처음 돌기 전에도 자료가 끊기지 않습니다.
- 낙뢰 자료는 저장소 **Settings → Secrets → Actions**에 `KMA_AUTHKEY`(기상청 API 허브 인증키)를 넣어야 모입니다. 없으면 SIGMET만 올립니다.
- 처음 한 번은 Actions에서 네 작업(eAIP 수집 · ATIS 수집 · NOTAM 수집 · 기상 중계)을 **Run workflow**로 돌려 가지를 만들어 두십시오.
- 두 저장소에서 수집이 함께 돌면 자료 사이트에 요청이 두 배가 됩니다. 이 저장소의 가지가 채워진 것을 확인한 뒤에는 Map 쪽 예약을 꺼 두기를 권합니다.
