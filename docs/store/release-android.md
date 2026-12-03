# 안드로이드 출시 순서(무료 앱)

이 문서는 SkyCompass를 Google Play에 **무료 앱**(광고 · 결제 없음)으로 올리는 순서를 정리합니다.

- 저장소에서 할 일은 이미 끝나 있습니다.
  - 앱 식별자: `io.github.thdenfl_source.skycompass`
  - 서명 AAB를 만드는 작업: Actions → 안드로이드 출시 빌드
- 아래는 **운영자가 직접** 할 일입니다.
- 열쇠 파일(.jks)과 비밀번호는 **저장소 · 채팅 · 메일에 올리지 마십시오.**

## 1. 업로드 열쇠 만들기(처음 한 번, 내 컴퓨터에서)

JDK(Android Studio에 들어 있음)의 `keytool`을 씁니다.

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- 묻는 비밀번호 두 개를 정합니다.
  - 열쇠 파일 비밀번호
  - 열쇠 비밀번호(같게 해도 됩니다)
- 이름 · 조직 같은 질문은 적당히 채워도 됩니다.
- `upload.jks`와 비밀번호는 **두 곳 이상에 안전하게 보관**하십시오.
  - 예: 암호 관리자, 오프라인 USB
- Play 앱 서명을 켜 두면 이 열쇠를 잃어도 Play Console에서 바꿀 수 있습니다. 그래도 바꾸는 데는 며칠이 걸립니다.

## 2. GitHub Secrets에 넣기

저장소 **Settings → Secrets and variables → Actions → New repository secret**에 다음 네 개를 넣습니다.

| 이름 | 값 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | 아래 명령의 출력 전체 |
| `ANDROID_KEYSTORE_PASSWORD` | 열쇠 파일 비밀번호 |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 열쇠 비밀번호 |

`ANDROID_KEYSTORE_BASE64` 값은 운영체제마다 다음처럼 만듭니다.

```bash
base64 -w0 upload.jks
```

macOS에서는 다음 명령을 씁니다.

```bash
base64 -i upload.jks
```

Windows PowerShell에서는 다음 명령을 씁니다.

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))
```

## 3. 서명된 AAB 만들기

1. **Actions → 안드로이드 출시 빌드 → Run workflow**를 누릅니다.
2. 10~20분 뒤 실행 화면 아래 **Artifacts**의 `skycompass-1.0.0-NNN-aab`를 받습니다.
   - zip을 풀면 `.aab`가 나옵니다.

버전은 이렇게 정해집니다.

- **버전 이름**: `js/00-app.js`의 `APP_VERSION`(지금 `1.0.0`)입니다.
- **버전 번호**: `sw.js`의 캐시 번호입니다. 앱을 고칠 때마다 이미 오릅니다.
- 다음 출시 때는 `APP_VERSION`만 올리면 됩니다(예: `1.0.1`).

## 4. Play Console — 무료 앱 만들기

1. **앱 만들기**를 누르고 다음을 고릅니다.
   - '앱 또는 게임': **앱**
   - '무료 또는 유료': **무료**
   - 무료 앱에는 결제 프로필(판매자 계정)이 필요 없습니다.
   - ⚠️ 무료로 한 번 공개한 앱은 나중에 **유료로 바꿀 수 없습니다.**
     - 나중에 돈을 받으려면 다음 중 하나를 써야 합니다.
       - 앱 안 결제
       - 새 앱 ID로 따로 출시
2. **앱 콘텐츠**를 채웁니다.
   - 개인정보처리방침 URL: `https://thdenfl-source.github.io/sky-compass/privacy.html`
   - 광고: '아니요(광고 없음)'
   - 데이터 보안: `docs/store/listing-ko.md`의 요약을 씁니다.
   - 포그라운드 서비스(위치): '비행 중 항적 기록 · 항법' 용도를 적고 시연 동영상을 올립니다.
   - 콘텐츠 등급
   - 타깃 연령: 성인
3. **스토어 등록정보**를 채웁니다.
   - 문구: `docs/store/listing-ko.md`(영어는 `listing-en.md`)
   - 그림: `docs/store/screens/`
     - 대표 그림 1024×500
     - 화면 사진 1080×1920
4. **테스트 → 비공개 테스트**에 AAB를 올립니다.
   - 2023년 11월 이후에 만든 **개인 개발자 계정**에는 조건이 있습니다.
     - 프로덕션 전에 **테스터 12명 이상이 14일 연속** 비공개 테스트에 참여해야 합니다.
   - 동료 조종사들께 테스터를 부탁하십시오.
5. 조건을 채우면 **프로덕션 출시**를 신청합니다. 심사는 보통 며칠 걸립니다.

## 5. 출시 전에 확인할 외부 서비스

이 앱은 무료이고 광고도 없습니다. 그래서 '비상업용 무료' 조건으로 쓰는 서비스는 대체로 그대로 쓸 수 있습니다. 그래도 아래 항목은 무료 앱이어도 해당합니다. 자세한 것은 `docs/legal-review.md`에 있습니다.

| 서비스 | 쓰는 곳 | 확인할 일 |
|---|---|---|
| OpenStreetMap 타일 서버 | 일반 지도(기본) | 공개 타일 서버 정책은 앱의 대량 이용과 미리 받기(오프라인 일괄 다운로드)를 막습니다. 이용자가 늘면 다음 중 하나로 옮기십시오. 공급처를 바꿔도 앱 고칠 곳은 주소뿐입니다. <ul><li>타일 공급처(VWorld 등)를 기본으로</li><li>상용 타일 계약</li></ul> |
| Esri World Imagery | 위성 지도(기본) | Esri 이용 조건(출처 표기 · 비상업 이용 범위)을 확인합니다. |
| Open-Meteo · ntfy.sh · 공개 CORS 중계 | 경로 예보 · 공유 · 자료 받기 | 무료 비상업 범위 안입니다. 다만 이용량 한도가 있어 이용자가 많아지면 자체 서버를 고려합니다. |
| 위치정보법 | 위치를 쓰는 앱 | **무료여도 해당할 수 있습니다.** 위치기반서비스사업 신고가 필요한지 방송통신위원회 · KISA에 확인합니다. |

나중에 유료로 바꾸거나 광고를 넣으면 '상업 이용'이 됩니다. 그때는 Open-Meteo 상용 플랜 등 위 서비스의 상업 조건을 다시 확인하십시오.

이 표는 법률 자문이 아닙니다. 출시 전에 각 서비스의 약관을 직접 확인하십시오.
