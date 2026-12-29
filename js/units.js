'use strict';
function createInhib(team, x) {
  const mesh = buildInhib(team);
  mesh.position.set(x, 0, 0);
  scene.add(mesh);
  mesh.scale.setScalar(0.72);
  const u = newUnit('inhib', team, x, 0, mesh);
  u.hp = u.maxHp = 1200;
  u.armor = 30;
  u.mr = 30;
  u.radius = 1.25;
  u.colR = 1.7;
  u.barW = 70;
  u.headY = 3.0;
  u.name = '정수기';
  structList.push(u);
  return u;
}
function createNexus(team, x) {
  const mesh = buildNexus(team);
  mesh.position.set(x, 0, 0);
  scene.add(mesh);
  const u = newUnit('nexus', team, x, 0, mesh);
  u.hp = u.maxHp = 1500;
  u.armor = 20;
  u.mr = 20;
  u.radius = 2.3;
  u.colR = 2.9;
  u.barW = 120;
  u.headY = 5.2;
  u.targetable = false;
  u.name = '벤치프레스';
  structList.push(u);
  return u;
}
const hitBuf = new Array(64).fill(null);
let hitN = 0;
function collectCircle(team, x, z, r, airOnly) {
  hitN = 0;
  for (let i = 0; i < units.length && hitN < 64; i++) {
    const u = units[i];
    if (u.team === team || !u.alive || u.isStruct || u.invulT > 0) continue;
    if (airOnly && u.airT <= 0) continue;
    const dx = u.x - x;
    const dz = u.z - z;
    const rr = r + u.radius;
    if (dx * dx + dz * dz <= rr * rr) hitBuf[hitN++] = u;
  }
}
function collectLine(team, ox, oz, dx, dz, len, hw) {
  hitN = 0;
  for (let i = 0; i < units.length && hitN < 64; i++) {
    const u = units[i];
    if (u.team === team || !u.alive || u.isStruct || u.invulT > 0) continue;
    const rx = u.x - ox;
    const rz = u.z - oz;
    const along = rx * dx + rz * dz;
    if (along < -u.radius || along > len + u.radius) continue;
    const across = Math.abs(-rx * dz + rz * dx);
    if (across <= hw + u.radius) hitBuf[hitN++] = u;
  }
}
const BUSHES = [
  { x: -11, z: 7.6, hw: 4.4, hd: 2.7 }, { x: -11, z: -7.6, hw: 4.4, hd: 2.7 }, { x: 11, z: 7.6, hw: 4.4, hd: 2.7 }, { x: 11, z: -7.6, hw: 4.4, hd: 2.7 },
  { x: -29, z: 7.6, hw: 4.4, hd: 2.7 }, { x: -29, z: -7.6, hw: 4.4, hd: 2.7 }, { x: 29, z: 7.6, hw: 4.4, hd: 2.7 }, { x: 29, z: -7.6, hw: 4.4, hd: 2.7 }
];
const bushOcc = [new Int8Array(BUSHES.length), new Int8Array(BUSHES.length)];
function bushAt(x, z) {
  for (let i = 0; i < BUSHES.length; i++) {
    const b = BUSHES[i];
    const dx = x - b.x;
    const dz = z - b.z;
    if (dx <= b.hw && dx >= -b.hw && dz <= b.hd && dz >= -b.hd) return i;
  }
  return -1;
}
function updateBush() {
  bushOcc[0].fill(0);
  bushOcc[1].fill(0);
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || u.isStruct) { u.bush = -1; continue; }
    const b = bushAt(u.x, u.z);
    u.bush = b;
    if (b >= 0) bushOcc[u.team][b]++;
  }
}
function hiddenFor(e, vTeam) {
  return e.bush >= 0 && bushOcc[vTeam][e.bush] === 0 && e.revealT <= gameTime;
}
function buildBushes() {
  const nBlade = 72;
  const nClump = 22;
  const nFlower = 7;
  const nLeaf = 26;
  const bladeGeo = mdGeo('props', 'tuft', 'f');
  const clumpGeo = mdGeo('props', 'clump', 'f');
  const flowerGeo = new THREE.OctahedronGeometry(0.1, 0);
  const leafGeo = mdGeo('props', 'leaf', 'f');
  const imB = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), BUSHES.length * nBlade);
  const imC = new THREE.InstancedMesh(clumpGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), BUSHES.length * nClump);
  const imL = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide }), BUSHES.length * nLeaf);
  const imF = new THREE.InstancedMesh(flowerGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), BUSHES.length * nFlower);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const ps = new THREE.Vector3();
  const col = new THREE.Color();
  const eu = new THREE.Euler();
  let seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  const plane = new THREE.PlaneGeometry(1, 1);
  const FL = [0xffffff, 0xffd6ec, 0xfff3a0, 0xd9c8ff, 0x9fe8ff];
  const mossCv = document.createElement('canvas');
  mossCv.width = 128;
  mossCv.height = 128;
  const mg = mossCv.getContext('2d');
  mg.fillStyle = '#17482a';
  mg.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) {
    mg.fillStyle = 'hsla(' + (110 + rnd() * 40) + ',55%,' + (22 + rnd() * 22) + '%,0.55)';
    mg.beginPath();
    mg.arc(rnd() * 128, rnd() * 128, 2 + rnd() * 6, 0, 6.2832);
    mg.fill();
  }
  for (let i = 0; i < 90; i++) {
    mg.strokeStyle = 'rgba(190,255,200,' + (0.12 + rnd() * 0.2) + ')';
    mg.lineWidth = 1;
    const mx = rnd() * 128;
    const my = rnd() * 128;
    mg.beginPath();
    mg.moveTo(mx, my);
    mg.lineTo(mx + (rnd() - 0.5) * 8, my - 4 - rnd() * 8);
    mg.stroke();
  }
  const mossTex = new THREE.CanvasTexture(mossCv);
  const mossMat = new THREE.MeshBasicMaterial({ map: mossTex, transparent: true, opacity: 0.62, depthWrite: false });
  function flat(x, z, w, d, color, op, y) {
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.scale.set(w, d, 1);
    scene.add(m);
  }
  for (let b = 0; b < BUSHES.length; b++) {
    const bu = BUSHES[b];
    const W = bu.hw * 2;
    const D = bu.hd * 2;
    flat(bu.x, bu.z, W + 0.8, D + 0.8, 0x04140a, 0.3, 0.035);
    const mp = new THREE.Mesh(plane, mossMat);
    mp.rotation.x = -Math.PI / 2;
    mp.position.set(bu.x, 0.045, bu.z);
    mp.scale.set(W, D, 1);
    scene.add(mp);
    flat(bu.x, bu.z, W - 1.8, D - 1.8, 0x2a8244, 0.16, 0.052);
    const t = 0.16;
    flat(bu.x, bu.z - bu.hd + t / 2, W, t, 0x8bffa6, 0.9, 0.07);
    flat(bu.x, bu.z + bu.hd - t / 2, W, t, 0x8bffa6, 0.9, 0.07);
    flat(bu.x - bu.hw + t / 2, bu.z, t, D - 2 * t, 0x8bffa6, 0.9, 0.07);
    flat(bu.x + bu.hw - t / 2, bu.z, t, D - 2 * t, 0x8bffa6, 0.9, 0.07);
    for (let i = 0; i < nClump; i++) {
      const per = 2 * (W + D);
      let a = (i < 14 ? (i + rnd() * 0.5) / 14 : rnd()) * per;
      let cx;
      let cz;
      if (i >= 14) { cx = (rnd() - 0.5) * (W - 1.6); cz = (rnd() - 0.5) * (D - 1.2); }
      else if (a < W) { cx = a - W / 2; cz = -bu.hd + 0.5; }
      else if (a < W + D) { cx = W / 2 - 0.5; cz = a - W - D / 2; }
      else if (a < 2 * W + D) { cx = W / 2 - (a - W - D); cz = bu.hd - 0.5; }
      else { cx = -W / 2 + 0.5; cz = D / 2 - (a - 2 * W - D); }
      ps.set(bu.x + cx, 0.25, bu.z + cz);
      eu.set(rnd() * 3, rnd() * 6.2832, rnd() * 3);
      q.setFromEuler(eu);
      const k = 0.85 + rnd() * 0.5;
      sc.set(k, 0.38 + rnd() * 0.22, k);
      m4.compose(ps, q, sc);
      imC.setMatrixAt(b * nClump + i, m4);
      col.setHSL(0.31 + rnd() * 0.05, 0.55 + rnd() * 0.15, 0.2 + rnd() * 0.1);
      imC.setColorAt(b * nClump + i, col);
    }
    for (let i = 0; i < nBlade; i++) {
      ps.set(bu.x + (rnd() - 0.5) * (W - 0.4), 0.1, bu.z + (rnd() - 0.5) * (D - 0.4));
      eu.set((rnd() - 0.5) * 0.4, rnd() * 6.2832, (rnd() - 0.5) * 0.4);
      q.setFromEuler(eu);
      const k = 0.6 + rnd() * 0.5;
      sc.set(k, 0.45 + rnd() * 0.4, k);
      m4.compose(ps, q, sc);
      imB.setMatrixAt(b * nBlade + i, m4);
      if (rnd() < 0.18) col.setHSL(0.42 + rnd() * 0.08, 0.35, 0.62 + rnd() * 0.15);
      else col.setHSL(0.27 + rnd() * 0.09, 0.6 + rnd() * 0.2, 0.36 + rnd() * 0.2);
      imB.setColorAt(b * nBlade + i, col);
    }
    for (let i = 0; i < nLeaf; i++) {
      const lx = (rnd() - 0.5) * (W - 0.6);
      const lz = (rnd() - 0.5) * (D - 0.6);
      ps.set(bu.x + lx, 0.1, bu.z + lz);
      const yaw = Math.atan2(lx, lz) + (rnd() - 0.5) * 1.2;
      eu.set(0.5 + rnd() * 0.5, yaw, 0, 'YXZ');
      q.setFromEuler(eu);
      const k = 0.8 + rnd() * 0.7;
      sc.set(k, 0.45 + rnd() * 0.45, k);
      m4.compose(ps, q, sc);
      imL.setMatrixAt(b * nLeaf + i, m4);
      col.setHSL(0.3 + rnd() * 0.08, 0.55 + rnd() * 0.2, 0.31 + rnd() * 0.18);
      imL.setColorAt(b * nLeaf + i, col);
    }
    for (let i = 0; i < nFlower; i++) {
      ps.set(bu.x + (rnd() - 0.5) * (W - 1.4), 0.6 + rnd() * 0.2, bu.z + (rnd() - 0.5) * (D - 1.4));
      q.identity();
      sc.set(1, 1, 1);
      m4.compose(ps, q, sc);
      imF.setMatrixAt(b * nFlower + i, m4);
      col.setHex(FL[(rnd() * 4) | 0]);
      imF.setColorAt(b * nFlower + i, col);
    }
  }
  imB.instanceMatrix.needsUpdate = true;
  imB.instanceColor.needsUpdate = true;
  imC.instanceMatrix.needsUpdate = true;
  imC.instanceColor.needsUpdate = true;
  imF.instanceMatrix.needsUpdate = true;
  imF.instanceColor.needsUpdate = true;
  imL.instanceMatrix.needsUpdate = true;
  imL.instanceColor.needsUpdate = true;
  scene.add(imL);
  scene.add(imC);
  scene.add(imB);
  scene.add(imF);
}
buildBushes();
function allyMinionNear(t, team, r) {
  const rr = r * r;
  for (let i = 0; i < units.length; i++) {
    const m = units[i];
    if (m.team !== team || !m.alive || m.isChamp || m.isStruct) continue;
    const dx = m.x - t.x;
    const dz = m.z - t.z;
    if (dx * dx + dz * dz <= rr) return true;
  }
  return false;
}
function findEnemy(u, radius) {
  let best = null;
  let bs = 1e9;
  const sol = u.kind === 'azir' && soldierCount(u) > 0;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || !e.targetable) continue;
    if (!e.vis) continue;
    if (!e.isStruct && hiddenFor(e, u.team)) continue;
    const dx = e.x - u.x;
    const dz = e.z - u.z;
    const r = radius + e.radius;
    const d2 = dx * dx + dz * dz;
    const sr = sol && !e.isStruct && soldierReach(u, e);
    if (d2 > r * r && !sr) continue;
    let off;
    if (e.isStruct) off = 4;
    else if (e.isChamp) off = u.isChamp ? -6 : (u.isStruct ? 6 : 40);
    else off = (u.isChamp && e.hp <= u.ad * 1.1) ? -1.5 : 0;
    if (sr) off -= e.isChamp ? 4 : 1;
    if (e.isChamp && u.isChamp) {
      const ar2 = u.range + u.radius + e.radius;
      if (sr || d2 <= ar2 * ar2) off -= 100;
    }
    const s = Math.sqrt(d2) + off;
    if (s < bs) { bs = s; best = e; }
  }
  return best;
}
let msgT = 0;
const msgEl = $('msg');
function showMsg(t) {
  msgEl.textContent = t;
  msgEl.style.opacity = '1';
  msgT = 1.3;
}
function xpNeed(l) { return 140 + l * 55; }
function gainXp(u, a) {
  if (u.level >= MAX_LEVEL) return;
  u.xp += a * xpMul;
  while (u.level < MAX_LEVEL && u.xp >= xpNeed(u.level)) {
    u.xp -= xpNeed(u.level);
    u.level++;
    const old = u.maxHp;
    recalc(u);
    u.hp += u.maxHp - old;
    ringFx(u.x, u.z, 0.6, 3.2, 0xffd36b, 0.7);
    discFx(u.x, 1.4, u.z, 0.4, 2.2, 0xffd36b, 0.5);
    sfx(24, u.x, u.z);
    u.skillPts++;
    if (u === player) { showMsg('레벨 업! Lv.' + u.level + ' · 스킬 포인트 획득'); refreshStats(); }
    if (!u.hum) autoLearn(u);
  }
}
let siegeMsgT = -99;
const asBuf = [null, null, null, null, null];
let asN = 0;
function foeNear(team, x, z, r) {
  const r2 = r * r;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === team || !e.alive || e.isStruct) continue;
    const dx = e.x - x;
    const dz = e.z - z;
    if (dx * dx + dz * dz <= r2) return true;
  }
  return false;
}
function sunNear(t) {
  const o = t.owner;
  if (o === null || !o.alive) return false;
  const dx = o.x - t.x;
  const dz = o.z - t.z;
  return dx * dx + dz * dz <= 100;
}
function damage(src, dst, amount, type) {
  if (!dst.alive || dst.invulT > 0 || !dst.targetable) return 0;
  dst.dmgT = gameTime;
  let a = amount;
  const cs = (src !== null && src.owner) ? src.owner : src;
  if (src !== null && src.bush >= 0) src.revealT = gameTime + 1.2;
  if (cs !== null && cs.isChamp && dst.isChamp) dst.dmgTs[cs.cid] = gameTime;
  if (dst.kind === 'tower' && !dst.temp && src !== null && src.isChamp && !allyMinionNear(dst, src.team, 10)) {
    a *= 0.2;
    if (src === player && gameTime - siegeMsgT > 4) { siegeMsgT = gameTime; showMsg('주변에 아군 신입이 없어 파워랙 피해 80% 감소'); }
  }
  if (src !== null && (src.kind === 'melee' || src.kind === 'ranged') && (dst.isChamp || dst.isStruct)) a *= 0.5;
  if (src !== null && src.kind === 'yasuo' && (dst.cannon || dst.sup)) a *= 1.2;
  if (src !== null && src.exT > gameTime) a *= 0.65;
  if (src !== null && src.buffT > 0) a *= 1.25;
  if (dst.buffT > 0 && !dst.isChamp) a *= 0.8;
  if (dst.kind === 'yasuo' && dst.mp >= 100 && dst.shield <= 0 && src !== null) {
    dst.shield = 125 + 28 * (dst.level - 1);
    dst.shieldT = 1.5;
    dst.mp = 0;
    ringFx(dst.x, dst.z, 0.4, 2.2, 0xffffff, 0.4);
    discFx(dst.x, 1, dst.z, 0.4, 2.0, 0xffffff, 0.3);
    sfx(8, dst.x, dst.z);
  }
  sfx(dst.isChamp ? 5 : 6, dst.x, dst.z);
  if (dst.recallT > 0) { dst.recallT = 0; if (dst === player) showMsg('귀환이 취소되었습니다'); }
  if (src !== null && src.isChamp && dst.isChamp && type !== 2) alertDefenders(src, dst);
  if (src !== null && src.gw && !dst.isStruct) dst.cutUntil = gameTime + 3;
  if (type === 0) {
    let ar = dst.armor;
    if (src !== null) {
      if (src.rPenT > 0 && dst.def) { const bA = ar - dst.def.armor - dst.def.arg * (dst.level - 1); if (bA > 0) ar -= bA * 0.6; }
      ar *= 1 - src.apen;
    }
    if (dst.kind === 'tower' && (gameTime > 2100 || (dst.temp && !sunNear(dst)))) ar = 0;
    a = a * 100 / (100 + ar);
  }
  else if (type === 1) a = a * 100 / (100 + (dst.kind === 'tower' && (gameTime > 2100 || (dst.temp && !sunNear(dst))) ? 0 : dst.mr));
  if (cs !== null && cs.isChamp) { cs.dOut += a; if (dst.isChamp) cs.dOutC += a; }
  if (dst.isChamp) dst.dIn += a;
  const champFx = src === player || dst === player || (src !== null && src.kind === 'tower' && dst.isChamp);
  if (dst.drT > gameTime) a *= 1 - dst.dr;
  if (augMode) a *= augDmgMul(cs, dst);
  if (dst.ex) dst.ex.hurtAt = gameTime;
  if (dst.shield > 0) {
    if (dst.shield >= a) {
      dst.shield -= a;
      if (champFx) floater(dst, a, 3);
      return a;
    }
    a -= dst.shield;
    dst.shield = 0;
    dst.shieldT = 0;
    ringFx(dst.x, dst.z, 0.5, 2.4, 0xffffff, 0.35);
    discFx(dst.x, 1, dst.z, 0.3, 1.6, 0x7cc9ff, 0.25);
    sfx(8, dst.x, dst.z);
  }
  dst.hp -= a;
  if (cs !== null && cs.isChamp && dst.isChamp && cs !== dst) { dst.lastHitBy = cs; dst.lastHitT = gameTime; }
  if (src !== null && src.ls > 0 && type === 0 && !dst.isStruct && src.alive) src.hp = Math.min(src.maxHp, src.hp + a * src.ls * (src.cutUntil > gameTime ? 0.6 : 1));
  if (src !== null && src.kind === 'aatrox' && dst.isChamp && src.alive && src !== dst) src.hp = Math.min(src.maxHp, src.hp + a * axVamp(src) * (src.axRT > 0 ? 1 + AX_R_HEAL[rk(src, 3) - 1] : 1) * (src.cutUntil > gameTime ? 0.6 : 1));
  if (champFx) {
    const sa = Math.random() * 6.2832;
    for (let k = 0; k < 4; k++) {
      const ang = sa + k * 1.5708;
      const cx = Math.cos(ang);
      const cz = Math.sin(ang);
      spawnFx(2, dst.x, dst.y + 1, dst.z, Math.atan2(cx, cz), 0.1, 0.5, 0.03, 0.9, type === 1 ? 0xbfe9ff : 0xfff0c0, 0.22, cx * 5, cz * 5, 0.95);
    }
    floater(dst, a, type);
    discFx(dst.x, dst.y + 1, dst.z, 0.2, 0.9, type === 1 ? 0x8fd8ff : 0xffe6b0, 0.18);
  }
  if (augMode) augOnHit(cs, dst, a);
  if (dst.hp <= 0 && !(augMode && augRevive(dst))) { soulGain(dst); killUnit(dst, src); }
  return a;
}
const kfEl = $('kf');
const kfList = [];
function kfRow() {
  const row = document.createElement('div');
  row.className = 'kfe';
  kfEl.appendChild(row);
  kfList.push({ el: row, t: 7 });
  while (kfList.length > 5) {
    const o = kfList.shift();
    kfEl.removeChild(o.el);
  }
  return row;
}
function kfSpan(row, text, css) {
  const sp = document.createElement('span');
  sp.textContent = text;
  if (css) sp.style.color = css;
  row.appendChild(sp);
}
function kfIcon(row, e, team) {
  const sp = document.createElement('span');
  sp.className = 'kfi';
  sp.textContent = e;
  sp.style.borderColor = TEAM_CSS[team];
  row.appendChild(sp);
}
function killLog(k, d) {
  const row = kfRow();
  if (k) {
    kfIcon(row, k.isChamp ? k.def.icon : (k.isStruct ? '🗼' : '🗡️'), k.team);
    kfSpan(row, k.name, TEAM_CSS[k.team]);
  } else kfSpan(row, '처형', '#cccccc');
  for (let i = 0; i < asN; i++) {
    kfSpan(row, ' + ', '#ffd45a');
    kfIcon(row, asBuf[i].def.icon, asBuf[i].team);
    kfSpan(row, asBuf[i].name, TEAM_CSS[asBuf[i].team]);
  }
  kfSpan(row, '  ⚔  ', '#ffd45a');
  kfIcon(row, d.def.icon, d.team);
  kfSpan(row, d.name, TEAM_CSS[d.team]);
}
function structLog(d) {
  const row = kfRow();
  kfIcon(row, d.kind === 'inhib' ? '💠' : '🗼', d.team);
  kfSpan(row, (d.team === player.team ? '아군 ' : '적 ') + (d.kind === 'inhib' ? '정수기' : '파워랙') + ' 파괴', TEAM_CSS[d.team]);
}
function tickKf(dt) {
  for (let i = kfList.length - 1; i >= 0; i--) {
    const o = kfList[i];
    o.t -= dt;
    if (o.t <= 0) { kfEl.removeChild(o.el); kfList.splice(i, 1); }
    else o.el.style.opacity = o.t < 1 ? o.t : 1;
  }
}
function healUnit(u, a) {
  if (u.cutUntil > gameTime) a *= 0.6;
  u.hp = Math.min(u.maxHp, u.hp + a);
  floater(u, a, 4);
}
function knockUp(u, t) {
  if (u.kind === 'aatrox' && (u.axQT > 0 || u.dashT > 0 || u.lockT > 0)) return;
  u.airT = Math.max(u.airT, t);
  u.airH = 0;
  sfx(7, u.x, u.z);
  u.windT = 0;
  u.dashT = 0;
  u.eqQueued = false;
  if (u.isChamp) u.order = 0;
}
function pushUnit(u, vx, vz, t) {
  u.forceT = t;
  u.forceTot = t;
  u.fvx = vx;
  u.fvz = vz;
  u.windT = 0;
  u.dashT = 0;
  u.eqQueued = false;
}
const ruinDiscGeo = new THREE.CircleGeometry(1, 22);
const ruinDiscMat = new THREE.MeshBasicMaterial({ color: 0x14141a, transparent: true, opacity: 0.55, depthWrite: false });
function makeRuin(d) {
  const g = new THREE.Group();
  g.position.set(d.x, 0, d.z);
  const R = d.kind === 'inhib' ? 1.3 : 1.1;
  const sc = new THREE.Mesh(ruinDiscGeo, ruinDiscMat);
  sc.rotation.x = -Math.PI / 2;
  sc.position.y = 0.04;
  sc.scale.set(R * 1.8, R * 1.8, 1);
  sc.userData.noShadow = true;
  g.add(sc);
  const rubble = new THREE.Group();
  mdAdd(rubble, 'ruin', 'body', d.team, 0.03);
  rubble.scale.setScalar(R / 1.1);
  shadowed(rubble);
  g.add(rubble);
  scene.add(g);
  return g;
}
const SIGIL_R = 6;
const SIGIL_PICK = 2.6;
const SIGIL_CD = 180;
const SIGIL_CD_TWIN = 300;
let sigT = 0;
function canSigil(az, d) {
  return !d.alive && d.ruin !== null && d.occ === null && d.sigilT <= 0 && d.kind === 'tower' && (d.team === az.team || !d.twin);
}
function nearestSigil(az, mx, mz, maxD) {
  let best = null;
  let bd = maxD * maxD;
  for (let i = 0; i < structList.length; i++) {
    const d = structList[i];
    if (!canSigil(az, d)) continue;
    const dx = d.x - mx;
    const dz = d.z - mz;
    const d2 = dx * dx + dz * dz;
    if (d2 <= bd) { bd = d2; best = d; }
  }
  return best;
}
function makeSigil() {
  const g = new THREE.Group();
  part(g, gTor(1.5, 0.07), glow(0xffd75a, 0.9), 0, 0.14, 0).rotation.x = Math.PI / 2;
  part(g, gTor(1.0, 0.05), glow(0xfff0a8, 0.8), 0, 0.15, 0).rotation.x = Math.PI / 2;
  g.userData.s = part(g, gOct(0.32), glow(0xffe27a, 0.95), 0, 0.9, 0);
  scene.add(g);
  return g;
}
function updateSigils(dt) {
  sigT += dt;
  let my = null;
  if (player) {
    for (let i = 0; i < champs.length; i++) if (champs[i].kind === 'azir' && champs[i].team === player.team) { my = champs[i]; break; }
  }
  const ready = my !== null && my.alive && my.pCd <= 0;
  for (let i = 0; i < structList.length; i++) {
    const d = structList[i];
    if (d.alive) { d.hinted = false; if (d.sigil !== null && d.sigil.visible) d.sigil.visible = false; continue; }
    if (d.ruin === null) continue;
    if (d.sigilT > 0) d.sigilT -= dt;
    if (ready && canSigil(my, d)) {
      if (d.sigil === null) { d.sigil = makeSigil(); d.sigil.position.set(d.x, 0, d.z); }
      d.sigil.visible = true;
      d.sigil.rotation.y = sigT * 0.8;
      d.sigil.userData.s.position.y = 0.9 + Math.sin(sigT * 3) * 0.15;
      if (!d.hinted && my === player) { d.hinted = true; showMsg('추가 입고 표식! 가까이 가서 우클릭하면 추가 입고 랙을 세웁니다'); }
    } else if (d.sigil !== null && d.sigil.visible) d.sigil.visible = false;
  }
}
function placeSolar(az, d) {
  az.pCd = d.twin ? SIGIL_CD_TWIN : SIGIL_CD;
  az.lockT = Math.max(az.lockT, 1);
  az.order = 0;
  az.target = null;
  az.windT = 0;
  const u = createTower(az.team, d.x, d.z);
  u.temp = true;
  u.owner = az;
  u.ruinOf = d;
  d.occ = u;
  const lv = az.level;
  u.hp = u.maxHp = 3000;
  u.ad = 230 + (lv - 1) * 180 / 17 + az.ap * 0.4;
  u.armor = u.mr = Math.min(90, 30 + (lv - 1) * 60 / 17);
  u.range = 6.6;
  u.period = 1.2;
  u.name = '추가 입고 랙';
  u.atkCd = 5;
  u.buildT = 1;
  u.targetable = false;
  u.mesh.scale.set(0.72, 0.03, 0.72);
  const m = u.mesh;
  part(m, gCone(0.55, 2.4, 4), matP(0xffd75a, 0x6a5008, 90), 0, 6.9, 0);
  part(m, gTor(1.9, 0.08), glow(0xffd75a, 0.8), 0, 1.0, 0).rotation.x = Math.PI / 2;
  part(m, gTor(1.5, 0.06), glow(0xfff0a8, 0.7), 0, 4.3, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    part(m, gBox(0.3, 1.2, 0.12), matP(0xd6a636, 0x3a2a05, 70), Math.cos(a) * 1.35, 1.4, Math.sin(a) * 1.35).rotation.y = -a;
  }
  ringFx(d.x, d.z, 1, 8, 0xffd75a, 0.9);
  discFx(d.x, 2, d.z, 1, 6, 0xffe9a8, 0.5);
  sfx(22, d.x, d.z);
  if (d.sigil !== null) d.sigil.visible = false;
  return u;
}
function trySigilClick() {
  const p = player;
  if (!p || !p.alive || p.pCd > 0) return false;
  const d = nearestSigil(p, mouseX, mouseZ, SIGIL_PICK);
  if (!d) return false;
  const dx = d.x - p.x;
  const dz = d.z - p.z;
  if (dx * dx + dz * dz > SIGIL_R * SIGIL_R) { showMsg('표식이 너무 멉니다 (거리 600 이내)'); return true; }
  if (p.stunT > 0 || p.airT > 0 || p.forceT > 0 || p.dashT > 0) { showMsg('행동 불가 상태입니다'); return true; }
  placeSolar(p, d);
  return true;
}
function removeTemp(d) {
  d.alive = false;
  d.hp = 0;
  d.target = null;
  d.mesh.visible = false;
  scene.remove(d.mesh);
  if (d.ruinOf !== null) { d.ruinOf.occ = null; d.ruinOf = null; }
  const si = structList.indexOf(d);
  if (si >= 0) structList.splice(si, 1);
  ringFx(d.x, d.z, 1, 5, 0xffd75a, 0.7);
  discFx(d.x, 2, d.z, 1, 4, 0xffe9a8, 0.4);
  sfx(22, d.x, d.z);
}
function expireTemp(d) {
  showMsg(d.team === player.team ? '아군 팀 파워랙이 파괴되었습니다' : '적 팀 파워랙이 파괴되었습니다');
  removeTemp(d);
}
let hitStopT = 0;
