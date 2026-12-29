'use strict';
const MAP_EXT = 10;
const MAP_W = 103 + MAP_EXT * 2;
const HALF_X = 49 + MAP_EXT;
const HALF_Z = 11;
const MAX_LEVEL = 18;
const SOL_R = 3.2;
const SOL_CTRL = 6.6;
const SOL_MAX = 11.5;
const SOL_GAP = 1.3;
const SOL_KEEP = 3;
const TEAM_HEX = [0x4a8fff, 0xe5443c];
const TEAM_CSS = ['#4a8fff', '#e5443c'];
const ALLY_CSS = ['#3aa0ff', '#e5443c'];
const baseDiscs = [];
let sideRed = false;
let urf = false;
let goldRate = 4.2;
let xpMul = 1;
const TEAM_EMI = [0x0d2650, 0x50120e];
const WHITE_C = new THREE.Color(0xffffff);
const tmpCol = new THREE.Color();
function teamShade(team, k) { return tmpCol.setHex(TEAM_HEX[team]).multiplyScalar(k).getHex(); }
function teamLight(team, k) { return tmpCol.setHex(TEAM_HEX[team]).lerp(WHITE_C, k).getHex(); }
const CAM_H = 25;
const CAM_D = 15;
let CAM_YAW = 0.55;
let CAM_SX = -Math.sin(CAM_YAW);
let CAM_SZ = Math.cos(CAM_YAW);
let PICK_X = Math.sin(CAM_YAW);
let PICK_Z = -Math.cos(CAM_YAW);
let PAN_RX = Math.cos(CAM_YAW);
let PAN_RZ = Math.sin(CAM_YAW);
let mmFlip = false;
let simRand = Math.random;
let duelNet = null;
let duelIdle = false;
function setCamYaw(y) {
  CAM_YAW = y;
  CAM_SX = -Math.sin(y);
  CAM_SZ = Math.cos(y);
  PICK_X = Math.sin(y);
  PICK_Z = -Math.cos(y);
  PAN_RX = Math.cos(y);
  PAN_RZ = Math.sin(y);
}
const SPAWN_X = 42 + MAP_EXT;
const $ = function (id) { return document.getElementById(id); };
const hudCv = $('hud');
const hctx = hudCv.getContext('2d');
const miniCv = $('minimap');
const mctx = miniCv.getContext('2d');
let W = window.innerWidth;
let H = window.innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9b4c6);
scene.fog = new THREE.Fog(0xa9b4c6, 50, 125);
const camera = new THREE.PerspectiveCamera(42, W / H, 1, 220);
scene.add(new THREE.HemisphereLight(0xe3f0ff, 0x3f4f62, 0.58));
const sun = new THREE.DirectionalLight(0xfff0d6, 0.88);
sun.castShadow = true;
sun.shadow.mapSize.set('ontouchstart' in window ? 1024 : 2048, 'ontouchstart' in window ? 1024 : 2048);
sun.shadow.camera.left = -28;
sun.shadow.camera.right = 28;
sun.shadow.camera.top = 28;
sun.shadow.camera.bottom = -28;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 120;
sun.shadow.bias = -0.0006;
scene.add(sun);
scene.add(sun.target);
const rim = new THREE.DirectionalLight(0x8fb8ff, 0.35);
rim.position.set(20, 18, -26);
scene.add(rim);
const geoCache = new Map();
function cached(key, make) {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}
function gBox(w, h, d) { return cached('b' + w + '_' + h + '_' + d, function () { return new THREE.BoxGeometry(w, h, d); }); }
function gCyl(rt, rb, h, s) { return cached('c' + rt + '_' + rb + '_' + h + '_' + s, function () { return new THREE.CylinderGeometry(rt, rb, h, s || 10); }); }
function gSph(r) { return cached('s' + r, function () { return new THREE.SphereGeometry(r, 12, 10); }); }
function gCone(r, h, s) { return cached('n' + r + '_' + h + '_' + s, function () { return new THREE.ConeGeometry(r, h, s || 8); }); }
function gOct(r) { return cached('o' + r, function () { return new THREE.OctahedronGeometry(r); }); }
const matCache = new Map();
function mat(color, emissive) {
  const k = color + '_' + (emissive || 0);
  let m = matCache.get(k);
  if (!m) { m = new THREE.MeshLambertMaterial({ color: color, emissive: emissive || 0 }); matCache.set(k, m); }
  return m;
}
const basicCache = new Map();
function basic(color, opacity) {
  const k = color + '_' + opacity;
  let m = basicCache.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: color, transparent: opacity < 1, opacity: opacity, depthWrite: opacity >= 1 }); basicCache.set(k, m); }
  return m;
}
const ringUnit = new THREE.RingGeometry(0.88, 1, 40);
ringUnit.rotateX(-Math.PI / 2);
const discUnit = new THREE.CircleGeometry(1, 28);
discUnit.rotateX(-Math.PI / 2);
const rectUnit = new THREE.PlaneGeometry(1, 1);
rectUnit.rotateX(-Math.PI / 2);
const teamRingGeo = new THREE.RingGeometry(0.66, 0.96, 28);
teamRingGeo.rotateX(-Math.PI / 2);
function part(parent, geo, material, x, y, z) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const mdGeoCache = new Map();
const mdMatCache = new Map();
