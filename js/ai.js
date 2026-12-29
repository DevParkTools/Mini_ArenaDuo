'use strict';
function startRecall(u) {
  if (!u.alive) return;
  if (u.recallT > 0) { u.recallT = 0; if (u === player) showMsg('귀환이 취소되었습니다'); return; }
  if (u.stunT > 0 || u.airT > 0 || u.dashT > 0 || u.forceT > 0) return;
  u.recallT = 8;
  u.order = 0;
  u.target = null;
  u.windT = 0;
  sfx(24, u.x, u.z);
}
function updateChampTimers(u, dt) {
  if (u.pCd > 0) u.pCd -= dt;
  if (u.spQ >= 0) {
    const st = u.spT;
    if (!u.alive || !st.alive || gameTime > u.spUntil || u.sumCd[u.spQ] > 0 || u.order !== 1 || u.mx !== u.spLx || u.mz !== u.spLz) u.spQ = -1;
    else {
      const sdx = st.x - u.x;
      const sdz = st.z - u.z;
      if (sdx * sdx + sdz * sdz <= 33) {
        const sq = u.spQ;
        u.spQ = -1;
        u.order = 0;
        useSummoner(u, sq, st.x, st.z);
      } else {
        u.mx = st.x;
        u.mz = st.z;
        u.spLx = st.x;
        u.spLz = st.z;
      }
    }
  }
  if (u.kind === 'aatrox') updateAatrox(u, dt);
  if (EXT[u.kind]) EXT[u.kind].update(u, dt);
  if (augMode) { augTick(u, dt); if (!u.alive) return; }
  if (u.recallT > 0) {
    if (u.order !== 0 || u.lockT > 0 || u.windT > 0 || u.dashT > 0 || u.stunT > 0 || u.airT > 0 || u.forceT > 0) {
      u.recallT = 0;
      if (u === player) showMsg('귀환이 취소되었습니다');
    } else {
      u.recallT -= dt;
      if (u.recallT <= 0) {
        u.recallT = 0;
        ringFx(u.x, u.z, 0.5, 3, 0x3fa6ff, 0.6);
        discFx(u.x, 1.2, u.z, 0.5, 2.5, 0x7cc9ff, 0.4);
      }
    }
  }
  if (u.rT > 0) {
    u.rT -= dt;
    u.rFx -= dt;
    for (let k = 0; k < u.rHitN; k++) {
      const e = u.rHit[k];
      if (e.alive && u.rT > 0) {
        if (e.airT < u.rT) e.airT = u.rT;
        e.forceT = 0;
      }
    }
    if (u.rFx <= 0 && u.rT > 0) {
      u.rFx = 0.12;
      const e0 = u.rHit[0];
      if (e0 && e0.alive) {
        const ang = Math.random() * 6.2832;
        discFx(e0.x + Math.cos(ang) * 1.2, 1.2 + Math.random() * 1.2, e0.z + Math.sin(ang) * 1.2, 0.2, 1.3, 0xcfefff, 0.18);
      }
    }
    if (u.rT <= 0) {
      for (let k = 0; k < u.rHitN; k++) {
        const e = u.rHit[k];
        if (!e.alive || !e.isChamp) continue;
        damage(u, e, YA_R[rk(u, 3) - 1] + bonusAd(u) * 1.5, 0);
        skillHit(u, e, 3);
        addShake(0.45, 0.3);
        discFx(e.x, 0.6, e.z, 0.4, 2.6, 0xffffff, 0.35);
        ringFx(e.x, e.z, 0.5, 3.2, 0x59b9ff, 0.5);
      }
      u.rHitN = 0;
    }
  }
  for (let k = 0; k < 4; k++) if (u.cd[k] > 0) u.cd[k] -= dt;
  if (u.rPenT > 0) u.rPenT -= dt;
  if (u.sumCd[0] > 0) u.sumCd[0] -= dt;
  if (u.sumCd[1] > 0) u.sumCd[1] -= dt;
  if (u.sumCd[2] > 0) u.sumCd[2] -= dt;
  if (u.sbTarget !== null && u.sbT <= gameTime) { u.sbTarget = null; u.sumCd[2] = spCd(28); }
  if (u.buffT > 0) u.buffT -= dt;
  if (u.igT > 0) {
    u.igT -= dt;
    u.igAcc += dt;
    if (u.igAcc >= 1) {
      u.igAcc -= 1;
      if (u.igSrc !== null) damage(u.igSrc, u, u.igDmg, 2);
      if (!u.alive) return;
    }
  }
  if (u.isChamp) {
    u.fxT -= dt;
    if (u.fxT <= 0) {
      u.fxT = 0.16;
      if (u.igT > 0) {
        for (let q = 0; q < 3; q++) discFx(u.x + (Math.random() - 0.5) * 0.9, 0.5 + Math.random() * 1.7, u.z + (Math.random() - 0.5) * 0.9, 0.38, 0.06, q === 0 ? 0xffd24a : 0xff5a1a, 0.45);
        ringFx(u.x, u.z, 0.5, 1.3, 0xff4a1a, 0.3);
      }
      if (u.exT > gameTime) {
        ringFx(u.x, u.z, 0.5, 2.2, 0xb8a0ff, 0.5);
        ringFx(u.x, u.z, 1.8, 0.6, 0x7a4fe0, 0.4);
        discFx(u.x, 0.1, u.z, 0.5, 1.9, 0x5a2fb0, 0.35);
        for (let q = 0; q < 3; q++) discFx(u.x + (Math.random() - 0.5) * 1.1, 2.4 - Math.random() * 1.6, u.z + (Math.random() - 0.5) * 1.1, 0.4, 0.14, 0xc8b0ff, 0.5);
      }
      if (u.ghT > gameTime) {
        ringFx(u.x, u.z, 0.4, 1.8, 0x9fe6ff, 0.5);
        discFx(u.x, 0.1, u.z, 0.5, 1.5, 0xbfeaff, 0.3);
        for (let q = 0; q < 3; q++) discFx(u.x + (Math.random() - 0.5) * 1.0, 0.3 + Math.random() * 1.6, u.z + (Math.random() - 0.5) * 1.0, 0.45, 0.12, 0xe6f8ff, 0.4);
      }
      if (u.bush >= 0) {
        ringFx(u.x, u.z, 0.4, 1.7, 0x7dff9a, 0.55);
        discFx(u.x + (Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 1.2, u.z + (Math.random() - 0.5) * 1.2, 0.18, 0.05, 0x8dff7a, 0.5);
      }
    }
  }
  if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.regen * dt * (u.cutUntil > gameTime ? 0.6 : 1));
  if (u.def.mana && u.mp < u.maxMp) u.mp = Math.min(u.maxMp, u.mp + u.mpRegen * dt);
  u.gold += goldRate * dt;
  if (u.qStackT > 0) {
    u.qStackT -= dt;
    if (u.qStackT <= 0) {
      if (u.kind === 'aatrox' && u.qStacks > 0) u.cd[0] = Math.max(u.cd[0], skCd(u, 0) - 3);
      u.qStacks = 0;
    }
  }
  if (u.kind === 'azir' && u.wCharges < 2) {
    u.wRecharge -= dt;
    if (u.wRecharge <= 0) { u.wCharges++; u.wRecharge = wRech(u); }
  }
  if (u.eStkT > 0) { u.eStkT -= dt; if (u.eStkT <= 0) u.eStk = 0; }
}
function updateDash(u, dt) {
  if (u.dashKind === 1) {
    const s = u.dashSoldier;
    const ok = s !== null && s.on && s.owner === u;
    if (ok) { u.dtx = s.x; u.dtz = s.z; }
    const tx = u.dtx - u.x;
    const tz = u.dtz - u.z;
    const tl = Math.sqrt(tx * tx + tz * tz);
    const stp = AZ_E_SPD * dt;
    if (tl <= stp + 0.1) {
      u.x = u.dtx;
      u.z = u.dtz;
      u.dvx = 0;
      u.dvz = 0;
      if (!ok || s.state === 0) u.dashT = 0.0001;
    } else {
      u.dvx = tx / tl * AZ_E_SPD;
      u.dvz = tz / tl * AZ_E_SPD;
      u.yaw = Math.atan2(tx, tz);
    }
  }
  u.x += u.dvx * dt;
  u.z += u.dvz * dt;
  clampUnit(u);
  u.dashT -= dt;
  u.moving = true;
  if (u.dashKind === 1) {
    collectCircle(u.team, u.x, u.z, 1.1, false);
    for (let i = 0; i < hitN; i++) {
      const e = hitBuf[i];
      if (e.eStamp === u.eStamp) continue;
      e.eStamp = u.eStamp;
      damage(u, e, AZ_E[rk(u, 2) - 1] + u.ap * 0.6, 1);
      skillHit(u, e, 1);
      if (!u.eGot) {
        u.eGot = true;
        if (u.wCharges < 2) {
          u.wCharges++;
          ringFx(u.x, u.z, 0.4, 2.2, 0xffc83a, 0.4);
          discFx(u.x, 1, u.z, 0.4, 1.8, 0xffe9a8, 0.3);
          sfx(8, u.x, u.z);
          if (u === player) showMsg('W 충전');
        }
      }
      if (e.isChamp) u.dashT = 0;
    }
  }
  if (u.dashT <= 0) {
    u.dashT = 0;
    u.dashKind = 0;
    u.order = 0;
    if (u.eqQueued) { u.eqQueued = false; u.eqLast = gameTime; yasuoCircle(u); }
  }
}
function updateUnit(u, dt) {
  if (!u.alive) {
    if (u.isChamp) {
      u.gold += goldRate * dt;
      u.respawnT -= dt;
      for (let k = 0; k < 4; k++) if (u.cd[k] > 0) u.cd[k] -= dt;
      if (u.sumCd[0] > 0) u.sumCd[0] -= dt;
      if (u.sumCd[1] > 0) u.sumCd[1] -= dt;
      if (u.sumCd[2] > 0) u.sumCd[2] -= dt;
      if (u.kind === 'azir' && u.wCharges < 2) {
        u.wRecharge -= dt;
        if (u.wRecharge <= 0) { u.wCharges++; u.wRecharge = wRech(u); }
      }
      if (u.respawnT <= 0) respawn(u);
    }
    return;
  }
  u.moving = false;
  if (u.atkCd > 0) u.atkCd -= dt;
  if (u.stunT > 0) u.stunT -= dt;
  if (u.slowT > 0) { u.slowT -= dt; if (u.slowT <= 0) u.slowAmt = 0; }
  if (u.invulT > 0) u.invulT -= dt;
  if (u.lockT > 0) u.lockT -= dt;
  if (u.speedBoostT > 0) u.speedBoostT -= dt;
  if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
  if (u.aggroT > 0) u.aggroT -= dt;
  if (u.isChamp) updateChampTimers(u, dt);
  if (u.kind === 'tower') {
    if (u.temp) {
      if (u.buildT > 0) {
        u.buildT -= dt;
        const bk = 1 - Math.max(0, u.buildT);
        u.mesh.scale.set(0.72, 0.72 * (0.04 + 0.96 * bk), 0.72);
        if (u.buildT <= 0) {
          u.targetable = true;
          u.mesh.scale.setScalar(0.72);
          ringFx(u.x, u.z, 1, 6, 0xffd75a, 0.8);
          sfx(22, u.x, u.z);
        }
        return;
      }
      u.hp -= u.maxHp / 45 * dt;
      if (u.hp <= 0) { expireTemp(u); return; }
    }
    updateTower(u);
    return;
  }
  if (u.kind === 'inhib' && u.hp < u.maxHp && gameTime - u.dmgT > 6) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.012 * dt);
  if (u.kind === 'nexus' || u.kind === 'inhib') return;
  const wantAir = u.airT > 0;
  if (wantAir) {
    if (u.airT > u.airMax) u.airMax = u.airT;
    u.airT -= dt;
  } else u.airMax = 0;
  const ty = wantAir ? (u.airH > 0 ? u.airH : 1.7) : 0;
  if (u.airY < ty) u.airY = Math.min(ty, u.airY + 14 * dt);
  else if (u.airY > ty) u.airY = Math.max(ty, u.airY - 9 * dt);
  u.y = u.airY;
  if (u.forceT > 0) {
    u.forceT -= dt;
    const px0 = u.x;
    const pz0 = u.z;
    u.x += u.fvx * dt;
    u.z += u.fvz * dt;
    clampUnit(u);
    if (u.isChamp || !u.isStruct) {
      for (let i = 0; i < structList.length; i++) {
        const s = structList[i];
        if (!s.alive) continue;
        const sx = u.x - s.x;
        const sz = u.z - s.z;
        const sr = s.colR + u.radius;
        if (sx * sx + sz * sz < sr * sr) { u.x = px0; u.z = pz0; u.fvx = 0; u.fvz = 0; break; }
      }
    }
    u.windT = 0;
    if (u.arcH > 0) {
      const pr = u.forceT > 0 ? 1 - u.forceT / u.forceTot : 1;
      u.airY = u.arcH * 4 * pr * (1 - pr);
      u.y = u.airY;
      if (u.forceT <= 0) { u.arcH = 0; u.airY = 0; u.y = 0; }
    }
    return;
  }
  if (wantAir) { u.windT = 0; return; }
  if (u.fearT > 0) {
    u.fearT -= dt;
    u.windT = 0;
    const fx = u.x - u.fearX;
    const fz = u.z - u.fearZ;
    const fd = Math.sqrt(fx * fx + fz * fz) + 0.001;
    u.x += fx / fd * u.speed * dt;
    u.z += fz / fd * u.speed * dt;
    u.yaw = Math.atan2(fx, fz);
    u.moving = true;
    clampUnit(u);
    return;
  }
  if (u.dashT > 0) { updateDash(u, dt); return; }
  if (u.stunT > 0 || u.lockT > 0) { u.windT = 0; return; }
  if (u.windT > 0) {
    u.windT -= dt;
    if (u.windT <= 0) deliverAttack(u);
    return;
  }
  updateOrders(u, dt);
}
function separate(dt) {
  const k = Math.min(1, dt * 10) * 0.5;
  for (let i = 0; i < units.length; i++) {
    const a = units[i];
    if (!a.alive || a.isStruct || a.airT > 0 || a.dashT > 0 || a.forceT > 0) continue;
    for (let j = i + 1; j < units.length; j++) {
      const b = units[j];
      if (!b.alive || b.isStruct || b.airT > 0 || b.dashT > 0 || b.forceT > 0) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const r = (a.radius + b.radius) * 0.85;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const push = (r - d) * k;
      const nx = dx / d;
      const nz = dz / d;
      a.x -= nx * push;
      a.z -= nz * push;
      b.x += nx * push;
      b.z += nz * push;
    }
  }
  collideStructs();
  for (let i = 0; i < units.length; i++) if (!units[i].isStruct) clampUnit(units[i]);
  collideStructs();
}
function collideStructs() {
  for (let i = 0; i < structList.length; i++) {
    const s = structList[i];
    if (!s.alive) continue;
    for (let j = 0; j < units.length; j++) {
      const u = units[j];
      if (!u.alive || u.isStruct || u.airY > 0.8 || (u.dashKind === 1 && u.dashT > 0)) continue;
      const dx = u.x - s.x;
      const dz = u.z - s.z;
      const r = s.colR + u.radius;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 < 1e-6) { u.x = s.x + (u.team === 0 ? -r : r); continue; }
      const d = Math.sqrt(d2);
      const k = r / d;
      u.x = s.x + dx * k;
      u.z = s.z + dz * k;
      if ((dz < 0 ? -dz : dz) < r * 0.5) u.z += (dz > 0 || (dz === 0 && (u.id & 1) === 0)) ? 0.05 : -0.05;
    }
  }
}
function compact() {
  let w = 0;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (u.alive || u.isChamp) units[w++] = u;
  }
  units.length = w;
}
function towerAt(team, x, z, pad) {
  for (let i = 0; i < units.length; i++) {
    const t = units[i];
    if (t.kind !== 'tower' || t.temp || t.team === team || !t.alive) continue;
    const dx = t.x - x;
    const dz = t.z - z;
    const r = t.range + t.radius + pad;
    if (dx * dx + dz * dz > r * r) continue;
    const cr = t.range + t.radius;
    let cover = 0;
    for (let j = 0; j < units.length; j++) {
      const m = units[j];
      if (m.team !== team || !m.alive || m.isChamp || m.isStruct) continue;
      const mx = m.x - t.x;
      const mz = m.z - t.z;
      if (mx * mx + mz * mz <= cr * cr) cover++;
    }
    if (cover < 3) return t;
  }
  return null;
}
function spCd(v) {
  return urf ? Math.max(2, v * 0.2) : v;
}
function minionsAt(team, t) {
  const r = t.range + t.radius + 1.5;
  const r2 = r * r;
  for (let i = 0; i < units.length; i++) {
    const m = units[i];
    if (m.team !== team || !m.alive || m.isChamp || m.isStruct) continue;
    const dx = m.x - t.x;
    const dz = m.z - t.z;
    if (dx * dx + dz * dz <= r2) return true;
  }
  return false;
}
function aiDodgeR(u) {
  if (selDiff < 2) return false;
  const w = rWalls[1 - u.team];
  if (!w.on) { u.drSeen = false; return false; }
  if (w.state !== 0) return false;
  if (!u.drSeen) { u.drSeen = true; u.drOk = simRand() < AI.dodge; }
  if (!u.drOk) return false;
  const rx = u.x - w.ox;
  const rz = u.z - w.oz;
  const along = rx * w.dx + rz * w.dz;
  const perp = rx * w.ax + rz * w.az;
  const ap = perp < 0 ? -perp : perp;
  const need = w.half + u.radius + 0.9;
  if (ap >= need || along < -3.2 || along > w.maxDist + 1.6) return false;
  const move = need - ap + 0.5;
  let sg = perp >= 0 ? 1 : -1;
  if (Math.abs(u.z + w.az * sg * move) > 10.8) sg = -sg;
  const px = clampX(u.x + w.ax * sg * move);
  const pz = clampZ(u.z + w.az * sg * move);
  u.order = 1;
  u.target = null;
  u.windT = 0;
  u.mx = px;
  u.mz = pz;
  if (move > 2.2) {
    if (u.kind === 'aatrox' && u.cd[2] <= 0 && cast(u, 2, px, pz)) return true;
    if (u.kind === 'yasuo' && u.cd[2] <= 0) {
      const yt = yaDashUnit(u, px, pz);
      if (yt !== null && cast(u, 2, yt.x, yt.z)) return true;
    }
    if (AI.flash >= 1 && u.sumCd[1] <= 0) useSummoner(u, 1, px, pz);
  }
  return true;
}
function aiDodgeQ(u) {
  if (u.sumCd === undefined) return false;
  for (let i = 0; i < projs.length; i++) {
    const p = projs[i];
    if (!p.on || p.kind !== 1 || p.team === u.team) continue;
    const rx = u.x - p.x;
    const rz = u.z - p.z;
    const along = rx * p.dx + rz * p.dz;
    if (along < -0.6 || along > 7 || along > p.left + 1) continue;
    const perp = rx * -p.dz + rz * p.dx;
    const ap = perp < 0 ? -perp : perp;
    const need = p.radius + u.radius + 0.7;
    if (ap >= need) continue;
    if (u.dqStamp !== p.stamp) { u.dqStamp = p.stamp; u.dqOk = simRand() < AI.dodge; }
    if (!u.dqOk) continue;
    const move = need - ap + 0.4;
    let sg = perp >= 0 ? 1 : -1;
    if (Math.abs(u.z + p.dx * sg * move) > 10.8) sg = -sg;
    const px = clampX(u.x - p.dz * sg * move);
    const pz = clampZ(u.z + p.dx * sg * move);
    u.order = 1;
    u.target = null;
    u.windT = 0;
    u.mx = px;
    u.mz = pz;
    if (AI.flash >= 2 && along < 3.5 && need - ap > 1.2 && u.sumCd[1] <= 0) useSummoner(u, 1, px, pz);
    return true;
  }
  return false;
}
function inSoldierZone(u, x, z, pad) {
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (!s.on || s.state !== 0 || s.owner.team === u.team || !s.owner.alive) continue;
    const cx = s.x - s.owner.x;
    const cz = s.z - s.owner.z;
    if (cx * cx + cz * cz > (SOL_CTRL + 0.5) * (SOL_CTRL + 0.5)) continue;
    const dx = x - s.x;
    const dz = z - s.z;
    const r = SOL_R + u.radius + pad;
    if (dx * dx + dz * dz <= r * r) return true;
  }
  return false;
}
function aiAvoidSoldiers(u, hr) {
  let sx = 0;
  let sz = 0;
  let n = 0;
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (!s.on || s.state !== 0 || s.owner.team === u.team || !s.owner.alive) continue;
    const cx = s.x - s.owner.x;
    const cz = s.z - s.owner.z;
    if (cx * cx + cz * cz > (SOL_CTRL + 0.5) * (SOL_CTRL + 0.5)) continue;
    if (u.kind === 'yasuo') {
      const ox = s.owner.x - u.x;
      const oz = s.owner.z - u.z;
      if (ox * ox + oz * oz < 36 && hr > 0.4) continue;
    }
    const dx = u.x - s.x;
    const dz = u.z - s.z;
    const lim = SOL_R + u.radius + 1.0;
    const d2 = dx * dx + dz * dz;
    if (d2 >= lim * lim) continue;
    const d = Math.sqrt(d2) + 0.01;
    const w = lim - d + 0.6;
    sx += dx / d * w;
    sz += dz / d * w;
    n++;
    if (u.diving && hr > 0.5 && s.owner.hp < s.owner.maxHp * 0.4) return false;
  }
  if (n === 0) return false;
  const l = Math.sqrt(sx * sx + sz * sz) + 0.001;
  const px = clampX(u.x + sx / l * 2.6);
  const pz = clampZ(u.z + sz / l * 2.6);
  if (towerAt(u.team, px, pz, 1.0) !== null) return false;
  u.order = 1;
  u.target = null;
  u.windT = 0;
  u.mx = px;
  u.mz = pz;
  return true;
}
function aiBlockProj(u) {
  if (u.kind !== 'yasuo' || u.cd[1] > 0 || u.mp < (u.def.skills[1].costs[0] || 0)) return false;
  for (let i = 0; i < projs.length; i++) {
    const p = projs[i];
    if (!p.on || !p.block || p.team === u.team) continue;
    const rx = u.x - p.x;
    const rz = u.z - p.z;
    const along = rx * p.dx + rz * p.dz;
    if (along < 0.5 || along > 6) continue;
    const perp = rx * -p.dz + rz * p.dx;
    if (perp > 1.6 || perp < -1.6) continue;
    return cast(u, 1, p.x, p.z);
  }
  return false;
}
function nearestMinion(u, r) {
  let best = null;
  let bd = r * r;
  for (let i = 0; i < units.length; i++) {
    const m = units[i];
    if (m.team === u.team || !m.alive || !m.targetable || m.isChamp || m.isStruct) continue;
    if (!m.vis) continue;
    const dx = m.x - u.x;
    const dz = m.z - u.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; best = m; }
  }
  return best;
}
function aiDefend(u, dir, hr) {
  if (canShop(u)) aiShop(u);
  let ft = null;
  for (let i = 0; i < structList.length; i++) {
    const st = structList[i];
    if (st.team !== u.team || !st.alive || st.kind !== 'tower' || st.temp) continue;
    if (ft === null || st.x * dir > ft.x * dir) ft = st;
  }
  const t = findEnemy(u, u.kind === 'azir' ? 11 : 10);
  let safe = false;
  if (t) {
    for (let i = 0; i < structList.length; i++) {
      const st = structList[i];
      if (st.team !== u.team || !st.alive || st.kind !== 'tower') continue;
      const dx = st.x - t.x;
      const dz = st.z - t.z;
      const r = st.range + st.radius + 1.5;
      if (dx * dx + dz * dz <= r * r) { safe = true; break; }
    }
  }
  if (safe) {
    u.order = 2;
    u.target = t;
    aiSkills(u, t, hr);
    return;
  }
  u.order = 1;
  u.target = null;
  if (ft !== null) { u.mx = ft.x - dir * 2.5; u.mz = ft.z * 0.5; }
  else { u.mx = -dir * (SPAWN_X - 4); u.mz = 0; }
}
function aiSiege(u) {
  for (let i = 0; i < structList.length; i++) {
    const tw = structList[i];
    if (tw.team === u.team || !tw.alive || tw.kind !== 'tower' || !tw.targetable) continue;
    const dx = tw.x - u.x;
    const dz = tw.z - u.z;
    const rr = tw.range + 6;
    if (dx * dx + dz * dz > rr * rr) continue;
    if (tw.target === u) continue;
    let n = 0;
    for (let k = 0; k < units.length; k++) {
      const m = units[k];
      if (m.team !== u.team || !m.alive || m.isChamp || m.isStruct) continue;
      const mx = m.x - tw.x;
      const mz = m.z - tw.z;
      if (mx * mx + mz * mz <= 49) n++;
    }
    if (n >= 3) return true;
  }
  return false;
}
function aiSkills(u, t, hr) {
  if (simRand() > AI.skill) return;
  const dx = t.x - u.x;
  const dz = t.z - u.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (AI.finish > 0 && t.isChamp && u.sumCd[0] <= 0) {
    const sd = u.sp[0];
    if (sd === 'ignite' && d < 6 && t.hp < t.maxHp * AI.finish) useSummoner(u, 0, t.x, t.z);
    else if (sd === 'exhaust' && d < 5.5 && hr < 0.6) useSummoner(u, 0, t.x, t.z);
    else if (sd === 'ghost' && d > 5 && d < 10 && t.hp < t.maxHp * 0.5) useSummoner(u, 0, u.x, u.z);
  }
  if (EXT[u.kind]) {
    if (!t.isStruct) EXT[u.kind].ai(u, t, hr, d);
    return;
  }
  if (u.kind === 'aatrox') {
    if (u.axQT > 0) {
      if (u.cd[2] <= 0 && d > 3.4 && d < 8) cast(u, 2, t.x, t.z);
      return;
    }
    const st = u.qStacks;
    if (st === 0 && t.isChamp && u.cd[1] <= 0 && d > 3.5 && d < 7.8 && cast(u, 1, t.x, t.z)) return;
    if (u.cd[0] <= 0 && !t.isStruct) {
      const lim = st === 0 ? 6.0 : (st === 1 ? 4.6 : 3.6);
      if (d < lim && cast(u, 0, t.x, t.z)) return;
    }
    if (t.isChamp && u.cd[3] <= 0 && d < 6 && (hr < 0.65 || t.hp < t.maxHp * 0.6)) cast(u, 3, t.x, t.z);
    return;
  }
  if (u.kind === 'yasuo') {
    if (t.airT > 0 && t.isChamp && u.cd[3] <= 0 && d < 14) { cast(u, 3, t.x, t.z); return; }
    const wallBlock = u.qStacks >= 2 && yaWallBetween(u, t);
    if (t.isChamp && u.sl[0] > 0 && u.sl[2] > 0 && u.cd[2] <= 0 && u.cd[0] <= 0.3 && d > 1.5 && d < 4.7 && t.eMarkT <= gameTime && (u.qStacks >= 2 || d > 2.2)) {
      if (cast(u, 2, t.x, t.z)) { u.aiEqT = gameTime + 0.7; u.aiEqX = t.x; u.aiEqZ = t.z; return; }
    }
    if (u.cd[2] <= 0 && d > 2.2 && d < 4.7 && t.eMarkT <= gameTime) { cast(u, 2, t.x, t.z); return; }
    if (u.cd[0] <= 0 && (d < 4.4 || (u.qStacks >= 2 && d < 7 && !wallBlock))) { cast(u, 0, t.x, t.z); return; }
    if (hr < 0.55 && t.isChamp && u.cd[1] <= 0 && d < 7) cast(u, 1, t.x, t.z);
  } else {
    if (t.isChamp && u.sl[2] > 0 && u.sl[0] > 0 && u.cd[2] <= 0 && u.cd[0] <= 0 && d > 2.8 && d < 10.5) {
      let pair = false;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c === t || c.team === u.team || !c.alive) continue;
        const px = c.x - t.x;
        const pz = c.z - t.z;
        if (px * px + pz * pz < 20) { pair = true; break; }
      }
      let near = false;
      for (let i = 0; i < soldiers.length; i++) {
        const sd = soldiers[i];
        if (!sd.on || sd.owner !== u) continue;
        const sx = sd.x - t.x;
        const sz = sd.z - t.z;
        if (sx * sx + sz * sz < 20) { near = true; break; }
      }
      if (!near) {
        if (u.cd[1] <= 0 && u.wCharges > 0 && cast(u, 1, t.x, t.z)) return;
      } else if (cast(u, 2, t.x, t.z)) {
        u.comboT = t;
        u.comboEnd = gameTime + 2.5;
        u.comboR = pair && u.sl[3] > 0 && u.cd[3] <= 0;
        return;
      }
    }
    if (t.isChamp && d < 4 && hr < 0.45 && u.cd[1] <= 0 && u.wCharges > 0 && soldierCount(u) === 0) {
      if (cast(u, 1, u.x - (u.team === 0 ? 6 : -6), u.z)) return;
    }
    if (t.isChamp && d < 3 && hr < 0.55 && u.cd[2] <= 0 && soldierCount(u) > 0) {
      const bx = u.x - (u.team === 0 ? 6 : -6);
      if (cast(u, 2, bx, u.z)) return;
    }
    if (u.cd[1] <= 0 && u.wCharges > 0 && soldierCount(u) < 3 && d < 10.5) cast(u, 1, t.x, t.z);
    if (t.isChamp && u.cd[0] <= 0 && soldierCount(u) > 0 && d < 9.5) cast(u, 0, t.x, t.z);
    const mt = humMate(u.team);
    if (t.isChamp && u.cd[3] <= 0 && ((d < 3.2 && hr < 0.75) || (d < 5.5 && mt !== null && mt.alive && mt.kind === 'yasuo' && Math.abs(mt.x - t.x) + Math.abs(mt.z - t.z) < 8))) cast(u, 3, t.x, t.z);
  }
}
function yaWallBetween(u, t) {
  for (let k = 0; k < walls.length; k++) {
    const w = walls[k];
    if (!w.on || w.team === u.team) continue;
    for (let f = 1; f <= 3; f++) {
      const px = u.x + (t.x - u.x) * f * 0.25;
      const pz = u.z + (t.z - u.z) * f * 0.25;
      const rx = px - w.x;
      const rz = pz - w.z;
      if (Math.abs(rx * w.ax + rz * w.az) <= w.half + 0.5 && Math.abs(rx * w.nx + rz * w.nz) <= 1.0) return true;
    }
  }
  return false;
}
function humMate(team) {
  for (let i = 0; i < champs.length; i++) if (champs[i].hum && champs[i].team === team) return champs[i];
  return null;
}
function aiChampion(u, dt) {
  if (EXT[u.kind] && EXT[u.kind].channel && EXT[u.kind].channel(u)) return;
  if (u.kind === 'yasuo' && u.alive && u.dashT > 0 && u.aiEqT > gameTime && u.cd[0] <= 0 && !u.eqQueued) {
    u.aiEqT = 0;
    cast(u, 0, u.aiEqX, u.aiEqZ);
    return;
  }
  if (u.comboT !== null && u.alive) {
    const ct = u.comboT;
    if (!ct.alive || gameTime > u.comboEnd) u.comboT = null;
    else if (u.dashT > 0) {
      if (u.cd[0] <= 0 && soldierCount(u) > 0) cast(u, 0, ct.x, ct.z);
      return;
    } else if (u.stunT <= 0 && u.lockT <= 0) {
      const cx = ct.x - u.x;
      const cz = ct.z - u.z;
      if (u.comboR && u.cd[3] <= 0 && cx * cx + cz * cz < 25) cast(u, 3, ct.x, ct.z);
      u.comboT = null;
      u.comboR = false;
    }
  }
  u.aiT -= dt;
  if (u.aiT > 0 || !u.alive) return;
  u.aiT = AI.tick;
  if (u.stunT > 0 || u.airT > 0 || u.forceT > 0 || u.dashT > 0 || u.lockT > 0) return;
  const dir = u.team === 0 ? 1 : -1;
  const hr = u.hp / u.maxHp;
  if (aiDodgeR(u)) return;
  if (aiBlockProj(u)) return;
  if (aiDodgeQ(u)) return;
  const hm = humMate(u.team);
  if (hm !== null && !hm.alive) { aiDefend(u, dir, hr); return; }
  if (u.kind === 'azir' && u.pCd <= 0) {
    let sg = null;
    for (let i = 0; i < structList.length; i++) {
      const st = structList[i];
      if (!canSigil(u, st)) continue;
      const sx = st.x - u.x;
      const sz = st.z - u.z;
      if (sx * sx + sz * sz > 225) continue;
      if (st.team === u.team && !foeNear(u.team, st.x, st.z, 14)) continue;
      if (sg === null || (st.team !== u.team && sg.team === u.team) || (st.team === sg.team && Math.abs(st.x) > Math.abs(sg.x))) sg = st;
    }
    if (sg) {
      const sx = sg.x - u.x;
      const sz = sg.z - u.z;
      if (sx * sx + sz * sz <= (SIGIL_R - 0.4) * (SIGIL_R - 0.4)) { placeSolar(u, sg); return; }
      let foe = false;
      for (let i = 0; i < champs.length; i++) {
        const c = champs[i];
        if (c.team === u.team || !c.alive) continue;
        const fx = c.x - u.x;
        const fz = c.z - u.z;
        if (fx * fx + fz * fz < 64) { foe = true; break; }
      }
      if (!foe) { u.order = 1; u.target = null; u.mx = sg.x - dir * 3.5; u.mz = sg.z; return; }
    }
  }
  if (canShop(u)) aiShop(u);
  if (hr < AI.heal && u.sp[0] === 'heal' && u.sumCd[0] <= 0) {
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team === u.team || !c.alive) continue;
      const hx = c.x - u.x;
      const hz = c.z - u.z;
      if (hx * hx + hz * hz < 100) { useSummoner(u, 0, u.x, u.z); break; }
    }
  }
  let slotFree = false;
  for (let i = 0; i < 6; i++) if (u.items[i] < 0) { slotFree = true; break; }
  if (u.backing) {
    if (canShop(u) && (u.gold < AI.back * 0.6 || !slotFree)) u.backing = false;
    else if (gameTime > u.backEnd) u.backing = false;
  }
  if (u.backing) {
    u.order = 1;
    u.target = null;
    u.mx = -dir * (SPAWN_X - 4);
    u.mz = 0;
    return;
  }
  if (u.kind !== 'azir') {
    let am = 0;
    for (let i = 0; i < units.length; i++) {
      const m = units[i];
      if (m.team !== u.team || !m.alive || m.isChamp || m.isStruct) continue;
      const mx = m.x - u.x;
      const mz = m.z - u.z;
      if (mx * mx + mz * mz <= 100) am++;
    }
    if (u.diving) { if (am === 0 || (hr < 0.3 && towerAt(u.team, u.x, u.z, 1.0) !== null)) u.diving = false; }
    else if (hr > AI.dive && am >= 1) u.diving = true;
  }
  let oppAlive = false;
  for (let i = 0; i < champs.length; i++) if (champs[i].team !== u.team && champs[i].alive) oppAlive = true;
  const push = !oppAlive;
  const dive = u.diving || push;
  const siege = !dive && aiSiege(u);
  if (!dive) {
    for (let i = 0; i < units.length; i++) {
      const ct = units[i];
      if (ct.kind !== 'tower' || ct.temp || ct.team === u.team || !ct.alive || (ct.target !== u && ct.aggroTarget !== u)) continue;
      u.order = 1;
      u.mx = ct.x - dir * (ct.range + ct.radius + 2.5);
      u.mz = u.z * 0.5;
      return;
    }
  }
  const tw = (dive || siege) ? null : towerAt(u.team, u.x, u.z, 1.0);
  if (tw) {
    u.order = 1;
    u.mx = tw.x - dir * (tw.range + tw.radius + 2.5);
    u.mz = u.z * 0.5;
    return;
  }
  if (selDiff >= 2) {
    let hc = null;
    let hd2 = 196;
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team === u.team || !c.alive || !c.targetable || !hiddenFor(c, u.team)) continue;
      const cx = c.x - u.x;
      const cz = c.z - u.z;
      const cd2 = cx * cx + cz * cz;
      if (cd2 < hd2) { hd2 = cd2; hc = c; }
    }
    if (hc !== null) {
      const hb = BUSHES[hc.bush];
      const vis = findEnemy(u, 10);
      if (towerAt(u.team, hb.x, hb.z, 1.0) === null && (vis === null || !vis.isChamp)) {
        u.order = 1;
        u.target = null;
        u.mx = hb.x;
        u.mz = hb.z;
        return;
      }
    }
  }
  let t = findEnemy(u, u.kind === 'azir' ? 11 : 10);
  if (t && !siege && t.kind === 'tower' && !t.temp && !u.diving && !minionsAt(u.team, t)) t = null;
  if (t && !u.diving && !siege && towerAt(u.team, t.x, t.z, 0) !== null) {
    if (u.kind === 'azir' && (u.wCharges > 0 || soldierCount(u) > 0)) {
      aiSkills(u, t, hr);
      const adx = t.x - u.x;
      const adz = t.z - u.z;
      const ar = u.range + u.radius + t.radius;
      if (soldierReach(u, t) || adx * adx + adz * adz <= ar * ar) { u.order = 2; u.target = t; return; }
      const alt = nearestMinion(u, 9);
      if (alt && towerAt(u.team, alt.x, alt.z, 0) === null) { u.order = 2; u.target = alt; return; }
    }
    t = null;
  }
  if (t) {
    u.order = 2;
    u.target = t;
    if (t.isChamp) {
      const sdx = t.x - u.x;
      const sdz = t.z - u.z;
      const sd = sdx * sdx + sdz * sdz;
      if (u.kind === 'yasuo') {
        if (u.sbTarget === null && u.sumCd[2] <= 0 && sd > 20 && sd < 90) useSummoner(u, 2, t.x, t.z);
        else if (u.sbTarget === t && hr > 0.5 && sd > 9) useSummoner(u, 2, t.x, t.z);
      }
    }
    aiSkills(u, t, hr);
    return;
  }
  if (push) {
    let bs = null;
    let bd2 = 1e9;
    for (let i = 0; i < structList.length; i++) {
      const st = structList[i];
      if (st.team === u.team || !st.alive || !st.targetable) continue;
      const sx = st.x - u.x;
      const sz = st.z - u.z;
      const d2 = sx * sx + sz * sz;
      if (d2 < bd2) { bd2 = d2; bs = st; }
    }
    if (bs) {
      if (bs.kind === 'tower' && !bs.temp && !u.diving && !minionsAt(u.team, bs)) {
        u.order = 1;
        u.target = null;
        u.mx = bs.x - dir * (bs.range + bs.radius + 2.5);
        u.mz = u.z * 0.5;
        return;
      }
      u.order = 2;
      u.target = bs;
      return;
    }
  }
  let champFar = true;
  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c.team === u.team || !c.alive) continue;
    const cx = c.x - u.x;
    const cz = c.z - u.z;
    if (cx * cx + cz * cz < 196) champFar = false;
  }
  if (hr < 0.35 && champFar && u.x * dir < 6) {
    let bo = null;
    let bd = 225;
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      if (o.t > 0) continue;
      const ox = o.x - u.x;
      const oz = o.z - u.z;
      const d2 = ox * ox + oz * oz;
      if (d2 < bd && towerAt(u.team, o.x, o.z, 1.0) === null) { bd = d2; bo = o; }
    }
    if (bo) {
      u.order = 1;
      u.mx = bo.x;
      u.mz = bo.z;
      return;
    }
  }
  let ft = null;
  for (let i = 0; i < structList.length; i++) {
    const st = structList[i];
    if (st.team === u.team || !st.alive || st.kind !== 'tower' || !st.targetable) continue;
    if (ft === null || st.x * dir < ft.x * dir) ft = st;
  }
  if (!(u.aiZt > gameTime)) { u.aiZ = (simRand() - 0.5) * 3; u.aiZt = gameTime + 3; }
  if (ft !== null) {
    const fdx = ft.x - u.x;
    const fdz = ft.z - u.z;
    const far = ft.range + ft.radius + 4;
    if (hr > 0.3 && fdx * fdx + fdz * fdz <= far * far && (siege || ft.temp || minionsAt(u.team, ft))) { u.order = 2; u.target = ft; return; }
    let gx = ft.x - dir * (ft.range + ft.radius + 2.5);
    u.mx = gx;
  } else u.mx = dir * (46 + MAP_EXT - 4);
  u.order = 1;
  u.mz = u.aiZ;
}
const superOn = [false, false];
const inhibWait = [];
function spawnWave() {
  const scale = 1 + waveCount * 0.03;
  waveCount++;
  for (let team = 0; team < 2; team++) {
    for (let i = 0; i < 6; i++) spawnQ.push({ t: i * 0.6, team: team, ranged: i >= 3, scale: scale, cannon: false, sup: false });
    if (waveCount % 3 === 0) spawnQ.push({ t: 3.9, team: team, ranged: true, scale: scale, cannon: true, sup: false });
    if (superOn[team]) spawnQ.push({ t: 4.5, team: team, ranged: false, scale: scale, cannon: false, sup: true });
  }
}
function updateInhibs(dt) {
  for (let i = 0; i < structList.length; i++) {
    const tw = structList[i];
    if (!tw.twin || !tw.alive) continue;
    let ih = null;
    for (let j = 0; j < structList.length; j++) if (structList[j].kind === 'inhib' && structList[j].team === tw.team) { ih = structList[j]; break; }
    if (ih !== null) tw.targetable = !ih.alive;
  }
  for (let i = 0; i < structList.length; i++) {
    const nx = structList[i];
    if (nx.kind !== 'nexus' || !nx.alive) continue;
    let tc = 0;
    for (let j = 0; j < structList.length; j++) {
      const t2 = structList[j];
      if (t2.twin && t2.team === nx.team && t2.alive) tc++;
    }
    nx.targetable = tc === 0;
  }
  for (let i = inhibWait.length - 1; i >= 0; i--) {
    const w = inhibWait[i];
    w.t -= dt;
    if (w.t > 0) continue;
    const u = w.u;
    if (u.occ !== null) removeTemp(u.occ);
    if (u.ruin !== null) { scene.remove(u.ruin); u.ruin = null; }
    u.alive = true;
    u.hp = u.maxHp;
    u.targetable = true;
    u.dmgT = gameTime;
    u.target = null;
    u.aggroTarget = null;
    u.mesh.visible = true;
    scene.add(u.mesh);
    units.push(u);
    ringFx(u.x, u.z, 1, 6, 0xffe6b0, 0.8);
    discFx(u.x, 2, u.z, 1, 5, 0xffffff, 0.4);
    if (u.kind === 'inhib') {
      superOn[1 - u.team] = false;
      showMsg(u.team === player.team ? '아군 정수기가 재생성되었습니다' : '적 정수기가 재생성되었습니다');
    } else showMsg(u.team === player.team ? '아군 쌍둥이 랙이 재생성되었습니다' : '적 쌍둥이 랙이 재생성되었습니다');
    inhibWait[i] = inhibWait[inhibWait.length - 1];
    inhibWait.pop();
  }
}
const orbs = [];
const ORB_POS = [[0, -7], [0, 7]];
const ORB_GLASS = new THREE.MeshPhongMaterial({ color: 0x5cf59a, emissive: 0x1b9a48, transparent: true, opacity: 0.85, shininess: 100 });
const RUNE_ON = 0x6cf08a;
const RUNE_OFF = 0x59636f;
for (let i = 0; i < ORB_POS.length; i++) {
  const px = ORB_POS[i][0];
  const pz = ORB_POS[i][1];
  const pad = new THREE.Group();
  pad.position.set(px, 0, pz);
  part(pad, gCyl(1.25, 1.45, 0.22, 20), matP(0x6f8195, 0, 30), 0, 0.11, 0);
  part(pad, gCyl(1.0, 1.1, 0.12, 20), matP(0x8ea1b5, 0, 40), 0, 0.26, 0);
  const runeMat = new THREE.MeshBasicMaterial({ color: RUNE_OFF, transparent: true, opacity: 0.9, depthWrite: false });
  const rr = new THREE.Mesh(gTor(0.88, 0.04), runeMat);
  rr.rotation.x = Math.PI / 2;
  rr.position.y = 0.34;
  pad.add(rr);
  const rr2 = new THREE.Mesh(gTor(0.5, 0.03), runeMat);
  rr2.rotation.x = Math.PI / 2;
  rr2.position.y = 0.34;
  pad.add(rr2);
  const posts = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4;
    part(pad, gBox(0.18, 0.5, 0.18), matP(0x7d8fa3, 0, 30), Math.cos(a) * 1.18, 0.4, Math.sin(a) * 1.18);
    const cap = new THREE.Mesh(gOct(0.12), runeMat);
    cap.position.set(Math.cos(a) * 1.18, 0.78, Math.sin(a) * 1.18);
    pad.add(cap);
    posts.push(cap);
  }
  pad.traverse(function (o) { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(pad);
  const m = new THREE.Group();
  m.position.set(px, 1.1, pz);
  const fl = new THREE.Mesh(gSph(0.34), ORB_GLASS);
  fl.scale.set(1, 0.92, 1);
  m.add(fl);
  part(m, gCyl(0.1, 0.13, 0.3, 8), ORB_GLASS, 0, 0.38, 0);
  part(m, gCyl(0.13, 0.13, 0.1, 8), mat(0x8a5a2a), 0, 0.6, 0);
  part(m, gBox(0.24, 0.07, 0.04), basic(0xffffff, 1), 0, 0, 0.33);
  part(m, gBox(0.07, 0.24, 0.04), basic(0xffffff, 1), 0, 0, 0.33);
  part(m, gSph(0.7), glow(0x6cf08a, 0.22), 0, 0.1, 0);
  const beam = part(scene, gCyl(0.45, 0.6, 3.2, 12), glow(0x6cf08a, 0.1), px, 1.9, pz);
  beam.visible = false;
  m.visible = false;
  scene.add(m);
  orbs.push({ mesh: m, beam: beam, runeMat: runeMat, x: px, z: pz, t: 60, ready: false });
}
function updateOrbs(dt) {
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (o.t > 0) {
      o.t -= dt;
      if (o.t <= 0) { o.mesh.visible = true; o.beam.visible = true; o.runeMat.color.setHex(RUNE_ON); }
      else if (o.ready) { o.ready = false; o.beam.visible = false; o.runeMat.color.setHex(RUNE_OFF); }
      continue;
    }
    o.ready = true;
    o.mesh.position.y = 1.1 + Math.sin(gameTime * 3 + i) * 0.15;
    o.mesh.rotation.y += dt * 1.6;
    const pulse = 0.85 + Math.sin(gameTime * 4 + i) * 0.15;
    o.runeMat.opacity = pulse;
    for (let j = 0; j < champs.length; j++) {
      const c = champs[j];
      if (!c.alive) continue;
      const dx = c.x - o.x;
      const dz = c.z - o.z;
      if (dx * dx + dz * dz > 1.7) continue;
      healUnit(c, c.maxHp * 0.2);
      if (c.def.mana) c.mp = Math.min(c.maxMp, c.mp + c.maxMp * 0.2);
      ringFx(o.x, o.z, 0.4, 2, 0x6cf08a, 0.5);
      sfx(25, o.x, o.z);
      o.mesh.visible = false;
      o.beam.visible = false;
      o.runeMat.color.setHex(RUNE_OFF);
      o.runeMat.opacity = 0.9;
      o.ready = false;
      o.t = 60;
      break;
    }
  }
}
const FOG_W = MAP_W * 4;
const FOG_H = 102;
const fogCv = document.createElement('canvas');
fogCv.width = FOG_W;
fogCv.height = FOG_H;
const fctx = fogCv.getContext('2d');
const fogTex = new THREE.CanvasTexture(fogCv);
const fogMesh = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, 25.6), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, depthWrite: false }));
fogMesh.rotation.x = -Math.PI / 2;
fogMesh.position.y = 0.3;
fogMesh.renderOrder = 1;
scene.add(fogMesh);
const VIS_N = 96;
const visX = new Float32Array(VIS_N);
const visZ = new Float32Array(VIS_N);
const visR = new Float32Array(VIS_N);
let visN = 0;
let visT = 0;
function seenBy(x, z, rad) {
  for (let i = 0; i < visN; i++) {
    const dx = x - visX[i];
    const dz = z - visZ[i];
    const r = visR[i] + rad;
    if (dx * dx + dz * dz <= r * r) return true;
  }
  return false;
}
function updateVision(dt, force) {
  const my = player.team;
  for (let i = 0; i < soldiers.length; i++) {
    const s = soldiers[i];
    if (s.on && s.owner.team !== my && !seenBy(s.x, s.z, 0.5)) s.mesh.visible = false;
  }
  visT -= dt;
  if (visT > 0 && !force) return;
  visT = 0.1;
  if (duelNet !== null) lookTeam(1 - my);
  lookTeam(my);
  drawFog();
}
function lookTeam(team) {
  visN = 0;
  for (let i = 0; i < units.length && visN < VIS_N; i++) {
    const u = units[i];
    if (!u.alive || u.team !== team) continue;
    visX[visN] = u.x;
    visZ[visN] = u.z;
    visR[visN++] = u.isChamp ? 11 : (u.kind === 'tower' ? 12 : (u.kind === 'nexus' ? 10 : (u.kind === 'inhib' ? 9 : 8)));
  }
  for (let i = 0; i < soldiers.length && visN < VIS_N; i++) {
    const s = soldiers[i];
    if (!s.on || s.owner.team !== team) continue;
    visX[visN] = s.x;
    visZ[visN] = s.z;
    visR[visN++] = 6;
  }
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive || u.team === team || u.isStruct) continue;
    u.vis = seenBy(u.x, u.z, u.radius) && !hiddenFor(u, team);
    if (team === player.team) u.mesh.visible = u.vis;
  }
}
function drawFog() {
  fctx.globalCompositeOperation = 'source-over';
  fctx.clearRect(0, 0, FOG_W, FOG_H);
  fctx.fillStyle = 'rgba(8,16,34,0.55)';
  fctx.fillRect(0, 0, FOG_W, FOG_H);
  fctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < visN; i++) {
    const x = (visX[i] + MAP_W / 2) / MAP_W * FOG_W;
    const y = (visZ[i] + 12.8) / 25.6 * FOG_H;
    const r = visR[i] * FOG_W / MAP_W;
    const g = fctx.createRadialGradient(x, y, r * 0.65, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fctx.fillStyle = g;
    fctx.beginPath();
    fctx.arc(x, y, r, 0, 6.2832);
    fctx.fill();
  }
  fogTex.needsUpdate = true;
}
function updateWaves(dt) {
  waveTimer -= dt;
  if (waveTimer <= 0) { waveTimer = 20; spawnWave(); }
  for (let i = spawnQ.length - 1; i >= 0; i--) {
    const s = spawnQ[i];
    s.t -= dt;
    if (s.t <= 0) {
      createMinion(s.team, s.ranged, s.scale, s.cannon, s.sup);
      spawnQ[i] = spawnQ[spawnQ.length - 1];
      spawnQ.pop();
    }
  }
}
function fmtN(v) { return Math.round(v).toLocaleString(); }
function buildResult() {
  let maxD = 1;
  for (let i = 0; i < champs.length; i++) if (champs[i].dOut > maxD) maxD = champs[i].dOut;
  let h = '';
  for (let team = 0; team < 2; team++) {
    const col = TEAM_CSS[team];
    let tk = 0;
    let td = 0;
    let tc = 0;
    let ti = 0;
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team !== team) continue;
      tk += c.kills;
      td += c.dOut;
      tc += c.dOutC;
      ti += c.dIn;
    }
    h += '<table><tr><th colspan="9" class="tt" style="color:' + col + '">' + (team === player.team ? '우리 팀' : '상대 팀') + ' · 킬 ' + tk + ' · 총 피해 ' + fmtN(td) + ' · 회원 피해 ' + fmtN(tc) + ' · 받은 피해 ' + fmtN(ti) + '</th></tr>';
    h += '<tr><th>회원</th><th>레벨</th><th>K / D / A</th><th>CS</th><th>입힌 피해</th><th>회원 피해</th><th>받은 피해</th><th>코인</th><th>용품</th></tr>';
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c.team !== team) continue;
      let its = '';
      for (let k = 0; k < 6; k++) {
        const it = c.items[k];
        its += '<span' + (it >= 0 ? ' title="' + ITEMS[it].n + '"' : '') + '>' + (it >= 0 ? icn(ITEMS[it].ic) : '') + '</span>';
      }
      h += '<tr><td class="nm" style="color:' + col + '">' + c.def.icon + ' ' + c.name + (c === player ? ' (나)' : '') + '</td><td>' + c.level + '</td><td>' + c.kills + ' / ' + c.deaths + ' / ' + c.assists + '</td><td>' + c.cs + '</td><td>' + fmtN(c.dOut) + '<div class="bar"><i style="width:' + Math.round(c.dOut / maxD * 100) + '%;background:' + col + '"></i></div></td><td>' + fmtN(c.dOutC) + '</td><td>' + fmtN(c.dIn) + '</td><td>' + fmtN(c.gold) + '</td><td><div class="its">' + its + '</div></td></tr>';
    }
    h += '</table>';
  }
  $('endStats').innerHTML = h;
}
function endGame(winner) {
  over = true;
  if (duelNet !== null) { duelNet.end(winner); return; }
  const win = winner === player.team;
  $('endText').textContent = win ? '벤치 확보!' : '벤치를 뺏겼습니다';
  sfx(win ? 29 : 30);
  $('endText').style.color = win ? '#ffe7a3' : '#ff8a80';
  buildResult();
  const info = recordMatch(win);
  showEndMs(info);
  $('end').style.display = 'flex';
}
