DPSettings.setup({
  theme: { bg: '#2b2f3a', text: '#ffffff', accent: '#ffd23c', accentText: '#1a1d26', line: '#12141a', off: '#5b6172' },
  rows: [
    GFX.row,
    { tab: 'sound', type: 'range', label: '배경음', get: () => musVol, set: v => { musVol = v; if (musG) musG.gain.value = 0.16 * v; }, done: saveSet },
    { tab: 'sound', type: 'range', label: '효과음', get: () => sfxVol, set: v => { sfxVol = v; if (sfxG) sfxG.gain.value = 0.7 * v; }, done: saveSet },
    { tab: 'sound', type: 'toggle', label: '소리 끄기', get: () => muted, set: v => { if (v !== muted) toggleMute(); } },
    { tab: 'game', type: 'button', label: '회원 다시 선택', hint: '지금 하던 운동을 끝내고 처음 화면으로 갑니다', text: '재시작', danger: true, when: () => started && !DUEL_CHILD, run: () => window.location.reload() }
  ],
  onOpen() { settingsOpen = true; },
  onClose() { settingsOpen = false; }
});
