'use strict';
function dawnPop(u, e) {
  if (e.dawnBy !== u || e.dawnT < gameTime || !e.alive) return;
  e.dawnT = 0;
  discFx(e.x, 1.2, e.z, 0.2, 1.1, 0xffd86a, 0.25);
  damage(u, e, 24 + u.level * 6, 1);
}
function dawnMark(u, e) { e.dawnBy = u; e.dawnT = gameTime + 4; }
addHero('leona', heroDef('요가 고수', '🌞', { hp: 680, hpg: 108, mp: 300, mpg: 40, ad: 60, adg: 3, armor: 43, arg: 4.8, mr: 32, mrg: 2, speed: 3.35, as: 0.625, range: 1.75, regen: 1.7, mpr: 1.4 }, [
  sk('나무 자세', 'K_LEQ', [6, 5.5, 5, 4.5, 4], [35, 40, 45, 50, 55], 2),
  sk('명상', 'K_LEW', [14, 13, 12, 11, 10], [60, 60, 60, 60, 60], 3),
  sk('매트 던지기', 'K_LEE', [13, 12, 11, 10, 9], [60, 60, 60, 60, 60], 8),
  sk('태양 경배 자세', 'K_LER', [90, 75, 60], [100, 100, 100], 10)
]), {
  name: '요가 고수', cls: '탱커', role: '매트 한 장의 평화', model: 'dawn', ring: 1.25, handY: 0.9, color: 0xffd86a, sfx: 34, letter: 'E', passive: 'P_LE', ord: [1, 2, 0], rec: [19, 17, 24, 14],
  reset: function (u) { u.ex = { qT: 0 }; },
  update: function (u, dt) { if (u.ex.qT > 0) u.ex.qT -= dt; },
  attack: function (u, t) {
    const q = u.ex.qT > 0;
    if (!meleeHit(u, t, q ? lvlVal(u, 0, 20, 25) + u.ap * 0.3 : 0, 1)) return true;
    if (q) { u.ex.qT = 0; if (t.alive && !t.isStruct) { stunUnit(t, 1); dawnMark(u, t); } burst(t.x, t.z, 1.6, 0xffd86a); }
    else dawnPop(u, t);
    return true;
  },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) { u.ex.qT = 5; u.atkCd = 0; return true; }
    if (slot === 1) {
      guard(u, 0.35, 3);
      burst(u.x, u.z, 1.8, 0xffd86a);
      delay(3, function () {
        if (!u.alive) return;
        burst(u.x, u.z, 3, 0xffd86a);
        if (area(u, u.x, u.z, 2.8, function (e) { strike(u, e, lvlVal(u, 1, 50, 35) + u.ap * 0.4, 1); dawnMark(u, e); })) guard(u, 0.35, 2);
      });
      return true;
    }
    const a = aimDir(u, tx, tz);
    if (slot === 2) {
      let done = false;
      shoot(u, { speed: 18, range: 8, rad: 0.45, size: 0.3, color: 0xfff0b0, dx: a.x, dz: a.z, hit: function (s, e) {
        strike(u, e, lvlVal(u, 2, 50, 35) + u.ap * 0.4, 1);
        dawnMark(u, e);
        if (!e.isChamp || done || !u.alive || u.stunT > 0 || u.airT > 0) return false;
        done = true;
        rootUnit(e, 0.8);
        const d = dist(e, u.x, u.z);
        if (d > 1.4) leap(u, e.x - (e.x - u.x) / d * 1.2, e.z - (e.z - u.z) / d * 1.2, 0.25, 0.5, null);
        return true;
      } });
      return true;
    }
    const p = aimPoint(u, tx, tz, 10);
    addZone({ life: 1, mesh: marker(p.x, p.z, 2.8, 0xffd86a), tick: function (q) {
      if (q.age < 0.6) return false;
      beamFx(p.x, p.z - 0.1, 8, p.x, p.z);
      burst(p.x, p.z, 3.2, 0xffd86a);
      addShake(0.4, 0.3);
      area(u, p.x, p.z, 2.8, function (e) {
        strike(u, e, lvlVal(u, 3, 150, 100) + u.ap * 0.8, 1);
        dawnMark(u, e);
        if (dist(e, p.x, p.z) < 1.4 + e.radius) stunUnit(e, 1.6);
        else slowUnit(e, 0.8, 1.6);
      });
      return true;
    } });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d > 1 && d < 9 && cast(u, 3, t.x, t.z)) return;
    if (t.isChamp && u.cd[2] <= 0 && d > 2.5 && d < 7.5 && hr > 0.45 && cast(u, 2, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 2.6) cast(u, 0, t.x, t.z);
    if (u.cd[1] <= 0 && d < 3 && (t.isChamp || hr < 0.6)) cast(u, 1, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['평온', '스킬에 맞은 적에게 스티커를 남기고, 다음 평타로 추가 피해를 줍니다.'],
  desc: ['다음 평타가 1초 동안 기절시킵니다.', '3초 동안 피해를 35% 덜 받고, 끝나면 주변을 폭발시킵니다.', '매트를 던져 처음 맞은 회원에게 날아가 속박합니다.', '0.6초 뒤 지정 지점에 햇살을 떨어뜨립니다. 중앙은 기절, 바깥은 둔화입니다.']
}, ic('#40300c', '#ffe08a', keysOf('LE'), [P.star, P.sword, P.shield, P.arrow, P.down]));
addHero('amumu', heroDef('근육통 회원', '🩹', { hp: 690, hpg: 104, mp: 290, mpg: 40, ad: 57, adg: 3.8, armor: 33, arg: 4, mr: 32, mrg: 2, speed: 3.35, as: 0.64, range: 1.7, regen: 1.8, mpr: 1.6 }, [
  sk('파스 던지기', 'K_AMQ', [14, 13, 12, 11, 10], [30, 35, 40, 45, 50], 9),
  sk('눈물 웅덩이', 'K_AMW', [1.5, 1.5, 1.5, 1.5, 1.5], [0, 0, 0, 0, 0], 2.6),
  sk('앓는 소리', 'K_AME', [8, 7, 6, 5, 4], [35, 35, 35, 35, 35], 3),
  sk('전신 근육통', 'K_AMR', [120, 100, 80], [100, 100, 100], 4.2)
]), {
  name: '근육통 회원', cls: '탱커', role: '어제 하체를 했다', model: 'wrap', ring: 1.1, handY: 0.55, color: 0x6affc0, sfx: 34, letter: 'U', passive: 'P_AM', ord: [2, 1, 0], rec: [19, 17, 24, 14],
  reset: function (u) { u.ex = { wet: false }; },
  update: function (u) { if (u.drT < gameTime + 0.5) guard(u, 0.1, 1); },
  attack: function (u, t) { if (meleeHit(u, t, t.isStruct ? 0 : u.level * 2 + 6, 1) && u.cd[2] > 0.5) u.cd[2] -= 0.5; return true; },
  recast: function (u, slot) {
    if (slot !== 1 || !u.ex.wet) return false;
    u.ex.wet = false;
    return true;
  },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) {
      const a = aimDir(u, tx, tz);
      shoot(u, { speed: 17, range: 9, rad: 0.45, size: 0.3, color: 0xe8e0c0, dx: a.x, dz: a.z, hit: function (s, e) {
        strike(u, e, lvlVal(u, 0, 70, 45) + u.ap * 0.85, 1);
        stunUnit(e, 1);
        const d = dist(e, u.x, u.z);
        if (u.alive && u.stunT <= 0 && d > 1.4) leap(u, e.x - (e.x - u.x) / d * 1.2, e.z - (e.z - u.z) / d * 1.2, 0.25, 0.6, null);
        return true;
      } });
      return true;
    }
    if (slot === 1) {
      u.ex.wet = true;
      let next = 0;
      addZone({ life: 9999, mesh: marker(u.x, u.z, 2.6, 0x6affc0), tick: function (q, dt) {
        q.mesh.position.set(u.x, 0.1, u.z);
        if (!u.alive || !u.ex.wet) { u.ex.wet = false; return true; }
        u.mp -= urf ? 0 : 8 * dt;
        if (u.mp <= 0) { u.mp = 0; u.ex.wet = false; return true; }
        if (q.age >= next) { next += 0.5; area(u, u.x, u.z, 2.6, function (e) { damage(u, e, lvlVal(u, 1, 6, 2) + e.maxHp * 0.005, 1); }); }
        return false;
      } });
      return true;
    }
    if (slot === 2) {
      burst(u.x, u.z, 3, 0x6affc0);
      area(u, u.x, u.z, 3, function (e) { strike(u, e, lvlVal(u, 2, 65, 35) + u.ap * 0.5, 1); });
      return true;
    }
    burst(u.x, u.z, 4.4, 0xe8e0c0);
    addShake(0.5, 0.4);
    area(u, u.x, u.z, 4.2, function (e) { strike(u, e, lvlVal(u, 3, 150, 100) + u.ap * 0.8, 1); stunUnit(e, 1.75); });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 3.8 && cast(u, 3, t.x, t.z)) return;
    if (t.isChamp && u.cd[0] <= 0 && d > 2.5 && d < 8.5 && hr > 0.4 && cast(u, 0, t.x, t.z)) return;
    if (u.cd[1] <= 0 && (d < 2.6) !== u.ex.wet && (u.ex.wet || u.mp > 60)) cast(u, 1, t.x, t.z);
    if (u.cd[2] <= 0 && d < 2.8) cast(u, 2, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['이미 아픈 몸', '항상 피해를 10% 덜 받고, 평타를 칠 때마다 앓는 소리의 재사용 대기시간이 줄어듭니다.'],
  desc: ['파스를 던져 처음 맞은 적에게 날아가 1초 동안 기절시킵니다.', '켜고 끄는 눈물 웅덩이. 초당 기력 8을 쓰며 주변 적의 체력을 깎습니다.', '주변 적에게 피해를 줍니다.', '주변의 모든 적을 1.75초 동안 기절시킵니다.']
}, ic('#14322a', '#d8f4e0', keysOf('AM'), [P.heart, P.arrow, P.ring, P.spin, P.blades]));
function shadeSlash(u, x, z) {
  ringFx(x, z, 0.6, 2.3, 0xff3a4a, 0.3);
  area(u, x, z, 2.2, function (e) { strike(u, e, lvlVal(u, 2, 50, 20) + u.ad * 0.6, 0); slowUnit(e, 0.3, 1.5); });
}
function shadeStar(u, x, z, tx, tz, seen) {
  const dx = tx - x;
  const dz = tz - z;
  const d = Math.sqrt(dx * dx + dz * dz) || 1;
  shoot(u, { x: x, z: z, speed: 19, range: 9, rad: 0.3, size: 0.26, color: 0xff5a6a, dx: dx / d, dz: dz / d, hit: function (s, e) {
    strike(u, e, (lvlVal(u, 0, 70, 35) + u.ad * 0.8) * (seen.has(e) ? 0.6 : 1), 0);
    seen.add(e);
    return false;
  } });
}
function shadeClone(u, x, z, life) {
  const g = new THREE.Group();
  mdAdd(g, 'shade', 'body', u.team, 0.022);
  const veil = new THREE.Mesh(shotGeo, fxMat(0xff3a4a, 0.22));
  veil.scale.set(0.6, 1.2, 0.6);
  veil.position.y = 1.1;
  g.add(veil);
  g.position.set(x, 0, z);
  g.rotation.y = u.yaw;
  u.ex.shadow = addZone({ life: life, mesh: g, x: x, z: z, used: false, tick: function (q) { q.mesh.position.set(q.x, Math.sin(q.age * 5) * 0.05, q.z); return !u.alive; } });
}
addHero('zed', heroDef('쌍둥이', '👯', { hp: 610, hpg: 106, mp: 100, mpg: 0, ad: 63, adg: 3.4, armor: 32, arg: 4.7, mr: 32, mrg: 2, speed: 3.45, as: 0.65, range: 1.7, regen: 1.4, mpr: 6 }, [
  sk('원판 날리기', 'K_ZDQ', [6, 5.5, 5, 4.5, 4], [30, 28, 26, 24, 22], 8.5),
  sk('쌍둥이 부르기', 'K_ZDW', [20, 18, 16, 14, 12], [30, 25, 20, 15, 10], 7),
  sk('둘이서 휘두르기', 'K_ZDE', [5, 4.5, 4, 3.5, 3], [30, 30, 30, 30, 30], 2.1),
  sk('빨간 스티커', 'K_ZDR', [120, 100, 80], [0, 0, 0], 6.5)
]), {
  name: '쌍둥이', cls: '암살자', role: '회원권은 하나', model: 'shade', ring: 1.0, handY: 0.95, color: 0xff3a4a, sfx: 14, letter: 'Z', passive: 'P_ZD', ord: [0, 2, 1], rec: [14, 24, 18, 19],
  reset: function (u) { u.ex = { shadow: null, markAt: -99 }; },
  update: function () {},
  attack: function (u, t) {
    const low = !t.isStruct && t.hp < t.maxHp * 0.5;
    meleeHit(u, t, low ? t.maxHp * 0.06 : 0, 1);
    return true;
  },
  recast: function (u, slot) {
    const s = u.ex.shadow;
    if (slot !== 1 || !s || !s.on || s.used || u.lockT > 0) return false;
    s.used = true;
    const x = u.x;
    const z = u.z;
    burst(x, z, 1.4, 0xff3a4a);
    u.x = s.x;
    u.z = s.z;
    s.x = x;
    s.z = z;
    u.order = 0;
    burst(u.x, u.z, 1.4, 0xff3a4a);
    return true;
  },
  cast: function (u, slot, tx, tz) {
    const s = u.ex.shadow && u.ex.shadow.on ? u.ex.shadow : null;
    if (slot === 0) {
      aimDir(u, tx, tz);
      const seen = new Set();
      shadeStar(u, u.x, u.z, tx, tz, seen);
      if (s) shadeStar(u, s.x, s.z, tx, tz, seen);
      return true;
    }
    if (slot === 1) {
      const p = aimPoint(u, tx, tz, 7);
      shadeClone(u, p.x, p.z, 4.5);
      burst(p.x, p.z, 1.4, 0xff3a4a);
      return true;
    }
    if (slot === 2) {
      shadeSlash(u, u.x, u.z);
      if (s) shadeSlash(u, s.x, s.z);
      return true;
    }
    const t = need(pickNear(u, tx, tz, 6.5, null));
    if (!t) return false;
    if (!t.isChamp) { castFail = '회원만 지정할 수 있습니다'; return false; }
    shadeClone(u, u.x, u.z, 6);
    burst(u.x, u.z, 1.6, 0xff3a4a);
    const a = aimDir(u, t.x, t.z);
    u.x = clampX(t.x + a.x * 1.2);
    u.z = clampZ(t.z + a.z * 1.2);
    u.yaw = Math.atan2(-a.x, -a.z);
    u.invulT = Math.max(u.invulT, 0.4);
    u.order = 0;
    burst(u.x, u.z, 1.6, 0xff3a4a);
    const hp0 = t.hp;
    const deaths = t.deaths;
    addZone({ life: 3, mesh: marker(t.x, t.z, 1, 0xff1a2a), tick: function (q) {
      q.mesh.position.set(t.x, 2.6, t.z);
      if (!t.alive || t.deaths !== deaths) return true;
      if (q.age < 2.5) return false;
      burst(t.x, t.z, 2.2, 0xff1a2a);
      strike(u, t, lvlVal(u, 3, 60, 40) + u.ad * 0.65 + Math.max(0, hp0 - t.hp) * (0.15 + 0.1 * rk(u, 3)), 0);
      return true;
    } });
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 6.2 && t.hp < t.maxHp * 0.8 && hr > 0.4 && cast(u, 3, t.x, t.z)) return;
    const s = u.ex.shadow;
    if (s && s.on && !s.used && hr < 0.3) { cast(u, 1, t.x, t.z); return; }
    if (t.isChamp && u.cd[1] <= 0 && !(s && s.on) && d < 8 && cast(u, 1, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 8 && cast(u, 0, t.x, t.z)) return;
    if (u.cd[2] <= 0 && (d < 2.1 || (s && s.on && dist(t, s.x, s.z) < 2.1))) cast(u, 2, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['협공', '체력이 절반 이하인 적을 평타로 치면 최대 체력의 6%를 더 줍니다.'],
  desc: ['원판을 던집니다. 쌍둥이가 있으면 쌍둥이도 함께 던집니다.', '쌍둥이를 보냅니다. W를 다시 누르면 쌍둥이와 자리를 바꿉니다.', '자신과 쌍둥이 주변을 휘둘러 둔화시킵니다.', '회원 뒤로 이동해 스티커를 찍습니다. 2.5초 뒤 그동안 준 피해의 일부가 더해져 터집니다.']
}, ic('#240c14', '#ff8a94', keysOf('ZD'), [P.skull, P.blades, P.clone, P.spin, P.down]));
function daggerSpin(u, x, z) {
  burst(x, z, 2.6, 0xff4a6a);
  area(u, x, z, 2.4, function (e) { strike(u, e, 50 + u.level * 9 + u.ad * 0.5 + u.ap * 0.4, 1); });
  u.cd[2] *= 0.25;
}
function daggerDrop(u, x, z) {
  const m = new THREE.Group();
  mdAdd(m, 'dagger', 'weapon', u.team, 0.018);
  m.rotation.x = Math.PI / 2;
  const d = addZone({ life: 4.5, mesh: m, dagger: true, x: x, z: z, tick: function (q) {
    q.mesh.position.set(q.x, q.age < 0.6 ? 0.5 + (0.6 - q.age) * 4 : 0.5, q.z);
    if (!u.alive) return true;
    if (q.age < 0.6 || dist(u, q.x, q.z) > 1.3) return false;
    daggerSpin(u, q.x, q.z);
    return true;
  } });
  u.ex.daggers.push(d);
  if (u.ex.daggers.length > 4) u.ex.daggers.shift();
}
addHero('kata', heroDef('핑크 덤벨러', '🩷', { hp: 600, hpg: 108, mp: 100, mpg: 0, ad: 58, adg: 3.2, ap: 20, apg: 5, armor: 28, arg: 4.7, mr: 34, mrg: 2, speed: 3.45, as: 0.66, range: 1.7, regen: 1.5, mpr: 20 }, [
  sk('튕기는 덤벨', 'K_KTQ', [11, 10, 9, 8, 7], [0, 0, 0, 0, 0], 6.2),
  sk('덤벨 떨구기', 'K_KTW', [15, 14, 13, 12, 11], [0, 0, 0, 0, 0], 3),
  sk('덤벨 점프', 'K_KTE', [14, 12.5, 11, 9.5, 8], [0, 0, 0, 0, 0], 7.5),
  sk('에어로빅 폭풍', 'K_KTR', [90, 60, 45], [0, 0, 0], 4.5)
]), {
  name: '핑크 덤벨러', cls: '암살자', role: '1kg의 춤', model: 'dagger', ring: 1.0, handY: 0.95, color: 0xff4a6a, sfx: 14, letter: 'K', passive: 'P_KT', ord: [0, 2, 1], rec: [14, 24, 18, 19],
  reset: function (u) { u.ex = { daggers: [], rT: 0, next: 0, tk: -1 }; },
  update: function (u, dt) {
    const tk = u.kills + u.assists;
    if (u.ex.tk >= 0 && tk > u.ex.tk) for (let i = 0; i < 4; i++) u.cd[i] -= 15;
    u.ex.tk = tk;
    if (!channelStep(u, dt)) return;
    u.ex.next -= dt;
    if (u.ex.next > 0) return;
    u.ex.next = 0.25;
    u.yaw += 2.2;
    startAnim(u, 1, 0.22);
    ringFx(u.x, u.z, 1, 4.5, 0xff4a6a, 0.25);
    const used = new Set();
    for (let i = 0; i < 3; i++) {
      const e = pickNear(u, u.x, u.z, 4.5, used);
      if (!e) break;
      used.add(e);
      beamFx(u.x, u.z, 1.1, e.x, e.z);
      strike(u, e, lvlVal(u, 3, 25, 13) + u.ad * 0.18 + u.ap * 0.19, 1);
    }
  },
  channel: function (u) { return u.ex.rT > 0; },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) {
      const t = need(pickNear(u, tx, tz, 6.2, null));
      if (!t) return false;
      aimDir(u, t.x, t.z);
      const used = new Set();
      let left = 3;
      const hop = function (x, z, e) {
        used.add(e);
        shoot(u, { x: x, z: z, speed: 15, range: 20, color: 0xff6a7a, size: 0.22, home: e, hit: function (s, v) {
          strike(u, v, lvlVal(u, 0, 75, 30) + u.ap * 0.35 + u.ad * 0.3, 1);
          if (used.size === 1) daggerDrop(u, clampX(v.x + s.dx * 1.6), clampZ(v.z + s.dz * 1.6));
          if (--left <= 0) return;
          let nx = null;
          let nd = 4;
          for (let i = 0; i < units.length; i++) {
            const m = units[i];
            if (m.team === u.team || !m.alive || m.isStruct || m.invulT > 0 || used.has(m)) continue;
            const d = dist(m, v.x, v.z);
            if (d < nd) { nd = d; nx = m; }
          }
          if (nx) hop(v.x, v.z, nx);
        } });
      };
      hop(u.x, u.z, t);
      return true;
    }
    if (slot === 1) { daggerDrop(u, u.x, u.z); u.speedBoostT = 1.3; u.speedBoost = 0.6; return true; }
    if (slot === 2) {
      const p = aimPoint(u, tx, tz, 7.5);
      for (let i = 0; i < u.ex.daggers.length; i++) {
        const d = u.ex.daggers[i];
        if (d.on && Math.abs(d.x - p.x) + Math.abs(d.z - p.z) < 2) { p.x = d.x; p.z = d.z; }
      }
      burst(u.x, u.z, 1.2, 0xff4a6a);
      u.x = p.x;
      u.z = p.z;
      u.order = 0;
      burst(u.x, u.z, 1.4, 0xff4a6a);
      const e = pickNear(u, u.x, u.z, 1.8, null);
      if (e) strike(u, e, lvlVal(u, 2, 20, 15) + u.ad * 0.4 + u.ap * 0.25, 1);
      return true;
    }
    u.ex.rT = 2.5;
    u.ex.next = 0;
    u.order = 0;
    return true;
  },
  ai: function (u, t, hr, d) {
    if (t.isChamp && u.cd[3] <= 0 && d < 3.5 && cast(u, 3, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 6.2 && cast(u, 0, t.x, t.z)) return;
    if (u.cd[2] <= 0 && t.isChamp && d > 2 && d < 8 && hr > 0.45 && cast(u, 2, t.x, t.z)) return;
    if (u.cd[1] <= 0 && d < 3) cast(u, 1, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['굴러다니는 덤벨', '바닥의 덤벨에 닿으면 주변을 휩쓸고 도약 대기시간이 75% 줄어듭니다. 처치에 관여하면 모든 스킬이 15초 줄어듭니다.'],
  desc: ['덤벨이 최대 3명에게 튕기고 첫 대상 뒤에 떨어집니다.', '발밑에 덤벨을 던지고 빨라집니다.', '지정 지점이나 덤벨으로 순간이동합니다.', '2.5초 동안 회전하며 가까운 적 3명에게 덤벨을 뿌립니다. 이동하면 취소됩니다.']
}, ic('#30101a', '#ff9aa8', keysOf('KT'), [P.blades, P.arrow, P.down, P.bolt, P.spin]));
addHero('soraka', heroDef('정수기 요정', '💧', { hp: 605, hpg: 98, mp: 425, mpg: 40, ad: 50, adg: 3, ap: 30, apg: 7, armor: 32, arg: 5.2, mr: 30, mrg: 1.3, speed: 3.35, as: 0.625, range: 5.5, regen: 1.2, mpr: 2.2 }, [
  sk('물통 떨구기', 'K_SRQ', [8, 7, 6, 5, 4], [60, 65, 70, 75, 80], 8),
  sk('물 한 모금', 'K_SRW', [8, 7, 6, 5, 4], [50, 50, 50, 50, 50], 6),
  sk('조용히 하세요', 'K_SRE', [20, 19, 18, 17, 16], [70, 70, 70, 70, 70], 8.5),
  sk('정수기 개방', 'K_SRR', [130, 115, 100], [100, 100, 100], 60)
]), {
  name: '정수기 요정', cls: '지원가', role: '모두를 살리는 정수기', model: 'healer', ring: 1.0, handY: 0.95, color: 0xc8a8ff, sfx: 10, letter: 'S', passive: 'P_SR', ord: [0, 1, 2], rec: [23, 20, 15, 9], ap: true,
  reset: function (u) { u.ex = {}; },
  update: function (u) {
    if (u !== player && u.cd[3] <= 0 && u.sl[3] > 0 && weakMate(u, 80, 0.3)) cast(u, 3, u.x, u.z);
    if (weakMate(u, 14, 0.4)) { u.speedBoostT = 0.2; u.speedBoost = 0.25; }
  },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) {
      const p = aimPoint(u, tx, tz, 8);
      addZone({ life: 1, mesh: marker(p.x, p.z, 1.9, 0xc8a8ff), tick: function (q) {
        if (q.age < 0.45) return false;
        beamFx(p.x, p.z - 0.1, 7, p.x, p.z);
        burst(p.x, p.z, 2.2, 0xc8a8ff);
        let champ = false;
        area(u, p.x, p.z, 1.9, function (e) { champ = champ || e.isChamp; strike(u, e, lvlVal(u, 0, 85, 35) + u.ap * 0.35, 1); slowUnit(e, 0.3, 2); });
        if (champ && u.alive) healUnit(u, lvlVal(u, 0, 50, 20) + u.ap * 0.3);
        return true;
      } });
      return true;
    }
    if (slot === 1) {
      const c = need(mateNear(u, tx, tz, 7, false));
      if (!c) return false;
      if (u.hp < u.maxHp * 0.12) { castFail = '체력이 부족합니다'; return false; }
      u.hp -= u.maxHp * 0.08;
      healUnit(c, lvlVal(u, 1, 90, 30) + u.ap * 0.6);
      beamFx(u.x, u.z, 1.1, c.x, c.z);
      burst(c.x, c.z, 1.5, 0x8affb0);
      return true;
    }
    if (slot === 2) {
      const p = aimPoint(u, tx, tz, 8.5);
      area(u, p.x, p.z, 2.4, function (e) { strike(u, e, lvlVal(u, 2, 70, 25) + u.ap * 0.4, 1); });
      addZone({ life: 1.5, mesh: marker(p.x, p.z, 2.4, 0x9a6aff), tick: function (q) {
        area(u, p.x, p.z, 2.4, function (e) { e.atkCd = Math.max(e.atkCd, 0.3); slowUnit(e, 0.2, 0.1); });
        if (q.age < 1.45) return false;
        area(u, p.x, p.z, 2.4, function (e) { rootUnit(e, 1.2); strike(u, e, lvlVal(u, 2, 70, 25), 1); });
        burst(p.x, p.z, 2.6, 0x9a6aff);
        return true;
      } });
      return true;
    }
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team !== u.team || !c.alive) continue;
      healUnit(c, (lvlVal(u, 3, 150, 100) + u.ap * 0.5) * (c.hp < c.maxHp * 0.4 ? 1.5 : 1));
      beamFx(c.x, c.z - 0.1, 7, c.x, c.z);
      burst(c.x, c.z, 2, 0x8affb0);
    }
    return true;
  },
  ai: function (u, t, hr, d) {
    const m = weakMate(u, 7, 0.75);
    if (m && u.cd[1] <= 0 && hr > 0.35 && cast(u, 1, m.x, m.z)) return;
    if (u.cd[0] <= 0 && d < 8 && cast(u, 0, t.x, t.z)) return;
    if (t.isChamp && u.cd[2] <= 0 && d < 8 && cast(u, 2, t.x, t.z)) return;
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['물 배달', '체력이 40% 아래인 아군이 가까이 있으면 빨라집니다.'],
  desc: ['물통을 떨어뜨려 피해와 둔화를 줍니다. 회원을 맞히면 체력을 회복합니다.', '자신의 체력 8%를 써서 아군을 치유합니다.', '공격을 막는 원을 만들고 1.5초 뒤 안의 적을 속박합니다.', '어디에 있든 모든 아군 회원을 치유합니다.']
}, ic('#24144a', '#e0ccff', keysOf('SR'), [P.heart, P.star, P.plus, P.ring, P.plus]));
addHero('lulu', heroDef('응원 단장', '🎉', { hp: 565, hpg: 96, mp: 350, mpg: 55, ad: 47, adg: 2.6, ap: 35, apg: 8, armor: 26, arg: 4.6, mr: 30, mrg: 1.3, speed: 3.35, as: 0.625, range: 5.5, regen: 1.2, mpr: 2.2 }, [
  sk('반짝이 수술', 'K_LUQ', [7, 7, 7, 7, 7], [50, 55, 60, 65, 70], 9.5),
  sk('햄스터 변신', 'K_LUW', [16, 15, 14, 13, 12], [65, 65, 65, 65, 65], 6.5),
  sk('하나만 더', 'K_LUE', [8, 8, 8, 8, 8], [60, 70, 80, 90, 100], 6.5),
  sk('순간 벌크업', 'K_LUR', [120, 100, 80], [100, 100, 100], 9)
]), {
  name: '응원 단장', cls: '지원가', role: '하나만 더를 외친다', model: 'pixie', ring: 1.0, handY: 0.95, color: 0xd8ff9a, sfx: 10, letter: 'P', passive: 'P_LU', ord: [2, 1, 0], rec: [23, 20, 15, 9], ap: true,
  reset: function (u) { u.ex = { hasteT: 0 }; },
  update: function () {},
  attack: function (u, t) {
    atkShot(u, t, 0xd8ff9a, 14, atkDmg(u), function (e) { if (e.alive) damage(u, e, 5 + u.level * 4 + u.ap * 0.15, 1); });
    return true;
  },
  cast: function (u, slot, tx, tz) {
    if (slot === 0) {
      const a = aimDir(u, tx, tz);
      shoot(u, { speed: 15, range: 9.5, rad: 0.45, size: 0.3, color: 0xd8ff9a, dx: a.x, dz: a.z, hit: function (s, e) { strike(u, e, lvlVal(u, 0, 70, 35) + u.ap * 0.4, 1); slowUnit(e, 0.6, 1.5); return false; } });
      return true;
    }
    if (slot === 1 || slot === 2) {
      const foe = pickNear(u, tx, tz, 6.5, null);
      const mate = mateNear(u, tx, tz, 6.5, true);
      const onFoe = foe !== null && dist(foe, tx, tz) < dist(mate, tx, tz);
      if (slot === 1) {
        if (onFoe) {
          stunUnit(foe, 0.4);
          slowUnit(foe, 0.6, lvlVal(u, 1, 1.2, 0.2));
          foe.atkCd = Math.max(foe.atkCd, lvlVal(u, 1, 1.2, 0.2));
          discFx(foe.x, 1.4, foe.z, 0.2, 1.3, 0xff8ad8, 0.5);
        } else {
          mate.speedBoostT = 3;
          mate.speedBoost = 0.3;
          mate.atkCd = 0;
          burst(mate.x, mate.z, 1.4, 0xd8ff9a);
        }
        return true;
      }
      if (onFoe) strike(u, foe, lvlVal(u, 2, 80, 40) + u.ap * 0.4, 1);
      else addShield(mate, lvlVal(u, 2, 80, 40) + u.ap * 0.55, 2.5);
      burst(onFoe ? foe.x : mate.x, onFoe ? foe.z : mate.z, 1.4, 0xd8ff9a);
      return true;
    }
    const c = mateNear(u, tx, tz, 9, true);
    const amt = lvlVal(u, 3, 300, 150) + u.ap * 0.45;
    addShield(c, amt, 6);
    healUnit(c, amt * 0.3);
    burst(c.x, c.z, 3, 0xd8ff9a);
    area(u, c.x, c.z, 2.6, function (e) { knockUp(e, 0.8); });
    const body = c.mesh.userData.body;
    body.scale.setScalar(1.35);
    addZone({ life: 6, tick: function (q) {
      if (c.alive && q.age < 5.95) { area(u, c.x, c.z, 2, function (e) { slowUnit(e, 0.3, 0.1); }); return false; }
      body.scale.setScalar(c.av !== null && c.av.big > 0 ? c.av.big : 1);
      return true;
    } });
    return true;
  },
  ai: function (u, t, hr, d) {
    const m = weakMate(u, 8, 0.4);
    if (u.cd[3] <= 0 && (m || hr < 0.3) && cast(u, 3, m ? m.x : u.x, m ? m.z : u.z)) return;
    const s = weakMate(u, 6, 0.7);
    if (u.cd[2] <= 0 && (s || hr < 0.6) && cast(u, 2, s ? s.x : u.x, s ? s.z : u.z)) return;
    if (u.cd[2] <= 0 && t.isChamp && d < 6 && cast(u, 2, t.x, t.z)) return;
    if (u.cd[0] <= 0 && d < 9 && cast(u, 0, t.x, t.z)) return;
    if (t.isChamp && u.cd[1] <= 0 && d < 6) cast(u, 1, t.x, t.z);
  },
  pas: function () { return 0; },
  count: function () { return 0; },
  passiveText: ['응원 소리', '평타를 칠 때 응원 소리가 추가 기합 피해를 줍니다.'],
  desc: ['반짝이 수술로 피해를 주고 둔화시킵니다.', '적에게 쓰면 햄스터로 만들어 공격을 막고, 아군에게 쓰면 빨라집니다.', '적에게 쓰면 피해를, 아군이나 자신에게 쓰면 보호막을 줍니다.', '아군을 커지게 해 보호막과 치유를 주고 주변 적을 띄웁니다.']
}, ic('#22381a', '#e0ffb0', keysOf('LU'), [P.clone, P.arrow, P.spin, P.shield, P.plus]));
