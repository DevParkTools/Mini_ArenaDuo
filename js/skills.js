'use strict';
function skillHit(src, dst, pw) {
  const col = src.kind === 'azir' ? 0xffe08a : 0xcdeeff;
  const n = dst.isChamp ? 3 + pw * 2 : 2;
  const base = Math.random() * 6.2832;
  for (let i = 0; i < n; i++) {
    const a = base + i * 6.2832 / n;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    rectFx(dst.x + cx * 0.6, dst.z + cz * 0.6, Math.atan2(cx, cz), 0.16, 0.9 + pw * 0.4, 0.04, 2.2 + pw * 0.9, (i & 1) ? 0xffffff : col, 0.22, cx * 5, cz * 5);
  }
  discFx(dst.x, 1.0, dst.z, 0.3, 1.2 + pw * 0.5, 0xffffff, 0.16);
  if (!dst.isChamp) return;
  ringFx(dst.x, dst.z, 0.4, 1.8 + pw * 0.6, col, 0.3);
  sfx(5, dst.x, dst.z);
  if (src === player || dst === player) addShake(0.08 * pw, 0.14);
  const hs = 0.025 + 0.03 * pw;
  if (hs > hitStopT) hitStopT = hs;
}
const MK_NAMES = ['', '', '2명 퇴장!', '3명 퇴장!', '4명 퇴장!', '5명 퇴장!', '6명 퇴장!'];
const annEl = $('ann');
let annT = 0;
function announceKill(s, d) {
  if (!player) return;
  let txt;
  let cls;
  let n = 1;
  let low = false;
  if (s && s.mkN >= 2) {
    n = s.mkN > 6 ? 6 : s.mkN;
    const ally = s.team === player.team;
    txt = (ally ? '' : '적, ') + MK_NAMES[n];
    cls = ally ? 'ally' : 'foe';
    if (s.mkRep > 0) low = true;
    s.mkRep++;
  } else if (d === player) { txt = '탈의실로 밀려났습니다!'; cls = 'foe'; }
  else if (d.team === player.team) { txt = '우리 편이 탈의실로 갔습니다!'; cls = 'foe'; }
  else { txt = '상대를 탈의실로 보냈습니다!'; cls = 'ally'; }
  annEl.textContent = txt;
  annEl.className = cls + ' n' + n;
  annEl.style.animation = 'none';
  void annEl.offsetWidth;
  annEl.style.animation = 'annIn ' + (n >= 2 ? 2.6 : 1.8) + 's ease-out forwards';
  annSfx(n, low);
}
function annSfx(n, low) {
  if (!ac || muted || ac.state !== 'running') return;
  dst = sfxG;
  sv = 1;
  const k = low ? 0.7 : 1;
  if (n === 1) { tone(520 * k, 780 * k, 0.18, 'triangle', 0.16, 0); return; }
  for (let i = 0; i < n; i++) tone((440 + i * 110) * k, (660 + i * 140) * k, 0.2, 'triangle', 0.18, i * 0.09);
  if (n >= 4) tone(110 * k, 55 * k, 0.6, 'sawtooth', 0.2, 0);
}
function killUnit(d, s) {
  d.alive = false;
  d.hp = 0;
  d.target = null;
  d.windT = 0;
  d.order = 0;
  if (d.isChamp) {
    if ((!s || !s.isChamp) && d.lastHitBy !== null && gameTime - d.lastHitT <= 10) s = d.lastHitBy;
    d.deaths++;
    asN = 0;
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team === d.team || c === s) continue;
      if (gameTime - d.dmgTs[c.cid] <= 10) {
        asBuf[asN++] = c;
        c.assists++;
        augKill(c);
        if (c.kind === 'aatrox') axTake(c);
        c.gold += 150;
        if (c === player) floater(d, 150, 5);
      }
    }
    for (let i = 0; i < d.dmgTs.length; i++) d.dmgTs[i] = -99;
    d.respawnT = 5 + d.level * 1.1 + gameTime * 0.012;
    d.respawnMax = d.respawnT;
    d.recallT = 0;
    d.mesh.visible = false;
    teamKills[1 - d.team]++;
    const bounty = 300 + Math.min(3, d.streak) * 100 + (firstBlood ? 0 : 300);
    killLog(s, d);
    if (s && s.isChamp) {
      if (s.kind === 'aatrox') axTake(s);
      if (s.kind === 'yasuo') {
        healUnit(s, s.maxHp * 0.2);
        ringFx(s.x, s.z, 0.4, 2.4, 0x6cf08a, 0.5);
      } else {
        s.mp = Math.min(s.maxMp, s.mp + s.maxMp * 0.2);
        ringFx(s.x, s.z, 0.4, 2.4, 0x6ab0ff, 0.5);
      }
      s.kills++;
      augKill(s);
      s.streak++;
      s.gold += bounty;
      if (s === player) floater(d, bounty, 5);
      const xpv = 100 + d.level * 18;
      let sg = false;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c.team === d.team || !c.alive) continue;
        const dx = c.x - d.x;
        const dz = c.z - d.z;
        if (c === s || dx * dx + dz * dz <= 169) { gainXp(c, xpv); if (c === s) sg = true; }
      }
      if (!sg) gainXp(s, xpv);
      if (!firstBlood) { firstBlood = true; showMsg('오늘의 첫 퇴장! ' + s.name); sfx(29); }
      else if (d.streak >= 3) showMsg(d.name + ' 처치 · 현상금 ' + bounty);
      let win = 10;
      if (s.mkN >= 4) {
        let allDead = true;
        for (let i = 0; i < champs.length; i++) if (champs[i].team === d.team && champs[i] !== d && champs[i].alive) { allDead = false; break; }
        if (allDead) win = 30;
      }
      s.mkN = (gameTime - s.mkT <= win) ? s.mkN + 1 : 1;
      s.mkT = gameTime;
      announceKill(s, d);
    } else announceKill(null, d);
    d.streak = 0;
    d.qStacks = 0;
    d.qStackT = 0;
    d.eStk = 0;
    d.eStkT = 0;
    d.shield = 0;
    d.shieldT = 0;
    d.rT = 0;
    d.igT = 0;
    d.exT = 0;
    d.ghT = 0;
    d.rHitN = 0;
    d.airT = 0;
    d.stunT = 0;
    d.slowT = 0;
    d.slowAmt = 0;
    if (EXT[d.kind]) { EXT[d.kind].reset(d); recalc(d); }
    d.forceT = 0;
    d.dashT = 0;
    d.eqQueued = false;
    d.tauntT = 0;
    if (d.kind === 'yasuo') d.mp = 0;
    if (d.kind === 'aatrox') {
      d.axRT = 0;
      d.axMsT = 0;
      d.axQT = 0;
      d.qStacks = 0;
      d.pasT = 0;
      d.fearT = 0;
      d.axBig = false;
      d.mesh.scale.setScalar(1);
      recalc(d);
    }
    ringFx(d.x, d.z, 0.5, 3.5, TEAM_HEX[d.team], 0.7);
    discFx(d.x, 1, d.z, 0.5, 2.5, 0xffffff, 0.4);
    sfx(d === player ? 21 : 20, d.x, d.z);
    if (d === player) addShake(0.6, 0.4);
  } else if (d.isStruct) {
    if (d.temp) {
      if (s && s.isChamp) { s.gold += 50; if (s === player) floater(d, 50, 5); }
      if (d.owner !== null && d.owner.pCd < 15) d.owner.pCd = 15;
      removeTemp(d);
      return;
    }
    if (d.kind !== 'nexus') structLog(d);
    d.mesh.visible = false;
    scene.remove(d.mesh);
    if (d.kind !== 'nexus') d.ruin = makeRuin(d);
    ringFx(d.x, d.z, 1, 7, 0xffe6b0, 0.9);
    addShake(0.9, 0.4);
    sfx(22, d.x, d.z);
    discFx(d.x, 2, d.z, 1, 5, 0xffffff, 0.5);
    if (d.unlocks !== null && !d.unlocked) {
      d.unlocked = true;
      for (let i = 0; i < d.unlocks.length; i++) {
        const n = d.unlocks[i];
        n.req--;
        if (n.req <= 0) n.targetable = true;
      }
    }
    if (player && d.team !== player.team) floater(d, 500, 5);
    for (let i = 0; i < champs.length; i++) if (champs[i].team !== d.team) champs[i].gold += 500;
    if (d.kind === 'nexus') endGame(1 - d.team);
    else if (d.kind === 'inhib') {
      d.sigilT = 1;
      superOn[1 - d.team] = true;
      inhibWait.push({ u: d, t: 60 });
      showMsg(d.team === player.team ? '아군 정수기가 파괴되었습니다' : '적 정수기를 파괴했습니다! 바벨 든 신입 출격');
    }
    else {
      showMsg(d.team === player.team ? '아군 파워랙이 파괴되었습니다' : '적 파워랙을 파괴했습니다!');
      if (d.twin) inhibWait.push({ u: d, t: 75 });
      d.sigilT = 1;
    }
  } else {
    d.mesh.visible = false;
    scene.remove(d.mesh);
    discFx(d.x, 0.8, d.z, 0.3, 1.1, TEAM_HEX[d.team], 0.25);
    sfx(23, d.x, d.z);
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team === d.team || !c.alive) continue;
      const dx = c.x - d.x;
      const dz = c.z - d.z;
      if (dx * dx + dz * dz <= 169) gainXp(c, 42);
    }
    if (s && s.isChamp) {
      const gg = d.sup ? 40 : (d.cannon ? 60 : (d.kind === 'ranged' ? 14 : 21));
      s.cs++;
      s.gold += gg;
      if (s === player) floater(d, gg, 5);
    }
  }
}
function respawn(u) {
  u.alive = true;
  u.hp = u.maxHp;
  u.mp = u.def.mana ? u.maxMp : 0;
  u.x = u.team === 0 ? -SPAWN_X : SPAWN_X;
  u.z = u.spawnZ;
  u.arcH = 0;
  u.y = 0;
  u.airY = 0;
  u.order = 0;
  u.target = null;
  u.windT = 0;
  u.stunT = 0;
  u.airT = 0;
  u.rT = 0;
  u.rHitN = 0;
  u.slowT = 0;
  u.slowAmt = 0;
  u.shield = 0;
  u.dashT = 0;
  u.forceT = 0;
  u.lockT = 0;
  u.invulT = 1.5;
  u.qStacks = 0;
  u.wCharges = 2;
  u.eqQueued = false;
  u.aiState = 0;
  u.diving = false;
  u.sbTarget = null;
  u.mesh.visible = true;
  u.vis = true;
  ringFx(u.x, u.z, 0.5, 3, 0xffffff, 0.6);
  if (!u.hum && u.items !== null) aiShop(u);
  if (u === player) { camX = u.x; camZ = u.z * 0.4; }
}
const projs = [];
const projGeo = new THREE.SphereGeometry(0.2, 8, 6);
const tornGeo = new THREE.ConeGeometry(0.8, 2.2, 14, 1, true);
tornGeo.rotateX(Math.PI);
const tornInGeo = new THREE.ConeGeometry(0.42, 2.2, 10, 1, true);
tornInGeo.rotateX(Math.PI);
const tornInMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const tornCoreGeo = new THREE.SphereGeometry(0.22, 8, 6);
const tornCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
const tornRingGeo = new THREE.TorusGeometry(1, 0.035, 5, 18);
const tornDebGeo = new THREE.BoxGeometry(0.1, 0.06, 0.16);
const tornWhite = new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
function makeTornGroup() {
  const grp = new THREE.Group();
  grp.userData.rings = [];
  grp.userData.deb = [];
  const inner = new THREE.Mesh(tornInGeo, tornInMat);
  inner.userData.noShadow = true;
  grp.add(inner);
  grp.userData.inner = inner;
  const core = new THREE.Mesh(tornCoreGeo, tornCoreMat);
  core.position.y = 0.1;
  core.userData.noShadow = true;
  grp.add(core);
  grp.userData.core = core;
  for (let i = 0; i < 9; i++) {
    const r = new THREE.Mesh(tornRingGeo, tornWhite);
    const rad = 0.16 + i * 0.085;
    r.scale.set(rad, rad, rad);
    r.rotation.x = Math.PI / 2;
    r.position.y = -1.0 + i * 0.25;
    r.userData.noShadow = true;
    grp.add(r);
    grp.userData.rings.push(r);
  }
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(tornDebGeo, tornWhite);
    d.userData.noShadow = true;
    d.userData.a = i * 0.8;
    d.userData.h = -1.0 + (i % 5) * 0.42;
    d.userData.rr = 0.8 + (i % 3) * 0.15;
    grp.add(d);
    grp.userData.deb.push(d);
  }
  return grp;
}
for (let i = 0; i < 48; i++) {
  const m = new THREE.Mesh(projGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, side: THREE.DoubleSide }));
  const tg = makeTornGroup();
  tg.visible = false;
  m.add(tg);
  m.userData.torn = tg;
  m.visible = false;
  scene.add(m);
  projs.push({ on: false, tr: 0, mesh: m, x: 0, z: 0, h: 1.3, dx: 0, dz: 0, speed: 0, left: 0, radius: 0, dmg: 0, dtype: 0, src: null, team: 0, kind: 0, target: null, block: true, stamp: 0 });
}
function spawnProj(src, kind, x, z, dx, dz, speed, range, radius, dmg, dtype, color, target, block, h) {
  let p = null;
  for (let i = 0; i < projs.length; i++) { if (!projs[i].on) { p = projs[i]; break; } }
  if (!p) return;
  p.on = true;
  p.tr = 0;
  p.kind = kind;
  p.x = x; p.z = z; p.h = h;
  p.dx = dx; p.dz = dz;
  p.speed = speed;
  p.left = range;
  p.radius = radius;
  p.dmg = dmg;
  p.dtype = dtype;
  p.src = src;
  p.team = src.team;
  p.target = target;
  p.block = block;
  p.stamp = ++stampCounter;
  p.mesh.geometry = kind === 1 ? tornGeo : projGeo;
  p.mesh.material.opacity = kind === 1 ? 0.42 : 1;
  p.mesh.scale.setScalar(kind === 3 ? 2.6 : 1);
  p.mesh.userData.torn.visible = kind === 1;
  p.mesh.material.color.setHex(color);
  p.mesh.position.set(x, h, z);
  p.mesh.visible = true;
}
function makeWallTex(streak) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (!streak) {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(120,200,255,0.35)');
    gr.addColorStop(0.5, 'rgba(60,150,255,0.6)');
    gr.addColorStop(1, 'rgba(30,110,235,0.95)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = 'rgba(190,235,255,0.35)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      const y0 = 14 + i * 14;
      g.moveTo(0, y0);
      for (let x = 0; x <= 256; x += 8) g.lineTo(x, y0 + Math.sin(x / 256 * 6.2832 * 2 + i * 0.9) * 6);
      g.stroke();
    }
    g.strokeStyle = 'rgba(220,245,255,0.28)';
    for (let i = 1; i < 8; i++) {
      g.beginPath();
      g.moveTo(i * 32, 12);
      g.lineTo(i * 32 + 10, 116);
      g.stroke();
    }
    g.fillStyle = 'rgba(15,60,160,0.95)';
    g.fillRect(0, 0, 256, 12);
    g.fillRect(0, 116, 256, 12);
    g.fillRect(0, 0, 12, 128);
    g.fillRect(244, 0, 12, 128);
    g.fillStyle = 'rgba(235,252,255,1)';
    g.fillRect(0, 3, 256, 5);
    g.fillRect(0, 120, 256, 5);
    g.fillRect(3, 0, 5, 128);
    g.fillRect(248, 0, 5, 128);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(24 + i * 40, 12);
      g.lineTo(34 + i * 40, 22);
      g.lineTo(24 + i * 40, 32);
      g.lineTo(14 + i * 40, 22);
      g.closePath();
      g.fill();
    }
  } else {
    g.clearRect(0, 0, 256, 128);
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const y = 10 + i * 13;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 256 * 6.2832 * 3 + i) * 5);
      g.stroke();
    }
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(200,240,255,0.8)';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(32 + i * 64, 64, 16 + (i % 2) * 8, 0.3, 4.2);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  if (streak) t.wrapS = THREE.RepeatWrapping;
  return t;
}
const wallBaseTex = makeWallTex(false);
const wallStreakTex = makeWallTex(true);
const wallGeo = new THREE.PlaneGeometry(6.4, 2.6);
const wallEdgeGeo = new THREE.BoxGeometry(6.4, 0.07, 0.07);
const wallPostGeo = new THREE.BoxGeometry(0.1, 2.6, 0.1);
const wallGemGeo = new THREE.OctahedronGeometry(0.16);
const WALL_OP = 0.9;
const walls = [];
for (let i = 0; i < 4; i++) {
  const m = new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ map: wallBaseTex, transparent: true, opacity: WALL_OP, side: THREE.DoubleSide, depthWrite: false }));
  const s = new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ map: wallStreakTex, transparent: true, opacity: WALL_OP, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  s.position.z = 0.03;
  s.renderOrder = 4;
  m.add(s);
  const eMat = new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const eTop = new THREE.Mesh(wallEdgeGeo, eMat);
  eTop.position.y = 1.3;
  const eBot = new THREE.Mesh(wallEdgeGeo, eMat);
  eBot.position.y = -1.3;
  m.add(eTop);
  m.add(eBot);
  for (let k = -1; k <= 1; k += 2) {
    const post = new THREE.Mesh(wallPostGeo, eMat);
    post.position.x = k * 3.2;
    m.add(post);
    const gem = new THREE.Mesh(wallGemGeo, eMat);
    gem.position.set(k * 3.2, 1.45, 0);
    m.add(gem);
  }
  m.userData.eMat = eMat;
  m.visible = false;
  m.renderOrder = 3;
  scene.add(m);
  walls.push({ on: false, mesh: m, mesh2: s, ox: 0, oz: 0, d: 0, maxD: 0, x: 0, z: 0, ax: 1, az: 0, nx: 0, nz: 1, life: 0, team: 0, half: 3.3 });
}
function addWall(team, ox, oz, nx, nz, life, dist, sc) {
  let w = null;
  let oldest = null;
  for (let i = 0; i < walls.length; i++) {
    if (!walls[i].on) { w = walls[i]; break; }
    if (oldest === null || walls[i].life < oldest.life) oldest = walls[i];
  }
  if (!w) w = oldest;
  w.on = true;
  w.team = team;
  w.half = 3.3 * sc;
  w.mesh.scale.x = sc;
  w.x = ox; w.z = oz;
  w.ox = ox; w.oz = oz;
  w.d = 0;
  w.maxD = dist;
  w.nx = nx; w.nz = nz;
  w.ax = -nz; w.az = nx;
  w.life = life;
  w.mesh.position.set(ox, 1.3, oz);
  w.mesh.rotation.y = Math.atan2(-nx, -nz);
  w.mesh.material.opacity = WALL_OP;
  w.mesh2.material.opacity = WALL_OP;
  w.mesh.userData.eMat.opacity = 0.95;
  w.mesh.visible = true;
}
function updateWalls(dt) {
  wallStreakTex.offset.x = (gameTime * 0.6) % 1;
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (!w.on) continue;
    if (w.d < w.maxD) {
      w.d = Math.min(w.maxD, w.d + 16 * dt);
      w.x = w.ox + w.nx * w.d;
      w.z = w.oz + w.nz * w.d;
      w.mesh.position.set(w.x, 1.3, w.z);
    }
    w.life -= dt;
    if (w.life <= 0) { w.on = false; w.mesh.visible = false; continue; }
    if (w.life < 0.6) {
      const o = WALL_OP * (w.life / 0.6);
      w.mesh.material.opacity = o;
      w.mesh2.material.opacity = o;
      w.mesh.userData.eMat.opacity = o;
    }
  }
}
const beams = [];
const beamGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const beamUp = new THREE.Vector3(0, 1, 0);
const beamDir = new THREE.Vector3();
for (let i = 0; i < 8; i++) {
  const grp = new THREE.Group();
  const om = new THREE.MeshBasicMaterial({ color: 0xff5050, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
  const im = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
  const outer = new THREE.Mesh(beamGeo, om);
  const inner = new THREE.Mesh(beamGeo, im);
  outer.userData.noShadow = true;
  inner.userData.noShadow = true;
  grp.add(outer);
  grp.add(inner);
  grp.visible = false;
  scene.add(grp);
  beams.push({ on: false, grp: grp, outer: outer, inner: inner, om: om, im: im, src: null, tgt: null, life: 0 });
}
const BEAM_T = 0.34;
function fireBeam(src, tgt) {
  let b = null;
  let old = null;
  for (let i = 0; i < beams.length; i++) {
    if (!beams[i].on) { b = beams[i]; break; }
    if (old === null || beams[i].life < old.life) old = beams[i];
  }
  if (!b) b = old;
  b.on = true;
  b.src = src;
  b.tgt = tgt;
  b.life = BEAM_T;
  b.om.color.setHex(TEAM_HEX[src.team]);
  b.grp.visible = true;
  discFx(src.x, 4.1, src.z, 0.3, 1.8, TEAM_HEX[src.team], 0.3);
  discFx(tgt.x, tgt.y + 1.0, tgt.z, 0.2, 1.2, 0xffffff, 0.3);
}
function updateBeams(dt) {
  for (let i = 0; i < beams.length; i++) {
    const b = beams[i];
    if (!b.on) continue;
    b.life -= dt;
    if (b.life <= 0) { b.on = false; b.grp.visible = false; continue; }
    const sx = b.src.x;
    const sz = b.src.z;
    const ex = b.tgt.x;
    const ez = b.tgt.z;
    const ey = b.tgt.y + 1.0;
    const dx = ex - sx;
    const dy = ey - 4.1;
    const dz = ez - sz;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.001;
    beamDir.set(dx / len, dy / len, dz / len);
    b.grp.quaternion.setFromUnitVectors(beamUp, beamDir);
    b.grp.position.set(sx + dx * 0.5, 4.1 + dy * 0.5, sz + dz * 0.5);
    b.grp.scale.set(1, len, 1);
    const k = b.life / BEAM_T;
    b.outer.scale.set(0.1 + 0.22 * k, 1, 0.1 + 0.22 * k);
    b.inner.scale.set(0.04 + 0.07 * k, 1, 0.04 + 0.07 * k);
    b.om.opacity = 0.25 + 0.5 * k;
    b.im.opacity = 0.4 + 0.6 * k;
    b.grp.visible = b.src.mesh.visible || b.tgt.mesh.visible;
  }
}
function endProj(p) {
  p.on = false;
  p.mesh.visible = false;
}
function projWallBlocked(p, ox, oz) {
  const th = 0.1 + p.radius * 0.8;
  const mx = (p.x + ox) * 0.5;
  const mz = (p.z + oz) * 0.5;
  for (let k = 0; k < walls.length; k++) {
    const w = walls[k];
    if (!w.on || w.team === p.team) continue;
    const lim = w.half * 0.97;
    let rx = p.x - w.x;
    let rz = p.z - w.z;
    if (Math.abs(rx * w.ax + rz * w.az) <= lim && Math.abs(rx * w.nx + rz * w.nz) <= th) return true;
    rx = mx - w.x;
    rz = mz - w.z;
    if (Math.abs(rx * w.ax + rz * w.az) <= lim && Math.abs(rx * w.nx + rz * w.nz) <= th) return true;
    rx = ox - w.x;
    rz = oz - w.z;
    const a0 = rx * w.nx + rz * w.nz;
    const a1 = (p.x - w.x) * w.nx + (p.z - w.z) * w.nz;
    if (a0 * a1 < 0 && Math.abs(rx * w.ax + rz * w.az) <= lim) return true;
  }
  return false;
}
function updateProjs(dt) {
  for (let i = 0; i < projs.length; i++) {
    const p = projs[i];
    if (!p.on) continue;
    const step = p.speed * dt;
    const opx = p.x;
    const opz = p.z;
    if (p.kind === 0) {
      const t = p.target;
      if (!t || !t.alive || !t.targetable) { endProj(p); continue; }
      const dx = t.x - p.x;
      const dz = t.z - p.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= step + t.radius * 0.6) {
        damage(p.src, t, p.dmg, p.dtype);
        if (p.src.kind === 'tower') sfx(4, t.x, t.z);
        endProj(p);
        continue;
      }
      p.x += dx / d * step;
      p.z += dz / d * step;
    } else {
      p.x += p.dx * step;
      p.z += p.dz * step;
      p.left -= step;
      if (p.block && projWallBlocked(p, opx, opz)) {
        discFx(p.x, p.h, p.z, 0.3, 1.2, 0x59b0ff, 0.25);
        ringFx(p.x, p.z, 0.3, 1.8, 0x59b0ff, 0.3);
        sfx(41, p.x, p.z);
        endProj(p);
        continue;
      }
      for (let j = 0; j < units.length; j++) {
        const u = units[j];
        if (u.team === p.team || !u.alive || u.isStruct || u.tStamp === p.stamp || u.invulT > 0) continue;
        const dx = u.x - p.x;
        const dz = u.z - p.z;
        const rr = p.radius + u.radius;
        if (dx * dx + dz * dz <= rr * rr) {
          u.tStamp = p.stamp;
          if (p.kind === 3) { axChainHit(p, u); endProj(p); break; }
          damage(p.src, u, p.dmg, p.dtype);
          if (p.kind === 1) skillHit(p.src, u, 2);
          if (p.kind === 2) {
            u.slowT = Math.max(u.slowT, 1.5);
            u.slowAmt = 0.4;
            p.src.sbTarget = u;
            p.src.sbT = gameTime + 3;
            p.src.sumCd[2] = 0;
            ringFx(u.x, u.z, 0.4, 1.8, 0x7cc9ff, 0.4);
            sfx(8, u.x, u.z);
            endProj(p);
            break;
          }
          knockUp(u, 1.0);
        }
      }
      if (p.left <= 0) { endProj(p); continue; }
    }
    if (p.block && projWallBlocked(p, opx, opz)) {
      discFx(p.x, p.h, p.z, 0.3, 1.2, 0x59b0ff, 0.25);
      ringFx(p.x, p.z, 0.3, 1.8, 0x59b0ff, 0.3);
      sfx(8, p.x, p.z);
      endProj(p);
      continue;
    }
    p.mesh.position.set(p.x, p.h, p.z);
    if (p.kind === 3) {
      p.mesh.rotation.y += dt * 20;
      p.tr -= dt;
      if (p.tr <= 0) {
        p.tr = 0.03;
        rectFx(p.x - p.dx * 0.6, p.z - p.dz * 0.6, Math.atan2(p.dx, p.dz), 0.5, 1.4, 0.08, 2.4, 0xff3040, 0.22, 0, 0);
        sparkFx(p.x, p.h, p.z, (Math.random() - 0.5) * 2 - p.dx * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2 - p.dz * 2, 0xff5a4a, 0.35, 1, 8);
      }
    }
    if (p.kind === 1) {
      p.mesh.rotation.y += dt * 14;
      const tg = p.mesh.userData.torn;
      const rs = tg.userData.rings;
      for (let k = 0; k < rs.length; k++) rs[k].rotation.z += dt * (6 + k * 2) * (k % 2 ? 1 : -1);
      const ds = tg.userData.deb;
      for (let k = 0; k < ds.length; k++) {
        const d = ds[k];
        d.userData.a += dt * (5 + k * 0.4);
        const hh = (d.userData.h + gameTime * 1.1 + k * 0.3) % 2.1 - 1.0;
        const rr = d.userData.rr * (0.06 + (hh + 1.0) * 0.36);
        d.position.set(Math.cos(d.userData.a) * rr, hh, Math.sin(d.userData.a) * rr);
        d.rotation.y = d.userData.a;
        d.rotation.x += dt * 8;
      }
      tg.userData.inner.rotation.y -= dt * 18;
      const cs = 1 + Math.sin(gameTime * 20) * 0.18;
      tg.userData.core.scale.set(cs, cs, cs);
      p.tr -= dt;
      if (p.tr <= 0) {
        p.tr = 0.05;
        rectFx(p.x - p.dx * 0.5, p.z - p.dz * 0.5, Math.atan2(p.dx, p.dz), 1.1, 1.2, 0.2, 2.6, 0x7cc9ff, 0.3, 0, 0);
        ringFx(p.x - p.dx * 0.3, p.z - p.dz * 0.3, 0.3, 1.7, 0x3fa6ff, 0.28);
      }
    }
  }
}
const soldiers = [];
for (let i = 0; i < 20; i++) {
  soldiers.push({ on: false, owner: null, mesh: null, team: -1, x: 0, z: 0, ox: 0, oz: 0, tx: 0, tz: 0, state: 0, life: 0, age: 0, castId: 0, atkT: 0, glT: 0, faced: false, atkDur: 0.3, trailT: 0, faceYaw: 0, warned: false, sandT: 0, danger: false });
}
function spawnSoldier(owner, x, z) {
  let s = null;
  let oldest = null;
  for (let i = 0; i < soldiers.length; i++) {
    const c = soldiers[i];
    if (!c.on) { s = c; break; }
    if (c.owner === owner && (oldest === null || c.life < oldest.life)) oldest = c;
  }
  if (!s) s = oldest;
  if (!s) return;
  if (!s.mesh || s.team !== owner.team) {
    if (s.mesh) scene.remove(s.mesh);
    s.mesh = buildSoldier(owner.team);
    scene.add(s.mesh);
  }
  s.team = owner.team;
  s.on = true;
  s.owner = owner;
  let px = x;
  let pz = z;
  for (let it = 0; it < 4; it++) {
    for (let j = 0; j < soldiers.length; j++) {
      const o = soldiers[j];
      if (!o.on || o === s || o.owner !== owner) continue;
      let ex = px - o.x;
      let ez = pz - o.z;
      let el = Math.sqrt(ex * ex + ez * ez);
      if (el < SOL_GAP) {
        if (el < 0.01) { ex = 1; ez = 0; el = 1; }
        px = o.x + ex / el * SOL_GAP;
        pz = o.z + ez / el * SOL_GAP;
      }
    }
  }
  px = clampX(px);
  pz = clampZ(pz);
  s.x = px; s.z = pz; s.ox = px; s.oz = pz;
  s.state = 0;
  s.life = 10;
  s.age = 0;
  s.mesh.rotation.y = owner.team === 0 ? Math.PI / 2 : -Math.PI / 2;
  s.mesh.visible = true;
  s.mesh.scale.set(0.84, 1.2, 1.2);
  s.atkT = 0;
  s.aimT = null;
  s.glT = 0;
  s.faced = false;
  s.trailT = 0;
  s.warned = false;
  s.sandT = 0;
  s.danger = false;
  s.faceYaw = s.mesh.rotation.y;
  ringFx(x, z, 0.3, 1.6, 0xa58cff, 0.4);
  discFx(x, 0.4, z, 0.3, 1.4, 0x7c6bff, 0.35);
}
const rWalls = [];
for (let k = 0; k < 2; k++) {
  const ms = [];
  for (let j = 0; j < 9; j++) {
    const m = buildSoldier(k);
    m.scale.set(0.735, 1.05, 1.05);
    m.visible = false;
    scene.add(m);
    ms.push(m);
  }
  rWalls.push({ on: false, owner: null, meshes: ms, ox: 0, oz: 0, dx: 1, dz: 0, ax: 0, az: 1, dist: 0, maxDist: 7.2, n: 7, half: 3.5, state: 0, life: 0, tot: 0, stamp: 0 });
}
function spawnWallR(owner, nx, nz) {
  const w = rWalls[owner.team];
  w.on = true;
  w.owner = owner;
  w.ox = owner.x;
  w.oz = owner.z;
  w.dx = nx;
  w.dz = nz;
  w.ax = -nz;
  w.az = nx;
  const rr = rk(owner, 3);
  w.n = 3 + rr * 2;
  w.half = w.n / 2;
  w.dist = -1.75;
  w.maxDist = 3.6 + 0.4 * rr;
  w.state = 0;
  w.life = 0;
  w.tot = 0;
  w.stamp = ++stampCounter;
  const yaw = Math.atan2(nx, nz);
  for (let j = 0; j < 9; j++) {
    const m = w.meshes[j];
    m.visible = j < w.n;
    m.rotation.y = yaw;
    const off = (j - (w.n - 1) / 2) * 1.0;
    m.position.set(w.ox + nx * w.dist + w.ax * off, -1.3, w.oz + nz * w.dist + w.az * off);
  }
  rectFx(w.ox + nx * 1.1, w.oz + nz * 1.1, yaw, w.n, 5.75, w.n, 5.75, 0x7c6bff, 0.4, 0, 0);
  arcFx(w.ox + nx * 1.2, 0.3, w.oz + nz * 1.2, yaw, w.n * 0.5, 2.0, w.n * 0.85, 7.0, 0x7c6bff, 0.55, nx * 6, nz * 6);
  for (let j = 0; j < w.n; j++) {
    const off = (j - (w.n - 1) / 2) * 1.0;
    sparkBurst(w.ox + nx * 1.2 + w.ax * off, 0.2, w.oz + nz * 1.2 + w.az * off, 5, 3, 8, 0x7c6bff, 0.9);
  }
}
function updateRWalls(dt) {
  for (let k = 0; k < 2; k++) {
    const w = rWalls[k];
    if (!w.on) continue;
    w.tot += dt;
    const own = w.owner;
    const charging = w.state === 0 && w.tot > 0.25;
    if (charging) {
      w.dist += 13 * dt;
      let blocked = false;
      const bx = w.ox + w.dx * w.dist;
      const bz = w.oz + w.dz * w.dist;
      for (let q = 0; q < walls.length && !blocked; q++) {
        const yw = walls[q];
        if (!yw.on || yw.team === own.team) continue;
        for (let f = -2; f <= 2; f++) {
          const px = bx + w.ax * w.half * f * 0.5;
          const pz = bz + w.az * w.half * f * 0.5;
          const rx = px - yw.x;
          const rz = pz - yw.z;
          if (Math.abs(rx * yw.ax + rz * yw.az) <= yw.half + 0.4 && Math.abs(rx * yw.nx + rz * yw.nz) <= 1.6) { blocked = true; break; }
        }
      }
      if (blocked) {
        w.maxDist = w.dist;
        w.state = 1;
        w.life = 0;
        ringFx(bx, bz, 0.5, 3.5, 0xbfe9ff, 0.4);
      } else if (w.dist >= w.maxDist) {
        w.dist = w.maxDist;
        w.state = 1;
        w.life = 0;
        ringFx(w.ox + w.dx * w.dist, w.oz + w.dz * w.dist, 0.5, 3.5, 0xa58cff, 0.4);
      }
    } else if (w.state === 1) {
      w.life += dt;
      if (w.life >= 5) {
        w.on = false;
        for (let j = 0; j < 9; j++) w.meshes[j].visible = false;
        continue;
      }
    }
    const cx = w.ox + w.dx * w.dist;
    const cz = w.oz + w.dz * w.dist;
    for (let i = 0; i < units.length; i++) {
      const e = units[i];
      if (e.team === own.team || !e.alive || e.isStruct || e.invulT > 0) continue;
      const rx = e.x - cx;
      const rz = e.z - cz;
      const along = rx * w.dx + rz * w.dz;
      const perp = rx * w.ax + rz * w.az;
      if (Math.abs(perp) > w.half + e.radius) continue;
      if (w.state === 0) {
        if (Math.abs(along) > 1.1 + e.radius) continue;
        if (e.tStamp !== w.stamp) {
          e.tStamp = w.stamp;
          damage(own, e, (200 + own.ap * 0.75) * skMul(own, 3), 1);
        skillHit(own, e, 2);
          const ea = (e.x - w.ox) * w.dx + (e.z - w.oz) * w.dz;
          const dist = Math.max(0.5, 6.5 - ea);
          pushUnit(e, w.dx * dist, w.dz * dist, 1.0);
          e.stunT = Math.max(e.stunT, 1.0);
          e.airT = Math.max(e.airT, 1.0);
          e.airH = 2.6;
          e.arcH = 2.8;
          sfx(7, e.x, e.z);
        }
      } else {
        if (e.forceT > 0 || e.airT > 0 || e.dashT > 0) continue;
        const lim = 0.7 + e.radius;
        if (Math.abs(along) >= lim) continue;
        const target = along >= 0 ? lim : -lim;
        const delta = target - along;
        e.x += w.dx * delta;
        e.z += w.dz * delta;
        clampUnit(e);
      }
    }
    const yaw = Math.atan2(w.dx, w.dz);
    const rise = Math.min(1, w.tot * 8);
    const sink = w.state === 1 && w.life > 4.5 ? (w.life - 4.5) / 0.5 : 0;
    for (let j = 0; j < w.n; j++) {
      const m = w.meshes[j];
      const off = (j - (w.n - 1) / 2) * 1.0;
      m.position.set(cx + w.ax * off, -1.3 * (1 - rise) - 1.3 * sink + (charging ? 0.12 : 0), cz + w.az * off);
      m.rotation.y = yaw;
      m.userData.body.rotation.x = charging ? 0.55 : 0;
      m.userData.spear.rotation.x = charging ? 1.35 : 0;
      m.userData.spear.position.z = 0.1 + (charging ? 0.25 : 0);
      poseArm(m.userData.armR, 1.0, 0, 0.62, m.userData.spear.position.z);
    }
  }
}
function soldierCanHit(u, s, t, slack) {
  if (t.isStruct) return false;
  const cx = s.x - u.x;
  const cz = s.z - u.z;
  const cr = SOL_CTRL + slack;
  if (cx * cx + cz * cz > cr * cr) return false;
  const dx = t.x - s.x;
  const dz = t.z - s.z;
  const r = SOL_R + t.radius + slack;
  return dx * dx + dz * dz <= r * r;
}
function soldierReach(u, t) {
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (s.on && s.owner === u && s.state === 0 && soldierCanHit(u, s, t, 0)) return true;
  }
  return false;
}
function pierceMul(lv) {
  if (lv <= 6) return 0.33;
  if (lv >= 16) return 1;
  if (lv <= 11) return 0.33 + (lv - 6) * 0.066;
  return 0.66 + (lv - 11) * 0.068;
}
function soldiersWindup(u, t) {
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (!s.on || s.owner !== u) continue;
    s.aimT = null;
    if (s.state !== 0 || !soldierCanHit(u, s, t, 0)) continue;
    s.faceYaw = Math.atan2(t.x - s.x, t.z - s.z);
    s.faced = true;
    s.atkDur = u.windup * 2;
    s.atkT = s.atkDur;
    s.aimT = t;
  }
}
const solRings = [];
for (let i = 0; i < soldiers.length; i++) {
  const m = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xbfa8ff, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  m.visible = false;
  m.renderOrder = 6;
  m.scale.set(SOL_R + 0.5, 1, SOL_R + 0.5);
  scene.add(m);
  solRings.push(m);
}
const linkGeo = new THREE.PlaneGeometry(1, 1);
linkGeo.rotateX(-Math.PI / 2);
const solLinks = [];
for (let i = 0; i < soldiers.length; i++) {
  const m = new THREE.Mesh(linkGeo, new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.visible = false;
  m.renderOrder = 5;
  scene.add(m);
  solLinks.push(m);
}
function startAnim(u, kind, dur) {
  u.animKind = kind;
  u.animT = dur;
  u.animDur = dur;
}
