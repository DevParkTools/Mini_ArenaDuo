(()=>{
const el=document.getElementById('dpTitle');
const close=()=>{el.remove();removeEventListener('keydown',key,true);};
const key=e=>{if(document.getElementById('dpHook'))return;e.stopImmediatePropagation();e.preventDefault();if(e.key==='Enter'||e.key===' ')close();};
addEventListener('keydown',key,true);
['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'].forEach(v=>el.addEventListener(v,e=>e.stopPropagation(),{passive:true}));
el.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('button'))close();});
})();
