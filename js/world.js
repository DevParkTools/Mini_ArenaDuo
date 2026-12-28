'use strict';
function buildWorld() {
  scene.background = makeSkyTexture();
  const chasm = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ color: 0x2a4d70 }));
  chasm.rotation.x = -Math.PI / 2;
  chasm.position.y = -18;
  scene.add(chasm);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(MAP_W, 3, 25.6), mat(0x55687c));
  slab.position.y = -1.5;
  scene.add(slab);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(MAP_W + 0.6, 0.5, 26.4), matP(0x8798ab, 0, 25));
  trim.position.y = -0.2;
  trim.receiveShadow = true;
  scene.add(trim);

  const bridge = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, 25.6), new THREE.MeshLambertMaterial({ map: makeBridgeTexture() }));
  bridge.rotation.x = -Math.PI / 2;
  bridge.position.y = 0.06;
  bridge.receiveShadow = true;
  scene.add(bridge);

  const baseGeo = new THREE.CircleGeometry(5.5, 32);
  baseGeo.rotateX(-Math.PI / 2);
  for (let t = 0; t < 2; t++) {
    const bx = t === 0 ? -44.5 - MAP_EXT : 44.5 + MAP_EXT;
    const m = new THREE.Mesh(baseGeo, basic(TEAM_HEX[t], 0.2));
    m.position.set(bx, 0.08, 0);
    scene.add(m);
    baseDiscs.push(m);
    const rg = new THREE.Mesh(ringUnit, basic(TEAM_HEX[t], 0.7));
    rg.position.set(bx, 0.09, 0);
    rg.scale.set(5.6, 1, 5.6);
    scene.add(rg);
    const rg2 = new THREE.Mesh(ringUnit, basic(0xd6a636, 0.55));
    rg2.position.set(bx, 0.09, 0);
    rg2.scale.set(4.2, 1, 4.2);
    scene.add(rg2);
  }

  for (let t = 0; t < 2; t++) {
    const bx = t === 0 ? -44.5 - MAP_EXT : 44.5 + MAP_EXT;
    const TCm = TEAM_HEX[t];
    part(scene, gCyl(6.5, 6.8, 0.16, 6), mat(t === 0 ? 0x46607e : 0x7a4c58), bx, 0.12, 0);
    part(scene, gTor(6.4, 0.07), matP(0xc8aa6e, 0, 70), bx, 0.22, 0).rotation.x = Math.PI / 2;
    part(scene, gTor(6.0, 0.05), glow(TCm, 0.7), bx, 0.23, 0).rotation.x = Math.PI / 2;
    for (let sd = -1; sd <= 1; sd += 2) {
      for (let k = 0; k < 3; k++) {
        const h = 1.4 + k * 0.5;
        const cr = part(scene, gOct(0.5), new THREE.MeshPhongMaterial({ color: TCm, emissive: TEAM_EMI[t], shininess: 90 }), bx + (k - 1) * 0.8 + (t === 0 ? -1.2 : 1.2), h * 0.9, sd * (8.6 + k * 0.3));
        cr.scale.set(0.7, h * 1.3, 0.7);
        cr.rotation.z = (k - 1) * 0.18;
        part(scene, gOct(0.8), glow(TCm, 0.18), cr.position.x, cr.position.y, cr.position.z).scale.set(0.9, h * 1.5, 0.9);
      }
    }
  }

  const posts = new THREE.InstancedMesh(mdGeo('props', 'post', 'f'), mdMat('f', 0), 80);
  const caps = new THREE.InstancedMesh(gOct(0.34), new THREE.MeshPhongMaterial({ color: 0x9fe8ff, emissive: 0x2aa6c0, shininess: 90 }), 80);
  const halos = new THREE.InstancedMesh(gOct(0.55), glow(0x9fe8ff, 0.18), 80);
  const dm = new THREE.Object3D();
  let ri = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let x = -MAP_W / 2; x <= MAP_W / 2 + 0.01; x += 4.2) {
      dm.position.set(x, 0.75, side * 12.8);
      dm.updateMatrix();
      posts.setMatrixAt(ri, dm.matrix);
      dm.position.set(x, 1.85, side * 12.8);
      dm.updateMatrix();
      caps.setMatrixAt(ri, dm.matrix);
      halos.setMatrixAt(ri, dm.matrix);
      ri++;
    }
  }
  posts.count = ri;
  caps.count = ri;
  halos.count = ri;
  posts.castShadow = true;
  scene.add(posts);
  scene.add(caps);
  scene.add(halos);
  worldAnim.crystals = caps;
  for (let side = -1; side <= 1; side += 2) {
    part(scene, gBox(MAP_W, 0.18, 0.3), matP(0x93a5b8, 0, 40), 0, 1.15, side * 12.8);
    part(scene, gBox(MAP_W, 0.06, 0.34), glow(0x9fe8ff, 0.35), 0, 1.28, side * 12.8);
  }

  for (let i = 0; i < 26; i++) {
    const h = 3 + Math.random() * 6;
    const m = part(scene, gCone(0.7 + Math.random() * 1.2, h, 5), mat(0xb6d2ea), -MAP_W / 2 + (i + Math.random()) * (MAP_W / 26), -1.5 - h / 2 - Math.random() * 2, (Math.random() < 0.5 ? -1 : 1) * (11 + Math.random() * 2));
    m.rotation.x = Math.PI;
  }
  for (let i = 0; i < 18; i++) {
    const h = 5 + Math.random() * 10;
    const m = part(scene, gCone(1.2 + Math.random() * 2, h, 5), mat(0xa6c4de), -MAP_W / 2 + (i + Math.random()) * (MAP_W / 18), -3 - h / 2, (Math.random() - 0.5) * 20);
    m.rotation.x = Math.PI;
  }

  for (let i = 0; i < 40; i++) {
    const h = 18 + Math.random() * 30;
    const r = 7 + Math.random() * 9;
    const far = i % 3 === 0;
    const m = new THREE.Mesh(mdGeo('props', 'peak', 'f'), mdTint(far ? 0x9db9d6 : 0xcad9e8));
    m.scale.set(r, h, r);
    m.rotation.y = i * 1.7;
    const side = i % 2 === 0 ? 1 : -1;
    m.position.set(-120 + (i >> 1) * 13 + Math.random() * 6, -18 + h / 2, side * (30 + Math.random() * 40) + (far ? side * 20 : 0));
    scene.add(m);
    const cap = new THREE.Mesh(mdGeo('props', 'peak', 'f'), mdTint(0xffffff));
    cap.scale.set(r * 0.32, h * 0.32, r * 0.32);
    cap.rotation.y = m.rotation.y;
    cap.position.set(m.position.x, m.position.y + h * 0.34, m.position.z);
    scene.add(cap);
  }

  for (let i = 0; i < 14; i++) {
    const r = 1.2 + Math.random() * 2.4;
    const m = new THREE.Mesh(mdGeo('props', 'rock', 'f'), mdTint(i % 2 ? 0x8aa3bb : 0xb4cbe0));
    const side = i % 2 === 0 ? 1 : -1;
    m.scale.set(r, r * (0.6 + Math.random() * 0.5), r);
    m.position.set(-60 + Math.random() * 120, 3 + Math.random() * 14, side * (20 + Math.random() * 26));
    m.userData.by = m.position.y;
    m.userData.ph = Math.random() * 6.28;
    scene.add(m);
    worldAnim.rocks.push(m);
    if (i % 3 === 0) {
      const cr = new THREE.Mesh(gOct(0.5), new THREE.MeshPhongMaterial({ color: 0x9fe8ff, emissive: 0x2aa6c0, shininess: 90 }));
      cr.position.set(m.position.x, m.position.y + r * 0.7 + 0.5, m.position.z);
      cr.scale.set(0.8, 1.6, 0.8);
      cr.userData.by = cr.position.y;
      cr.userData.ph = m.userData.ph;
      scene.add(cr);
      worldAnim.rocks.push(cr);
    }
  }

  const ct = makeCloudTexture();
  for (let i = 0; i < 46; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: 0.55, depthWrite: false }));
    const s = 22 + Math.random() * 30;
    sp.scale.set(s, s * 0.45, 1);
    sp.position.set(-130 + Math.random() * 260, -7 - Math.random() * 6, (Math.random() - 0.5) * 140);
    scene.add(sp);
    worldAnim.clouds.push(sp);
  }

  for (let i = 0; i < SNOW_N; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 80;
    snowPos[i * 3 + 1] = Math.random() * 30;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  snow.frustumCulled = false;
  scene.add(snow);
}
function updateWorldAnim(dt) {
  const r = worldAnim.rocks;
  for (let i = 0; i < r.length; i++) {
    const m = r[i];
    m.position.y = m.userData.by + Math.sin(gameTime * 0.6 + m.userData.ph) * 0.5;
    m.rotation.y += dt * 0.12;
  }
  const c = worldAnim.clouds;
  for (let i = 0; i < c.length; i++) {
    const s = c[i];
    s.position.x += dt * 0.6;
    if (s.position.x > 135) s.position.x = -135;
  }
}
const OUT_MAT = new THREE.MeshBasicMaterial({ color: 0x0a1020, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
const phongCache = new Map();
function matP(color, emissive, shin) {
  const k = color + '_' + (emissive || 0) + '_' + (shin || 40);
  let m = phongCache.get(k);
  if (!m) { m = new THREE.MeshPhongMaterial({ color: color, emissive: emissive || 0, shininess: shin || 40, specular: 0x666666 }); phongCache.set(k, m); }
  return m;
}
function glow(color, opacity) {
  const k = 'g' + color + '_' + opacity;
  let m = basicCache.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending }); basicCache.set(k, m); }
  return m;
}
function gTor(r, t) { return cached('t' + r + '_' + t, function () { return new THREE.TorusGeometry(r, t, 6, 20); }); }
function gDod(r) { return cached('d' + r, function () { return new THREE.DodecahedronGeometry(r); }); }
function outline(g, k) {
  const list = [];
  g.traverse(function (o) { if (o.isMesh && !o.userData.noShadow && !o.material.transparent && o.material !== OUT_MAT) list.push(o); });
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    const e = new THREE.Mesh(o.geometry, OUT_MAT);
    e.position.copy(o.position);
    e.rotation.copy(o.rotation);
    e.scale.copy(o.scale).multiplyScalar(k || 1.07);
    e.userData.noShadow = true;
    o.parent.add(e);
  }
}
function spinner(g, o, ax, rate) {
  if (!g.userData.spin) g.userData.spin = [];
  g.userData.spin.push({ o: o, ax: ax, r: rate });
}
function poseArm(arm, sy, sz, hy, hz) {
  const dy = hy - sy;
  const dz = hz - sz;
  arm.scale.y = Math.sqrt(dy * dy + dz * dz) + 0.01;
  arm.rotation.x = Math.atan2(-dz, -dy);
}
function tilt(m, x, y, z) { m.rotation.set(x || 0, y || 0, z || 0); return m; }
const latheCache = new Map();
function gLathe(key, pts) {
  let g = latheCache.get(key);
  if (!g) {
    const v = [];
    for (let i = 0; i < pts.length; i += 2) v.push(new THREE.Vector2(pts[i], pts[i + 1]));
    g = new THREE.LatheGeometry(v, 16);
    latheCache.set(key, g);
  }
  return g;
}
const clothMatCache = new Map();
function matCloth(color, emissive) {
  const k = color + '_' + (emissive || 0);
  let m = clothMatCache.get(k);
  if (!m) { m = new THREE.MeshLambertMaterial({ color: color, emissive: emissive || 0, side: THREE.DoubleSide }); clothMatCache.set(k, m); }
  return m;
}
const clothGeoCache = new Map();
function gCloth(w, h, tp) {
  const k = w + '_' + h + '_' + tp;
  let g = clothGeoCache.get(k);
  if (!g) {
    g = new THREE.PlaneGeometry(w, h, 2, 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const fy = (h * 0.5 - p.getY(i)) / h;
      p.setX(i, p.getX(i) * (1 - tp * fy));
      p.setZ(i, Math.sin(fy * 3.1 + p.getX(i) * 4) * 0.05 * fy);
      p.setY(i, p.getY(i) - h * 0.5);
    }
    g.computeVertexNormals();
    clothGeoCache.set(k, g);
  }
  return g;
}
function cloth(parent, w, h, tp, color, x, y, z, rx, ry, rz) {
  const m = part(parent, gCloth(w, h, tp), matCloth(color), x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.userData.noShadow = true;
  return m;
}
function blade(parent, x, y, z, w, t, l, mt, rx) {
  const m = part(parent, gBox(w, t, l), mt, x, y, z);
  m.rotation.x = rx || 0;
  return m;
}
function buildYasuo(team) {
  const g = buildHero(team, 'wind', 1.05, 0.95);
  shadowed(g);
  return g;
}
const hsT = { h: 0, s: 0, l: 0 };
function hueRot(c, k) {
  tmpCol.setHex(c);
  tmpCol.getHSL(hsT);
  tmpCol.setHSL((hsT.h + k) % 1, hsT.s, hsT.l);
  return tmpCol.getHex();
}
function teamIsRed(team) { return ((TEAM_HEX[team] >> 16) & 255) > (TEAM_HEX[team] & 255); }
function tcA(c, team) { return teamIsRed(team) ? c : hueRot(c, 0.6); }
function tcZ(c, team) { return teamIsRed(team) ? hueRot(c, 0.42) : c; }
function buildAatrox(team) {
  const g = buildHero(team, 'golem', 1.2, 0.95);
  g.userData.weapon.scale.setScalar(0.85);
  spinner(g, mdNode(g.userData.body, 'golem', 'shards', team, 0), 'y', 0.9);
  shadowed(g);
  return g;
}
function buildAzir(team) {
  const g = buildHero(team, 'star', 1.05, 1.0);
  g.userData.staff = true;
  spinner(g, mdNode(g.userData.body, 'star', 'orbit', team, 0), 'z', 0.7);
  shadowed(g);
  return g;
}
function buildSoldier(team) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  mdAdd(body, 'soldier', 'body', team, 0.022);
  const lgL = mdNode(body, 'soldier', 'legL', team, 0.022);
  const lgR = mdNode(body, 'soldier', 'legR', team, 0.022);
  const armR = mdNode(body, 'soldier', 'armR', team, 0.022);
  const spear = mdNode(body, 'soldier', 'weapon', team, 0.016);
  poseArm(armR, 1.0, 0, 0.62, 0.1);
  g.userData.spear = spear;
  g.userData.armR = armR;
  g.userData.legs = [lgL, lgR];
  const atkMatA = new THREE.MeshBasicMaterial({ color: team === 0 ? 0x2f8cff : 0xff3a2a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const atkMatB = new THREE.MeshBasicMaterial({ color: team === 0 ? 0xbfe4ff : 0xffc2b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  part(spear, gCyl(0.16, 0.16, 1.8, 8), atkMatA, 0, 0.35, 0);
  part(spear, gCyl(0.06, 0.06, 1.7, 6), atkMatB, 0, 0.35, 0);
  part(spear, gSph(0.34), atkMatB, 0, 1.15, 0);
  g.userData.atkGl = [atkMatA, atkMatB];
  const ring = new THREE.Mesh(teamRingGeo, basic(TEAM_HEX[team], 0.85));
  ring.position.y = 0.05;
  ring.scale.set(0.8, 1, 0.8);
  ring.userData.noShadow = true;
  g.add(ring);
  g.scale.set(0.85, 1, 0.95);
  shadowed(g);
  g.userData.body = body;
  return g;
}
function buildMelee(team) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  mdAdd(body, 'melee', 'body', team, 0.026);
  const lgL = mdNode(body, 'melee', 'legL', team, 0.026);
  const lgR = mdNode(body, 'melee', 'legR', team, 0.026);
  const sw = mdNode(body, 'melee', 'weapon', team, 0.018);
  teamRing(g, team, 0.7);
  g.scale.setScalar(1.2);
  shadowed(g);
  g.userData.body = body;
  g.userData.weapon = sw;
  g.userData.legs = [lgL, lgR];
  return g;
}
function buildCaster(team) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  mdAdd(body, 'caster', 'body', team, 0.026);
  const cs = mdNode(body, 'caster', 'weapon', team, 0.018);
  g.userData.weapon = cs;
  g.userData.staff = true;
  teamRing(g, team, 0.65);
  g.scale.setScalar(1.2);
  shadowed(g);
  g.userData.body = body;
  return g;
}
function crenel(g, n, r, y, w, h, color) {
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n;
    const m = part(g, gBox(w, h, w), mat(color), Math.cos(a) * r, y, Math.sin(a) * r);
    m.rotation.y = -a;
  }
}
function buildTower(team) {
  const g = new THREE.Group();
  const TC = TEAM_HEX[team];
  mdAdd(g, 'tower', 'body', team, 0.035);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6;
    part(g, gBox(0.2, 0.03, 0.8), glow(TC, 0.65), Math.cos(a) * 2.35, 0.08, Math.sin(a) * 2.35).rotation.y = Math.PI / 2 - a;
  }
  const core = mdNode(g, 'tower', 'core', team, 0.03);
  part(core, gOct(0.85), glow(TC, 0.2), 0, 0.1, 0);
  const halo = new THREE.Group();
  halo.position.copy(core.position);
  part(halo, gTor(1.0, 0.04), glow(TC, 0.8), 0, 0, 0).rotation.x = Math.PI / 2.4;
  part(halo, gTor(1.2, 0.03), glow(0xffffff, 0.45), 0, 0, 0).rotation.x = Math.PI / 1.7;
  g.add(halo);
  spinner(g, halo, 'y', 1.4);
  teamRing(g, team, 2.0);
  shadowed(g);
  g.userData.orb = core;
  g.userData.orbY = core.position.y;
  return g;
}
function buildNexus(team) {
  const g = new THREE.Group();
  const TC = TEAM_HEX[team];
  mdAdd(g, 'nexus', 'body', team, 0.045);
  part(g, gCyl(0.28, 0.28, 1.4, 8), glow(TC, 0.35), 0, 2.5, 0);
  const core = mdNode(g, 'nexus', 'core', team, 0.04);
  part(core, gOct(1.6), glow(TC, 0.18), 0, 0, 0).scale.set(1, 1.5, 1);
  const shards = mdNode(g, 'nexus', 'shards', team, 0.03);
  spinner(g, shards, 'y', -0.8);
  const halo = new THREE.Group();
  halo.position.copy(core.position);
  part(halo, gTor(2.4, 0.06), glow(TC, 0.8), 0, 0, 0).rotation.x = Math.PI / 2.3;
  part(halo, gTor(2.75, 0.04), glow(0xffffff, 0.4), 0, 0, 0).rotation.x = Math.PI / 1.8;
  g.add(halo);
  spinner(g, halo, 'y', 0.9);
  teamRing(g, team, 3.3);
  shadowed(g);
  g.userData.orb = core;
  g.userData.orbY = core.position.y;
  return g;
}
function buildInhib(team) {
  const g = new THREE.Group();
  const TC = TEAM_HEX[team];
  mdAdd(g, 'inhib', 'body', team, 0.035);
  const core = mdNode(g, 'inhib', 'core', team, 0.03);
  part(core, gOct(1.0), glow(TC, 0.18), 0, 0.1, 0);
  const halo = new THREE.Group();
  halo.position.copy(core.position);
  part(halo, gTor(1.7, 0.05), glow(TC, 0.8), 0, 0, 0).rotation.x = Math.PI / 2.2;
  g.add(halo);
  spinner(g, halo, 'y', 1.1);
  teamRing(g, team, 2.3);
  shadowed(g);
  g.userData.orb = core;
  g.userData.orbY = core.position.y;
  return g;
}
const arcGeo = new THREE.RingGeometry(0.72, 1, 28, 1, -Math.PI / 2 - 1.15, 2.3);
arcGeo.rotateX(-Math.PI / 2);
const fxPools = [[], [], [], []];
const fxCur = [0, 0, 0, 0];
(function () {
  const geos = [ringUnit, discUnit, rectUnit, arcGeo];
  const counts = [48, 40, 40, 24];
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < counts[k]; i++) {
      const m = new THREE.Mesh(geos[k], new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      m.visible = false;
      m.renderOrder = 3;
      scene.add(m);
      fxPools[k].push({ mesh: m, mat: m.material, on: false, life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, sx0: 1, sz0: 1, sx1: 1, sz1: 1, alpha: 1 });
    }
  }
})();
function spawnFx(k, x, y, z, yaw, sx0, sz0, sx1, sz1, color, life, vx, vz, alpha) {
  const pool = fxPools[k];
  let f = null;
  for (let i = 0; i < pool.length; i++) { if (!pool[i].on) { f = pool[i]; break; } }
  if (!f) { f = pool[fxCur[k]]; fxCur[k] = (fxCur[k] + 1) % pool.length; }
  f.on = true;
  f.life = life;
  f.max = life;
  f.x = x; f.y = y; f.z = z;
  f.vx = vx; f.vz = vz;
  f.sx0 = sx0; f.sz0 = sz0; f.sx1 = sx1; f.sz1 = sz1;
  f.alpha = alpha;
  f.mat.color.setHex(color);
  f.mat.opacity = alpha;
  f.mesh.rotation.y = yaw;
  f.mesh.position.set(x, y, z);
  f.mesh.scale.set(sx0, 1, sz0);
  f.mesh.visible = true;
}
function ringFx(x, z, r0, r1, color, life) { spawnFx(0, x, 0.07, z, 0, r0, r0, r1, r1, color, life, 0, 0, 1); }
function discFx(x, y, z, r0, r1, color, life) { spawnFx(1, x, y, z, 0, r0, r0, r1, r1, color, life, 0, 0, 0.92); }
