# SkyCompass — GPS 보조 항법(배포판)

VFR·헬기 조종사를 위한 GPS 보조 항법 웹앱(PWA)과 설치형 앱(Capacitor)의 배포 저장소입니다.

> 공식 항법장비가 아닙니다. 상황 인식을 돕는 보조 도구입니다.

- **개발판:** [thdenfl-source/Map](https://github.com/thdenfl-source/Map). 새 기능은 그곳에서 먼저 만들고 옮겨 옵니다.
- **웹 배포:** GitHub Pages(main 가지의 맨 위 폴더)
- **안드로이드 시험 APK:** Actions → 안드로이드 APK → Run workflow([`native/README.md`](native/README.md))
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
| `scripts/` | 자료 수집기(Map 저장소에서 돌고, 여기서는 단위 시험만) |

## 자료 업데이트

ATIS·NOTAM·AIP·기상 자료는 Map 저장소의 정기 수집 작업이 만들고, 앱은 `raw.githubusercontent.com/thdenfl-source/Map/…`에서 읽습니다. 배포판을 Map에서 완전히 떼어 내려면 다음 두 가지를 이 저장소로 옮겨야 합니다.

1. 수집 워크플로(aip·atis·notam·wx)와 `KMA_AUTHKEY` 비밀값
2. 앱 안의 주소 4곳(`js/09-cdu.js`, `js/10-tools.js`, `js/13-dataupd.js`, `js/20-wx.js`)
