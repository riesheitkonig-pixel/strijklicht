// Menu's bedienen met de controller: kruisje of linkerstick kiest een knop, A drukt, B sluit de pauze of de kaart. Links en rechts verschuiven een volumebalk.
// kiesPad: de controller die het laatst iets deed (een oude of dubbele aanmelding van de browser telt zo niet mee).
let vorig=null;export const kiesPad=()=>{const L=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false&&p.buttons.length);if(L.length<2)return vorig=L[0]||null;
  const bezig=p=>p.buttons.some(b=>b.pressed||b.value>.2)||p.axes.slice(0,2).some(a=>Math.abs(a)>.35),b=L.filter(bezig);if(b.length&&!b.some(p=>p.index===vorig?.index))return vorig=b[0];return vorig=L.find(p=>p.index===vorig?.index)||L[0]};
export const trek=b=>{const v=b?.value||(b?.pressed?1:0);return v<.07?0:Math.min(1,(v-.07)/.88)};// dode zone van de trekkers: een trekker die niet helemaal terugveert hield de achteruit tegen
export function maakPadMenu(){const was={};let wacht=0,stijl=false;
  const open=()=>['#naamv','#podium','#knock','#gooi','#rang','#routes','#autos','#inst','#kaart','#pause','#card','#menu'].map(s=>document.querySelector(s)).find(e=>e&&!e.classList.contains('hide'));
  const naar=(o,dx,dy)=>{const L=[...o.querySelectorAll('button,input,a.b')].filter(e=>e.offsetParent!==null&&!e.disabled);if(!L.length)return;const nu=document.activeElement;if(!L.includes(nu))return(L.find(e=>e.classList.contains('go'))||L[0]).focus();if(!dx&&!dy)return;
    if(nu.type==='range'&&dx){nu.value=+nu.value+dx*(+nu.step||5);nu.dispatchEvent(new Event('input',{bubbles:true}));nu.dispatchEvent(new Event('change',{bubbles:true}));return}
    const m=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=m(nu);let b=null,bs=1e9;for(const e of L){if(e===nu)continue;const[a,c]=m(e),u=(a-x)*dx+(c-y)*dy,z=Math.abs((a-x)*dy)+Math.abs((c-y)*dx);if(u<6||dx&&z>12)continue;const s=u+z*(dy?.35:2);if(s<bs){bs=s;b=e}}
    if(!b&&dx){const i=L.indexOf(nu)+dx;b=L[(i+L.length)%L.length]}b?.focus()};
  return(p,dt,terug)=>{const o=p&&open(),D=(i)=>{const a=!!p?.buttons[i]?.pressed,r=a&&!was[i];was[i]=a;return r};const A=D(0),B=D(1);if(!o){wacht=.25;return}
    if(!stijl){stijl=true;const s=document.createElement('style');s.textContent='.pad :focus{outline:3px solid #f3b04c;outline-offset:3px}';document.head.append(s)}
    const h=i=>+!!p.buttons[i]?.pressed,ax=p.axes[0]||0,ay=p.axes[1]||0;let dx=h(15)-h(14)||(Math.abs(ax)>.55&&Math.abs(ax)>=Math.abs(ay)?Math.sign(ax):0),dy=dx?0:h(13)-h(12)||(Math.abs(ay)>.55?Math.sign(ay):0);
    if(dx||dy||A)o.classList.add('pad');wacht-=dt;if(!dx&&!dy)wacht=Math.min(wacht,0);else if(wacht<=0){naar(o,dx,dy);wacht=.22}
    if(A){const e=document.activeElement;if(o.contains(e)&&e.matches('button,a.b'))e.click();else naar(o,0,0)}else if(B)terug(o.id)}}
