// Alleen voor de richttijd en de remaanwijzingen op de weg: het oude, eenvoudige rijmodel met een rijder die de route foutloos volgt. Het spel zelf rijdt op physics.js.
// Rijgedrag. phi = rijrichting, yaw = neus van de auto, slip = verschil daartussen.
import{onderwater}from'./onderwater.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),G=9.81;
export const SURF={asphalt:{grip:14.5,drag:0,top:53,rough:.12},brick:{grip:12.5,drag:.2,top:51,rough:.4},yard:{grip:11.6,drag:.3,top:48,rough:.35},dirt:{grip:10.2,drag:.5,top:46,rough:.6},grass:{grip:6.6,drag:3.6,top:30,rough:1}};
// natte versie: veel minder grip, vooral op klinkers en gras
export const NAT=Object.fromEntries(Object.entries(SURF).map(([k,s])=>[k,{...s,grip:s.grip*{asphalt:.56,brick:.48,yard:.54,dirt:.58,grass:.6}[k],drag:s.drag*(k==='grass'||k==='dirt'?1.35:1)}]));
// plassen op vaste plekken langs de route: even geen contact met de weg
// wielspin: hoeveel trekkracht je verliest als de achterwielen volledig doorslaan
const SPINV={asphalt:.13,brick:.15,yard:.15,dirt:.17,grass:.1},TRACT={asphalt:.8,brick:.82,yard:.82,dirt:.85,grass:.93};
export const plas=i=>{const k=Math.floor(i/7),h=Math.abs(Math.sin(k*91.7+3.1)*4375.85)%1;return h>.86&&i%7>1&&i%7<5};
const GEARS=[0,11,19,28,37,46,60];
export function newCar(track,i=4,v=0){const p=track.P[i];return{x:p.x,z:p.z,y:track.ground(p.x,p.z,i),vy:0,phi:p.h,yaw:p.h,v,slip:0,st:0,stV:0,i,drift:0,bug:0,bugT:0,hbWas:false,ground:true,gear:1,shift:0,rpm:.2,hit:0,land:0,surf:'asphalt',lat:0,air:0,t:0,roll:0,pitch:0,rollV:0,pitchV:0,gx:0,gz:0,acc:0,latA:0,dmg:0,nat:0,slipV:0,glij:0,aqua:0,boost:0,spin:0,gw:0,rem:0,gasV:0,psst:0,klap:null,schuur:0,w:0}}
// k: {steer,gas,brake,hand}; hit(x,z,r) levert een obstakel of null
export function step(c,k,dt,track,hit){if(track.onderWater)k=onderwater(c,k,dt,track);
  const spd=Math.abs(c.v),q=track.nearest(c.x,c.z,c.i);if(q){c.i=q.i;c.lat=q.lat;c.surf=Math.abs(q.lat)<q.W+.35?q.p.kind:q.p.yd>.5&&Math.abs(q.lat)<20?'yard':q.p.nb>.5&&Math.abs(q.lat)>7.6&&Math.abs(q.lat)<10.6?'asphalt':'grass'}else c.surf='grass';if(c.surf==='grass')c.surf=track.weg(c.x,c.z,.3)||'grass';
  const nat=c.nat,S=(nat?NAT:SURF)[c.surf],gas=+k.gas,brake=+k.brake,hb=!!k.hand;
  const w0=(c.drift||k.steer*c.st<-.02?17:15-cl((spd-10)/30,0,1)*3.5);c.stV+=((k.steer-c.st)*w0*w0-2*w0*c.stV)*dt;c.st=cl(c.st+c.stV*dt,-1,1);
  c.hit*=Math.exp(-dt*9);c.schuur*=Math.exp(-dt*12);const stuk=Math.max(0,c.dmg-.15)/.85;// 0 = rijdt als nieuw, 1 = wrak dat nog net rijdt
  c.land*=Math.exp(-dt*8);let a=0,A=S.grip*(1-.1*stuk);
  if(track.haak)A*=track.haak(c,dt);// andere banen: boostvlakken en grip op de verkanting
  if(nat){const op=c.ground&&spd>17&&plas(c.i)&&Math.abs(c.lat)<3.2&&c.surf!=='grass'?cl((spd-17)/14,0,1):0;c.aqua+=(op-c.aqua)*Math.min(1,dt*(op>c.aqua?14:4));A*=1-.6*c.aqua;if(brake&&!c.drift)A*=1-.45*brake*cl(spd/12,0,1)}// aquaplaning, en met geblokkeerde wielen stuur je nauwelijks
  // turbo: draait op met toeren en gas (turbogat onderin), valt weg bij gas los en tijdens het schakelen
  {const wil=gas*cl((c.rpm-.3)/.32,0,1)**1.3,op=wil>c.boost;c.boost=cl(c.boost+(wil-c.boost)*(1-Math.exp(-dt*(op?.5+2.9*c.rpm*c.rpm:5.5)))-(c.shift>0?dt*1.5:0),0,1);if(c.gasV-gas>.35&&c.boost>.3){c.psst=Math.max(c.psst,c.boost);c.gasV=gas}c.gasV+=(gas-c.gasV)*Math.min(1,dt*9)}
  // gewicht: verschuift met wat vertraging naar achteren (+) of naar voren (-)
  c.gw+=(cl(c.acc/13,-1,1)-c.gw)*Math.min(1,dt*7);c.rem+=(brake-c.rem)*Math.min(1,dt*13);let spinW=0;const vang=k.steer*c.slip>.02;// vang = tegensturen
  if(c.ground){
    // drift: handrem, of de rem aantikken in een bocht
    if(!c.drift&&c.v>11&&Math.abs(k.steer)>.25&&(hb||(brake>.3&&gas>.3)))c.drift=Math.sign(k.steer);
    // bugslide: tijdens een diepe drift de handrem nog eens aantikken
    if(c.drift&&!c.bug&&hb&&!c.hbWas&&c.v>19&&Math.abs(c.slip)>.32)c.bug=c.drift;
    if(c.drift&&(k.steer*c.drift<-.1||c.v<8||(Math.abs(k.steer)<.1&&!hb)))c.drift=c.bug=0;
    if(c.bug)c.bugT+=dt;else c.bugT=0;
    c.shift=Math.max(0,c.shift-dt);
    const top=S.top*(1-.3*stuk),pw=(c.shift>0?.25:1)*(1-.32*stuk)*(stuk>.45&&Math.sin(c.t*9.7)+Math.sin(c.t*23.3)>1.45?.25:1);
    if(gas>0&&!(c.v<-.5)){// motor tegen achterbanden: wat de banden niet kwijt kunnen wordt wielspin
      const D=gas*pw*(.45+.55*c.boost)*Math.min(21,375/Math.max(spd,12)),T=A*TRACT[c.surf]*(1+.16*c.gw)*Math.sqrt(1-.45*Math.min(1,c.st*c.st)*cl(spd/12,0,1)),x=D/T-1;spinW=cl(x*1.5,0,1.25);const s=Math.min(1,c.spin);a+=Math.min(D,T*(1-SPINV[c.surf]*s))*(1-cl(c.v/top,0,1)**3)}
    if(gas>0&&c.v<-.5)a+=14;
    if(brake>0&&!c.drift)a+=c.v>.6?-c.rem*S.grip*(.93+.06*Math.max(0,-c.gw)):c.v>-7?-brake*4.5:0;
    if(c.drift)a-=c.bug?1.2:(brake*4+2.2);if(hb&&!c.drift)a-=Math.sign(c.v)*7;
    a-=Math.sign(c.v)*(S.drag*Math.min(1,spd/8)+(gas?0:1.6*Math.min(1,spd/3))+spd*spd*.0007);if(c.v>top)a-=(c.v-top)*.9;
    a-=(c.gx*Math.sin(c.phi)+c.gz*Math.cos(c.phi))*G*.8;
    c.v+=a*dt;if(!gas&&!brake&&spd<.25)c.v=0;
    c.spin+=(spinW-c.spin)*Math.min(1,dt*(spinW>c.spin?8:5.5));
    A*=c.bug?1.45:c.drift?1.32:(1-.07*Math.max(0,c.gw)+.05*Math.max(0,-c.gw))*(1-.12*Math.min(1,c.spin));if(nat)A*=1-.35*cl(Math.abs(c.slip)-.1,0,1);
    const w=Math.min(A/Math.max(spd,4),1.75)*Math.min(1,spd/5)*Math.sign(c.v||1);
    const trek=stuk*.07*(c.kant||1);const wil=(c.st+trek)*w;if(nat){c.glij+=(wil-c.glij)*Math.min(1,dt*(c.surf==='asphalt'?4.6:3.8))}else c.glij+=(wil-c.glij)*Math.min(1,dt*(c.drift?16:22));c.phi-=c.glij*dt;c.w=-c.glij;c.latA=c.glij*spd;
    let tgt=c.bug?-c.bug*1.32:c.drift?-c.st*(c.surf==='asphalt'?.62:.78):-c.st*(c.surf==='grass'||c.surf==='dirt'?.13:.045);
    // nat: gas in de bocht zet de achterkant los, die daarna naslingert; tegensturen en gas loslaten vangt hem op
    if(nat&&!c.bug)tgt-=c.st*(gas*.62*cl((spd-6)/14,0,1)+(c.drift?.2:0)+.3*c.aqua)-c.aqua*.1*Math.sin(c.t*3.1);
    // droog: wielspin in de bocht duwt de achterkant naar buiten, gas los of remmen draait de neus in; tegensturen vangt hem
    if(!nat&&!c.bug){const h=cl((spd-4)/9,0,1);tgt-=c.st*h*(vang?.25:1)*(Math.min(1,c.spin)*(c.drift?.14:S.grip>12?.3:.36)+(c.drift?0:.1*Math.max(0,-c.gw)))}
    c.slip=wrap(c.yaw-c.phi);const over=Math.max(0,Math.abs(c.slip-tgt)-.12);c.v-=Math.sign(c.v)*over*(c.drift?1.5:6)*dt;
    if(nat){c.slipV+=((tgt-c.slip)*15-c.slipV*(gas?2.7:4.6))*dt;c.slip=cl(c.slip+c.slipV*dt,-2.2,2.2)}else{const w1=c.bug?8.5:c.drift?7.5:9;c.slipV+=((tgt-c.slip)*w1*w1-c.slipV*w1*(vang?2:1.65))*dt;c.slip=cl(c.slip+c.slipV*dt,-1.6,1.6)}c.yaw=c.phi+c.slip;
  }else{c.yaw-=c.st*.35*dt;c.latA=0;c.slipV=0;c.spin+=(gas*.9-c.spin)*Math.min(1,dt*5)}
  c.hbWas=hb;c.acc=a;
  c.vy-=G*1.15*dt;c.x+=Math.sin(c.phi)*c.v*dt;c.z+=Math.cos(c.phi)*c.v*dt;c.y+=c.vy*dt;
  const o=hit&&hit(c.x,c.z,.95);
  if(o){let nx=c.x-o.x,nz=c.z-o.z,d=Math.hypot(nx,nz)||1;nx/=d;nz/=d;const push=.95+o.r-d;if(push>0){c.x+=nx*push;c.z+=nz*push}
    let X=Math.sin(c.phi)*c.v,Z=Math.cos(c.phi)*c.v;const vn=X*nx+Z*nz;if(vn<0){X-=nx*vn*1.35;Z-=nz*vn*1.35;const nv=Math.max(0,Math.hypot(X,Z)+vn*.25),sg=c.v<0?-1:1,ph=Math.atan2(X*sg,Z*sg);c.yaw+=cl(wrap(ph-c.phi),-.5,.5)*.5;c.phi=ph;c.v=nv*sg;c.hit=Math.max(c.hit,cl(-vn/16,0,1));c.drift=c.bug=0;c.schuur=Math.min(1,Math.hypot(X,Z)/25);
      if(vn<-1.3){const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),k=cl((-vn-1.3)/19,0,1);c.klap={k,r:o.r,lx:-(nx*fz-nz*fx)*.95,lz:-(nx*fx+nz*fz)*2.2};if(c.dmg<.15&&Math.abs(c.klap.lx)>.05)c.kant=Math.sign(c.klap.lx);c.dmg=Math.min(1,c.dmg+.008+.17*k**1.25)}}}
  const g=track.ground(c.x,c.z,c.i),e=.7,fx=Math.sin(c.phi),fz=Math.cos(c.phi);
  c.gx=(track.ground(c.x+e,c.z,c.i)-track.ground(c.x-e,c.z,c.i))/(2*e);c.gz=(track.ground(c.x,c.z+e,c.i)-track.ground(c.x,c.z-e,c.i))/(2*e);
  const gv=cl((c.gx*fx+c.gz*fz)*c.v,-14,14),dy=c.y-g;
  if(dy<=0||(c.ground&&dy<.07&&c.vy-gv<.9)){if(!c.ground&&c.air>.12)c.land=cl((gv-c.vy)/7,0,1);c.y=g;c.vy=gv;c.ground=true;c.air=0}else{c.ground=false;c.air+=dt}
  // versnelling en toerental
  const sp=Math.abs(c.v);if(c.v<-.5)c.gear=-1;else{if(c.gear<1)c.gear=1;if(c.shift<=0){if(c.gear<6&&sp>GEARS[c.gear]*.98&&gas){c.gear++;c.shift=.16;if(c.boost>.4)c.psst=Math.max(c.psst,c.boost*.45)}else if(c.gear>1&&sp<GEARS[c.gear-1]*.72){c.gear--;c.shift=.1}}}
  const want=cl(sp/GEARS[Math.max(1,c.gear)]+(c.drift?.12*gas:0)+(sp<3?gas*.5:0)+(nat&&sp<19?gas*.2*(1-sp/19):0)+(c.gear>0?c.spin*6.5/GEARS[c.gear]:0),.14,1);c.rpm+=(want-c.rpm)*Math.min(1,dt*14);
  // carrosserie: overhellen en duiken als veren
  const rT=cl(c.latA*.0042,-.075,.075)*(c.bug?1.5:1),pT=cl(-a*.0043,-.062,.062)+c.land*.07;
  c.rollV+=((rT-c.roll)*90-c.rollV*11)*dt;c.roll+=c.rollV*dt;c.pitchV+=((pT-c.pitch)*85-c.pitchV*10)*dt;c.pitch+=c.pitchV*dt;c.t+=dt}
export function pilot(c,track,skill=1){const L=Math.round((5+Math.max(0,c.v)*.42)/2),p=track.P[Math.min(track.N-1,c.i+L)],e=-wrap(Math.atan2(p.x-c.x,p.z-c.z)-c.phi-(c.w||0)*.1);let brake=false;
  for(let j=1;j<60;j++){const q=track.P[Math.min(track.N-1,c.i+j)],vm=Math.sqrt((c.nat?NAT:SURF)[q.kind].grip*(c.nat&&q.kind==='dirt'?.65:.8)*skill/Math.max(Math.abs(q.c),.002));if(c.v>Math.sqrt(vm*vm+2*(c.nat?4.2:7.5)*j*2)){brake=true;break}}
  return{gas:brake?0:c.nat?1-Math.min(.85,Math.abs(c.st)*1.1+Math.abs(c.slip)+.6*Math.min(1,c.spin)):1-Math.min(.45,Math.abs(c.st)*.5*Math.min(1,c.spin)),brake:brake?1:0,hand:false,steer:cl(e*6,-1,1)}}
export function simulate(track,start,finish,skill,nat=0){const c=Object.assign(newCar(track,start),{nat}),rec=[];let f=0,ml=0;while(c.i<finish&&c.t<600){step(c,pilot(c,track,skill),1/120,track,null);ml=Math.max(ml,Math.abs(c.lat));if(f++%6===0)rec.push(snap(c))}return{time:c.t,rec,maxLat:ml,end:c.i}}
const r=x=>Math.round(x*1000)/1000;
export const snap=c=>[r(c.x),r(c.y),r(c.z),r(c.yaw),r(c.v),r(c.st),r(c.roll),r(c.pitch),r(c.gx),r(c.gz),r(c.rpm),c.gear,(c.drift?1:0)|(c.bug?2:0)|(c.ground?4:0),c.i,r(c.boost),r(c.spin)];
