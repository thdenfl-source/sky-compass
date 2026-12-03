// 3D 시점(조종석 · 외부 · 자유)과 항공 입체(경로 · 공역 · 체크포인트) — js/31-view3d.js
//
//   · 맵창 버튼 줄의 2D / 3D 단추 — '⋯ 더 보기' 를 열지 않고 바로 바꾼다
//   · 3D 화면의 시점 단추 — 조종석(내 자리 눈높이) · 외부(항공기 뒤 상공) · 자유(손으로)
//   · 입체는 해면 기준(MSL) 높이 — 조각마다 '고도 − 그 자리 지형 높이' 로 세운다
// 카메라는 눈으로 보기 어려우니 카메라 자리 · 방위 · 기울기 숫자로 잡는다.
export const name = '3D 시점 · 항공 입체';

const LAT = 37.4602, LON = 126.4407;

export async function run(page, t) {
  // ── ① 버튼 ─────────────────────────────────────────────────────────
  const ui = await page.evaluate(() => {
    const b = document.getElementById('dim-btn');
    const bar = document.getElementById('v3-bar');
    const inline = [...document.querySelectorAll('#dim-btn, #v3-bar button')].some(x => x.hasAttribute('onclick'));
    return {
      inRail: !!(b && b.closest('#map-sim-bar')), label: b && b.textContent,
      beforeMore: !!(b && b.nextElementSibling && b.nextElementSibling.id === 'more-btn'),
      inMap3d: !!(bar && bar.closest('#map3d')),
      cams: bar ? [...bar.querySelectorAll('[data-cam]')].map(x => x.textContent + ':' + x.dataset.cam) : [],
      acts: bar ? [...bar.querySelectorAll('button')].map(x => x.dataset.act) : [],
      inline,
      vis: [...document.querySelectorAll('#map-lsk button')].filter(x => x.getBoundingClientRect().width).length,
    };
  });
  t.ok(ui.inRail && ui.beforeMore && ui.label === '2D', `맵창 버튼 줄에 2D/3D 단추 (${ui.label})`);
  t.ok(ui.vis <= 8, `버튼 줄은 8개 이하를 지킨다 (${ui.vis}개)`);
  t.ok(ui.inMap3d && ui.cams.join(',') === '조종석:cockpit,외부:chase,자유:free', `3D 화면에 시점 단추 (${ui.cams.join(',')})`);
  t.ok(ui.acts.every(a => ['v3SetCam', 'v3ToggleObjs'].includes(a)) && !ui.inline, '단추는 data-act 로 잇는다(인라인 처리기 없음)');

  // ── ② 카메라 자리 계산 ────────────────────────────────────────────
  const pose = await page.evaluate(([lat, lon]) => {
    const st = { lat, lon, hdg: 90, alt: 1000, agl: 900 };
    const c = v3CamPose('chase', st), k = v3CamPose('cockpit', st);
    return {
      chaseBehind: c.from[1] < lon && Math.abs(c.from[0] - lat) < 1e-3,
      chaseBackM: distance(lat, lon, c.from[0], c.from[1]) * 1852, chaseUp: c.fromAlt - 1000,
      chaseAhead: c.to[1] > lon,
      // 카메라에서 항공기로 내려다보는 각과 카메라에서 바라볼 곳(땅)으로 내려다보는 각이 같다 → 항공기가 화면 가운데
      angAc: Math.atan2(c.fromAlt - 1000, distance(lat, lon, c.from[0], c.from[1]) * 1852),
      angTo: Math.atan2(c.fromAlt - 100, distance(c.from[0], c.from[1], c.to[0], c.to[1]) * 1852),
      ckAt: distance(lat, lon, k.from[0], k.from[1]) * 1852, ckEye: k.fromAlt - 1000,
      ckAhead: k.to[1] > lon && Math.abs(k.to[0] - lat) < 1e-3,
    };
  }, [LAT, LON]);
  t.ok(pose.chaseBehind && pose.chaseAhead && pose.chaseBackM >= 300 && pose.chaseBackM <= 1500 && pose.chaseUp > 0,
    `외부 보기는 항공기 뒤 ${Math.round(pose.chaseBackM)}m · 위 ${Math.round(pose.chaseUp)}m 에서 기수 쪽을 본다`);
  t.ok(Math.abs(pose.angAc - pose.angTo) < 0.02, `외부 보기의 시선이 항공기를 지난다 (${(pose.angAc * 57.3).toFixed(1)}° · ${(pose.angTo * 57.3).toFixed(1)}°)`);
  t.ok(pose.ckAt < 1 && pose.ckEye > 0 && pose.ckEye < 5 && pose.ckAhead, `조종석 보기는 내 자리 눈높이에서 기수 쪽 (눈 +${pose.ckEye}m)`);

  // ── ③ 입체 높이(MSL) ──────────────────────────────────────────────
  // 지형 높이를 200m 로 고정해 '고도 − 지형' 을 확인한다
  const msl = await page.evaluate(() => {
    const realElev = _tcElev;
    window._tcElev = () => 200;
    const saved = { wps: S.wps, awp: S.awp, plan: planAltFt, on: Object.assign({}, aspcOn), vfr: vfrLayerOn };
    try {
      S.wps = [{ ident: 'AAA', lat: 37.40, lon: 126.40 }, { ident: 'BBB', lat: 37.50, lon: 126.40 }];
      S.awp = 1; planAltFt = 1500;
      const R = _v3Route(), P = _v3Points([37.45, 126.40]);
      const topFt = R.ribbon.map(f => f.properties.h);
      // 공역 — 하한 GND · 상한 FL 숫자로 읽히는 것 하나
      const a = AIRSPACE_DB.find(x => { const r = aspcAltRange(x.alt, 0); return r && r.lo === -Infinity && r.hi !== Infinity && r.hi < 25000 && (x.poly || x.circle); });
      for (const k of Object.keys(aspcOn)) delete aspcOn[k];
      let A = null, hiFt = null;
      if (a) {
        aspcOn[a.id] = true;
        const c = a.circle ? a.circle.c : a.poly[0];
        A = _v3Airspaces(c); hiFt = aspcAltRange(a.alt, 0).hi;
      }
      return {
        n: R.ribbon.length, curtain: R.curtain.length, wantN: Math.ceil(distance(37.40, 126.40, 37.50, 126.40) / 0.25 - 1e-9),
        topMin: Math.min(...topFt), topMax: Math.max(...topFt), want: 1500 * 0.3048 - 200,
        act: R.ribbon.every(f => f.properties.c === '#ff3df0'),
        curtainBase: R.curtain.every(f => f.properties.b === 0),
        wp: P.labels.filter(l => l.k !== 'vfr').map(l => l.t).join(','),
        aspc: a && a.id, walls: A ? A.walls.length : 0,
        wallLo: A && A.walls.length ? A.walls[0].properties.b : null,
        wallHi: A && A.walls.length ? A.walls[0].properties.h : null, wantHi: hiFt == null ? null : hiFt * 0.3048 - 200,
      };
    } finally {
      window._tcElev = realElev;
      S.wps = saved.wps; S.awp = saved.awp; planAltFt = saved.plan;
      for (const k of Object.keys(aspcOn)) delete aspcOn[k];
      Object.assign(aspcOn, saved.on);
    }
  });
  // 0.1° 위도 ≈ 6NM → 0.25NM 조각 24~25개
  t.ok(msl.n === msl.wantN && msl.curtain === msl.wantN && msl.n >= 24, `경로를 0.25NM 조각으로 세운다 (리본 ${msl.n} · 커튼 ${msl.curtain})`);
  t.ok(Math.abs(msl.topMin - msl.want) < 0.5 && Math.abs(msl.topMax - msl.want) < 0.5,
    `리본 윗면 = 계획 고도 1,500ft − 지형 200m = ${msl.want.toFixed(1)}m (${msl.topMin.toFixed(1)})`);
  t.ok(msl.act && msl.curtainBase, '지금 다리는 마젠타 · 커튼은 땅에서부터');
  t.eq(msl.wp, 'AAA,BBB', '계획 지점마다 기둥 · 이름표');
  t.ok(msl.aspc && msl.walls > 0 && msl.wallLo === 0 && Math.abs(msl.wallHi - msl.wantHi) < 0.5,
    `공역 벽은 하한~상한 MSL 로 (${msl.aspc} · 벽 ${msl.walls}조각 · 위 ${msl.wallHi && msl.wallHi.toFixed(0)}m)`);

  // ── ④ 3D 로 바꾸고 시점 고르기 ────────────────────────────────────
  const on = await page.evaluate(async ([lat, lon]) => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    S.lat = lat; S.lon = lon; S.hdg = 90; S.alt = 3000;
    if (followMode) toggleFollow();
    document.getElementById('dim-btn').click();
    for (let n = 0; n < 40 && !_ml3dReady; n++) await wait(50);
    for (let n = 0; n < 60 && !(_ml3d && _ml3d.getSource('ac-trail')); n++) await wait(50);   // 스타일이 읽힐 때까지(타일은 기다리지 않는다)
    v3Tick();
    const built = !!_ml3d.getLayer('v3-ribbon') && !!_ml3d.getLayer('v3-walls') && _ml3d.getTerrain().exaggeration === 1;
    return { built, on: _view3dOn, label: document.getElementById('dim-btn').textContent, bar: document.getElementById('v3-bar').classList.contains('active') };
  }, [LAT, LON]);
  t.ok(on.built, '타일을 못 받아도(통신 끊김) 입체 층을 올리고 지형은 실제 높이(과장 1배)로');
  t.ok(on.on && on.label === '3D' && on.bar, `2D/3D 단추로 3D 가 켜지고 시점 단추가 보인다 (${on.label})`);

  // 카메라 자리(경위도 · 높이 m)
  const camAt = () => page.evaluate(() => {
    const p = _ml3d.transform.getCameraPosition(), ll = p.lngLat;
    return { lat: ll.lat, lon: ll.lng, alt: p.altitude, b: Math.round(normA(_ml3d.getBearing())), pitch: Math.round(_ml3d.getPitch()),
             follow: followMode, cam: V3.cam, mk: _ml3dMarker ? _ml3dMarker.getElement().style.display : 'none' };
  });
  const pick = async mode => {
    await page.evaluate(m => { document.querySelector(`#v3-bar [data-cam="${m}"]`).click(); updateAcOnMap(); }, mode);
    await page.waitForTimeout(150);
    return camAt();
  };
  const ch = await pick('chase');
  t.ok(ch.cam === 'chase' && ch.follow, '외부 보기를 고르면 따라가기가 켜진다');
  t.ok(ch.b === 90 && ch.lon < LON && ch.pitch >= 50 && ch.pitch <= 85,
    `외부 보기 — 기수(090°) 쪽을 항공기 뒤에서 (방위 ${ch.b}° · 기울기 ${ch.pitch}° · 카메라 경도 ${ch.lon.toFixed(4)})`);
  t.ok(ch.mk === 'none', '외부 보기에서는 지면에 붙는 표식 대신 고도에 띄운 항공기를 그린다');

  const ck = await pick('cockpit');
  const ckD = Math.hypot((ck.lat - LAT) * 111000, (ck.lon - LON) * 88000);
  t.ok(ck.cam === 'cockpit' && ck.b === 90 && ckD < 30 && ck.pitch >= 75,
    `조종석 보기 — 내 자리(${ckD.toFixed(0)}m)에서 기수 방향으로 (기울기 ${ck.pitch}°)`);
  t.ok(Math.abs(ck.alt - 3000 * 0.3048) < 400, `카메라 높이가 항공기 고도 근처 (${Math.round(ck.alt)}m)`);

  // 비행 중 — 기수가 바뀌면 시점도 따라 돈다
  const turn = await page.evaluate(async () => {
    S.hdg = 180; updateAcOnMap();
    await new Promise(r => setTimeout(r, 120));
    return Math.round(normA(_ml3d.getBearing()));
  });
  t.eq(turn, 180, `기수를 따라 시점이 돈다 (${turn}°)`);

  // 손으로 따라가기를 끄면 자유 보기로
  const free = await page.evaluate(async () => {
    toggleFollow();
    v3Tick();
    return { cam: V3.cam, on: document.querySelector('#v3-bar [data-cam="free"]').classList.contains('on'),
             mk: _ml3dMarker ? _ml3dMarker.getElement().style.display : '' };
  });
  t.ok(free.cam === 'free' && free.on && free.mk === '', '따라가기를 끄면 자유 보기 · 원래 표식이 돌아온다');

  // 입체 보이기/숨기기 · 2D 로 돌아가기
  const fin = await page.evaluate(async () => {
    const before = V3.objs;
    document.getElementById('v3-objs').click();
    const after = V3.objs, pressed = document.getElementById('v3-objs').getAttribute('aria-pressed');
    document.getElementById('v3-objs').click();
    document.getElementById('dim-btn').click();
    await new Promise(r => setTimeout(r, 80));
    return { flip: before !== after, pressed, off: !_view3dOn, label: document.getElementById('dim-btn').textContent,
             bar: document.getElementById('v3-bar').classList.contains('active') };
  });
  t.ok(fin.flip && fin.pressed === 'false', '입체 단추로 경로 · 공역 · 체크포인트를 숨긴다');
  t.ok(fin.off && fin.label === '2D' && !fin.bar, '다시 누르면 2D 로');
}
