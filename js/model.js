'use strict';
function mdGeo(model, name, slot) {
  const key = model + '.' + name + '.' + slot;
  let g = mdGeoCache.get(key);
  if (g) return g;
  const bin = atob(MD[model][name].g[slot]);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const head = new Uint32Array(u8.buffer, 0, 2);
  const nv = head[0];
  const ps = new Int16Array(u8.buffer, 8, nv * 3);
  const ns = new Int8Array(u8.buffer, 8 + nv * 6, nv * 3);
  const cs = new Uint8Array(u8.buffer, 8 + nv * 9, nv * 3);
  const pos = new Float32Array(nv * 3);
  const nrm = new Float32Array(nv * 3);
  const col = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) {
    pos[i] = ps[i] / 3500;
    nrm[i] = ns[i] / 127;
    col[i] = cs[i] / 255;
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8.buffer, 8 + nv * 12, head[1]), 1));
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
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true, opacity: 0.55, depthWrite: false }));
function paintBridge(c, stone) {
  const g = c.getContext('2d');
  g.fillStyle = '#6a8097';
  g.fillRect(0, 0, 2048, 512);
  let sd = 7;
  function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  if (stone) {
    for (let x = 0; x < 2048; x += 192) {
      for (let y = 0; y < 512; y += 192) g.drawImage(stone, x, y, 192, 192);
    }
    g.fillStyle = 'rgba(12,26,52,0.22)';
    g.fillRect(0, 0, 2048, 512);
  }
  g.strokeStyle = 'rgba(190,230,255,0.35)';
  g.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    let x = rn() * 2048;
    let y = rn() * 512;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rn() - 0.4) * 40; y += (rn() - 0.5) * 40; g.lineTo(x, y); }
    g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,0.07)';
  g.fillRect(0, 192, 2048, 128);
  const gr = g.createLinearGradient(0, 0, 2048, 0);
  gr.addColorStop(0, 'rgba(74,143,255,0.38)');
  gr.addColorStop(0.28, 'rgba(74,143,255,0)');
  gr.addColorStop(0.72, 'rgba(229,68,60,0)');
  gr.addColorStop(1, 'rgba(229,68,60,0.38)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 2048, 512);
  g.strokeStyle = 'rgba(214,166,54,0.55)';
  g.lineWidth = 4;
  g.strokeRect(10, 10, 2028, 492);
  g.lineWidth = 2;
  for (let x = 128; x < 2048; x += 256) {
    g.beginPath();
    g.moveTo(x, 256 - 22);
    g.lineTo(x + 22, 256);
    g.lineTo(x, 256 + 22);
    g.lineTo(x - 22, 256);
    g.closePath();
    g.stroke();
  }
  g.beginPath();
  g.arc(1024, 256, 110, 0, 6.2832);
  g.stroke();
  g.beginPath();
  g.arc(1024, 256, 70, 0, 6.2832);
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    g.beginPath();
    g.moveTo(1024 + Math.cos(a) * 70, 256 + Math.sin(a) * 70);
    g.lineTo(1024 + Math.cos(a) * 110, 256 + Math.sin(a) * 110);
    g.stroke();
  }
  g.fillStyle = 'rgba(15,30,50,0.55)';
  g.fillRect(0, 0, 2048, 14);
  g.fillRect(0, 498, 2048, 14);
  for (let i = 0; i < 70; i++) {
    const px = rn() * 2048;
    const py = rn() < 0.5 ? rn() * 70 : 442 + rn() * 70;
    const rg2 = g.createRadialGradient(px, py, 2, px, py, 28 + rn() * 40);
    rg2.addColorStop(0, 'rgba(255,255,255,0.32)');
    rg2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg2;
    g.fillRect(px - 80, py - 80, 160, 160);
  }
  const eg = g.createLinearGradient(0, 14, 0, 70);
  eg.addColorStop(0, 'rgba(235,248,255,0.3)');
  eg.addColorStop(1, 'rgba(235,248,255,0)');
  g.fillStyle = eg;
  g.fillRect(0, 14, 2048, 56);
  const eg2 = g.createLinearGradient(0, 498, 0, 442);
  eg2.addColorStop(0, 'rgba(235,248,255,0.3)');
  eg2.addColorStop(1, 'rgba(235,248,255,0)');
  g.fillStyle = eg2;
  g.fillRect(0, 442, 2048, 56);
  g.save();
  g.shadowColor = 'rgba(120,220,255,0.9)';
  g.shadowBlur = 8;
  g.strokeStyle = 'rgba(150,225,255,0.45)';
  g.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    let x = rn() * 2048;
    let y = rn() * 512;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rn() - 0.5) * 60; y += (rn() - 0.5) * 46; g.lineTo(x, y); }
    g.stroke();
  }
  g.restore();
  for (let b = 0; b < 2; b++) {
    const cx = b === 0 ? 116 : 1932;
    const col = b === 0 ? '74,143,255' : '229,68,60';
    const rg = g.createRadialGradient(cx, 256, 10, cx, 256, 150);
    rg.addColorStop(0, 'rgba(' + col + ',0.35)');
    rg.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = rg;
    g.fillRect(cx - 150, 106, 300, 300);
    g.strokeStyle = 'rgba(' + col + ',0.85)';
    g.lineWidth = 4;
    g.beginPath(); g.arc(cx, 256, 112, 0, 6.2832); g.stroke();
    g.lineWidth = 2;
    g.beginPath(); g.arc(cx, 256, 84, 0, 6.2832); g.stroke();
    g.beginPath(); g.arc(cx, 256, 56, 0, 6.2832); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 56, 256 + Math.sin(a) * 56);
      g.lineTo(cx + Math.cos(a) * 112, 256 + Math.sin(a) * 112);
      g.stroke();
    }
    g.fillStyle = 'rgba(' + col + ',0.8)';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      const px = cx + Math.cos(a) * 98;
      const py = 256 + Math.sin(a) * 98;
      g.beginPath();
      g.moveTo(px + Math.cos(a) * 12, py + Math.sin(a) * 12);
      g.lineTo(px + Math.cos(a + 2.4) * 9, py + Math.sin(a + 2.4) * 9);
      g.lineTo(px + Math.cos(a - 2.4) * 9, py + Math.sin(a - 2.4) * 9);
      g.closePath();
      g.fill();
    }
  }
  g.strokeStyle = 'rgba(160,225,255,0.22)';
  g.lineWidth = 3;
  g.setLineDash([26, 22]);
  g.beginPath(); g.moveTo(260, 256); g.lineTo(1788, 256); g.stroke();
  g.setLineDash([]);
}
function makeBridgeTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  paintBridge(c, null);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  const img = new Image();
  img.onload = function () { paintBridge(c, img); t.needsUpdate = true; };
  img.src = STONE_SRC;
  return t;
}
function makeSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#3f6fb0');
  gr.addColorStop(0.45, '#7fa9d6');
  gr.addColorStop(0.8, '#bcd8ee');
  gr.addColorStop(1, '#e3eef8');
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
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
