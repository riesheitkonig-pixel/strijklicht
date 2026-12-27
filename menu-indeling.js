// Indeling van het hoofdmenu: kiezers met label en waarde, en alle instellingen in een eigen scherm.
export function maakMenu(){const $=q=>document.querySelector(q),inst=$('#inst'),menu=$('#menu');
  // knoppen krijgen hun tekst overal in het spel als "Weer: droog" of "Radio aan"; hier wordt dat label en waarde
  const splits=b=>{if(b.firstElementChild)return;const t=b.textContent.trim(),m=/^([^:]+):\s*(.+)$/s.exec(t)||/^(.+?)\s+(aan|uit)$/s.exec(t);if(!m)return;const a=document.createElement('span'),w=document.createElement('b');a.textContent=m[1]+(t.includes(':')?': ':' ');w.textContent=m[2];b.replaceChildren(a,w)};
  const kijk=b=>{b.classList.add('opt');splits(b);new MutationObserver(()=>splits(b)).observe(b,{childList:true})};
  for(const b of document.querySelectorAll('#kiezers button,#inst .vak>button'))kijk(b);
  for(const id of['#kiezers','#i-rit','#i-speler'])new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.tagName==='BUTTON'&&!n.classList.contains('opt'))kijk(n)}).observe($(id),{childList:true});
  const open=()=>{inst.classList.remove('hide');menu.inert=true;inst.scrollTop=0;$('#inst-dicht').focus({preventScroll:true})},dicht=()=>{if(inst.classList.contains('hide'))return;inst.classList.add('hide');menu.inert=false;$('#instel').focus({preventScroll:true})};
  $('#instel').onclick=open;$('#inst-dicht').onclick=dicht;addEventListener('keydown',e=>{if(e.code==='Escape'&&!inst.classList.contains('hide')&&!$('#naamv:not(.hide)')){e.preventDefault();e.stopImmediatePropagation();dicht()}},true);
  return{open,dicht}}
