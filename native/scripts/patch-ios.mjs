// `npx cap add ios` 뒤에 한 번 — Info.plist 의 권한 문구 · 백그라운드 위치와 앱 버전을 넣는다.
// 손으로 넣다가 빠뜨리면 App Store 심사에서 거절되거나(권한 문구 없음), 앱이 권한을 묻는 순간 꺼진다.
//   · NSLocationWhenInUseUsageDescription · NSLocationAlwaysAndWhenInUseUsageDescription: 위치 권한 문구
//   · UIBackgroundModes(location): 화면이 꺼져도 비행 기록을 이어 간다(background-geolocation 플러그인)
//   · NSLocalNetworkUsageDescription: Wi-Fi ADS-B 수신기(GDL90 UDP 4000)
//   · MARKETING_VERSION · CURRENT_PROJECT_VERSION: 웹 앱과 같은 번호(scripts/app-version.mjs)
// 여러 번 돌려도 같은 결과다(이미 있는 키는 문구만 바꾼다).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appVersion } from './app-version.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(here, '..', 'ios', 'App');
const plist = path.join(APP, 'App', 'Info.plist');
if (!fs.existsSync(plist)) { console.error('ios/ 가 없습니다 — 먼저 npx cap add ios'); process.exit(1); }

const STR = {
  NSLocationWhenInUseUsageDescription: '계기 · 지도 · 비행 기록에 현재 위치를 씁니다.',
  NSLocationAlwaysAndWhenInUseUsageDescription: '화면이 꺼져도 비행 기록을 이어 가려고 위치를 씁니다.',
  NSLocalNetworkUsageDescription: 'Wi-Fi ADS-B 수신기(GDL90)의 교통 자료를 받습니다.',
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let p = fs.readFileSync(plist, 'utf8');
const end = /<\/dict>\s*<\/plist>\s*$/;
if (!end.test(p)) { console.error('Info.plist 모양이 예상과 다릅니다 — 손으로 넣어 주세요(native/README.md)'); process.exit(1); }
const added = [];
for (const [k, v] of Object.entries(STR)) {
  const re = new RegExp(`(<key>${k}</key>\\s*<string>)[^<]*(</string>)`);
  if (re.test(p)) p = p.replace(re, `$1${esc(v)}$2`);
  else { p = p.replace(end, `\t<key>${k}</key>\n\t<string>${esc(v)}</string>\n</dict>\n</plist>\n`); added.push(k); }
}
// 백그라운드 모드 — 배열이 있으면 location 만 더하고, 없으면 만든다
const bg = /<key>UIBackgroundModes<\/key>\s*<array>([\s\S]*?)<\/array>/;
if (bg.test(p)) {
  p = p.replace(bg, (m, inner) => inner.includes('<string>location</string>') ? m
    : m.replace('</array>', '\t<string>location</string>\n\t</array>'));
} else {
  p = p.replace(end, `\t<key>UIBackgroundModes</key>\n\t<array>\n\t\t<string>location</string>\n\t</array>\n</dict>\n</plist>\n`);
  added.push('UIBackgroundModes');
}
fs.writeFileSync(plist, p);

// 앱 버전 — Info.plist 는 $(MARKETING_VERSION) · $(CURRENT_PROJECT_VERSION) 를 가리키므로 프로젝트 설정을 고친다
const ver = appVersion();
const pbx = path.join(APP, 'App.xcodeproj', 'project.pbxproj');
if (fs.existsSync(pbx)) {
  const x = fs.readFileSync(pbx, 'utf8')
    .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${ver.name};`)
    .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${ver.code};`);
  fs.writeFileSync(pbx, x);
}
console.log(`Info.plist · 버전을 고쳤습니다${added.length ? ` (+ ${added.join(', ')})` : ''} — ${ver.name} (${ver.code})`);
