(()=>{
const el=document.getElementById('dpTitle');
const close=()=>{el.remove();removeEventListener('keydown',key,true);};
const key=e=>{if(Duel.menu||Duel.on||DUEL_CHILD)return;e.stopImmediatePropagation();e.preventDefault();if(e.key==='Enter'||e.key===' ')close();};
addEventListener('keydown',key,true);
['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'].forEach(v=>el.addEventListener(v,e=>e.stopPropagation(),{passive:true}));
el.addEventListener('click',e=>{e.stopPropagation();if(e.target.id==='ttSet'){DPSettings.open();return;}if(e.target.closest('button'))close();});
})();
