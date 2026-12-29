'use strict';
function svgIc(bg, fg, body) { return '<rect width="48" height="48" fill="' + bg + '"/><g fill="none" stroke="' + fg + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>'; }
const EXT_ICONS = {
  P_JN: svgIc('#3a1420', '#ffd58a', '<circle cx="15" cy="15" r="6"/><circle cx="33" cy="15" r="6"/><circle cx="15" cy="33" r="6"/><circle cx="33" cy="33" r="6"/>'),
  K_JQ: svgIc('#3a1420', '#ffd58a', '<circle cx="24" cy="28" r="12"/><path d="M24 16V8h8M12 28h24"/>'),
  K_JW: svgIc('#3a1420', '#ffd58a', '<path d="M6 40L40 8M28 8h12v12M8 26l6 6M18 18l6 6"/>'),
  K_JE: svgIc('#3a1420', '#ffd58a', '<path d="M24 6l6 12 12 6-12 6-6 12-6-12-12-6 12-6z"/><circle cx="24" cy="24" r="3"/>'),
  K_JR: svgIc('#3a1420', '#ffd58a', '<circle cx="24" cy="24" r="15"/><path d="M24 3v13M24 32v13M3 24h13M32 24h13"/>'),
  P_MG: svgIc('#3a1c10', '#ffb04a', '<path d="M24 6l15 6v12c0 10-7 15-15 18-8-3-15-8-15-18V12z"/>'),
  K_MQ: svgIc('#3a1c10', '#ffb04a', '<path d="M22 14l14 4 4 12-9 9-13-4-3-12zM6 10l8 6M4 22l8 2M14 4l4 8"/>'),
  K_MW: svgIc('#3a1c10', '#ffb04a', '<path d="M10 22h28v10l-6 8H16l-6-8zM14 22v-8M22 22V10M30 22v-10M38 22v-6"/>'),
  K_ME: svgIc('#3a1c10', '#ffb04a', '<circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="16"/><path d="M4 42h40"/>'),
  K_MR: svgIc('#3a1c10', '#ffb04a', '<path d="M8 8l18 18M26 12v14H12M8 40h32M14 34l-4-6M34 34l4-6M30 30l6-10"/>'),
  P_FX: svgIc('#4a1830', '#ffc4a0', '<path d="M24 40C10 30 8 20 14 14c4-4 8-2 10 2 2-4 6-6 10-2 6 6 4 16-10 26z"/>'),
  K_FQ: svgIc('#4a1830', '#ffc4a0', '<circle cx="31" cy="17" r="10"/><path d="M6 42c4-10 10-16 18-18M8 30l8-4"/>'),
  K_FW: svgIc('#4a1830', '#ffc4a0', '<circle cx="24" cy="10" r="5"/><circle cx="11" cy="34" r="5"/><circle cx="37" cy="34" r="5"/><path d="M32 12c6 4 8 9 8 14M16 40c5 3 11 3 16 0"/>'),
  K_FE: svgIc('#4a1830', '#ff8ab8', '<path d="M30 38C18 30 16 22 21 18c3-3 7-1 9 2 2-3 6-5 9-2 5 4 3 12-9 20zM4 24h10M6 14l9 4M6 34l9-4"/>'),
  K_FR: svgIc('#4a1830', '#ffc4a0', '<path d="M6 38l12-12M16 40l18-18M28 42l12-12M28 8h12v12M40 8L26 22"/>'),
  P_WD: svgIc('#0e2a24', '#7affc0', '<path d="M24 6c8 10 12 15 12 22a12 12 0 0 1-24 0c0-7 4-12 12-22z"/>'),
  K_WQ: svgIc('#0e2a24', '#7affc0', '<path d="M6 40l20-20M26 20c0-10 8-14 14-10M26 20c10 0 14 6 12 14M38 34l-8-4"/>'),
  K_WW: svgIc('#0e2a24', '#7affc0', '<path d="M18 14h12l4 22H14zM20 14c0-8 8-8 8 0M14 42h20"/><circle cx="24" cy="26" r="4"/>'),
  K_WE: svgIc('#0e2a24', '#7affc0', '<path d="M6 34c10-18 26-18 36-6M32 30l10-2-2-10M10 42l6-6"/>'),
  K_WR: svgIc('#0e2a24', '#7affc0', '<path d="M24 6l17 12-6 21H13L7 18z"/><path d="M24 17v14M17 24h14"/>')
};
function sk(n, ic, cds, costs, r) { return { n: n, ic: ic, cd: cds[0], cost: costs[0], cds: cds, costs: costs, r: r }; }
function heroDef(name, icon, o, skills) {
  return Object.assign({ name: name, icon: icon, mana: true, asg: 0.03, apg: 0, ap: 0, windup: 0.22, regg: 0.15, mprg: 0.14, skills: skills }, o);
}
DEFS.jin = heroDef('쉐이크 사수', '🥤', { hp: 585, hpg: 107, mp: 300, mpg: 50, ad: 62, adg: 4.4, armor: 24, arg: 4.7, mr: 30, mrg: 1.3, speed: 3.3, as: 0.625, range: 5.5, regen: 1.2, mpr: 1.6 }, [
  sk('튕기는 단백질', 'K_JQ', [9, 8, 7, 6, 5], [40, 45, 50, 55, 60], 6),
  sk('빨대 저격', 'K_JW', [14, 13, 12, 11, 10], [50, 60, 70, 80, 90], 14),
  sk('쏟은 쉐이크', 'K_JE', [16, 15, 14, 13, 12], [40, 40, 40, 40, 40], 8),
  sk('네 모금 원샷', 'K_JR', [90, 75, 60], [100, 100, 100], 22)
]);
DEFS.magma = heroDef('스쿼트 장인', '🦵', { hp: 660, hpg: 118, mp: 280, mpg: 45, ad: 62, adg: 4, armor: 38, arg: 5.2, mr: 32, mrg: 2.05, speed: 3.4, as: 0.66, range: 1.75, regen: 1.8, mpr: 1.5 }, [
  sk('원판 굴리기', 'K_MQ', [8, 8, 8, 8, 8], [60, 65, 70, 75, 80], 6.5),
  sk('달군 허벅지', 'K_MW', [12, 11, 10, 9, 8], [30, 35, 40, 45, 50], 1.8),
  sk('쿵 앉기', 'K_ME', [7, 6.5, 6, 5.5, 5], [50, 55, 60, 65, 70], 3.2),
  sk('풀스쿼트 돌진', 'K_MR', [110, 95, 80], [100, 100, 100], 9)
]);
DEFS.fox = heroDef('거울 셀카족', '🤳', { hp: 560, hpg: 104, mp: 400, mpg: 30, ad: 53, adg: 3, ap: 40, apg: 9, armor: 22, arg: 4.7, mr: 30, mrg: 1.3, speed: 3.4, as: 0.67, range: 5.2, regen: 1.3, mpr: 1.8 }, [
  sk('플래시 셀카', 'K_FQ', [7, 7, 7, 7, 7], [55, 60, 65, 70, 75], 8.5),
  sk('좋아요 세 개', 'K_FW', [9, 8, 7, 6, 5], [40, 40, 40, 40, 40], 5.5),
  sk('같이 찍어요', 'K_FE', [14, 13, 12, 11, 10], [70, 70, 70, 70, 70], 9),
  sk('각도 바꾸기', 'K_FR', [120, 100, 80], [100, 100, 100], 4)
]);
DEFS.warden = heroDef('새벽반 어르신', '👴', { hp: 620, hpg: 115, mp: 280, mpg: 44, ad: 56, adg: 2.6, armor: 33, arg: 4, mr: 30, mrg: 1.5, speed: 3.35, as: 0.62, range: 4.2, regen: 1.6, mpr: 1.4 }, [
  sk('밴드 갈고리', 'K_WQ', [18, 16, 14, 12, 10], [80, 80, 80, 80, 80], 9.5),
  sk('이리 와 보게', 'K_WW', [20, 19, 18, 17, 16], [60, 65, 70, 75, 80], 8),
  sk('밴드 휘두르기', 'K_WE', [12, 11, 10, 9, 8], [60, 70, 80, 90, 100], 2.8),
  sk('인생 이야기 감옥', 'K_WR', [120, 100, 80], [100, 100, 100], 3.5)
]);
const fxMats = new Map();
function fxMat(color, opacity) {
  const key = color + ':' + opacity;
  let m = fxMats.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending }); fxMats.set(key, m); }
  return m;
}
const shotGeo = new THREE.SphereGeometry(1, 10, 8);
const postGeo = new THREE.BoxGeometry(1, 1, 1);
const shots = [];
const zones = [];
function shoot(u, o) {
  let s = null;
  for (let i = 0; i < shots.length; i++) if (!shots[i].on) { s = shots[i]; break; }
  if (!s) {
    s = { mesh: new THREE.Mesh(shotGeo, fxMat(0xffffff, 0.9)), seen: new Set() };
    scene.add(s.mesh);
    shots.push(s);
  }
  s.on = true;
  s.owner = u;
  s.team = u.team;
  s.x = o.x !== undefined ? o.x : u.x;
  s.z = o.z !== undefined ? o.z : u.z;
  s.dx = o.dx || 0;
  s.dz = o.dz || 0;
  s.speed = o.speed;
  s.left = o.range;
  s.radius = o.rad || 0.3;
  s.color = o.color;
  s.home = o.home || null;
  s.hit = o.hit;
  s.end = o.end || null;
  s.block = o.block !== false;
  s.trail = 0;
  s.seen.clear();
  s.mesh.material = fxMat(o.color, 0.9);
  s.mesh.scale.setScalar(o.size || s.radius * 0.7);
  s.mesh.position.set(s.x, 1.1, s.z);
  s.mesh.visible = true;
  return s;
}
function stopShot(s, run) {
  s.on = false;
  s.mesh.visible = false;
  if (run && s.end) s.end(s);
}
function updateShot(s, dt) {
  const step = s.speed * dt;
  const ox = s.x;
  const oz = s.z;
  if (s.home) {
    const t = s.home;
    if (!t.alive) { stopShot(s, true); return; }
    const hx = t.x - s.x;
    const hz = t.z - s.z;
    const hd = Math.sqrt(hx * hx + hz * hz);
    if (hd > 0.001) { s.dx = hx / hd; s.dz = hz / hd; }
    if (hd <= step + t.radius) {
      s.x = t.x;
      s.z = t.z;
      s.on = false;
      s.mesh.visible = false;
      if (t !== s.owner) s.hit(s, t);
      else if (s.end) s.end(s);
      return;
    }
    s.x += s.dx * step;
    s.z += s.dz * step;
  } else {
    s.x += s.dx * step;
    s.z += s.dz * step;
  }
  if (s.block && projWallBlocked(s, ox, oz)) { stopShot(s, false); return; }
  if (!s.home) {
    collectLine(s.team, ox, oz, s.dx, s.dz, step, s.radius);
    let best = null;
    let bd = 1e9;
    for (let i = 0; i < hitN; i++) {
      const e = hitBuf[i];
      if (s.seen.has(e)) continue;
      const a = (e.x - ox) * s.dx + (e.z - oz) * s.dz;
      if (a < bd) { bd = a; best = e; }
    }
    if (best) {
      s.seen.add(best);
      if (s.hit(s, best)) { stopShot(s, false); return; }
    }
    s.left -= step;
    if (s.left <= 0) { stopShot(s, true); return; }
  }
  s.mesh.position.set(s.x, 1.1, s.z);
  s.trail -= dt;
  if (s.trail <= 0) { s.trail = 0.05; sparkBurst(s.x, 1.1, s.z, 2, 0.8, 0.5, s.color, 0.22); }
}
function addZone(z) {
  z.on = true;
  z.age = 0;
  zones.push(z);
  if (z.mesh) scene.add(z.mesh);
  return z;
}
function dropZone(i) {
  const z = zones[i];
  z.on = false;
  if (z.mesh) scene.remove(z.mesh);
  zones.splice(i, 1);
}
function updateRoster(dt) {
  for (let i = 0; i < shots.length; i++) if (shots[i].on) updateShot(shots[i], dt);
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    z.age += dt;
    if (z.tick(z, dt) === true || z.age >= z.life) dropZone(i);
  }
}
function strike(u, e, a, type) {
  skillHit(u, e, 1);
  damage(u, e, a, type);
}
function slowUnit(e, amt, t) {
  e.slowT = Math.max(e.slowT, t);
  e.slowAmt = Math.max(e.slowAmt, amt);
}
function aimDir(u, tx, tz) {
  const dx = tx - u.x;
  const dz = tz - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.01) return { x: Math.sin(u.yaw), z: Math.cos(u.yaw), d: 0 };
  u.yaw = Math.atan2(dx, dz);
  return { x: dx / d, z: dz / d, d: d };
}
function pickNear(u, x, z, range, skip) {
  let best = null;
  let bs = 1e9;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || e.isStruct || e.invulT > 0 || !e.targetable || (skip && skip.has(e))) continue;
    const rx = e.x - u.x;
    const rz = e.z - u.z;
    if (rx * rx + rz * rz > (range + e.radius) * (range + e.radius)) continue;
    const s = (e.x - x) * (e.x - x) + (e.z - z) * (e.z - z) - (e.isChamp ? 6 : 0);
    if (s < bs) { bs = s; best = e; }
  }
  return best;
}
function leap(u, x, z, time, height, done) {
  x = clampX(x);
  z = clampZ(z);
  u.order = 0;
  u.target = null;
  u.windT = 0;
  u.lockT = Math.max(u.lockT, time + 0.02);
  addZone({
    life: time + 0.5, sx: u.x, sz: u.z,
    tick: function (q) {
      if (!u.alive) return true;
      const k = Math.min(1, q.age / time);
      u.x = q.sx + (x - q.sx) * k;
      u.z = q.sz + (z - q.sz) * k;
      u.arcH = Math.sin(k * Math.PI) * height;
      if (k >= 1) { u.arcH = 0; clampUnit(u); if (done) done(); return true; }
      return false;
    }
  });
}
function lvlVal(u, slot, base, per) { return base + per * (rk(u, slot) - 1); }
function atkShot(u, t, color, speed, dmg, after) {
  sfx(32, u.x, u.z);
  shoot(u, { speed: speed, range: 30, color: color, size: 0.2, home: t, block: true, hit: function (s, e) { damage(u, e, dmg, 0); if (u.nash) damage(u, e, 15 + u.ap * 0.2, 1); if (after) after(e); } });
}
function foxHit(u) {
  u.ex.hits++;
  if (u.ex.hits >= 9) {
    u.ex.hits = 0;
    healUnit(u, 40 + u.level * 6 + u.ap * 0.2);
  }
}
function foxBolts(u) {
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const e = pickNear(u, u.x, u.z, 6, used) || pickNear(u, u.x, u.z, 6, null);
    if (!e) return;
    used.add(e);
    shoot(u, { speed: 13, range: 20, color: 0xff9ad0, size: 0.22, home: e, hit: function (s, v) { strike(u, v, lvlVal(u, 3, 60, 35) + u.ap * 0.35, 1); foxHit(u); } });
  }
}
function foxDash(u, tx, tz) {
  const a = aimDir(u, tx, tz);
  const len = Math.min(4, Math.max(1.5, a.d));
  u.ex.rN--;
  u.ex.rGap = 0.9;
  ringFx(u.x, u.z, 0.3, 1.8, 0xff9ad0, 0.3);
  leap(u, u.x + a.x * len, u.z + a.z * len, 0.18, 0.3, function () { foxBolts(u); });
}
function jinShot(u, tx, tz) {
  const a = aimDir(u, tx, tz);
  const n = u.ex.rN--;
  u.ex.rGap = 0.75;
  const last = n === 1;
  sfx(13, u.x, u.z);
  startAnim(u, 1, 0.4);
  addShake(last ? 0.3 : 0.15, 0.2);
  shoot(u, {
    speed: 26, range: 22, rad: 0.55, size: last ? 0.5 : 0.34, color: last ? 0xffd75a : 0xff7a9a, dx: a.x, dz: a.z,
    hit: function (s, e) {
      const miss = 1 - e.hp / e.maxHp;
      strike(u, e, (lvlVal(u, 3, 60, 40) + u.ad * 0.4) * (1 + miss * 1.5) * (last ? 2 : 1), 0);
      slowUnit(e, 0.6, 0.75);
      return e.isChamp;
    }
  });
  if (u.ex.rN <= 0) u.ex.rT = 0;
}
function hookHit(u, e) {
  strike(u, e, lvlVal(u, 0, 80, 40) + u.ap * 0.5, 1);
  if (!e.alive) return;
  const dx = u.x - e.x;
  const dz = u.z - e.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  const pull = Math.max(0, Math.min(3, d - 1.6));
  if (d > 0.1 && pull > 0) pushUnit(e, dx / d * pull / 0.8, dz / d * pull / 0.8, 0.8);
  e.stunT = Math.max(e.stunT, 1.1);
  u.ex.hook = e;
  u.ex.hookT = 2.5;
  u.cd[0] = Math.max(u.cd[0], 0);
  const chain = new THREE.Mesh(postGeo, fxMat(0x6affb0, 0.8));
  addZone({
    life: 1, mesh: chain,
    tick: function (q) {
      if (!u.alive || !e.alive) return true;
      const cx = e.x - u.x;
      const cz = e.z - u.z;
      chain.position.set(u.x + cx / 2, 1.1, u.z + cz / 2);
      chain.scale.set(0.08, 0.08, Math.sqrt(cx * cx + cz * cz));
      chain.rotation.y = Math.atan2(cx, cz);
      return false;
    }
  });
}
function lantern(u, x, z) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(shotGeo, fxMat(0x6affb0, 0.9));
  core.scale.setScalar(0.32);
  core.position.y = 0.8;
  const ring = new THREE.Mesh(teamRingGeo, fxMat(0x6affb0, 0.7));
  ring.position.y = 0.08;
  ring.scale.set(1.3, 1, 1.3);
  g.add(core);
  g.add(ring);
  g.position.set(x, 0, z);
  const amt = lvlVal(u, 1, 60, 40) + u.ex.souls * 2;
  const used = new Set();
  addZone({
    life: 5, mesh: g,
    tick: function (q) {
      core.position.y = 0.8 + Math.sin(q.age * 4) * 0.12;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c.team !== u.team || !c.alive || used.has(c)) continue;
        const dx = c.x - x;
        const dz = c.z - z;
        if (dx * dx + dz * dz > 3.2) continue;
        used.add(c);
        if (amt > c.shield) { c.shield = amt; c.shieldT = 3; }
        discFx(c.x, 1, c.z, 0.3, 1.6, 0x6affb0, 0.3);
        const far = (c.x - u.x) * (c.x - u.x) + (c.z - u.z) * (c.z - u.z) > 9;
        if (c !== u && u.alive && far && c.stunT <= 0 && c.airT <= 0 && c.forceT <= 0 && c.recallT <= 0 && !(c.kind === 'jin' && c.ex.rT > 0) && (c !== player || c.hp < c.maxHp * 0.6)) leap(c, u.x, u.z, 0.45, 1.6, null);
      }
      return false;
    }
  });
}
function soulCage(u) {
  const x = u.x;
  const z = u.z;
  const R = 3.5;
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const b = a + Math.PI * 2 / 5;
    const x0 = Math.sin(a) * R;
    const z0 = Math.cos(a) * R;
    const x1 = Math.sin(b) * R;
    const z1 = Math.cos(b) * R;
    const w = new THREE.Mesh(postGeo, fxMat(0x6affb0, 0.35));
    w.position.set((x0 + x1) / 2, 0.7, (z0 + z1) / 2);
    w.scale.set(0.14, 1.4, Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)));
    w.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    g.add(w);
  }
  g.position.set(x, 0, z);
  const inner = new Map();
  const done = new Set();
  addZone({
    life: 5, mesh: g,
    tick: function () {
      for (let i = 0; i < units.length; i++) {
        const e = units[i];
        if (e.team === u.team || !e.alive || e.isStruct || done.has(e)) continue;
        const d = Math.sqrt((e.x - x) * (e.x - x) + (e.z - z) * (e.z - z));
        const now = d < R * 0.9;
        const was = inner.get(e);
        inner.set(e, now);
        if (was === undefined || was === now || e.invulT > 0 || d > R + 1.5) continue;
        done.add(e);
        slowUnit(e, 0.9, 2);
        strike(u, e, lvlVal(u, 3, 250, 150) + u.ap, 1);
      }
      return false;
    }
  });
}
function soulGain(d) {
  if (d.isStruct) return;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c.kind !== 'warden' || !c.alive || c.team === d.team || c.ex.souls >= 40) continue;
    const dx = c.x - d.x;
    const dz = c.z - d.z;
    if (dx * dx + dz * dz > 49) continue;
    c.ex.souls++;
    recalc(c);
  }
}
const EXT = {
  jin: {
    cls: '원딜', rec: [14, 24, 18, 19],
    name: '쉐이크 사수', role: '네 모금의 저격수', model: 'gunner', ring: 1.05, handY: 0.95, color: 0xff7a9a, sfx: 10, letter: 'J', passive: 'P_JN', ord: [0, 1, 2],
    reset: function (u) { u.ex = { ammo: 4, reload: 0, rN: 0, rT: 0, rGap: 0, traps: 0, hits: 0, souls: 0, wT: 0, hook: null, hookT: 0 }; },
    attack: function (u, t) {
      if (u.ex.ammo <= 0) return true;
      const last = u.ex.ammo === 1;
      u.ex.ammo--;
      u.ex.reload = u.ex.ammo <= 0 ? 2.2 : 6;
      atkShot(u, t, last ? 0xffd75a : 0xff9ab0, 17, last ? u.ad * 1.75 + (t.isStruct ? 0 : (t.maxHp - t.hp) * 0.15) : atkDmg(u), last ? function () { u.speedBoostT = 2; u.speedBoost = 0.25; } : null);
      return true;
    },
    update: function (u, dt) {
      const x = u.ex;
      if (x.ammo < 4 && x.reload > 0) {
        x.reload -= dt;
        if (x.reload <= 0) x.ammo = 4;
      }
      if (x.ammo <= 0 && u.atkCd < x.reload) u.atkCd = x.reload;
      if (x.rT > 0) {
        x.rT -= dt;
        if (x.rGap > 0) x.rGap -= dt;
        if (u.order === 1 || u.stunT > 0 || u.airT > 0 || u.forceT > 0) x.rT = 0;
        else { u.order = 0; u.windT = 0; u.lockT = Math.max(u.lockT, 0.05); }
        if (x.rT <= 0) x.rN = 0;
      }
    },
    recast: function (u, slot, tx, tz) {
      if (slot !== 3 || u.ex.rT <= 0 || u.ex.rN <= 0 || u.ex.rGap > 0) return false;
      jinShot(u, tx, tz);
      return true;
    },
    cast: function (u, slot, tx, tz) {
      const a = aimDir(u, tx, tz);
      if (slot === 0) {
        const t = pickNear(u, tx, tz, 6, null);
        if (!t) { castFail = '대상이 없습니다'; return false; }
        const used = new Set();
        let left = 4;
        let mul = 1;
        const bounce = function (fx, fz, e) {
          used.add(e);
          shoot(u, {
            x: fx, z: fz, speed: 13, range: 20, color: 0xffd58a, size: 0.24, home: e,
            hit: function (s, v) {
              strike(u, v, (lvlVal(u, 0, 45, 25) + u.ad * 0.45) * mul, 0);
              if (!v.alive) mul += 0.35;
              left--;
              if (left <= 0) return;
              let nx = null;
              let nd = 16;
              for (let i = 0; i < units.length; i++) {
                const m = units[i];
                if (m.team === u.team || !m.alive || m.isStruct || m.invulT > 0 || used.has(m)) continue;
                const d = (m.x - v.x) * (m.x - v.x) + (m.z - v.z) * (m.z - v.z);
                if (d < nd) { nd = d; nx = m; }
              }
              if (nx) bounce(v.x, v.z, nx);
            }
          });
        };
        bounce(u.x, u.z, t);
        return true;
      }
      if (slot === 1) {
        u.lockT = Math.max(u.lockT, 0.55);
        u.order = 0;
        beamFx(u.x, u.z, 1.1, u.x + a.x * 14, u.z + a.z * 14);
        addZone({
          life: 1,
          tick: function (q) {
            if (q.age < 0.5) return false;
            if (!u.alive || u.stunT > 0 || u.airT > 0) return true;
            sfx(13, u.x, u.z);
            shoot(u, {
              speed: 45, range: 14, rad: 0.45, size: 0.4, color: 0xfff0c0, dx: a.x, dz: a.z,
              hit: function (s, e) {
                strike(u, e, lvlVal(u, 1, 50, 35) + u.ad * 0.5, 0);
                if (e.isChamp) slowUnit(e, 0.95, 1.2);
                return e.isChamp;
              }
            });
            return true;
          }
        });
        return true;
      }
      if (slot === 2) {
        const len = Math.min(8, a.d);
        const x = clampX(u.x + a.x * len);
        const z = clampZ(u.z + a.z * len);
        const mesh = new THREE.Mesh(teamRingGeo, fxMat(0xff7a9a, 0.45));
        mesh.position.set(x, 0.1, z);
        mesh.scale.set(0.8, 1, 0.8);
        u.ex.traps++;
        const id = u.ex.traps;
        addZone({
          life: 30, mesh: mesh,
          tick: function (q) {
            if (u.ex.traps - id >= 3) return true;
            if (q.age < 0.8) return false;
            collectCircle(u.team, x, z, 0.9, false);
            if (hitN === 0) return false;
            collectCircle(u.team, x, z, 2, false);
            ringFx(x, z, 0.3, 2.2, 0xff7a9a, 0.45);
            sparkBurst(x, 0.6, z, 16, 3, 2, 0xffd0dc, 0.5);
            const n = hitN;
            const list = hitBuf.slice(0, n);
            for (let i = 0; i < n; i++) { slowUnit(list[i], 0.45, 2); strike(u, list[i], lvlVal(u, 2, 70, 30) + u.ad * 0.4, 1); }
            return true;
          }
        });
        return true;
      }
      u.ex.rN = 4;
      u.ex.rT = 7;
      u.ex.rGap = 0.4;
      u.order = 0;
      ringFx(u.x, u.z, 0.5, 3, 0xff7a9a, 0.5);
      return true;
    },
    channel: function (u) {
      if (u.ex.rT <= 0) return false;
      if (u.ex.rGap <= 0) {
        const t = pickNear(u, u.x, u.z, 20, null);
        if (t && t.isChamp) jinShot(u, t.x, t.z);
        else u.ex.rT = 0;
      }
      return true;
    },
    ai: function (u, t, hr, d) {
      if (t.isChamp && u.cd[3] <= 0 && d > 6 && d < 18 && t.hp < t.maxHp * 0.55 && cast(u, 3, t.x, t.z)) return;
      if (t.isChamp && u.cd[1] <= 0 && d < 12 && cast(u, 1, t.x, t.z)) return;
      if (u.cd[0] <= 0 && d < 6 && cast(u, 0, t.x, t.z)) return;
      if (t.isChamp && u.cd[2] <= 0 && d < 8) cast(u, 2, t.x, t.z);
    },
    pas: function () { return 0; },
    count: function (u) { return u.ex.ammo; },
    passiveText: ['네 모금 물통', '물통은 4발이며 마지막 모금은 1.75배 피해에 잃은 체력 15%를 더하고 이동 속도를 올립니다. 다 쏘면 2.2초 동안 리필합니다.'],
    desc: [
      '대상에게 단백질을 던져 최대 4번 튕깁니다. 처치할 때마다 다음 피해가 35% 늘어납니다.',
      '0.5초 조준 후 긴 직선을 저격합니다. 처음 맞은 회원에게서 멈추고 1.2초 동안 거의 멈추게 합니다.',
      '덫을 놓습니다. 적이 밟으면 폭발해 피해와 둔화를 줍니다(최대 3개).',
      '제자리에서 초장거리 탄 4발을 쏩니다. R을 다시 누를 때마다 커서 방향으로 발사하며, 마지막 발은 2배 피해입니다. 이동하면 취소됩니다.'
    ]
  },
  magma: {
    cls: '탱커', rec: [19, 17, 24, 14],
    name: '스쿼트 장인', role: '하체 하는 날만 온다', model: 'magma', ring: 1.3, handY: 0.9, color: 0xff9a3a, sfx: 34, letter: 'M', passive: 'P_MG', ord: [0, 2, 1],
    reset: function (u) { u.ex = { wT: 0, hurtAt: -99, souls: 0 }; },
    attack: function (u, t) {
      const d = Math.sqrt((t.x - u.x) * (t.x - u.x) + (t.z - u.z) * (t.z - u.z));
      if (d > u.range + u.radius + t.radius + 0.3) return true;
      sfx(32, u.x, u.z);
      const w = u.ex.wT > 0;
      damage(u, t, atkDmg(u) + (w ? lvlVal(u, 1, 30, 18) + u.armor * 0.2 : 0), 0);
      if (u.nash) damage(u, t, 15 + u.ap * 0.2, 1);
      if (w) {
        collectCircle(u.team, t.x, t.z, 2, false);
        const list = hitBuf.slice(0, hitN);
        for (let i = 0; i < list.length; i++) if (list[i] !== t) damage(u, list[i], lvlVal(u, 1, 20, 12) + u.armor * 0.15, 0);
        ringFx(t.x, t.z, 0.3, 2, 0xff9a3a, 0.25);
      }
      return true;
    },
    update: function (u, dt) {
      if (u.ex.wT > 0) u.ex.wT -= dt;
      if (u.shield <= 0 && gameTime - u.ex.hurtAt > 8) {
        u.shield = u.maxHp * 0.1;
        u.shieldT = 9999;
        u.ex.hurtAt = gameTime;
        ringFx(u.x, u.z, 0.4, 1.8, 0xffc46a, 0.4);
      }
    },
    cast: function (u, slot, tx, tz) {
      const a = aimDir(u, tx, tz);
      if (slot === 0) {
        const t = pickNear(u, tx, tz, 6.5, null);
        if (!t) { castFail = '대상이 없습니다'; return false; }
        shoot(u, {
          speed: 12, range: 20, color: 0xff8a2a, size: 0.36, home: t,
          hit: function (s, e) {
            strike(u, e, lvlVal(u, 0, 70, 45) + u.ap * 0.6 + u.armor * 0.3, 1);
            slowUnit(e, 0.3, 3);
            u.speedBoostT = 3;
            u.speedBoost = 0.3;
          }
        });
        return true;
      }
      if (slot === 1) {
        u.ex.wT = 6;
        u.atkCd = 0;
        ringFx(u.x, u.z, 0.3, 2, 0xffd25a, 0.4);
        return true;
      }
      if (slot === 2) {
        ringFx(u.x, u.z, 0.5, 3.4, 0xff9a3a, 0.4);
        discFx(u.x, 0.3, u.z, 0.6, 3.2, 0xff7a1a, 0.3);
        sparkBurst(u.x, 0.4, u.z, 22, 5, 2, 0xffc46a, 0.45);
        addShake(0.2, 0.2);
        collectCircle(u.team, u.x, u.z, 3.2, false);
        const list = hitBuf.slice(0, hitN);
        for (let i = 0; i < list.length; i++) {
          const e = list[i];
          e.atkCd = Math.max(e.atkCd, 1.4);
          strike(u, e, lvlVal(u, 2, 60, 40) + u.armor * 0.5, 1);
        }
        return true;
      }
      const len = Math.min(9, a.d);
      leap(u, u.x + a.x * len, u.z + a.z * len, 0.4, 1.4, function () {
        ringFx(u.x, u.z, 0.6, 3.6, 0xffd25a, 0.6);
        discFx(u.x, 0.4, u.z, 0.8, 3.4, 0xff5a1a, 0.4);
        sparkBurst(u.x, 0.6, u.z, 40, 7, 3, 0xffa04a, 0.6);
        addShake(0.5, 0.4);
        collectCircle(u.team, u.x, u.z, 3, false);
        const list = hitBuf.slice(0, hitN);
        for (let i = 0; i < list.length; i++) {
          knockUp(list[i], 1.4);
          strike(u, list[i], lvlVal(u, 3, 200, 100) + u.ap * 0.8, 1);
        }
      });
      return true;
    },
    ai: function (u, t, hr, d) {
      if (t.isChamp && u.cd[3] <= 0 && d > 2 && d < 9 && (t.hp < t.maxHp * 0.7 || hr > 0.6) && cast(u, 3, t.x, t.z)) return;
      if (u.cd[2] <= 0 && d < 2.8 && cast(u, 2, t.x, t.z)) return;
      if (u.cd[1] <= 0 && d < 2.4 && cast(u, 1, t.x, t.z)) return;
      if (u.cd[0] <= 0 && d < 6.5 && (t.isChamp || u.mp > u.maxMp * 0.6)) cast(u, 0, t.x, t.z);
    },
    pas: function (u) { return u.shield > 0 ? 0 : Math.max(0, 8 - (gameTime - u.ex.hurtAt)); },
    count: function () { return 0; },
    passiveText: ['굳은살', '8초 동안 피해를 받지 않으면 최대 체력의 10%만큼 보호막이 생깁니다.'],
    desc: [
      '대상에게 원판을 날려 3초 동안 둔화시키고 자신은 빨라집니다.',
      '6초 동안 기본 공격이 강해지고 주변 적에게도 피해를 줍니다. 평타를 초기화합니다.',
      '땅을 내려쳐 주변에 피해를 주고 적의 다음 공격을 늦춥니다.',
      '지정 지점으로 돌진해 범위 안의 적을 1.4초 동안 띄웁니다.'
    ]
  },
  fox: {
    cls: '암살자', rec: [23, 20, 15, 9],
    name: '거울 셀카족', role: '운동 5분 촬영 50분', model: 'fox', ring: 1.0, handY: 1.0, color: 0xff9ad0, sfx: 10, letter: 'F', passive: 'P_FX', ord: [0, 1, 2], ap: true,
    reset: function (u) { u.ex = { hits: 0, rN: 0, rT: 0, rGap: 0, souls: 0 }; },
    update: function (u, dt) {
      const x = u.ex;
      if (x.rT > 0) {
        x.rT -= dt;
        if (x.rGap > 0) x.rGap -= dt;
        if (x.rT <= 0) x.rN = 0;
      }
    },
    recast: function (u, slot, tx, tz) {
      if (slot !== 3 || u.ex.rT <= 0 || u.ex.rN <= 0 || u.ex.rGap > 0 || u.lockT > 0) return false;
      foxDash(u, tx, tz);
      return true;
    },
    cast: function (u, slot, tx, tz) {
      const a = aimDir(u, tx, tz);
      if (slot === 0) {
        shoot(u, {
          speed: 15, range: 8.5, rad: 0.5, size: 0.4, color: 0xffc4a0, dx: a.x, dz: a.z,
          hit: function (s, e) { strike(u, e, lvlVal(u, 0, 45, 28) + u.ap * 0.4, 1); foxHit(u); return false; },
          end: function (s) {
            if (!u.alive) return;
            const bx = u.x - s.x;
            const bz = u.z - s.z;
            const bd = Math.sqrt(bx * bx + bz * bz);
            if (bd < 0.2) return;
            shoot(u, {
              x: s.x, z: s.z, speed: 17, range: bd, rad: 0.5, size: 0.4, color: 0xffffff, dx: bx / bd, dz: bz / bd,
              hit: function (s2, e) { strike(u, e, lvlVal(u, 0, 45, 28) + u.ap * 0.4, 2); foxHit(u); return false; }
            });
          }
        });
        return true;
      }
      if (slot === 1) {
        const used = new Set();
        const first = pickNear(u, tx, tz, 5.5, null);
        if (!first) { castFail = '대상이 없습니다'; return false; }
        let e = first;
        for (let i = 0; i < 3; i++) {
          const mul = used.has(e) ? 0.3 : 1;
          used.add(e);
          shoot(u, { speed: 9 + i * 2, range: 20, color: 0xff7ab0, size: 0.2, home: e, hit: function (s, v) { strike(u, v, (lvlVal(u, 1, 40, 25) + u.ap * 0.3) * mul, 1); foxHit(u); } });
          e = pickNear(u, u.x, u.z, 5.5, used) || first;
        }
        u.speedBoostT = 1.5;
        u.speedBoost = 0.35;
        return true;
      }
      if (slot === 2) {
        shoot(u, {
          speed: 15, range: 9, rad: 0.4, size: 0.34, color: 0xff5a9a, dx: a.x, dz: a.z,
          hit: function (s, e) {
            strike(u, e, lvlVal(u, 2, 60, 30) + u.ap * 0.4, 1);
            foxHit(u);
            if (!e.alive) return true;
            const dx = u.x - e.x;
            const dz = u.z - e.z;
            const d = Math.sqrt(dx * dx + dz * dz);
            const t = lvlVal(u, 2, 1.0, 0.15);
            if (d > 0.6) pushUnit(e, dx / d * 1.8, dz / d * 1.8, t);
            e.stunT = Math.max(e.stunT, t);
            discFx(e.x, 2.4, e.z, 0.2, 0.9, 0xff5a9a, t);
            return true;
          }
        });
        return true;
      }
      u.ex.rN = 3;
      u.ex.rT = 10;
      foxDash(u, tx, tz);
      return true;
    },
    ai: function (u, t, hr, d) {
      if (t.isChamp && u.ex.rN > 0 && u.ex.rGap <= 0 && d > 3 && d < 8) { cast(u, 3, t.x, t.z); return; }
      if (t.isChamp && u.cd[2] <= 0 && d < 8 && cast(u, 2, t.x, t.z)) return;
      if (t.isChamp && u.cd[3] <= 0 && d < 7 && t.hp < t.maxHp * 0.65 && hr > 0.4 && cast(u, 3, t.x, t.z)) return;
      if (u.cd[0] <= 0 && d < 7.5 && cast(u, 0, t.x, t.z)) return;
      if (u.cd[1] <= 0 && d < 5.2) cast(u, 1, t.x, t.z);
    },
    pas: function () { return 0; },
    count: function (u) { return u.ex.hits; },
    passiveText: ['좋아요 충전', '스킬을 9번 맞힐 때마다 체력을 회복합니다.'],
    desc: [
      '플래시를 던졌다가 되돌립니다. 갈 때는 기합 피해, 올 때는 고정 피해를 줍니다.',
      '좋아요 3개가 가까운 적을 쫓아가고 잠시 빨라집니다. 같은 대상의 추가 타격은 30% 피해입니다.',
      '처음 맞은 적을 홀려 자신에게 걸어오게 합니다.',
      '짧게 돌진하며 주변 적에게 하트 3발을 쏩니다. 10초 안에 총 3번 쓸 수 있습니다.'
    ]
  },
  warden: {
    cls: '지원가', rec: [19, 17, 24, 14],
    name: '새벽반 어르신', role: '밴드와 덕담', model: 'warden', ring: 1.2, handY: 0.9, color: 0x6affb0, sfx: 34, letter: 'W', passive: 'P_WD', ord: [0, 2, 1],
    reset: function (u) { u.ex = { souls: u.ex ? u.ex.souls : 0, hook: null, hookT: 0, rT: 0, rN: 0 }; },
    update: function (u, dt) {
      if (u.ex.hookT > 0) { u.ex.hookT -= dt; if (u.ex.hookT <= 0) u.ex.hook = null; }
    },
    recast: function (u, slot) {
      const e = u.ex.hook;
      if (slot !== 0 || u.ex.hookT <= 0 || !e || !e.alive || u.lockT > 0 || u.dashT > 0) return false;
      u.ex.hook = null;
      u.ex.hookT = 0;
      const dx = e.x - u.x;
      const dz = e.z - u.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > 1.4) leap(u, e.x - dx / d * 1.3, e.z - dz / d * 1.3, 0.35, 0.8, null);
      return true;
    },
    cast: function (u, slot, tx, tz) {
      const a = aimDir(u, tx, tz);
      if (slot === 0) {
        u.lockT = Math.max(u.lockT, 0.4);
        u.order = 0;
        beamFx(u.x, u.z, 1.1, u.x + a.x * 9.5, u.z + a.z * 9.5);
        addZone({
          life: 1,
          tick: function (q) {
            if (q.age < 0.35) return false;
            if (!u.alive || u.stunT > 0 || u.airT > 0) return true;
            shoot(u, { speed: 17, range: 9.5, rad: 0.45, size: 0.34, color: 0x6affb0, dx: a.x, dz: a.z, hit: function (s, e) { hookHit(u, e); return true; } });
            return true;
          }
        });
        return true;
      }
      if (slot === 1) {
        const len = Math.min(8, a.d);
        lantern(u, clampX(u.x + a.x * len), clampZ(u.z + a.z * len));
        return true;
      }
      if (slot === 2) {
        collectLine(u.team, u.x - a.x * 2.8, u.z - a.z * 2.8, a.x, a.z, 5.6, 1.1);
        const list = hitBuf.slice(0, hitN);
        for (let i = 0; i < list.length; i++) {
          const e = list[i];
          pushUnit(e, a.x * 7, a.z * 7, 0.3);
          slowUnit(e, 0.35, 1.2);
          strike(u, e, lvlVal(u, 2, 60, 30) + u.ap * 0.4 + u.ex.souls * 2, 1);
        }
        arcFx(u.x, 0.9, u.z, u.yaw, 1.2, 1.0, 3.2, 2.6, 0x6affb0, 0.3, 0, 0);
        return true;
      }
      soulCage(u);
      return true;
    },
    ai: function (u, t, hr, d) {
      if (u.ex.hook && u.ex.hook.isChamp && hr > 0.5 && d > 2 && cast(u, 0, t.x, t.z)) return;
      if (t.isChamp && u.cd[0] <= 0 && !u.ex.hook && d > 2.5 && d < 8.5 && cast(u, 0, t.x, t.z)) return;
      if (t.isChamp && u.cd[3] <= 0 && d < 3 && cast(u, 3, t.x, t.z)) return;
      if (u.cd[2] <= 0 && d < 2.6 && cast(u, 2, u.x * 2 - t.x, u.z * 2 - t.z)) return;
      if (u.cd[1] <= 0 && t.isChamp) {
        let mate = null;
        for (let i = 0; i < champs.length; i++) {
          const c = champs[i];
          if (c !== u && c.team === u.team && c.alive && c.hp < c.maxHp * 0.55 && (c.x - u.x) * (c.x - u.x) + (c.z - u.z) * (c.z - u.z) < 64) mate = c;
        }
        if (mate) cast(u, 1, mate.x, mate.z);
        else if (hr < 0.5) cast(u, 1, u.x, u.z);
      }
    },
    pas: function () { return 0; },
    count: function (u) { return u.ex.souls; },
    passiveText: ['출석 도장', '근처에서 적이 죽으면 도장을 얻어 맷집과 기합이 1씩 오릅니다(최대 40).'],
    desc: [
      '밴드를 던져 처음 맞은 적을 끌어당기고 기절시킵니다. 다시 누르면 그 적에게 날아갑니다.',
      '손짓을 합니다. 닿은 아군은 보호막을 얻고, 멀리 있는 아군은 자신에게 날아옵니다.',
      '밴드를 휘둘러 적을 커서 방향으로 밀고 둔화시킵니다. 뒤쪽을 조준하면 끌어옵니다.',
      '오각형 이야기판을 만듭니다. 벽을 통과하는 적은 큰 피해와 강한 둔화를 받습니다.'
    ]
  }
};
function regHero(kind) {
  SV_KINDS.push(kind);
  KIND_NAME[kind] = EXT[kind].name;
  KIND_ICON[kind] = EXT[kind].passive;
}
for (const kind in EXT) regHero(kind);
function buildExt(kind, team) {
  const e = EXT[kind];
  const g = buildHero(team, e.model, e.ring, e.handY);
  shadowed(g);
  return g;
}
function extTip(p, i) {
  const k = p.def.skills[i];
  const r = p.sl[i];
  const rr = r > 0 ? r : 1;
  let h = '<div class="tn">' + k.n + ' <span class="tl">[' + 'QWER'.charAt(i) + '] 레벨 ' + r + ' / ' + SK_MAX[i] + '</span></div><div>' + EXT[p.kind].desc[i] + '</div>';
  h += '<div>재사용 대기시간: <span class="tv">' + skCd(p, i).toFixed(1) + '초</span></div>';
  h += '<div>기력 소모: <span class="tv">' + k.costs[rr - 1] + '</span></div>';
  if (r <= 0) h += '<div>아직 배우지 않은 스킬입니다.</div>';
  if (canLearn(p, i)) h += '<div class="tv">Shift + ' + 'QWER'.charAt(i) + ' 또는 ↑ 클릭으로 레벨업</div>';
  return h;
}
