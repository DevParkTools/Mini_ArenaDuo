'use strict';
let augMode = false;
let augPause = false;
let augBusy = false;
const AUG_LEVELS = [0, 7, 11, 15];
const AUG_TIER = ['실버', '코인', '프리즘'];
const AUG_COLOR = ['#b8c4d4', '#f0c860', '#d890ff'];
let augTiers = null;
function ag(n, d, o) { o.n = n; o.d = d; return o; }
const AUGS = [
  [
    ag('날랜 손', '공격 속도 +30%', { as: 0.3, tag: 'ad' }),
    ag('날 세우기', '근력 +10%', { adPct: 0.1, tag: 'ad' }),
    ag('마력 집중', '기합 +40', { ap: 40, tag: 'ap' }),
    ag('튼튼한 몸', '최대 체력 +250', { hp: 250 }),
    ag('두 겹 레깅스', '맷집과 정신력 +22', { ar: 22, mr: 22 }),
    ag('가벼운 발', '이동 속도 +8%', { ms: 0.08 }),
    ag('빠른 손놀림', '재사용 대기시간 10% 감소', { cdr: 0.1 }),
    ag('흡수력 좋은 몸', '회원에게 준 피해의 8%를 회복', { vamp: 0.08 }),
    ag('차가운 손', '회원에게 피해를 주면 1초 동안 둔화', { slow: 0.2 }),
    ag('두둑한 주머니', '즉시 코인 +900', { gold: 900 })
  ],
  [
    ag('강심장', '최대 체력 +550', { hp: 550 }),
    ag('에어로빅 본능', '공격 속도 +45%, 치명타 +15%', { as: 0.45, cr: 0.15, tag: 'ad' }),
    ag('기합 장인', '기합 +35, 기합 +20%', { ap: 35, apPct: 0.2, tag: 'ap' }),
    ag('전투광', '근력 +15%, 생명력 흡수 +10%', { adPct: 0.15, ls: 0.1, tag: 'ad' }),
    ag('근육통 전파', '회원에게 피해를 주면 3초 동안 불태움', { burn: 1 }),
    ag('정전기', '5초마다 가까운 적에게 번개', { bolt: 1 }),
    ag('마무리 전문', '체력 30% 아래 회원에게 주는 피해 +25%', { exec: 0.25 }),
    ag('보조 서 주기', '체력이 35% 아래로 내려가면 보호막 (60초마다)', { guard: 1 }),
    ag('재정비', '처치에 관여하면 스킬 대기시간 절반 감소', { reset: 0.5 }),
    ag('관장님의 격려', '비장의 카드 대기시간 40% 감소', { sumCd: 0.4 })
  ],
  [
    ag('초대형 벌크업', '최대 체력 +35%, 근력과 기합 +10%, 몸집 증가', { hpPct: 0.35, adPct: 0.1, apPct: 0.1, big: 1.25 }),
    ag('덩치 전문가', '나보다 최대 체력이 큰 회원에게 주는 피해 최대 +30%', { giant: 0.3 }),
    ag('무한 순환', '재사용 대기시간 30% 추가 감소', { cdrX: 0.3 }),
    ag('파괴자', '회원에게 주는 피해 +20%', { dmg: 0.2 }),
    ag('철벽', '받는 피해 20% 감소', { dr: 0.2 }),
    ag('단백질 중독', '회원에게 준 피해의 20%를 회복', { vamp: 0.2 }),
    ag('한 세트 더', '죽을 피해를 받으면 체력 40%로 부활 (120초마다)', { revive: 1 }),
    ag('사거리 스트레칭', '원거리는 사거리 +1.5, 근거리는 이동 속도 +15%', { snipe: 1 }),
    ag('정전기 대왕', '2.5초마다 가까운 적에게 강한 번개', { bolt: 2 }),
    ag('기세', '처치에 관여할 때마다 주는 피해 +4% (최대 10번)', { snow: 0.04 })
  ]
];
const AUG_STAT = ['hp', 'hpPct', 'ad', 'adPct', 'ap', 'apPct', 'ar', 'mr', 'as', 'cr', 'ls', 'cdr', 'cdrX', 'ms', 'vamp', 'slow', 'burn', 'bolt', 'exec', 'guard', 'reset', 'sumCd', 'giant', 'dmg', 'dr', 'revive', 'snipe', 'snow', 'big'];
function augSum(u) {
  const s = {};
  for (let i = 0; i < AUG_STAT.length; i++) s[AUG_STAT[i]] = 0;
  for (let i = 0; i < u.augs.length; i++) {
    const a = u.augs[i];
    for (let k = 0; k < AUG_STAT.length; k++) {
      const key = AUG_STAT[k];
      if (a[key]) s[key] = key === 'bolt' || key === 'big' ? Math.max(s[key], a[key]) : s[key] + a[key];
    }
  }
  return s;
}
function augOffer(u, round, skip) {
  const pool = AUGS[augTiers[round]];
  const ap = u.kind === 'azir' || (EXT[u.kind] && EXT[u.kind].ap);
  const list = [];
  for (let i = 0; i < pool.length; i++) {
    const a = pool[i];
    if (u.augs.indexOf(a) >= 0 || skip.indexOf(a) >= 0) continue;
    if (a.tag && (a.tag === 'ap') !== !!ap) continue;
    list.push(a);
  }
  return list[(Math.random() * list.length) | 0];
}
function augTake(u, a) {
  u.augs.push(a);
  u.av = augSum(u);
  if (a.gold) u.gold += a.gold;
  const old = u.maxHp;
  recalc(u);
  if (u.alive) u.hp += u.maxHp - old;
  if (a.big) u.mesh.userData.body.scale.setScalar(a.big);
}
function augPending(u) {
  const n = u.augs.length;
  return n < AUG_LEVELS.length && u.level >= AUG_LEVELS[n];
}
function augDmgMul(src, dst) {
  let m = 1;
  if (dst.av !== null) m *= 1 - dst.av.dr;
  if (src === null || src.av === null || !dst.isChamp || src === dst) return m;
  const v = src.av;
  let b = v.dmg + v.snow * Math.min(10, src.augKills);
  if (v.exec > 0 && dst.hp < dst.maxHp * 0.3) b += v.exec;
  if (v.giant > 0 && dst.maxHp > src.maxHp) b += Math.min(v.giant, (dst.maxHp - src.maxHp) / src.maxHp * 0.6);
  return m * (1 + b);
}
function augOnHit(src, dst, a) {
  const d = dst.av;
  if (d !== null && d.guard > 0 && dst.hp > 0 && dst.hp < dst.maxHp * 0.35 && gameTime >= dst.augGuardAt) {
    dst.augGuardAt = gameTime + 60;
    const amt = 120 + dst.level * 22;
    if (amt > dst.shield) { dst.shield = amt; dst.shieldT = 3; }
    ringFx(dst.x, dst.z, 0.5, 2.4, 0xf0c860, 0.5);
  }
  if (augBusy || src === null || src.av === null || !dst.isChamp || src === dst || !src.alive) return;
  const v = src.av;
  if (v.vamp > 0) src.hp = Math.min(src.maxHp, src.hp + a * v.vamp * (src.cutUntil > gameTime ? 0.6 : 1));
  if (v.slow > 0) { dst.slowT = Math.max(dst.slowT, 1); dst.slowAmt = Math.max(dst.slowAmt, v.slow); }
  if (v.burn > 0) { dst.burnT = 3; dst.burnBy = src; }
}
function augRevive(u) {
  if (u.av === null || u.av.revive <= 0 || gameTime < u.augReviveAt) return false;
  u.augReviveAt = gameTime + 120;
  u.hp = u.maxHp * 0.4;
  u.invulT = 1.5;
  u.stunT = 0;
  u.slowT = 0;
  u.slowAmt = 0;
  u.burnT = 0;
  ringFx(u.x, u.z, 0.5, 4, 0xffa040, 0.8);
  discFx(u.x, 1.2, u.z, 0.5, 3, 0xffa040, 0.6);
  return true;
}
function augKill(u) {
  if (u.av === null) return;
  u.augKills++;
  if (u.av.reset > 0) for (let i = 0; i < 4; i++) if (u.cd[i] > 0) u.cd[i] *= 1 - u.av.reset;
}
function augTick(u, dt) {
  if (u.burnT > 0) {
    u.burnT -= dt;
    u.burnAcc += dt;
    if (u.burnAcc >= 0.5 && u.burnBy !== null) {
      u.burnAcc = 0;
      augBusy = true;
      damage(u.burnBy, u, 8 + u.burnBy.level * 3, 1);
      augBusy = false;
    }
  }
  if (u.av === null) return;
  if (u.av.sumCd > 0) {
    const extra = dt * (1 / (1 - u.av.sumCd) - 1);
    for (let i = 0; i < u.sumCd.length; i++) if (u.sumCd[i] > 0) u.sumCd[i] = Math.max(0, u.sumCd[i] - extra);
  }
  if (!u.alive || u.av.bolt <= 0) return;
  u.augBoltT -= dt;
  if (u.augBoltT > 0) return;
  const e = pickNear(u, u.x, u.z, 6, null);
  if (!e) return;
  u.augBoltT = u.av.bolt > 1 ? 2.5 : 5;
  beamFx(e.x, e.z - 0.1, 7, e.x, e.z);
  sparkBurst(e.x, 1, e.z, 10, 3, 2, 0xd8c8ff, 0.4);
  augBusy = true;
  damage(u, e, (u.av.bolt > 1 ? 60 : 40) + u.level * (u.av.bolt > 1 ? 10 : 7), 1);
  augBusy = false;
}
const augEl = document.getElementById('augPick');
const augRow = document.getElementById('augRow');
const augBar = document.getElementById('augBar');
let augShown = null;
let augSaved = null;
function augStart() {
  if (!augMode) return;
  augTiers = [];
  for (let i = 0; i < AUG_LEVELS.length; i++) {
    const r = Math.random();
    augTiers.push(r < 0.4 ? 0 : (r < 0.8 ? 1 : 2));
  }
  augBar.style.display = 'flex';
  augUpdate();
  augPause = augShown !== null;
}
function augShow() {
  const round = player.augs.length;
  const tier = augTiers[round];
  if (augSaved === null || augSaved.round !== round) {
    const list = [];
    for (let i = 0; i < 3; i++) list.push(augOffer(player, round, list));
    augSaved = { round: round, cards: list, used: list.slice(), rolled: [false, false, false] };
  }
  const saved = augSaved;
  augShown = saved;
  document.getElementById('augTitle').textContent = AUG_TIER[tier] + ' 특훈 선택';
  document.getElementById('augTitle').style.color = AUG_COLOR[tier];
  augRow.textContent = '';
  saved.cards.forEach(function (first, idx) {
    let cur = first;
    const box = document.createElement('div');
    box.className = 'augCard';
    box.style.borderColor = AUG_COLOR[tier];
    const name = document.createElement('b');
    const desc = document.createElement('span');
    const pick = document.createElement('button');
    const roll = document.createElement('button');
    const draw = function () { name.textContent = cur.n; desc.textContent = cur.d; };
    pick.textContent = '선택';
    pick.className = 'augGo';
    roll.textContent = '🎲 다시 뽑기';
    pick.addEventListener('click', function () {
      augTake(player, cur);
      augSaved = null;
      augClose();
      augRender();
      refreshStats();
      augPause = false;
    });
    roll.addEventListener('click', function () {
      const next = augOffer(player, round, saved.used);
      if (!next) return;
      cur = next;
      saved.cards[idx] = next;
      saved.used.push(next);
      saved.rolled[idx] = true;
      roll.disabled = true;
      draw();
    });
    draw();
    roll.disabled = saved.rolled[idx];
    box.appendChild(name);
    box.appendChild(desc);
    box.appendChild(pick);
    box.appendChild(roll);
    augRow.appendChild(box);
  });
  augEl.style.display = 'flex';
}
function augClose() {
  augShown = null;
  augEl.style.display = 'none';
}
function augRender() {
  augBar.textContent = '';
  player.augs.forEach(function (a) {
    const chip = document.createElement('button');
    let tier = 0;
    for (let i = 0; i < 3; i++) if (AUGS[i].indexOf(a) >= 0) tier = i;
    chip.textContent = a.n;
    chip.style.borderColor = AUG_COLOR[tier];
    chip.addEventListener('click', function () { showMsg(a.n + ' · ' + a.d); });
    augBar.appendChild(chip);
  });
}
function augUpdate() {
  if (!augMode || augTiers === null) return;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c === player || !augPending(c) || (c.augs.length > 0 && c.alive)) continue;
    const offers = [];
    for (let k = 0; k < 3; k++) offers.push(augOffer(c, c.augs.length, offers));
    augTake(c, offers[(Math.random() * 3) | 0]);
  }
  const can = augPending(player) && (player.augs.length === 0 || !player.alive);
  if (can && augShown === null) augShow();
  else if (!can && augShown !== null) augClose();
}
['pointerdown', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'contextmenu', 'wheel'].forEach(function (t) {
  augEl.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'contextmenu') e.preventDefault(); });
  augBar.addEventListener(t, function (e) { e.stopPropagation(); });
});
