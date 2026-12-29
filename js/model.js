'use strict';
const MD_GEO = { b: THREE.BoxGeometry, c: THREE.CylinderGeometry, s: THREE.SphereGeometry, t: THREE.TorusGeometry };
function mdGeo(model, name, slot) {
  const key = model + '.' + name + '.' + slot;
  let g = mdGeoCache.get(key);
  if (g) return g;
  const list = MD[model][name].g[slot];
  const made = [];
  let nv = 0;
  let ni = 0;
  const dm = new THREE.Object3D();
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    const a = q[1];
    const e = new MD_GEO[q[0]](a[0], a[1], a[2], a[3]);
    dm.position.set(q[2], q[3], q[4]);
    dm.rotation.set(q[6], q[7], q[8]);
    dm.scale.set(q[9] || 1, q[10] || 1, q[11] || 1);
    dm.updateMatrix();
    e.applyMatrix4(dm.matrix);
    made.push(e);
    nv += e.attributes.position.count;
    ni += e.index.count;
  }
  const pos = new Float32Array(nv * 3);
  const nrm = new Float32Array(nv * 3);
  const col = new Float32Array(nv * 3);
  const idx = new Uint16Array(ni);
  let vo = 0;
  let io = 0;
  for (let i = 0; i < made.length; i++) {
    const e = made[i];
    const n = e.attributes.position.count;
    const c = list[i][5];
    pos.set(e.attributes.position.array, vo * 3);
    nrm.set(e.attributes.normal.array, vo * 3);
    for (let k = 0; k < n; k++) {
      col[(vo + k) * 3] = (c >> 16 & 255) / 255;
      col[(vo + k) * 3 + 1] = (c >> 8 & 255) / 255;
      col[(vo + k) * 3 + 2] = (c & 255) / 255;
    }
    for (let k = 0; k < e.index.count; k++) idx[io + k] = e.index.array[k] + vo;
    vo += n;
    io += e.index.count;
    e.dispose();
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  mdGeoCache.set(key, g);
  return g;
}
function mdMat(slot, team) {
  const key = slot + (slot === 'f' || slot === 'w' ? '' : TEAM_HEX[team]);
  let m = mdMatCache.get(key);
  if (m) return m;
  if (slot === 'f') m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 28, specular: 0x333333 });
  else if (slot === 't') m = new THREE.MeshPhongMaterial({ vertexColors: true, color: TEAM_HEX[team], emissive: TEAM_EMI[team], shininess: 45, specular: 0x555555 });
  else if (slot === 'g') m = new THREE.MeshBasicMaterial({ vertexColors: true, color: teamLight(team, 0.4) });
  else m = new THREE.MeshBasicMaterial({ vertexColors: true });
  mdMatCache.set(key, m);
  return m;
}
function mdTint(color) {
  const key = 'n' + color;
  let m = mdMatCache.get(key);
  if (!m) { m = new THREE.MeshLambertMaterial({ vertexColors: true, color: color }); mdMatCache.set(key, m); }
  return m;
}
function mdOutline(w) {
  const key = 'o' + w;
  let m = mdMatCache.get(key);
  if (m) return m;
  m = new THREE.MeshBasicMaterial({ color: 0x0a1020, side: THREE.BackSide });
  m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + w.toFixed(4) + ';'); };
  m.customProgramCacheKey = function () { return key; };
  mdMatCache.set(key, m);
  return m;
}
function mdAdd(parent, model, name, team, ow) {
  const slots = MD[model][name].g;
  for (const slot in slots) {
    const geo = mdGeo(model, name, slot);
    const m = new THREE.Mesh(geo, mdMat(slot, team));
    const lit = slot === 'f' || slot === 't';
    if (!lit) m.userData.noShadow = true;
    parent.add(m);
    if (lit && ow > 0) {
      const e = new THREE.Mesh(geo, mdOutline(ow));
      e.userData.noShadow = true;
      parent.add(e);
    }
  }
}
function mdNode(parent, model, name, team, ow) {
  const n = new THREE.Group();
  const p = MD[model][name].p;
  n.position.set(p[0], p[1], p[2]);
  mdAdd(n, model, name, team, ow);
  parent.add(n);
  return n;
}
function buildHero(team, model, ring, handY) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  mdAdd(body, model, 'body', team, 0.022);
  const lgL = mdNode(body, model, 'legL', team, 0.022);
  const lgR = mdNode(body, model, 'legR', team, 0.022);
  const armL = mdNode(body, model, 'armL', team, 0.022);
  armL.rotation.z = -0.1;
  const armR = mdNode(body, model, 'armR', team, 0.022);
  const sy = armR.position.y;
  poseArm(armR, sy, 0, handY, 0.1);
  const weapon = mdNode(body, model, 'weapon', team, 0.018);
  teamRing(g, team, ring);
  g.userData.body = body;
  g.userData.weapon = weapon;
  g.userData.legs = [lgL, lgR];
  g.userData.armL = armL;
  g.userData.armR = armR;
  g.userData.armSY = sy;
  g.userData.armSZ = 0;
  return g;
}
function teamRing(g, team, scale) {
  const m = new THREE.Mesh(teamRingGeo, basic(TEAM_HEX[team], 1));
  m.position.y = 0.05;
  m.scale.set(scale, 1, scale);
  m.userData.noShadow = true;
  g.add(m);
}
function shadowed(g) {
  g.traverse(function (o) { if (o.isMesh && !o.userData.noShadow && !o.material.transparent) o.castShadow = true; });
}
const SNOW_N = 360;
const snowPos = new Float32Array(SNOW_N * 3);
const snowGeo = new THREE.BufferGeometry();
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true, opacity: 0.18, depthWrite: false }));
function paintBridge(c) {
  const g = c.getContext('2d');
  g.fillStyle = '#3d4452';
  g.fillRect(0, 0, 2048, 512);
  let sd = 7;
  function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  for (let x = 0; x < 2048; x += 64) for (let y = 0; y < 512; y += 64) {
    g.fillStyle = ((x + y) >> 6) & 1 ? '#424a59' : '#3a414f';
    g.fillRect(x, y, 63, 63);
  }
  const FC = ['#6b7689', '#58a6ff', '#ffd23c', '#7d889b'];
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = FC[(rn() * 4) | 0];
    g.globalAlpha = 0.5;
    g.fillRect(rn() * 2048, rn() * 512, 2, 2);
  }
  g.globalAlpha = 1;
  g.fillStyle = '#c98f52';
  g.fillRect(260, 186, 1528, 140);
  for (let y = 186; y < 326; y += 20) {
    g.fillStyle = (y / 20 | 0) % 2 ? '#d59c5e' : '#c28749';
    g.fillRect(260, y, 1528, 19);
    g.fillStyle = 'rgba(90,50,20,0.35)';
    for (let x = 260 + rn() * 80; x < 1788; x += 90 + rn() * 60) g.fillRect(x, y, 2, 19);
  }
  g.strokeStyle = '#ffd23c';
  g.lineWidth = 6;
  g.strokeRect(263, 189, 1522, 134);
  const gr = g.createLinearGradient(0, 0, 2048, 0);
  gr.addColorStop(0, 'rgba(74,143,255,0.42)');
  gr.addColorStop(0.24, 'rgba(74,143,255,0)');
  gr.addColorStop(0.76, 'rgba(229,68,60,0)');
  gr.addColorStop(1, 'rgba(229,68,60,0.42)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 2048, 512);
  g.strokeStyle = '#ffd23c';
  g.lineWidth = 5;
  g.strokeRect(8, 8, 2032, 496);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 44px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  const TX = ['원판은 제자리에', '거울 앞 셀카 금지', '땀은 닦고 가기', '덤벨 던지지 마세요'];
  g.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 4; i++) {
    g.fillText(TX[i], 420 + i * 402, 96);
    g.fillText(TX[(i + 2) % 4], 420 + i * 402, 420);
  }
  g.font = '900 58px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  g.fillStyle = 'rgba(110,62,24,0.6)';
  g.fillText('몇 세트 남으셨어요', 1024, 258);
  for (let b = 0; b < 2; b++) {
    const cx = b === 0 ? 116 : 1932;
    const col = b === 0 ? '74,143,255' : '229,68,60';
    g.fillStyle = 'rgba(' + col + ',0.4)';
    g.beginPath(); g.arc(cx, 256, 112, 0, 6.2832); g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 6;
    g.beginPath(); g.arc(cx, 256, 112, 0, 6.2832); g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.arc(cx, 256, 92, 0, 6.2832); g.stroke();
  }
}
function makeBridgeTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  paintBridge(c);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
function makeSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#cfd8e6');
  gr.addColorStop(1, '#8b97ab');
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  return new THREE.CanvasTexture(c);
}
function makeRoomTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = (y >> 5) & 1 ? '#b98a58' : '#ad7d4c';
    g.fillRect(0, y, 256, 31);
    g.fillStyle = 'rgba(70,40,16,0.4)';
    g.fillRect(0, y + 30, 256, 2);
    g.fillRect((y * 37) % 256, y, 3, 32);
    g.fillRect((y * 37 + 130) % 256, y, 3, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 40);
  return t;
}
function makeCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)');
  gr.addColorStop(0.5, 'rgba(235,245,255,0.45)');
  gr.addColorStop(1, 'rgba(235,245,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const worldAnim = { rocks: [], clouds: [], crystals: null };
