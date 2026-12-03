# 안드로이드 유료 출시 순서

이 문서는 SkyCompass를 Google Play에 **유료 앱**으로 올리는 순서를 정리합니다.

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

## 4. Play Console — 유료 앱 만들기

1. **결제 프로필(판매자 계정)**을 먼저 만듭니다.
   - 위치: Play Console → 설정 → 결제 프로필
   - 은행 계좌와 세금 정보가 필요합니다.
   - 이 프로필이 없으면 가격을 매길 수 없습니다.
2. **앱 만들기**를 누르고 '앱 또는 게임: 앱', **'유료'**를 고릅니다.
   - ⚠️ 무료로 한 번 공개한 앱은 **나중에 유료로 바꿀 수 없습니다.** 처음부터 유료로 만드십시오.
   - 유료 앱은 나중에 무료로 바꿀 수 있습니다.
3. **수익 창출 → 앱 가격**에서 기본 가격(원)을 정하고 판매 국가를 고릅니다.
4. **앱 콘텐츠**를 채웁니다.
   - 개인정보처리방침 URL: `https://thdenfl-source.github.io/sky-compass/privacy.html`
   - 데이터 보안: `docs/store/listing-ko.md`의 요약을 씁니다.
   - 포그라운드 서비스(위치): "비행 중 항적 기록 · 항법" 용도를 적고 시연 동영상을 올립니다.
   - 콘텐츠 등급, 타깃 연령(성인)
5. **스토어 등록정보**를 채웁니다.
   - 문구: `docs/store/listing-ko.md`(영어는 `listing-en.md`)
   - 그림: `docs/store/screens/`(대표 그림 1024×500, 화면 사진 1080×1920)
6. **테스트 → 비공개 테스트**에 AAB를 올립니다.
   - 2023년 11월 이후 만든 **개인 개발자 계정**은 프로덕션 전에 **테스터 12명 이상이 14일 연속** 비공개 테스트에 참여해야 합니다.
   - 동료 조종사들께 테스터를 부탁하십시오.
   - 유료 앱이라도 테스터는 테스트 트랙에서 무료로 설치합니다.
7. 조건을 채우면 **프로덕션 출시**를 신청합니다. 심사는 보통 며칠 걸립니다.

## 5. 유료(상업) 출시 전에 확인할 외부 서비스

돈을 받는 순간 '상업 이용'이 됩니다. 앱이 쓰는 무료 서비스 몇 가지는 상업 이용을 막거나 따로 계약을 요구합니다. 자세한 것은 `docs/legal-review.md`에 있습니다.

| 서비스 | 쓰는 곳 | 해야 할 일 |
|---|---|---|
| Open-Meteo | 경로 예보 · 바람 | 무료 API는 비상업용입니다. 유료 플랜으로 바꾸거나 자체 서버를 둡니다. |
| Esri World Imagery | 위성 지도(기본) | 상업 앱에서 쓰려면 ArcGIS 계정 · 이용 조건이 필요합니다. 계약하거나 다른 공급처(VWorld 등)를 기본으로 둡니다. |
| OpenStreetMap 타일 서버 | 일반 지도(기본) | 공개 타일 서버는 앱의 대량 이용을 금지합니다. 상용 타일 공급처를 계약합니다. |
| ntfy.sh · 공개 CORS 중계 | 공유 · 일부 자료 받기 | 자체 서버나 유료 플랜을 권합니다. |
| 위치정보법 | 위치를 쓰는 앱 | 위치기반서비스사업 신고가 필요한지 방송통신위원회 · KISA에 확인합니다. |

이 표는 법률 자문이 아닙니다. 판매 전에 각 서비스의 약관을 직접 확인하십시오.
