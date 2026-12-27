// Jonko: even roken, rode ogen, en een paar seconden extra vaart. Daarna moet je wachten.
const AAN=5,NA=4.5,WACHT=25;
export function maakJonko({hud,snd,puff,say,calm}){
  const st=document.createElement('style');st.textContent=`#ogen{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;overflow:hidden}#ogen .rood{position:absolute;inset:0;box-shadow:inset 0 0 22vmin 7vmin #d0150fb0}#ogen svg{position:absolute;top:0;height:100%;width:26vmin;stroke:#c9120d;fill:none;stroke-width:1.1;stroke-linecap:round;opacity:.75}#ogen svg:last-of-type{right:0;transform:scaleX(-1)}#ogen .lid{position:absolute;left:-10%;width:120%;height:30vh;background:#2a0f0a;border-radius:0 0 50% 50%/0 0 38% 38%;top:-30vh}#ogen .lid.on{top:auto;bottom:-30vh;border-radius:50% 50% 0 0/38% 38% 0 0}#jonko{position:absolute;left:50%;bottom:150px;width:190px;height:16px;transform:translateX(-50%) rotate(-6deg);opacity:0;transition:opacity .25s}#jonko i{position:absolute;right:0;top:2px;height:12px;border-radius:2px 6px 6px 2px;background:linear-gradient(90deg,#c9a25e 0 16%,#f3eee0 16%)}#jonko b{position:absolute;top:1px;width:12px;height:14px;margin-right:-6px;border-radius:7px;background:#ff6a1c;box-shadow:0 0 14px 4px #ff7a22}`;document.head.append(st);
  const o=document.createElement('div');o.id='ogen';o.setAttribute('aria-hidden','true');const ader='<svg viewBox="0 0 60 200" preserveAspectRatio="none"><path d="M0 30Q18 34 26 28T48 36M20 32Q28 42 40 44M0 78Q14 74 24 82T54 80M22 80Q30 92 44 94M0 122Q18 128 28 120T50 126M0 164Q16 158 26 168T46 162M24 166Q32 176 40 178"/></svg>';o.innerHTML='<div class="rood"></div>'+ader+ader+'<div class="lid"></div><div class="lid on"></div>';document.body.append(o);
  const j=document.createElement('div');j.id='jonko';j.setAttribute('aria-hidden','true');j.innerHTML='<i></i><b></b>';hud.append(j);const pit=j.children[1],pap=j.children[0],[l1,l2]=o.querySelectorAll('.lid');
  let t=-1,wacht=0,rook=0,trek=0,oog=0,was=false;
  const stop=()=>{t=-1;wacht=0;oog=0;was=false;o.style.opacity=0;j.style.opacity=0};
  function aan(){if(t>=0)return;if(wacht>0){say('Volgende jonko over '+Math.ceil(wacht)+' s','#ffd9a0',.9);return}t=0;trek=.1;was=true;wacht=WACHT;say('Jonko!','#a9e08a',1.2);snd.burst(5200,.05,.3,'bandpass');setTimeout(()=>snd.burst(2600,.35,.12,'bandpass'),90)}
  return{aan,opnieuw:stop,get actief(){return t>=0},
    // vaste rekenstap: duwt alleen als je zelf gas geeft en de wielen aan de grond staan
    stap(c,dt,gas,kracht=12){if(t>=0&&t>.35&&c.ground&&gas>.3&&c.v>0&&c.v<105)c.v+=kracht*gas*dt},
    update(dt,c,rijdt){if(!rijdt){if(was)stop();return}if(wacht>0)wacht-=dt;
      if(t>=0){t+=dt;if((trek-=dt)<0){trek=1.5;snd.burst(1500,.5,.07,'bandpass')}
        if((rook-=dt)<0){rook=.045;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);puff(c.x+k*.4-s*.2,c.y+1.35,c.z-s*.4-k*.2,Math.sin(c.phi)*c.v*.7+(Math.random()-.5),1.1+Math.random(),Math.cos(c.phi)*c.v*.7+(Math.random()-.5),1.3,.22+Math.random()*.2,[.72,.8,.7,.34])}
        const r=1-Math.min(1,t/AAN);pap.style.width=(18+82*r)+'%';pit.style.right=0;pit.style.transform='scale('+(trek>1?1.35:.9)+')';j.style.opacity=1;if(t>=AAN){t=-1;oog=NA;j.style.opacity=0;say('Uitgewerkt','#ffd9a0',1)}}
      else if(oog>0)oog-=dt;
      if(was){const v=t>=0?Math.min(1,t/1.1):Math.max(0,oog/NA),d=calm()?0:Math.sin(performance.now()/420)*1.2;o.style.opacity=v.toFixed(3);l1.style.transform=`translateY(${(v*(11+d)).toFixed(2)}vh)`;l2.style.transform=`translateY(${(-v*(8+d)).toFixed(2)}vh)`;if(t<0&&oog<=0){was=false;o.style.opacity=0}}}}}
