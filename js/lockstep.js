const DUEL_CHILD = /[?&]duel=1/.test(window.location.search) && window.parent !== window;
const LK_DT = 1 / 60;
const LK_TURN = 5;
const LK_DELAY = 2;
const LK_LIMIT = 480 * 60;
const LK_TAU = Math.PI * 2;
const NAT_MATH = { sin: Math.sin, cos: Math.cos, atan2: Math.atan2 };
function detSin(v) {
  const x = v - Math.round(v / LK_TAU) * LK_TAU;
  const x2 = x * x;
  let t = x;
  let s = x;
  for (let i = 2; i <= 20; i += 2) { t *= -x2 / (i * (i + 1)); s += t; }
  return s;
}
function detAtan(v) {
  let b = 0;
  let z = v;
  if (z > 0.41421356237309503) { z = (z - 1) / (z + 1); b = Math.PI / 4; }
  const z2 = z * z;
  let t = z;
  let s = z;
  for (let i = 3; i <= 31; i += 2) { t *= -z2; s += t / i; }
  return b + s;
}
const DET_MATH = {
  sin: detSin,
  cos: function (v) { return detSin(v + Math.PI / 2); },
  atan2: function (y, x) {
    const a = Math.abs(x);
    const b = Math.abs(y);
    if (a === 0 && b === 0) return 0;
    let r = b > a ? Math.PI / 2 - detAtan(a / b) : detAtan(b / a);
    if (x < 0) r = Math.PI - r;
    return y < 0 ? -r : r;
  }
};
function useMath(m) {
  Math.sin = m.sin;
  Math.cos = m.cos;
  Math.atan2 = m.atan2;
}
function installLockstep() {
  const heroes = [null, null];
  const bufs = [new Map(), new Map()];
  const hashes = [new Map(), new Map()];
  let me = 0;
  let solo = false;
  let live = false;
  let n = 0;
  let acc = 0;
  let out = [];
  let waitT = 0;
  let quiet = false;
  let lastMove = '';
  let lastSec = -1;
  let link = null;
  const baseMsg = showMsg;
  showMsg = function (t) { if (!quiet) baseMsg(t); };
  function push(c) { if (started && !over && live) out.push(c); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function unitById(id) {
    for (let i = 0; i < units.length; i++) if (units[i].id === id) return units[i];
    return null;
  }
  function foeUnit(u, id) {
    const t = id > 0 ? unitById(id) : null;
    return t !== null && t.alive && t.targetable && t.team !== u.team ? t : null;
  }
  function sigil(u, x, z) {
    const kp = player;
    const kx = mouseX;
    const kz = mouseZ;
    player = u;
    mouseX = x;
    mouseZ = z;
    const r = trySigilClick();
    player = kp;
    mouseX = kx;
    mouseZ = kz;
    return r;
  }
  function shopDone(mine, ok, msg) {
    if (!mine) return;
    if (ok) { sfx(8); refreshStats(); refreshShop(); }
    if (msg) showMsg(msg);
  }
  const BUY_MSG = ['', '코인이 부족합니다', '이미 보유한 용품입니다', '인벤토리가 가득 찼습니다', '실내용 운동화가 필요합니다'];
  function run(c, side) {
    const u = heroes[side];
    const mine = side === me;
    const k = c[0];
    const a = c[1];
    if (k === 'l') {
      if (a >= 0 && a < 4 && learnSkill(u, a) && mine) { sfx(31); refreshStats(); if (tipSlot >= 0) showTip(); }
      return;
    }
    if (k === 'b' || k === 'v' || k === 'z' || k === 'x') {
      if (!canShop(u)) { shopDone(mine, false, '기지에서만 이용할 수 있습니다'); return; }
      if (k === 'b') {
        if (!ITEMS[a]) return;
        curBatch = ++buyBatch;
        curRecPos = -1;
        const r = buyItem(u, a);
        shopDone(mine, r === 0, BUY_MSG[r]);
      } else if (k === 'v') {
        const r = recBuy(u);
        shopDone(mine, r > 0, r > 0 ? '추천 용품 ' + r + '개 구매' : r === -2 ? '코인이 부족합니다' : r === -4 ? '인벤토리가 가득 찼습니다' : '구매할 추천 용품이 없습니다');
      } else if (k === 'z') {
        const r = undoBuy(u);
        shopDone(mine, r, r ? '' : '되돌릴 구매가 없습니다');
      } else if (a >= 0 && a < 6) shopDone(mine, sellItem(u, a), '');
      return;
    }
    if (!u.alive) return;
    if (k === 'k') { startRecall(u); return; }
    if (k === 's') { u.order = 0; u.target = null; u.windT = 0; return; }
    if (k === 'c') {
      if (a < 0 || a > 3) return;
      castFail = '';
      if (!cast(u, a, c[2], c[3]) && castFail && mine) { showMsg(castFail); sfx(28); }
      return;
    }
    if (k === 'f') {
      if (a < 0 || a > 2) return;
      if (!useSummoner(u, a, c[2], c[3]) && mine) showMsg(spFail || '재사용 대기 중');
      return;
    }
    if (u.dashT > 0) return;
    if (k === 'r' && a === 1 && u.kind === 'azir' && sigil(u, c[2], c[3])) return;
    const t = foeUnit(u, c[4]);
    if (t !== null) {
      if (u.order !== 2 || u.target !== t) { u.order = 2; u.target = t; }
      return;
    }
    u.order = k === 'a' ? 3 : 1;
    u.mx = clampX(c[2]);
    u.mz = clampZ(c[3]);
    u.target = null;
    u.windT = 0;
  }
  function valid(c) {
    if (!Array.isArray(c) || typeof c[0] !== 'string' || c.length > 5) return false;
    for (let i = 1; i < c.length; i++) if (!Number.isFinite(c[i])) return false;
    return c.length === ('rafc'.indexOf(c[0]) < 0 ? 2 : c[0] === 'r' || c[0] === 'a' ? 5 : 4);
  }
  playerRightClick = function (fresh) {
    if (!player || !player.alive) return;
    const t = pickEnemy(mouseX, mouseZ);
    const id = t ? t.id : 0;
    selected = t;
    if (fresh) {
      if (t) ringFx(t.x, t.z, 0.4, 1.4, 0xff4a4a, 0.35);
      else ringFx(clampX(mouseX), clampZ(mouseZ), 0.2, 1.0, 0x6cf08a, 0.35);
    }
    const key = id > 0 ? 'u' + id : Math.round(mouseX * 2) + ',' + Math.round(mouseZ * 2);
    if (!fresh && key === lastMove) return;
    lastMove = key;
    const c = ['r', fresh ? 1 : 0, r2(mouseX), r2(mouseZ), id];
    const p = out.length > 0 ? out[out.length - 1] : null;
    if (p !== null && p[0] === 'r') { if (p[1] === 1) c[1] = 1; out[out.length - 1] = c; }
    else push(c);
  };
  pressSkill = function (slot) {
    aimKey = slot;
    if (!player.alive) return;
    updateMouseWorld();
    push(['c', slot, r2(mouseX), r2(mouseZ)]);
  };
  pressSummoner = function (i) { if (player.alive) push(['f', i, r2(mouseX), r2(mouseZ)]); };
  pressRecall = function () { push(['k', 0]); };
  holdOrder = function () { lastMove = ''; push(['s', 0]); };
  attackOrder = function (t) { lastMove = ''; push(['a', 0, r2(mouseX), r2(mouseZ), t ? t.id : 0]); };
  moveOrder = function (x, z) { lastMove = ''; push(['r', 0, r2(x), r2(z), 0]); };
  tryLearn = function (slot) {
    if (player.skillPts > 0) push(['l', slot]);
    else showMsg('스킬 포인트가 없습니다');
  };
  tryBuy = function (k) { push(['b', k]); };
  tryRecBuy = function () { push(['v', 0]); };
  tryUndo = function () { push(['z', 0]); };
  trySell = function (i) { push(['x', i]); };
  function netHash() {
    let h = 0;
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      h = (Math.imul(h, 31) + u.id + ((u.x * 64) | 0) * 7 + ((u.z * 64) | 0) * 11 + ((u.hp * 8) | 0) * 13 + ((u.gold * 4) | 0) * 17) | 0;
    }
    return h;
  }
  function check(k) {
    const a = hashes[0].get(k);
    const b = hashes[1].get(k);
    if (a === undefined || b === undefined) return;
    hashes[0].delete(k);
    hashes[1].delete(k);
    if (a !== b && !over) { over = true; link.end(-1); }
  }
  function teamKills(team) {
    let s = 0;
    for (let i = 0; i < champs.length; i++) if (champs[i].team === team) s += champs[i].kills;
    return s;
  }
  function towerHp(team) {
    let s = 0;
    for (let i = 0; i < structList.length; i++) { const d = structList[i]; if (d.team === team && d.alive) s += d.hp / d.maxHp; }
    return s;
  }
  function showBar() {
    const sec = Math.max(0, Math.ceil((LK_LIMIT - n) / 60));
    lastSec = sec;
    const r = sec % 60;
    link.bar(teamKills(me), teamKills(1 - me), ((sec / 60) | 0) + ':' + (r < 10 ? '0' : '') + r);
  }
  function stepOnce() {
    if (n % LK_TURN === 0) {
      const tn = n / LK_TURN;
      if (solo) bufs[1 - me].set(tn, []);
      if (!bufs[0].has(tn) || !bufs[1].has(tn)) return false;
      for (let s = 0; s < 2; s++) {
        const list = bufs[s].get(tn);
        bufs[s].delete(tn);
        quiet = s !== me;
        for (let i = 0; i < list.length; i++) run(list[i], s);
        quiet = false;
      }
      const msg = [tn + LK_DELAY, out];
      bufs[me].set(tn + LK_DELAY, out);
      out = [];
      if (!solo) {
        if (tn % 12 === 0) {
          const h = netHash();
          hashes[me].set(tn, h);
          msg.push(tn, h);
          check(tn);
        }
        link.send(msg);
      }
    }
    updateSim(LK_DT);
    n++;
    if (n >= LK_LIMIT && !over) {
      const k = teamKills(0) - teamKills(1);
      const d = k !== 0 ? k : Math.round((towerHp(0) - towerHp(1)) * 100);
      endGame(d === 0 ? -1 : d > 0 ? 0 : 1);
    }
    return true;
  }
  function recv(d) {
    if (!Array.isArray(d) || !Number.isInteger(d[0]) || !Array.isArray(d[1])) return;
    const o = 1 - me;
    bufs[o].set(d[0], d[1].filter(valid).slice(0, 40));
    if (d.length === 4) { hashes[o].set(d[2], d[3]); check(d[2]); }
  }
  duelNet = {
    end: function (w) { showBar(); link.end(w); },
    step: function (dt) {
      updateInput(dt);
      if (live && !over) {
        acc = Math.min(0.4, acc + dt);
        let k = 0;
        useMath(DET_MATH);
        try {
          while (acc >= LK_DT && k < 8 && !over) {
            if (!stepOnce()) break;
            acc -= LK_DT;
            k++;
          }
        } finally { useMath(NAT_MATH); }
        waitT = k > 0 || acc < LK_DT ? 0 : waitT + dt;
        if (waitT > 1) { showMsg('상대를 기다리는 중입니다'); waitT = 0.4; }
        if (Math.ceil((LK_LIMIT - n) / 60) !== lastSec) showBar();
      }
      updateView(dt);
    }
  };
  window.ARENA = {
    recv: recv,
    go: function () { live = true; },
    begin: function (o) {
      link = o.link;
      me = o.me;
      solo = o.solo;
      simRand = DPMulti.makeRand(o.seed);
      useMath(DET_MATH);
      const names = [o.picks[0][0], o.picks[1][0]];
      const rest = SV_KINDS.filter(function (k) { return names.indexOf(k) < 0; });
      const mates = [];
      for (let i = 0; i < 2; i++) mates.push(rest.splice((simRand() * rest.length) | 0, 1)[0]);
      AI = AIP[solo ? o.level : 1];
      augMode = false;
      urf = false;
      goldRate = 6;
      xpMul = 1.4;
      for (let s = 0; s < 2; s++) {
        const sx = s === 0 ? -SPAWN_X : SPAWN_X;
        const h = createChampion(names[s], s, sx, 0);
        h.hum = !(solo && s !== me);
        h.sp = [o.picks[s][1], o.picks[s][2]];
        heroes[s] = h;
        createChampion(mates[s], s, sx, 2.6);
      }
      player = heroes[me];
      enemyChamp = heroes[1 - me];
      buildStructures();
      initHud();
      camX = player.x;
      camZ = player.z * 0.4;
      waveTimer = 3;
      started = true;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (!c.hum) { autoLearn(c); aiShop(c); }
        if (c !== player) buildEd(c);
      }
      updateVision(0, true);
      useMath(NAT_MATH);
      for (let i = 0; i < LK_DELAY; i++) { bufs[0].set(i, []); bufs[1].set(i, []); }
      layoutHud();
      showBar();
    }
  };
}
if (DUEL_CHILD) {
  document.body.classList.add('duel-child');
  installLockstep();
}
