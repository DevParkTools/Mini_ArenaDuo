'use strict';
(function () {
  const L = {
    '#12463e': 'P_YA:🙆 K_YQ:🥢 K_YW:🌬️ K_YE:💨 K_YR:🤸', '#242a5c': 'P_AZ:🏗️ K_AQ:📣 K_AW:🧢 K_AE:🛴 K_AR:🚧', '#5a2f2f': 'P_AX:💪 K_GQ:🏋️ K_GW:🪢 K_GE:🦵 K_GR:🔥',
    '#7a3350': 'P_JN:🥤 K_JQ:🫧 K_JW:🎯 K_JE:💦 K_JR:🍓', '#7a3f14': 'P_MG:🦵 K_MQ:⚙️ K_MW:🔥 K_ME:💥 K_MR:🍑', '#6a2a6e': 'P_FX:👍 K_FQ:📸 K_FW:💖 K_FE:🤳 K_FR:💃',
    '#1f5a3e': 'P_WD:📒 K_WQ:🪢 K_WW:👋 K_WE:🌀 K_WR:💬', '#234a80': 'P_GA:🛋️ K_GAQ:☝️ K_GAW:🥋 K_GAE:🌪️ K_GAR:🏋️', '#8a3d14': 'P_AN:🔰 K_ANQ:🔥 K_ANW:💦 K_ANE:🧥 K_ANR:🧑‍🏫',
    '#5a4690': 'P_LX:🧘 K_LXQ:⭕ K_LXW:🔵 K_LXE:🟪 K_LXR:😮‍💨', '#1f5a80': 'P_AS:🧊 K_ASQ:⏩ K_ASW:❄️ K_ASE:👀 K_ASR:🧊', '#8a1f58': 'P_JX:⚡ K_JXQ:🥫 K_JXW:⚡ K_JXE:🪤 K_JXR:🚀',
    '#8a5a14': 'P_LE:☀️ K_LEQ:🌳 K_LEW:🧘 K_LEE:📜 K_LER:🌞', '#3f5a55': 'P_AM:🩹 K_AMQ:🩹 K_AMW:😭 K_AME:😫 K_AMR:🤕', '#3a1418': 'P_ZD:👯 K_ZDQ:💿 K_ZDW:👥 K_ZDE:🤼 K_ZDR:🔴',
    '#8a2a50': 'P_KT:🩷 K_KTQ:🏓 K_KTW:👇 K_KTE:🦘 K_KTR:🪩', '#3a4a90': 'P_SR:💧 K_SRQ:🪣 K_SRW:🥛 K_SRE:🤫 K_SRR:🚰', '#4f6a1a': 'P_LU:🎉 K_LUQ:✨ K_LUW:🐹 K_LUE:☝️ K_LUR:💪'
  };
  for (const bg in L) {
    const a = L[bg].split(' ');
    for (let i = 0; i < a.length; i++) {
      const c = a[i].indexOf(':');
      ICONS[a[i].slice(0, c)] = '<rect width="48" height="48" fill="' + bg + '"/><circle cx="24" cy="24" r="20" fill="rgba(255,255,255,0.14)"/><text x="24" y="33.5" font-size="27" text-anchor="middle">' + a[i].slice(c + 1) + '</text>';
    }
  }
})();
