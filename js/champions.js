'use strict';
function startCastAnim(u, slot, eq) {
  if (u.kind === 'aatrox') {
    if (slot === 0) { if (u.qStacks === 1) startAnim(u, 1, 0.5); else if (u.qStacks === 2) startAnim(u, 6, 0.5); else startAnim(u, 4, 0.6); }
    else if (slot === 1) startAnim(u, 5, 0.4);
    else if (slot === 2) startAnim(u, 2, 0.25);
    else startAnim(u, 3, 0.8);
    return;
  }
  if (u.kind === 'yasuo') {
    if (slot === 0) { if (eq) startAnim(u, 4, 0.4); else if (u.bigQ) { u.bigQ = false; startAnim(u, 4, 0.9); } else startAnim(u, 6, 0.32); }
    else if (slot === 1) startAnim(u, 3, 0.5);
    else if (slot === 2) startAnim(u, 2, 0.25);
    else startAnim(u, 4, 1.0);
  } else if (slot === 3) {
    startAnim(u, 3, 0.7);
  } else {
    startAnim(u, 5, 0.35);
  }
}
function animateUnit(u, ud, dt) {
  const body = ud.body;
  const wp = ud.weapon;
  const moving = u.moving;
  let lean = moving ? 0.12 : 0;
  let lunge = 0;
  let wx = 0;
  let wy = 0;
  let wz = 0;
  let spin = 0;
  if (u.dashT > 0) { lean = 0.7; wx = ud.staff ? 0.6 : 0.5; }
  if (u.arcH > 0) lean = -1.0;
  if (u.animT > 0) {
    const p = 1 - u.animT / u.animDur;
    const s = Math.sin(p * Math.PI);
    u.animT -= dt;
    switch (u.animKind) {
      case 1:
        if (ud.staff) { wx = 1.2 * s; lean = 0.25 * s; lunge = 0.15 * s; }
        else {
          wy = 1.5 - 3.0 * p;
          wx = 1.35;
          spin = 0.7 - 1.4 * p;
          lean = 0.15 * s;
          lunge = 0.2 * s;
        }
        break;
      case 2: lean = 0.5 * s; lunge = 0.6 * s; wz = 0.7 * s; wx = 0.2 * s; break;
      case 6: lean = 0.4 * s; lunge = 0.7 * s; wz = 0.95 * s; wx = 0; break;
      case 3: wx = ud.staff ? -0.6 * s : -2.4 * s; lean = -0.25 * s; break;
      case 4: spin = p * 6.2832; lean = 0.3 * s; wx = 0.3; break;
      case 5: wx = 1.3 * s; lean = 0.3 * s; lunge = 0.2 * s; break;
      default: break;
    }
  }
  if (body) {
    body.position.y = moving ? Math.abs(Math.sin(gameTime * 11 + u.id)) * 0.09 : 0;
    body.position.z = lunge;
    body.rotation.x = lean;
    body.rotation.y = spin;
  }
  if (wp) {
    wp.rotation.x = wx;
    wp.rotation.y = wy;
    wp.position.z = 0.1 + wz;
  }
  const lg = ud.legs;
  if (lg) {
    const sw = moving ? Math.sin(gameTime * 12 + u.id) * 0.7 : 0;
    lg[0].rotation.x = sw;
    lg[1].rotation.x = -sw;
    if (ud.armL) ud.armL.rotation.x = -sw * 0.6;
  }
  if (ud.armR && wp) poseArm(ud.armR, ud.armSY, ud.armSZ, wp.position.y, wp.position.z);
}
function soldierCount(owner) {
  let n = 0;
  for (let i = 0; i < soldiers.length; i++) if (soldiers[i].on && soldiers[i].owner === owner) n++;
  return n;
}
function updateSoldiers(dt) {
  const kk = Math.min(1, dt * 8) * 0.5;
  for (let i = 0; i < soldiers.length; i++) {
    const a = soldiers[i];
    if (!a.on || a.state !== 0) continue;
    for (let j = i + 1; j < soldiers.length; j++) {
      const b = soldiers[j];
      if (!b.on || b.state !== 0 || b.owner !== a.owner) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d2 = dx * dx + dz * dz;
      if (d2 >= SOL_GAP * SOL_GAP * 0.85 || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const push = (SOL_GAP * 0.92 - d) * kk;
      a.x -= dx / d * push;
      a.z -= dz / d * push;
      b.x += dx / d * push;
      b.z += dz / d * push;
    }
  }
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (!s.on) { solRings[i].visible = false; solLinks[i].visible = false; continue; }
    const o = s.owner;
    let rate = 1;
    for (let k = 0; k < units.length; k++) {
      const tw = units[k];
      if (tw.kind !== 'tower' || tw.team === o.team || !tw.alive) continue;
      const tx = tw.x - s.x;
      const tz = tw.z - s.z;
      const tr = tw.range + tw.radius;
      if (tx * tx + tz * tz <= tr * tr) { rate = 2; break; }
    }
    s.danger = rate === 2;
    s.life -= dt * rate;
    s.age += dt;
    if (s.life <= 5) {
      s.sandT -= dt;
      if (s.sandT <= 0) {
        s.sandT = 0.18;
        discFx(s.x + (Math.random() - 0.5) * 0.8, 0.6 + Math.random() * 0.8, s.z + (Math.random() - 0.5) * 0.8, 0.1, 0.55, 0x7c6bff, 0.4);
      }
    }
    if (!s.warned && s.life <= 2) {
      s.warned = true;
      if (o.team === player.team) sfx(27, s.x, s.z);
    }
    const rcx = s.x - o.x;
    const rcz = s.z - o.z;
    const dd = rcx * rcx + rcz * rcz;
    if (s.life <= 0 || !o.alive || dd > SOL_MAX * SOL_MAX) {
      s.on = false;
      s.mesh.visible = false;
      solRings[i].visible = false;
      continue;
    }
    if (s.state === 1) {
      const dx = s.tx - s.x;
      const dz = s.tz - s.z;
      const d = Math.sqrt(dx * dx + dz * dz);
      const step = 26 * dt;
      if (d > 0.01) s.faceYaw = Math.atan2(dx, dz);
      let arrived = false;
      if (d <= step) { s.x = s.tx; s.z = s.tz; s.state = 0; arrived = true; }
      else { s.x += dx / d * step; s.z += dz / d * step; }
      for (let k = 0; k < walls.length; k++) {
        const w = walls[k];
        if (!w.on || w.team === o.team) continue;
        const wx = s.x - w.x;
        const wz = s.z - w.z;
        const along = wx * w.ax + wz * w.az;
        const across = wx * w.nx + wz * w.nz;
        if (Math.abs(along) <= w.half && Math.abs(across) <= 0.7) {
          if (s.state === 1) { s.state = 0; arrived = true; }
          break;
        }
      }
      collectCircle(o.team, s.x, s.z, arrived ? 1.4 : 0.9, false);
      for (let k = 0; k < hitN; k++) {
        const e = hitBuf[k];
        if (e.qStamp === s.castId) continue;
        e.qStamp = s.castId;
        damage(o, e, AZ_Q[rk(o, 0) - 1] + o.ap * azC(0, rk(o, 0)), 1);
        skillHit(o, e, 1);
        e.slowT = Math.max(e.slowT, 1);
        e.slowAmt = Math.max(e.slowAmt, 0.25);
        sparkBurst(e.x, 1.0, e.z, 8, 5, 3, 0xa58cff, 0.4);
        arcFx(e.x, 1.0, e.z, Math.atan2(s.tx - e.x, s.tz - e.z), 1.4, 0.9, 2.0, 1.3, 0xa58cff, 0.22, 0, 0);
      }
      if (arrived) {
        discFx(s.x, 0.4, s.z, 0.3, 1.2, 0x7c6bff, 0.3);
        sparkBurst(s.x, 0.3, s.z, 9, 5, 4, 0x7c6bff, 0.5);
      }
    }
    const sud = s.mesh.userData;
    let yaw = s.faced ? s.faceYaw : (o.team === 0 ? Math.PI / 2 : -Math.PI / 2);
    let lean = 0;
    let tilt = 0;
    let thr = 0;
    if (s.state === 1) {
      yaw = s.faceYaw;
      lean = 0.55;
      tilt = 1.35;
      thr = 0.25;
      s.trailT -= dt;
      if (s.trailT <= 0) {
        s.trailT = 0.05;
        rectFx(s.x - Math.sin(yaw) * 0.6, s.z - Math.cos(yaw) * 0.6, yaw, 0.7, 1.4, 0.2, 2.4, 0x7c6bff, 0.25, 0, 0);
        sparkFx(s.x, 0.3, s.z, (Math.random() - 0.5) * 2, 1.5 + Math.random() * 1.5, (Math.random() - 0.5) * 2, 0xc9b8ff, 0.4, 1, 8);
      }
    } else if (s.atkT > 0) {
      s.atkT -= dt;
      const sn = Math.sin((1 - s.atkT / s.atkDur) * Math.PI);
      yaw = s.faceYaw;
      tilt = 1.4 * sn;
      thr = 0.9 * sn;
      lean = 0.3 * sn;
      if (sn > 0.5) {
        const fyl = Math.sin(yaw);
        const fzl = Math.cos(yaw);
        sparkFx(s.x + fyl * (0.9 + thr * 1.4), 0.9, s.z + fzl * (0.9 + thr * 1.4), fyl * 2, 0.5, fzl * 2, s.team === player.team ? 0x4aa6ff : 0xff4a3a, 0.2, 1.6, 4);
      }
    }
    if (s.atkT > 0) s.glT = 0.45;
    else if (s.glT > 0) s.glT -= dt;
    const gk = s.glT > 0 ? Math.min(1, s.glT / 0.3) : 0;
    sud.atkGl[0].opacity = gk * 0.55;
    sud.atkGl[1].opacity = gk * 0.9;
    s.mesh.rotation.y = yaw;
    sud.body.rotation.x = lean;
    sud.spear.rotation.x = tilt;
    sud.spear.position.z = 0.1 + thr;
    poseArm(sud.armR, 1.0, 0, 0.62, 0.1 + thr);
    const rise = Math.min(1, s.age * 5);
    s.mesh.position.set(s.x, -1.3 * (1 - rise) + (s.state === 0 ? Math.sin(gameTime * 3 + i) * 0.03 : 0.12), s.z);
    s.mesh.visible = s.life > 2 || (((gameTime * 7) | 0) & 1) === 0;
    const rg = solRings[i];
    const act = dd <= SOL_CTRL * SOL_CTRL;
    rg.visible = o === player;
    rg.position.set(s.x, 0.12, s.z);
    const lk = solLinks[i];
    const lx = s.x - o.x;
    const lz = s.z - o.z;
    const ll = Math.sqrt(lx * lx + lz * lz);
    lk.visible = o.alive && ll > 0.5 && o.team === 0;
    if (lk.visible) {
      lk.position.set(o.x + lx * 0.5, 0.1, o.z + lz * 0.5);
      lk.rotation.y = Math.atan2(lx, lz);
      lk.scale.set(act ? 0.26 : 0.14, 1, ll);
      lk.material.opacity = act ? 0.85 : 0.45;
    }
    rg.material.color.setHex(act ? (o === player ? 0xffe08a : 0xff8a80) : 0x7a808a);
  }
}
const FX8C = [];
const FX8S = [];
for (let i = 0; i < 8; i++) { FX8C.push(Math.cos(i * Math.PI / 4)); FX8S.push(Math.sin(i * Math.PI / 4)); }
function yasuoCircleFx(u, tor) {
  ringFx(u.x, u.z, 0.5, 3.7, tor ? 0x59b9ff : 0xffffff, 0.5);
  ringFx(u.x, u.z, 0.2, 3.2, 0x7fd0ff, 0.6);
  discFx(u.x, 0.12, u.z, 0.6, 3.2, 0x59b9ff, 0.35);
  for (let i = 0; i < 8; i++) {
    rectFx(u.x + FX8C[i] * 1.6, u.z + FX8S[i] * 1.6, Math.atan2(FX8C[i], FX8S[i]), 0.35, 2.2, 0.1, 2.9, 0xffffff, 0.3, FX8C[i] * 3, FX8S[i] * 3);
  }
  if (tor) discFx(u.x, 1.0, u.z, 0.5, 3.1, 0x7cc9ff, 0.4);
}
function yasuoCircle(u) {
  collectCircle(u.team, u.x, u.z, 3.2, false);
  const tor = u.qStacks >= 2;
  const n = hitN;
  const qd = yaQDmg(u);
  for (let i = 0; i < n; i++) {
    const e = hitBuf[i];
    damage(u, e, qd, 0);
    skillHit(u, e, tor ? 2 : 1);
    if (tor) knockUp(e, 1.0);
  }
  yasuoCircleFx(u, tor);
  if (tor) { u.qStacks = 0; u.qStackT = 0; }
  else if (n > 0) { u.qStacks++; u.qStackT = 6; }
  u.atkCd = Math.max(u.atkCd, 0.5);
}
function yaDashUnit(u, px, pz) {
  let best = null;
  let bd = 1e9;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || e.isStruct || e.invulT > 0 || e.eMarkT > gameTime) continue;
    const ex = e.x - u.x;
    const ez = e.z - u.z;
    if (ex * ex + ez * ez > (4.75 + e.radius) * (4.75 + e.radius)) continue;
    const cx = e.x - px;
    const cz = e.z - pz;
    const cd = cx * cx + cz * cz;
    if (cd < bd) { bd = cd; best = e; }
  }
  return best;
}
function castYasuo(u, slot, tx, tz, eq) {
  let dx = tx - u.x;
  let dz = tz - u.z;
  let d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.01) { dx = Math.sin(u.yaw); dz = Math.cos(u.yaw); d = 1; }
  dx /= d;
  dz /= d;
  if (slot === 0) {
    if (eq) { u.eqQueued = true; u.eqLast = gameTime; return true; }
    u.yaw = Math.atan2(dx, dz);
    u.windT = 0;
    if (u.qStacks >= 2) {
      sfx(18, u.x, u.z);
      u.bigQ = true;
      ringFx(u.x, u.z, 0.6, 4.2, 0x59b9ff, 0.6);
      discFx(u.x, 0.8, u.z, 0.6, 3.2, 0x7cc9ff, 0.45);
      addShake(0.25, 0.25);
      spawnProj(u, 1, u.x + dx * 0.8, u.z + dz * 0.8, dx, dz, 9.5, 9.0, 0.7, yaQDmg(u), 0, 0xbfefff, null, true, 1.1);
      rectFx(u.x + dx * 1.6, u.z + dz * 1.6, u.yaw, 1.6, 3.2, 0.3, 6.0, 0x59b9ff, 0.32, dx * 10, dz * 10);
      rectFx(u.x + dx * 1.2, u.z + dz * 1.2, u.yaw, 0.5, 2.4, 0.06, 6.5, 0xffffff, 0.26, dx * 14, dz * 14);
      u.qStacks = 0;
      u.qStackT = 0;
      return true;
    }
    collectLine(u.team, u.x, u.z, dx, dz, 4.5, 0.5);
    const n = hitN;
    const qd = yaQDmg(u);
    for (let i = 0; i < n; i++) {
      const e = hitBuf[i];
      damage(u, e, qd, 0);
      skillHit(u, e, 1);
      discFx(e.x, 0.9, e.z, 0.15, 1.1, 0xffffff, 0.2);
      ringFx(e.x, e.z, 0.3, 1.7, 0x3fa6ff, 0.28);
    }
    const st = u.qStacks;
    const col = st >= 1 ? 0xdff6ff : 0xcdeeff;
    rectFx(u.x + dx * 2.3, u.z + dz * 2.3, u.yaw, 0.9, 4.6, 0.12, 5.0, 0x7fd0ff, 0.26, dx * 9, dz * 9);
    rectFx(u.x + dx * 2.4, u.z + dz * 2.4, u.yaw, 0.28, 4.8, 0.04, 5.2, 0xffffff, 0.2, dx * 12, dz * 12);
    for (let i = -1; i <= 1; i += 2) {
      rectFx(u.x + dx * 2.2 - dz * i * 0.55, u.z + dz * 2.2 + dx * i * 0.55, u.yaw + i * 0.08, 0.1, 2.6, 0.02, 3.4, col, 0.18, dx * 15, dz * 15);
      rectFx(u.x + dx * 2.6 - dz * i * 0.28, u.z + dz * 2.6 + dx * i * 0.28, u.yaw - i * 0.05, 0.08, 2.2, 0.02, 3.0, 0xffffff, 0.16, dx * 17, dz * 17);
    }
    discFx(u.x + dx * 4.3, 0.9, u.z + dz * 4.3, 0.2, 1.0, 0xffffff, 0.16);
    ringFx(u.x + dx * 0.9, u.z + dz * 0.9, 0.3, 1.5, 0x3fa6ff, 0.22);
    if (n > 0) { u.qStacks++; u.qStackT = 6; }
    return true;
  }
  if (slot === 1) {
    u.yaw = Math.atan2(dx, dz);
    const cx = u.x + dx * 2.2;
    const cz = u.z + dz * 2.2;
    addWall(u.team, u.x, u.z, dx, dz, 4, 2.2, YA_WW[rk(u, 1) - 1] / 6.6);
    ringFx(cx, cz, 0.5, 2.2, 0x59b0ff, 0.4);
    rectFx(cx, cz, u.yaw, 5.0, 0.8, 5.0, 0.2, 0x7cc9ff, 0.35, dx * 4, dz * 4);
    rectFx(cx + dx * 0.6, cz + dz * 0.6, u.yaw, 4.0, 0.5, 4.0, 0.1, 0x3fa6ff, 0.3, dx * 6, dz * 6);
    for (let i = -4; i <= 4; i++) sparkFx(cx - dz * i * 0.55, 0.2, cz + dx * i * 0.55, dx * 1.2, 3 + Math.random() * 3, dz * 1.2, 0x59b0ff, 0.7, 1, 6);
    return true;
  }
  if (slot === 2) {
    let best = null;
    let bd = 1e9;
    for (let i = 0; i < units.length; i++) {
      const e = units[i];
      if (e.team === u.team || !e.alive || e.isStruct || e.invulT > 0 || e.eMarkT > gameTime) continue;
      const ex = e.x - u.x;
      const ez = e.z - u.z;
      if (ex * ex + ez * ez > (4.75 + e.radius) * (4.75 + e.radius)) continue;
      const cx = e.x - tx;
      const cz = e.z - tz;
      const cd = cx * cx + cz * cz;
      const hr = e.radius + 1.1;
      if (cd <= hr * hr && cd < bd) { bd = cd; best = e; }
    }
    if (!best) { castFail = '커서 위치에 대상이 없습니다'; return false; }
    let ex = best.x - u.x;
    let ez = best.z - u.z;
    const el = Math.sqrt(ex * ex + ez * ez);
    if (el > 0.01) { ex /= el; ez /= el; } else { ex = dx; ez = dz; }
    const px = clampX(u.x + ex * 5.0);
    const pz = clampZ(u.z + ez * 5.0);
    const ddx = px - u.x;
    const ddz = pz - u.z;
    const len = Math.max(0.5, Math.sqrt(ddx * ddx + ddz * ddz));
    u.dvx = ddx / len * 16;
    u.dvz = ddz / len * 16;
    u.dashT = len / 16;
    u.dashKind = 0;
    u.windT = 0;
    u.yaw = Math.atan2(ex, ez);
    best.eMarkD = YA_EC[rk(u, 2) - 1];
    best.eMarkT = gameTime + best.eMarkD;
    best.eMarkBy = u;
    damage(u, best, (YA_E[rk(u, 2) - 1] + bonusAd(u) * 0.2 + u.ap * 0.6) * (1 + 0.25 * u.eStk), 1);
    if (u.eStk < 4) u.eStk++;
    u.eStkT = 5;
    if (u.kind === 'yasuo' && u.cd[0] > 0 && u.cd[0] <= 0.5) { u.cd[0] = 0; ringFx(u.x, u.z, 0.3, 1.6, 0x7fd0ff, 0.35); }
    skillHit(u, best, 1);
    for (let q = 0; q < 4; q++) discFx(u.x + ddx * q / 4, 0.9, u.z + ddz * q / 4, 0.5, 0.15, 0x59b9ff, 0.35 + q * 0.04);
    sparkDir(u.x, 0.6, u.z, -ex, -ez, 10, 6, 2.5, 1.5, 0x7cc9ff, 0.35);
    rectFx(u.x + ddx * 0.5 - ez * 0.5, u.z + ddz * 0.5 + ex * 0.5, u.yaw, 0.06, len, 0.02, len, 0xffffff, 0.22, 0, 0);
    rectFx(u.x + ddx * 0.5 + ez * 0.5, u.z + ddz * 0.5 - ex * 0.5, u.yaw, 0.06, len, 0.02, len, 0xffffff, 0.22, 0, 0);
    arcFx(best.x, 1.0, best.z, u.yaw + 3.1416, 1.7, 1.1, 2.4, 1.6, 0xffffff, 0.24, 0, 0);
    arcFx(best.x, 1.0, best.z, u.yaw + 3.1416 + 0.7, 1.3, 0.9, 2.0, 1.3, 0x3fa6ff, 0.2, 0, 0);
    sparkBurst(best.x, 1.0, best.z, 12, 6, 3, 0x59b9ff, 0.4);
    if (u.shield <= 0) u.mp = Math.min(100, u.mp + 7.5);
    rectFx(u.x + ddx * 0.5, u.z + ddz * 0.5, u.yaw, 0.8, len, 0.2, len, 0x66c0ff, 0.3, 0, 0);
    return true;
  }
  let best = null;
  let bd = 1e9;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || !e.isChamp || e.airT <= 0 || e.invulT > 0) continue;
    const ex = e.x - u.x;
    const ez = e.z - u.z;
    if (ex * ex + ez * ez > 196) continue;
    const cx = e.x - tx;
    const cz = e.z - tz;
    const cd = cx * cx + cz * cz;
    if (cd < bd) { bd = cd; best = e; }
  }
  if (!best) { castFail = '공중에 뜬 적 챔피언이 없습니다'; return false; }
  u.dashT = 0;
  u.dashKind = 0;
  u.eqQueued = false;
  u.windT = 0;
  let ex = best.x - u.x;
  let ez = best.z - u.z;
  const el = Math.sqrt(ex * ex + ez * ez);
  if (el > 0.01) { ex /= el; ez /= el; } else { ex = dx; ez = dz; }
  collectCircle(u.team, best.x, best.z, 4.0, true);
  ringFx(u.x, u.z, 0.5, 2.5, 0x59b9ff, 0.4);
  u.x = clampX(best.x + ex * 1.4);
  u.z = clampZ(best.z + ez * 1.4);
  u.yaw = Math.atan2(-ex, -ez);
  u.rHitN = 0;
  for (let i = 0; i < hitN && u.rHitN < 8; i++) {
    const e = hitBuf[i];
    if (!e.isChamp || (e !== best && e.airT <= 0)) continue;
    e.forceT = 0;
    e.arcH = 0;
    e.dashT = 0;
    e.windT = 0;
    e.stunT = Math.max(e.stunT, 1.0);
    e.airT = Math.max(e.airT, 1.0);
    e.airH = 2.2;
    u.rHit[u.rHitN++] = e;
    discFx(e.x, 1.5, e.z, 0.3, 1.6, 0xffffff, 0.3);
  }
  u.rT = 1.0;
  sparkBurst(u.x, 0.6, u.z, 26, 8, 7, 0x7cc9ff, 0.9);
  for (let q = 0; q < 4; q++) discFx(u.x, 0.5 + q * 0.7, u.z, 0.6, 2.6 - q * 0.4, 0x7cc9ff, 0.45);
  for (let i = 0; i < u.rHitN; i++) {
    const e = u.rHit[i];
    arcFx(e.x, 1.5, e.z, Math.random() * 6.28, 1.9, 1.3, 2.7, 1.9, 0xffffff, 0.35, 0, 0);
    arcFx(e.x, 1.2, e.z, Math.random() * 6.28, 1.5, 1.0, 2.2, 1.5, 0x3fa6ff, 0.3, 0, 0);
    sparkBurst(e.x, 1.4, e.z, 10, 6, 4, 0x7cc9ff, 0.6);
  }
  u.qStacks = (gameTime - u.eqLast < 3) ? Math.min(u.qStacks, 1) : 0;
  if (u.qStacks === 0) u.qStackT = 0;
  u.rPenT = 15;
  u.rFx = 0;
  addShake(0.5, 0.4);
  u.mp = 100;
  u.lockT = 1.0;
  u.invulT = 0.35;
  u.windT = 0;
  u.order = 0;
  ringFx(u.x, u.z, 0.5, 3.5, 0x59b9ff, 0.5);
  return true;
}
let outX = 0;
let outZ = 0;
function pushOutStruct(x, z, rad) {
  outX = x;
  outZ = z;
  for (let i = 0; i < structList.length; i++) {
    const s = structList[i];
    if (!s.alive) continue;
    const dx = outX - s.x;
    const dz = outZ - s.z;
    const r = s.colR + rad;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 < 1e-6) { outX = s.x + r; continue; }
    const k = r / Math.sqrt(d2);
    outX = s.x + dx * k;
    outZ = s.z + dz * k;
  }
}
function axPasMax(u) { return 22 - 12 * (u.level - 1) / 17; }
const axCh = [];
for (let i = 0; i < 6; i++) axCh.push({ on: false, src: null, tgt: null, t: 0, fxT: 0, fxR: 0, cx: 0, cz: 0, dx: 0, dz: 1, dmg: 0 });
function axTake(c) {
  if (c.axRT <= 0) return;
  c.axRT = Math.min(10, c.axRT + 5);
  c.axMsT = 10;
  sfx(33, c.x, c.z);
  ringFx(c.x, c.z, 0.5, 3.2, tcA(0xff4a4a, c.team), 0.5);
  ringFx(c.x, c.z, 0.3, 4.4, tcA(0xffb0a0, c.team), 0.7);
  discFx(c.x, 1.2, c.z, 0.5, 2.4, tcA(0xff7a6a, c.team), 0.35);
}
function axQResolve(u) {
  const st = u.axQN;
  const dx = u.axQDx;
  const dz = u.axQDz;
  const r = rk(u, 0) - 1;
  const base = (AX_Q[r] + u.ad * AX_QC[r]) * (1 + 0.25 * st);
  const cxx = u.x + dx * 1.8;
  const czz = u.z + dz * 1.8;
  let champHit = false;
  let tipHit = false;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || e.isStruct || e.invulT > 0 || !e.targetable) continue;
    const rx = e.x - u.x;
    const rz = e.z - u.z;
    const along = rx * dx + rz * dz;
    const across = Math.abs(-rx * dz + rz * dx);
    let hit = false;
    let tip = false;
    if (st === 0) {
      hit = along >= -e.radius && along <= 6.5 + e.radius && across <= 0.8 + e.radius;
      tip = hit && along >= 4.7;
    } else if (st === 1) {
      hit = along >= 0.2 && along <= 5.2 + e.radius && across <= 0.7 + along * 0.28 + e.radius;
      tip = hit && along >= 3.5;
    } else {
      const qx = e.x - cxx;
      const qz = e.z - czz;
      const qd = Math.sqrt(qx * qx + qz * qz);
      hit = qd <= 3.0 + e.radius;
      tip = hit && qd <= 1.5 + e.radius * 0.5;
    }
    if (!hit) continue;
    let dmg = base * (tip ? 1.75 : 1);
    if (!e.isChamp) dmg *= AX_QM[r];
    damage(u, e, dmg, 0);
    sparkBurst(e.x, 1.0, e.z, 6, 4, 4, teamIsRed(u.team) ? SHARD_RED : SHARD_BLUE, 0.6);
    skillHit(u, e, tip ? 2 : 1);
    if (tip) {
      knockUp(e, 0.25);
      discFx(e.x, 1.0, e.z, 0.3, 1.8, tcA(0xffffff, u.team), 0.2);
      ringFx(e.x, e.z, 0.3, 2.2, tcA(0xffd0c0, u.team), 0.3);
      sparkBurst(e.x, 0.8, e.z, 12, 6, 6, tcA(0xffd0c0, u.team), 0.5);
      if (u === player) addShake(0.15, 0.12);
    } else if (e.isChamp) sparkBurst(e.x, 0.9, e.z, 6, 4, 3, tcA(0xff6a5a, u.team), 0.4);
    if (e.isChamp) { champHit = true; if (tip) tipHit = true; }
  }
  if (champHit) u.pasT -= tipHit ? 4 : 2;
  const yaw = Math.atan2(dx, dz);
  if (st === 0) {
    rectFx(u.x + dx * 3.25, u.z + dz * 3.25, yaw, 1.6, 6.5, 0.6, 6.5, tcA(0xff3a3a, u.team), 0.3, 0, 0);
    rectFx(u.x + dx * 5.6, u.z + dz * 5.6, yaw, 1.7, 1.8, 0.6, 1.8, tcA(0xffd0c0, u.team), 0.3, 0, 0);
  } else if (st === 1) {
    rectFx(u.x + dx * 2.7, u.z + dz * 2.7, yaw, 3.6, 5.2, 1.0, 5.2, tcA(0xff3a3a, u.team), 0.3, 0, 0);
    rectFx(u.x + dx * 4.3, u.z + dz * 4.3, yaw, 4.2, 1.8, 1.2, 1.8, tcA(0xffd0c0, u.team), 0.3, 0, 0);
  } else {
    ringFx(cxx, czz, 1.0, 3.6, tcA(0xff3a3a, u.team), 0.4);
    discFx(cxx, 0.8, czz, 3.0, 3.4, tcA(0xff4a4a, u.team), 0.3);
    discFx(cxx, 0.9, czz, 1.5, 1.8, tcA(0xffd0c0, u.team), 0.3);
    addShake(0.3, 0.2);
  }
  if (st === 0) {
    rectFx(u.x + dx * 3.25, u.z + dz * 3.25, yaw, 0.7, 6.5, 0.4, 6.5, tcA(0x3a0606, u.team), 0.9, 0, 0);
    arcFx(u.x + dx * 4.4, 0.6, u.z + dz * 4.4, yaw, 1.5, 1.3, 2.0, 1.8, tcA(0xff5a4a, u.team), 0.3, dx * 6, dz * 6);
    arcFx(u.x + dx * 4.4, 0.7, u.z + dz * 4.4, yaw, 1.2, 1.0, 1.7, 1.5, tcA(0xffe0d8, u.team), 0.24, dx * 6, dz * 6);
    sparkDir(u.x + dx * 5.4, 0.7, u.z + dz * 5.4, dx, dz, 16, 9, 3, 3, tcA(0xff6a5a, u.team), 0.5);
  } else if (st === 1) {
    rectFx(u.x + dx * 2.7, u.z + dz * 2.7, yaw, 2.4, 5.2, 1.6, 5.2, tcA(0x3a0606, u.team), 0.9, 0, 0);
    arcFx(u.x + dx * 0.8, 0.6, u.z + dz * 0.8, yaw, 2.8, 4.8, 4.4, 5.8, tcA(0xff5a4a, u.team), 0.32, dx * 4, dz * 4);
    arcFx(u.x + dx * 1.0, 0.7, u.z + dz * 1.0, yaw, 2.4, 4.2, 3.9, 5.2, tcA(0xffe0d8, u.team), 0.26, dx * 4, dz * 4);
    sparkDir(u.x + dx * 4.0, 0.7, u.z + dz * 4.0, dx, dz, 18, 9, 5, 3, tcA(0xff6a5a, u.team), 0.55);
  } else {
    discFx(cxx, 0.1, czz, 2.6, 3.0, tcA(0x3a0606, u.team), 0.55);
    sparkBurst(cxx, 0.3, czz, 24, 8, 5, tcA(0xff6a5a, u.team), 0.7);
    for (let i = 0; i < 8; i++) rectFx(cxx + FX8C[i] * 1.5, czz + FX8S[i] * 1.5, Math.atan2(FX8C[i], FX8S[i]), 0.25, 1.6, 0.05, 3.2, tcA(0x7a1010, u.team), 0.5, FX8C[i] * 2, FX8S[i] * 2);
    ringFx(cxx, czz, 0.6, 4.4, tcA(0xffd0c0, u.team), 0.35);
  }
  sfx(42, u.x, u.z);
}
function axChainHit(p, e) {
  const src = p.src;
  sfx(40, e.x, e.z);
  const r = rk(src, 1) - 1;
  let dmg = AX_W[r] + src.ad * 0.4;
  if (!e.isChamp) dmg *= 2;
  damage(src, e, dmg, 0);
  e.slowT = Math.max(e.slowT, 1.5);
  e.slowAmt = Math.max(e.slowAmt, AX_WS[r]);
  skillHit(src, e, 1);
  sparkBurst(e.x, 1.0, e.z, 10, 5, 3, tcA(0xff3040, src.team), 0.5);
  sparkBurst(e.x, 1.0, e.z, 8, 4, 4, teamIsRed(src.team) ? SHARD_RED : SHARD_BLUE, 0.7);
  arcFx(e.x, 1.0, e.z, Math.random() * 6.28, 1.3, 0.9, 1.9, 1.3, tcA(0xff5060, src.team), 0.25, 0, 0);
  ringFx(e.x, e.z, 0.4, 2.0, tcA(0xff3a3a, src.team), 0.35);
  if (!e.isChamp || !e.alive) return;
  src.pasT -= 2;
  let c = null;
  for (let i = 0; i < axCh.length; i++) if (!axCh[i].on) { c = axCh[i]; break; }
  if (!c) return;
  c.on = true;
  c.src = src;
  c.tgt = e;
  c.t = 1.5;
  c.fxT = 0;
  c.fxR = 0;
  c.cx = e.x;
  c.cz = e.z;
  c.dx = p.dx;
  c.dz = p.dz;
  c.dmg = dmg;
  rectFx(e.x + p.dx * 1.2, e.z + p.dz * 1.2, Math.atan2(p.dx, p.dz), 2.0, 4.2, 3.4, 4.2, tcA(0xff3040, src.team), 1.5, 0, 0);
}
function updateAxChains(dt) {
  for (let i = 0; i < axCh.length; i++) {
    const c = axCh[i];
    if (!c.on) continue;
    const e = c.tgt;
    if (!e.alive) { c.on = false; continue; }
    c.t -= dt;
    if (c.t > 0) {
      c.fxT -= dt;
      if (c.fxT <= 0) {
        c.fxT = 0.1;
        const sx = c.src.x;
        const sz = c.src.z;
        const lx = e.x - sx;
        const lz = e.z - sz;
        const ll = Math.sqrt(lx * lx + lz * lz);
        if (ll > 0.3) {
          rectFx((sx + e.x) * 0.5, (sz + e.z) * 0.5, Math.atan2(lx, lz), 0.14, ll, 0.1, ll, tcA(0xff4a5a, c.src.team), 0.13, 0, 0);
          sparkFx(e.x, 1.0, e.z, (Math.random() - 0.5) * 2, 1 + Math.random(), (Math.random() - 0.5) * 2, tcA(0xff3040, c.src.team), 0.3, 1, 4);
        }
      }
      c.fxR -= dt;
      if (c.fxR <= 0) { c.fxR = 0.3; ringFx(c.cx, c.cz, 1.9, 0.3, tcA(0xff3a3a, c.src.team), 0.3); }
      continue;
    }
    c.on = false;
    const rx = e.x - c.cx;
    const rz = e.z - c.cz;
    const a = rx * c.dx + rz * c.dz;
    const w = Math.abs(-rx * c.dz + rz * c.dx);
    if (a < -0.9 || a > 3.4 || w > 1.0 + 0.32 * (a + 0.9)) continue;
    damage(c.src, e, c.dmg, 0);
    skillHit(c.src, e, 1);
    if (e.alive) {
      const tx = c.cx - c.dx * 0.9;
      const tz = c.cz - c.dz * 0.9;
      pushUnit(e, (tx - e.x) / 0.25, (tz - e.z) / 0.25, 0.25);
    }
    c.src.pasT -= 2;
    ringFx(c.cx, c.cz, 0.4, 2.4, tcA(0xff3a3a, c.src.team), 0.4);
    sparkBurst(c.cx, 0.8, c.cz, 14, 6, 4, tcA(0xff3040, c.src.team), 0.5);
    discFx(c.cx, 1.0, c.cz, 0.3, 1.8, tcA(0xffd0d8, c.src.team), 0.2);
    sparkDir(e.x, 0.8, e.z, c.dx, c.dz, 10, 7, 1.5, 1.5, tcA(0xff6a5a, c.src.team), 0.4);
    if (c.src === player) addShake(0.12, 0.12);
  }
}
function updateAatrox(u, dt) {
  if (u.pasT > 0) u.pasT -= dt;
  const pm = axPasMax(u);
  u.mp = u.pasT <= 0 ? 100 : Math.max(0, (1 - u.pasT / pm) * 100);
  u.range = u.def.range + (u.pasT <= 0 ? 0.5 : 0);
  if (u.axQT > 0) {
    if (u.stunT > 0 || u.airT > 0 || u.forceT > 0) { u.axQT = 0; u.lockT = 0; }
    else { u.axQT -= dt; if (u.axQT <= 0) axQResolve(u); }
  }
  if (u.axRT > 0) {
    u.axRT -= dt;
    if (u.axMsT > 0) u.axMsT -= dt;
    const ms = AX_R_MS[rk(u, 3) - 1] * Math.max(0, u.axMsT) / 10;
    if (ms > 0 && (u.speedBoostT <= 0.05 || ms >= u.speedBoost)) { u.speedBoost = ms; u.speedBoostT = 0.1; }
    u.axFxT -= dt;
    if (u.axFxT <= 0) {
      u.axFxT = 0.2;
      discFx(u.x + (Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 1.8, u.z + (Math.random() - 0.5) * 1.2, 0.3, 0.08, tcA(0xff3a3a, u.team), 0.5);
      ringFx(u.x, u.z, 0.6, 1.8, tcA(0xff3030, u.team), 0.35);
      sparkFx(u.x + (Math.random() - 0.5) * 1.4, 0.3, u.z + (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.8, 3 + Math.random() * 2, (Math.random() - 0.5) * 0.8, tcA(0xff4a3a, u.team), 0.9, 1, 3);
    }
    if (u.axRT <= 0) { u.axRT = 0; u.axMsT = 0; recalc(u); }
  }
  const big = u.axRT > 0;
  if (big !== u.axBig) { u.axBig = big; u.mesh.scale.setScalar(big ? 1.25 : 1); }
}
function axPassive(u, t) {
  if (u.pasT > 0) { if (t.isChamp) u.pasT -= 2; return; }
  if (t.isStruct) return;
  let dmg = t.maxHp * (4 + 6 * (u.level - 1) / 17) / 100;
  if (!t.isChamp && dmg > 150) dmg = 150;
  const a = damage(u, t, dmg, 1);
  let h = a * (t.isChamp ? 1 : 0.25);
  if (u.axRT > 0) h *= 1 + AX_R_HEAL[rk(u, 3) - 1];
  healUnit(u, h);
  u.pasT = axPasMax(u);
  ringFx(t.x, t.z, 0.4, 1.8, tcA(0xff3a5a, u.team), 0.3);
  discFx(t.x, 1.0, t.z, 0.3, 1.4, tcA(0xffd0d8, u.team), 0.2);
  sparkBurst(t.x, 1.0, t.z, 12, 5, 3, tcA(0xff3a5a, u.team), 0.5);
  arcFx(t.x, 1.0, t.z, u.yaw + 3.1416, 1.6, 1.1, 2.3, 1.6, tcA(0xff5a6a, u.team), 0.25, 0, 0);
}
function castAatrox(u, slot, tx, tz) {
  let dx = tx - u.x;
  let dz = tz - u.z;
  let d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.01) { dx = Math.sin(u.yaw); dz = Math.cos(u.yaw); d = 1; }
  const nx = dx / d;
  const nz = dz / d;
  if (slot === 0) {
    const st = u.qStacks;
    u.yaw = Math.atan2(nx, nz);
    u.windT = 0;
    u.axQN = st;
    u.axQDx = nx;
    u.axQDz = nz;
    u.axQT = 0.5;
    u.lockT = Math.max(u.lockT, 0.5);
    const yaw = u.yaw;
    sparkBurst(u.x + nx * 0.8, 1.3, u.z + nz * 0.8, 10, 2.5, 4, tcA(0xff5a3a, u.team), 0.6);
    if (st === 0) {
      rectFx(u.x + nx * 3.25, u.z + nz * 3.25, yaw, 1.6, 6.5, 1.6, 6.5, tcA(0xff5050, u.team), 0.5, 0, 0);
      rectFx(u.x + nx * 5.6, u.z + nz * 5.6, yaw, 1.7, 1.8, 1.7, 1.8, tcA(0xffc0b0, u.team), 0.5, 0, 0);
    } else if (st === 1) {
      rectFx(u.x + nx * 2.7, u.z + nz * 2.7, yaw, 3.6, 5.2, 3.6, 5.2, tcA(0xff5050, u.team), 0.5, 0, 0);
      rectFx(u.x + nx * 4.3, u.z + nz * 4.3, yaw, 4.2, 1.8, 4.2, 1.8, tcA(0xffc0b0, u.team), 0.5, 0, 0);
    } else {
      ringFx(u.x + nx * 1.8, u.z + nz * 1.8, 3.0, 3.0, tcA(0xff5050, u.team), 0.5);
      discFx(u.x + nx * 1.8, 0.8, u.z + nz * 1.8, 1.5, 1.5, tcA(0xffc0b0, u.team), 0.5);
    }
    if (st < 2) { u.qStacks = st + 1; u.qStackT = 3; } else { u.qStacks = 0; u.qStackT = 0; }
    return true;
  }
  if (slot === 1) {
    u.yaw = Math.atan2(nx, nz);
    u.windT = 0;
    spawnProj(u, 3, u.x + nx * 0.8, u.z + nz * 0.8, nx, nz, 20, 8.25, 0.55, 0, 0, tcA(0xff3040, u.team), null, true, 1.0);
    rectFx(u.x + nx * 4.1, u.z + nz * 4.1, u.yaw, 0.5, 8.25, 0.1, 8.25, tcA(0xff6060, u.team), 0.25, 0, 0);
    return true;
  }
  if (slot === 2) {
    const len = Math.max(0.6, Math.min(3.0, d));
    const spd = 18;
    u.dvx = nx * spd;
    u.dvz = nz * spd;
    u.dashT = len / spd;
    u.dashKind = 0;
    u.windT = 0;
    u.atkCd = 0;
    u.yaw = Math.atan2(nx, nz);
    rectFx(u.x + nx * len * 0.5, u.z + nz * len * 0.5, u.yaw, 0.8, len, 0.2, len, tcA(0xff6a5a, u.team), 0.3, 0, 0);
    ringFx(u.x, u.z, 0.4, 1.8, tcA(0xff6a5a, u.team), 0.3);
    sparkDir(u.x, 0.4, u.z, -nx, -nz, 12, 6, 3, 2, tcA(0xffa090, u.team), 0.45);
    arcFx(u.x + nx * 1.2, 0.8, u.z + nz * 1.2, u.yaw, 1.4, 0.9, 1.9, 1.3, tcA(0xff6a5a, u.team), 0.22, nx * 8, nz * 8);
    return true;
  }
  u.axRT = 10;
  u.axMsT = 10;
  recalc(u);
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || e.isChamp || e.isStruct) continue;
    const ex = e.x - u.x;
    const ez = e.z - u.z;
    if (ex * ex + ez * ez > 36) continue;
    e.fearT = 3;
    e.fearX = u.x;
    e.fearZ = u.z;
    e.windT = 0;
  }
  sparkBurst(u.x, 0.5, u.z, 34, 10, 8, tcA(0xff3030, u.team), 1.0);
  for (let q = 0; q < 5; q++) discFx(u.x, 0.4 + q * 0.7, u.z, 0.8, 3.0 - q * 0.4, tcA(0xff3030, u.team), 0.5);
  ringFx(u.x, u.z, 0.6, 6, tcA(0xff2a2a, u.team), 0.7);
  ringFx(u.x, u.z, 0.4, 3.5, tcA(0xffb0a0, u.team), 0.5);
  discFx(u.x, 1.2, u.z, 0.6, 4.2, tcA(0xff3030, u.team), 0.5);
  addShake(0.5, 0.4);
  return true;
}
function castAzir(u, slot, tx, tz) {
  let dx = tx - u.x;
  let dz = tz - u.z;
  let d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.01) { dx = Math.sin(u.yaw); dz = Math.cos(u.yaw); d = 1; }
  const nx = dx / d;
  const nz = dz / d;
  if (slot === 1) {
    if (u.wCharges <= 0) { castFail = '충전된 별 수호병가 없습니다'; return false; }
    const r = Math.min(d, 5.0);
    pushOutStruct(clampX(u.x + nx * r), clampZ(u.z + nz * r), 0.5);
    spawnSoldier(u, outX, outZ);
    sparkBurst(outX, 0.2, outZ, 16, 4, 7, 0x7c6bff, 0.8);
    ringFx(outX, outZ, 0.3, 1.9, 0x7c6bff, 0.5);
    discFx(outX, 0.6, outZ, 0.2, 1.3, 0xc9b8ff, 0.4);
    if (u.wCharges === 2) u.wRecharge = wRech(u);
    u.wCharges--;
    u.yaw = Math.atan2(nx, nz);
    return true;
  }
  if (slot === 0) {
    let n = 0;
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (s.on && s.owner === u) n++;
    }
    if (n === 0) { castFail = '별 수호병가 없습니다'; return false; }
    const r = Math.min(d, SOL_CTRL);
    const px = clampX(u.x + nx * r);
    const pz = clampZ(u.z + nz * r);
    const id = ++stampCounter;
    let k = 0;
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (!s.on || s.owner !== u) continue;
      const off = (k - (n - 1) / 2) * 0.35;
      k++;
      s.state = 1;
      s.tx = clampX(px - nz * off);
      s.tz = clampZ(pz + nx * off);
      pushOutStruct(s.tx, s.tz, 0.5);
      s.tx = outX;
      s.tz = outZ;
      s.castId = id;
      s.trailT = 0;
      sparkDir(s.x, 0.4, s.z, nx, nz, 6, 10, 2, 1.5, 0x7c6bff, 0.45);
    }
    ringFx(px, pz, 0.4, 1.4, 0xa58cff, 0.4);
    return true;
  }
  if (slot === 2) {
    let best = null;
    let bd = 1e9;
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (!s.on || s.owner !== u) continue;
      const ex = s.x - u.x;
      const ez = s.z - u.z;
      if (ex * ex + ez * ez > 121) continue;
      const cx = s.x - tx;
      const cz = s.z - tz;
      const cd = cx * cx + cz * cz;
      if (cd < bd) { bd = cd; best = s; }
    }
    if (!best) { castFail = '사거리 내 별 수호병가 없습니다'; return false; }
    const ex = best.x - u.x;
    const ez = best.z - u.z;
    const el = Math.sqrt(ex * ex + ez * ez);
    if (el < 0.8) { castFail = '수호병이 너무 가깝습니다'; return false; }
    u.dvx = ex / el * AZ_E_SPD;
    u.dvz = ez / el * AZ_E_SPD;
    u.dashT = 3.5;
    u.dashKind = 1;
    u.dashSoldier = best;
    u.dtx = best.x;
    u.dtz = best.z;
    u.eStamp = ++stampCounter;
    u.eGot = false;
    u.shield = AZ_E[rk(u, 2) - 1] + u.ap * 0.6;
    u.shieldT = 2.5;
    u.windT = 0;
    u.yaw = Math.atan2(ex, ez);
    rectFx(u.x + ex * 0.5, u.z + ez * 0.5, u.yaw, 1.0, el, 0.3, el, 0xa58cff, 0.35, 0, 0);
    sparkDir(u.x, 0.8, u.z, ex / el, ez / el, 14, 9, 2.5, 1.5, 0xa58cff, 0.5);
    sparkBurst(u.x, 0.8, u.z, 10, 3, 3, 0xa58cff, 0.5);
    ringFx(u.x, u.z, 0.4, 2.0, 0xa58cff, 0.35);
    return true;
  }
  u.yaw = Math.atan2(nx, nz);
  spawnWallR(u, nx, nz);
  addShake(0.4, 0.4);
  ringFx(u.x, u.z, 0.5, 3, 0xa58cff, 0.4);
  return true;
}
function cast(u, slot, tx, tz) {
  castFail = '';
  if (!u.alive) return false;
  const free = u.stunT <= 0 && u.airT <= 0 && u.forceT <= 0;
  const ext = EXT[u.kind];
  if (ext && ext.recast && free && ext.recast(u, slot, tx, tz)) return true;
  if (ext && u.ex.rT > 0 && u.kind === 'jin') { castFail = '행동 불가 상태입니다'; return false; }
  const eq = u.kind === 'yasuo' && slot === 0 && u.dashT > 0 && free;
  const rOk = u.kind === 'yasuo' && slot === 3 && free;
  const axE = u.kind === 'aatrox' && slot === 2 && free;
  const yaE = u.kind === 'yasuo' && slot === 2 && free && u.dashT <= 0;
  const dashOk = eq || rOk || axE || yaE || (u.kind === 'azir' && u.dashKind === 1 && u.dashT > 0 && free && u.lockT <= 0);
  if (!dashOk && (u.stunT > 0 || u.airT > 0 || u.lockT > 0 || u.forceT > 0 || u.dashT > 0)) { castFail = '행동 불가 상태입니다'; return false; }
  if (u.sl[slot] <= 0) { castFail = '아직 배우지 않은 스킬입니다'; return false; }
  if (u.cd[slot] > 0) { castFail = '재사용 대기 중'; return false; }
  const cost = skCost(u, slot);
  if (u.def.mana && u.mp < cost) { castFail = '마나가 부족합니다'; return false; }
  const ok = ext ? ext.cast(u, slot, tx, tz) : u.kind === 'yasuo' ? castYasuo(u, slot, tx, tz, eq) : (u.kind === 'aatrox' ? castAatrox(u, slot, tx, tz) : castAzir(u, slot, tx, tz));
  if (!ok) return false;
  if (u.kind === 'yasuo' && slot === 0 && !eq) u.lockT = Math.max(u.lockT, u.bigQ ? 0.3 : 0.22);
  startCastAnim(u, slot, eq);
  if (slot < 3) ringFx(u.x, u.z, 0.3, 1.9, ext ? ext.color : u.kind === 'azir' ? 0xa58cff : (u.kind === 'aatrox' ? tcA(0xff5a5a, u.team) : 0x59b9ff), 0.25);
  if (u === player) addShake(slot === 3 ? 0.3 : 0.07, 0.15);
  u.recallT = 0;
  sfx(ext ? ext.sfx + slot : u.kind === 'azir' ? 10 + slot : (u.kind === 'aatrox' ? 34 + slot : 14 + slot), u.x, u.z);
  u.cd[slot] = skCd(u, slot);
  if (u.def.mana) u.mp -= cost;
  return true;
}
function spellTarget(u, tx, tz) {
  let best = null;
  let bd = 1e9;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c.team === u.team || !c.alive || !c.targetable) continue;
    if (c.team === 1 && !c.mesh.visible) continue;
    const ux = c.x - u.x;
    const uz = c.z - u.z;
    if (ux * ux + uz * uz > 36) continue;
    const mx = c.x - tx;
    const mz = c.z - tz;
    const d = mx * mx + mz * mz;
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function useSummoner(u, idx, tx, tz) {
  spFail = '';
  if (!u.alive || u.sumCd[idx] > 0) return false;
  const ty = idx < 2 ? u.sp[idx] : 'snow';
  if (ty === 'exhaust' || ty === 'ignite') {
    const tg = spellTarget(u, tx, tz);
    if (tg === null) {
      let far = null;
      let fd = 6.25;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c.team === u.team || !c.alive || !c.targetable || (c.team === 1 && !c.mesh.visible)) continue;
        const mx = c.x - tx;
        const mz = c.z - tz;
        const d2 = mx * mx + mz * mz;
        if (d2 < fd) { fd = d2; far = c; }
      }
      if (u !== player || far === null) { spFail = '사거리 내 적 챔피언이 없습니다'; return false; }
      u.spQ = idx;
      u.spT = far;
      u.spUntil = gameTime + 6;
      u.order = 1;
      u.target = null;
      u.mx = far.x;
      u.mz = far.z;
      u.spLx = far.x;
      u.spLz = far.z;
      return true;
    }
    if (ty === 'exhaust') {
      tg.exT = gameTime + 3;
      tg.slowT = Math.max(tg.slowT, 3);
      tg.slowAmt = Math.max(tg.slowAmt, 0.4);
      ringFx(tg.x, tg.z, 0.4, 2.2, 0xb8a0ff, 0.5);
      ringFx(tg.x, tg.z, 0.6, 3.4, 0x7a4fe0, 0.6);
      sparkBurst(tg.x, 1.4, tg.z, 14, 2.2, 2.5, 0xb8a0ff, 0.7);
      discFx(tg.x, 1.2, tg.z, 0.5, 2.6, 0xb8a0ff, 0.4);
      discFx(tg.x, 1.2, tg.z, 0.4, 1.8, 0xb8a0ff, 0.35);
    } else {
      tg.igT = 5;
      tg.igAcc = 0;
      tg.igSrc = u;
      tg.igDmg = (70 + 23.82 * (u.level - 1)) / 5;
      tg.cutUntil = Math.max(tg.cutUntil, gameTime + 5);
      ringFx(tg.x, tg.z, 0.4, 2.2, 0xff7a2a, 0.5);
      discFx(tg.x, 1.2, tg.z, 0.4, 1.8, 0xff9a4a, 0.35);
      ringFx(tg.x, tg.z, 0.6, 3.2, 0xff4a1a, 0.6);
      sparkBurst(tg.x, 1.2, tg.z, 18, 3, 4.5, 0xff8a2a, 0.8);
    }
    sfx(25, u.x, u.z);
    u.sumCd[idx] = spCd(SPELLS[ty].cd);
    return true;
  }
  if (ty === 'ghost') {
    u.speedBoost = Math.max(u.speedBoost, 0.24 + 0.24 * (u.level - 1) / 17);
    u.speedBoostT = Math.max(u.speedBoostT, 10);
    u.ghT = gameTime + 10;
    ringFx(u.x, u.z, 0.5, 3.2, 0x9fe6ff, 0.6);
    ringFx(u.x, u.z, 0.8, 2.0, 0xffffff, 0.5);
    ringFx(u.x, u.z, 0.5, 2.4, 0xbfe9ff, 0.5);
    discFx(u.x, 1.0, u.z, 0.4, 1.8, 0x7cc9ff, 0.35);
    sparkBurst(u.x, 1.0, u.z, 16, 2.6, 3, 0xbfe9ff, 0.8);
    sfx(25, u.x, u.z);
    u.sumCd[idx] = spCd(SPELLS.ghost.cd);
    return true;
  }
  if (ty === 'heal') {
    const hv = healAmt(u);
    healUnit(u, hv);
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c === u || c.team !== u.team || !c.alive) continue;
      const hx = c.x - u.x;
      const hz = c.z - u.z;
      if (hx * hx + hz * hz > 49) continue;
      healUnit(c, hv * 0.5);
      c.speedBoost = Math.max(c.speedBoost, 0.3);
      c.speedBoostT = Math.max(c.speedBoostT, 1);
      ringFx(c.x, c.z, 0.5, 2.0, 0x6cf08a, 0.5);
      sparkBurst(c.x, 0.6, c.z, 10, 1.4, 4, 0x8cffaa, 0.9);
    }
    sfx(25, u.x, u.z);
    u.speedBoost = 0.3;
    u.speedBoostT = 1;
    ringFx(u.x, u.z, 0.5, 2.4, 0x6cf08a, 0.5);
    ringFx(u.x, u.z, 0.9, 1.4, 0xeafff0, 0.6);
    discFx(u.x, 0.8, u.z, 0.4, 1.6, 0x6cf08a, 0.4);
    sparkBurst(u.x, 0.6, u.z, 16, 1.6, 4.5, 0x8cffaa, 1.0);
    u.sumCd[idx] = spCd(SPELLS.heal.cd);
    return true;
  }
  let dx = tx - u.x;
  let dz = tz - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (ty === 'snow') {
    const sb = u.sbTarget;
    if (sb !== null && u.sbT > gameTime && sb.alive && u.sumCd[2] <= 0) {
      const bx = sb.x - u.x;
      const bz = sb.z - u.z;
      const bl = Math.sqrt(bx * bx + bz * bz);
      if (bl > 1.6) {
        const sp = 24;
        u.dvx = bx / bl * sp;
        u.dvz = bz / bl * sp;
        u.dashT = Math.max(0.05, (bl - 1.4) / sp);
        u.dashKind = 0;
        u.yaw = Math.atan2(bx, bz);
        u.eqQueued = false;
        u.windT = 0;
        u.sbTarget = null;
        u.sumCd[2] = spCd(21);
        ringFx(u.x, u.z, 0.5, 2.2, 0x7cc9ff, 0.4);
        sfx(26, u.x, u.z);
        return true;
      }
      u.sbTarget = null;
      return false;
    }
    if (u.sumCd[2] > 0 || d < 0.01) return false;
    spawnProj(u, 2, u.x + dx / d, u.z + dz / d, dx / d, dz / d, 16, 11, 0.5, 10 + u.level * 5, 1, 0xdff6ff, null, false, 1.0);
    u.sbT = 0;
    u.sbTarget = null;
    u.sumCd[2] = spCd(28);
    sfx(26, u.x, u.z);
    return true;
  }
  if (d < 0.01) return false;
  const r = Math.min(4, d);
  dx /= d;
  dz /= d;
  const eqFlash = u.kind === 'yasuo' && u.eqQueued;
  ringFx(u.x, u.z, 0.5, 2, 0xfff2a8, 0.4);
  discFx(u.x, 1.0, u.z, 0.3, 1.6, 0x7fd0ff, 0.3);
  sparkBurst(u.x, 1.0, u.z, 14, 3, 2.5, 0xffe27a, 0.5);
  rectFx(u.x + dx * r * 0.5, u.z + dz * r * 0.5, Math.atan2(dx, dz), 0.9, r, 0.1, r, 0xbfe9ff, 0.35, 0, 0);
  sfx(26, u.x, u.z);
  u.x = clampX(u.x + dx * r);
  u.z = clampZ(u.z + dz * r);
  u.yaw = Math.atan2(dx, dz);
  u.dashT = 0;
  u.eqQueued = false;
  u.forceT = 0;
  ringFx(u.x, u.z, 0.5, 2, 0xfff2a8, 0.4);
  ringFx(u.x, u.z, 0.8, 1.2, 0x7fd0ff, 0.4);
  sparkBurst(u.x, 1.0, u.z, 14, 3, 2.5, 0x9fe0ff, 0.5);
  if (eqFlash) { u.eqLast = gameTime; yasuoCircle(u); }
  u.sumCd[idx] = spCd(SPELLS.flash.cd);
  return true;
}
function moveToward(u, tx, tz, dt) {
  const dx = tx - u.x;
  const dz = tz - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (d < 0.02) return 0;
  let sp = u.speed;
  if (u.slowT > 0) sp *= 1 - u.slowAmt;
  if (u.speedBoostT > 0) sp *= 1 + u.speedBoost;
  const step = sp * dt;
  u.yaw = Math.atan2(dx, dz);
  u.moving = true;
  let moved = step;
  if (step >= d) { u.x = tx; u.z = tz; moved = d; }
  else { u.x += dx / d * step; u.z += dz / d * step; }
  if (u.kind === 'yasuo' && u.shield <= 0 && u.mp < 100) u.mp = Math.min(100, u.mp + moved * 4);
  clampUnit(u);
  return step >= d ? 0 : d - step;
}
function engage(u, t, dt) {
  const dx = t.x - u.x;
  const dz = t.z - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  const reach = u.range + u.radius + t.radius;
  if (d <= reach || (u.kind === 'azir' && soldierReach(u, t))) {
    u.yaw = Math.atan2(dx, dz);
    if (u.atkCd <= 0) {
      u.windT = u.windup;
      u.windTarget = t;
      u.atkCd = u.period;
      startAnim(u, 1, u.windup + 0.2);
      if (u.kind === 'azir') soldiersWindup(u, t);
    }
  } else {
    moveToward(u, t.x, t.z, dt);
  }
}
function atkDmg(u) { return (u.crit > 0 && Math.random() < u.crit) ? u.ad * ((u.kind === 'yasuo' ? 1.575 : 1.75) + (u.ie ? 0.35 : 0)) : u.ad; }
const solAccE = new Array(64).fill(null);
const solAccM = new Float32Array(64);
function deliverAttack(u) {
  const t = u.windTarget;
  u.windTarget = null;
  if (!t || !t.alive || !t.targetable) return;
  if (!u.isChamp && t.kind === 'tower') u.hitTower = true;
  if (u.isChamp && !(u.kind === 'azir' && soldierReach(u, t))) provokeMinions(u, t);
  const dx = t.x - u.x;
  const dz = t.z - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (EXT[u.kind] && EXT[u.kind].attack && EXT[u.kind].attack(u, t)) return;
  if (u.kind === 'azir') {
    let first = true;
    let any = false;
    let accN = 0;
    let fxN = 0;
    const base = AZ_W[rk(u, 1) - 1] + u.ap * azC(1, rk(u, 1));
    const sslk = (t.forceT > 0 || t.airT > 0 || t.dashT > 0) ? 1.8 : 0.45;
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      const aimed = s.aimT === t && soldierCanHit(u, s, t, SOL_KEEP);
      s.aimT = null;
      if (!s.on || s.owner !== u || (!aimed && (s.state !== 0 || !soldierCanHit(u, s, t, sslk)))) continue;
      any = true;
      atkSol = true;
      atkOx = s.x;
      atkOz = s.z;
      if (first) provokeMinions(u, t);
      const ddx = t.x - s.x;
      const ddz = t.z - s.z;
      const dl = Math.sqrt(ddx * ddx + ddz * ddz);
      const lx = dl > 0.01 ? ddx / dl : 1;
      const lz = dl > 0.01 ? ddz / dl : 0;
      const len = dl > SOL_R + 0.4 ? dl + 0.2 : SOL_R + 0.4;
      collectLine(u.team, s.x, s.z, lx, lz, len, 0.5);
      sfx(2, s.x, s.z);
      for (let k = 0; k < hitN; k++) {
        const e = hitBuf[k];
        let ai = 0;
        while (ai < accN && solAccE[ai] !== e) ai++;
        if (ai === accN) { solAccE[accN] = e; solAccM[accN] = 0; accN++; }
        solAccM[ai] += (solAccM[ai] === 0 ? 1 : 0.25) * (e === t ? 1 : pierceMul(u.level));
      }
      atkSol = false;
      first = false;
      if (fxN >= 2) { s.faceYaw = Math.atan2(lx, lz); s.faced = true; if (s.atkT <= 0) { s.atkT = 0.25; s.atkDur = 0.25; } continue; }
      fxN++;
      const sy = Math.atan2(lx, lz);
      const fa = s.team === player.team ? 0 : 1;
      const tipX = s.x + lx * 2.0;
      const tipZ = s.z + lz * 2.0;
      const tc = fa === 0 ? 0x1f7dff : 0xff2a2a;
      const tl = fa === 0 ? 0x7cc4ff : 0xff8a7a;
      discFx(tipX, 0.95, tipZ, 0.3, 1.5, tc, 0.22);
      discFx(tipX, 0.97, tipZ, 0.15, 0.8, tl, 0.2);
      arcFx(tipX, 0.95, tipZ, sy, 0.9, 0.7, 2.6, 1.7, tc, 0.26, 0, 0);
      arcFx(tipX, 0.97, tipZ, sy, 0.6, 0.5, 2.0, 1.3, tl, 0.22, 0, 0);
      sparkDir(tipX, 0.95, tipZ, lx, lz, 10, 7, 1.8, 1.5, tl, 0.32);
      sparkBurst(tipX, 0.95, tipZ, 8, 3.5, 1.5, tc, 0.28);
      s.faceYaw = Math.atan2(lx, lz);
      s.faced = true;
      if (s.atkT <= 0) { s.atkT = 0.25; s.atkDur = 0.25; }
    }
    for (let k = 0; k < accN; k++) {
      damage(u, solAccE[k], base * solAccM[k], 1);
      solAccE[k] = null;
    }
    if (any) {
      if (u.nash) damage(u, t, (15 + u.ap * 0.2) * 0.5, 1);
      return;
    }
  }
  if (u.kind === 'azir') {
    if (d <= u.range + u.radius + t.radius + SOL_KEEP) {
      sfx(0, u.x, u.z);
      damage(u, t, atkDmg(u), 0);
      if (u.nash) damage(u, t, 15 + u.ap * 0.2, 1);
      beamFx(u.x, u.z, 1.5, t.x, t.z);
    }
  } else if (u.range > 2.5) {
    sfx(32, u.x, u.z);
    spawnProj(u, 0, u.x, u.z, 0, 0, 9, 30, 0, u.ad, 0, TEAM_HEX[u.team], t, true, 1.4);
  } else if (d <= u.range + u.radius + t.radius + 0.3) {
    sfx(u.kind === 'yasuo' ? 1 : 32, u.x, u.z);
    damage(u, t, atkDmg(u), 0);
    if (u.nash) damage(u, t, 15 + u.ap * 0.2, 1);
    if (u.kind === 'aatrox' && t.alive) axPassive(u, t);
  }
}
function updateOrders(u, dt) {
  if (u.order === 1) {
    if (moveToward(u, u.mx, u.mz, dt) <= 0.02) u.order = 0;
  } else if (u.order === 2) {
    const t = u.target;
    if (!t || !t.alive || !t.targetable) { u.order = 0; u.target = null; return; }
    engage(u, t, dt);
  } else if (u.order === 3) {
    let t;
    if (!u.isChamp) t = minionPick(u, dt);
    else {
      t = u.target;
      if (t) {
        const dx = t.x - u.x;
        const dz = t.z - u.z;
        const lim = u.acquire + 2;
        if (!t.alive || !t.targetable || dx * dx + dz * dz > lim * lim) t = null;
      }
      if (t && u.kind === 'azir' && !t.isChamp && !soldierReach(u, t)) {
        const alt = findEnemy(u, u.acquire);
        if (alt && alt !== t && soldierReach(u, alt)) t = alt;
      }
      if (!t) t = findEnemy(u, u.acquire);
    }
    u.target = t;
    if (t) engage(u, t, dt);
    else if (moveToward(u, u.mx, u.mz, dt) <= 0.02 && u.isChamp) u.order = 0;
  }
}
function aggroClass(u, e) {
  if (e.isStruct) {
    if (e.kind === 'tower' && e.target && e.target.team === u.team && !e.target.isChamp) return 4;
    return 8;
  }
  if (e.isChamp) {
    if (u.aggroTarget === e && u.aggroT > 0 && !u.hitTower) return 1;
    if (e.hitMinTeam === u.team && gameTime - e.hitMinT < 1.5) {
      const dx = e.hitMinX - u.x;
      const dz = e.hitMinZ - u.z;
      if (dx * dx + dz * dz <= VIS * VIS) return 5;
    }
    return 7;
  }
  const tg = e.target;
  if (tg && tg.alive && tg.team === u.team && !tg.isStruct) return tg.isChamp ? 2 : 3;
  return 6;
}
function minionPick(u, dt) {
  u.retT -= dt;
  if (u.aggroT <= 0) u.aggroTarget = null;
  let t = u.target;
  if (t) {
    const dx = t.x - u.x;
    const dz = t.z - u.z;
    const lim = VIS + 3 + t.radius;
    if (!t.alive || !t.targetable || dx * dx + dz * dz > lim * lim || (!t.isStruct && hiddenFor(t, u.team))) t = null;
  }
  if (t && u.retT > 0) return t;
  u.retT = 0.35;
  let best = null;
  let bs = 1e18;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || !e.targetable) continue;
    if (e.team === 1 && !e.mesh.visible) continue;
    if (!e.isStruct && hiddenFor(e, u.team)) continue;
    const cls = aggroClass(u, e);
    const lr = (cls === 1 ? (u.aggroSol ? 12 : VIS + 3) : VIS) + e.radius;
    const dx = e.x - u.x;
    const dz = e.z - u.z;
    const d2 = dx * dx + dz * dz;
    if (d2 > lr * lr) continue;
    const sc = cls * 10000 + d2 - (e === t ? 6 : 0);
    if (sc < bs) { bs = sc; best = e; }
  }
  return best;
}
function towerPick(u) {
  let best = null;
  let bs = 1e9;
  for (let i = 0; i < units.length; i++) {
    const e = units[i];
    if (e.team === u.team || !e.alive || !e.targetable || e.isStruct || hiddenFor(e, u.team)) continue;
    const dx = e.x - u.x;
    const dz = e.z - u.z;
    const r = u.range + e.radius;
    const d2 = dx * dx + dz * dz;
    if (d2 > r * r) continue;
    const pri = (e.cannon || e.sup) ? 0 : (e.isChamp ? 3 : (e.kind === 'melee' ? 1 : 2));
    const s = pri * 1000 + d2;
    if (s < bs) { bs = s; best = e; }
  }
  return best;
}
function updateTower(u) {
  let t = null;
  const ag = u.aggroTarget;
  if (ag !== null) {
    const ax = ag.x - u.x;
    const az = ag.z - u.z;
    const ar = u.range + ag.radius;
    if (u.aggroT > 0 && ag.alive && ag.targetable && !hiddenFor(ag, u.team) && ax * ax + az * az <= ar * ar) t = ag;
    else u.aggroTarget = null;
  }
  if (!t) t = u.target;
  if (t && t !== ag) {
    const dx = t.x - u.x;
    const dz = t.z - u.z;
    const r = u.range + t.radius;
    if (!t.alive || !t.targetable || hiddenFor(t, u.team) || dx * dx + dz * dz > r * r) t = null;
  }
  if (!t) t = towerPick(u);
  u.target = t;
  if (t && u.atkCd <= 0) {
    u.atkCd = u.period;
    sfx(3, u.x, u.z);
    let mul = 1;
    if (t.isChamp) {
      if (u.tStkTarget === t && u.tStkUntil > gameTime) { if (u.tStk < 3) u.tStk++; }
      else { u.tStk = 0; u.tStkTarget = t; }
      u.tStkUntil = gameTime + 5;
      mul = 1 + 0.5 * u.tStk;
    }
    spawnProj(u, 0, u.x, u.z, 0, 0, 60, 30, 0, (t.isChamp ? towerAd(u) * mul : t.maxHp * (t.sup ? 0.05 : (t.cannon ? 0.14 : (t.kind === 'ranged' ? 0.7 : 0.45)))), t.isChamp ? (u.temp ? 1 : 0) : 2, TEAM_HEX[u.team], t, false, 4.1);
    fireBeam(u, t);
  }
}
