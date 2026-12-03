// 설치형 앱 버전 — 웹 앱과 같은 번호를 쓴다(따로 적어 두면 어긋난다).
//   · 이름(versionName · CFBundleShortVersionString): js/00-app.js 의 APP_VERSION(예: '1.0.0')
//   · 번호(versionCode · CFBundleVersion): sw.js 의 캐시 번호(skycompass-app-v505 → 505)
//     앱 파일을 바꿀 때마다 올리는 번호라 늘 커진다 — 스토어는 번호가 줄면 받지 않는다.
// 명령줄: `node scripts/app-version.mjs` → 'name=1.0.0' · 'code=505' 두 줄(워크플로가 읽는다)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');

export function appVersion() {
  const app = fs.readFileSync(path.join(ROOT, 'js', '00-app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const name = (app.match(/const APP_VERSION\s*=\s*'(\d+\.\d+\.\d+)'/) || [])[1];
  const code = +((sw.match(/const CACHE\s*=\s*'skycompass-app-v(\d+)'/) || [])[1] || 0);
  if (!name) throw new Error('js/00-app.js 에서 APP_VERSION 을 찾지 못했습니다');
  if (!code) throw new Error('sw.js 에서 캐시 번호(skycompass-app-vNNN)를 찾지 못했습니다');
  return { name, code };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const v = appVersion();
  console.log(`name=${v.name}\ncode=${v.code}`);
}
