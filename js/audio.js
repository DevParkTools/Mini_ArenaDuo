'use strict';
let save = loadSave();
function writeSave() {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
}
function msLevel(xp) {
  let l = 1;
  for (let i = 1; i < MS_XP.length; i++) if (xp >= MS_XP[i]) l = i + 1;
  return l;
}
let sfxVol = save.set.sfx;
let musVol = save.set.mus;
let sfxG = null;
let musG = null;
let dst = null;
let noiseBuf = null;
let muted = false;
let musNext = 0;
let musStep = 0;
let sv = 1;
const sfxLast = new Float32Array(48);
const MUS_BASS = [110, 87.31, 130.81, 98];
const MUS_ARP = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 349.23], [261.63, 329.63, 392, 523.25], [196, 246.94, 293.66, 392]];
const MUS_PAT = [0, 1, 2, 3, 2, 1, 2, 1];
const MUS_BASS2 = [73.42, 58.27, 98, 55];
const MUS_ARP2 = [[293.66, 349.23, 440, 523.25], [233.08, 293.66, 349.23, 466.16], [196, 233.08, 293.66, 392], [220, 277.18, 329.63, 392]];
const MUS_PAT2 = [0, 2, 1, 3, 0, 2, 3, 1];
const MUS_STEP = [0.36, 0.3, 0.23, 0.19];
const sndEl = $('snd');
function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  ac = new C();
  masterG = ac.createGain();
  masterG.gain.value = muted ? 0 : 0.8;
  masterG.connect(ac.destination);
  sfxG = ac.createGain();
  sfxG.gain.value = 0.7 * sfxVol;
  sfxG.connect(masterG);
  musG = ac.createGain();
  musG.gain.value = 0.16 * musVol;
  musG.connect(masterG);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  musNext = ac.currentTime + 0.2;
  initQHum();
}
let qHumG = null;
let qHumOn = false;
function initQHum() {
  qHumG = ac.createGain();
  qHumG.gain.value = 0;
  qHumG.connect(sfxG);
  const trem = ac.createGain();
  trem.gain.value = 0.6;
  trem.connect(qHumG);
  const o1 = ac.createOscillator();
  o1.type = 'sine';
  o1.frequency.value = 520;
  const o2 = ac.createOscillator();
  o2.type = 'triangle';
  o2.frequency.value = 784;
  const lfo = ac.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 8;
  const lg = ac.createGain();
  lg.gain.value = 0.4;
  o1.connect(trem);
  o2.connect(trem);
  lfo.connect(lg);
  lg.connect(trem.gain);
  o1.start();
  o2.start();
  lfo.start();
}
function qHumTick() {
  if (ac && !muted) {
    const na = ac.currentTime;
    for (let i = 0; i < champs.length; i++) {
      const c = champs[i];
      if (c === player || c.kind !== 'yasuo' || !c.alive || c.qStacks < 2 || na < c.humAt) continue;
      c.humAt = na + 0.5;
      sfx(39, c.x, c.z);
    }
  }
  if (!qHumG) return;
  const on = !muted && player !== null && player.alive && player.kind === 'yasuo' && player.qStacks >= 2;
  if (on === qHumOn) return;
  qHumOn = on;
  qHumG.gain.setTargetAtTime(on ? 0.12 : 0, ac.currentTime, 0.05);
}
function toggleMute() {
  muted = !muted;
  sndEl.textContent = muted ? '🔇' : '🔊';
  if (masterG) masterG.gain.value = muted ? 0 : 0.8;
  if (!muted) initAudio();
}
function tone(f0, f1, dur, type, vol, delay) {
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * sv), t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dst);
  o.start(t);
  o.stop(t + dur + 0.03);
}
function noise(dur, vol, ftype, f0, f1, delay) {
  const t = ac.currentTime + delay;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noiseBuf;
  f.type = ftype;
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * sv), t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(dst);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.03);
}
function sfx(id, x, z) {
  if (!ac || muted || ac.state !== 'running') return;
  const now = ac.currentTime;
  if (now - sfxLast[id] < 0.05) return;
  sv = 1;
  if (x !== undefined && player) {
    const dx = x - player.x;
    const dz = z - player.z;
    const d2 = dx * dx + dz * dz;
    if (d2 > 1156) return;
    sv = 1 - Math.sqrt(d2) / 34;
  }
  sfxLast[id] = now;
  dst = sfxG;
  switch (id) {
    case 0: tone(520, 880, 0.12, 'sine', 0.22, 0); tone(1040, 700, 0.1, 'triangle', 0.12, 0); break;
    case 1: noise(0.14, 0.35, 'bandpass', 3000, 900, 0); tone(300, 150, 0.08, 'sawtooth', 0.1, 0); break;
    case 2: noise(0.07, 0.34, 'highpass', 5000, 9500, 0); tone(2400, 3600, 0.06, 'sawtooth', 0.1, 0); tone(1900, 950, 0.09, 'square', 0.07, 0.02); break;
    case 3: tone(110, 55, 0.35, 'sawtooth', 0.32, 0); noise(0.25, 0.3, 'lowpass', 1200, 200, 0); break;
    case 4: noise(0.15, 0.3, 'lowpass', 2000, 300, 0); tone(90, 50, 0.15, 'sine', 0.3, 0); break;
    case 5: tone(240, 120, 0.08, 'square', 0.12, 0); noise(0.06, 0.2, 'bandpass', 1800, 800, 0); break;
    case 6: tone(200, 140, 0.05, 'triangle', 0.07, 0); break;
    case 7: tone(300, 900, 0.3, 'sine', 0.2, 0); noise(0.25, 0.15, 'bandpass', 800, 2500, 0); break;
    case 8: tone(660, 990, 0.25, 'triangle', 0.2, 0); tone(990, 1320, 0.2, 'sine', 0.12, 0.06); break;
    case 10: noise(0.28, 0.3, 'bandpass', 900, 3200, 0); tone(300, 700, 0.2, 'triangle', 0.12, 0); tone(1400, 2200, 0.07, 'sawtooth', 0.07, 0.1); break;
    case 11: noise(0.3, 0.28, 'lowpass', 500, 1800, 0); tone(180, 330, 0.25, 'triangle', 0.16, 0); tone(660, 990, 0.12, 'square', 0.08, 0.15); break;
    case 12: noise(0.22, 0.36, 'bandpass', 2000, 600, 0); tone(500, 1500, 0.2, 'sine', 0.16, 0); tone(1500, 700, 0.15, 'triangle', 0.09, 0.12); break;
    case 13: tone(80, 50, 0.8, 'sawtooth', 0.28, 0); noise(0.7, 0.4, 'lowpass', 400, 1600, 0); tone(220, 440, 0.4, 'square', 0.1, 0.2); break;
    case 14: noise(0.1, 0.36, 'highpass', 3500, 7500, 0); tone(900, 400, 0.08, 'sawtooth', 0.1, 0); break;
    case 15: noise(0.45, 0.3, 'bandpass', 700, 2600, 0); tone(330, 500, 0.4, 'sine', 0.14, 0); tone(660, 880, 0.3, 'triangle', 0.07, 0.1); break;
    case 16: noise(0.16, 0.4, 'bandpass', 3200, 1200, 0); tone(700, 1600, 0.1, 'sine', 0.12, 0); break;
    case 17: noise(0.5, 0.4, 'bandpass', 2500, 500, 0); tone(1200, 200, 0.45, 'sawtooth', 0.12, 0); tone(110, 60, 0.4, 'sine', 0.3, 0.1); break;
    case 18: noise(0.6, 0.35, 'bandpass', 400, 2400, 0); tone(180, 360, 0.5, 'sawtooth', 0.14, 0); tone(360, 720, 0.4, 'sine', 0.1, 0.15); break;
    case 20: tone(392, 392, 0.15, 'square', 0.14, 0); tone(523, 523, 0.15, 'square', 0.14, 0.12); tone(659, 659, 0.25, 'square', 0.14, 0.24); break;
    case 21: tone(300, 80, 0.7, 'sawtooth', 0.25, 0); break;
    case 22: noise(0.9, 0.5, 'lowpass', 2000, 100, 0); tone(80, 30, 0.9, 'sine', 0.5, 0); break;
    case 23: tone(300, 100, 0.1, 'triangle', 0.08, 0); noise(0.08, 0.1, 'bandpass', 1500, 500, 0); break;
    case 24: tone(523, 523, 0.18, 'sine', 0.18, 0); tone(659, 659, 0.18, 'sine', 0.18, 0.08); tone(784, 784, 0.18, 'sine', 0.18, 0.16); tone(1047, 1047, 0.3, 'sine', 0.18, 0.24); break;
    case 25: tone(520, 780, 0.4, 'sine', 0.2, 0); tone(780, 1040, 0.3, 'sine', 0.12, 0.08); break;
    case 26: tone(900, 1800, 0.12, 'sine', 0.2, 0); noise(0.1, 0.2, 'highpass', 4000, 8000, 0); break;
    case 27: tone(880, 880, 0.1, 'square', 0.14, 0); tone(660, 660, 0.14, 'square', 0.14, 0.12); break;
    case 28: tone(180, 120, 0.12, 'square', 0.12, 0); break;
    case 29: tone(523, 523, 0.2, 'sine', 0.2, 0); tone(659, 659, 0.2, 'sine', 0.2, 0.15); tone(784, 784, 0.2, 'sine', 0.2, 0.3); tone(1047, 1047, 0.5, 'sine', 0.2, 0.45); break;
    case 30: tone(392, 196, 0.8, 'sawtooth', 0.25, 0); break;
    case 31: tone(440, 660, 0.1, 'triangle', 0.15, 0); break;
    case 32: tone(600, 400, 0.06, 'sine', 0.06, 0); break;
    case 33: tone(110, 220, 0.35, 'sawtooth', 0.28, 0); tone(220, 440, 0.3, 'square', 0.12, 0.08); tone(660, 1320, 0.25, 'triangle', 0.14, 0.15); noise(0.25, 0.25, 'bandpass', 900, 3000, 0.05); break;
    case 34: noise(0.3, 0.35, 'lowpass', 1800, 300, 0); tone(150, 70, 0.3, 'sawtooth', 0.2, 0); break;
    case 35: noise(0.12, 0.3, 'highpass', 3000, 6000, 0); tone(1100, 500, 0.08, 'square', 0.1, 0); tone(1100, 500, 0.08, 'square', 0.1, 0.1); noise(0.15, 0.25, 'bandpass', 2200, 900, 0.12); break;
    case 36: noise(0.25, 0.4, 'bandpass', 500, 2500, 0); tone(90, 200, 0.25, 'sawtooth', 0.22, 0); break;
    case 37: tone(90, 45, 0.8, 'sawtooth', 0.32, 0); tone(180, 90, 0.7, 'square', 0.14, 0.05); noise(0.7, 0.4, 'lowpass', 700, 2200, 0); tone(60, 40, 0.9, 'sine', 0.35, 0); break;
    case 39: tone(500, 900, 0.18, 'sine', 0.14, 0); tone(1000, 1400, 0.12, 'triangle', 0.06, 0.05); break;
    case 40: tone(200, 100, 0.15, 'square', 0.16, 0); noise(0.12, 0.3, 'bandpass', 1500, 500, 0); break;
    case 41: tone(1200, 600, 0.1, 'triangle', 0.14, 0); noise(0.1, 0.25, 'highpass', 3000, 6000, 0); break;
    case 42: noise(0.2, 0.45, 'lowpass', 2000, 200, 0); tone(100, 45, 0.25, 'sine', 0.4, 0); noise(0.1, 0.3, 'highpass', 3500, 7000, 0); break;
    default: break;
  }
}
function musicTick() {
  if (!ac || muted || ac.state !== 'running') return;
  const now = ac.currentTime;
  if (musNext < now) musNext = now + 0.05;
  dst = musG;
  sv = 1;
  while (musNext < now + 0.35) {
    const dl = musNext - now;
    const bar = (musStep >> 3) & 3;
    const n = musStep & 7;
    const st = MUS_STEP[selDiff];
    if (selDiff === 0) {
      const arp = MUS_ARP[bar];
      if (n === 0) {
        tone(MUS_BASS[bar], MUS_BASS[bar], 2.8, 'sine', 0.5, dl);
        tone(arp[0], arp[0], 2.8, 'triangle', 0.1, dl);
        tone(arp[2], arp[2], 2.8, 'triangle', 0.08, dl);
      }
      if ((n & 3) === 0) tone(120, 45, 0.18, 'sine', 0.45, dl);
      if (n & 1) noise(0.04, 0.08, 'highpass', 6000, 6000, dl);
      tone(arp[MUS_PAT[n]] * 2, arp[MUS_PAT[n]] * 2, 0.5, 'triangle', 0.2, dl);
    } else {
      const arp = MUS_ARP2[bar];
      const b = MUS_BASS2[bar];
      const hard = selDiff >= 2;
      const ext = selDiff === 3;
      if (n === 0) {
        tone(b, b, 2.4, hard ? 'sawtooth' : 'sine', hard ? 0.22 : 0.45, dl);
        tone(arp[0], arp[0], 2.4, 'triangle', 0.1, dl);
        tone(arp[1], arp[1], 2.4, 'triangle', 0.08, dl);
        if (hard) tone(arp[3] * 0.5, arp[3] * 0.5, 2.4, 'sawtooth', 0.05, dl);
      }
      tone(b * 2, b * 2, st * 0.9, hard ? 'sawtooth' : 'triangle', hard ? 0.09 : 0.12, dl);
      if ((n & 3) === 0) tone(130, 40, 0.2, 'sine', 0.55, dl);
      if ((n & 3) === 2) noise(0.12, hard ? 0.22 : 0.16, 'bandpass', 1800, 1800, dl);
      if (hard || (n & 1)) noise(0.03, 0.07, 'highpass', 7000, 7000, dl);
      const nt = arp[MUS_PAT2[n]] * (hard && (bar & 1) ? 4 : 2);
      tone(nt, nt, st * 1.6, hard ? 'square' : 'triangle', hard ? 0.07 : 0.16, dl);
      if (hard && n === 7 && bar === 3) tone(880, 440, 0.7, 'sawtooth', 0.06, dl);
      if (ext) {
        if (n & 1) tone(150, 45, 0.12, 'sine', 0.3, dl);
        tone(b * 4, b * 4, st * 0.8, 'sawtooth', 0.05, dl);
      }
    }
    musNext += st;
    musStep++;
  }
}
const spawnQ = [];
function clampX(x) { return x < -HALF_X ? -HALF_X : (x > HALF_X ? HALF_X : x); }
