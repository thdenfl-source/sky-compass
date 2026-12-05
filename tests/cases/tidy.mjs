// 최적화 정리 — 세션 저장(바뀐 때만) · 주기 작업 한곳 · 두 저장소 차이 한 덩어리
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../lib/env.mjs';
export const name = '최적화 정리';

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

export async function run(page, t) {
  // ── 세션 저장 — 바뀐 때만 적고, 떠날 때는 늘 적는다 ─────────────────
  const ss = await page.evaluate(async () => {
    const orig = localStorage.setItem;
    let writes = 0;
    localStorage.setItem = (k, v) => { if (k === 'flightSession') writes++; return orig.call(localStorage, k, v); };
    const out = {};
    try {
      saveSession(true); out.forced = writes;
      saveSession(); saveSession(); out.same = writes;                  // 그대로면 적지 않는다
      S.hdg = (S.hdg + 7) % 360; saveSession(); out.changed = writes;   // 바뀌면 적는다
      saveSession(true); out.force2 = writes;                          // 떠날 때(숨김 · pagehide)는 늘
      _sessAt -= SESSION_REFRESH_MS + 1; saveSession(); out.refresh = writes;   // 그대로여도 10분마다는
      document.dispatchEvent(new Event('visibilitychange'));           // 보이는 채로는 적지 않는다
      out.visible = writes;
      window.dispatchEvent(new Event('pagehide')); out.pagehide = writes;
      const snap = JSON.parse(localStorage.getItem('flightSession'));
      out.snap = snap && snap.v === 1 && typeof snap.ts === 'number' && Math.abs(snap.s.hdg - S.hdg) < 1e-9 && Array.isArray(snap.trail);
    } finally { localStorage.setItem = orig; }
    out.job = appJobs().some(j => j.name === 'session' && j.ms === 4000);
    return out;
  });
  t.ok(ss.forced === 1 && ss.same === 1, `내용이 그대로면 저장소에 다시 적지 않는다 (${JSON.stringify(ss)})`);
  t.ok(ss.changed === 2 && ss.force2 === 3 && ss.refresh === 4, '바뀌면 적고, 떠날 때와 10분마다는 그대로여도 적는다');
  t.ok(ss.visible === 4 && ss.pagehide === 5, 'pagehide 에는 적는다(보이는 채의 visibilitychange 는 아니다)');
  t.ok(ss.snap, '적은 세션 모양은 그대로(v · ts · s · trail)');
  t.ok(ss.job, '세션 저장은 주기 작업 한곳(appEvery)에서 4초마다');

  // ── ⟳ 새로 시작 — 떠나는 길의 pagehide 가 지운 세션을 다시 적지 않는다 ──
  const hr = await page.evaluate(() => {
    const src = String(hardReload);
    return { off: /_sessOff\s*=\s*true/.test(src) && src.indexOf('_sessOff') < src.indexOf('location.reload'),
             guard: /if \(_sessOff\) return/.test(String(saveSession)) };
  });
  t.ok(hr.off && hr.guard, '⟳ 는 세션을 지운 뒤 다시 적지 못하게 막고 새로고침한다');

  // ── 늘 도는 타이머는 주기 작업 한곳에 ──────────────────────────────
  const jobs = await page.evaluate(() => appJobs().map(j => j.name));
  t.ok(['dr', 'simWatchdog', 'session'].every(n => jobs.includes(n)), `DR · 렌더 감시 · 세션 저장이 appJobs 에 보인다 (${jobs.length}개)`);
  const always = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))
    .flatMap(f => read('js/' + f).split('\n').map((l, i) => [f, i + 1, l]))
    .filter(([, , l]) => /^setInterval\(/.test(l.trim()));
  t.ok(always.length === 1 && always[0][0] === '01-events.js',
    `맨 바깥(늘 도는) setInterval 은 주기 작업의 심장(01-events) 하나뿐 (${always.map(a => a[0] + ':' + a[1]).join(', ')})`);

  // ── 두 저장소 차이 — js/ 는 00-app.js 맨 위 한 덩어리만 ──────────────
  const app = read('js/00-app.js');
  const block = app.slice(app.indexOf('// ── 배포판 · 개발판이 다른 곳'), app.indexOf('// ── 앱 버전'));
  t.ok(/const APP_CACHE_PREFIX = '/.test(block) && /const DATA_RELAY_REPOS = \[/.test(block), '배포판 · 개발판이 다른 값은 00-app.js 맨 위 한 덩어리에 모여 있다');
  const stray = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))
    .flatMap(f => { let s = read('js/' + f); if (f === '00-app.js') s = s.replace(block, ''); return /(skycompass|navaid)-app-|thdenfl-source\/(Map|sky-compass)/.test(s) ? [f] : []; });
  t.ok(stray.length === 0, `그 밖의 js 에는 캐시 이름 · 저장소 이름을 직접 쓰지 않는다${stray.length ? ' — ' + stray.join(', ') : ''}`);
}
