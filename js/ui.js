'use strict';
function syncMeshes(dt) {
  updateRecallFx();
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    const m = u.mesh;
    if (!m.visible) continue;
    m.position.set(u.x, u.y, u.z);
    if (!u.isStruct) m.rotation.y = u.yaw;
    const ud = m.userData;
    if (!u.isStruct) animateUnit(u, ud, dt);
    if (ud.stk) {
      const sOn = u.alive && u.qStacks >= 1;
      ud.stk.visible = sOn;
      if (sOn) {
        const full = u.qStacks >= 2;
        const bs = ud.stkBlades;
        const rate = full ? 12 : 5;
        for (let k = 0; k < bs.length; k++) {
          bs[k].rotation.y += dt * rate * (k % 2 ? 1 : 0.8);
          bs[k].position.y = 0.55 + k * 0.5 + Math.sin(gameTime * 6 + k * 2) * 0.08;
          bs[k].visible = full || k === 0 || u.qStacks >= 1 && k < 2;
        }
        const rs = full ? 1.15 + Math.sin(gameTime * 14) * 0.06 : 0.85;
        ud.stkRing.scale.set(rs, rs, rs);
        ud.stkRing.rotation.z += dt * (full ? 4 : 1.5);
        ud.stkRing2.visible = full;
        if (full) {
          ud.stkRing2.rotation.z -= dt * 7;
          const r2 = 0.8 + Math.sin(gameTime * 10) * 0.07;
          ud.stkRing2.scale.set(r2, r2, r2);
        }
        const ds = (full ? 1.25 : 0.9) + Math.sin(gameTime * 8) * 0.06;
        ud.stkDisc.scale.set(ds, ds, 1);
        ud.stkDisc.visible = true;
      }
    }
    if (ud.aura1) {
      const on = u.alive && u.qStacks >= 2;
      ud.aura1.visible = on;
      ud.aura2.visible = on;
      if (on) {
        const sc = 1 + Math.sin(gameTime * 9) * 0.08;
        ud.aura1.rotation.y += dt * 8;
        ud.aura2.rotation.y -= dt * 11;
        ud.aura1.scale.set(sc, 1, sc);
        ud.aura2.scale.set(sc * 1.05, 1, sc * 1.05);
      }
    }
    if (ud.buff) ud.buff.visible = u.buffT > 0;
    if (ud.spin) {
      for (let k = 0; k < ud.spin.length; k++) {
        const sp = ud.spin[k];
        if (sp.ax === 'z') sp.o.rotation.z += dt * sp.r; else sp.o.rotation.y += dt * sp.r;
      }
    }
    if (ud.orb) {
      ud.orb.rotation.y += dt * 1.2;
      ud.orb.position.y = ud.orbY + Math.sin(gameTime * 2 + u.id) * 0.15;
    }
  }
}
function updateCamera(dt) {
  const f = player;
  let px = panK[1] - panK[0];
  let pz = panK[2] - panK[3];
  if (!isTouch && (!camLocked || (f && !f.alive))) {
    if (mouseNX > 0.97) px = 1; else if (mouseNX < -0.97) px = -1;
    if (mouseNY > 0.97) pz = 1; else if (mouseNY < -0.97) pz = -1;
  }
  if (px !== 0 || pz !== 0) {
    camFreeT = panK[0] + panK[1] + panK[2] + panK[3] > 0 ? 4 : 1.5;
    camX = clampX(camX + (PAN_RX * px + PICK_X * pz) * 30 * dt);
    camZ = clampZ(camZ + (PAN_RZ * px + PICK_Z * pz) * 30 * dt);
  }
  if (camFreeT > 0) camFreeT -= dt;
  if (f && (camSnap || (f.alive && camLocked && camFreeT <= 0))) {
    const k = Math.min(1, dt * 12);
    camX += (f.x - camX) * k;
    camZ += (f.z * 0.4 - camZ) * k;
  }
  const zz = zoom * zoomAuto;
  let shx = 0;
  let shz = 0;
  if (shakeT > 0) {
    shakeT -= dt;
    const sk = shakeA * Math.max(0, shakeT) / 0.4;
    shx = (Math.random() - 0.5) * sk;
    shz = (Math.random() - 0.5) * sk;
  }
  camera.position.set(camX + CAM_SX * CAM_D * zz + shx, CAM_H * zz, camZ + CAM_SZ * CAM_D * zz + shz);
  camera.lookAt(camX + shx, 0, camZ + shz);
  sun.position.set(camX - 14, 40, camZ + 20);
  sun.target.position.set(camX, 0, camZ);
  snow.position.set(camX, 0, camZ);
}
function updateSnow(dt) {
  updateWorldAnim(dt);
  for (let i = 0; i < SNOW_N; i++) {
    const j = i * 3;
    snowPos[j + 1] -= (1.2 + (i % 5) * 0.3) * dt;
    snowPos[j] += 0.4 * dt;
    if (snowPos[j + 1] < 0) snowPos[j + 1] += 30;
    if (snowPos[j] > 40) snowPos[j] -= 80;
  }
  snowGeo.attributes.position.needsUpdate = true;
}
const el = {
  sb: $('sb'), sr: $('sr'), clock: $('clock'), kda: $('kda'), dead: $('dead'),
  hpf: $('hpf'), hpt: $('hpt'), mpg: $('mpg'), mpf: $('mpf'), mpt: $('mpt'), xpf: $('xpf'), lvl: $('lvl'), pIcon: $('pIcon'),
  stAd: $('stAd'), stAp: $('stAp'), stAr: $('stAr'), stMr: $('stMr'), stSp: $('stSp'), stAs: $('stAs'), stCr: $('stCr'), stGold: $('stGold')
};
const abNodes = document.querySelectorAll('.ab');
const abEl = [];
const abIc = [];
const abCd = [];
const abTxt = [];
const abCnt = [];
for (let i = 0; i < abNodes.length; i++) {
  const n = abNodes[i];
  abEl.push(n);
  abIc.push(n.querySelector('.ic'));
  abCd.push(n.querySelector('.cd'));
  abTxt.push(n.querySelector('.cdt'));
  abCnt.push(n.querySelector('.cnt'));
}
abIc[4].innerHTML = icn('💚');
abIc[5].innerHTML = icn('✨');
if (abIc[6]) abIc[6].innerHTML = icn('❄️');
const wgBox = abNodes[1].querySelector('.wg');
const wgFill = abNodes[1].querySelector('.wg i');
const skpEl = $('skp');
const rkEl = [];
const upEl = [];
const RK_STR = [];
for (let i = 0; i < 4; i++) {
  const m = SK_MAX[i];
  const arr = [];
  for (let r = 0; r <= m; r++) arr.push('◆'.repeat(r) + '◇'.repeat(m - r));
  RK_STR.push(arr);
  const rn = document.createElement('div');
  rn.className = 'rk';
  abEl[i].appendChild(rn);
  rkEl.push(rn);
  const up = document.createElement('div');
  up.className = 'up';
  up.textContent = '↑';
  up.addEventListener('mousedown', function (e) { e.stopPropagation(); tryLearn(i); });
  up.setAttribute('data-s', i);
  abEl[i].addEventListener('mouseenter', function () { tipSlot = i; showTip(); });
  abEl[i].addEventListener('mouseleave', function () { tipSlot = -1; showTip(); });
  abEl[i].appendChild(up);
  upEl.push(up);
}
for (let i = 4; i < abEl.length; i++) {
  abEl[i].addEventListener('mouseenter', function () { tipSlot = i; showTip(); });
  abEl[i].addEventListener('mouseleave', function () { tipSlot = -1; showTip(); });
}
const qtEl = document.createElement('div');
qtEl.className = 'qt';
const qtFill = document.createElement('i');
qtEl.appendChild(qtFill);
abEl[0].appendChild(qtEl);
const edEl = $('eDeath');
function buildEd(u) {
  const el = document.createElement('div');
  el.className = u.team === player.team ? 'edi al' : 'edi';
  const ic = document.createElement('span');
  ic.textContent = u.def.icon;
  const ek = document.createElement('span');
  ek.className = 'ek';
  ek.textContent = '💀';
  const cd = document.createElement('div');
  cd.className = 'ec';
  const t = document.createElement('div');
  t.className = 'et';
  el.appendChild(ic);
  el.appendChild(ek);
  el.appendChild(cd);
  el.appendChild(t);
  edEl.appendChild(el);
  edList.push({ u: u, el: el, cd: cd, t: t, sec: -1 });
}
const last = {  info: 0, qt: -1, it: [-2, -2, -2, -2, -2, -2], flow: false, up: [false, false, false, false], rk: [-1, -1, -1, -1], sp: -1, gold: -1, wg: -1, hp: -1, hpMax: -1, mp: -1, mpMax: -1, xp: -1, lvl: -1, kda: '', axr: -2, sec: -1, sb: -1, sr: -1, deadSec: -1, pct: [-1, -1, -1, -1, -1, -1, -1], txt: ['', '', '', '', '', '', ''], low: [-1, -1, -1, -1, -1, -1, -1], cnt: [-1, -1, -1, -1, -1, -1, -1] };
last.pct.push(-1);
last.txt.push('');
last.low.push(-1);
last.cnt.push(-1);
last.pas = -1;
const shopEl = $('shop');
const shopListEl = $('shopList');
const shopGoldEl = $('shopGold');
const shopBtn = $('shopBtn');
const shopNodes = [];
const shopCostEls = [];
const itEl = [];
let shopOpen = false;
function effCost(k) {
  const it = ITEMS[k];
  if (!it.from) return it.cost;
  let disc = 0;
  const used = [];
  for (let c = 0; c < it.from.length; c++) {
    for (let i = 0; i < 6; i++) {
      if (player.items[i] === it.from[c] && used.indexOf(i) < 0) { used.push(i); disc += ITEMS[it.from[c]].cost; break; }
    }
  }
  return it.cost - disc;
}
let shopFilter = 0;
const shopInvEl = $('shopInv');
const shopInvCells = [];
for (let i = 0; i < 6; i++) {
  const c = document.createElement('div');
  c.className = 'sv';
  c.addEventListener('mousedown', function (e) { e.stopPropagation(); trySell(i); });
  shopInvEl.appendChild(c);
  shopInvCells.push(c);
}
const shopTabEls = document.querySelectorAll('.stab');
for (let i = 0; i < shopTabEls.length; i++) {
  shopTabEls[i].addEventListener('mousedown', function (e) {
    e.stopPropagation();
    shopFilter = +shopTabEls[i].getAttribute('data-f');
    for (let j = 0; j < shopTabEls.length; j++) shopTabEls[j].classList.toggle('on', j === i);
    refreshShop();
    fitShop();
  });
}
function refreshShop() {
  shopGoldEl.textContent = (player.gold | 0) + ' G';
  for (let i = 0; i < 6; i++) {
    const k = player.items[i];
    shopInvCells[i].innerHTML = k >= 0 ? icn(ITEMS[k].ic) : '';
    shopInvCells[i].classList.toggle('full', k >= 0);
  }
  for (let k = 0; k < ITEMS.length; k++) {
    const ec = effCost(k);
    const can = player.gold >= ec;
    shopNodes[k].classList.toggle('no', !can);
    shopNodes[k].classList.toggle('ok', can);
    shopNodes[k].style.display = (shopFilter === 0 || (shopFilter === 1 && !ITEMS[k].from) || (shopFilter === 2 && ITEMS[k].from) || (shopFilter === 3 && can)) ? '' : 'none';
    if (ITEMS[k].from) shopCostEls[k].textContent = ec === ITEMS[k].cost ? ec + ' G' : ec + ' G (부품 보유 -' + (ITEMS[k].cost - ec) + ')';
  }
}
function fitShop() {
  const scr = true;
  shopEl.classList.toggle('scr', scr);
  shopEl.style.display = shopOpen ? (scr ? 'flex' : 'block') : 'none';
  shopEl.style.transform = 'translate(-50%,-50%)';
  if (scr) return;
  const h = shopEl.offsetHeight;
  const sc = Math.min(1, (H - 12) / h);
  if (sc < 1) shopEl.style.transform = 'translate(-50%,-50%) scale(' + sc + ')';
}
function setShop(v) {
  shopOpen = v;
  shopEl.style.display = v ? 'block' : 'none';
  if (v) { refreshShop(); fitShop(); }
}
function tryBuy(k) {
  const p = player;
  if (!canShop(p)) { showMsg('기지에서만 구매할 수 있습니다'); return; }
  curBatch = ++buyBatch;
  curRecPos = -1;
  const r = buyItem(p, k);
  if (r === 1) showMsg('코인이 부족합니다');
  else if (r === 2) showMsg('이미 보유한 용품입니다');
  else if (r === 3) showMsg('인벤토리가 가득 찼습니다');
  else if (r === 4) showMsg('실내용 운동화가 필요합니다');
  else { sfx(8); refreshStats(); refreshShop(); }
}
let itemTipIdx = -1;
function hideItemTip() {
  itemTipIdx = -1;
  if (tipSlot < 0) tipEl.style.display = 'none';
}
function showItemTip(i, hover) {
  const k = player.items[i];
  if (k < 0 || (itemTipIdx === i && !hover)) { hideItemTip(); return; }
  itemTipIdx = i;
  const it = ITEMS[k];
  tipEl.innerHTML = '<div class="tn">' + it.n + '</div><div>' + it.d + '</div><div>가격: <span class="tv">' + it.cost + ' G</span> · 판매가: <span class="tv">' + ((it.cost * 0.7) | 0) + ' G</span></div><div class="tl">우클릭: 판매 (기지에서만)</div>';
  tipEl.style.display = 'block';
  const rc = itEl[i].getBoundingClientRect();
  let lx = rc.left + rc.width / 2 - 135;
  if (lx < 4) lx = 4;
  if (lx > W - 278) lx = W - 278;
  tipEl.style.left = lx + 'px';
  tipEl.style.top = Math.max(4, rc.top - tipEl.offsetHeight - 8) + 'px';
}
function tryRecBuy() {
  const p = player;
  if (!canShop(p)) { showMsg('기지에서만 구매할 수 있습니다'); return; }
  const n = recBuy(p);
  if (n > 0) { sfx(8); showMsg('추천 용품 ' + n + '개 구매'); refreshStats(); refreshShop(); }
  else if (n === -2) showMsg('코인이 부족합니다');
  else if (n === -4) showMsg('인벤토리가 가득 찼습니다');
  else showMsg('구매할 추천 용품이 없습니다');
}
function tryUndo() {
  const p = player;
  if (!canShop(p)) { showMsg('기지에서만 가능합니다'); return; }
  if (undoBuy(p)) { sfx(8); refreshStats(); refreshShop(); }
  else showMsg('되돌릴 구매가 없습니다');
}
function trySell(i) {
  const p = player;
  if (!canShop(p)) { showMsg('기지에서만 판매할 수 있습니다'); return; }
  if (sellItem(p, i)) { sfx(8); refreshStats(); refreshShop(); }
}
$('undoBtn').addEventListener('click', function () { tryUndo(); });
$('recBuyBtn').addEventListener('click', function () { tryRecBuy(); });
let shopLpTimer = 0;
let shopLpFired = false;
let shopLpX = 0;
let shopLpY = 0;
let shopLpNode = null;
let shopLpK = -1;
function shopLpClear() {
  if (shopLpTimer) { clearTimeout(shopLpTimer); shopLpTimer = 0; }
}
function shopLpFire() {
  shopLpTimer = 0;
  shopLpFired = true;
  const it = ITEMS[shopLpK];
  tipEl.innerHTML = '<div class="tn">' + it.n + '</div><div>' + it.d + '</div>' + (it.from ? '<div>조합: <span class="tv">' + ITEMS[it.from[0]].n + ' + ' + ITEMS[it.from[1]].n + '</span></div>' : '') + '<div>가격: <span class="tv">' + it.cost + ' G</span></div>';
  tipEl.style.display = 'block';
  const rc = shopLpNode.getBoundingClientRect();
  let lx = rc.left + rc.width / 2 - 135;
  if (lx < 4) lx = 4;
  if (lx > W - 278) lx = W - 278;
  let ty = rc.top - tipEl.offsetHeight - 8;
  if (ty < 4) ty = Math.min(rc.bottom + 8, H - tipEl.offsetHeight - 4);
  tipEl.style.left = lx + 'px';
  tipEl.style.top = ty + 'px';
}
for (let k = 0; k < ITEMS.length; k++) {
  const it = ITEMS[k];
  const n = document.createElement('div');
  n.className = it.from ? 'si up' : 'si';
  n.innerHTML = '<span class="sic">' + icn(it.ic) + '</span><span class="sn">' + it.n + '</span><span class="sd">' + it.d + '</span>' + (it.from ? '<span class="sr">' + ITEMS[it.from[0]].n + ' + ' + ITEMS[it.from[1]].n + '</span>' : '') + '<span class="sc2">' + it.cost + ' G</span>';
  n.addEventListener('mousedown', function (e) { e.stopPropagation(); if (e.button === 0) tryBuy(k); });
  n.addEventListener('touchstart', function (e) {
    shopLpClear();
    shopLpFired = false;
    shopLpX = e.touches[0].clientX;
    shopLpY = e.touches[0].clientY;
    shopLpNode = n;
    shopLpK = k;
    shopLpTimer = setTimeout(shopLpFire, 380);
  }, { passive: true });
  n.addEventListener('touchmove', function (e) {
    if (!shopLpTimer) return;
    const t = e.touches[0];
    if (Math.abs(t.clientX - shopLpX) > 8 || Math.abs(t.clientY - shopLpY) > 8) shopLpClear();
  }, { passive: true });
  n.addEventListener('touchend', function (e) {
    shopLpClear();
    if (shopLpFired) { shopLpFired = false; e.preventDefault(); hideItemTip(); }
  }, { passive: false });
  n.addEventListener('touchcancel', function () {
    shopLpClear();
    if (shopLpFired) { shopLpFired = false; hideItemTip(); }
  });
  shopListEl.appendChild(n);
  shopNodes.push(n);
  shopCostEls.push(n.querySelector('.sc2'));
}
for (let i = 0; i < 6; i++) {
  const n = $('it' + i);
  n.addEventListener('mousedown', function (e) {
    e.stopPropagation();
    if (e.button === 2 || (isTouch && shopOpen)) { trySell(i); return; }
    if (e.button === 0) showItemTip(i);
  });
  n.addEventListener('mouseenter', function () { if (!isTouch && player) showItemTip(i, true); });
  n.addEventListener('mouseleave', function () { if (!isTouch) hideItemTip(); });
  itEl.push(n);
}
shopEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
$('shopClose').addEventListener('mousedown', function (e) { e.stopPropagation(); setShop(false); });
$('shopX').addEventListener('mousedown', function (e) { e.stopPropagation(); setShop(false); });
shopBtn.addEventListener('mousedown', function (e) { e.stopPropagation(); if (started && !over) setShop(!shopOpen); });
$('recBtn').addEventListener('mousedown', function (e) { e.stopPropagation(); if (started && !over) pressRecall(); });
const statsEl = $('stats');
function toggleStats() {
  statsEl.classList.toggle('on');
  if (player) refreshStats();
}
$('statBtn').addEventListener('mousedown', function (e) { e.stopPropagation(); if (started) toggleStats(); });
$('portrait').addEventListener('mousedown', function (e) { e.stopPropagation(); if (started) toggleStats(); });
function refreshStats() {
  const p = player;
  el.stAd.textContent = Math.round(p.ad);
  el.stAp.textContent = Math.round(p.ap);
  el.stAr.textContent = Math.round(p.armor);
  el.stMr.textContent = Math.round(p.mr);
  el.stSp.textContent = Math.round(p.speed * 100);
  el.stAs.textContent = (1 / p.period).toFixed(2);
  el.stCr.textContent = Math.round(p.crit * 100) + '%';
}
function initHud() {
  const p = player;
  el.pIcon.textContent = p.def.icon;
  for (let i = 0; i < 4; i++) {
    abIc[i].innerHTML = icn(p.def.skills[i].ic);
    abEl[i].title = p.def.skills[i].n;
  }
  wgBox.style.display = p.kind === 'azir' ? 'block' : 'none';
  abIc[4].innerHTML = icn(SPELLS[p.sp[0]].ic);
  abIc[5].innerHTML = icn(SPELLS[p.sp[1]].ic);
  abEl[4].title = SPELLS[p.sp[0]].n + ' - ' + SPELLS[p.sp[0]].d;
  abEl[5].title = SPELLS[p.sp[1]].n + ' - ' + SPELLS[p.sp[1]].d;
  abEl[6].title = '표식';
  abIc[7].innerHTML = icn(EXT[p.kind] ? EXT[p.kind].passive : p.kind === 'azir' ? 'P_AZ' : (p.kind === 'aatrox' ? 'P_AX' : 'P_YA'));
  refreshStats();
}
function setCd(i, cd, total, low, cnt) {
  const pct = cd > 0 ? Math.min(100, Math.round(cd / total * 100)) : 0;
  if (pct !== last.pct[i]) { last.pct[i] = pct; abCd[i].style.height = pct + '%'; }
  const txt = cd > 1 ? String(Math.ceil(cd)) : (cd > 0 ? cd.toFixed(1) : '');
  if (txt !== last.txt[i]) { last.txt[i] = txt; abTxt[i].textContent = txt; }
  const lw = low ? 1 : 0;
  if (lw !== last.low[i]) { last.low[i] = lw; abEl[i].classList.toggle('low', low); }
  if (cnt !== last.cnt[i]) { last.cnt[i] = cnt; abCnt[i].textContent = cnt > 0 ? cnt : ''; }
}
function updateHud(dt) {
  const p = player;
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) msgEl.style.opacity = '0'; }
  const hp = Math.ceil(p.hp);
  const hpMax = Math.ceil(p.maxHp);
  if (hp !== last.hp || hpMax !== last.hpMax) {
    last.hp = hp;
    last.hpMax = hpMax;
    el.hpf.style.width = (p.hp / p.maxHp * 100) + '%';
    el.hpt.textContent = hp + ' / ' + hpMax;
  }
  const mp = Math.floor(p.mp);
  const rdy = !p.def.mana && p.mp >= 100;
  if (p.kind === 'aatrox') {
    const rt = p.axRT;
    const key = rt > 0 ? Math.ceil(rt * 10) : -1;
    if (key !== last.axr) {
      last.axr = key;
      last.mp = -1;
      el.mpg.style.visibility = rt > 0 ? 'visible' : 'hidden';
      if (rt > 0) {
        el.mpf.style.background = '#e0384a';
        el.mpt.style.color = '#fff';
        el.mpf.style.width = Math.min(100, rt * 10) + '%';
        el.mpt.textContent = '근성장 각성 ' + rt.toFixed(1) + '초';
      }
    }
  } else {
    if (last.axr !== -2) {
      last.axr = -2;
      last.mp = -1;
      last.flow = !rdy;
      el.mpg.style.visibility = 'visible';
      el.mpf.style.background = '';
      el.mpt.style.color = '';
    }
    if (mp !== last.mp || p.maxMp !== last.mpMax || rdy !== last.flow) {
      last.mp = mp;
      last.mpMax = p.maxMp;
      last.flow = rdy;
      el.mpf.style.background = rdy ? '#ffffff' : '';
      el.mpt.style.color = rdy ? '#1a2a44' : '';
      el.mpf.style.width = (p.mp / p.maxMp * 100) + '%';
      el.mpt.textContent = p.def.mana ? mp + ' / ' + Math.floor(p.maxMp) : (p.kind === 'aatrox' ? (rdy ? '펌핑 태세 준비' : '펌핑 태세 ' + mp + '%') : (rdy ? '유연함 100% · 보호막 준비' : '유연함 ' + mp + '%'));
    }
  }
  const xp = p.level >= MAX_LEVEL ? 100 : Math.floor(p.xp / xpNeed(p.level) * 100);
  if (xp !== last.xp) { last.xp = xp; el.xpf.style.width = xp + '%'; }
  if (p.level !== last.lvl) { last.lvl = p.level; el.lvl.textContent = p.level; if (tipSlot >= 0) showTip(); }
  const defn = p.def;
  const isAzir = p.kind === 'azir';
  for (let i = 0; i < 4; i++) {
    let low = p.sl[i] <= 0 || (defn.mana && p.mp < skCost(p, i));
    let cnt = 0;
    let cd = p.cd[i];
    let tot = skCd(p, i);
    if (isAzir && i === 1) {
      cnt = p.wCharges;
      if (cnt <= 0) {
        low = true;
        if (p.wRecharge > cd) { cd = p.wRecharge; tot = wRech(p); }
      }
    } else if (p.kind === 'jin' && i === 3) {
      cnt = p.ex.rN;
      if (p.ex.rT > 0) { cd = p.ex.rGap > 0 ? p.ex.rGap : 0; low = false; }
    } else if (p.kind === 'fox' && i === 3 && p.ex.rT > 0 && p.ex.rN > 0) {
      cnt = p.ex.rN;
      cd = p.ex.rGap > 0 ? p.ex.rGap : 0;
      low = false;
    } else if (!isAzir && i === 0) cnt = p.qStacks;
    setCd(i, cd, tot, low, cnt);
    const can = canLearn(p, i);
    if (can !== last.up[i]) { last.up[i] = can; upEl[i].style.display = can ? 'block' : 'none'; abEl[i].classList.toggle('canup', can); }
    if (p.sl[i] !== last.rk[i]) { last.rk[i] = p.sl[i]; rkEl[i].textContent = RK_STR[i][p.sl[i]]; }
  }
  if (p.skillPts !== last.sp) {
    last.sp = p.skillPts;
    skpEl.style.display = 'none';
  }
  if (isAzir) setCd(7, p.pCd, p.pCd > SIGIL_CD ? SIGIL_CD_TWIN : SIGIL_CD, false, 0);
  else if (p.kind === 'aatrox') setCd(7, p.pasT, axPasMax(p), false, 0);
  else if (EXT[p.kind]) setCd(7, EXT[p.kind].pas(p), 8, false, EXT[p.kind].count(p));
  else setCd(7, 0, 1, p.mp < 100, 0);
  const pr = isAzir ? (p.pCd <= 0 ? 1 : 0) : (p.mp >= 100 ? 1 : 0);
  if (pr !== last.pas) { last.pas = pr; abEl[7].classList.remove('canup'); }
  for (let i = 0; i < edList.length; i++) {
    const it = edList[i];
    const c = it.u;
    const sec = c.alive ? 0 : Math.ceil(c.respawnT);
    if (sec !== it.sec) {
      it.sec = sec;
      it.el.style.display = sec > 0 ? 'flex' : 'none';
      if (sec > 0) it.t.textContent = sec;
    }
    if (sec > 0) it.cd.style.height = Math.min(100, c.respawnT / c.respawnMax * 100) + '%';
  }
  if (!isAzir) {
    const qs = p.qStacks > 0 ? Math.ceil(p.qStackT / 6 * 100) * 4 + p.qStacks : 0;
    if (qs !== last.qt) {
      last.qt = qs;
      if (qs > 0) {
        qtEl.style.display = 'block';
        qtFill.style.width = Math.min(100, p.qStackT / 6 * 100) + '%';
        qtEl.classList.toggle('full', p.qStacks >= 2);
      } else qtEl.style.display = 'none';
    }
  }
  const gd = p.gold | 0;
  if (gd !== last.gold) {
    last.gold = gd;
    el.stGold.textContent = gd;
    shopBtn.textContent = '🛒 ' + gd + ' G [P]';
    if (shopOpen) refreshShop();
  }
  for (let i = 0; i < 6; i++) {
    const k = p.items[i];
    if (k !== last.it[i]) {
      last.it[i] = k;
      itEl[i].innerHTML = k >= 0 ? icn(ITEMS[k].ic) : '';
      itEl[i].title = k >= 0 ? ITEMS[k].n + ' · ' + ITEMS[k].d + ' (우클릭: 판매)' : '';
    }
  }
  if (isAzir) {
    const wg = p.wCharges < 2 ? Math.round((1 - p.wRecharge / wRech(p)) * 100) : 100;
    if (wg !== last.wg) { last.wg = wg; wgFill.style.width = wg + '%'; }
  }
  setCd(4, p.sumCd[0], SPELLS[p.sp[0]].cd, false, 0);
  setCd(5, p.sumCd[1], SPELLS[p.sp[1]].cd, false, 0);
  setCd(6, p.sumCd[2], 80, false, 0);
  const sec = gameTime | 0;
  if (sec !== last.sec) {
    last.sec = sec;
    const m = (sec / 60) | 0;
    const s = sec % 60;
    el.clock.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  if (teamKills[0] !== last.sb) { last.sb = teamKills[0]; el.sb.textContent = teamKills[0]; }
  if (teamKills[1] !== last.sr) { last.sr = teamKills[1]; el.sr.textContent = teamKills[1]; }
  const kda = (urf ? '⚡URF  ' : (augMode ? '✦특훈  ' : '')) + p.kills + '/' + p.deaths + '/' + p.assists + '   CS ' + p.cs;
  if (kda !== last.kda) { last.kda = kda; el.kda.textContent = kda; }
  if (!p.alive) {
    const ds = Math.ceil(p.respawnT);
    if (ds !== last.deadSec) {
      last.deadSec = ds;
      el.dead.style.display = 'flex';
      el.dead.textContent = '복귀까지 ' + ds + '초';
    }
  } else if (last.deadSec !== -1) {
    last.deadSec = -1;
    el.dead.style.display = 'none';
  }
}
const infoEl = $('info');
function updateInfo(dt) {
  infoT -= dt;
  if (infoT > 0) return;
  infoT = 0.12;
  const u = selected;
  if (!u || !u.alive || !u.mesh.visible) {
    selected = null;
    if (last.info !== 0) { last.info = 0; infoEl.style.display = 'none'; }
    return;
  }
  last.info = 1;
  infoEl.style.display = 'block';
  let h = '<div class="in">' + u.name + (u.isChamp ? ' Lv.' + u.level : '') + '</div>';
  h += '<div>체력 <b>' + Math.ceil(u.hp) + ' / ' + Math.ceil(u.maxHp) + '</b></div>';
  h += '<div class="ig">';
  h += '<div>공격 <b>' + Math.round(u.ad) + '</b></div>';
  if (u.isChamp) h += '<div>주문 <b>' + Math.round(u.ap) + '</b></div>';
  h += '<div>방어 <b>' + Math.round(u.armor) + '</b></div>';
  h += '<div>마저 <b>' + Math.round(u.mr) + '</b></div>';
  if (u.isChamp) h += '<div>공속 <b>' + (1 / u.period).toFixed(2) + '</b></div><div>치명 <b>' + Math.round(u.crit * 100) + '%</b></div>';
  if (!u.isStruct) h += '<div>이속 <b>' + Math.round(u.speed * 100) + '</b></div>';
  h += '<div>사거 <b>' + (u.range > 0 ? u.range.toFixed(1) : '-') + '</b></div>';
  h += '</div>';
  if (u.isChamp && u.items !== null) {
    let any = false;
    let ih = '';
    for (let i = 0; i < 6; i++) {
      const k = u.items[i];
      if (k < 0) continue;
      any = true;
      ih += '<span title="' + ITEMS[k].n + '">' + icn(ITEMS[k].ic) + '</span>';
    }
    if (any) h += '<div class="infr">' + ih + '</div>';
  }
  infoEl.innerHTML = h;
}
function drawHud(dt) {
  tickKf(dt);
  hctx.clearRect(0, 0, W, H);
  hctx.textAlign = 'center';
  hctx.textBaseline = 'middle';
  if (twTargeted) {
    hctx.font = 'bold 18px sans-serif';
    hctx.fillStyle = 'rgba(255,70,70,' + (0.65 + Math.sin(gameTime * 10) * 0.3) + ')';
    hctx.strokeStyle = 'rgba(0,0,0,0.8)';
    hctx.lineWidth = 4;
    hctx.strokeText('⚠ 적 파워랙이 공격 중!', W / 2, 96);
    hctx.fillText('⚠ 적 파워랙이 공격 중!', W / 2, 96);
  }
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (o.t <= 0) continue;
    tmpV.set(o.x, 0.3, o.z).project(camera);
    if (tmpV.z > 1) continue;
    const cx = (tmpV.x * 0.5 + 0.5) * W;
    const cy = (-tmpV.y * 0.5 + 0.5) * H;
    tmpV.set(o.x + 1.15, 0.3, o.z).project(camera);
    const rx = Math.abs((tmpV.x * 0.5 + 0.5) * W - cx);
    tmpV.set(o.x, 0.3, o.z + 1.15).project(camera);
    const ry = Math.abs((-tmpV.y * 0.5 + 0.5) * H - cy);
    const fr = 1 - o.t / 60;
    hctx.lineWidth = 4;
    hctx.strokeStyle = 'rgba(8,16,24,0.75)';
    hctx.beginPath();
    hctx.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
    hctx.stroke();
    hctx.strokeStyle = '#6cf08a';
    hctx.beginPath();
    hctx.ellipse(cx, cy, rx, ry, 0, -1.5708, -1.5708 + 6.2832 * fr);
    hctx.stroke();
    const bw = 30;
    const bh = 20;
    hctx.fillStyle = 'rgba(8,16,24,0.82)';
    hctx.fillRect(cx - bw / 2, cy - bh / 2 - 14, bw, bh);
    hctx.strokeStyle = '#6cf08a';
    hctx.lineWidth = 1.5;
    hctx.strokeRect(cx - bw / 2, cy - bh / 2 - 14, bw, bh);
    hctx.font = 'bold 14px sans-serif';
    hctx.fillStyle = '#b8ffcc';
    hctx.fillText(Math.ceil(o.t), cx, cy - 14);
  }
  hctx.font = 'bold 22px sans-serif';
  hctx.fillStyle = '#ff3b30';
  hctx.strokeStyle = '#fff';
  hctx.lineWidth = 3;
  for (let i = 0; i < soldiers.length; i++) {
    const sd = soldiers[i];
    if (!sd.on || !sd.danger || sd.team !== player.team) continue;
    tmpV.set(sd.x, 2.4, sd.z).project(camera);
    if (tmpV.z > 1) continue;
    const dx = (tmpV.x * 0.5 + 0.5) * W;
    const dy = (-tmpV.y * 0.5 + 0.5) * H - Math.abs(Math.sin(gameTime * 8)) * 4;
    hctx.strokeText('!', dx, dy);
    hctx.fillText('!', dx, dy);
  }
  hctx.lineWidth = 1;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || !u.mesh.visible) continue;
    tmpV.set(u.x, u.y + u.headY, u.z).project(camera);
    if (tmpV.z > 1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * W;
    const sy = (-tmpV.y * 0.5 + 0.5) * H - 6;
    const bw = u.barW;
    const bh = u.isChamp ? 11 : (u.isStruct ? 9 : 6);
    hctx.fillStyle = 'rgba(0,0,0,0.75)';
    hctx.fillRect(sx - bw / 2 - 1, sy - 1, bw + 2, bh + 2);
    hctx.fillStyle = u === player ? '#4fd36b' : ALLY_CSS[u.team === player.team ? 0 : 1];
    hctx.fillRect(sx - bw / 2, sy, bw * Math.max(0, u.hp / u.maxHp), bh);
    if (u.isChamp || u.isStruct) {
      const gs = u.maxHp > 3000 ? 500 : 250;
      hctx.fillStyle = 'rgba(0,0,0,0.6)';
      for (let g = gs; g < u.maxHp; g += gs) hctx.fillRect(sx - bw / 2 + bw * g / u.maxHp, sy, g % 1000 === 0 ? 2 : 1, bh);
    }
    if (u.shield > 0) {
      const hf = Math.max(0, u.hp / u.maxHp);
      const sf = Math.min(1, u.shield / u.maxHp);
      const st = Math.min(hf, 1 - sf);
      hctx.fillStyle = 'rgba(240,244,250,0.95)';
      hctx.fillRect(sx - bw / 2 + bw * st, sy, bw * sf, bh);
    }
    if (u.isChamp) {
      hctx.fillStyle = 'rgba(0,0,0,0.75)';
      hctx.fillRect(sx - bw / 2 - 17, sy - 2, 16, bh + 4);
      hctx.fillStyle = '#f0e6d2';
      hctx.font = 'bold 11px sans-serif';
      hctx.fillText(u.level, sx - bw / 2 - 9, sy + bh / 2);
      if (u.kind !== 'aatrox' || u.axRT > 0) {
        hctx.fillStyle = 'rgba(0,0,0,0.75)';
        hctx.fillRect(sx - bw / 2 - 1, sy + bh + 1, bw + 2, 5);
        if (u.kind === 'aatrox') {
          hctx.fillStyle = '#ff4a5a';
          hctx.fillRect(sx - bw / 2, sy + bh + 2, bw * Math.min(1, u.axRT / 10), 3);
        } else {
          hctx.fillStyle = !u.def.mana && u.mp >= 100 ? '#ffffff' : '#3b82f6';
          hctx.fillRect(sx - bw / 2, sy + bh + 2, bw * Math.max(0, u.mp / u.maxMp), 3);
        }
      }
    }
    if (u.temp && u.buildT > 0) {
      hctx.font = 'bold 12px sans-serif';
      hctx.fillStyle = '#ffe08a';
      hctx.fillText('🔨 건설 중', sx, sy - 9);
    }
    if (u.isChamp) {
      let ix = sx + bw / 2 + 4;
      hctx.font = '14px sans-serif';
      hctx.fillStyle = '#fff';
      if (u.igT > 0) { hctx.fillText('🔥', ix, sy + bh); ix += 18; }
      if (u.exT > gameTime) { hctx.fillText('💜', ix, sy + bh); ix += 18; }
      if (u.ghT > gameTime) { hctx.fillText('👻', ix, sy + bh); ix += 18; }
      if (u.bush >= 0) hctx.fillText('🌿', ix, sy + bh);
    }
    if (u.recallT > 0) {
      hctx.fillStyle = 'rgba(0,0,0,0.75)';
      hctx.fillRect(sx - 31, sy + 24, 62, 7);
      hctx.fillStyle = '#7fd0ff';
      hctx.fillRect(sx - 30, sy + 25, 60 * (1 - u.recallT / 8), 5);
    }
    if (u.eMarkT > gameTime && u.eMarkBy === player) {
      const er = (u.eMarkT - gameTime) / u.eMarkD;
      hctx.fillStyle = 'rgba(0,0,0,0.75)';
      hctx.fillRect(sx - bw / 2 - 1, sy - 8, bw + 2, 6);
      hctx.fillStyle = '#ffd45a';
      hctx.fillRect(sx - bw / 2, sy - 7, bw * er, 4);
      hctx.font = 'bold 9px sans-serif';
      hctx.fillStyle = '#ffd45a';
      hctx.fillText('E', sx - bw / 2 - 7, sy - 5);
    }
    if (u.isChamp && u.airT > 0) {
      const ar = u.airMax > 0 ? Math.min(1, u.airT / u.airMax) : 0;
      hctx.fillStyle = 'rgba(0,0,0,0.8)';
      hctx.fillRect(sx - 31, sy - 23, 62, 8);
      hctx.fillStyle = '#ffe14d';
      hctx.fillRect(sx - 30, sy - 22, 60 * ar, 6);
      hctx.font = 'bold 12px sans-serif';
      hctx.lineWidth = 3;
      hctx.strokeStyle = 'rgba(0,0,0,0.85)';
      hctx.strokeText('공중에 뜸', sx, sy - 31);
      hctx.fillStyle = '#ffe14d';
      hctx.fillText('공중에 뜸', sx, sy - 31);
    } else if (u.stunT > 0 || u.airT > 0) {
      hctx.fillStyle = '#ffe14d';
      hctx.font = 'bold 14px sans-serif';
      hctx.fillText(u.airT > 0 ? '↑' : '✦', sx, sy - 12);
    }
  }
  hctx.font = 'bold 20px sans-serif';
  for (let i = 0; i < floaters.length; i++) {
    const f = floaters[i];
    if (!f.on) continue;
    f.life -= dt;
    if (f.life <= 0) { f.on = false; continue; }
    f.y += dt * 1.4;
    tmpV.set(f.x, f.y, f.z).project(camera);
    if (tmpV.z > 1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * W;
    const sy = (-tmpV.y * 0.5 + 0.5) * H;
    hctx.globalAlpha = Math.min(1, f.life * 2.5);
    hctx.lineWidth = 3;
    hctx.strokeStyle = 'rgba(0,0,0,0.8)';
    if (f.t === 5) hctx.font = 'bold 24px sans-serif';
    hctx.strokeText(f.s, sx, sy);
    hctx.fillStyle = FLOATER_COLOR[f.t];
    hctx.fillText(f.s, sx, sy);
    if (f.t === 5) hctx.font = 'bold 20px sans-serif';
  }
  hctx.globalAlpha = 1;
}
function mmx(x) { return ((mmFlip ? -x : x) + MAP_W / 2) / MAP_W * MM_W; }
function mmz(z) { return ((mmFlip ? -z : z) + 13) / 26 * MM_H; }
function drawMini() {
  mctx.fillStyle = '#070d18';
  mctx.fillRect(0, 0, MM_W, MM_H);
  const lx = Math.min(mmx(-MAP_W / 2), mmx(MAP_W / 2));
  const lz0 = Math.min(mmz(-12.8), mmz(12.8));
  const lh = Math.abs(mmz(12.8) - mmz(-12.8));
  const gr = mctx.createLinearGradient(0, lz0, 0, lz0 + lh);
  gr.addColorStop(0, '#2c4a66');
  gr.addColorStop(0.5, '#3f6486');
  gr.addColorStop(1, '#2c4a66');
  mctx.fillStyle = gr;
  mctx.fillRect(lx, lz0, MM_W, lh);
  mctx.strokeStyle = 'rgba(160,210,255,0.25)';
  mctx.lineWidth = 1;
  mctx.beginPath();
  mctx.moveTo(0, MM_H / 2);
  mctx.lineTo(MM_W, MM_H / 2);
  mctx.stroke();
  mctx.strokeStyle = 'rgba(200,170,110,0.5)';
  mctx.strokeRect(lx + 0.5, lz0 + 0.5, MM_W - 1, lh - 1);
  for (let i = 0; i < BUSHES.length; i++) {
    const bb = BUSHES[i];
    const x0 = mmx(bb.x - bb.hw);
    const x1 = mmx(bb.x + bb.hw);
    const z0 = mmz(bb.z - bb.hd);
    const z1 = mmz(bb.z + bb.hd);
    mctx.fillStyle = 'rgba(46,150,76,0.6)';
    mctx.fillRect(Math.min(x0, x1), Math.min(z0, z1), Math.abs(x1 - x0), Math.abs(z1 - z0));
    mctx.strokeStyle = 'rgba(140,255,170,0.8)';
    mctx.strokeRect(Math.min(x0, x1) + 0.5, Math.min(z0, z1) + 0.5, Math.abs(x1 - x0) - 1, Math.abs(z1 - z0) - 1);
  }
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || (!u.isStruct && !u.mesh.visible)) continue;
    mctx.fillStyle = TEAM_CSS[u.team];
    const x = mmx(u.x);
    const z = mmz(u.z);
    if (u.isStruct) {
      const s = u.kind === 'nexus' ? 10 : (u.kind === 'inhib' ? 5 : 7);
      mctx.fillRect(x - s / 2, z - s / 2, s, s);
      mctx.strokeStyle = '#0a1422';
      mctx.lineWidth = 1;
      mctx.strokeRect(x - s / 2, z - s / 2, s, s);
    } else if (u.isChamp) {
      mctx.beginPath();
      mctx.arc(x, z, 5.5, 0, 6.2832);
      mctx.fill();
      mctx.strokeStyle = u === player ? '#fff' : '#0a1422';
      mctx.lineWidth = u === player ? 2 : 1.5;
      mctx.stroke();
      mctx.fillStyle = '#fff';
      mctx.font = 'bold 7px sans-serif';
      mctx.textAlign = 'center';
      mctx.textBaseline = 'middle';
      mctx.fillText(EXT[u.kind] ? EXT[u.kind].letter : u.kind === 'azir' ? 'A' : (u.kind === 'aatrox' ? 'X' : 'Y'), x, z + 0.5);
    } else {
      mctx.fillRect(x - 1.5, z - 1.5, 3, 3);
    }
  }
  mctx.strokeStyle = 'rgba(255,255,255,0.85)';
  mctx.lineWidth = 1.5;
  mctx.strokeRect(mmx(camX - 20 * zoom), mmz(camZ - 9), 40 * zoom / MAP_W * MM_W, 18 / 26 * MM_H);
}
function updateSupBuff() {
  for (let i = 0; i < units.length; i++) {
    const s = units[i];
    if (!s.sup || !s.alive) continue;
    for (let j = 0; j < units.length; j++) {
      const m = units[j];
      if (m.team !== s.team || !m.alive || m.isChamp || m.isStruct) continue;
      const dx = m.x - s.x;
      const dz = m.z - s.z;
      if (dx * dx + dz * dz <= 64) m.buffT = 0.4;
    }
  }
}
function updateInput(dt) {
  updateMouseWorld();
  if (over || !rightHeld) return;
  rightTimer -= dt;
  if (rightTimer <= 0) { rightTimer = 0.06; playerRightClick(false); }
}
function updateSim(dt) {
  gameTime += dt;
  if (!over) {
    updateWaves(dt);
    for (let i = 0; i < champs.length; i++) if (!champs[i].hum) aiChampion(champs[i], dt);
    updateSupBuff();
    for (let i = 0; i < units.length; i++) updateUnit(units[i], dt);
    separate(dt);
    compact();
    updateSoldiers(dt);
    updateRWalls(dt);
    updateProjs(dt);
    updateRoster(dt);
    augUpdate();
    updateAxChains(dt);
    updateBeams(dt);
    updateWalls(dt);
    updateInhibs(dt);
    updateSigils(dt);
    updateOrbs(dt);
    updateBush();
    updateVision(dt, false);
  }
}
function updateView(dt) {
  updateFx(dt);
  syncMeshes(dt);
  updateCamera(dt);
  updateIndicators();
  updateHud(dt);
  drawHud(dt);
  updateInfo(dt);
  drawMini();
}
function update(dt) {
  updateInput(dt);
  updateSim(dt);
  updateView(dt);
}
function buildStructures() {
  for (let team = 0; team < 2; team++) {
    const s = team === 0 ? -1 : 1;
    const t1 = createTower(team, s * (9 + MAP_EXT), 0);
    const t2 = createTower(team, s * (22 + MAP_EXT), 0);
    const ih = createInhib(team, s * (36 + MAP_EXT));
    const n1 = createTower(team, s * (40.5 + MAP_EXT), 3.8);
    const n2 = createTower(team, s * (40.5 + MAP_EXT), -3.8);
    const nx = createNexus(team, s * (46 + MAP_EXT));
    t1.unlocks = [t2];
    t2.unlocks = [ih];
    ih.unlocks = [n1, n2];
    n1.unlocks = [nx];
    n2.unlocks = [nx];
    n1.twin = true;
    n2.twin = true;
    t1.tier = 1;
    t2.tier = 2;
    n1.tier = 3;
    n2.tier = 3;
    t2.hp = t2.maxHp = 830;
    t2.armor = t2.mr = 55;
    n1.hp = n1.maxHp = n2.hp = n2.maxHp = 580;
    n1.armor = n1.mr = n2.armor = n2.mr = 70;
    t2.req = 1; ih.req = 1; n1.req = 1; n2.req = 1; nx.req = 2;
    t2.targetable = false;
    ih.targetable = false;
    n1.targetable = false;
    n2.targetable = false;
  }
}
let selDiff = save.set.diff;
const selSp = [save.set.sp[0], save.set.sp[1]];
if (selSp[0] === selSp[1]) { selSp[0] = 'heal'; selSp[1] = 'flash'; }
const DIFF_HINT = ['반응이 느리고 스킬 적중률이 낮음', '기본 AI', '스킬 회피 · 점멸 · 풀숲 추격', '점화 사용 · 높은 마무리 능력'];
function ddRefresh() {
  $('ddBtn').innerHTML = icn(AIP[selDiff].ic) + '<span class="ddt">' + AIP[selDiff].n + '</span><span class="ddc">▾</span>';
  const list = $('ddList').children;
  for (let i = 0; i < list.length; i++) list[i].classList.toggle('on', i === selDiff);
}
function spRefresh() {
  const sl = document.querySelectorAll('.spb');
  for (let r = 0; r < 2; r++) sl[r].lastChild.innerHTML = icn(SPELLS[selSp[r]].ic);
  const opts = $('spGrid').children;
  for (let k = 0; k < opts.length; k++) opts[k].classList.toggle('on', SP_KEYS[k] === selSp[0] || SP_KEYS[k] === selSp[1]);
  csSp();
}
function buildChips() {
  const ddl = $('ddList');
  const ddb = $('ddBtn');
  const dd = $('ddDiff');
  for (let i = 0; i < AIP.length; i++) {
    const c = document.createElement('div');
    c.className = 'ddi d' + i;
    c.innerHTML = icn(AIP[i].ic) + '<div class="ddx"><b>' + AIP[i].n + '</b><span>' + DIFF_HINT[i] + '</span></div>';
    c.addEventListener('click', function () {
      selDiff = i;
      ddRefresh();
      dd.classList.remove('open');
      saveSet();
    });
    ddl.appendChild(c);
  }
  ddb.addEventListener('click', function (e) {
    e.stopPropagation();
    $('spPop').classList.remove('open');
    dd.classList.toggle('open');
  });
  ddRefresh();
  const pop = $('spPop');
  const grid = $('spGrid');
  const desc = $('spD2');
  let popR = 0;
  for (let k = 0; k < SP_KEYS.length; k++) {
    const key = SP_KEYS[k];
    const c = document.createElement('div');
    c.className = 'spo';
    c.innerHTML = icn(SPELLS[key].ic) + '<span>' + SPELLS[key].n + '</span>';
    c.addEventListener('mouseenter', function () {
      desc.innerHTML = '<b>' + SPELLS[key].n + '</b> <em>재사용 대기시간 ' + SPELLS[key].cd + '초</em><br>' + SPELLS[key].d;
    });
    c.addEventListener('click', function () {
      if (selSp[1 - popR] === key) selSp[1 - popR] = selSp[popR];
      selSp[popR] = key;
      spRefresh();
      pop.classList.remove('open');
      saveSet();
    });
    grid.appendChild(c);
  }
  const sl = document.querySelectorAll('.spb');
  for (let r = 0; r < 2; r++) {
    sl[r].addEventListener('click', function (e) {
      e.stopPropagation();
      dd.classList.remove('open');
      if (pop.classList.contains('open') && popR === r) { pop.classList.remove('open'); return; }
      popR = r;
      desc.innerHTML = '<b>' + SPELLS[selSp[r]].n + '</b> <em>재사용 대기시간 ' + SPELLS[selSp[r]].cd + '초</em><br>' + SPELLS[selSp[r]].d;
      pop.classList.add('open');
    });
  }
  document.addEventListener('click', function () {
    dd.classList.remove('open');
    pop.classList.remove('open');
  });
  spRefresh();
}
buildChips();
let selKind = SV_KINDS.indexOf(save.set.champ) >= 0 ? save.set.champ : 'azir';
let loadPick = null;
let loading = false;
let portR = null;
const portCache = {};
const KIND_ROLE = { azir: '트레이너를 부르는 자', yasuo: '몸 풀러 왔다가 세 시간째', aatrox: '인사하면 자세를 봐 준다' };
for (const k in EXT) KIND_ROLE[k] = EXT[k].role;
const ROLE_ORDER = ['전사', '탱커', '암살자', '마법사', '원딜', '지원가'];
const BASE_CLS = { azir: '마법사', yasuo: '전사', aatrox: '전사' };
(function () {
  let h = '';
  for (let i = 0; i < ROLE_ORDER.length; i++) {
    h += '<div class="rcol"><div class="rh">' + ROLE_ORDER[i] + '</div>';
    for (let j = 0; j < SV_KINDS.length; j++) {
      const k = SV_KINDS[j];
      if ((EXT[k] ? EXT[k].cls : BASE_CLS[k]) === ROLE_ORDER[i]) h += '<div class="chm" data-k="' + k + '"><div class="ph"></div><div class="cn">' + KIND_NAME[k] + '</div><div class="cms" id="cms_' + k + '"></div></div>';
    }
    h += '</div>';
  }
  $('csGrid').innerHTML = h;
})();
const chmEls = document.querySelectorAll('.chm');
const lockEl = $('lockBtn');
function portrait(kind, team, bust) {
  const key = kind + team + (bust ? 'b' : 'f');
  const cached = portCache[key];
  if (cached !== undefined) return cached;
  let url = '';
  try {
    if (portR === null) {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1);
      r.setSize(320, 400);
      const sc = new THREE.Scene();
      sc.add(new THREE.AmbientLight(0xc8d8e8, 0.95));
      const key1 = new THREE.DirectionalLight(0xffffff, 0.95);
      key1.position.set(2.5, 4, 4);
      sc.add(key1);
      const rim = new THREE.DirectionalLight(0x7ad8ff, 0.55);
      rim.position.set(-3, 2, -3);
      sc.add(rim);
      portR = { r: r, sc: sc, cam: new THREE.PerspectiveCamera(26, 0.8, 0.1, 60), box: new THREE.Box3(), c: new THREE.Vector3(), sz: new THREE.Vector3() };
    }
    const m = EXT[kind] ? buildExt(kind, team) : kind === 'yasuo' ? buildYasuo(team) : (kind === 'aatrox' ? buildAatrox(team) : buildAzir(team));
    m.rotation.y = -0.5;
    m.traverse(function (o) { if (o.isMesh && o.geometry === teamRingGeo) o.visible = false; });
    portR.sc.add(m);
    portR.box.setFromObject(m);
    portR.box.getCenter(portR.c);
    portR.box.getSize(portR.sz);
    const halfH = bust ? portR.sz.y * 0.3 : Math.max(portR.sz.y * 0.54, portR.sz.x * 0.45);
    const cy = bust ? portR.box.max.y - portR.sz.y * 0.3 : portR.c.y;
    const dist = halfH / Math.tan(13 * Math.PI / 180);
    portR.cam.position.set(portR.c.x + dist * 0.18, cy + halfH * 0.06, portR.c.z + dist);
    portR.cam.lookAt(portR.c.x, cy, portR.c.z);
    portR.r.render(portR.sc, portR.cam);
    url = 'url(' + portR.r.domElement.toDataURL('image/png') + ')';
    portR.sc.remove(m);
  } catch (e) {
    url = '';
  }
  portCache[key] = url;
  return url;
}
function csPorts() {
  const t = sideRed ? 1 : 0;
  for (let i = 0; i < chmEls.length; i++) chmEls[i].firstChild.style.backgroundImage = portrait(chmEls[i].getAttribute('data-k'), t, true);
  csSelect(selKind);
}
function csSp() {
  $('meSsp').innerHTML = icn(SPELLS[selSp[0]].ic) + icn(SPELLS[selSp[1]].ic);
}
function csSelect(k) {
  selKind = k;
  const img = portrait(k, sideRed ? 1 : 0, false);
  const imgB = portrait(k, sideRed ? 1 : 0, true);
  for (let i = 0; i < chmEls.length; i++) chmEls[i].classList.toggle('on', chmEls[i].getAttribute('data-k') === k);
  $('hrImg').style.backgroundImage = img;
  $('hrName').textContent = KIND_NAME[k];
  $('hrRole').textContent = KIND_ROLE[k];
  $('meSph').style.backgroundImage = imgB;
  $('meSc').textContent = KIND_NAME[k];
  lockEl.disabled = false;
}
function pickTeams(kind) {
  const pool = SV_KINDS.slice();
  const rest = [];
  for (let i = 0; i < pool.length; i++) if (pool[i] !== kind) rest.push(pool[i]);
  const other = rest[(simRand() * rest.length) | 0];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = (simRand() * (i + 1)) | 0;
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const dp = ['heal', 'exhaust', 'ignite', 'ghost'];
  return { other: other, pool: pool, sp0: [dp[(simRand() * 4) | 0], 'flash'], sp1: [dp[(simRand() * 4) | 0], 'flash'] };
}
function ldCard(k, t, sub, sp, red) {
  return '<div class="ldc' + (red ? ' red' : '') + '"><div class="img" style="background-image:' + portrait(k, t, true) + '"></div><div class="inf"><div class="ldn">' + KIND_NAME[k] + '</div><div class="lds">' + sub + '</div><div class="ldsp">' + icn(SPELLS[sp[0]].ic) + icn(SPELLS[sp[1]].ic) + '</div></div><div class="ldp">0%</div><div class="ldb"><i></i></div></div>';
}
function beginLoad(kind) {
  if (started || loading) return;
  loading = true;
  AI = AIP[selDiff];
  loadPick = pickTeams(kind);
  const myT = sideRed ? 1 : 0;
  const foeT = 1 - myT;
  const e0 = loadPick.pool[0];
  const e1 = loadPick.pool[1];
  const sp0 = loadPick.sp0;
  const sp1 = loadPick.sp1;
  $('ldTop').innerHTML = ldCard(kind, myT, '나', selSp, myT === 1) + ldCard(loadPick.other, myT, '아군 AI', ['heal', 'flash'], myT === 1);
  $('ldBot').innerHTML = ldCard(e0, foeT, '상대 AI', sp0, foeT === 1) + ldCard(e1, foeT, '상대 AI', sp1, foeT === 1);
  const ldE = $('load');
  const pEls = ldE.querySelectorAll('.ldp');
  const bEls = ldE.querySelectorAll('.ldb i');
  $('start').style.display = 'none';
  ldE.style.display = 'flex';
  const fin = [1.5 + Math.random() * 0.6, 1.7 + Math.random() * 0.6, 1.4 + Math.random() * 0.6, 1.8 + Math.random() * 0.6];
  let t0 = -1;
  function go() {
    startGame(kind);
    ldE.style.display = 'none';
    loading = false;
  }
  function tick(now) {
    if (t0 < 0) t0 = now;
    const el = (now - t0) / 1000;
    let done = 0;
    for (let i = 0; i < 4; i++) {
      let p = el / fin[i];
      if (p >= 1) { p = 1; done++; }
      p = 1 - (1 - p) * (1 - p);
      pEls[i].textContent = ((p * 100) | 0) + '%';
      bEls[i].style.width = (p * 100) + '%';
    }
    if (done === 4) setTimeout(go, 220);
    else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
function startGame(kind) {
  AI = AIP[selDiff];
  goldRate = urf ? 9 : 4.2;
  xpMul = urf ? 1.6 : 1;
  save.set.champ = kind;
  saveSet();
  if (sideRed) {
    TEAM_HEX[0] = 0xe5443c;
    TEAM_HEX[1] = 0x4a8fff;
    TEAM_EMI[0] = 0x50120e;
    TEAM_EMI[1] = 0x0d2650;
    TEAM_CSS[0] = '#e5443c';
    TEAM_CSS[1] = '#4a8fff';
    ALLY_CSS[0] = '#e5443c';
    ALLY_CSS[1] = '#3aa0ff';
    for (let t = 0; t < 2; t++) baseDiscs[t].material = basic(TEAM_HEX[t], 0.2);
    const rwm = rWalls[0].meshes;
    rWalls[0].meshes = rWalls[1].meshes;
    rWalls[1].meshes = rwm;
    setCamYaw(0.55 + Math.PI);
    mmFlip = true;
    $('sb').className = 'sc red';
    $('sr').className = 'sc blue';
  }
  const other = loadPick.other;
  const pool = loadPick.pool;
  player = createChampion(kind, 0, -SPAWN_X, 0);
  player.hum = true;
  player.sp = [selSp[0], selSp[1]];
  const allyChamp = createChampion(other, 0, -SPAWN_X, 2.6);
  enemyChamps.push(createChampion(pool[0], 1, SPAWN_X, -1.6));
  enemyChamps.push(createChampion(pool[1], 1, SPAWN_X, 1.6));
  if (urf) for (let i = 0; i < champs.length; i++) champs[i].gold += 3000;
  enemyChamps[0].sp = [loadPick.sp0[0], loadPick.sp0[1]];
  enemyChamps[1].sp = [loadPick.sp1[0], loadPick.sp1[1]];
  enemyChamp = enemyChamps[0];
  buildStructures();
  initHud();
  camX = player.x;
  camZ = player.z * 0.4;
  waveTimer = 3;
  started = true;
  $('start').style.display = 'none';
  initAudio();
  sfx(31);
  autoLearn(allyChamp);
  aiShop(allyChamp);
  buildEd(allyChamp);
  for (let i = 0; i < enemyChamps.length; i++) {
    autoLearn(enemyChamps[i]);
    aiShop(enemyChamps[i]);
    buildEd(enemyChamps[i]);
  }
  updateVision(0, true);
  augStart();
}
const sideEls = document.querySelectorAll('.side[data-s]');
const urfEl = $('urfBtn');
const modeNEl = $('modeN');
function csMode() {
  urfEl.classList.toggle('on', urf);
  augModeEl.classList.toggle('on', augMode);
  modeNEl.classList.toggle('on', !urf && !augMode);
}
urfEl.addEventListener('click', function () { urf = true; augMode = false; csMode(); saveSet(); });
const augModeEl = $('augBtn');
augModeEl.addEventListener('click', function () { augMode = true; urf = false; csMode(); saveSet(); });
modeNEl.addEventListener('click', function () { urf = false; augMode = false; csMode(); saveSet(); });
if (save.set.urf) urf = true;
else if (save.set.aug) augMode = true;
csMode();
for (let i = 0; i < sideEls.length; i++) {
  sideEls[i].addEventListener('click', function () {
    sideRed = sideEls[i].getAttribute('data-s') === '1';
    for (let j = 0; j < sideEls.length; j++) sideEls[j].classList.toggle('on', j === i);
    saveSet();
    csPorts();
  });
}
if (save.set.red) {
  sideRed = true;
  for (let j = 0; j < sideEls.length; j++) sideEls[j].classList.toggle('on', sideEls[j].getAttribute('data-s') === '1');
}
for (let i = 0; i < chmEls.length; i++) {
  const k = chmEls[i].getAttribute('data-k');
  chmEls[i].addEventListener('click', function () { if (!started && !loading) csSelect(k); });
}
lockEl.addEventListener('click', function () { beginLoad(selKind); });
csSp();
csPorts();
$('restart').addEventListener('click', function () { window.location.reload(); });
function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  const pr = DPQuality.ratio;
  renderer.setPixelRatio(pr);
  renderer.setSize(W, H);
  hudCv.width = Math.round(W * pr);
  hudCv.height = Math.round(H * pr);
  hudCv.style.width = W + 'px';
  hudCv.style.height = H + 'px';
  hctx.setTransform(pr, 0, 0, pr, 0, 0);
  camera.aspect = W / H;
  zoomAuto = camera.aspect < 1.3 ? Math.min(2.2, 1.3 / camera.aspect) : 1;
  camera.updateProjectionMatrix();
  layoutHud();
}
const bodyEl = document.body;
const barEl = $('bar');
function layoutHud() {
  bodyEl.classList.toggle('sm', W < 900);
  bodyEl.classList.toggle('nar', W < 640 && H > W * 0.8);
  barEl.style.transform = 'none';
  const bw = barEl.offsetWidth || 840;
  const smm = W < 900;
  const sc = Math.min(1, (smm ? W - 12 : W - 284) / bw, H / (smm ? 455 : 560));
  const off = smm ? 0 : -138;
  barEl.style.transformOrigin = '50% 100%';
  barEl.style.transform = 'translateX(-50%) translateX(' + off + 'px) scale(' + sc + ')';
}
function fitStart() {}
DPQuality.onChange(resize);
window.addEventListener('resize', function () { resize(); if (shopOpen) fitShop(); fitStart(); });
buildWorld();
resize();
fitStart();
camera.position.set(0, 26, 24);
camera.lookAt(0, 0, 0);
let lastT = performance.now();
const fpsEl = $('fps');
let fpsAcc = 0;
let fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (duelIdle) { lastT = now; return; }
  let dt = (now - lastT) / 1000;
  fpsAcc += dt;
  fpsN++;
  if (fpsAcc >= 0.5) {
    fpsEl.textContent = Math.round(fpsN / fpsAcc) + ' FPS';
    fpsAcc = 0;
    fpsN = 0;
  }
  lastT = now;
  if (dt > 0.05) dt = 0.05;
  if (dt < 0) dt = 0;
  if (duelNet !== null) { hitStopT = 0; if (started) { duelNet.step(dt); musicTick(); qHumTick(); } }
  else if (hitStopT > 0) { hitStopT -= dt; dt *= 0.06; }
  if (duelNet === null && started && !settingsOpen && !augPause) { update(dt); musicTick(); qHumTick(); }
  updateSnow(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
