'use strict';
function stunUnit(e, t) { e.stunT = Math.max(e.stunT, t); e.windT = 0; }
function rootUnit(e, t) { slowUnit(e, 0.99, t); }
function addShield(e, amt, t) { if (amt > e.shield) { e.shield = amt; e.shieldT = t; } }
function guard(u, dr, t) { u.dr = dr; u.drT = gameTime + t; }
function dist(a, x, z) { return Math.sqrt((a.x - x) * (a.x - x) + (a.z - z) * (a.z - z)); }
function area(u, x, z, r, fn) {
  collectCircle(u.team, x, z, r, false);
  const list = hitBuf.slice(0, hitN);
  for (let i = 0; i < list.length; i++) fn(list[i]);
  return list.length;
}
function burst(x, z, r, color) {
  ringFx(x, z, 0.3, r, color, 0.4);
  discFx(x, 0.4, z, 0.4, r * 0.9, color, 0.3);
  sparkBurst(x, 0.6, z, 16, 4, 2, color, 0.45);
}
function meleeHit(u, t, bonus, type) {
  if (dist(t, u.x, u.z) > u.range + u.radius + t.radius + 0.3) return false;
  sfx(32, u.x, u.z);
  damage(u, t, atkDmg(u), 0);
  if (bonus > 0 && t.alive) damage(u, t, bonus, type || 0);
  if (u.nash && t.alive) damage(u, t, 15 + u.ap * 0.2, 1);
  return true;
}
function mateNear(u, x, z, range, self) {
  let best = self ? u : null;
  let bd = 1e9;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c === u || c.team !== u.team || !c.alive || dist(c, u.x, u.z) > range) continue;
    const d = dist(c, x, z);
    if (d < bd && (!self || d < 2.5)) { bd = d; best = c; }
  }
  return best;
}
function weakMate(u, range, frac) {
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c !== u && c.team === u.team && c.alive && c.hp < c.maxHp * frac && dist(c, u.x, u.z) <= range) return c;
  }
  return null;
}
function need(t) { if (!t) castFail = '대상이 없습니다'; return t; }
function aimPoint(u, tx, tz, range) {
  const a = aimDir(u, tx, tz);
  const len = Math.min(range, a.d);
  return { x: clampX(u.x + a.x * len), z: clampZ(u.z + a.z * len), dx: a.x, dz: a.z };
}
function delay(t, fn) { addZone({ life: t + 1, tick: function (q) { if (q.age < t) return false; fn(); return true; } }); }
function marker(x, z, r, color) {
  const m = new THREE.Mesh(teamRingGeo, fxMat(color, 0.55));
  m.position.set(x, 0.1, z);
  m.scale.set(r, 1, r);
  return m;
}
function channelStep(u, dt) {
  const x = u.ex;
  if (x.rT <= 0) return false;
  x.rT -= dt;
  if (u.order === 1 || u.stunT > 0 || u.airT > 0 || u.forceT > 0) x.rT = 0;
  else { u.order = 0; u.windT = 0; u.lockT = Math.max(u.lockT, 0.05); }
  return x.rT > 0;
}
function addHero(kind, def, ext, icons) {
  Object.assign(EXT_ICONS, icons);
  DEFS[kind] = def;
  EXT[kind] = ext;
  regHero(kind);
}
function ic(bg, fg, keys, paths) {
  const o = {};
  for (let i = 0; i < 5; i++) o[keys[i]] = svgIc(bg, fg, paths[i]);
  return o;
}
function keysOf(c) { return ['P_' + c, 'K_' + c + 'Q', 'K_' + c + 'W', 'K_' + c + 'E', 'K_' + c + 'R']; }
const P = {
  sword: '<path d="M10 38l24-24M30 8h10v10M10 28l10 10M8 40l4-4"/>',
  shield: '<path d="M24 6l15 6v12c0 10-7 15-15 18-8-3-15-8-15-18V12z"/>',
  spin: '<path d="M24 8a16 16 0 1 1-14 8M10 6v10h10M18 24a6 6 0 1 0 6-6"/>',
  down: '<path d="M24 6v28M12 24l12 12 12-12M8 42h32"/>',
  heart: '<path d="M24 40C10 30 6 22 10 15c4-6 11-5 14 1 3-6 10-7 14-1 4 7 0 15-14 25z"/>',
  orb: '<circle cx="28" cy="20" r="11"/><path d="M6 42l12-12M6 30l6-4M18 42l4-6"/>',
  cone: '<path d="M8 40L40 8M8 40l34-18M8 40L26 6M32 8h8v8"/>',
  ring: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="6"/>',
  beam: '<path d="M6 30l36-18M10 40l32-16M6 20l24-12"/>',
  trap: '<path d="M8 34h32M12 34l4-14 6 8 4-16 6 16 4-6 2 12"/>',
  arrow: '<path d="M6 42L40 8M26 8h14v14M6 30l12 12"/>',
  eye: '<path d="M4 24c10-16 30-16 40 0-10 16-30 16-40 0z"/><circle cx="24" cy="24" r="6"/>',
  star: '<path d="M24 5l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z"/>',
  bolt: '<path d="M28 4L12 28h12l-4 16 18-26H24z"/>',
  plus: '<path d="M24 8v32M8 24h32"/>',
  skull: '<path d="M12 22a12 12 0 0 1 24 0v8l-6 4v6H18v-6l-6-4z"/><path d="M19 22v3M29 22v3"/>',
  blades: '<path d="M10 10l28 28M38 10L10 38M24 4v10M24 34v10"/>',
  clone: '<circle cx="18" cy="16" r="7"/><path d="M6 40c2-16 22-16 24 0M32 10a7 7 0 0 1 0 13M36 28c5 2 7 6 7 12"/>'
};
addHero('garen', heroDef('벤치 지킴이', '🛋️', { hp: 690, hpg: 112, mp: 100, mpg: 0, ad: 66, adg: 4.5, armor: 36, arg: 4.7, mr: 32, mrg: 2, speed: 3.4, as: 0.625, range: 1.75, regen: 1.6, mpr: 20 }, [
  sk('한 세트만 더', 'K_GAQ', [8, 8, 8, 8, 8], [0, 0, 0, 0, 0], 2),
  sk('벨트 조이기', 'K_GAW', [23, 21, 19, 17, 15], [0, 0, 0, 0, 0], 2),
  sk('원판 돌리기', 'K_GAE', [9, 8.5, 8, 7.5, 7], [0, 0, 0, 0, 0], 2.3),
  sk('무게 추가 심판', 'K_GAR', [110, 95, 80], [0, 0, 0], 4.5)
]), {
  name: '벤치 지킴이', cls: '전사', role: '아직 한 세트 남았다', model: 'bastion', ring: 1.15, handY: 0.9, color: 0x7ab8ff, sfx: 14, letter: 'G', passive: 'P_GA', ord: [2, 0, 1], rec: [19, 17, 24, 14],
  reset: function (u) { u.ex = { qT: 0, hurtAt: -99 }; },
  update: function (u, dt) {
    if (u.ex.qT > 0) u.ex.qT -= dt;
    if (gameTime - u.ex.hurtAt > 8 && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.015 * dt);
  },
  attack: function (u, t) {
    const q = u.ex.qT > 0;
    if (!meleeHit(u, t, q ? lvlVal(u, 0, 40, 30) + u.ad * 0.4 : 0, 0)) return true;
    if (q) { u.ex.qT = 0; if (t.alive && !t.isStruct) { slowUnit(t, 0.4, 1.5); t.atkCd = Math.max(t.atkCd, 1.5); } burst(t.x, t.z, 1.6, 0xffe08a); }
    return true;
  },
  cast: function (u, slot) {
    if (slot === 0) { u.ex.qT = 4.5; u.atkCd = 0; u.speedBoostT = 2.5; u.speedBoost = 0.35; return true; }
    if (slot === 1) { guard(u, 0.45, 3); addShield(u, lvlVal(u, 1, 70, 35), 1.5); burst(u.x, u.z, 1.8, 0xbfe0ff); return true; }
    if (slot === 2) {
      let next = 0;
      addZone({
        life: 3,
        tick: function (q) {
          if (!u.alive || u.stunT > 0 || u.airT > 0) return true;
          if (q.age >= next) {
            next += 0.4;
            u.animT = 0;
            startAnim(u, 1, 0.3);
            ringFx(u.x, u.z, 1.2, 2.4, 0xcfe4ff, 0.3);
            area(u, u.x, u.z, 2.2, function (e) { damage(u, e, lvlVal(u, 2, 16, 9) + u.ad * 0.22, 0); });
          }
          return false;
        }
      });
      return true;
    }
    const t = need(pickNear(u, u.x, u.z, 4.5, null));
    if (!t) return false;
    burst(t.x, t.z, 2.4, 0xffd75a);
    beamFx(t.x, t.z - 0.1, 6, t.x, t.z);
    strike(u, t, lvlVal(u, 3, 150, 150) + (t.maxHp - t.hp) * 0.3, 2);
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 4.5 && t.hp < 180 + 160 * u.sl[3] + (t.maxHp - t.hp) * 0.3 && cast(u, 3, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 5 && (t.isChamp || d < 2)) cast(u, 0, t.x, t.z);
    if (u.cd[1] <= 0 && hr < 0.7 && t.isChamp && d < 4) cast(u, 1, t.x, t.z);
    if (u.cd[2] <= 0 && d < 2.2) cast(u, 2, t.x, t.z);
  },
  pas: function (u) { return Math.max(0, 8 - (gameTime - u.ex.hurtAt)); },
  count: function () { return 0; },
  passiveText: ['벤치에 앉아 쉬기', '8초 동안 피해를 받지 않으면 초당 최대 체력의 1.5%를 회복합니다.'],
  desc: ['잠시 빨라지고 다음 평타가 강해지며 적을 둔화시키고 다음 공격을 늦춥니다.', '3초 동안 받는 피해를 45% 줄이고 보호막을 얻습니다.', '3초 동안 원판을 돌려 주변에 지속 피해를 줍니다. 이동할 수 있습니다.', '가까운 적에게 잃은 체력에 비례한 고정 피해를 줍니다.']
}, ic('#14243f', '#cfe0ff', keysOf('GA'), [P.heart, P.sword, P.shield, P.spin, P.down]));
function emberStun(u, e) {
  if (u.ex.stun && e.alive) stunUnit(e, 1.25);
}
addHero('annie', heroDef('첫날 회원', '🔰', { hp: 560, hpg: 102, mp: 420, mpg: 26, ad: 50, adg: 2.6, ap: 42, apg: 9.5, armor: 22, arg: 4.7, mr: 30, mrg: 1.3, speed: 3.3, as: 0.61, range: 5.4, regen: 1.3, mpr: 1.8 }, [
  sk('의욕 불덩이', 'K_ANQ', [4.5, 4.3, 4.1, 3.9, 3.7], [60, 65, 70, 75, 80], 6.2),
  sk('땀 뿜기', 'K_ANW', [8, 7.5, 7, 6.5, 6], [70, 80, 90, 100, 110], 4.6),
  sk('땀복 입기', 'K_ANE', [14, 13, 12, 11, 10], [40, 40, 40, 40, 40], 8),
  sk('PT 선생님 소환', 'K_ANR', [120, 100, 80], [100, 100, 100], 6.5)
]), {
  name: '첫날 회원', cls: '마법사', role: '의욕만 3대 500', model: 'ember', ring: 1.0, handY: 0.95, color: 0xff7a3a, sfx: 10, letter: 'N', passive: 'P_AN', ord: [0, 1, 2], rec: [23, 20, 15, 9], ap: true,
  reset: function (u) { u.ex = { n: 0, stun: false }; },
  update: function () {},
  charge: function (u) { u.ex.stun = u.ex.n >= 4; if (u.ex.stun) u.ex.n = 0; else u.ex.n++; },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) {
      const t = need(pickNear(u, tx, tz, 6.2, null));
      if (!t) return false;
      this.charge(u);
      const stun = u.ex.stun;
      aimDir(u, t.x, t.z);
      shoot(u, { speed: 14, range: 20, color: 0xff6a2a, size: 0.34, home: t, hit: function (s, e) {
        strike(u, e, lvlVal(u, 0, 80, 35) + u.ap * 0.75, 1);
        if (stun && e.alive) stunUnit(e, 1.25);
        if (!e.alive) { u.mp = Math.min(u.maxMp, u.mp + 60); u.cd[0] *= 0.4; }
      } });
      return true;
    }
    if (slot === 1) {
      const a = aimDir(u, tx, tz);
      this.charge(u);
      arcFx(u.x, 0.9, u.z, u.yaw, 1.0, 0.8, 4.6, 3.6, 0xff7a2a, 0.35, 0, 0);
      area(u, u.x, u.z, 4.6, function (e) {
        const ex = e.x - u.x;
        const ez = e.z - u.z;
        if (ex * a.x + ez * a.z < Math.sqrt(ex * ex + ez * ez) * 0.75) return;
        strike(u, e, lvlVal(u, 1, 70, 45) + u.ap * 0.65, 1);
        emberStun(u, e);
      });
      return true;
    }
    if (slot === 2) {
      const c = mateNear(u, tx, tz, 8, true);
      u.ex.n = Math.min(4, u.ex.n + 1);
      addShield(c, lvlVal(u, 2, 60, 40) + u.ap * 0.4, 3);
      c.speedBoostT = 1.5;
      c.speedBoost = 0.3;
      burst(c.x, c.z, 1.5, 0xff9a3a);
      return true;
    }
    const p = aimPoint(u, tx, tz, 6.5);
    this.charge(u);
    burst(p.x, p.z, 3, 0xff5a1a);
    addShake(0.35, 0.3);
    area(u, p.x, p.z, 2.8, function (e) { strike(u, e, lvlVal(u, 3, 150, 125) + u.ap * 0.65, 1); emberStun(u, e); });
    const g = new THREE.Group();
    mdAdd(g, 'bear', 'body', u.team, 0.022);
    g.position.set(p.x, 0, p.z);
    let next = 1;
    addZone({
      life: 20, mesh: g,
      tick: function (q, dt) {
        if (!u.alive) return true;
        let t = pickNear(u, g.position.x, g.position.z, 14, null);
        if (!t) t = u;
        const dx = t.x - g.position.x;
        const dz = t.z - g.position.z;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d > 1.4) {
          g.position.x += dx / d * 3.2 * dt;
          g.position.z += dz / d * 3.2 * dt;
          g.rotation.y = Math.atan2(dx, dz);
          g.position.y = Math.abs(Math.sin(q.age * 9)) * 0.14;
        }
        if (q.age >= next) {
          next += 1;
          ringFx(g.position.x, g.position.z, 0.4, 1.9, 0xff7a2a, 0.3);
          area(u, g.position.x, g.position.z, 1.8, function (e) { damage(u, e, lvlVal(u, 3, 35, 20) + u.ap * 0.15, 1); });
        }
        return false;
      }
    });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 7 && (t.hp < t.maxHp * 0.7 || u.ex.n >= 4) && cast(u, 3, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 6.2 && cast(u, 0, t.x, t.z)) return;
    if (u.cd[1] <= 0 && d < 4.4 && (t.isChamp || u.mp > u.maxMp * 0.6) && cast(u, 1, t.x, t.z)) return;
    if (u.cd[2] <= 0 && t.isChamp && hr < 0.75) cast(u, 2, u.x, u.z);
  },
  pas: function () { return 0; },
  count: function (u) { return u.ex.n; },
  passiveText: ['의욕 과다', '스킬을 4번 쓰면 다음 공격 스킬이 1.25초 동안 기절시킵니다.'],
  desc: ['대상에게 의욕 불덩이를 던집니다. 처치하면 기력을 돌려받고 재사용 대기시간이 줄어듭니다.', '부채꼴로 땀을 뿜습니다.', '자신 또는 커서의 아군에게 보호막과 이동 속도를 줍니다.', '지정 지점에 PT 선생님을 불러 피해를 주고, 20초 동안 선생님이 적을 쫓아 태웁니다.']
}, ic('#3f140c', '#ffc08a', keysOf('AN'), [P.star, P.orb, P.cone, P.shield, P.skull]));
function prismMark(u, e) { e.luxT = gameTime + 5; e.luxBy = u; }
function prismPop(u, e) {
  if (e.luxBy !== u || e.luxT < gameTime || !e.alive) return;
  e.luxT = 0;
  discFx(e.x, 1.2, e.z, 0.2, 1.2, 0xfff0a0, 0.25);
  damage(u, e, 30 + u.level * 10 + u.ap * 0.2, 1);
}
addHero('lux', heroDef('필라테스 고수', '🧘', { hp: 560, hpg: 99, mp: 450, mpg: 24, ad: 54, adg: 3.3, ap: 40, apg: 9, armor: 21, arg: 4.7, mr: 30, mrg: 1.3, speed: 3.3, as: 0.67, range: 5.4, regen: 1.1, mpr: 1.8 }, [
  sk('링 속박', 'K_LXQ', [11, 10.5, 10, 9.5, 9], [50, 55, 60, 65, 70], 9.5),
  sk('짐볼 방벽', 'K_LXW', [14, 13, 12, 11, 10], [60, 65, 70, 75, 80], 8),
  sk('매트 깔기', 'K_LXE', [10, 9.5, 9, 8.5, 8], [70, 80, 90, 100, 110], 8.5),
  sk('긴 날숨', 'K_LXR', [60, 50, 40], [100, 100, 100], 18)
]), {
  name: '필라테스 고수', cls: '마법사', role: '긴 호흡', model: 'prism', ring: 1.0, handY: 0.95, color: 0xfff0a0, sfx: 10, letter: 'L', passive: 'P_LX', ord: [2, 0, 1], rec: [23, 20, 15, 9], ap: true,
  reset: function (u) { u.ex = { pool: null }; },
  update: function () {},
  attack: function (u, t) { atkShot(u, t, 0xfff0a0, 14, atkDmg(u), function (e) { prismPop(u, e); }); return true; },
  recast: function (u, slot) {
    if (slot !== 2 || !u.ex.pool || !u.ex.pool.on || u.ex.pool.age < 0.4) return false;
    u.ex.pool.pop = true;
    return true;
  },
  cast: function (u, slot, tx, tz) {
    const a = aimDir(u, tx, tz);
    if (slot === 0) {
      let n = 0;
      shoot(u, { speed: 14, range: 9.5, rad: 0.45, size: 0.36, color: 0xfff0a0, dx: a.x, dz: a.z, hit: function (s, e) {
        strike(u, e, lvlVal(u, 0, 75, 40) + u.ap * 0.6, 1);
        rootUnit(e, 1.6);
        prismMark(u, e);
        return ++n >= 2;
      } });
      return true;
    }
    if (slot === 1) {
      const amt = lvlVal(u, 1, 45, 25) + u.ap * 0.35;
      beamFx(u.x, u.z, 1.1, u.x + a.x * 8, u.z + a.z * 8);
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c.team !== u.team || !c.alive) continue;
        const rx = c.x - u.x;
        const rz = c.z - u.z;
        const along = rx * a.x + rz * a.z;
        if (c !== u && (along < 0 || along > 8 || Math.abs(rz * a.x - rx * a.z) > 1.4)) continue;
        addShield(c, amt, 2.5);
        discFx(c.x, 1, c.z, 0.3, 1.4, 0xfff0a0, 0.3);
      }
      return true;
    }
    if (slot === 2) {
      const p = aimPoint(u, tx, tz, 8.5);
      u.ex.pool = addZone({
        life: 2.5, mesh: marker(p.x, p.z, 2.4, 0xfff0a0), pop: false,
        tick: function (q) {
          area(u, p.x, p.z, 2.3, function (e) { slowUnit(e, 0.3, 0.2); });
          if (!q.pop && q.age < 2) return false;
          burst(p.x, p.z, 2.6, 0xfff0a0);
          area(u, p.x, p.z, 2.3, function (e) { strike(u, e, lvlVal(u, 2, 70, 45) + u.ap * 0.65, 1); prismMark(u, e); });
          return true;
        }
      });
      return true;
    }
    u.lockT = Math.max(u.lockT, 0.8);
    u.order = 0;
    const warn = new THREE.Mesh(postGeo, fxMat(0xfff0a0, 0.25));
    warn.position.set(u.x + a.x * 9, 0.2, u.z + a.z * 9);
    warn.scale.set(1.2, 0.05, 18);
    warn.rotation.y = Math.atan2(a.x, a.z);
    addZone({
      life: 1.4, mesh: warn,
      tick: function (q) {
        if (q.age < 0.7) return false;
        if (!u.alive || u.stunT > 0 || u.airT > 0) return true;
        if (!q.fired) {
          q.fired = true;
          warn.material = fxMat(0xffffff, 0.8);
          warn.scale.set(1.3, 0.8, 18);
          warn.position.y = 1;
          q.life = q.age + 0.25;
          sfx(13, u.x, u.z);
          addShake(0.4, 0.3);
          collectLine(u.team, u.x, u.z, a.x, a.z, 18, 0.8);
          const list = hitBuf.slice(0, hitN);
          for (let i = 0; i < list.length; i++) { strike(u, list[i], lvlVal(u, 3, 300, 100) + u.ap, 1); prismPop(u, list[i]); }
        }
        return false;
      }
    });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 16 && t.hp < 300 + 100 * u.sl[3] + u.ap * 0.6 && cast(u, 3, t.x, t.z)) return;
    if (t.isChamp && u.cd[0] <= 0 && d < 9 && cast(u, 0, t.x, t.z)) return;
    if (u.cd[2] <= 0 && d < 8.5 && (t.isChamp || u.mp > u.maxMp * 0.6) && cast(u, 2, t.x, t.z)) return;
    if (u.cd[1] <= 0 && (hr < 0.65 || weakMate(u, 8, 0.6))) { const m = weakMate(u, 8, 0.6) || t; cast(u, 1, m.x, m.z); }
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['바른 자세', '속박이나 매트에 맞은 적을 평타나 긴 날숨으로 때리면 추가 피해를 줍니다.'],
  desc: ['링으로 최대 2명을 속박합니다.', '자신과 직선상의 아군에게 보호막을 줍니다.', '둔화 지대를 만듭니다. 2초 뒤 또는 E를 다시 누르면 폭발합니다.', '0.7초 뒤 아주 긴 날숨을 발사합니다.']
}, ic('#3a3418', '#fff0a0', keysOf('LX'), [P.star, P.orb, P.shield, P.ring, P.beam]));
addHero('ashe', heroDef('얼음팩 회원', '🧊', { hp: 590, hpg: 101, mp: 280, mpg: 35, ad: 61, adg: 3.6, armor: 26, arg: 4.6, mr: 30, mrg: 1.3, speed: 3.3, as: 0.66, range: 6, regen: 1.2, mpr: 1.4 }, [
  sk('연속 찜질', 'K_ASQ', [16, 14, 12, 10, 9], [50, 50, 50, 50, 50], 6),
  sk('얼음팩 뿌리기', 'K_ASW', [14, 12, 10, 8, 6], [70, 70, 70, 70, 70], 8),
  sk('빈자리 탐색', 'K_ASE', [30, 27, 24, 21, 18], [0, 0, 0, 0, 0], 30),
  sk('초대형 얼음팩', 'K_ASR', [90, 75, 60], [100, 100, 100], 30)
]), {
  name: '얼음팩 회원', cls: '원딜', role: '운동보다 찜질', model: 'frost', ring: 1.0, handY: 1.0, color: 0x9fe4ff, sfx: 10, letter: 'H', passive: 'P_AS', ord: [1, 0, 2], rec: [14, 24, 18, 19],
  reset: function (u) { u.ex = { qT: 0 }; },
  update: function (u, dt) { if (u.ex.qT > 0) u.ex.qT -= dt; },
  attack: function (u, t) {
    const q = u.ex.qT > 0;
    if (q) u.atkCd *= 0.6;
    atkShot(u, t, q ? 0xffffff : 0x9fe4ff, 17, atkDmg(u) * (q ? 1.15 : 1), function (e) { if (e.alive && !e.isStruct) slowUnit(e, 0.22, 1.2); });
    return true;
  },
  cast: function (u, slot, tx, tz) {
    const a = aimDir(u, tx, tz);
    if (slot === 0) { u.ex.qT = 5; burst(u.x, u.z, 1.6, 0x9fe4ff); return true; }
    if (slot === 1) {
      const seen = new Set();
      const base = Math.atan2(a.x, a.z);
      for (let i = -3; i <= 3; i++) {
        const g = base + i * 0.12;
        shoot(u, { speed: 17, range: 8, rad: 0.25, size: 0.18, color: 0x9fe4ff, dx: Math.sin(g), dz: Math.cos(g), hit: function (s, e) {
          if (seen.has(e)) return true;
          seen.add(e);
          strike(u, e, lvlVal(u, 1, 20, 15) + u.ad, 0);
          slowUnit(e, 0.35, 2);
          return true;
        } });
      }
      return true;
    }
    if (slot === 2) {
      const s = shoot(u, { speed: 16, range: 30, size: 0.3, color: 0xd8f4ff, dx: a.x, dz: a.z, block: false, hit: function () { return false; } });
      addZone({ life: 3, tick: function () {
        for (let i = 0; i < champs.length; i++) {
          const c = champs[i];
          if (c.team !== u.team && c.alive && dist(c, s.x, s.z) < 5) c.revealT = gameTime + 3;
        }
        return !s.on;
      } });
      return true;
    }
    let flew = 0;
    let px = u.x;
    let pz = u.z;
    shoot(u, { speed: 15, range: 40, rad: 0.7, size: 0.6, color: 0xbff0ff, dx: a.x, dz: a.z, hit: function (s, e) {
      if (!e.isChamp) return false;
      flew = Math.sqrt((s.x - px) * (s.x - px) + (s.z - pz) * (s.z - pz));
      strike(u, e, lvlVal(u, 3, 200, 200) + u.ap, 1);
      stunUnit(e, Math.min(3, 1 + flew * 0.1));
      burst(e.x, e.z, 2.4, 0xbff0ff);
      area(u, e.x, e.z, 2.4, function (o) { if (o !== e) strike(u, o, lvlVal(u, 3, 100, 100), 1); });
      return true;
    } });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d > 3 && d < 16 && t.hp < t.maxHp * 0.6 && cast(u, 3, t.x, t.z)) return;
    if (u.cd[0] <= 0 && t.isChamp && d < 6.5) cast(u, 0, t.x, t.z);
    if (u.cd[1] <= 0 && d < 7.5 && (t.isChamp || u.mp > u.maxMp * 0.6)) cast(u, 1, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['냉찜질', '평타에 맞은 적은 1.2초 동안 둔화됩니다.'],
  desc: ['5초 동안 공격 속도와 평타 피해가 오릅니다.', '부채꼴로 얼음팩 7개를 쏴 둔화시킵니다.', '눈을 굴려 지나는 곳의 적을 드러냅니다.', '맵을 가로지르는 얼음팩을 쏩니다. 멀리 날아갈수록 오래 기절시킵니다.']
}, ic('#0e2c40', '#bff0ff', keysOf('AS'), [P.arrow, P.bolt, P.cone, P.eye, P.arrow]));
addHero('jinx', heroDef('부스터 과다족', '⚡', { hp: 580, hpg: 105, mp: 260, mpg: 45, ad: 59, adg: 3.2, armor: 26, arg: 4.7, mr: 30, mrg: 1.3, speed: 3.3, as: 0.65, range: 5.2, regen: 1.2, mpr: 1.5 }, [
  sk('음료 교체', 'K_JXQ', [0.9, 0.9, 0.9, 0.9, 0.9], [0, 0, 0, 0, 0], 6.8),
  sk('카페인 충격', 'K_JXW', [9, 8, 7, 6, 5], [50, 60, 70, 80, 90], 12),
  sk('안 치운 덤벨', 'K_JXE', [24, 21, 18, 15, 12], [70, 70, 70, 70, 70], 8),
  sk('대용량 부스터', 'K_JXR', [85, 70, 55], [100, 100, 100], 40)
]), {
  name: '부스터 과다족', cls: '원딜', role: '심장이 먼저 달린다', model: 'rocket', ring: 1.0, handY: 0.95, color: 0xff6ab0, sfx: 10, letter: 'I', passive: 'P_JX', ord: [0, 1, 2], rec: [14, 24, 18, 19],
  reset: function (u) { u.ex = { big: false, spin: 0, spinT: 0 }; },
  stats: function (u) { u.range = u.def.range + (u.ex && u.ex.big ? 1.1 + 0.15 * u.sl[0] : 0); },
  update: function (u, dt) {
    if (u.ex.spinT > 0) { u.ex.spinT -= dt; if (u.ex.spinT <= 0) u.ex.spin = 0; }
    if (u.ex.big && u.mp < 20) { u.ex.big = false; recalc(u); }
  },
  attack: function (u, t) {
    if (u.ex.big) {
      u.atkCd *= 1.2;
      u.mp -= urf ? 0 : 20;
      atkShot(u, t, 0xff9a3a, 13, atkDmg(u) * 1.1, function (e) { burst(e.x, e.z, 1.4, 0xff9a3a); area(u, e.x, e.z, 1.6, function (o) { if (o !== e) damage(u, o, u.ad * 0.9, 0); }); });
    } else {
      u.ex.spin = Math.min(3, u.ex.spin + 1);
      u.ex.spinT = 2.5;
      u.atkCd /= 1 + u.ex.spin * 0.18;
      atkShot(u, t, 0x8fe8ff, 19, atkDmg(u), null);
    }
    return true;
  },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) { u.ex.big = !u.ex.big; u.ex.spin = 0; recalc(u); burst(u.x, u.z, 1.2, u.ex.big ? 0xff9a3a : 0x8fe8ff); return true; }
    const a = aimDir(u, tx, tz);
    if (slot === 1) {
      u.lockT = Math.max(u.lockT, 0.45);
      u.order = 0;
      delay(0.4, function () {
        if (!u.alive || u.stunT > 0 || u.airT > 0) return;
        shoot(u, { speed: 28, range: 12, rad: 0.35, size: 0.3, color: 0x8fe8ff, dx: a.x, dz: a.z, hit: function (s, e) { strike(u, e, lvlVal(u, 1, 30, 45) + u.ad * 1.2, 0); slowUnit(e, 0.55, 2); e.revealT = gameTime + 2; return true; } });
      });
      return true;
    }
    if (slot === 2) {
      const p = aimPoint(u, tx, tz, 7);
      for (let i = -1; i <= 1; i++) {
        const x = clampX(p.x - p.dz * i * 1.5);
        const z = clampZ(p.z + p.dx * i * 1.5);
        addZone({ life: 5, mesh: marker(x, z, 0.6, 0xff6ab0), tick: function (q) {
          if (q.age < 0.7) return false;
          collectCircle(u.team, x, z, 0.8, false);
          let hit = null;
          for (let k = 0; k < hitN; k++) if (hitBuf[k].isChamp) hit = hitBuf[k];
          if (!hit) return false;
          rootUnit(hit, 1.5);
          strike(u, hit, lvlVal(u, 2, 70, 50) + u.ap, 1);
          burst(x, z, 1.8, 0xff6ab0);
          return true;
        } });
      }
      return true;
    }
    let flew = 0;
    const px = u.x;
    const pz = u.z;
    shoot(u, { speed: 18, range: 40, rad: 0.7, size: 0.65, color: 0xff6ab0, dx: a.x, dz: a.z, hit: function (s, e) {
      if (!e.isChamp) return false;
      flew = Math.sqrt((s.x - px) * (s.x - px) + (s.z - pz) * (s.z - pz));
      const k = Math.min(1, 0.4 + flew * 0.06);
      burst(e.x, e.z, 3, 0xff6ab0);
      addShake(0.4, 0.3);
      strike(u, e, (lvlVal(u, 3, 200, 100) + u.ad + (e.maxHp - e.hp) * 0.25) * k, 0);
      area(u, e.x, e.z, 2.6, function (o) { if (o !== e) strike(u, o, (lvlVal(u, 3, 150, 80) + u.ad * 0.7) * k, 0); });
      return true;
    } });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d > 4 && t.hp < t.maxHp * 0.4 && cast(u, 3, t.x, t.z)) return;
    const big = d > 5.4 && u.mp > 60;
    if (u.cd[0] <= 0 && big !== u.ex.big) cast(u, 0, t.x, t.z);
    if (t.isChamp && u.cd[1] <= 0 && d > 3 && d < 11 && cast(u, 1, t.x, t.z)) return;
    if (t.isChamp && u.cd[2] <= 0 && d < 6) cast(u, 2, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function (u) { return u.ex.spin; },
  passiveText: ['손떨림', '캔으로 계속 쏘면 공격 속도가 최대 3번까지 오릅니다.'],
  desc: ['캔과 대용량통을 바꿉니다. 대용량통은 사거리가 길고 광역 피해를 주지만 발당 기력 20을 씁니다.', '0.4초 뒤 카페인을 쏴 둔화시키고 위치를 드러냅니다.', '덤벨 3개를 던집니다. 밟은 회원은 속박됩니다.', '맵을 가로지르는 부스터를 쏩니다. 멀수록, 적의 잃은 체력이 많을수록 강합니다.']
}, ic('#3a1030', '#ff9ad0', keysOf('JX'), [P.bolt, P.spin, P.beam, P.trap, P.star]));
