# SkyCompass(배포판) — Claude 작업 지침

이 저장소는 **SkyCompass 배포판**이다. 개발판은 `thdenfl-source/Map`이며, 기능은 보통 Map에서 먼저 만들고 이곳으로 옮긴다.

## 항상 따를 규칙

### 작업 단위 완료 시 Push + PR 생성
**하나의 작업 단위(기능/수정 요청)가 끝났을 때** 아래 순서를 실행한다.

1. 변경 파일을 `git add` → `git commit`(의미 있는 단위로 커밋)
2. `git push -u origin claude/gps-navigation-aid-jbg2sl`
3. PR 생성(REST): `gh api repos/thdenfl-source/sky-compass/pulls -f title=… -f head=claude/gps-navigation-aid-jbg2sl -f base=main -F body=@파일`
4. **PR 머지는 사용자가 직접 GitHub에서 한다. Claude는 절대 머지하지 않는다.**
   - 사용자가 GitHub에서 머지하면 Actions가 정상 트리거되고 GitHub Pages에 배포된다.
   - Claude가 API로 머지하면 Actions가 트리거되지 않아 사이트에 반영되지 않는다.

#### PR 분할 기준(남발 방지)
- **한 작업 요청 = 1 PR**을 원칙으로 한다.
  - 같은 요청에 대한 후속 미세 수정(오타·색상·굵기 조정 등)은 **새 PR을 만들지 말고 같은 브랜치에 커밋을 추가**한다.
- 직전 PR이 아직 머지되지 않았다면, 이어지는 수정은 그 PR에 커밋을 쌓는다.
- 서로 무관한 별개 기능일 때만 새 PR로 나눈다.

#### 후속 커밋 주의(반영 누락 방지)
- 새 커밋을 푸시하기 전에 **직전 PR이 이미 머지·종료됐는지 먼저 확인**한다.
- 머지됐으면 브랜치를 `origin/main`으로 되돌린 뒤(force-with-lease) **새 PR을 만든다.**

### 배포판만의 차이(개발판 Map에서 옮겨 올 때 지킬 것)
- **서비스 워커 앱 캐시 이름**은 `skycompass-app-vNNN`이다(Map은 `navaid-app-`).
  - 같은 주소(thdenfl-source.github.io)에 두 앱이 있어, 이름이 같으면 서로의 오프라인 캐시를 지운다.
  - 이 이름은 `sw.js`, `js/12-assist.js`, `js/28-check.js`, `tests/cases/flight.mjs`에서 쓴다.
- 앱 파일을 바꾸면 `sw.js`의 `CACHE` 번호를 올린다.
- **ATIS·NOTAM·AIP·기상 자료**는 Map 저장소의 수집 작업이 만든 가지를 읽는다(`raw.githubusercontent.com/thdenfl-source/Map/…`). 그래서 이 저장소에는 수집 워크플로(aip·atis·notam·wx)를 두지 않는다.
- 화면 글은 한국어로 쓴다.
