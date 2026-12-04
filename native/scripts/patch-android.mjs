// `npx cap add android` 뒤에 한 번 — 앱이 더 필요로 하는 권한 · 설정을 넣는다.
// 위치 · 포그라운드 서비스 · 알림 권한은 background-geolocation 플러그인이 스스로 넣는다.
//   · Wi-Fi 수신기(GDL90 UDP 4000): ACCESS_WIFI_STATE · CHANGE_WIFI_MULTICAST_STATE(방송으로 뿌리는 수신기)
//   · 백그라운드 알림 이름(strings.xml): 알림줄 채널 이름 · 아이콘 색
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appVersion } from './app-version.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const AND = path.resolve(here, '..', 'android', 'app', 'src', 'main');
const manifest = path.join(AND, 'AndroidManifest.xml');
if (!fs.existsSync(manifest)) { console.error('android/ 가 없습니다 — 먼저 npx cap add android'); process.exit(1); }

let m = fs.readFileSync(manifest, 'utf8');
const PERMS = ['android.permission.ACCESS_WIFI_STATE', 'android.permission.CHANGE_WIFI_MULTICAST_STATE'];
const add = PERMS.filter(p => !m.includes(`"${p}"`)).map(p => `    <uses-permission android:name="${p}" />`).join('\n');
if (add) m = m.replace(/<\/manifest>\s*$/, `${add}\n</manifest>\n`);
// 화면을 켜 둔 채 비행하는 앱 — 세로 · 가로 모두
fs.writeFileSync(manifest, m);

const strings = path.join(AND, 'res', 'values', 'strings.xml');
if (fs.existsSync(strings)) {
  let s = fs.readFileSync(strings, 'utf8');
  const kv = {
    capacitor_background_geolocation_notification_channel_name: '위치 사용 중(비행 기록)',
    capacitor_background_geolocation_notification_icon: 'drawable/ic_tracking',
  };
  for (const [k, v] of Object.entries(kv)) {
    if (!s.includes(`name="${k}"`)) s = s.replace(/<\/resources>\s*$/, `    <string name="${k}">${v}</string>\n</resources>\n`);
  }
  fs.writeFileSync(strings, s);
}
// SDK 하한 — 템플릿 기본값이 이보다 낮으면 올린다(높으면 둔다)
//   · minSdk 24: UDP 플러그인(capacitor-udp-socket)이 요구한다
//   · compileSdk · targetSdk 36: Google Play 의 대상 API 요구(해마다 8월 말에 오른다 — Play Console 에서 확인)
const SDK_MIN = { minSdkVersion: 24, compileSdkVersion: 36, targetSdkVersion: 36 };
const vars = path.resolve(here, '..', 'android', 'variables.gradle');
if (fs.existsSync(vars)) {
  let v = fs.readFileSync(vars, 'utf8');
  for (const [k, lo] of Object.entries(SDK_MIN)) v = v.replace(new RegExp(`${k}\\s*=\\s*(\\d+)`), (m, n) => `${k} = ${Math.max(lo, +n)}`);
  fs.writeFileSync(vars, v);
}
// 앱 버전 — 웹 앱과 같은 번호(scripts/app-version.mjs)
const ver = appVersion();
const gradle = path.resolve(here, '..', 'android', 'app', 'build.gradle');
if (fs.existsSync(gradle)) {
  const g = fs.readFileSync(gradle, 'utf8')
    .replace(/versionCode\s+\d+/, `versionCode ${ver.code}`)
    .replace(/versionName\s+"[^"]*"/, `versionName "${ver.name}"`);
  fs.writeFileSync(gradle, g);
}
// 알림줄 아이콘 — 투명 바탕 흰 그림이어야 한다(플러그인 안내). 나침반 바늘 모양 벡터.
const dr = path.join(AND, 'res', 'drawable');
fs.mkdirSync(dr, { recursive: true });
fs.writeFileSync(path.join(dr, 'ic_tracking.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="M12,2L17,20L12,16L7,20Z"/>
</vector>
`);
// 앱 아이콘 — 웹앱 링크 아이콘과 같은 그림(native/res/android, make-icons.py 가 만든다).
// Capacitor 기본 아이콘(파란 로고)을 덮어쓰고, 적응형 아이콘은 같은 바탕색 위에 그 그림을 얹는다.
const RES = path.resolve(here, '..', 'res', 'android');
const resOut = path.join(AND, 'res');
let nIcon = 0;
if (fs.existsSync(RES)) {
  for (const d of fs.readdirSync(RES)) {
    fs.mkdirSync(path.join(resOut, d), { recursive: true });
    for (const f of fs.readdirSync(path.join(RES, d))) { fs.copyFileSync(path.join(RES, d, f), path.join(resOut, d, f)); nIcon++; }
  }
  const any = path.join(resOut, 'mipmap-anydpi-v26');
  fs.mkdirSync(any, { recursive: true });
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(any, 'ic_launcher.xml'), adaptive);
  fs.writeFileSync(path.join(any, 'ic_launcher_round.xml'), adaptive);
  fs.mkdirSync(path.join(resOut, 'values'), { recursive: true });
  fs.writeFileSync(path.join(resOut, 'values', 'ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#05090D</color>
</resources>
`);
}
console.log((nIcon ? `아이콘 ${nIcon}장 · ` : '') + 'AndroidManifest · strings.xml · SDK · 버전을 고쳤습니다' + (add ? ` (+ ${PERMS.length} 권한)` : '') + ` — ${ver.name} (${ver.code})`);
