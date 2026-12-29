'use strict';
function matchGrade(win, k, d, a) {
  const sc = (k * 2 + a) / (d + 1) + (win ? 1.5 : 0);
  if (sc >= 6) return 'S';
  if (sc >= 4) return 'A';
  if (sc >= 2.5) return 'B';
  return 'C';
}
function recordMatch(win) {
  const kind = player.kind;
  const dur = gameTime | 0;
  const k = player.kills;
  const d = player.deaths;
  const a = player.assists;
  const cs = player.cs;
  const grade = matchGrade(win, k, d, a);
  let gain = 50 + (win ? 50 : 0) + k * 8 + a * 4 - d * 2 + Math.min(40, dur / 30) + cs * 0.3;
  gain = Math.max(20, Math.round(gain * MS_DM[selDiff] * (urf ? 0.7 : 1)));
  const ms = save.ms[kind];
  const before = ms.xp;
  const lvBefore = msLevel(before);
  ms.xp += gain;
  ms.g++;
  if (win) ms.w++;
  ms.k += k;
  ms.d += d;
  ms.a += a;
  const t = save.tot;
  t.g++;
  if (win) { t.w++; t.streak++; if (t.streak > t.bstreak) t.bstreak = t.streak; if (t.fast === 0 || dur < t.fast) t.fast = dur; } else t.streak = 0;
  t.k += k;
  t.d += d;
  t.a += a;
  t.cs += cs;
  t.t += dur;
  if (k > t.bk) t.bk = k;
  if (a > t.ba) t.ba = a;
  if (player.dOut > t.bdmg) t.bdmg = Math.round(player.dOut);
  let ally = '';
  const en = [];
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c === player) continue;
    if (c.team === player.team) ally = c.kind; else en.push(c.kind);
  }
  save.hist.unshift({ t: Date.now(), c: kind, df: selDiff, w: win ? 1 : 0, k: k, d: d, a: a, cs: cs, du: dur, xp: gain, g: grade, al: ally, en: en });
  if (save.hist.length > 30) save.hist.length = 30;
  writeSave();
  refreshMs();
  return { kind: kind, gain: gain, before: before, after: ms.xp, lvBefore: lvBefore, lvAfter: msLevel(ms.xp), grade: grade };
}
function msBar(xp) {
  const lv = msLevel(xp);
  if (lv >= MS_XP.length) return 100;
  const lo = MS_XP[lv - 1];
  const hi = MS_XP[lv];
  return Math.round((xp - lo) / (hi - lo) * 100);
}
function showEndMs(info) {
  const lv = info.lvAfter;
  let h = '<span class="eg">' + info.grade + '</span><b>' + KIND_NAME[info.kind] + ' 숙련도 +' + info.gain + ' XP</b>';
  h += '<div>Lv.' + lv + ' ' + MS_NAME[lv - 1] + (info.lvAfter > info.lvBefore ? ' <span class="lu">레벨 업!</span>' : '') + '</div>';
  h += '<div class="mb"><i style="width:' + msBar(info.after) + '%"></i></div>';
  h += '<div style="font-size:11px;color:#9fb4d4">' + (lv >= MS_XP.length ? '최고 숙련도 달성' : info.after + ' / ' + MS_XP[lv] + ' XP') + '</div>';
  $('endMs').innerHTML = h;
}
function refreshMs() {
  for (let i = 0; i < SV_KINDS.length; i++) {
    const el = $('cms_' + SV_KINDS[i]);
    if (!el) continue;
    const ms = save.ms[SV_KINDS[i]];
    const lv = msLevel(ms.xp);
    el.innerHTML = '숙련도 Lv.' + lv + '<div class="mb"><i style="width:' + msBar(ms.xp) + '%"></i></div>';
  }
}
let recTab = 0;
let recResetArm = false;
function fmtDur(sec) {
  const m = (sec / 60) | 0;
  const r = sec % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}
function renderRec() {
  const t = save.tot;
  let h = '';
  if (recTab === 0) {
    const wr = t.g > 0 ? Math.round(t.w / t.g * 100) : 0;
    const kda = t.g > 0 ? ((t.k + t.a) / Math.max(1, t.d)).toFixed(2) : '0.00';
    h += '<div class="rsum"><div>경기<b>' + t.g + '</b></div><div>승 / 패<b>' + t.w + ' / ' + (t.g - t.w) + '</b></div><div>승률<b>' + wr + '%</b></div><div>평균 KDA<b>' + kda + '</b></div>';
    h += '<div>총 킬<b>' + t.k + '</b></div><div>총 어시스트<b>' + t.a + '</b></div><div>최다 킬<b>' + t.bk + '</b></div><div>최다 연승<b>' + t.bstreak + '</b></div>';
    h += '<div>최고 회원 피해<b>' + t.bdmg + '</b></div><div>최단 승리<b>' + (t.fast > 0 ? fmtDur(t.fast) : '-') + '</b></div><div>총 플레이<b>' + Math.floor(t.t / 60) + '분</b></div><div>총 CS<b>' + t.cs + '</b></div></div>';
    if (save.hist.length === 0) h += '<div class="rempty">아직 기록이 없습니다. 한 판 플레이해 보세요!</div>';
    for (let i = 0; i < save.hist.length; i++) {
      const e = save.hist[i];
      const dt = new Date(e.t);
      h += '<div class="rrow ' + (e.w ? 'w' : 'l') + '"><span class="ri">' + icn(KIND_ICON[e.c]) + '</span><span><span class="rn">' + (e.w ? '승리' : '패배') + ' · ' + KIND_NAME[e.c] + '</span> <span class="rs">' + DIFF_NAME[e.df] + '</span><br><span class="rs">' + e.k + '/' + e.d + '/' + e.a + ' · CS ' + e.cs + ' · ' + fmtDur(e.du) + ' · ' + (dt.getMonth() + 1) + '/' + dt.getDate() + '</span></span><span class="rg">' + e.g + '<span class="rx">+' + e.xp + ' XP</span></span></div>';
    }
  } else {
    for (let i = 0; i < SV_KINDS.length; i++) {
      const kd = SV_KINDS[i];
      const ms = save.ms[kd];
      const lv = msLevel(ms.xp);
      const wr = ms.g > 0 ? Math.round(ms.w / ms.g * 100) : 0;
      const kda = ms.g > 0 ? ((ms.k + ms.a) / Math.max(1, ms.d)).toFixed(2) : '0.00';
      h += '<div class="mcard"><span class="ri">' + icn(KIND_ICON[kd]) + '</span><div><div class="mt">' + KIND_NAME[kd] + '<span>Lv.' + lv + ' ' + MS_NAME[lv - 1] + '</span></div><div class="mb"><i style="width:' + msBar(ms.xp) + '%"></i></div><div class="ms">' + (lv >= MS_XP.length ? '최고 숙련도 · ' + ms.xp + ' XP' : ms.xp + ' / ' + MS_XP[lv] + ' XP') + '</div><div class="ms">' + ms.g + '전 ' + ms.w + '승 · 승률 ' + wr + '% · KDA ' + kda + '</div></div></div>';
    }
    h += '<div class="rempty">경기를 마치면 승패, 킬·어시스트, 난이도에 따라 숙련도 XP를 얻습니다.</div>';
  }
  $('recBody').innerHTML = h;
  const tabs = document.querySelectorAll('.rtab');
  for (let i = 0; i < tabs.length; i++) tabs[i].classList.toggle('on', i === recTab);
}
function openRec() {
  recTab = 0;
  recResetArm = false;
  $('recReset').textContent = '기록 초기화';
  renderRec();
  $('recP').style.display = 'flex';
}
$('recOpen').addEventListener('click', openRec);
$('recX').addEventListener('click', function () { $('recP').style.display = 'none'; });
$('recP').addEventListener('click', function (e) { if (e.target === $('recP')) $('recP').style.display = 'none'; });
const recTabEls = document.querySelectorAll('.rtab');
for (let i = 0; i < recTabEls.length; i++) recTabEls[i].addEventListener('click', function () { recTab = i; renderRec(); });
$('recReset').addEventListener('click', function () {
  if (!recResetArm) { recResetArm = true; $('recReset').textContent = '정말 삭제? 한 번 더 누르세요'; return; }
  const keep = save.set;
  save = newSave();
  save.set = keep;
  writeSave();
  recResetArm = false;
  $('recReset').textContent = '기록 초기화';
  refreshMs();
  renderRec();
});
refreshMs();
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tmpV = new THREE.Vector3();
let mouseNX = 0;
let camFreeT = 0;
const panK = [0, 0, 0, 0];
let mouseNY = 0;
let mouseX = 0;
let mouseZ = 0;
let rightHeld = false;
let rightTimer = 0;
let armed = false;
let aimKey = -1;
let sumRingUntil = 0;
function ringSp(i) {
  const ty = player.sp[i];
  if (ty === 'ignite' || ty === 'exhaust') sumRingUntil = gameTime + 1.2;
}
let camLocked = true;
let camSnap = false;
let zoom = 1;
let zoomAuto = 1;
let camX = 0;
let camZ = 0;
let hoverUnit = null;
let aimOverride = false;
let selected = null;
let infoT = 0;
let isTouch = false;
if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) document.body.classList.add('tch');
let lpTimer = 0;
let lpIdx = -1;
let lpId = -1;
let lpFired = false;
function lpClear() {
  if (lpTimer) { clearTimeout(lpTimer); lpTimer = 0; }
}
function lpFire() {
  lpTimer = 0;
  if (!player || lpIdx < 0) return;
  lpFired = true;
  tipSlot = lpIdx;
  showTip();
}
function lpRelease(cast) {
  lpClear();
  const idx = lpIdx;
  const fired = lpFired;
  lpIdx = -1;
  lpId = -1;
  lpFired = false;
  if (fired) { tipSlot = -1; showTip(); return; }
  if (cast && idx >= 0 && idx < 7 && started && !over && player) touchSkill(idx);
}
function updateMouseWorld() {
  if (aimOverride) return;
  ndc.set(mouseNX, mouseNY);
  ray.setFromCamera(ndc, camera);
  const o = ray.ray.origin;
  const d = ray.ray.direction;
  if (d.y >= -0.0001) return;
  const t = -o.y / d.y;
  mouseX = o.x + d.x * t;
  mouseZ = o.z + d.z * t;
}
function pickEnemy(x, z, any) {
  let best = null;
  let bd = 1e9;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || !u.mesh.visible || (!any && (u.team === player.team || !u.targetable))) continue;
    const r = u.radius + (u.isStruct ? 0.4 : 0.7) + (isTouch ? 0.8 : 0) + (any ? 0.3 : 0);
    const off = u.isStruct ? 2.2 : 0.7;
    const dx = x - u.x;
    const dz1 = z - u.z;
    const dx2 = x - (u.x + PICK_X * off);
    const dz2 = z - (u.z + PICK_Z * off);
    const d1 = dx * dx + dz1 * dz1;
    const d2 = dx2 * dx2 + dz2 * dz2;
    const d = d1 < d2 ? d1 : d2;
    if (d <= r * r && d < bd) { bd = d; best = u; }
  }
  return best;
}
function playerRightClick(fresh) {
  const p = player;
  if (!p || !p.alive) return;
  if (p.dashT > 0) return;
  if (fresh && p.kind === 'azir' && trySigilClick()) return;
  const t = pickEnemy(mouseX, mouseZ);
  if (t) {
    selected = t;
    if (p.order !== 2 || p.target !== t) { p.order = 2; p.target = t; }
    if (fresh) ringFx(t.x, t.z, 0.4, 1.4, 0xff4a4a, 0.35);
  } else {
    selected = null;
    p.order = 1;
    p.mx = clampX(mouseX);
    p.mz = clampZ(mouseZ);
    p.target = null;
    p.windT = 0;
    if (fresh) ringFx(p.mx, p.mz, 0.2, 1.0, 0x6cf08a, 0.35);
  }
}
function tryLearn(slot) {
  const p = player;
  if (!p || over) return;
  if (learnSkill(p, slot)) { sfx(31); refreshStats(); if (tipSlot >= 0) showTip(); }
  else showMsg(p.skillPts > 0 ? '지금은 배울 수 없는 스킬입니다' : '스킬 포인트가 없습니다');
}
function pressSkill(slot) {
  if (augPause) return;
  const p = player;
  aimKey = slot;
  if (!p || !p.alive) return;
  updateMouseWorld();
  if (!cast(p, slot, mouseX, mouseZ) && castFail) { showMsg(castFail); sfx(28); if (castFail === '기력이 부족합니다' && mpGauge && mpGauge.classList) { mpGauge.classList.add('lack'); setTimeout(function () { mpGauge.classList.remove('lack'); }, 350); } }
}
sndEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
sndEl.addEventListener('click', function () { toggleMute(); });
const gearEl = $('gear');
const setpEl = $('setp');
let settingsOpen = false;
function setSettings(v) {
  settingsOpen = v;
  setpEl.style.display = v ? 'block' : 'none';
}
gearEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
setpEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
gearEl.addEventListener('click', function () { setSettings(!settingsOpen); });
$('reBtn').addEventListener('click', function () { window.location.reload(); });
$('muteBtn').addEventListener('click', function () { toggleMute(); });
$('closeBtn').addEventListener('click', function () { setSettings(false); });
const sfxRange = $('sfxVol');
const musRange = $('musVol');
sfxRange.value = Math.round(sfxVol * 100);
musRange.value = Math.round(musVol * 100);
sfxRange.addEventListener('change', saveSet);
musRange.addEventListener('change', saveSet);
sfxRange.addEventListener('input', function () { sfxVol = sfxRange.value / 100; if (sfxG) sfxG.gain.value = 0.7 * sfxVol; });
musRange.addEventListener('input', function () { musVol = musRange.value / 100; if (musG) musG.gain.value = 0.16 * musVol; });
function lockLandscape() {
  const so = window.screen && window.screen.orientation;
  if (so && so.lock) so.lock('landscape').catch(function () { showMsg('화면 회전 잠금을 해제하고 가로로 돌려주세요'); });
  else showMsg('기기를 가로로 돌려주세요');
}
$('rotBtn').addEventListener('click', function () {
  const d = document.documentElement;
  const rq = d.requestFullscreen || d.webkitRequestFullscreen;
  const r = rq ? rq.call(d) : null;
  if (r && r.then) r.then(lockLandscape, lockLandscape);
  else lockLandscape();
  setSettings(false);
});
window.addEventListener('mousedown', initAudio);
window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
window.addEventListener('mousemove', function (e) {
  mouseNX = e.clientX / W * 2 - 1;
  mouseNY = -(e.clientY / H * 2 - 1);
});
window.addEventListener('mousedown', function (e) {
  if (!started || over || !player) return;
  mouseNX = e.clientX / W * 2 - 1;
  mouseNY = -(e.clientY / H * 2 - 1);
  updateMouseWorld();
  if (e.button === 2) {
    rightHeld = true;
    rightTimer = 0;
    playerRightClick(true);
  } else if (e.button === 0 && !armed) {
    selected = pickEnemy(mouseX, mouseZ, true);
  } else if (e.button === 0 && armed) {
    armed = false;
    document.body.style.cursor = 'default';
    const p = player;
    const tt = pickEnemy(mouseX, mouseZ);
    if (tt && p.alive && p.dashT <= 0) {
      attackOrder(tt);
      selected = tt;
      ringFx(tt.x, tt.z, 0.4, 1.4, 0xff4a4a, 0.35);
    } else if (p.alive && p.dashT <= 0) {
      attackOrder(null);
      ringFx(clampX(mouseX), clampZ(mouseZ), 0.2, 1.0, 0xff4a4a, 0.35);
    }
  }
});
window.addEventListener('mouseup', function (e) {
  if (e.button === 2) rightHeld = false;
});
window.addEventListener('blur', function () { rightHeld = false; aimKey = -1; panK[0] = 0; panK[1] = 0; panK[2] = 0; panK[3] = 0; });
window.addEventListener('mouseout', function (e) { if (!e.relatedTarget) { mouseNX = 0; mouseNY = 0; } });
window.addEventListener('wheel', function (e) {
  zoom += e.deltaY > 0 ? 0.06 : -0.06;
  zoom = Math.max(0.55, Math.min(1.6, zoom));
}, { passive: true });
window.addEventListener('keydown', function (e) {
  if (!started || over || !player) return;
  let handled = true;
  switch (e.code) {
    case 'KeyQ': if (!e.repeat) { if (e.shiftKey) tryLearn(0); else pressSkill(0); } break;
    case 'KeyW': if (!e.repeat) { if (e.shiftKey) tryLearn(1); else pressSkill(1); } break;
    case 'KeyE': if (!e.repeat) { if (e.shiftKey) tryLearn(2); else pressSkill(2); } break;
    case 'KeyR': if (!e.repeat) { if (e.shiftKey) tryLearn(3); else pressSkill(3); } break;
    case 'KeyD': if (!e.repeat) { ringSp(0); updateMouseWorld(); pressSummoner(0); } break;
    case 'KeyG': if (!e.repeat) { updateMouseWorld(); pressSummoner(2); } break;
    case 'KeyF': if (!e.repeat) { ringSp(1); updateMouseWorld(); pressSummoner(1); } break;
    case 'KeyA': armed = true; document.body.style.cursor = 'crosshair'; break;
    case 'KeyS': holdOrder(); break;
    case 'KeyM': if (!e.repeat) toggleMute(); break;
    case 'KeyP': if (!e.repeat) setShop(!shopOpen); break;
    case 'KeyB': if (!e.repeat) pressRecall(); break;
    case 'KeyC': if (!e.repeat) toggleStats(); break;
    case 'ArrowLeft': panK[0] = 1; break;
    case 'ArrowRight': panK[1] = 1; break;
    case 'ArrowUp': panK[2] = 1; break;
    case 'ArrowDown': panK[3] = 1; break;
    case 'KeyY': if (!e.repeat) { camLocked = !camLocked; showMsg(camLocked ? '카메라 고정' : '카메라 해제'); } break;
    case 'Space': camSnap = true; break;
    case 'Escape': armed = false; document.body.style.cursor = 'default'; if (shopOpen) setShop(false); break;
    default: handled = false;
  }
  if (handled) e.preventDefault();
});
function pressSummoner(i) {
  if (!useSummoner(player, i, mouseX, mouseZ) && player.alive) showMsg(spFail || '재사용 대기 중');
}
function pressRecall() { startRecall(player); }
function holdOrder() {
  if (!player.alive) return;
  player.order = 0;
  player.target = null;
  player.windT = 0;
}
function attackOrder(t) {
  const p = player;
  p.order = t ? 2 : 3;
  p.target = t;
  if (t) return;
  p.windT = 0;
  p.mx = clampX(mouseX);
  p.mz = clampZ(mouseZ);
}
function moveOrder(x, z) {
  player.order = 1;
  player.target = null;
  player.windT = 0;
  player.mx = x;
  player.mz = z;
}
function aimAtNearest(p) {
  const e = findEnemy(p, 12);
  if (e) { mouseX = e.x; mouseZ = e.z; }
  else { mouseX = p.x + Math.sin(p.yaw) * 5; mouseZ = p.z + Math.cos(p.yaw) * 5; }
}
function touchSkill(i) {
  const p = player;
  if (!p || !p.alive) return;
  aimOverride = true;
  aimAtNearest(p);
  if (i < 4) {
    pressSkill(i);
    aimKey = -1;
  } else {
    if (i === 5 && p.order === 1) { mouseX = p.mx; mouseZ = p.mz; }
    pressSummoner(i - 4);
  }
  aimOverride = false;
}
let touchId = -1;
let pinchD = 0;
function pinchDist(e) {
  const dx = e.touches[0].clientX - e.touches[1].clientX;
  const dy = e.touches[0].clientY - e.touches[1].clientY;
  return Math.sqrt(dx * dx + dy * dy);
}
function touchPoint(t) {
  mouseNX = t.clientX / W * 2 - 1;
  mouseNY = -(t.clientY / H * 2 - 1);
  updateMouseWorld();
}
window.addEventListener('touchstart', function (e) {
  if (!isTouch) { isTouch = true; document.body.classList.add('tch'); }
  initAudio();
  if (!started || over || !player) return;
  const tg = e.target;
  const ab = tg.closest('.ab');
  if (ab) {
    e.preventDefault();
    const idx = +ab.getAttribute('data-i');
    if (tg.closest('.up')) { tryLearn(idx); return; }
    lpClear();
    lpIdx = idx;
    lpId = e.changedTouches[0].identifier;
    lpFired = false;
    lpTimer = setTimeout(lpFire, 380);
    return;
  }
  if (tg.closest('#bar,#shop,#setp,#gear,#snd,#minimap,#items')) return;
  e.preventDefault();
  if (e.touches.length >= 2 && touchId >= 0) {
    pinchD = pinchDist(e);
    touchId = -1;
    rightHeld = false;
    return;
  }
  const t = e.changedTouches[0];
  touchId = t.identifier;
  touchPoint(t);
  if (!player.alive) { camFreeT = 2; selected = pickEnemy(mouseX, mouseZ, true); return; }
  rightHeld = true;
  rightTimer = 0;
  playerRightClick(true);
}, { passive: false });
window.addEventListener('touchmove', function (e) {
  if (pinchD > 0 && e.touches.length >= 2) {
    e.preventDefault();
    const nd = pinchDist(e);
    if (nd > 1) zoom = Math.max(0.55, Math.min(1.6, zoom * pinchD / nd));
    pinchD = nd;
    return;
  }
  if (touchId < 0) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === touchId) {
      e.preventDefault();
      const ox = mouseX;
      const oz = mouseZ;
      touchPoint(e.changedTouches[i]);
      if (!player.alive) {
        camX = clampX(camX + ox - mouseX);
        camZ = clampZ(camZ + oz - mouseZ);
        camFreeT = 2;
      }
    }
  }
}, { passive: false });
function touchEnd(e) {
  initAudio();
  if (e.touches.length < 2) pinchD = 0;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const ct = e.changedTouches[i];
    if (ct.identifier === touchId) { touchId = -1; rightHeld = false; }
    if (ct.identifier === lpId) lpRelease(e.type === 'touchend');
  }
}
window.addEventListener('touchend', touchEnd);
window.addEventListener('touchcancel', touchEnd);
window.addEventListener('keyup', function (e) {
  switch (e.code) {
    case 'KeyQ': if (aimKey === 0) aimKey = -1; break;
    case 'KeyW': if (aimKey === 1) aimKey = -1; break;
    case 'KeyE': if (aimKey === 2) aimKey = -1; break;
    case 'KeyR': if (aimKey === 3) aimKey = -1; break;
    case 'Space': camSnap = false; break;
    case 'ArrowLeft': panK[0] = 0; break;
    case 'ArrowRight': panK[1] = 0; break;
    case 'ArrowUp': panK[2] = 0; break;
    case 'ArrowDown': panK[3] = 0; break;
    default: break;
  }
});
const MM_W = 260;
const MM_H = 82;
miniCv.addEventListener('mousedown', function (e) {
  e.stopPropagation();
  if (started && !over && player && e.button === 0) {
    const b = miniCv.getBoundingClientRect();
    const fx = (e.clientX - b.left) / b.width * MAP_W - MAP_W / 2;
    const fz = (e.clientY - b.top) / b.height * 26 - 13;
    camX = clampX(mmFlip ? -fx : fx);
    camZ = clampZ(mmFlip ? -fz : fz);
    camFreeT = 3;
    return;
  }
  if (!started || over || e.button !== 2 || !player || !player.alive || player.dashT > 0) return;
  const r = miniCv.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const pz = (e.clientY - r.top) / r.height;
  moveOrder(clampX(mmFlip ? MAP_W / 2 - px * MAP_W : px * MAP_W - MAP_W / 2), clampZ(mmFlip ? 13 - pz * 26 : pz * 26 - 13));
});
const hoverRing = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.9, depthWrite: false }));
hoverRing.visible = false;
hoverRing.renderOrder = 4;
scene.add(hoverRing);
const rangeRing = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
rangeRing.visible = false;
rangeRing.renderOrder = 4;
scene.add(rangeRing);
const ctrlRing = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false }));
ctrlRing.visible = false;
ctrlRing.renderOrder = 2;
ctrlRing.scale.set(SOL_CTRL, 1, SOL_CTRL);
scene.add(ctrlRing);
const aimLine = new THREE.Mesh(rectUnit, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
aimLine.visible = false;
aimLine.renderOrder = 4;
scene.add(aimLine);
const twRings = [];
for (let i = 0; i < 8; i++) {
  const m = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.55, depthWrite: false }));
  m.visible = false;
  m.renderOrder = 3;
  scene.add(m);
  twRings.push(m);
}
const warnRing = new THREE.Mesh(ringUnit, new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }));
const warnFill = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
warnFill.rotation.x = -Math.PI / 2;
warnRing.renderOrder = 5;
warnFill.renderOrder = 4;
warnRing.visible = false;
warnFill.visible = false;
scene.add(warnRing);
scene.add(warnFill);
let twTargeted = false;
const tWarnEl = $('tWarn');
function updateTowerRings(p) {
  let n = 0;
  let hit = false;
  if (p && p.alive && !over) {
    for (let i = 0; i < structList.length && n < twRings.length; i++) {
      const t = structList[i];
      if (t.kind !== 'tower' || !t.alive || t.team === p.team) continue;
      const dx = p.x - t.x;
      const dz = p.z - t.z;
      const rr = t.range + t.radius + 5;
      if (dx * dx + dz * dz > rr * rr) continue;
      const m = twRings[n++];
      const r = t.range + p.radius;
      const me = t.target === p;
      if (me) hit = true;
      m.position.set(t.x, 0.08, t.z);
      m.scale.set(r, 1, r);
      m.material.opacity = me ? 0.95 : 0.5;
      m.visible = true;
    }
  }
  if (hit !== twTargeted) { twTargeted = hit; tWarnEl.classList.toggle('on', hit); }
  if (hit) {
    const pr = 1.5 + Math.sin(gameTime * 12) * 0.18;
    warnRing.position.set(p.x, 0.1, p.z);
    warnRing.scale.set(pr, 1, pr);
    warnFill.position.set(p.x, 0.09, p.z);
    warnFill.scale.set(pr, pr, 1);
  }
  warnRing.visible = hit;
  warnFill.visible = hit;
  for (let i = n; i < twRings.length; i++) twRings[i].visible = false;
}
function updateIndicators() {
  const p = player;
  updateTowerRings(p);
  if (!p || !p.alive || over) {
    hoverRing.visible = false;
    rangeRing.visible = false;
    aimLine.visible = false;
    ctrlRing.visible = false;
    return;
  }
  hoverUnit = armed ? null : pickEnemy(mouseX, mouseZ);
  if (p.kind === 'azir' && soldierCount(p) > 0) {
    ctrlRing.position.set(p.x, 0.06, p.z);
    ctrlRing.visible = true;
  } else {
    ctrlRing.visible = false;
  }
  if (hoverUnit) {
    const s = hoverUnit.radius + 0.35;
    hoverRing.position.set(hoverUnit.x, 0.08, hoverUnit.z);
    hoverRing.scale.set(s, 1, s);
    hoverRing.visible = true;
  } else {
    hoverRing.visible = false;
  }
  if (aimKey >= 0) {
    const r = p.def.skills[aimKey].r;
    rangeRing.position.set(p.x, 0.07, p.z);
    rangeRing.scale.set(r, 1, r);
    rangeRing.visible = !(p.kind === 'yasuo' && (aimKey === 0 || aimKey === 1));
    const dx = mouseX - p.x;
    const dz = mouseZ - p.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    const len = Math.min(r, d);
    if (len > 0.1) {
      aimLine.position.set(p.x + dx / d * len * 0.5, 0.08, p.z + dz / d * len * 0.5);
      aimLine.rotation.y = Math.atan2(dx, dz);
      aimLine.scale.set(0.35, 1, len);
      aimLine.visible = true;
    } else {
      aimLine.visible = false;
    }
  } else if (gameTime < sumRingUntil && p.alive) {
    rangeRing.position.set(p.x, 0.07, p.z);
    rangeRing.scale.set(6, 1, 6);
    rangeRing.visible = true;
    aimLine.visible = false;
  } else {
    rangeRing.visible = false;
    aimLine.visible = false;
  }
}
const recallFx = new THREE.Group();
const recBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
recBeam.position.y = 2;
recallFx.add(recBeam);
const recRingGeo = new THREE.TorusGeometry(1.1, 0.05, 6, 28);
const recRingMat = new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
const recRings = [];
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(recRingGeo, recRingMat);
  r.rotation.x = Math.PI / 2;
  recallFx.add(r);
  recRings.push(r);
}
recallFx.visible = false;
scene.add(recallFx);
function updateRecallFx() {
  const on = player !== null && player.alive && player.recallT > 0;
  recallFx.visible = on;
  if (!on) return;
  recallFx.position.set(player.x, 0, player.z);
  recBeam.rotation.y += 0.05;
  for (let i = 0; i < 3; i++) {
    const f = (gameTime * 0.9 + i / 3) % 1;
    recRings[i].position.y = f * 3.6 + 0.1;
    const sc = 1.05 - f * 0.25;
    recRings[i].scale.set(sc, sc, sc);
  }
}
function saveSet() {
  save.set.diff = selDiff;
  save.set.red = sideRed;
  save.set.urf = urf;
  save.set.aug = augMode;
  save.set.sp[0] = selSp[0];
  save.set.sp[1] = selSp[1];
  save.set.sfx = sfxVol;
  save.set.mus = musVol;
  writeSave();
}
