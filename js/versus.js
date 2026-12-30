let arFrame = null;
let arWin = null;
let arPicks = null;
let arBegun = false;
let arWait = [];
function arClose() {
  if (arFrame !== null) arFrame.remove();
  arFrame = null;
  arWin = null;
  arBegun = false;
  arWait.length = 0;
}
function arPick(p) {
  return Array.isArray(p) && SV_KINDS.indexOf(p[0]) >= 0 && SP_KEYS.indexOf(p[1]) >= 0 && SP_KEYS.indexOf(p[2]) >= 0;
}
function arBegin() {
  const m = Duel.m;
  if (m === null || arBegun || arWin === null || !arPicks[0] || !arPicks[1]) return;
  arBegun = true;
  const me = m.me;
  arWin.ARENA.begin({
    me: me, solo: m.mode === 'ai', seed: m.seed, level: m.level, picks: arPicks,
    link: {
      send: function (d) { Duel.send(d); },
      bar: function (a, b, t) { Duel.set('나 ' + a, (Duel.ai ? 'AI ' : '상대 ') + b, t); },
      end: function (w) { Duel.decide(w < 0 ? null : w === me); }
    }
  });
  for (let i = 0; i < arWait.length; i++) arWin.ARENA.recv(arWait[i]);
  arWait.length = 0;
  if (Duel.live) arWin.ARENA.go();
}
if (!DUEL_CHILD) Duel.setup({
  game: 'Mini_ArenaDuo', title: '벤치 쟁탈 2 대 2', desc: '나와 AI 한 명이 한 팀입니다. 상대 기지를 먼저 부수거나 8분 동안 더 많이 쫓아내면 이깁니다. 회원 선택 화면에서 마지막에 고른 회원으로 나갑니다.', top: 6, topTall: 6,
  theme: { accent: '#ffd23c', accentInk: '#1a1d26', bg: '#1b1f2b', ink: '#ffffff', line: '#ffd23c' },
  launcher: { text: '대전하기', css: 'left:var(--vsL);right:var(--vsR);bottom:var(--vsB);top:auto;width:var(--vsW);transform:var(--vsT);margin:0;min-height:0;text-align:center;white-space:nowrap;font:900 var(--vsF)/1.2 "Black Han Sans","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#fff;background:#e5443c;border:.18em solid #1a1d26;border-radius:.6em;padding:.45em 0;box-shadow:0 .22em 0 #1a1d26', when: function () { return !DPSettings.isOpen&&!started && !loading; } },
  prepare: function (m) {
    arClose();
    duelIdle = true;
    document.body.classList.add('arena-host');
    arPicks = [null, null];
    arPicks[m.me] = [selKind, selSp[0], selSp[1]];
    if (m.mode === 'ai') {
      const rest = SV_KINDS.filter(function (k) { return k !== selKind; });
      arPicks[1 - m.me] = [rest[m.seed % rest.length], 'heal', 'flash'];
    } else Duel.send({ pk: arPicks[m.me] });
    Duel.set('나 0', m.mode === 'ai' ? 'AI 0' : '상대 0', '8:00');
    const f = document.createElement('iframe');
    f.className = 'arena-frame';
    f.allow = 'autoplay; fullscreen';
    f.title = '벤치 쟁탈 2 대 2';
    f.addEventListener('load', function () {
      if (arFrame !== f || !f.contentWindow.ARENA) return;
      arWin = f.contentWindow;
      arBegin();
      arWin.focus();
    });
    f.src = window.location.pathname + '?duel=1';
    arFrame = f;
    document.body.appendChild(f);
  },
  start: function (m) {
    if (m.mode !== 'ai') Duel.send({ pk: arPicks[m.me] });
    if (arBegun) arWin.ARENA.go();
    if (arWin !== null) arWin.focus();
  },
  data: function (d, m) {
    if (Array.isArray(d)) { if (arBegun) arWin.ARENA.recv(d); else arWait.push(d); return; }
    if (d.pk && !arPicks[1 - m.me] && arPick(d.pk)) { arPicks[1 - m.me] = d.pk.slice(0, 3); arBegin(); }
  },
  end: function () { window.focus(); },
  exit: function () {
    arClose();
    duelIdle = false;
    document.body.classList.remove('arena-host');
  }
});
if (!DUEL_CHILD) DPRotate.button({ css: 'left:var(--rtL,12px);bottom:var(--rtB,12px)', when: function () { return !DPSettings.isOpen&&!Duel.on && !Duel.menu && document.getElementById('dpTitle') !== null; } });
