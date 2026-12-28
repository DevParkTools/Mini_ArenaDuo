'use strict';
function clampZ(z) { return z < -HALF_Z ? -HALF_Z : (z > HALF_Z ? HALF_Z : z); }
function clampUnit(u) { u.x = clampX(u.x); u.z = clampZ(u.z); }
function newUnit(kind, team, x, z, mesh) {
  const u = {
    id: uid++, kind: kind, team: team,
    isChamp: Object.prototype.hasOwnProperty.call(DEFS, kind),
    tauntT: 0, recFx: 0, colR: 0, airMax: 0, asMul: 1, crit: 0, rPenT: 0, recallT: 0, sup: false, tStk: 0, tStkUntil: 0, tStkTarget: null, isStruct: kind === 'tower' || kind === 'nexus' || kind === 'inhib',
    x: x, z: z, y: 0, yaw: team === 0 ? Math.PI / 2 : -Math.PI / 2,
    hp: 1, maxHp: 1, mp: 0, maxMp: 0, ad: 0, ap: 0, armor: 0, mr: 0,
    range: 1.5, period: 1.4, windup: 0.25, speed: 3.3, radius: 0.5, regen: 0, acquire: 6,
    atkCd: 0, windT: 0, windTarget: null,
    alive: true, targetable: true, mesh: mesh, order: 0, mx: x, mz: z, target: null, moving: false,
    stunT: 0, airT: 0, airY: 0, slowT: 0, slowAmt: 0, shield: 0, shieldT: 0, lockT: 0, invulT: 0,
    dashT: 0, dvx: 0, dvz: 0, dashKind: 0, dashSoldier: null, dtx: 0, dtz: 0, forceT: 0, fvx: 0, fvz: 0,
    speedBoostT: 0, speedBoost: 0, augs: [], av: null, augKills: 0, augRng: 0, augGuardAt: 0, augReviveAt: 0, augBoltT: 0, burnT: 0, burnAcc: 0, burnBy: null, dr: 0, drT: 0, luxT: 0, luxBy: null, dawnT: 0, dawnBy: null,
    level: 1, xp: 0, kills: 0, deaths: 0, assists: 0, cs: 0, respawnT: 0, respawnMax: 1, cid: 0, dmgTs: null, bush: -1, revealT: -99, temp: false, life: 0, twin: false, dmgT: -99, spawnZ: 0, ruin: null, unlocked: false, lastHitBy: null, lastHitT: 0, recDone: [], cdr: 0, apen: 0, gw: false, cutUntil: 0, sbT: 0, sbTarget: null, diving: false, aiZ: 0, aiZt: 0, ls: 0, buyLog: [], streak: 0, mkN: 0, mkT: -99, mkRep: 0, cheat: false, pCd: 0, sigil: null, sigilT: 0, hinted: false, occ: null, owner: null, ruinOf: null, buildT: 0,
    retreating: false, retreatEnd: 0, backing: false, backEnd: 0, pasT: 0, axQT: 0, axQN: 0, axQDx: 0, axQDz: 1, axRT: 0, axMsT: 0, axFxT: 0, axBig: false, fearT: 0, fearX: 0, fearZ: 0, shopT: 0, cd: [0, 0, 0, 0], sumCd: [0, 0, 0], sp: ['heal', 'flash'], exT: 0, ghT: 0, aiEqT: 0, aiEqX: 0, aiEqZ: 0, aiMode: 0, aiModeT: 0, igT: 0, igAcc: 0, igDmg: 0, igSrc: null, buffT: 0, aiT: Math.random() * 0.2, aiState: 0,
    fxT: 0, nash: false, ie: false, comboR: false, dOut: 0, dOutC: 0, dIn: 0, bigQ: false, humAt: 0, spQ: -1, spT: null, spUntil: 0, spLx: 0, spLz: 0, eMarkT: 0, eMarkD: 8, eMarkBy: null, eqLast: -99, comboT: null, comboEnd: 0, qStamp: 0, tStamp: 0, eStamp: 0, qStacks: 0, qStackT: 0,
    sl: [0, 0, 0, 0], skillPts: 0, gold: 0, aggroT: 0, aggroTarget: null, airH: 0, eGot: false, aggroSoft: false, aggroSol: false, hitTower: false, hitMinT: -99, hitMinTeam: -1, hitMinX: 0, hitMinZ: 0, retT: 0, mpRegen: 0, rT: 0, rFx: 0, rHitN: 0, rHit: [null, null, null, null, null, null, null, null], wCharges: 2, wRecharge: 0, eqQueued: false, eStk: 0, eStkT: 0, animT: 0, animKind: 0, animDur: 0.3, barW: 40, headY: 1.6, next: null, unlocks: null, req: 0, arcH: 0, forceTot: 1, items: null, buyIdx: 0, buyList: null,
    name: '', def: null
  };
  units.push(u);
  return u;
}
function recalc(u) {
  const d = u.def;
  const L = u.level - 1;
  u.maxHp = d.hp + d.hpg * L;
  u.ad = d.ad + d.adg * L;
  u.ap = d.ap + d.apg * L;
  u.armor = d.armor + d.arg * L;
  u.mr = d.mr + d.mrg * L + (u.kind === "yasuo" ? 15 : 0);
  u.maxMp = d.mana ? d.mp + d.mpg * L : 100;
  if (u.ex && u.ex.souls) { u.armor += u.ex.souls; u.ap += u.ex.souls; }
  u.regen = d.regen + d.regg * L;
  u.mpRegen = d.mpr + d.mprg * L;
  let bAs = 0;
  let bCr = 0;
  let bLs = 0;
  let bCd = 0;
  let bPen = 0;
  let hasGw = false;
  const oldQ = u.kind === 'yasuo' && u.cd[0] > 0 ? skCd(u, 0) : 0;
  const av = u.av;
  u.range -= u.augRng;
  u.augRng = 0;
  u.speed = d.speed;
  if (u.items !== null) {
    for (let i = 0; i < 6; i++) {
      const k = u.items[i];
      if (k < 0) continue;
      const it = ITEMS[k];
      bAs += it.as;
      bCr += it.cr;
      bLs += it.ls || 0;
      bCd += it.cdr || 0;
      bPen += it.apen || 0;
      if (it.gw) hasGw = true;
      u.mr += it.mr || 0;
      u.ad += it.ad;
      u.ap += it.ap;
      u.armor += it.ar;
      u.maxHp += it.hp;
      u.speed += it.ms;
    }
  }
  if (av !== null) {
    u.ad += av.ad;
    u.ap += av.ap;
    u.armor += av.ar;
    u.mr += av.mr;
    u.maxHp += av.hp;
    bAs += av.as;
    bCr += av.cr;
    bLs += av.ls;
    bCd += av.cdr;
  }
  if (u.cheat) bAs += 1;
  if (urf) { bAs += 0.5; u.speed *= 1.2; }
  u.asMul = (1 + d.asg * L) * (1 + bAs);
  u.period = 1 / (d.as * u.asMul);
  u.ls = bLs;
  u.cdr = Math.min(0.4, bCd);
  u.apen = Math.min(0.5, bPen);
  u.gw = hasGw;
  u.nash = u.items.indexOf(23) >= 0;
  u.ie = u.items.indexOf(24) >= 0;
  if (EXT[u.kind] && EXT[u.kind].stats) EXT[u.kind].stats(u);
  if (av !== null) {
    u.maxHp *= 1 + av.hpPct;
    u.ad *= 1 + av.adPct;
    u.ap *= 1 + av.apPct;
    u.speed *= 1 + av.ms + (av.snipe && u.def.range <= 2.5 ? 0.15 : 0);
    u.cdr = Math.min(0.65, u.cdr + av.cdrX);
    if (av.snipe && u.def.range > 2.5) { u.augRng = 1.5; u.range += 1.5; }
  }
  if (oldQ > 0) u.cd[0] = u.cd[0] * skCd(u, 0) / oldQ;
  const rawCr = bCr * (u.kind === 'yasuo' ? 2 : 1);
  u.crit = Math.min(1, rawCr);
  if (u.kind === 'yasuo' && rawCr > 1) u.ad += (rawCr - 1) * 50;
  if (u.kind === 'aatrox' && u.axRT > 0) u.ad *= 1 + AX_R_AD[rk(u, 3) - 1];
}
const ICONS = {
'🗡️': '<defs><linearGradient id="iyq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16405e"/><stop offset="1" stop-color="#07121f"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iyq)"/><path d="M2 44L46 4 40 22z" fill="#5fd0ff" opacity=".45"/><path d="M6 40L40 8l2 6L12 44z" fill="#f4fbff" stroke="#6fb8e0" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 33l8 8-6 4-6-6z" fill="#c8aa6e" stroke="#5a3d08" stroke-width="1.5" stroke-linejoin="round"/><path d="M26 6l10 2 2 10" fill="none" stroke="#bff0ff" stroke-width="2" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#9fe6ff" stroke-width="2"/>',
'🌬️': '<defs><linearGradient id="iyw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16405e"/><stop offset="1" stop-color="#07121f"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iyw)"/><path d="M24 3Q38 24 24 45Q31 24 24 3z" fill="#d6f3ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M3 15h18M3 24h16M3 33h18" stroke="#8fd8ff" stroke-width="3" stroke-linecap="round"/><path d="M33 12q8 0 9-5M34 24h9M33 36q8 0 9 5" fill="none" stroke="#bfeaff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#9fe6ff" stroke-width="2"/>',
'💨': '<defs><linearGradient id="iye" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16405e"/><stop offset="1" stop-color="#07121f"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iye)"/><path d="M4 38L34 10" stroke="#5fd0ff" stroke-width="6" stroke-linecap="round" opacity=".5"/><path d="M6 40L40 8" stroke="#f4fbff" stroke-width="3.5" stroke-linecap="round"/><path d="M14 44L44 18" stroke="#9fe6ff" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="14" r="7" fill="none" stroke="#e8fbff" stroke-width="2.5"/><path d="M33 14q5-6 10 0" fill="none" stroke="#9fe6ff" stroke-width="2"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#9fe6ff" stroke-width="2"/>',
'⚡': '<defs><linearGradient id="iyr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16405e"/><stop offset="1" stop-color="#07121f"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iyr)"/><circle cx="24" cy="38" r="9" fill="#5fd0ff" opacity=".45"/><path d="M24 2v26" stroke="#e8fbff" stroke-width="4" stroke-linecap="round"/><path d="M19 10h10" stroke="#c8aa6e" stroke-width="3" stroke-linecap="round"/><path d="M30 4L16 24h9l-5 16 16-22h-9z" fill="#bff6ff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 40h32M12 44h24" stroke="#8fd8ff" stroke-width="2.5" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#9fe6ff" stroke-width="2"/>',
'🌪️': '<defs><linearGradient id="iaq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset="1" stop-color="#14202a"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iaq)"/><path d="M7 11h34M11 19h27M15 27h20M19 35h12" stroke="#f3d27a" stroke-width="4.5" stroke-linecap="round"/><path d="M36 28l8 12-12-4z" fill="#fff3c4" stroke="#8a6a1a" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 40l8-6M12 44l8-5" stroke="#ffe9a0" stroke-width="2.5" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ffd75a" stroke-width="2"/>',
'🗿': '<defs><linearGradient id="iaw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset="1" stop-color="#14202a"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iaw)"/><path d="M3 44q8-14 21-14t21 14z" fill="#e0b84a" stroke="#6b4e12" stroke-width="2"/><path d="M24 4v28" stroke="#8c6d2c" stroke-width="3.5" stroke-linecap="round"/><path d="M24 2l-5 9h10z" fill="#fff0b0" stroke="#a88a3a" stroke-width="1.5" stroke-linejoin="round"/><circle cx="24" cy="21" r="5.5" fill="#f3d27a" stroke="#6b4e12" stroke-width="2"/><path d="M14 40q10-6 20 0" fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ffd75a" stroke-width="2"/>',
'🦅': '<defs><linearGradient id="iae" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset="1" stop-color="#14202a"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iae)"/><path d="M24 8l5 9 14-6-7 14-9 2 3 10-6-6-6 6 3-10-9-2-7-14 14 6z" fill="#f3d27a" stroke="#6b4e12" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="23" r="4" fill="#fff0b0" stroke="#6b4e12" stroke-width="1.5"/><path d="M4 41h12M32 41h12" stroke="#ffe9a0" stroke-width="2.5" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ffd75a" stroke-width="2"/>',
'🛡️': '<defs><linearGradient id="iar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset="1" stop-color="#14202a"/></linearGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#iar)"/><path d="M5 44V18M43 44V18M13 44V12M35 44V12M21 44V8M27 44V8" stroke="#8c6d2c" stroke-width="2.5" stroke-linecap="round"/><path d="M5 18l-2-6 4 0zM43 18l2-6-4 0zM13 12l-2-6 4 0zM35 12l-2-6 4 0zM21 8l-2-6 4 0zM27 8l2-6 4 0z" fill="#fff0b0"/><path d="M2 42h44" stroke="#f3d27a" stroke-width="5" stroke-linecap="round"/><path d="M14 36q10-10 20 0" fill="none" stroke="#ffe9a0" stroke-width="3" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ffd75a" stroke-width="2"/>',
'💚': '<defs><radialGradient id="ish" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#2f9a52"/><stop offset="1" stop-color="#06200f"/></radialGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#ish)"/><circle cx="24" cy="24" r="16" fill="#7dffa0" opacity=".25"/><path d="M19 7h10v12h12v10H29v12H19V29H7V19h12z" fill="#eafff0" stroke="#1ea84e" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 14h4v8h8v4h-8v8h-4v-8h-8v-4h8z" fill="#5fe08a"/><path d="M8 9l1.2 2.8 2.8 1.2-2.8 1.2L8 17l-1.2-2.8L4 13l2.8-1.2zM39 33l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#d9ffe4"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#8cf0aa" stroke-width="2"/>',
'✨': '<defs><radialGradient id="isf" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#3a6ad0"/><stop offset="1" stop-color="#0a1230"/></radialGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#isf)"/><path d="M2 32h14M4 25h10M2 18h12" stroke="#9fe0ff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><path d="M30 3L16 26h10l-4 19 20-26H31l5-16z" fill="#ffe27a" stroke="#fff7cf" stroke-width="2" stroke-linejoin="round"/><circle cx="34" cy="34" r="9" fill="none" stroke="#bfe9ff" stroke-width="2.5" opacity=".8"/><path d="M38 8l1.2 2.8 2.8 1.2-2.8 1.2L38 16l-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fff"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ffe27a" stroke-width="2"/>',
'❄️': '<defs><radialGradient id="gs1" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7fb4e6"/></radialGradient></defs><circle cx="24" cy="24" r="21" fill="#0d2038" stroke="#8fd0ff" stroke-width="2"/><path d="M2 14h12M4 22h9M2 30h11" stroke="#8fd0ff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><circle cx="29" cy="24" r="13" fill="url(#gs1)" stroke="#5f9fd6" stroke-width="2"/><path d="M29 14v20M20.3 19l17.4 10M20.3 29l17.4-10" stroke="#4a8fd0" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="24" r="2.5" fill="#4a8fd0"/><path d="M24 17l5 3 5-3M24 31l5-3 5 3" fill="none" stroke="#7fb4e6" stroke-width="1.5" stroke-linecap="round"/>',
'👢': '<path d="M15 5h15v19l13 8v11H8V31h7z" fill="#b98a4a" stroke="#5a3d12" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 12h15" stroke="#e0b878" stroke-width="3"/>',
'P_YA': '<rect width="48" height="48" fill="#12463e"/><path d="M10 18h20a6 6 0 1 0-6-6" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/><path d="M8 26h28a5 5 0 1 1-5 5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/><path d="M12 34h12" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/>',
'P_AZ': '<rect width="48" height="48" fill="#242a5c"/><path d="M16 42h16l-3-22h-10z" fill="#9aa3d8"/><path d="M24.0 3.0L26.6 9.4L33.5 9.9L28.3 14.4L29.9 21.1L24.0 17.5L18.1 21.1L19.7 14.4L14.5 9.9L21.4 9.4Z" fill="#ffe39a"/>',
'P_AX': '<rect width="48" height="48" fill="#3a4256"/><path d="M24 5l11 15-11 23-11-23z" fill="#8fd4ff"/><path d="M13 20h22M24 5v38" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#eaf8ff" stroke-width="2"/>',
'K_YQ': '<rect width="48" height="48" fill="#12463e"/><path d="M9 39L37 11" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="5"/><path d="M30 9h9v9" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="4"/><path d="M10 26c4-8 10-13 18-15" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#7fe8c8" stroke-width="3"/>',
'K_YW': '<rect width="48" height="48" fill="#12463e"/><path d="M13 7c10 9 10 25 0 34" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/><path d="M24 10c8 8 8 20 0 28" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/><path d="M34 14c5 6 5 14 0 20" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#bff5e6" stroke-width="4"/>',
'K_YE': '<rect width="48" height="48" fill="#12463e"/><path d="M10 38L36 12" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="5"/><path d="M26 11h11v11" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="4"/><path d="M7 24l10-6M14 42l12-7" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#7fe8c8" stroke-width="3"/>',
'K_YR': '<rect width="48" height="48" fill="#12463e"/><path d="M24 5v30" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="6"/><path d="M14 27l10 12 10-12" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#f2fbff" stroke-width="5"/><path d="M8 43h32" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#7fe8c8" stroke-width="4"/>',
'K_AQ': '<rect width="48" height="48" fill="#242a5c"/><path d="M6 36l18-16M14 42l18-16" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#8f9cff" stroke-width="4"/><path d="M33.0 4.0L35.9 11.0L43.5 11.6L37.7 16.5L39.5 23.9L33.0 19.9L26.5 23.9L28.3 16.5L22.5 11.6L30.1 11.0Z" fill="#ffe39a"/>',
'K_AW': '<rect width="48" height="48" fill="#242a5c"/><path d="M24 17a6 6 0 1 1-.1 0zM13 42c1-12 6-16 11-16s10 4 11 16z" fill="#c7cdf5"/><path d="M37.0 4.0L38.9 8.5L43.7 8.8L40.0 12.0L41.1 16.7L37.0 14.2L32.9 16.7L34.0 12.0L30.3 8.8L35.1 8.5Z" fill="#ffe39a"/><path d="M11.0 9.0L12.3 12.2L15.8 12.5L13.1 14.7L13.9 18.0L11.0 16.2L8.1 18.0L8.9 14.7L6.2 12.5L9.7 12.2Z" fill="#ffe39a"/>',
'K_AE': '<rect width="48" height="48" fill="#242a5c"/><path d="M8 40C14 18 24 12 36 14" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#8f9cff" stroke-width="4"/><path d="M29 7l9 7-8 9" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#ffe39a" stroke-width="4"/><path d="M13.0 26.0L14.9 30.5L19.7 30.8L16.0 34.0L17.1 38.7L13.0 36.1L8.9 38.7L10.0 34.0L6.3 30.8L11.1 30.5Z" fill="#ffe39a"/>',
'K_AR': '<rect width="48" height="48" fill="#242a5c"/><path d="M8 40V16M19 40V12M30 40V12M41 40V16" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#8f9cff" stroke-width="5"/><path d="M19.0 4.0L20.3 7.2L23.8 7.5L21.1 9.7L21.9 13.0L19.0 11.2L16.1 13.0L16.9 9.7L14.2 7.5L17.7 7.2Z" fill="#ffe39a"/><path d="M30.0 4.0L31.3 7.2L34.8 7.5L32.1 9.7L32.9 13.0L30.0 11.2L27.1 13.0L27.9 9.7L25.2 7.5L28.7 7.2Z" fill="#ffe39a"/>',
'K_GQ': '<rect width="48" height="48" fill="#3a4256"/><path d="M10 40L27 23" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#c9a15a" stroke-width="5"/><path d="M24 12l8-8 12 12-8 8z" fill="#aeb9ca"/><path d="M30 34l6 8M38 30l6 4" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#8fd4ff" stroke-width="3"/>',
'K_GW': '<rect width="48" height="48" fill="#3a4256"/><path d="M9 39l9-9M20 28l8-8" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#8fd4ff" stroke-width="7"/><path d="M31 5l11 4 1 11-9 3-7-8z" fill="#8fd4ff"/><path d="M9 39l9-9M20 28l8-8" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#3a4256" stroke-width="2"/>',
'K_GE': '<rect width="48" height="48" fill="#3a4256"/><path d="M20 24l14-16-3 13h12L27 40l4-13z" fill="#8fd4ff"/><path d="M5 18h11M4 27h10M8 36h9" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#eaf8ff" stroke-width="3"/>',
'K_GR': '<rect width="48" height="48" fill="#3a4256"/><path d="M24 6l7 16-7 20-7-20z" fill="#eaf8ff"/><path d="M9 18l7 9-3 13-7-12zM39 18l-7 9 3 13 7-12z" fill="#8fd4ff"/>',
'⚔️': '<path d="M10 38L35 6l5 4-26 32z" fill="#e4ecf5" stroke="#6b7d92" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 36l9 4M8 42l-2-8" stroke="#c8aa6e" stroke-width="3.5" stroke-linecap="round"/>',
'🪄': '<line x1="10" y1="41" x2="33" y2="14" stroke="#8a5cd6" stroke-width="5" stroke-linecap="round"/><circle cx="35" cy="12" r="8" fill="#d6b8ff" stroke="#fff" stroke-width="2.5"/><path d="M35 6v12M29 12h12" stroke="#fff" stroke-width="2" opacity=".8"/>',
'🦺': '<path d="M14 5l10 5 10-5 9 9-6 6v23H11V20l-6-6z" fill="#8aa1bd" stroke="#33465e" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 10v30" stroke="#33465e" stroke-width="2"/>',
'💎': '<path d="M24 3l15 13-15 29L9 16z" fill="#ff6b6b" stroke="#ffd0d0" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 16h30M24 3v42" stroke="#ffd0d0" stroke-width="1.8" opacity=".7"/>',
'🌩️': '<path d="M27 3L10 26h11l-4 19 20-27H26z" fill="#ffb347" stroke="#fff0c8" stroke-width="2" stroke-linejoin="round"/><path d="M4 14h8M2 24h6M4 34h8" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>',
'🎯': '<circle cx="24" cy="24" r="18" fill="#2a1520" stroke="#ff6b6b" stroke-width="3"/><circle cx="24" cy="24" r="10" fill="none" stroke="#ffd0d0" stroke-width="3"/><circle cx="24" cy="24" r="3.5" fill="#ff6b6b"/><path d="M24 2v8M24 38v8M2 24h8M38 24h8" stroke="#ffd0d0" stroke-width="2.5"/>',
'🩸': '<path d="M24 4C16 17 9 24 9 31a15 15 0 0030 0c0-7-7-14-15-27z" fill="#d6283a" stroke="#ffb3bb" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 31a7 7 0 007 7" fill="none" stroke="#ffd0d6" stroke-width="3" stroke-linecap="round"/>',
'🧥': '<path d="M17 5h14l11 12-5 26H11L6 17z" fill="#5a7fd6" stroke="#cfe0ff" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 5v38" stroke="#cfe0ff" stroke-width="2" opacity=".7"/>',
'⏳': '<path d="M12 4h24M12 44h24M14 4c0 12 10 14 10 20s-10 8-10 20M34 4c0 12-10 14-10 20s10 8 10 20" fill="none" stroke="#f3d27a" stroke-width="3.5" stroke-linecap="round"/><path d="M18 40h12l-6-8z" fill="#f3d27a"/>',
'👟': '<path d="M14 6h14v18l14 8v11H6V32h8z" fill="#d65a4a" stroke="#4d1a14" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 14h14" stroke="#ffb8a8" stroke-width="3"/><path d="M30 36h10" stroke="#ffe27a" stroke-width="3"/>',
'🥾': '<path d="M14 6h14v18l14 8v11H6V32h8z" fill="#7a5cd6" stroke="#26144d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="21" cy="15" r="3.5" fill="#e6d4ff"/><path d="M30 36h10" stroke="#bfa6ff" stroke-width="3"/>',
'🪓': '<line x1="12" y1="42" x2="34" y2="10" stroke="#8c6d2c" stroke-width="5" stroke-linecap="round"/><path d="M24 6q14-2 18 10-12 6-18-4z" fill="#d7dee8" stroke="#6b7d92" stroke-width="2.5" stroke-linejoin="round"/>',
'🔥': '<defs><radialGradient id="isi" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#d4501a"/><stop offset="1" stop-color="#2a0804"/></radialGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#isi)"/><path d="M24 3c3 9 14 13 14 26a14 14 0 01-28 0c0-6 3-10 7-14 0 5 2 8 5 9-2-8-1-14 2-21z" fill="#ff8a1f" stroke="#ffd09a" stroke-width="2" stroke-linejoin="round"/><path d="M24 22c5 5 8 9 8 14a8 8 0 01-16 0c0-4 4-7 8-14z" fill="#ffe27a"/><path d="M24 32c2 2 3 4 3 6a3 3 0 01-6 0c0-2 1-3 3-6z" fill="#fff"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#ff9a5a" stroke-width="2"/>',
'😮': '<defs><radialGradient id="ise" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#5a3aa8"/><stop offset="1" stop-color="#120a28"/></radialGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#ise)"/><circle cx="24" cy="24" r="15" fill="#2a1a52" stroke="#d8c8ff" stroke-width="2.5"/><path d="M14 20l8 3M34 20l-8 3" stroke="#f1eaff" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="32" rx="4" ry="4.5" fill="#0c0618" stroke="#f1eaff" stroke-width="2"/><path d="M36 10q3 4 0 7q-3-3 0-7z" fill="#9fe0ff"/><path d="M24 42l-5-5h10z" fill="#b8a0ff"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#c8b8f0" stroke-width="2"/>',
'👻': '<defs><radialGradient id="isg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#4a8ad0"/><stop offset="1" stop-color="#081428"/></radialGradient></defs><rect x="1" y="1" width="46" height="46" rx="4" fill="url(#isg)"/><path d="M2 20h9M4 27h7M2 34h8" stroke="#9fe0ff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><path d="M13 42V21a11 11 0 0122 0v21l-3.7-3.5-3.8 3.5-3.8-3.5-3.7 3.5-3.7-3.5z" fill="#f4fbff" stroke="#6fb8e0" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20.5" cy="22" rx="2.2" ry="3" fill="#143a66"/><ellipse cx="28.5" cy="22" rx="2.2" ry="3" fill="#143a66"/><path d="M21 29q3 2.5 6 0" fill="none" stroke="#143a66" stroke-width="2" stroke-linecap="round"/><rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="none" stroke="#8fd0ff" stroke-width="2"/>',
'♾️': '<defs><linearGradient id="gie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#d6a636"/></linearGradient></defs><path d="M8 40L33 7l8 3 2 8-28 26z" fill="url(#gie)" stroke="#6b4e12" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 41l7-2-5-5z" fill="#8a5a1a"/><path d="M14 34c-4-3-8 1-4 5M30 14c3-4 8-1 5 4" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="26" cy="20" r="3" fill="#ff5a5a" stroke="#5a1a1a" stroke-width="1.5"/>',
'🦷': '<defs><linearGradient id="gn1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f0ff"/><stop offset="1" stop-color="#9a7ad8"/></linearGradient></defs><path d="M9 8c6-4 24-4 30 0 3 8-1 14-5 18-2 5-3 12-6 15-3-3-4-8-4-14 0 6-1 11-4 14-3-3-4-10-6-15-4-4-8-10-5-18z" fill="url(#gn1)" stroke="#4a2a8a" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 12q8-3 16 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="24" cy="20" r="4" fill="#7fe8ff" stroke="#2a1a6a" stroke-width="1.5"/>',
'D0': '<path d="M24 5C13 8 7 18 9 31c9 2 17-2 21-10 3 6 1 14-6 22 12-2 19-12 16-26-5 4-8 4-11 2 1-6-1-11-5-14z" fill="#7fe08a" stroke="#1c5a2a" stroke-width="2.5" stroke-linejoin="round"/>',
'D1': '<path d="M24 4l17 6v13c0 11-8 17-17 21-9-4-17-10-17-21V10z" fill="#6fb2ff" stroke="#173a6e" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 21l9 7 9-7M15 29l9 7 9-7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
'D2': '<path d="M24 4c11 0 18 8 18 18 0 6-3 10-6 12v8H12v-8c-3-2-6-6-6-12C6 12 13 4 24 4z" fill="#f2f2f2" stroke="#4a1018" stroke-width="2.5" stroke-linejoin="round"/><circle cx="16.5" cy="22" r="4.5" fill="#d6283a"/><circle cx="31.5" cy="22" r="4.5" fill="#d6283a"/><path d="M24 28l-3 6h6zM18 42v-5M24 42v-5M30 42v-5" stroke="#4a1018" stroke-width="2.5" stroke-linecap="round" fill="#4a1018"/>',
'D3': '<defs><radialGradient id="gx1" cx="50%" cy="78%" r="72%"><stop offset="0" stop-color="#fff4a8"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#b3141c"/></radialGradient></defs><path d="M24 2c2 9 12 13 12 25a12 12 0 01-24 0c0-5 3-8 5-11 1 4 3 6 5 6 0-7-1-13 2-20z" fill="url(#gx1)" stroke="#5a0a10" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 44a6 6 0 01-6-6c0-5 6-7 6-13 3 3 6 7 6 13a6 6 0 01-6 6z" fill="#fff4a8" opacity=".9"/>',
'🔪': '<path d="M8 42L36 6l5 5-27 33z" fill="#e0e6ee" stroke="#6b7d92" stroke-width="2.5" stroke-linejoin="round"/><path d="M5 44l9-4-4-4z" fill="#9b3a3a" stroke="#4d1515" stroke-width="2"/>'
};
const SPELLS = {
  heal: { n: '회복', ic: '💚', cd: 141, d: '체력을 회복하고 잠시 이동 속도가 증가합니다. 주변 아군 챔피언도 50%만큼 회복합니다.' },
  flash: { n: '점멸', ic: '✨', cd: 176, d: '조준한 방향으로 순간이동합니다.' },
  exhaust: { n: '탈진', ic: '😮', cd: 171, d: '사거리 내 적 챔피언을 3초간 40% 둔화시키고 가하는 피해를 35% 줄입니다.' },
  ignite: { n: '점화', ic: '🔥', cd: 106, d: '사거리 내 적 챔피언에게 5초간 70~475의 고정 피해를 주고 치유 효과를 줄입니다.' },
  ghost: { n: '유체화', ic: '👻', cd: 141, d: '10초간 유닛과 충돌하지 않고 레벨에 따라 이동 속도가 24~48% 증가합니다.' }
};
const SP_KEYS = ['heal', 'flash', 'exhaust', 'ignite', 'ghost'];
let spFail = '';
const AIP = [
  { n: '쉬움', ic: 'D0', tick: 0.3, dodge: 0.3, skill: 0.5, dive: 0.8, flash: 0, retreat: 0, heal: 0.35, ignite: false, finish: 0, back: 2200 },
  { n: '보통', ic: 'D1', tick: 0.15, dodge: 0.8, skill: 0.9, dive: 0.55, flash: 0, retreat: 0.2, heal: 0.45, ignite: false, finish: 0, back: 1600 },
  { n: '어려움', ic: 'D2', tick: 0.08, dodge: 1, skill: 1, dive: 0.45, flash: 1, retreat: 0.25, heal: 0.5, ignite: false, finish: 0.3, back: 1300 },
  { n: '익스트림', ic: 'D3', tick: 0.03, dodge: 1, skill: 1, dive: 0.35, flash: 2, retreat: 0.3, heal: 0.55, ignite: true, finish: 0.45, back: 1000 }
];
let AI = AIP[1];
function icn(e) {
  const v = ICONS[e] || EXT_ICONS[e];
  return v ? '<svg class="svgi" viewBox="0 0 48 48" aria-hidden="true">' + v + '</svg>' : e;
}
function mkItem(n, ic, cost, ad, ap, ar, hp, ms, as, cr, d, uniq) { return { n: n, ic: ic, cost: cost, ad: ad, ap: ap, ar: ar, hp: hp, ms: ms, as: as, cr: cr, d: d, uniq: uniq }; }
const ITEMS = [
  Object.assign(mkItem('가죽 장화', '👢', 300, 0, 0, 0, 0, 0.25, 0, 0, '이동 속도 +25 · 신발로 업그레이드 가능', true), { boot: true }),
  mkItem('강철 대검', '⚔️', 1300, 40, 0, 0, 0, 0, 0, 0, '공격력 +40', false),
  mkItem('마력 지팡이', '🪄', 1200, 0, 60, 0, 0, 0, 0, 0, '주문력 +60', false),
  mkItem('철갑 조끼', '🦺', 800, 0, 0, 40, 0, 0, 0, 0, '방어력 +40', false),
  mkItem('붉은 수정', '💎', 800, 0, 0, 0, 300, 0, 0, 0, '체력 +300', false),
  mkItem('쾌속의 단검', '🌩️', 875, 0, 0, 0, 0, 0, 0.35, 0, '공격 속도 +35%', false),
  mkItem('예리한 장갑', '🎯', 1000, 0, 0, 0, 0, 0, 0, 0.25, '치명타 확률 +25% (바람 검객는 2배)', false),
  Object.assign(mkItem('흡혈의 낫', '🩸', 900, 15, 0, 0, 0, 0, 0, 0, '공격력 +15 · 물리 피해 흡혈 +15%', false), { ls: 0.15 }),
  Object.assign(mkItem('푸른 망토', '🧥', 800, 0, 0, 0, 0, 0, 0, 0, '마법 저항력 +40', false), { mr: 40 }),
  Object.assign(mkItem('시간의 모래시계', '⏳', 900, 0, 20, 0, 0, 0, 0, 0, '주문력 +20 · 스킬 쿨타임 감소 15%', true), { cdr: 0.15 }),
  Object.assign(mkItem('파쇄의 도끼', '🪓', 1000, 20, 0, 0, 0, 0, 0, 0, '공격력 +20 · 방어구 관통 20%', true), { apen: 0.2 }),
  Object.assign(mkItem('상처의 단검', '🔪', 900, 15, 0, 0, 0, 0, 0, 0, '공격력 +15 · 적중 시 3초간 치유 효과 40% 감소', true), { gw: true }),
  Object.assign(mkItem('광전사의 신발', '👟', 800, 0, 0, 0, 0, 0.45, 0.3, 0, '이동 속도 +45 · 공격 속도 +30% (가죽 장화 업그레이드)', false), { boot: true, up: true }),
  Object.assign(mkItem('마법사의 신발', '🥾', 800, 0, 20, 0, 0, 0.45, 0, 0, '이동 속도 +45 · 주문력 +20 (가죽 장화 업그레이드)', false), { boot: true, up: true }),
  Object.assign(mkItem('폭풍의 대검', '🗡️', 2675, 55, 0, 0, 0, 0, 0.3, 0, '공격력 +55 · 공격 속도 +30% · 조합: 강철 대검 + 쾌속의 단검', true), { from: [1, 5] }),
  Object.assign(mkItem('심연의 지팡이', '🔮', 2600, 0, 90, 0, 300, 0, 0, 0, '주문력 +90 · 체력 +300 · 조합: 마력 지팡이 + 붉은 수정', true), { from: [2, 4] }),
  Object.assign(mkItem('불멸의 갑주', '🏰', 2300, 0, 0, 55, 450, 0, 0, 0, '방어력 +55 · 체력 +450 · 조합: 철갑 조끼 + 붉은 수정', true), { from: [3, 4] }),
  Object.assign(mkItem('죽음의 춤', '💀', 2825, 50, 0, 35, 0, 0, 0, 0, '공격력 +50 · 방어력 +35 · 물리 피해 흡혈 +15% · 조합: 흡혈의 낫 + 철갑 조끼', true), { from: [7, 3], ls: 0.15 }),
  Object.assign(mkItem('무한의 사격', '🏹', 3200, 30, 0, 0, 0, 0, 0.3, 0.35, '공격력 +30 · 공격 속도 +30% · 치명타 확률 +35% · 조합: 예리한 장갑 + 쾌속의 단검', true), { from: [6, 5] }),
  Object.assign(mkItem('파멸의 쐐기', '🔱', 3100, 75, 0, 0, 0, 0, 0, 0, '공격력 +75 · 방어구 관통 35% · 조합: 파쇄의 도끼 + 강철 대검', true), { from: [10, 1], apen: 0.35 }),
  Object.assign(mkItem('영원의 서', '📘', 3000, 0, 100, 0, 0, 0, 0, 0, '주문력 +100 · 스킬 쿨타임 감소 25% · 조합: 시간의 모래시계 + 마력 지팡이', true), { from: [9, 2], cdr: 0.25 }),
  Object.assign(mkItem('수호자의 외투', '🛡️', 2550, 0, 0, 0, 500, 0, 0, 0, '체력 +500 · 마법 저항력 +60 · 조합: 푸른 망토 + 붉은 수정', true), { from: [8, 4], mr: 60 }),
  Object.assign(mkItem('독사의 송곳니', '🐍', 2600, 40, 0, 0, 0, 0, 0.35, 0, '공격력 +40 · 공격 속도 +35% · 적중 시 치유 효과 감소 · 조합: 상처의 단검 + 쾌속의 단검', true), { from: [11, 5], gw: true }),
  Object.assign(mkItem('내셔의 이빨', '🦷', 3300, 0, 100, 0, 0, 0, 0.5, 0, '주문력 +100 · 공격 속도 +50% · 기본 공격 시 마법 피해 15 + 주문력의 20% · 조합: 마력 지팡이 + 쾌속의 단검', true), { from: [2, 5], nash: true }),
  Object.assign(mkItem('무한의 대검', '♾️', 3400, 70, 0, 0, 0, 0, 0, 0.25, '공격력 +70 · 치명타 확률 +25% · 치명타 피해 +35% · 조합: 강철 대검 + 예리한 장갑', true), { from: [1, 6], ie: true })
];
function canShop(u) { return !u.alive || (u.team === 0 ? u.x < -38.5 - MAP_EXT : u.x > 38.5 + MAP_EXT); }
let curBatch = 0;
let curRecPos = -1;
let buyBatch = 0;
function buyItem(u, k) {
  const it = ITEMS[k];
  let slot = -1;
  let bootSlot = -1;
  let hasBoot = false;
  for (let i = 0; i < 6; i++) {
    const ik = u.items[i];
    if (ik === k && it.uniq) return 2;
    if (ik === 0) bootSlot = i;
    if (ik >= 0 && ITEMS[ik].boot) hasBoot = true;
    if (slot < 0 && ik < 0) slot = i;
  }
  if (k === 0 && (hasBoot || bootSlot >= 0)) return 2;
  if (it.up) {
    if (bootSlot < 0) return 4;
    if (u.gold < it.cost) return 1;
    u.gold -= it.cost;
    u.items[bootSlot] = k;
    recalc(u);
    if (u === player) u.buyLog.push({ k: k, slot: bootSlot, up: true, batch: curBatch, pos: curRecPos });
    return 0;
  }
  if (it.from) {
    const used = [];
    let disc = 0;
    for (let c = 0; c < it.from.length; c++) {
      for (let i = 0; i < 6; i++) {
        if (u.items[i] === it.from[c] && used.indexOf(i) < 0) { used.push(i); disc += ITEMS[it.from[c]].cost; break; }
      }
    }
    const price = it.cost - disc;
    if (u.gold < price) return 1;
    if (used.length === 0 && slot < 0) return 3;
    const target = used.length > 0 ? used[0] : slot;
    const craft = [];
    for (let i = 0; i < used.length; i++) { craft.push({ slot: used[i], k: u.items[used[i]] }); u.items[used[i]] = -1; }
    u.gold -= price;
    u.items[target] = k;
    const oldHp = u.maxHp;
    recalc(u);
    u.hp += u.maxHp - oldHp;
    if (u === player) u.buyLog.push({ k: k, slot: target, up: false, batch: curBatch, pos: curRecPos, craft: craft, paid: price });
    return 0;
  }
  if (u.gold < it.cost) return 1;
  if (slot < 0) return 3;
  u.gold -= it.cost;
  u.items[slot] = k;
  const old = u.maxHp;
  recalc(u);
  u.hp += u.maxHp - old;
  if (u === player) u.buyLog.push({ k: k, slot: slot, up: false, batch: curBatch, pos: curRecPos });
  return 0;
}
function undoBuy(u) {
  const log = u.buyLog;
  if (log.length === 0) return false;
  const batch = log[log.length - 1].batch;
  while (log.length > 0 && log[log.length - 1].batch === batch) {
    const e = log.pop();
    if (u.items[e.slot] !== e.k) continue;
    u.gold += e.paid !== undefined ? e.paid : ITEMS[e.k].cost;
    u.items[e.slot] = e.up ? 0 : -1;
    if (e.craft) for (let c = 0; c < e.craft.length; c++) u.items[e.craft[c].slot] = e.craft[c].k;
    if (e.pos >= 0) u.recDone[e.pos] = false;
  }
  recalc(u);
  if (u.hp > u.maxHp) u.hp = u.maxHp;
  return true;
}
function sellItem(u, slot) {
  const k = u.items[slot];
  if (k < 0) return false;
  u.buyLog.length = 0;
  u.gold += (ITEMS[k].cost * 0.7) | 0;
  u.items[slot] = -1;
  recalc(u);
  if (u.hp > u.maxHp) u.hp = u.maxHp;
  return true;
}
const RC_OWN = new Int8Array(ITEMS.length);
const RC_NEED = new Int8Array(ITEMS.length);
function recAdd(k) {
  const it = ITEMS[k];
  RC_OWN[k]++;
  if (it.up) RC_OWN[0]++;
  if (it.from) for (let c = 0; c < it.from.length; c++) recAdd(it.from[c]);
}
function recCount(u) {
  RC_OWN.fill(0);
  for (let i = 0; i < 6; i++) if (u.items[i] >= 0) recAdd(u.items[i]);
}
const REC_OFF = { yasuo: [14, 24, 18, 19], aatrox: [19, 17, 24, 14], azir: [23, 20, 15, 9] };
const REC_BOOT = { yasuo: 12, aatrox: 12, azir: 13 };
const REC_GW = { yasuo: 22, aatrox: 22, azir: -1 };
for (const k in EXT) { REC_OFF[k] = EXT[k].rec; REC_BOOT[k] = EXT[k].ap ? 13 : 12; REC_GW[k] = EXT[k].ap || k === 'warden' ? -1 : 22; }
const recL = new Int16Array(12);
let recN = 0;
function recPush(k) {
  if (k < 0 || recN >= recL.length) return;
  for (let i = 0; i < recN; i++) if (recL[i] === k) return;
  recL[recN++] = k;
}
function buildRec(u) {
  let ad = 0;
  let ap = 0;
  let heal = 0;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c.team === u.team) continue;
    if (c.kind === 'azir' || (EXT[c.kind] && EXT[c.kind].ap)) ap++; else ad++;
    if (c.kind === 'aatrox') heal++;
  }
  const off = REC_OFF[u.kind];
  const main = ad >= ap ? 16 : 21;
  const sub = ad >= ap ? 21 : 16;
  recN = 0;
  recPush(off[0]);
  recPush(REC_BOOT[u.kind]);
  if (heal > 0) recPush(REC_GW[u.kind]);
  recPush(main);
  recPush(off[1]);
  recPush(ad > 0 && ap > 0 ? sub : off[2]);
  recPush(off[2]);
  recPush(off[3]);
  recPush(sub);
}
function recStep(u, k) {
  const it = ITEMS[k];
  if (it.up && RC_OWN[0] === 0) {
    if (u.gold < ITEMS[0].cost + it.cost) return 1;
    const r0 = buyItem(u, 0);
    if (r0 !== 0) return r0;
    recCount(u);
  }
  return buyItem(u, k);
}
function recPart(u, k) {
  const it = ITEMS[k];
  if (it.up) return RC_OWN[0] === 0 && u.gold >= ITEMS[0].cost && buyItem(u, 0) === 0;
  if (!it.from) return false;
  let best = -1;
  for (let c = 0; c < it.from.length; c++) {
    const ck = it.from[c];
    let held = false;
    for (let i = 0; i < 6; i++) if (u.items[i] === ck) { held = true; break; }
    if (held || u.gold < ITEMS[ck].cost) continue;
    if (best < 0 || ITEMS[ck].cost > ITEMS[best].cost) best = ck;
  }
  return best >= 0 && buyItem(u, best) === 0;
}
function recBuy(u) {
  buildRec(u);
  curBatch = ++buyBatch;
  RC_NEED.fill(0);
  let n = 0;
  let poor = false;
  let full = false;
  let stop = false;
  for (let i = 0; i < recN && !stop; i++) {
    const k = recL[i];
    RC_NEED[k]++;
    for (let g = 0; g < 4; g++) {
      recCount(u);
      if (RC_NEED[k] <= RC_OWN[k]) break;
      curRecPos = i;
      const r = recStep(u, k);
      if (r === 0) { n++; continue; }
      if (r === 3) { full = true; stop = true; break; }
      if (r === 1) {
        poor = true;
        if (recPart(u, k)) { n++; continue; }
        stop = true;
      }
      break;
    }
    curRecPos = -1;
  }
  if (poor) {
    recCount(u);
    const b = recL[1];
    curRecPos = 1;
    if (RC_OWN[b] < 1) {
      if (recStep(u, b) === 0) n++;
      else if (RC_OWN[0] === 0 && u.gold >= ITEMS[0].cost && buyItem(u, 0) === 0) n++;
    }
    curRecPos = -1;
  }
  if (n > 0) return n;
  return full ? -4 : (poor ? -2 : -1);
}
function aiShop(u) {
  if (u.gold < ITEMS[0].cost || u.shopT > gameTime) return;
  u.shopT = gameTime + 1.5;
  recBuy(u);
}
const SK_MAX = [5, 5, 5, 3];
const R_LV = [6, 11, 16];
const AZ_ORD = [1, 0, 2];
const YA_ORD = [0, 2, 1];
const AX_ORD = [0, 2, 1];
function rk(u, s) { return u.sl[s] > 0 ? u.sl[s] : 1; }
const AZ_Q = [75, 95, 115, 135, 155];
const AZ_W = [50, 65, 80, 95, 110];
const AZ_E = [70, 110, 150, 190, 230];
const AZ_T = [AZ_Q, AZ_W, AZ_E, null];
function azC(i, r) { return i === 0 ? 0.35 + 0.05 * (r - 1) : (i === 1 ? 0.35 + 0.075 * (r - 1) : 0.6); }
const YA_Q = [20, 45, 70, 95, 120];
const YA_E = [70, 85, 100, 115, 130];
const YA_EC = [10, 9, 8, 7, 6];
const YA_R = [200, 350, 500];
const YA_WW = [3.2, 3.9, 4.6, 5.3, 6.0];
const YA_T = [YA_Q, null, YA_E, YA_R];
function bonusAd(u) { const v = u.ad - u.def.ad - u.def.adg * (u.level - 1); return v > 0 ? v : 0; }
function yaQDmg(u) { return Math.random() < u.crit ? YA_Q[rk(u, 0) - 1] + u.ad * 1.65375 : YA_Q[rk(u, 0) - 1] + u.ad * 1.05; }
function skMul(u, s) { return 1 + (s === 3 ? 0.4 : 0.25) * (rk(u, s) - 1); }
function skCd(u, s) {
  const c = u.def.skills[s].cds[rk(u, s) - 1];
  if (u.kind === 'yasuo' && s === 0) { let red = (u.asMul - 1) / 1.67; if (red > 0.667) red = 0.667; const v = c * (1 - red) * (1 - u.cdr); const w = urf ? v * 0.25 : v; return w < 1.33 ? 1.33 : w; }
  if (u.kind === 'yasuo' && s === 2) return c < 0.5 ? 0.5 : c;
  if (u.kind === 'aatrox' && s === 0 && u.qStacks > 0) return urf ? 0.3 : 0.7;
  const v = c * (1 - u.cdr);
  return urf ? Math.max(0.3, v * 0.2) : v;
}
function skCost(u, s) { return urf ? 0 : u.def.skills[s].costs[rk(u, s) - 1]; }
function wRech(u) { return (12 - 1.5 * (rk(u, 1) - 1)) * (urf ? 0.25 : 1); }
function canLearn(u, s) {
  if (u.skillPts <= 0) return false;
  const r = u.sl[s];
  if (s === 3) return r < 3 && u.level >= R_LV[r];
  return r < SK_MAX[s] && r < Math.ceil(u.level / 2);
}
function learnSkill(u, s) {
  if (!canLearn(u, s)) return false;
  u.sl[s]++;
  u.skillPts--;
  return true;
}
function autoLearn(u) {
  const ord = EXT[u.kind] ? EXT[u.kind].ord : u.kind === 'azir' ? AZ_ORD : (u.kind === 'aatrox' ? AX_ORD : YA_ORD);
  while (u.skillPts > 0) {
    if (learnSkill(u, 3)) continue;
    let pick = -1;
    for (let i = 0; i < 3; i++) {
      if (u.sl[ord[i]] === 0 && canLearn(u, ord[i])) { pick = ord[i]; break; }
    }
    if (pick < 0) {
      for (let i = 0; i < 3; i++) {
        if (canLearn(u, ord[i])) { pick = ord[i]; break; }
      }
    }
    if (pick < 0) break;
    learnSkill(u, pick);
  }
}
function mulAt(s, r) { return 1 + (s === 3 ? 0.4 : 0.25) * (r - 1); }
const SK_BASE = {
  azir: [
    function () { return 75; },
    function () { return 50; },
    function () { return 70; },
    function (u) { return 200 + u.ap * 0.75; }
  ],
  yasuo: [
    function () { return 20; },
    function () { return 0; },
    function () { return 70; },
    function () { return 200; }
  ]
};
const SK_SCALE = {
  azir: [
    [['주문력', 0.35, '피해량']],
    [['주문력', 0.35, '수호병 공격 피해량']],
    [['주문력', 0.6, '피해량'], ['주문력', 0.6, '보호막']],
    [['주문력', 0.75, '피해량']]
  ],
  yasuo: [
    [['공격력', 1.05, '피해량'], ['공격력', 1.65375, '치명타 피해량']],
    [],
    [['추가 공격력', 0.2, '피해량'], ['주문력', 0.6, '피해량']],
    [['추가 공격력', 1.5, '피해량']]
  ]
};
const SK_LABEL = {
  azir: ['피해량', '수호병 공격 피해량', '피해량 / 보호막', '피해량'],
  yasuo: ['피해량', '', '피해량', '피해량']
};
const SK_DESC = {
  azir: [
    '조종 범위 안의 수호병들이 목표 지점으로 돌진해 경로의 적에게 마법 피해를 주고 1초 동안 25% 둔화시킵니다. 수호병은 그 자리에 남습니다.',
    '지정 위치에 별 수호병를 소환합니다(최대 2회 충전, 수호병 지속 10초). 평타 시 사거리 안의 수호병이 일직선으로 관통 공격합니다.',
    '가장 가까운 수호병에게 돌진하며 보호막을 얻고, 경로의 적에게 피해를 줍니다. 경로에 적이 있으면 W가 1회 충전됩니다. 적 챔피언에 닿으면 멈춥니다.',
    '수호병 벽이 돌진해 적을 공중으로 띄워 밀어낸 뒤 잠시 벽으로 서 있습니다.'
  ],
  yasuo: [
    '전방을 찌릅니다. 적중하면 6초간 유지되는 스택이 쌓이고, 스택 2가 되면 다음 사용 시 사거리 9.0의 회오리가 적을 1초간 공중에 띄웁니다. 평타로 취급되어 치명타가 적용되며, 재사용 대기시간과 시전 속도는 공격 속도에 비례해 줄어듭니다. 돌진 중에는 반경 3.2의 원형 베기가 됩니다.',
    '앞쪽에 바람 장막을 만들어 4초 동안 적의 모든 투사체를 막습니다(포탑 공격 제외).',
    '적을 관통해 돌진합니다. 같은 적에게는 일정 시간 다시 쓸 수 없고(재사용 대기시간 감소 영향 없음), 연속 사용 시 피해가 최대 100%까지 늘어납니다. Q의 재사용 대기시간이 0.5초 이하면 초기화됩니다.',
    '공중에 뜬 적 챔피언 뒤로 순간이동해 1초간 베어 주변의 공중에 뜬 적 챔피언까지 붙잡고, 마지막에 피해를 줍니다. 바람이 가득 차고 Q 스택을 잃으며, 15초간 치명타가 대상의 추가 방어력 60%를 무시합니다.'
  ]
};
const SK_EXTRA = {
  azir: [
    function (r) { return '둔화: ' + (25 + 3 * (r - 1)) + '%'; },
    function (r) { return '충전 시간: ' + (12 - 1.5 * (r - 1)) + '초'; },
    null,
    null
  ],
  yasuo: [
    null,
    function (r) { return '지속시간: 4초 · 너비: ' + YA_WW[r - 1]; },
    function (r) { return '같은 적 재사용: ' + YA_EC[r - 1] + '초'; },
    null
  ]
};
const tipEl = $('tip');
let tipSlot = -1;
function healAmt(u) { return 80 + (u.level - 1) * 14; }
function spellTipHtml(p, i) {
  const key = i === 4 ? 'D' : (i === 5 ? 'F' : 'G');
  if (i === 6) {
    return '<div class="tn">표식 <span class="tl">[G]</span></div><div>눈덩이를 던져 처음 맞은 적에게 표식을 남깁니다. 표식이 남아 있는 동안 다시 사용하면 그 적에게 돌진합니다.</div><div>재사용 대기시간: <span class="tv">40초</span>' + (p.sumCd[2] > 0 ? ' · 남은 시간 <span class="tv">' + Math.ceil(p.sumCd[2]) + '초</span>' : '') + '</div>';
  }
  const sp = SPELLS[p.sp[i - 4]];
  const rem = p.sumCd[i - 4];
  const hl = sp === SPELLS.heal ? '<div>회복량: <span class="tv">' + healAmt(p) + '</span> <span class="tl">(주변 아군 ' + Math.round(healAmt(p) * 0.5) + ' · 레벨당 +14)</span></div>' : '';
  return '<div class="tn">' + sp.n + ' <span class="tl">[' + key + ']</span></div><div>' + sp.d + '</div>' + hl + '<div>재사용 대기시간: <span class="tv">' + sp.cd + '초</span>' + (rem > 0 ? ' · 남은 시간 <span class="tv">' + Math.ceil(rem) + '초</span>' : '') + '</div>';
}
function passiveTipHtml(p) {
  if (EXT[p.kind]) return '<div class="tn">' + EXT[p.kind].passiveText[0] + ' <span class="tl">[패시브]</span></div><div>' + EXT[p.kind].passiveText[1] + '</div>';
  if (p.kind === 'aatrox') {
    const pc = 4 + 6 * (p.level - 1) / 17;
    return '<div class="tn">수정 태세 <span class="tl">[패시브]</span></div><div>기본 공격이 대상 최대 체력에 비례하는 마법 피해를 추가로 입히고, 가한 피해량만큼 체력을 회복합니다(미니언 상대로는 회복 25%). 준비되면 기본 공격 사거리가 늘어납니다.</div><div>추가 피해: <span class="tv">최대 체력의 ' + pc.toFixed(1) + '%</span></div><div>재사용 대기시간: <span class="tv">' + axPasMax(p).toFixed(1) + '초</span>' + (p.pasT > 0 ? ' · 남은 시간 <span class="tv">' + Math.ceil(p.pasT) + '초</span>' : '') + '</div><div class="tl">챔피언에게 기본 공격·스킬이 적중하면 2초, 망치 끝이 적중하면 4초 감소</div>';
  }
  if (p.kind === 'azir') {
    const ad = Math.round(230 + (p.level - 1) * 10 + p.ap * 0.4);
    return '<div class="tn">별의 탑 <span class="tl">[패시브]</span></div><div>파괴된 포탑의 잔해에 별의 표식이 생깁니다(파괴 1초 후). 600 거리 이내에서 표식을 우클릭하면 별의 탑을 세웁니다. 적 기지의 억제기·쌍둥이 포탑 잔해에는 설치할 수 없습니다.</div><div>지속시간 = 체력: 45초에 걸쳐 서서히 감소하며 피해를 받으면 더 빨리 사라집니다. 아군 포탑 잔해에도 설치할 수 있습니다.</div><div>체력 <span class="tv">3000</span> · 공격력 <span class="tv">' + ad + '</span> (+주문력 40%) · 마법 피해 · 방어력/마법 저항력 <span class="tv">' + Math.round(Math.min(90, 30 + (p.level - 1) * 60 / 17)) + '</span> (별지기가 주변에 없으면 0) · 파괴 시 50골드</div><div>설치 시간 1초 · 첫 공격까지 5초 · 사거리 750</div><div>재사용 대기시간: <span class="tv">' + SIGIL_CD + '초</span> (쌍둥이 포탑 잔해에 설치 시 ' + SIGIL_CD_TWIN + '초)' + (p.pCd > 0 ? ' · 남은 시간 <span class="tv">' + Math.ceil(p.pCd) + '초</span>' : ' · <span class="tv">준비 완료</span>') + '</div>';
  }
  return '<div class="tn">바람의 길 <span class="tl">[패시브]</span></div><div>치명타 확률이 <span class="tv">2배</span>가 되지만, 치명타 피해량이 <span class="tv">10% 감소</span>합니다. 100%를 넘는 치명타 확률은 초과 1%당 공격력 0.5로 바뀝니다.</div><div>이동하면 바람이 차오르고, 바람이 100%일 때 피해를 받으면 <span class="tv">' + (125 + 28 * (p.level - 1)) + '</span>의 보호막을 얻습니다. (현재 바람 <span class="tv">' + Math.floor(p.mp) + '%</span>)</div>';
}
const AX_DESC = [
  '망치를 내리쳐 물리 피해를 줍니다. 두 번 더 재사용할 수 있으며, 매번 범위 모양이 직선 → 부채꼴 → 원형으로 바뀌고 피해가 25%씩 늘어납니다. 범위 끝(망치 끝 · 원형은 중앙)에 맞은 적은 피해가 75% 늘어나고 잠시 공중에 뜹니다. 미니언에게는 일부 피해만 줍니다. 3초 안에 재사용하지 않으면 재사용 대기시간이 시작됩니다.',
  '사슬을 던져 처음 맞은 적에게 물리 피해를 주고 둔화시킵니다. 챔피언은 1.5초 안에 충격 지대를 벗어나지 못하면 중심으로 끌려가며 같은 피해를 다시 받습니다. 미니언에게는 피해가 두 배입니다.',
  '[기본 지속 효과] 적 챔피언에게 주는 모든 피해의 일부를 체력으로 회복합니다.<br>[사용 시] 지정한 방향으로 돌진하고 기본 공격이 초기화됩니다. 다른 스킬을 시전하는 중에도 사용할 수 있습니다.',
  '악마의 모습을 드러내 주변 미니언을 3초간 공포에 빠뜨립니다. 이동 속도가 증가했다가 10초에 걸쳐 원래대로 돌아오며, 지속 시간 동안 공격력과 체력 회복 효과가 증가합니다. 챔피언 처치에 관여하면 지속 시간이 5초 늘어나고(최대 10초) 이동 속도 효과가 초기화됩니다.'
];
function axVamp(p) { const bh = p.maxHp - p.def.hp - p.def.hpg * (p.level - 1); return 0.16 + 0.00013 * (bh > 0 ? bh : 0); }
function aatroxTipHtml(p, i) {
  const k = p.def.skills[i];
  const max = SK_MAX[i];
  const r = p.sl[i];
  const rr = r > 0 ? r : 1;
  const nx = rr < max;
  let h = '<div class="tn">' + k.n + ' <span class="tl">[' + 'QWER'.charAt(i) + '] 레벨 ' + r + ' / ' + max + '</span></div><div>' + AX_DESC[i] + '</div>';
  if (i === 0) {
    h += '<div>첫 번째 피해: <span class="tv">' + AX_Q[rr - 1] + '</span>' + (nx ? ' → ' + AX_Q[rr] : '') + ' <span class="tl">(+총 공격력 ' + AX_QC[rr - 1].toFixed(3) + ')</span></div>';
    h += '<div>망치 끝 피해: <span class="tv">' + (AX_Q[rr - 1] * 1.75).toFixed(1) + '</span> <span class="tl">(+총 공격력 ' + (AX_QC[rr - 1] * 1.75).toFixed(2) + ')</span></div>';
    h += '<div>미니언 피해: <span class="tv">' + Math.round(AX_QM[rr - 1] * 100) + '%</span></div>';
  } else if (i === 1) {
    h += '<div>피해: <span class="tv">' + AX_W[rr - 1] + '</span>' + (nx ? ' → ' + AX_W[rr] : '') + ' <span class="tl">(+총 공격력 0.40)</span></div>';
    h += '<div>둔화: <span class="tv">' + Math.round(AX_WS[rr - 1] * 100) + '%</span>' + (nx ? ' → ' + Math.round(AX_WS[rr] * 100) + '%' : '') + '</div>';
  } else if (i === 2) {
    h += '<div>모든 피해 흡혈: <span class="tv">' + (axVamp(p) * 100).toFixed(1) + '%</span> <span class="tl">(추가 체력 100당 +1.3%)</span></div>';
    h += '<div>돌진 거리: <span class="tv">3</span></div>';
  } else {
    h += '<div>공격력: <span class="tv">+' + Math.round(AX_R_AD[rr - 1] * 100) + '%</span>' + (nx ? ' → +' + Math.round(AX_R_AD[rr] * 100) + '%' : '') + '</div>';
    h += '<div>이동 속도: <span class="tv">+' + Math.round(AX_R_MS[rr - 1] * 100) + '%</span>' + (nx ? ' → +' + Math.round(AX_R_MS[rr] * 100) + '%' : '') + '</div>';
    h += '<div>회복 증가: <span class="tv">+' + Math.round(AX_R_HEAL[rr - 1] * 100) + '%</span>' + (nx ? ' → +' + Math.round(AX_R_HEAL[rr] * 100) + '%' : '') + '</div>';
  }
  h += '<div>재사용 대기시간: <span class="tv">' + (k.cds[rr - 1] * (1 - p.cdr)).toFixed(1) + '초</span>' + (nx ? ' → ' + (k.cds[rr] * (1 - p.cdr)).toFixed(1) + '초' : '') + '</div>';
  if (r <= 0) h += '<div>아직 배우지 않은 스킬입니다.</div>';
  if (canLearn(p, i)) h += '<div class="tv">Shift + ' + 'QWER'.charAt(i) + ' 또는 ↑ 클릭으로 레벨업</div>';
  else if (i === 3 && r < 3 && p.level < R_LV[r]) h += '<div class="tl">다음 랭크: 레벨 ' + R_LV[r] + '</div>';
  return h;
}
function tipHtml(p, i) {
  if (i === 7) return passiveTipHtml(p);
  if (EXT[p.kind] && i < 4) return extTip(p, i);
  if (p.kind === 'aatrox' && i < 4) return aatroxTipHtml(p, i);
  if (i >= 4) return spellTipHtml(p, i);
  const k = p.def.skills[i];
  const max = SK_MAX[i];
  const r = p.sl[i];
  const rr = r > 0 ? r : 1;
  const nx = rr < max;
  const yt = p.kind === 'yasuo' ? YA_T[i] : AZ_T[i];
  const base = SK_BASE[p.kind][i](p);
  let h = '<div class="tn">' + k.n + ' <span class="tl">[' + 'QWER'.charAt(i) + '] 레벨 ' + r + ' / ' + max + '</span></div><div>' + SK_DESC[p.kind][i] + '</div>';
  if (base > 0) h += '<div>' + SK_LABEL[p.kind][i] + ': <span class="tv">' + (yt ? yt[rr - 1] : Math.round(base * mulAt(i, rr))) + '</span>' + (nx ? ' → ' + (yt ? yt[rr] : Math.round(base * mulAt(i, rr + 1))) : '') + '</div>';
  const sc = SK_SCALE[p.kind][i];
  for (let q = 0; q < sc.length; q++) {
    h += '<div>' + sc[q][0] + ' 1당 ' + sc[q][2] + ' <span class="tv">+' + (p.kind === 'azir' && i < 3 ? azC(i, rr) : sc[q][1] * (yt || p.kind === 'yasuo' ? 1 : mulAt(i, rr))).toFixed(2) + '</span>' + (nx && p.kind === 'azir' && i < 3 && i !== 2 ? ' → +' + azC(i, rr + 1).toFixed(2) : (nx && !(yt || p.kind === 'yasuo') ? ' → +' + (sc[q][1] * mulAt(i, rr + 1)).toFixed(2) : '')) + '</div>';
  }
  const ex = SK_EXTRA[p.kind][i];
  if (ex) h += '<div>' + ex(rr) + (nx ? ' → ' + ex(rr + 1) : '') + '</div>';
  const cdNow = skCd(p, i);
  const cdMul = 1 - p.cdr;
  if (p.kind === 'yasuo' && i === 0) h += '<div>재사용 대기시간: <span class="tv">' + cdNow.toFixed(2) + '초</span> <span class="tl">(기본 ' + k.cds[rr - 1] + '초 · 추가 공격 속도 1.67%당 1% 감소, 최대 66%, 최소 1.33초)</span></div>';
  else h += '<div>재사용 대기시간: <span class="tv">' + cdNow.toFixed(1) + '초</span>' + (nx ? ' → ' + (k.cds[rr] * cdMul).toFixed(1) + '초' : '') + '</div>';
  if (p.def.mana) h += '<div>마나 소모: <span class="tv">' + k.costs[rr - 1] + '</span>' + (nx ? ' → ' + k.costs[rr] : '') + '</div>';
  if (r <= 0) h += '<div>아직 배우지 않은 스킬입니다.</div>';
  if (canLearn(p, i)) h += '<div class="tv">Shift + ' + 'QWER'.charAt(i) + ' 또는 ↑ 클릭으로 레벨업</div>';
  else if (i === 3 && r < 3 && p.level < R_LV[r]) h += '<div class="tl">다음 랭크: 레벨 ' + R_LV[r] + '</div>';
  return h;
}
function showTip() {
  if (tipSlot < 0 || !player) { tipEl.style.display = 'none'; return; }
  tipEl.innerHTML = tipHtml(player, tipSlot);
  tipEl.style.display = 'block';
  const rc = abEl[tipSlot].getBoundingClientRect();
  let lx = rc.left + rc.width / 2 - 135;
  if (lx < 4) lx = 4;
  if (lx > W - 278) lx = W - 278;
  tipEl.style.left = lx + 'px';
  tipEl.style.top = Math.max(4, rc.top - tipEl.offsetHeight - 36) + 'px';
}
function enemyMinionNear(u, r) {
  const rr = r * r;
  for (let i = 0; i < units.length; i++) {
    const m = units[i];
    if (!m.alive || m.team === u.team || m.isChamp || m.isStruct) continue;
    const dx = m.x - u.x;
    const dz = m.z - u.z;
    if (dx * dx + dz * dz <= rr) return true;
  }
  return false;
}
const VIS = 7.5;
let atkSol = false;
let atkOx = 0;
let atkOz = 0;
function alertDefenders(a, v) {
  const ox = atkSol ? atkOx : a.x;
  const oz = atkSol ? atkOz : a.z;
  for (let i = 0; i < units.length; i++) {
    const t = units[i];
    if (!t.alive || t.team !== v.team) continue;
    if (t.kind === 'tower') {
      const dx = a.x - t.x;
      const dz = a.z - t.z;
      const r = t.range + a.radius;
      if (dx * dx + dz * dz <= r * r) { t.aggroTarget = a; t.aggroT = 3; }
    } else if (!t.isChamp && !t.isStruct) {
      const dx = ox - t.x;
      const dz = oz - t.z;
      if (dx * dx + dz * dz <= VIS * VIS) { t.aggroTarget = a; t.aggroT = 2; t.aggroSol = atkSol; t.retT = 0; }
    }
  }
}
function provokeMinions(a, t) {
  if (t.isStruct || t.isChamp) return;
  a.hitMinT = gameTime;
  a.hitMinTeam = t.team;
  a.hitMinX = atkSol ? atkOx : a.x;
  a.hitMinZ = atkSol ? atkOz : a.z;
  for (let i = 0; i < units.length; i++) {
    const m = units[i];
    if (m.aggroTarget === a && m.aggroT > 0.4) { m.aggroT = 0.4; m.retT = 0; }
  }
}
const stkBladeGeo = new THREE.BoxGeometry(0.06, 0.05, 0.55);
const stkBladeMat = new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
const stkTipGeo = new THREE.ConeGeometry(0.07, 0.3, 4);
const stkTipMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
const stkRingGeo = new THREE.TorusGeometry(0.95, 0.03, 5, 28);
const stkGhostMat = new THREE.MeshBasicMaterial({ color: 0x9fe0ff, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
const stkGhostMat2 = new THREE.MeshBasicMaterial({ color: 0x9fe0ff, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending });
const stkDiscGeo = new THREE.CircleGeometry(1.0, 28);
const stkDiscMat = new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
const stkRingMat = new THREE.MeshBasicMaterial({ color: 0x9fe0ff, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
const auraGeo = new THREE.CylinderGeometry(0.35, 0.95, 2.3, 10, 4, true);
const auraMat1 = new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false });
const auraMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, wireframe: true, depthWrite: false });
function createChampion(kind, team, x, z) {
  const def = DEFS[kind];
  const mesh = EXT[kind] ? buildExt(kind, team) : kind === 'yasuo' ? buildYasuo(team) : (kind === 'aatrox' ? buildAatrox(team) : buildAzir(team));
  scene.add(mesh);
  if (kind === 'yasuo') {
    const a1 = new THREE.Mesh(auraGeo, auraMat1);
    const a2 = new THREE.Mesh(auraGeo, auraMat2);
    a1.position.y = 1.1;
    a2.position.y = 1.1;
    a2.scale.set(1.05, 1, 1.05);
    a1.visible = false;
    a2.visible = false;
    mesh.add(a1);
    mesh.add(a2);
    mesh.userData.aura1 = a1;
    mesh.userData.aura2 = a2;
    const stk = new THREE.Group();
    stk.visible = false;
    const blades = [];
    for (let i = 0; i < 3; i++) {
      const bl = new THREE.Group();
      const a = i * Math.PI * 2 / 3;
      const sw = new THREE.Mesh(stkBladeGeo, stkBladeMat);
      sw.position.set(0.85, 0, 0);
      sw.rotation.y = 0.35;
      sw.userData.noShadow = true;
      const g1 = new THREE.Group();
      g1.rotation.y = -0.3;
      const gh1 = new THREE.Mesh(stkBladeGeo, stkGhostMat);
      gh1.position.set(0.85, 0, 0);
      gh1.rotation.y = 0.35;
      gh1.userData.noShadow = true;
      g1.add(gh1);
      const g2 = new THREE.Group();
      g2.rotation.y = -0.6;
      const gh2 = new THREE.Mesh(stkBladeGeo, stkGhostMat2);
      gh2.position.set(0.85, 0, 0);
      gh2.rotation.y = 0.35;
      gh2.userData.noShadow = true;
      g2.add(gh2);
      bl.add(g1);
      bl.add(g2);
      const tip = new THREE.Mesh(stkTipGeo, stkTipMat);
      tip.position.set(0.85, 0, 0.0);
      tip.rotation.z = Math.PI / 2;
      tip.userData.noShadow = true;
      bl.add(sw);
      bl.add(tip);
      bl.rotation.y = a;
      bl.position.y = 0.55 + i * 0.5;
      stk.add(bl);
      blades.push(bl);
    }
    const sring = new THREE.Mesh(stkRingGeo, stkRingMat);
    sring.rotation.x = Math.PI / 2;
    sring.position.y = 0.08;
    sring.userData.noShadow = true;
    stk.add(sring);
    const sring2 = new THREE.Mesh(stkRingGeo, stkRingMat);
    sring2.rotation.x = Math.PI / 2;
    sring2.position.y = 1.3;
    sring2.scale.set(0.8, 0.8, 0.8);
    sring2.userData.noShadow = true;
    stk.add(sring2);
    const sdisc = new THREE.Mesh(stkDiscGeo, stkDiscMat);
    sdisc.rotation.x = -Math.PI / 2;
    sdisc.position.y = 0.06;
    sdisc.userData.noShadow = true;
    stk.add(sdisc);
    mesh.userData.stkRing2 = sring2;
    mesh.userData.stkDisc = sdisc;
    mesh.add(stk);
    mesh.userData.stk = stk;
    mesh.userData.stkBlades = blades;
    mesh.userData.stkRing = sring;
  }
  const u = newUnit(kind, team, x, z, mesh);
  u.def = def;
  u.name = def.name;
  u.level = 6;
  u.sl = kind === 'azir' ? [1, 3, 1, 1] : [3, 1, 1, 1];
  if (EXT[kind]) EXT[kind].reset(u);
  u.skillPts = u.level - (u.sl[0] + u.sl[1] + u.sl[2] + u.sl[3]);
  u.gold = 0;
  u.items = [-1, -1, -1, -1, -1, -1];
  u.range = def.range;
  u.windup = def.windup;
  u.speed = def.speed;
  u.radius = 0.6;
  u.acquire = def.range + 3.5;
  u.barW = 70;
  u.headY = 2.5;
  recalc(u);
  u.hp = u.maxHp;
  u.mp = def.mana ? u.maxMp : 0;
  u.cid = champs.length;
  u.dmgTs = [-99, -99, -99, -99, -99, -99];
  champs.push(u);
  u.spawnZ = z;
  return u;
}
function createMinion(team, ranged, scale, cannon, sup) {
  const mesh = ranged ? buildCaster(team) : buildMelee(team);
  scene.add(mesh);
  const sx = team === 0 ? -(HALF_X - 6) : (HALF_X - 6);
  const u = newUnit(ranged ? 'ranged' : 'melee', team, sx, (Math.random() - 0.5) * 3, mesh);
  ringFx(sx, u.z, 0.3, 1.8, TEAM_HEX[team], 0.5);
  u.hp = u.maxHp = (ranged ? 380 : 580) * scale;
  u.ad = (ranged ? 50 : 32) * scale;
  u.range = ranged ? 3.564 : 1.1;
  u.period = ranged ? 1.5 : 0.8;
  u.windup = 0.2;
  u.speed = 3.25;
  u.radius = 0.45;
  u.acquire = ranged ? 5.7 : 6.5;
  u.barW = 36;
  u.headY = 2.1;
  u.order = 3;
  u.mx = team === 0 ? 46 + MAP_EXT : -(46 + MAP_EXT);
  u.mz = (Math.random() - 0.5) * 4;
  u.name = '미니언';
  const br = new THREE.Mesh(ringUnit, basic(0xffd45a, 0.85));
  br.position.y = 0.09;
  br.scale.set(1.1, 1, 1.1);
  br.visible = false;
  br.userData.noShadow = true;
  mesh.add(br);
  mesh.userData.buff = br;
  if (cannon) {
    mesh.scale.setScalar(1.65);
    u.cannon = true;
    u.hp = u.maxHp = 1040 * scale;
    u.ad = 80 * scale;
    u.range = 3;
    u.period = 1.5;
    u.radius = 0.7;
    u.barW = 52;
    u.headY = 2.9;
    u.name = '대포 미니언';
    const ex = new THREE.Group();
    mdAdd(ex, 'cannon', 'body', team, 0.026);
    shadowed(ex);
    mesh.add(ex);
  }
  if (sup) {
    mesh.scale.setScalar(2.05);
    u.sup = true;
    u.hp = u.maxHp = 2000 * scale;
    u.ad = 170 * scale;
    u.armor = 100;
    u.mr = -30;
    u.range = 1.4;
    u.period = 1.18;
    u.radius = 0.95;
    u.barW = 64;
    u.headY = 3.8;
    u.name = '슈퍼 미니언';
    const ex = new THREE.Group();
    mdAdd(ex, 'sup', 'body', team, 0.022);
    shadowed(ex);
    mesh.add(ex);
  }
  return u;
}
const structList = [];
function towerAd(u) {
  if (u.temp) return u.ad;
  const m = gameTime / 60;
  if (u.tier === 1) return 182 + 12 * Math.min(14, Math.max(0, m - 0.5));
  if (u.tier === 2) return 187 + 16 * Math.min(15, Math.max(0, m - 3));
  return 165 + 16 * Math.min(15, Math.max(0, m - 3));
}
function createTower(team, x, z) {
  const mesh = buildTower(team);
  mesh.position.set(x, 0, z);
  scene.add(mesh);
  mesh.scale.setScalar(0.72);
  const u = newUnit('tower', team, x, z, mesh);
  u.hp = u.maxHp = 1500;
  u.ad = 182;
  u.armor = 60;
  u.mr = 60;
  u.apen = 0.3;
  u.range = 6.825;
  u.colR = 1.45;
  u.period = 1.2;
  u.radius = 1.05;
  u.barW = 80;
  u.headY = 4.6;
  u.name = '포탑';
  structList.push(u);
  return u;
}
