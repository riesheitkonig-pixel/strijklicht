// Gokmachines langs de baan: rijd over de verlichte plaat, de rollen draaien en je krijgt een willekeurige gave. Geen geld, wel pech.
import*as T from'three';import{bak}from'./kit.js';
const PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x));
// id, plaatje op de rol, naam, duur in s, kans
export const GAVEN=[['raket','🚀','Raket',4,20],['maan','🌙','Maansprong',9,20],['stuiter','🏀','Stuiterbal',9,16],['drol','💩','Drollenregen',7,16],['spiegel','🪞','Stuur omgedraaid',5,12],['kop','🙃','Alles op zijn kop',5,9],['disco','🪩','Disco',8,12],['jackpot','💎','JACKPOT',7,5]];
// decor: zet een machine neer en geeft terug wat het spel nodig heeft. h = kant waar hij naartoe kijkt
export function zetGokkast(root,{x,y,z,h,px,py,pz}){
  const M={mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25,side:T.DoubleSide}),licht:new T.MeshBasicMaterial({vertexColors:true})},g=new T.Group,B=bak(M,'gok-');g.position.set(x,y,z);g.rotation.y=h;
  const doos=(m,a,b,c,l,o,d,k)=>B.zet(m,new T.BoxGeometry(l,o,d).translate(a,b,c),k);doos('mat',0,.35,0,5.4,.7,3.2,'#3a1210');doos('mat',0,3.4,-.2,4.6,5.6,2.5,'#c0201c');doos('mat',0,3.9,1.02,3.9,2.1,.12,'#15100e');doos('mat',0,2.2,1.35,4.2,.5,.9,'#e0a52a');doos('mat',0,1.3,1.1,2.6,.7,.4,'#1c1412');doos('mat',0,6.75,-.1,4.9,1.3,2.2,'#e0a52a');
  for(let i=0;i<22;i++){const u=i/22*4,q=u%1,[a,b]=u<1?[-2.05+4.1*q,5.15]:u<2?[2.05,5.15-2.5*q]:u<3?[2.05-4.1*q,2.65]:[-2.05,2.65+2.5*q];B.bol('licht',a,b,1.1,.11,.11,.08,i&1?'#ffe9a0':'#ff6a4a')}
  B.klaar(g);
  const doek=(w,hh,f)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const n=GAVEN.length,rt=doek(128,128*n,c=>{c.fillStyle='#fff8e8';c.fillRect(0,0,128,128*n);c.font='88px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';GAVEN.forEach((q,i)=>{c.fillStyle='#d8c8a0';c.fillRect(0,128*i,128,3);c.fillStyle='#222';c.fillText(q[1],64,128*i+70)})});
  const rollen=[-1.22,0,1.22].map(a=>{const t=rt.clone();t.wrapT=T.RepeatWrapping;t.repeat.set(1,1.5/n);t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(1.1,1.65),new T.MeshBasicMaterial({map:t}));m.position.set(a,3.9,1.1);g.add(m);return t});
  const bord=new T.Mesh(new T.PlaneGeometry(4.5,1.1),new T.MeshBasicMaterial({map:doek(512,128,c=>{c.fillStyle='#7a0f12';c.fillRect(0,0,512,128);c.fillStyle='#ffe08a';c.font='900 84px "Arial Black",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('GOK ER OP',256,70,480)})}));bord.position.set(0,6.75,1.02);g.add(bord);
  const arm=new T.Group,A=bak(M,'gokarm-');A.pijp('mat',[[0,0,0],[0,1.1,0],[0,2.1,0]],.12,'#c9ccd0',4);A.bol('mat',0,2.25,0,.34,.34,.34,'#e0201c');A.klaar(arm);arm.position.set(2.55,2.6,.2);g.add(arm);root.add(g);
  // de plaat waar je overheen rijdt
  const plaat=new T.Mesh(new T.RingGeometry(1.9,3,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffc53a',transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));plaat.position.set(px,py+.06,pz);root.add(plaat);
  const zet=(i,f)=>{rollen[i].offset.y=1-(f+.5)/n-.75/n};[0,3,6].forEach((f,i)=>zet(i,f));
  return{x:px,y:py,z:pz,zet,toon(t,trek,klaar){arm.rotation.x=trek*1.3;arm.updateMatrix();arm.updateWorldMatrix(false,true);plaat.material.opacity=klaar?.55+.35*Math.sin(t*5):.12}}}
export function maakGok({plekken=[],snd,say,puff,calm,beeld,regen}){
  let nu=null,draai=null,duur=0,gebruikt=false,rook=0,grond=true,tt=0;const wacht=plekken.map(()=>0);
  const kies=()=>{const L=GAVEN.filter(q=>!(calm()&&/kop|disco/.test(q[0]))),s=L.reduce((a,q)=>a+q[4],0);let r=Math.random()*s;for(const q of L)if((r-=q[4])<0)return q;return L[0]};
  const uit=()=>{nu=null;duur=0;beeld.style.transform='';beeld.style.filter='';if(regen)regen.stop()},is=(...a)=>!!nu&&(a.includes(nu[0])||nu[0]==='jackpot'&&(a.includes('raket')||a.includes('maan')));
  function geef(q,c){uit();nu=q;duur=q[3];say(q[1]+' '+q[2],q[0]==='jackpot'?'#ffe08a':'#a9e08a',1.8);snd.tone(660,.12,.2);setTimeout(()=>snd.tone(q[0]==='jackpot'?1320:990,.35,.2),110);if(is('maan')&&c){c.gokHup=11}if(q[0]==='stuiter'&&c)c.gokHup=7;if(q[0]==='kop')beeld.style.transform='rotate(180deg)';if(q[0]==='drol')regen?.start()}
  return{geef,get gebruikt(){return gebruikt},opnieuw(){uit();draai=null;gebruikt=false;wacht.fill(0)},pauze(a){beeld.style.transform=!a&&nu?.[0]==='kop'?'rotate(180deg)':''},
    // vaste rekenstap, voor de auto
    stap(c,dt,inp){if(!nu)return;if(nu[0]==='spiegel')inp.steer=-inp.steer;if(is('raket')&&c.v>0&&c.v<105)c.v+=(c.ground?15:5)*dt;if(is('maan')&&!c.ground)c.vy+=6.2*dt;
      if(nu[0]==='stuiter'&&c.ground&&!grond)c.gokHup=cl(3.4+Math.abs(c.v)*.03,3.4,5.5);grond=c.ground;if(c.gokHup&&c.ground){c.vy=c.gokHup;c.y+=.12;c.ground=false;c.gokHup=0;grond=false}},
    update(dt,c,rijdt){tt+=dt;if(!rijdt){if(nu)uit();draai=null}
      plekken.forEach((p,i)=>{if(wacht[i]>0)wacht[i]-=dt;if(rijdt&&!draai&&wacht[i]<=0&&Math.hypot(c.x-p.x,c.z-p.z)<3.8&&Math.abs(c.y-p.y)<3){wacht[i]=12;const q=kies();draai={p,q,t:0,s:[0,1,2].map(()=>Math.random()*8),n:0};if(!gebruikt){gebruikt=true;say('Gokrit: telt niet voor de ranglijst','#ffd9a0',1.2)}snd.burst(700,.12,.4,'bandpass')}p.toon(tt,draai?.p===p?Math.max(0,1-Math.abs(draai.t-.25)*4):0,wacht[i]<=0)});
      if(draai){const d=draai,n=GAVEN.length,e=GAVEN.indexOf(d.q);d.t+=dt;for(let i=0;i<3;i++){const st=.7+i*.35;if(d.t<st)d.p.zet(i,(d.s[i]+d.t*14)%n);else{d.p.zet(i,e);if(d.n===i){d.n++;snd.tone(520+i*130,.09,.18)}}}if(d.t>1.6){draai=null;if(rijdt)geef(d.q,c)}}
      if(nu&&rijdt){duur-=dt;if(is('raket')&&(rook-=dt)<0){rook=.03;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);puff(c.x-s*2.2,c.y+.6,c.z-k*2.2,-s*7+(Math.random()-.5)*3,.6,-k*7+(Math.random()-.5)*3,.6,.3+Math.random()*.3,Math.random()<.5?[1,.6,.15,.8]:[1,.85,.4,.7])}
        if(nu[0]==='disco')beeld.style.filter=`hue-rotate(${(tt*220%360).toFixed(0)}deg) saturate(1.7)`;if(nu[0]==='drol')regen?.stap(dt,c);if(duur<=0){say('Uitgewerkt','#ffd9a0',.9);uit()}}}}}
// drollenregen: ze vallen rond de auto uit de lucht, blijven even liggen en verdwijnen
export function maakRegen(scene,H,snd){
  const pr=[[0,0],[.5,0],[.6,.1],[.56,.24],[.42,.32],[.47,.42],[.42,.54],[.29,.6],[.32,.69],[.26,.79],[.13,.84],[.12,.93],[0,1.08]],MX=60,I=new T.InstancedMesh(new T.LatheGeometry(pr.map(q=>new T.Vector2(...q)),12),new T.MeshStandardMaterial({color:'#4a2c17',roughness:.55,side:T.DoubleSide}),MX),L=[],m=new T.Matrix4,q=new T.Quaternion,Y=new T.Vector3(0,1,0),p=new T.Vector3,s=new T.Vector3;I.count=0;I.castShadow=true;I.frustumCulled=false;I.name='drollenregen';scene.add(I);let t=0;
  return{start(){t=0},stop(){},wis(){L.length=0;I.count=0},stap(dt,c){if((t-=dt)>0)return;t=.13;if(L.length>=MX)L.shift();const f=14+Math.random()*55+Math.max(0,c.v)*.9,z=(Math.random()-.5)*18,S=Math.sin(c.yaw),C=Math.cos(c.yaw),X=c.x+S*f+C*z,Z=c.z+C*f-S*z;L.push({x:X,z:Z,y:c.y+26+Math.random()*8,g:H(X,Z),v:4,s:.6+Math.random()*1.1,d:Math.random()*6.3,p:1,t:9})},
    update(dt,c){if(!L.length)return;for(let i=L.length;i--;){const o=L[i];if(o.y>o.g){o.v+=9.81*dt;o.y-=o.v*dt;if(o.y<=o.g){o.y=o.g;o.p=.7;if(Math.hypot(o.x-c.x,o.z-c.z)<30)snd.burst(260,.12,.16)}}else{o.t-=dt;if(o.p>.2&&Math.hypot(o.x-c.x,o.z-c.z)<1.5+o.s*.5&&Math.abs(c.y-o.y)<1.5){o.p=.12;snd.burst(320,.2,.35)}if(o.t<=0)L.splice(i,1)}}
      I.count=L.length;L.forEach((o,i)=>I.setMatrixAt(i,m.compose(p.set(o.x,o.y,o.z),q.setFromAxisAngle(Y,o.d),s.set(o.s*(1.5-.5*o.p),o.s*o.p,o.s*(1.5-.5*o.p)))));I.instanceMatrix.needsUpdate=true}}}
