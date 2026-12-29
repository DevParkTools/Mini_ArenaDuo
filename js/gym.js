'use strict';
const MD = (function () {
  const SK = 0xf2c199;
  const DK = 0x2b2f3a;
  const WH = 0xf4f6fa;
  const ST = 0xaab4c4;
  function B(w, h, d, x, y, z, c, rx, ry, rz) { return ['b', [w, h, d], x, y, z, c, rx || 0, ry || 0, rz || 0]; }
  function C(a, b, h, x, y, z, c, rx, ry, rz) { return ['c', [a, b, h, 14], x, y, z, c, rx || 0, ry || 0, rz || 0]; }
  function S(r, x, y, z, c, sx, sy, sz) { return ['s', [r, 14, 10], x, y, z, c, 0, 0, 0, sx || 1, sy || 1, sz || 1]; }
  function T(r, t, x, y, z, c, rx, ry, rz) { return ['t', [r, t, 6, 18], x, y, z, c, rx || 0, ry || 0, rz || 0]; }
  function face(y, r, o) {
    const l = [S(r, 0, y, 0, o.skin || SK, 1, 1.02, 0.95), S(r * 0.2, -r * 0.98, y, 0, o.skin || SK), S(r * 0.2, r * 0.98, y, 0, o.skin || SK)];
    for (let s = -1; s <= 1; s += 2) {
      l.push(S(r * 0.17, s * r * 0.4, y + r * 0.08, r * 0.84, 0xffffff, 1, 1.25, 0.6), S(r * 0.09, s * r * 0.38, y + r * 0.06, r * 0.95, 0x14161c));
      l.push(B(r * 0.42, r * 0.1, r * 0.12, s * r * 0.42, y + r * 0.42, r * 0.84, o.hair || DK, 0, 0, s * (o.brow || 0.3)));
    }
    l.push(B(r * 0.42, r * 0.09, r * 0.1, 0, y - r * 0.42, r * 0.84, 0x9a3b3b));
    return l;
  }
  const HAIR = {
    short: function (y, r, c) { return [S(r * 1.06, 0, y + r * 0.26, -r * 0.14, c, 1, 0.86, 0.98)]; },
    band: function (y, r, c, k) { return [S(r * 1.06, 0, y + r * 0.26, -r * 0.14, c, 1, 0.86, 0.98), T(r * 0.98, r * 0.12, 0, y + r * 0.42, 0, k, Math.PI / 2 - 0.12)]; },
    bald: function (y, r, c) { return [S(r * 0.22, -r * 0.95, y + r * 0.25, -r * 0.2, c), S(r * 0.22, r * 0.95, y + r * 0.25, -r * 0.2, c)]; },
    pony: function (y, r, c, k) { return [S(r * 1.07, 0, y + r * 0.24, -r * 0.16, c, 1, 0.92, 1), S(r * 0.34, 0, y + r * 0.7, -r * 0.95, c, 1, 1, 1), S(r * 0.36, 0, y + r * 0.1, -r * 1.35, c, 0.8, 1.7, 0.8), T(r * 0.24, r * 0.08, 0, y + r * 0.62, -r * 0.78, k, 0.6)]; },
    bun: function (y, r, c, k) { return [S(r * 1.07, 0, y + r * 0.24, -r * 0.16, c, 1, 0.92, 1), S(r * 0.44, 0, y + r * 1.22, -r * 0.1, c), T(r * 0.3, r * 0.08, 0, y + r * 0.95, -r * 0.1, k, Math.PI / 2)]; },
    twin: function (y, r, c, k) { return [S(r * 1.07, 0, y + r * 0.24, -r * 0.16, c, 1, 0.92, 1), S(r * 0.34, -r * 1.25, y + r * 0.1, -r * 0.2, c, 0.8, 1.7, 0.8), S(r * 0.34, r * 1.25, y + r * 0.1, -r * 0.2, c, 0.8, 1.7, 0.8), S(r * 0.17, -r * 1.08, y + r * 0.6, -r * 0.15, k), S(r * 0.17, r * 1.08, y + r * 0.6, -r * 0.15, k)]; },
    perm: function (y, r, c) { const l = [S(r * 1.0, 0, y + r * 0.3, -r * 0.16, c)]; for (let i = 0; i < 9; i++) { const a = i * 0.7; l.push(S(r * 0.36, Math.cos(a) * r * 0.82, y + r * 0.72, Math.sin(a) * r * 0.7 - r * 0.12, c)); } l.push(S(r * 0.4, 0, y + r * 1.08, -r * 0.1, c)); return l; },
    cap: function (y, r, c, k) { return [S(r * 1.03, 0, y + r * 0.2, -r * 0.16, c, 1, 0.86, 0.98), S(r * 1.08, 0, y + r * 0.42, -r * 0.05, k, 1, 0.72, 1), B(r * 1.2, r * 0.1, r * 0.8, 0, y + r * 0.5, r * 1.12, k, 0.12)]; },
    towel: function (y, r, c, k) { return [S(r * 1.1, 0, y + r * 0.34, -r * 0.06, k, 1, 0.8, 1), S(r * 0.36, -r * 1.05, y + r * 0.45, 0, k), S(r * 0.36, r * 1.05, y + r * 0.45, 0, k), T(r * 0.2, r * 0.08, -r * 1.12, y + r * 0.45, r * 0.2, 0xe0a8b8), T(r * 0.2, r * 0.08, r * 1.12, y + r * 0.45, r * 0.2, 0xe0a8b8)]; },
    spike: function (y, r, c) { const l = [S(r * 1.05, 0, y + r * 0.26, -r * 0.14, c, 1, 0.86, 0.98)]; for (let i = 0; i < 5; i++) l.push(['c', [0, r * 0.3, r * 0.8, 6], (i - 2) * r * 0.34, y + r * 1.15, -r * 0.1, c, -0.2, 0, -(i - 2) * 0.28]); return l; }
  };
  function plate(r, w, x, y, z, c, rx, rz) { return [C(r, r, w, x, y, z, c, rx, 0, rz), C(r * 0.55, r * 0.55, w * 1.15, x, y, z, 0x3a3f4c, rx, 0, rz)]; }
  function barZ(len, r, c) {
    let l = [C(0.045, 0.045, len + 0.5, 0, 0, len * 0.5 - 0.15, ST, Math.PI / 2)];
    return l.concat(plate(r, 0.12, 0, 0, len, c, Math.PI / 2, 0), plate(r * 0.8, 0.1, 0, 0, len - 0.16, DK, Math.PI / 2, 0));
  }
  function barY(len, r, c) {
    let l = [C(0.05, 0.05, len + 0.7, 0, len * 0.2, 0, ST)];
    return l.concat(plate(r, 0.14, 0, len * 0.7, 0, c, 0, 0), plate(r * 0.8, 0.1, 0, len * 0.7 - 0.18, 0, DK, 0, 0));
  }
  function bell(c, k) {
    k = k || 1;
    return [C(0.05 * k, 0.05 * k, 0.5 * k, 0, 0, 0.05, ST, 0, 0, Math.PI / 2), C(0.17 * k, 0.17 * k, 0.2 * k, -0.27 * k, 0, 0.05, c, 0, 0, Math.PI / 2), C(0.17 * k, 0.17 * k, 0.2 * k, 0.27 * k, 0, 0.05, c, 0, 0, Math.PI / 2)];
  }
  function bottle(c, l2) { return [C(0.15, 0.12, 0.42, 0, 0.12, 0.05, c), C(0.16, 0.16, 0.1, 0, 0.38, 0.05, l2), C(0.05, 0.05, 0.1, 0.05, 0.46, 0.05, DK)]; }
  function person(o) {
    const w = o.w || 1;
    const sk = o.skin || SK;
    const hy = o.hy || 1.78;
    const r = o.hr || 0.36;
    const f = face(hy, r, o).concat(HAIR[o.hs || 'short'](hy, r, o.hair || DK, o.acc || 0xffd23c));
    const t = [C(0.36 * w, 0.27 * w, 0.66, 0, 1.05, 0, 0xffffff), S(0.36 * w, 0, 1.36, 0, 0xffffff, 1, 0.38, 0.86)];
    f.push(C(0.11, 0.13, 0.16, 0, 1.46, 0, sk), S(0.17 * w, -0.4 * w, 1.3, 0, sk), S(0.17 * w, 0.4 * w, 1.3, 0, sk));
    f.push(C(0.29 * w, 0.31 * w, 0.24, 0, 0.66, 0, o.pants || DK));
    if (o.belly) t.push(S(0.34 * w, 0, 0.98, 0.12, 0xffffff, 1, 0.9, 0.9));
    if (o.belt) f.push(C(0.31 * w, 0.31 * w, 0.18, 0, 0.8, 0, o.belt));
    if (o.neck) f.push(T(0.22, 0.08, 0, 1.46, 0, o.neck, Math.PI / 2), B(0.15, 0.5, 0.06, 0.17, 1.2, 0.33 * w, o.neck, -0.1));
    if (o.wrap) f.push(T(r * 0.95, 0.05, 0, hy + 0.13, 0, o.wrap, Math.PI / 2 + 0.3), C(0.35 * w, 0.31 * w, 0.14, 0, 1.0, 0, o.wrap));
    if (o.tag) f.push(B(0.3, 0.16, 0.05, 0, 1.14, 0.33 * w, WH), B(0.2, 0.04, 0.06, 0, 1.14, 0.335 * w, 0xe5443c));
    if (o.x) for (let i = 0; i < o.x.length; i++) f.push(o.x[i]);
    const lx = 0.15 * w;
    const leg = [C(0.14 * w, 0.12 * w, 0.26, 0, -0.1, 0, o.pants || DK), C(0.1, 0.085, 0.24, 0, -0.32, 0, o.leg || sk), B(0.18, 0.12, 0.32, 0, -0.5, 0.05, o.shoe || WH)];
    const aw = o.aw || 1;
    const armL = [C(0.1 * aw, 0.085 * aw, 0.55, 0, -0.27, 0, o.sleeve || sk), S(0.12 * aw, 0, -0.18, 0.02, o.sleeve || sk), S(0.105, 0, -0.6, 0, o.glove || sk)];
    const armR = [C(0.1 * aw, 0.085 * aw, 0.95, 0, -0.48, 0, o.sleeve || sk), S(0.12 * aw, 0, -0.25, 0.02, o.sleeve || sk, 1, 1.5, 1), S(0.115, 0, -0.98, 0, o.glove || sk)];
    if (o.wrap) { armL.push(C(0.12, 0.11, 0.16, 0, -0.42, 0, o.wrap)); armR.push(C(0.12, 0.11, 0.16, 0, -0.7, 0, o.wrap)); }
    return {
      body: { p: [0, 0, 0], g: { f: f, t: t } },
      legL: { p: [-lx, 0.56, 0], g: { f: leg } },
      legR: { p: [lx, 0.56, 0], g: { f: leg } },
      armL: { p: [-0.42 * w, 1.32, 0], g: { f: armL } },
      armR: { p: [0.42 * w, 1.32, 0], g: { f: armR } },
      weapon: { p: o.wp || [0.45 * w, o.hand || 0.95, 0.12], g: { f: o.weapon } }
    };
  }
  const M = {};
  M.wind = person({ hs: 'band', acc: 0xff5b8a, hair: 0x30333d, pants: 0x3f7d6b, neck: WH, weapon: [C(0.05, 0.05, 1.9, 0, 0, 0.8, 0xd6a86a, Math.PI / 2), C(0.07, 0.07, 0.18, 0, 0, 1.75, 0xe5443c, Math.PI / 2)] });
  M.star = person({ hs: 'cap', acc: 0x23262f, hair: 0x23262f, w: 1.12, aw: 1.3, sleeve: 0x23262f, pants: 0x23262f, leg: 0x23262f, tag: true, x: [C(0.03, 0.03, 0.12, 0.12, 1.56, 0.28, 0xffd23c, Math.PI / 2)], weapon: [C(0.035, 0.035, 2.2, 0, 0.2, 0, ST), B(0.5, 0.62, 0.06, 0, 1.3, 0, 0xc99a5c), B(0.4, 0.48, 0.07, 0, 1.28, 0.01, WH), B(0.26, 0.04, 0.08, 0, 1.4, 0.015, DK), B(0.26, 0.04, 0.08, 0, 1.28, 0.015, DK), B(0.2, 0.04, 0.08, -0.03, 1.16, 0.015, 0xe5443c)] });
  M.star.orbit = { p: [0, 1.5, -0.62], g: { w: [T(0.6, 0.03, 0, 0, 0, 0xffd23c), T(0.72, 0.02, 0, 0, 0, 0xffffff)] } };
  M.golem = person({ hs: 'bald', hair: 0x4a3020, w: 1.45, aw: 2, hy: 1.8, hr: 0.3, skin: 0xd99a6a, pants: 0x23262f, belt: 0x7a4a24, brow: 0.5, hand: 0.95, weapon: barZ(2.0, 0.5, 0xe5443c).concat([C(0.4, 0.4, 0.12, 0, 0, 2.2, 0x3b7ddd, Math.PI / 2)]) });
  M.golem.shards = { p: [0, 1.5, 0], g: { f: [C(0.15, 0.15, 0.06, 0.95, 0.1, 0, 0xffd23c, Math.PI / 2), C(0.15, 0.15, 0.06, -0.5, 0, 0.85, 0x3b7ddd, Math.PI / 2), C(0.15, 0.15, 0.06, -0.5, 0.15, -0.85, 0x3fae5a, Math.PI / 2)] } };
  M.gunner = person({ hs: 'cap', acc: 0xff7a9a, hair: 0x5a3422, pants: 0x3a4a74, weapon: bottle(0xffc2d2, 0xff5b8a) });
  M.magma = person({ hs: 'short', hair: 0x7a3a1c, w: 1.3, aw: 1.2, skin: 0xe6a878, pants: 0xff7a2a, belt: 0x5a3a20, leg: 0xe6a878, weapon: plate(0.42, 0.14, 0, 0, 0.2, 0xff7a2a, Math.PI / 2, 0) });
  M.magma.legL.g.f = M.magma.legL.g.f.concat([S(0.27, 0, -0.12, 0, 0xff7a2a, 1, 1.1, 1), S(0.17, 0, -0.32, -0.02, 0xe6a878)]);
  M.magma.legR.g.f = M.magma.legL.g.f;
  M.fox = person({ hs: 'pony', hair: 0xc4552c, acc: 0xff9ad0, pants: 0x7b3f8f, leg: 0x7b3f8f, brow: 0.15, weapon: [B(0.26, 0.48, 0.05, 0, 0.12, 0.12, 0x23262f), B(0.21, 0.4, 0.02, 0, 0.12, 0.15, 0x9fe4ff), S(0.04, 0.06, 0.28, 0.08, 0xffffff), C(0.02, 0.02, 0.5, 0, -0.3, 0.12, ST)] });
  M.warden = person({ hs: 'bald', hair: 0xe8ebf2, w: 1.1, skin: 0xeab98f, pants: 0x4c6b52, sleeve: 0x4c6b52, leg: 0x4c6b52, neck: WH, brow: -0.2, x: [B(0.34, 0.08, 0.08, 0, 1.68, 0.36, 0xe8ebf2), T(0.1, 0.02, -0.14, 1.82, 0.38, DK), T(0.1, 0.02, 0.14, 1.82, 0.38, DK)], weapon: [T(0.26, 0.05, 0, 0.12, 0.1, 0x3fcf8a), T(0.26, 0.05, 0, -0.2, 0.22, 0x3fcf8a, 0.5), C(0.05, 0.05, 0.24, 0, 0.38, 0.05, DK, 0, 0, Math.PI / 2)] });
  M.bastion = person({ hs: 'short', hair: 0x6a4a26, w: 1.2, aw: 1.35, pants: 0x2c4f86, sleeve: 0x2c4f86, leg: 0x2c4f86, belt: 0xffd23c, x: [B(0.05, 0.6, 0.06, -0.12, 1.1, 0.4, WH), B(0.05, 0.6, 0.06, 0.12, 1.1, 0.4, WH)], weapon: barZ(1.5, 0.4, 0x3b7ddd) });
  M.ember = person({ hs: 'twin', hair: 0x8a3a20, acc: 0xffd23c, hr: 0.38, hy: 1.74, w: 0.9, pants: 0xff7a3a, tag: true, brow: -0.15, weapon: bell(0xff7a3a, 0.8) });
  M.prism = person({ hs: 'bun', hair: 0xe8c878, acc: 0xffffff, w: 0.92, pants: 0x9a7bd0, leg: 0x9a7bd0, brow: 0.1, weapon: [T(0.34, 0.05, 0, 0.15, 0.08, 0xffe066), B(0.12, 0.08, 0.1, -0.34, 0.15, 0.08, DK), B(0.12, 0.08, 0.1, 0.34, 0.15, 0.08, DK)] });
  M.frost = person({ hs: 'pony', hair: 0x3a5f8f, acc: 0xffffff, w: 0.95, pants: 0x5ab0dc, leg: 0x5ab0dc, x: [B(0.32, 0.24, 0.12, -0.42, 1.38, 0.02, 0x7fd0ff, 0, 0, 0.3)], weapon: [B(0.36, 0.3, 0.14, 0, 0.12, 0.08, 0x7fd0ff), B(0.28, 0.2, 0.16, 0, 0.12, 0.08, 0xdff4ff), C(0.06, 0.06, 0.08, 0, 0.31, 0.08, WH)] });
  M.rocket = person({ hs: 'spike', hair: 0x3fc0ff, w: 0.95, pants: 0xff4a9a, brow: -0.45, x: [S(0.09, -0.15, 1.81, 0.34, 0xffffff), S(0.09, 0.15, 1.81, 0.34, 0xffffff), S(0.03, -0.15, 1.81, 0.43, 0xe5443c), S(0.03, 0.15, 1.81, 0.43, 0xe5443c)], weapon: [C(0.2, 0.2, 0.44, 0, 0.12, 0.1, 0xff4a9a), C(0.21, 0.21, 0.1, 0, 0.38, 0.1, DK), B(0.05, 0.26, 0.05, 0, 0.12, 0.3, 0xffe14d, 0, 0, 0.35)] });
  M.dawn = person({ hs: 'bun', hair: 0x4a3426, acc: 0xffd23c, w: 1.05, pants: 0xe8a030, leg: 0xe8a030, brow: -0.1, weapon: [C(0.16, 0.16, 1.3, 0, 0, 0.5, 0xffb84a, Math.PI / 2), C(0.09, 0.09, 1.32, 0, 0, 0.5, 0xc87a1e, Math.PI / 2)] });
  M.wrap = person({ hs: 'short', hair: 0x4b4f5c, wrap: WH, brow: -0.6, pants: 0x5f8f86, hand: 0.75, x: [S(0.05, -0.17, 1.66, 0.35, 0x6fd0ff, 1, 1.6, 1), S(0.05, 0.17, 1.66, 0.35, 0x6fd0ff, 1, 1.6, 1)], weapon: [C(0.14, 0.14, 0.2, 0, 0, 0.1, WH, 0, 0, Math.PI / 2), C(0.05, 0.05, 0.22, 0, 0, 0.1, 0xe5443c, 0, 0, Math.PI / 2)] });
  M.shade = person({ hs: 'band', acc: 0xe5443c, hair: 0x14161c, pants: 0x14161c, leg: 0x14161c, x: [B(0.5, 0.16, 0.08, 0, 1.86, 0.33, 0x14161c)], weapon: plate(0.28, 0.08, 0, 0, 0.1, 0xe5443c, 0, 0) });
  M.dagger = person({ hs: 'pony', hair: 0xd23a4a, acc: 0xffffff, w: 0.92, pants: 0xff6aa0, leg: 0xff6aa0, x: [T(0.12, 0.04, -0.42, 0.72, 0, WH, Math.PI / 2)], weapon: bell(0xff6aa0, 0.9) });
  M.healer = person({ hs: 'towel', acc: 0xcfe6ff, hair: 0x5a4a7a, pants: 0x8a78c8, brow: -0.15, weapon: bottle(0x9fdcff, 0x3b7ddd) });
  M.pixie = person({ hs: 'perm', hair: 0x6a3a8a, w: 1.05, belly: true, pants: 0x8fc23a, brow: -0.1, neck: 0xffe14d, weapon: [S(0.22, 0, 0.05, 0.1, 0xffe14d), S(0.14, 0.16, 0.12, 0.12, 0xff6aa0), S(0.14, -0.14, 0.14, 0.12, 0x9be04a), S(0.14, 0, 0.0, 0.26, 0xff6aa0), S(0.12, 0.05, 0.22, 0.05, 0xffffff)] });
  M.soldier = person({ hs: 'cap', acc: 0x23262f, hair: 0x23262f, w: 0.95, hy: 1.72, hr: 0.3, pants: 0x23262f, leg: 0x23262f, tag: true, weapon: [C(0.05, 0.05, 1.7, 0, 0.35, 0, ST), C(0.09, 0.09, 0.5, 0, 0.4, 0, 0xffd23c)] });
  M.soldier.armR.p = [0.4, 1.0, 0];
  M.soldier.weapon.p = [0.42, 0.62, 0.1];
  M.melee = person({ hs: 'band', acc: 0xffffff, hr: 0.38, hy: 1.6, w: 0.95, belly: true, pants: 0x5b6478, brow: 0.35, hand: 0.8, weapon: barZ(0.6, 0.24, 0x3a3f4c) });
  M.melee.body.g.f = M.melee.body.g.f.concat(M.melee.armL.g.f.map(function (a) { const b = a.slice(); b[2] = -0.42; b[3] += 1.3; return b; }), M.melee.armL.g.f.map(function (a) { const b = a.slice(); b[2] = 0.42; b[3] += 1.3; return b; }));
  M.caster = person({ hs: 'towel', acc: WH, hr: 0.38, hy: 1.6, w: 0.92, pants: 0x8a6fae, brow: -0.2, wp: [0.42, 0.75, 0.1], weapon: [C(0.13, 0.13, 1.2, 0, 0.2, 0, 0x4fc3a1), C(0.07, 0.07, 1.22, 0, 0.2, 0, 0x2b8a6f)] });
  M.caster.body.g.f = M.caster.body.g.f.concat(M.melee.body.g.f.slice(-6), M.caster.legL.g.f.map(function (a) { const b = a.slice(); b[2] = -0.15; b[3] += 0.56; return b; }), M.caster.legL.g.f.map(function (a) { const b = a.slice(); b[2] = 0.15; b[3] += 0.56; return b; }));
  M.cannon = { body: { p: [0, 0, 0], g: { f: [B(1.0, 0.16, 1.1, 0, 0.32, 0.2, DK), C(0.17, 0.17, 0.12, -0.5, 0.17, -0.1, 0x14161c, 0, 0, Math.PI / 2), C(0.17, 0.17, 0.12, 0.5, 0.17, -0.1, 0x14161c, 0, 0, Math.PI / 2), C(0.17, 0.17, 0.12, -0.5, 0.17, 0.55, 0x14161c, 0, 0, Math.PI / 2), C(0.17, 0.17, 0.12, 0.5, 0.17, 0.55, 0x14161c, 0, 0, Math.PI / 2), C(0.4, 0.4, 0.12, 0, 0.8, 0.2, 0xe5443c, Math.PI / 2), C(0.4, 0.4, 0.12, 0, 0.8, 0.38, 0x3b7ddd, Math.PI / 2), C(0.4, 0.4, 0.12, 0, 0.8, 0.56, 0xffd23c, Math.PI / 2), C(0.04, 0.04, 0.9, 0, 0.8, 0.4, ST, Math.PI / 2)] } } };
  M.sup = { body: { p: [0, 0, 0], g: { f: [B(1.7, 0.08, 0.08, 0, 1.45, 0.2, ST), C(0.36, 0.36, 0.14, -0.8, 1.45, 0.2, 0xe5443c, 0, 0, Math.PI / 2), C(0.36, 0.36, 0.14, 0.8, 1.45, 0.2, 0xe5443c, 0, 0, Math.PI / 2), C(0.28, 0.28, 0.12, -0.66, 1.45, 0.2, 0xffd23c, 0, 0, Math.PI / 2), C(0.28, 0.28, 0.12, 0.66, 1.45, 0.2, 0xffd23c, 0, 0, Math.PI / 2)] } } };
  const rf = [C(2.1, 2.3, 0.3, 0, 0.12, 0, 0x3a3f4c), C(1.95, 1.95, 0.08, 0, 0.3, 0, 0x23262f)];
  const rt = [];
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) { rt.push(B(0.22, 4.7, 0.22, sx * 1.05, 2.6, sz * 0.85, 0xffffff)); for (let k = 0; k < 5; k++) rf.push(B(0.08, 0.08, 0.24, sx * 1.05, 1.2 + k * 0.6, sz * 0.85, 0x14161c)); }
    rt.push(B(0.2, 0.2, 1.7, sx * 1.05, 4.9, 0, 0xffffff), B(0.16, 0.16, 1.7, sx * 1.05, 2.0, 0, 0xdddddd));
  }
  rt.push(B(2.3, 0.24, 0.24, 0, 4.95, -0.85, 0xffffff), B(2.3, 0.24, 0.24, 0, 4.95, 0.85, 0xffffff));
  rf.push(C(0.07, 0.07, 3.9, 0, 3.1, 1.02, ST, 0, 0, Math.PI / 2));
  for (let s = -1; s <= 1; s += 2) rf.push(C(0.68, 0.68, 0.2, s * 1.45, 3.1, 1.02, 0xe5443c, 0, 0, Math.PI / 2), C(0.6, 0.6, 0.18, s * 1.66, 3.1, 1.02, 0x3b7ddd, 0, 0, Math.PI / 2), C(0.46, 0.46, 0.16, s * 1.84, 3.1, 1.02, 0xffd23c, 0, 0, Math.PI / 2), C(0.2, 0.2, 0.24, s * 1.45, 3.1, 1.02, ST, 0, 0, Math.PI / 2));
  rf.push(B(0.85, 0.16, 1.9, 0, 1.05, 0, 0x23262f), B(0.3, 0.7, 0.3, 0, 0.65, -0.6, ST), B(0.3, 0.7, 0.3, 0, 0.65, 0.6, ST));
  M.tower = { body: { p: [0, 0, 0], g: { f: rf, t: rt } }, core: { p: [0, 5.75, 0], g: { t: [T(0.3, 0.11, 0, 0.35, 0, 0xffffff), S(0.5, 0, -0.18, 0, 0xffffff, 1, 0.92, 1)] } } };
  const nf = [C(3.4, 3.6, 0.4, 0, 0.2, 0, 0x3a3f4c), C(3.1, 3.1, 0.1, 0, 0.44, 0, 0x7a5532), B(1.3, 0.34, 3.7, 0, 1.45, 0.2, 0xc42f3c), B(1.12, 0.1, 3.5, 0, 1.66, 0.2, 0xe5535f), B(0.36, 1.1, 0.36, 0, 0.9, 1.6, 0x23262f), B(1.5, 0.22, 0.4, 0, 0.5, 1.6, 0x23262f), B(1.5, 0.22, 0.4, 0, 0.5, -1.0, 0x23262f), B(0.36, 1.1, 0.36, 0, 0.9, -1.0, 0x23262f)];
  const nt = [];
  for (let s = -1; s <= 1; s += 2) {
    nt.push(B(0.32, 3.4, 0.36, s * 1.15, 2.1, -1.25, 0xffffff), B(0.4, 0.3, 1.6, s * 1.15, 0.55, -1.1, 0xffffff), B(0.34, 0.3, 0.5, s * 1.15, 3.4, -0.98, 0xffffff));
    nf.push(C(1.05, 1.05, 0.3, s * 2.15, 3.75, -0.9, 0xe5443c, 0, 0, Math.PI / 2), C(0.95, 0.95, 0.26, s * 2.48, 3.75, -0.9, 0x3b7ddd, 0, 0, Math.PI / 2), C(0.78, 0.78, 0.24, s * 2.76, 3.75, -0.9, 0xffd23c, 0, 0, Math.PI / 2), C(0.56, 0.56, 0.22, s * 3.0, 3.75, -0.9, 0x3fae5a, 0, 0, Math.PI / 2), C(0.3, 0.3, 0.4, s * 2.15, 3.75, -0.9, ST, 0, 0, Math.PI / 2));
  }
  nf.push(C(0.1, 0.1, 6.6, 0, 3.75, -0.9, ST, 0, 0, Math.PI / 2));
  M.nexus = {
    body: { p: [0, 0, 0], g: { f: nf, t: nt } },
    core: { p: [0, 5.4, -0.4], g: { t: [C(0.75, 0.35, 0.95, 0, 0.35, 0, 0xffffff), C(0.14, 0.14, 0.5, 0, -0.3, 0, 0xffffff), C(0.5, 0.58, 0.26, 0, -0.6, 0, 0xffffff), T(0.36, 0.09, -0.75, 0.4, 0, 0xffffff), T(0.36, 0.09, 0.75, 0.4, 0, 0xffffff)] } },
    shards: { p: [0, 4.6, 0], g: { f: [C(0.32, 0.32, 0.1, 2.3, 0, 0, 0xffd23c, Math.PI / 2), C(0.32, 0.32, 0.1, -2.3, 0, 0, 0x3fae5a, Math.PI / 2), C(0.32, 0.32, 0.1, 0, 0, 2.3, 0xe5443c, 0, 0, Math.PI / 2), C(0.32, 0.32, 0.1, 0, 0, -2.3, 0x3b7ddd, 0, 0, Math.PI / 2)] } }
  };
  M.inhib = {
    body: { p: [0, 0, 0], g: { f: [C(2.2, 2.4, 0.3, 0, 0.14, 0, 0x3a3f4c), C(2.0, 2.0, 0.08, 0, 0.32, 0, 0x8ed0e8), B(1.2, 0.7, 0.1, 0, 1.55, 0.62, 0x23262f), C(0.07, 0.07, 0.2, -0.28, 1.6, 0.74, 0x3b7ddd), C(0.07, 0.07, 0.2, 0.28, 1.6, 0.74, 0xe5443c), B(1.0, 0.1, 0.36, 0, 1.2, 0.78, ST), C(0.13, 0.1, 0.26, -0.28, 1.36, 0.8, WH)], t: [B(1.5, 2.0, 1.2, 0, 1.3, 0, 0xffffff), B(1.62, 0.14, 1.32, 0, 2.32, 0, 0xdddddd)] } },
    core: { p: [0, 2.75, 0], g: { t: [C(0.55, 0.55, 0.9, 0, 0.35, 0, 0xffffff), C(0.2, 0.55, 0.24, 0, -0.22, 0, 0xffffff), T(0.55, 0.05, 0, 0.2, 0, 0xdddddd, Math.PI / 2), T(0.55, 0.05, 0, 0.5, 0, 0xdddddd, Math.PI / 2)] } }
  };
  M.ruin = { body: { p: [0, 0, 0], g: { f: [C(1.6, 1.8, 0.2, 0, 0.05, 0, 0x3a3f4c), C(0.68, 0.68, 0.2, 0.9, 0.3, 0.6, 0xe5443c, 0.2), C(0.6, 0.6, 0.18, -0.9, 0.26, 0.4, 0x3b7ddd, -0.1, 0, 0.15), C(0.46, 0.46, 0.16, 0.2, 0.24, -1.0, 0xffd23c), C(0.07, 0.07, 3.2, 0, 0.55, 0.1, ST, 0.2, 0.6, Math.PI / 2 - 0.2)], t: [B(0.22, 2.2, 0.22, -0.6, 0.6, -0.4, 0xffffff, 0.6, 0, 1.1), B(0.22, 1.7, 0.22, 0.8, 0.7, -0.5, 0xffffff, -0.5, 0, -0.9)] } } };
  const bear = person({ hs: 'short', hair: 0x23262f, w: 1.5, aw: 2, hy: 1.84, hr: 0.3, skin: 0xd99a6a, pants: 0x23262f, brow: 0.5, tag: true, weapon: [] });
  const bf = bear.body.g.f;
  [[bear.legL, -0.22, 0.56], [bear.legL, 0.22, 0.56]].forEach(function (q) { q[0].g.f.forEach(function (a) { const b = a.slice(); b[2] += q[1]; b[3] += q[2]; bf.push(b); }); });
  bf.push(C(0.17, 0.15, 0.6, -0.72, 1.55, 0.1, 0xd99a6a, 0, 0, 0.7), C(0.17, 0.15, 0.6, 0.72, 1.55, 0.1, 0xd99a6a, 0, 0, -0.7), C(0.15, 0.13, 0.5, -0.88, 1.95, 0.1, 0xd99a6a, 0, 0, -0.25), C(0.15, 0.13, 0.5, 0.88, 1.95, 0.1, 0xd99a6a, 0, 0, 0.25), S(0.16, -0.82, 2.24, 0.1, 0xd99a6a), S(0.16, 0.82, 2.24, 0.1, 0xd99a6a));
  M.bear = { body: { p: [0, 0, 0], g: { f: bf, t: bear.body.g.t } } };
  const tuft = [];
  for (let i = 0; i < 4; i++) tuft.push(['c', [0, 0.09, 1.2, 5], Math.cos(i * 1.6) * 0.14, 0.58, Math.sin(i * 1.6) * 0.14, i % 2 ? 0x8fd86a : 0x5cb84e, Math.sin(i * 1.6) * 0.35, 0, -Math.cos(i * 1.6) * 0.35]);
  M.props = {
    rock: { p: [0, 0, 0], g: { f: [S(1, 0, 0, 0, 0xffffff), T(0.9, 0.03, 0, 0.42, 0, 0xcccccc, Math.PI / 2), T(0.99, 0.03, 0, 0, 0, 0xcccccc, Math.PI / 2), T(0.9, 0.03, 0, -0.42, 0, 0xcccccc, Math.PI / 2)] } },
    mill: { p: [0, 0, 0], g: { f: [B(2.2, 0.4, 4.6, 0, 0.3, 0, 0x2f3542), B(1.6, 0.1, 4.2, 0, 0.52, 0, 0x11131a), B(0.16, 2.6, 0.16, -0.95, 1.7, -1.8, ST, 0.12), B(0.16, 2.6, 0.16, 0.95, 1.7, -1.8, ST, 0.12), B(2.1, 0.9, 0.24, 0, 3.0, -1.7, 0x23262f, -0.35), B(1.5, 0.55, 0.26, 0, 3.02, -1.66, 0x5fe0ff, -0.35), B(0.12, 0.12, 1.6, -0.95, 2.2, -1.0, 0xe5443c), B(0.12, 0.12, 1.6, 0.95, 2.2, -1.0, 0xe5443c)] } },
    rackd: { p: [0, 0, 0], g: { f: [B(5.2, 0.14, 0.9, 0, 0.9, 0.3, 0x3a3f4c, 0.3), B(5.2, 0.14, 0.9, 0, 1.9, -0.3, 0x3a3f4c, 0.3), B(0.18, 2.5, 1.5, -2.6, 1.2, 0, 0xffd23c), B(0.18, 2.5, 1.5, 2.6, 1.2, 0, 0xffd23c)] } },
    post: { p: [0, 0, 0], g: { f: [C(0.32, 0.36, 0.14, 0, -0.68, 0, 0x23262f), C(0.09, 0.09, 1.5, 0, 0, 0, ST), S(0.17, 0, 0.8, 0, 0xffd23c)] } },
    tuft: { p: [0, 0, 0], g: { f: tuft } },
    clump: { p: [0, 0, 0], g: { f: [S(0.48, 0, 0, 0, 0x4f9e48)] } },
    leaf: { p: [0, 0, 0], g: { f: [S(0.3, 0, 0.6, 0.12, 0x7acb5c, 0.7, 2, 0.12)] } }
  };
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const x = -2.05 + i * 0.82;
    const y = 1.12 + r;
    const z = 0.3 - r * 0.6;
    const c = [0xff6aa0, 0x3b7ddd, 0x3fae5a, 0xff9f2e, 0xe5443c, 0x8a6fae][i];
    M.props.rackd.g.f.push(C(0.06, 0.06, 0.5, x, y, z, ST, Math.PI / 2), C(0.2, 0.2, 0.22, x, y, z - 0.25, c, Math.PI / 2), C(0.2, 0.2, 0.22, x, y, z + 0.25, c, Math.PI / 2));
  }
  return M;
})();
