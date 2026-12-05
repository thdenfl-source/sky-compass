# SkyCompass 설치형 앱(Capacitor)

이 폴더는 저장소 맨 위의 웹 앱을 **그대로 감싸** 안드로이드·iOS 앱으로 만듭니다. 웹 코드는 따로 고치지 않습니다. 설치형 앱에서만 되는 일은 `js/29-native.js`가 맡습니다.

| 기능 | 웹앱(브라우저) | 설치형 앱 |
|---|---|---|
| 화면이 꺼지거나 다른 앱으로 가도 위치·기록 계속 | ✗(화면 끄기로 대신) | ✓ 백그라운드 위치(알림줄에 '위치 사용 중') |
| Wi-Fi ADS-B 수신기(Stratux·SkyEcho 등, GDL90 UDP 4000) | ✗ | ✓ 수신기 창 → "Wi-Fi 수신기 받기" |
| USB 수신기(Web Serial) | 크롬(안드로이드·PC) | ✗(안드로이드 WebView는 Web Serial이 없음) |

쓰는 플러그인:
- [`@capacitor-community/background-geolocation`](https://github.com/capacitor-community/background-geolocation): 백그라운드 위치
- [`capacitor-udp-socket`](https://github.com/gee1k/capacitor-udp-socket): UDP 수신. minSdk 24, Java 21이 필요합니다.

바탕은 **Capacitor 8**입니다(안드로이드 대상 API 36). Google Play는 해마다 8월 말에 최소 대상 API를 올리므로, 출시 전에 Play Console의 요구를 확인하십시오. `scripts/patch-android.mjs`가 SDK 하한(minSdk 24 · compileSdk 36 · targetSdk 36)을 맞춥니다.

## 설치용 APK 받기(PR 마다 파일로 — 공개 배포하지 않음)

앱을 고친 PR을 만들 때마다 GitHub Actions('안드로이드 APK')가 APK를 새로 만듭니다.

- 만든 APK는 **공개 주소(Release)에 올리지 않습니다.** 앱 설정에도 받기 단추가 없습니다.
- APK는 그 PR의 Actions 실행 화면 아래 **Artifacts**(`skycompass-…-apk`)에 14일 동안 있습니다.
  - Claude가 PR을 만들면 이 파일을 받아 사용자에게 직접 건넵니다.
- 휴대폰에서 받은 파일을 열어 설치합니다.
  - 처음 한 번은 "출처를 알 수 없는 앱" 설치를 허용해야 합니다.
- 새 버전도 같은 방법으로 받아 **덮어 설치**합니다. 비행 기록 같은 앱 안 자료는 그대로 남습니다.
  - 늘 같은 서명 열쇠로 서명하기 때문입니다.
  - 열쇠는 Actions 캐시(main)에 두고, 매주 한 번 꺼내 보아 지워지지 않게 합니다.
  - 열쇠는 저장소에 두지 않습니다.
- 만드는 데 10분쯤 걸립니다.
  - 진행은 **Actions → 안드로이드 APK** 에서 봅니다.
  - 손으로 돌리려면 **Run workflow** 를 누릅니다.
- 앱 아이콘은 웹앱 링크 아이콘과 같은 그림입니다(`res/android`, `scripts/make-icons.py`가 만듭니다).
  - 루트의 `icon-maskable-512.png` · `icon-512.png`를 바꾸면 `python3 native/scripts/make-icons.py`를 한 번 돌려 함께 커밋합니다.

시험용(디버그) 서명이라 Play 스토어용 빌드와는 다릅니다. 마켓에는 아래의 출시 빌드로 올립니다.

> 만약 캐시가 지워져 열쇠가 바뀌면, 덮어 설치할 때 "앱이 설치되지 않았습니다"가 뜹니다. 그때는 다음 순서로 합니다.
> 1. 앱 안 **설정 → 💾 전체 백업 내보내기**로 기록을 먼저 백업합니다.
> 2. 앱을 지웁니다.
> 3. 새로 받아 설치합니다.

## 내 컴퓨터에서 만들기

준비할 것:
- Node 22 이상
- JDK 21
- Android Studio(Android SDK 35)
- iOS 빌드는 macOS와 Xcode

```bash
cd native
npm install
npm run android:init     # 웹 파일 복사 → android/ 만들기 → 권한 패치 → 동기화(처음 한 번)
npm run android:apk      # 디버그 APK: android/app/build/outputs/apk/debug/app-debug.apk
npx cap open android     # Android Studio로 열기
```

웹 코드를 바꾼 뒤에는 `npm run android:sync`만 실행하면 됩니다(버전 번호도 다시 맞춥니다).

### 앱 버전(손으로 적지 않음)

| 값 | 어디서 오나 | 언제 바뀌나 |
|---|---|---|
| 버전 이름(versionName · CFBundleShortVersionString) | `js/00-app.js`의 `APP_VERSION`(예: `1.0.0`) | 출시할 때 손으로 올립니다 |
| 버전 번호(versionCode · CFBundleVersion) | `sw.js`의 캐시 번호(`skycompass-app-v506` → 506) | 앱 파일을 바꿀 때마다 이미 올리는 번호라 늘 커집니다 |

`npm run version`으로 지금 값을 볼 수 있습니다. 앱 안에서는 **설정 → 앱 → 기기 점검**과 진단 화면에 `1.0.0 (v506)`처럼 나옵니다.

### 출시 빌드(서명)

앱 식별자(`capacitor.config.json`의 `appId`)는 **`io.github.thdenfl_source.skycompass`**입니다(웹앱 주소 thdenfl-source.github.io 를 거꾸로 쓴 이름 · 하이픈은 밑줄로). 마켓에 한 번 올린 뒤에는 **바꿀 수 없으니 그대로 두십시오.** 출시 빌드 작업은 `com.example.`이 남아 있으면 멈춥니다.

#### GitHub Actions로(권장)

1. 업로드 열쇠를 한 번 만듭니다(내 컴퓨터에서, 열쇠 파일은 안전한 곳에 따로 보관).

   ```bash
   keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```

2. 저장소 **Settings → Secrets and variables → Actions**에 다음 네 값을 넣습니다.

   | 이름 | 값 |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | `base64 -w0 upload.jks`(macOS는 `base64 -i upload.jks`)의 출력 |
   | `ANDROID_KEYSTORE_PASSWORD` | 열쇠 파일 비밀번호 |
   | `ANDROID_KEY_ALIAS` | 열쇠 이름(위 예에서는 `upload`) |
   | `ANDROID_KEY_PASSWORD` | 열쇠 비밀번호 |

3. **Actions → 안드로이드 출시 빌드 → Run workflow**를 누릅니다. 끝나면 Artifacts의 `skycompass-버전-번호-aab`를 Play Console에 올립니다.

Play 앱 서명(Play App Signing)을 켜 두면, 이 업로드 열쇠를 잃어버려도 Play Console에서 바꿀 수 있습니다.

#### 내 컴퓨터에서

`npm run android:bundle` 뒤에 Android Studio의 **Build → Generate Signed Bundle / APK → Android App Bundle**로 서명해도 됩니다. 키 파일(.jks)과 비밀번호는 **저장소에 올리지 마십시오**(`.gitignore`가 `*.jks` · `*.keystore`를 막습니다).

### 지도 주소 검색 · 공역(VWorld) 키

VWorld 인증키는 받을 때 등록한 주소(`thdenfl-source.github.io`)에 묶입니다. 설치형 앱 안의 주소는 `localhost`라서, 앱은 VWorld를 부를 때 등록 주소를 `domain` 값으로 넘깁니다(`js/10-geo.js`의 `vworldDomain`). 실제 기기에서 **주소 검색의 정밀 검색**과 **지도 종류 → 항공도(공역)**가 나오는지 확인하십시오. 안 나오면 다음 둘 중 하나를 하십시오.

- vworld.kr에서 앱용 키를 따로 받아 `js/10-geo.js`의 `VW_NATIVE_KEY`에 넣습니다(설치형 앱에서만 씁니다).
- 그 키를 받을 때 등록한 주소가 다르면, 앱의 저장값 `vworldDomain`에 그 주소를 넣습니다.

### iOS

```bash
npm run ios:init
npx cap open ios
```

`ios:init`이 `scripts/patch-ios.mjs`로 `ios/App/App/Info.plist`에 다음을 넣고, 앱 버전(MARKETING_VERSION · CURRENT_PROJECT_VERSION)을 맞춥니다. 손으로 넣을 필요가 없습니다(웹 코드를 바꾼 뒤에는 `npm run ios:sync`).

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>계기 · 지도 · 비행 기록에 현재 위치를 씁니다.</string>
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>화면이 꺼져도 비행 기록을 이어 가려고 위치를 씁니다.</string>
<key>UIBackgroundModes</key>
<array><string>location</string></array>
<key>NSLocalNetworkUsageDescription</key>
<string>Wi-Fi ADS-B 수신기(GDL90)의 교통 자료를 받습니다.</string>
```

iOS에서 UDP를 받으려면 로컬 네트워크 권한이 필요합니다. 처음 연결할 때 iOS가 묻습니다.

## 안드로이드 권한(자동으로 들어감)

**플러그인이 넣는 것**
- `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`
- `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_LOCATION`
- `POST_NOTIFICATIONS`(안드로이드 13 이상에서 알림줄 표시)

**`scripts/patch-android.mjs`가 넣는 것**
- `ACCESS_WIFI_STATE`, `CHANGE_WIFI_MULTICAST_STATE`(Wi-Fi 수신기)
- 알림 채널 이름과 알림 아이콘
- SDK 하한: minSdk 24 · compileSdk 36 · targetSdk 36
- 앱 버전(versionCode · versionName)
- 창 바탕 검정(`styles.xml` 의 `AppTheme.NoActionBar`) — 밝은 모드 폰에서 시스템 바 자리에 흰 띠가 남지 않게

`capacitor.config.json`의 `plugins.SystemBars.style: "DARK"`는 시스템 바(상태 줄 · 내비게이션 바) 글자를 흰색으로 둡니다. 앱 화면이 늘 검은 바탕이라, 폰이 밝은 모드여도 시계 · 배터리 표시가 묻히지 않습니다. `insetsHandling: "css"`(기본값)는 Android 15 이상에서 앱을 화면 끝까지 그리고 안전영역을 CSS(`env(safe-area-inset-*)`)로 알려 줍니다 — 화면 아래 띠는 앱이 직접 채우고 단추만 띠 위에 둡니다.

`capacitor.config.json`의 `android.useLegacyBridge: true`는 꺼야 하는 설정이 아닙니다. 이 설정이 없으면 백그라운드에서 5분이 지난 뒤 위치 갱신이 멈춥니다(플러그인 안내).

## Google Play 정책 메모

- **백그라운드 위치:** 이 앱은 `ACCESS_BACKGROUND_LOCATION`을 쓰지 않습니다. 포그라운드 서비스와 상시 알림으로 기록을 이어 갑니다. 다만 Play Console의 **포그라운드 서비스 유형(location)** 신고에는 "비행 중 항적 기록·항법" 용도를 적고, 동영상 시연을 준비하십시오.
- **데이터 보안 양식:** `docs/store/listing-ko.md`의 요약을 따르십시오.
- **위치정보법:** `docs/legal-review.md`를 참고하십시오.
