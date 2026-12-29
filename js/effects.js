'use strict';
function rectFx(x, z, yaw, w0, l0, w1, l1, color, life, vx, vz) { spawnFx(2, x, 0.09, z, yaw, w0, l0, w1, l1, color, life, vx, vz, 0.92); }
function beamFx(x0, z0, y, x1, z1) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.sqrt(dx * dx + dz * dz);
  if (len < 0.05) return;
  const yaw = Math.atan2(dx, dz);
  const mx = (x0 + x1) * 0.5;
  const mz = (z0 + z1) * 0.5;
  spawnFx(2, mx, y, mz, yaw, 0.6, len, 0.06, len, 0xffa83a, 0.16, 0, 0, 0.5);
  spawnFx(2, mx, y, mz, yaw, 0.24, len, 0.03, len, 0xfff4c0, 0.16, 0, 0, 0.95);
  spawnFx(1, x1, y, z1, 0, 0.15, 0.15, 0.8, 0.8, 0xfff4c0, 0.14, 0, 0, 0.8);
}
const sparkGeo = new THREE.BoxGeometry(0.1, 0.1, 0.3);
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI / 5;
  const r = i % 2 === 0 ? 0.19 : 0.08;
  if (i === 0) starShape.moveTo(Math.sin(a) * r, Math.cos(a) * r);
  else starShape.lineTo(Math.sin(a) * r, Math.cos(a) * r);
}
const starGeo = new THREE.ShapeGeometry(starShape);
starGeo.rotateX(-Math.PI / 2);
const shardGeo = new THREE.OctahedronGeometry(0.11);
shardGeo.scale(0.7, 0.7, 2.2);
const SHARD_BLUE = 0x9fd8fe;
const SHARD_RED = 0xff9a8b;
const SPARK_SHAPE = new Map([[0xa58cff, starGeo], [0x7c6bff, starGeo], [0xc9b8ff, starGeo], [SHARD_BLUE, shardGeo], [SHARD_RED, shardGeo]]);
const sparkPool = [];
let sparkCur = 0;
for (let i = 0; i < 90; i++) {
  const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.visible = false;
  m.renderOrder = 4;
  scene.add(m);
  sparkPool.push({ mesh: m, mat: m.material, on: false, life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 16, size: 1 });
}
function sparkFx(x, y, z, vx, vy, vz, color, life, size, g) {
  const f = sparkPool[sparkCur];
  sparkCur = (sparkCur + 1) % sparkPool.length;
  f.on = true;
  f.life = life;
  f.max = life;
  f.x = x; f.y = y; f.z = z;
  f.vx = vx; f.vy = vy; f.vz = vz;
  f.g = g;
  f.size = size;
  f.mesh.geometry = SPARK_SHAPE.get(color) || sparkGeo;
  f.mat.color.setHex(color);
  f.mat.opacity = 1;
  f.mesh.rotation.y = Math.atan2(vx, vz);
  f.mesh.position.set(x, y, z);
  f.mesh.scale.set(size, size, size);
  f.mesh.visible = true;
}
function sparkBurst(x, y, z, n, spd, up, color, life) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.2832;
    const sp = spd * (0.35 + Math.random() * 0.65);
    sparkFx(x, y, z, Math.cos(a) * sp, up * (0.3 + Math.random() * 0.9), Math.sin(a) * sp, color, life * (0.7 + Math.random() * 0.6), 1, 16);
  }
}
function sparkDir(x, y, z, dx, dz, n, spd, spread, up, color, life) {
  for (let i = 0; i < n; i++) {
    const k = spd * (0.5 + Math.random() * 0.7);
    const sd = (Math.random() - 0.5) * spread;
    sparkFx(x, y, z, dx * k - dz * sd, up * Math.random(), dz * k + dx * sd, color, life * (0.7 + Math.random() * 0.6), 1, 14);
  }
}
function arcFx(x, y, z, yaw, sx0, sz0, sx1, sz1, color, life, vx, vz) { spawnFx(3, x, y, z, yaw, sx0, sz0, sx1, sz1, color, life, vx, vz, 0.97); }
function updateFx(dt) {
  for (let k = 0; k < 4; k++) {
    const pool = fxPools[k];
    for (let i = 0; i < pool.length; i++) {
      const f = pool[i];
      if (!f.on) continue;
      f.life -= dt;
      if (f.life <= 0) { f.on = false; f.mesh.visible = false; continue; }
      const t = 1 - f.life / f.max;
      f.x += f.vx * dt;
      f.z += f.vz * dt;
      f.mesh.position.set(f.x, f.y, f.z);
      f.mesh.scale.set(f.sx0 + (f.sx1 - f.sx0) * t, 1, f.sz0 + (f.sz1 - f.sz0) * t);
      f.mat.opacity = f.alpha * (1 - t * t);
    }
  }
  for (let i = 0; i < sparkPool.length; i++) {
    const f = sparkPool[i];
    if (!f.on) continue;
    f.life -= dt;
    if (f.life <= 0) { f.on = false; f.mesh.visible = false; continue; }
    f.vy -= f.g * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    if (f.y < 0.05) { f.y = 0.05; f.vy = -f.vy * 0.3; f.vx *= 0.6; f.vz *= 0.6; }
    const t = f.life / f.max;
    f.mesh.position.set(f.x, f.y, f.z);
    f.mesh.scale.set(f.size * t, f.size * t, f.size * (0.5 + t));
    f.mat.opacity = t;
  }
}
const floaters = [];
for (let i = 0; i < 64; i++) floaters.push({ on: false, x: 0, y: 0, z: 0, v: 0, s: '', t: 0, life: 0 });
let fCur = 0;
const FLOATER_COLOR = ['#ffffff', '#7fd0ff', '#ffffff', '#c6c6c6', '#6cf08a', '#ffd45a'];
function floater(u, v, t) {
  const f = floaters[fCur];
  fCur = (fCur + 1) % floaters.length;
  f.on = true;
  f.x = u.x + (Math.random() - 0.5) * 0.6;
  f.y = u.y + u.headY + 0.3;
  f.z = u.z;
  f.v = Math.round(v);
  f.s = t === 5 ? '+' + f.v + 'G' : String(f.v);
  f.t = t;
  f.life = t === 5 ? 1.3 : 0.9;
}
const DEFS = {
  yasuo: {
    name: '봉 스트레칭족', icon: '🍃', hp: 590, hpg: 110, mp: 100, mpg: 0, mana: false,
    ad: 60, adg: 2.5, ap: 15, apg: 3, armor: 32, arg: 4.6, mr: 32, mrg: 2.05,
    speed: 3.45, as: 0.67, asg: 0.035, range: 1.75, windup: 0.22, regen: 1.3, regg: 0.18, mpr: 0, mprg: 0,
    skills: [
      { n: '봉 찌르기', cd: 4, cost: 0, cds: [4, 4, 4, 4, 4], costs: [0, 0, 0, 0, 0], ic: 'K_YQ', r: 4.5 },
      { n: '선풍기 바람막', cd: 25, cost: 0, cds: [25, 23, 21, 19, 17], costs: [0, 0, 0, 0, 0], ic: 'K_YW', r: 2.5 },
      { n: '기구 사이로 슥', cd: 0.5, cost: 0, cds: [0.5, 0.5, 0.5, 0.5, 0.5], costs: [0, 0, 0, 0, 0], ic: 'K_YE', r: 4.75 },
      { n: '공중 스트레칭', cd: 70, cost: 0, cds: [70, 50, 30], costs: [0, 0, 0], ic: 'K_YR', r: 14 }
    ]
  },
  azir: {
    name: '관장님', icon: '🌟', hp: 575, hpg: 108, mp: 320, mpg: 50, mana: true,
    ad: 56, adg: 3.5, ap: 40, apg: 9, armor: 25, arg: 5, mr: 30, mrg: 1.3,
    speed: 3.3, as: 0.625, asg: 0.05, range: 5.25, windup: 0.2, regen: 1.4, regg: 0.15, mpr: 1.6, mprg: 0.16,
    skills: [
      { n: '트레이너 출동', cd: 8, cost: 60, cds: [14, 12, 10, 8, 6], costs: [70, 80, 90, 100, 110], ic: 'K_AQ', r: 6.6 },
      { n: '트레이너 호출', cd: 1.5, cost: 40, cds: [1.5, 1.5, 1.5, 1.5, 1.5], costs: [40, 35, 30, 25, 20], ic: 'K_AW', r: 5.0 },
      { n: '순찰 도는 척', cd: 22, cost: 60, cds: [22, 20.5, 19, 17.5, 16], costs: [60, 60, 60, 60, 60], ic: 'K_AE', r: 11 },
      { n: '트레이너 장벽', cd: 45, cost: 100, cds: [45, 40, 35], costs: [100, 120, 140], ic: 'K_AR', r: 6.5 }
    ]
  },
  aatrox: {
    name: '3대 500 형님', icon: '💎', hp: 650, hpg: 114, mp: 100, mpg: 0, mana: false,
    ad: 60, adg: 5, ap: 0, apg: 0, armor: 38, arg: 4.8, mr: 32, mrg: 2.05,
    speed: 3.45, as: 0.651, asg: 0.025, range: 1.75, windup: 0.3, regen: 3, regg: 0.5, mpr: 0, mprg: 0,
    skills: [
      { n: '바벨 내려놓기', cd: 14, cost: 0, cds: [14, 12, 10, 8, 6], costs: [0, 0, 0, 0, 0], ic: 'K_GQ', r: 6.5 },
      { n: '저항밴드 걸기', cd: 18, cost: 0, cds: [18, 16.5, 15, 13.5, 12], costs: [0, 0, 0, 0, 0], ic: 'K_GW', r: 8.25 },
      { n: '레그프레스 돌진', cd: 9, cost: 0, cds: [9, 8, 7, 6, 5], costs: [0, 0, 0, 0, 0], ic: 'K_GE', r: 3 },
      { n: '근성장 각성', cd: 120, cost: 0, cds: [120, 100, 80], costs: [0, 0, 0], ic: 'K_GR', r: 6 }
    ]
  }
};
const AX_Q = [10, 25, 40, 55, 70];
const AX_QC = [0.6, 0.675, 0.75, 0.825, 0.9];
const AX_QM = [0.55, 0.6, 0.65, 0.7, 0.7];
const AX_W = [30, 40, 50, 60, 70];
const AX_WS = [0.25, 0.275, 0.3, 0.325, 0.35];
const AX_R_MS = [0.6, 0.8, 1.0];
const AX_R_AD = [0.2, 0.3, 0.4];
const AX_R_HEAL = [0.5, 0.75, 1.0];
const units = [];
const champs = [];
const teamKills = [0, 0];
let firstBlood = false;
let player = null;
let enemyChamp = null;
const enemyChamps = [];
const edList = [];
let uid = 1;
let stampCounter = 0;
let gameTime = 0;
let waveTimer = 3;
let waveCount = 0;
let started = false;
let over = false;
let castFail = '';
let shakeT = 0;
let shakeA = 0;
function addShake(a, t) { if (a >= shakeA * (shakeT > 0 ? shakeT / 0.4 : 0)) { shakeA = a; shakeT = t; } }
const mpGauge = document.getElementById('mpf').parentNode;
const AZ_E_SPD = 22;
let ac = null;
let masterG = null;
const SAVE_KEY = 'miniArenaSave1';
const SV_KINDS = ['azir', 'yasuo', 'aatrox'];
const MS_XP = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const MS_NAME = ['무료 체험', '한 달 회원', '석 달 회원', '반년 회원', '일 년 회원', '새벽반', '고인물', '터줏대감', '부관장', '헬스장 지박령'];
const MS_DM = [0.7, 1, 1.3, 1.6];
const KIND_NAME = { azir: '관장님', yasuo: '봉 스트레칭족', aatrox: '3대 500 형님' };
const KIND_ICON = { azir: 'P_AZ', yasuo: 'P_YA', aatrox: 'P_AX' };
const DIFF_NAME = ['쉬움', '보통', '어려움', '익스트림'];
function newMs() { return { xp: 0, g: 0, w: 0, k: 0, d: 0, a: 0 }; }
function newSave() {
  return {
    v: 1,
    set: { diff: 1, red: false, urf: false, aug: false, sp: ['heal', 'flash'], champ: 'azir', sfx: 1, mus: 1 },
    tot: { g: 0, w: 0, k: 0, d: 0, a: 0, cs: 0, t: 0, bk: 0, ba: 0, bdmg: 0, fast: 0, streak: 0, bstreak: 0 },
    ms: SV_KINDS.reduce(function (o, k) { o[k] = newMs(); return o; }, {}),
    hist: []
  };
}
function loadSave() {
  const base = newSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const o = JSON.parse(raw);
    if (!o || o.v !== 1) return base;
    if (o.set) {
      if (typeof o.set.diff === 'number' && o.set.diff >= 0 && o.set.diff < 4) base.set.diff = o.set.diff;
      base.set.red = o.set.red === true;
      base.set.urf = o.set.urf === true;
        base.set.aug = o.set.aug === true;
      if (Array.isArray(o.set.sp) && o.set.sp.length === 2) base.set.sp = [String(o.set.sp[0]), String(o.set.sp[1])];
      if (typeof o.set.sfx === 'number') base.set.sfx = Math.max(0, Math.min(1, o.set.sfx));
      if (typeof o.set.mus === 'number') base.set.mus = Math.max(0, Math.min(1, o.set.mus));
      if (SV_KINDS.indexOf(o.set.champ) >= 0) base.set.champ = o.set.champ;
    }
    if (o.tot) for (const k in base.tot) if (typeof o.tot[k] === 'number') base.tot[k] = o.tot[k];
    if (o.ms) for (let i = 0; i < SV_KINDS.length; i++) {
      const src = o.ms[SV_KINDS[i]];
      if (!src) continue;
      for (const k in base.ms[SV_KINDS[i]]) if (typeof src[k] === 'number') base.ms[SV_KINDS[i]][k] = src[k];
    }
    if (Array.isArray(o.hist)) base.hist = o.hist.slice(0, 30);
  } catch (e) {
    return newSave();
  }
  return base;
}
