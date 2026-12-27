// Rijgedrag: vier losse banden. Elke band heeft gewicht (verschuift bij gas, rem en bocht), een eigen draaisnelheid en slip in de lengte en dwars.
// De grip bouwt op tot een piek en zakt daarna weg; driften, onderstuur en tollen volgen daaruit, er is geen aparte driftstand.
// phi = rijrichting, yaw = neus van de auto (links positief), slip = verschil daartussen, w = draaisnelheid, om = snelheid van de bandomtrek per wiel (lv, rv, la, ra) in m/s.
import{onderwater}from'./onderwater.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),G=9.81;
export const SURF={asphalt:{grip:14.5,drag:0,top:53,rough:.12},brick:{grip:12.5,drag:.2,top:51,rough:.4},yard:{grip:11.6,drag:.3,top:48,rough:.35},dirt:{grip:11,drag:.5,top:46,rough:.6},grass:{grip:9,drag:3.3,top:30,rough:1}};
// natte versie: veel minder grip, vooral op klinkers en gras
export const NAT=Object.fromEntries(Object.entries(SURF).map(([k,s])=>[k,{...s,grip:s.grip*{asphalt:.56,brick:.48,yard:.54,dirt:.58,grass:.6}[k],drag:s.drag*(k==='grass'||k==='dirt'?1.35:1)}]));
// plassen op vaste plekken langs de route: even geen contact met de weg
// per ondergrond: slip waarbij de band het meest houdt (lengte, dwars) en wat er ver daarvoorbij van de grip over is
const BAND={asphalt:[.12,.125,.84],brick:[.13,.135,.84],yard:[.14,.15,.86],dirt:[.24,.23,.93],grass:[.26,.25,.9]};
const M=1230,IZ=1850,VA=1.25,AA=1.35,SB=.76,LW=VA+AA,HZ=.46,RW=.32,IW=1.25/(RW*RW),MU=.86,PMAX=290000;
export const maxStuur=(v,g,b)=>Math.min(.56,LW*g/Math.max(v*v,1)+b*(.62+.45*cl(1-(v-12)/20,0,1)));
export const plas=i=>{const k=Math.floor(i/7),h=Math.abs(Math.sin(k*91.7+3.1)*4375.85)%1;return h>.86&&i%7>1&&i%7<5};
// strak rijmodel: zelfde invoer geeft altijd dezelfde lijn. Grip per ondergrond (m/s2) en hoe goed hij optrekt.
const STRAK={asphalt:[22,1],brick:[19,.96],yard:[17,.94],dirt:[14.5,.88],grass:[10.5,.7]};
// alle auto's halen op de weg dezelfde topsnelheid; optrekken en grip verschillen wel per auto
const VT=1.55;
// gas geven: voor elke auto dezelfde versnelling (m/s2) bij dezelfde snelheid en ondergrond, ook voor de monstertruck. stuk = schade 0..1
export function gasTrek(U,gas,surf,nat,stuk=0,schakelt=false){const top=(nat?NAT:SURF)[surf].top*1.07*(surf==='grass'?1:VT)*(1-.12*stuk),u=Math.max(U,0);return gas*22*(1.16-.2*Math.min(1,u/62))*STRAK[surf][1]*(nat?.88:1)*(U<0?1.6:1-Math.min(1,u/top)**1.7)*(schakelt?.7:1)-(U>top?Math.min(6,(U-top)*1.2):0)}
const GEARS=[0,11,19,28,37,46,60];
// de rood-witte rand is gewoon baan: tot hier houd je volle grip en snelheid (op de eigen banen tot het eind van de rand)
export const curb=q=>q.p.E>q.W?q.p.E-q.W+.3:.95;
export function newCar(track,i=4,v=0){const p=track.P[i];return{x:p.x,z:p.z,y:track.ground(p.x,p.z,i),vy:0,phi:p.h,yaw:p.h,v,slip:0,st:0,stV:0,i,drift:0,bug:0,bugT:0,hbWas:false,ground:true,gear:1,shift:0,rpm:.2,hit:0,land:0,surf:'asphalt',lat:0,air:0,t:0,roll:0,pitch:0,rollV:0,pitchV:0,gx:0,gz:0,acc:0,latA:0,dmg:0,nat:0,om:[v,v,v,v],gp:0,dl:0,ax:0,ay:0,slipV:0,glij:0,aqua:0,boost:0,spin:0,gw:0,rem:0,gasV:0,psst:0,klap:null,schuur:0,w:0}}
// k: {steer,gas,brake,hand}; hit(x,z,r) levert een obstakel of null
export function step(c,k,dt,track,hit){if(track.onderWater)k=onderwater(c,k,dt,track);
  // drift: hoe langer je hem vasthoudt, hoe harder je wegschiet als je hem rechtzet; geldt voor elke auto
  if(c.strak){if(c.glijd)c.glijT=Math.min(1.6,(c.glijT||0)+dt);else{if(c.glijT>.35&&c.v>8)c.duw=.25+c.glijT*.35;c.glijT=0}if(c.duw>0){c.duw=Math.max(0,c.duw-dt);if(k.gas>.3&&c.ground&&c.v<88){c.v+=9*dt;c.boost=1}}}
  const spd=Math.abs(c.v),q=track.nearest(c.x,c.z,c.i);if(q){c.i=q.i;c.lat=q.lat;c.surf=Math.abs(q.lat)<q.W+curb(q)?q.p.kind:q.p.yd>.5&&Math.abs(q.lat)<20?'yard':q.p.nb>.5&&Math.abs(q.lat)>7.6&&Math.abs(q.lat)<10.6?'asphalt':'grass'}else c.surf='grass';if(c.surf==='grass')c.surf=track.weg(c.x,c.z,.3)||'grass';
  const nat=c.nat,S=(nat?NAT:SURF)[c.surf],gas=+k.gas,hb=!!k.hand,brake=!c.strak&&hb&&gas>.3&&c.ground?0:+k.brake;/* simulatie: met gas en stuur erbij blokkeert de rem alleen de achterwielen */
  if(c.strak){const d=k.steer-c.st,m=dt*(k.steer*c.st<-.02||Math.abs(k.steer)<Math.abs(c.st)?11:7);c.st+=cl(d,-m,m);c.stV=0}else{const w0=k.steer*c.st<-.02?15:13.5-cl((spd-10)/30,0,1)*4;c.stV+=((k.steer-c.st)*w0*w0-2*w0*c.stV)*dt;c.st=cl(c.st+c.stV*dt,-1,1)}
  c.hit*=Math.exp(-dt*9);c.schuur*=Math.exp(-dt*12);const stuk=Math.max(0,c.dmg-.15)/.85;// 0 = rijdt als nieuw, 1 = wrak dat nog net rijdt
  c.land*=Math.exp(-dt*8);let a=0,A=c.strak?STRAK[c.surf][0]*(c.sup?c.surf==='grass'||c.surf==='dirt'?.88:1.1:c.greep||(c.snel?1.1:1))*(nat?.72:1)*(1-.05*stuk):S.grip*(1-.1*stuk);
  if(track.haak)A*=track.haak(c,dt);// andere banen: boostvlakken en grip op de verkanting
  if(nat){const op=c.ground&&spd>17&&plas(c.i)&&Math.abs(c.lat)<3.2&&c.surf!=='grass'?cl((spd-17)/14,0,1):0;c.aqua+=(op-c.aqua)*Math.min(1,dt*(op>c.aqua?14:4));A*=1-.6*c.aqua}// aquaplaning
  // turbo: draait op met toeren en gas (turbogat onderin), valt weg bij gas los en tijdens het schakelen
  {const wil=gas*cl((c.rpm-.3)/.32,0,1)**1.3,op=wil>c.boost;c.boost=cl(c.boost+(wil-c.boost)*(1-Math.exp(-dt*(op?.5+2.9*c.rpm*c.rpm:5.5)))-(c.shift>0?dt*1.5:0),0,1);if(c.gasV-gas>.35&&c.boost>.3){c.psst=Math.max(c.psst,c.boost);c.gasV=gas}c.gasV+=(gas-c.gasV)*Math.min(1,dt*9)}
  c.shift=Math.max(0,c.shift-dt);c.gp+=(gas-c.gp)*Math.min(1,dt*(gas>c.gp?7:14));c.rem+=(brake-c.rem)*Math.min(1,dt*11);
  const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),d0=c.yaw-c.phi;let U=c.v*Math.cos(d0),R=c.v*Math.sin(d0),r=-c.w,gier=0;const om=c.om;
  /* bugslide: dwars, zo'n 70 graden op de rijrichting, met kracht langs de neus. Erin: zo'n 90 graden dwars staan of landen, gas en stuur vol en de rem vasthouden; te ver doorgedraaid telt niet. Eruit: rem los */
  if(c.ground){const d=wrap(d0),z=Math.sign(d),D=Math.abs(d),rem=k.brake>.3||hb,mee=c.st*z<-.3&&gas>.3&&Math.abs(c.v)>11&&c.v>0;
    /* vanuit een drift: rem vasthouden; op los spul breekt hij eerder uit dan op asfalt */c.trekT=rem&&mee&&(c.glijd||!c.strak&&D>.45)?(c.trekT||0)+dt:0;
    if(!c.bugs&&rem&&mee&&(D>.8&&D<1.8||c.trekT>(c.surf==='grass'||c.surf==='dirt'?.15:.3))){c.bugs=z;c.bugN=1;c.bugD=0;c.glijd=0;c.trekT=0}else if(c.bugs&&(!rem||!(gas>.3)||c.st*c.bugs>-.15||c.v<9)){c.bugs=0;c.uitT=.35}}
  if(c.bugs&&c.ground){const v0=c.v,bT=c.bugD=(c.bugD||0)+dt,/* de duw gaat in de richting van de neus: die trekt je de bocht in en bouwt vaart op, harder naarmate je langer vasthoudt en meer stuurt. Grens 400 km/u en 150 graden draai per seconde; krap insturen telt zwaarder dan optrekken */sm=Math.abs(c.st),kr=(26+Math.min(24,bT*24))*sm,dn=wrap(c.yaw-c.phi),v=Math.max(0,v0+(.68*kr*Math.max(0,Math.cos(dn))*(1-Math.min(1,v0/111)**3)-(c.gx*Math.sin(c.phi)+c.gz*Math.cos(c.phi))*G*.8)*dt),ph=c.phi+c.bugs*Math.min(2.6,1.75*kr*Math.max(0,Math.sin(dn)*c.bugs)/Math.max(v0,8))*dt,yd=cl(wrap(ph+c.bugs*1.2-c.yaw),-9*dt,9*dt);gier=-yd;r=gier/dt;const d=c.yaw+yd-ph;U=v*Math.cos(d);R=v*Math.sin(d);a=-1;c.ax*=1-dt*5;c.ay+=(-c.bugs*7-c.ay)*Math.min(1,dt*6);c.latA=c.ay;c.dl=0;for(let i=0;i<4;i++)om[i]=v*.6;c.spin+=(.8-c.spin)*Math.min(1,dt*8);
  }else if(c.uitT>0&&c.ground&&!hb&&brake<.3){/* eruit: de neus klapt terug naar voren en je houdt je vaart */c.uitT-=dt;const v=c.v,d=wrap(d0),yd=-d*Math.min(1,dt*13);gier=-yd;r=0;U=v*Math.cos(d+yd);R=v*Math.sin(d+yd);if(Math.abs(d)<.06)c.uitT=0;for(let i=0;i<4;i++)om[i]=v;
  }else if(c.strak&&c.ground){
    const sp=Math.hypot(U,R),achter=brake>.05&&!gas&&U<.6,be=U>1?Math.atan2(-R,U):0,hf=-(c.gx*sy+c.gz*cy)*G*.8,hz=-(-c.gx*cy+c.gz*sy)*G*.5;
    // drift: tik de rem (of de handrem) aan terwijl je instuurt; hij houdt zolang je blijft sturen en stopt als je het stuur recht zet
    if(!c.glijd&&U>13&&Math.abs(c.st)>.45&&(hb||brake>.3))c.glijd=Math.sign(c.st);if(c.glijd&&(U<8||c.st*c.glijd<.1&&!hb))c.glijd=0;
    let ax=gasTrek(U,gas,c.surf,nat,stuk,c.shift>0);
    if(achter)ax=U>-9?-7*brake:0;else if(brake)ax-=Math.sign(U)*brake*Math.min(A*.95,17)*(c.glijd?.35:1);else if(!gas)ax-=cl(U,-1,1)*(1.6+Math.abs(U)*.03);
    if(c.surf==='grass')ax-=cl(U,-1,1)*S.drag*.5*Math.min(1,sp/12);if(hb&&!c.glijd)ax-=cl(U,-1,1)*6;
    if(Math.abs(hf)>.4||gas||sp>2)ax+=hf;const zijMax=A;let Fy,doel;
    if(c.glijd){const bt=cl(c.st,-1,1)*(hb?.75:.52);Fy=zijMax*1.02*cl(be/.3,-1,1);doel=Fy/Math.max(sp,6)+(bt-be)*4.5;ax-=(1.2+3.2*Math.abs(be))*(c.glijVerlies||1)*Math.sign(U)}
    else{Fy=cl(-R*12,-zijMax,zijMax);const au=Math.abs(U);doel=c.st*Math.min(au/(7.5+au*.22),.95*zijMax/Math.max(au,1))*Math.sign(U||1)-(U>3?cl(be-c.st*.08,-1,1)*(Math.abs(be)>.12?3:0):0)}
    r+=(doel-r)*Math.min(1,dt*(c.glijd?9:16));const v0=U;U+=ax*dt;if(brake&&!achter&&v0*U<0||!gas&&!brake&&Math.abs(U)<.12&&Math.abs(hf)<1.2)U=0;R+=(Fy+hz)*dt;if(R*(R-(Fy+hz)*dt)<0&&!c.glijd&&Math.abs(R)<.3)R=0;
    {const a=r*dt,C=Math.cos(a),D=Math.sin(a),u=U;U=u*C+R*D;R=R*C-u*D}gier=r*dt;a=ax;
    for(let i=0;i<4;i++)om[i]=hb&&i>1?U*.3:U*(1+gas*.03);c.dl=cl(Math.atan2(R+r*VA,Math.max(Math.abs(U),2))+c.st*.05,-.6,.6);
    c.ax+=(ax-c.ax)*Math.min(1,dt*9);c.ay+=(Fy-c.ay)*Math.min(1,dt*9);c.latA=c.ay;c.gw=cl(c.ax/13,-1,1);const w1=c.glijd?.5:gas*cl(1-U/9,0,1)*.6;c.spin+=(w1-c.spin)*Math.min(1,dt*10);
  }else if(c.ground){
    const wegkant=q&&Math.abs(q.lat)<q.W+curb(q),cr=q?Math.cos(c.yaw-q.p.h):1,kl=y=>wegkant&&Math.abs(q.lat+y*cr)>q.W+curb(q)+.05?'grass':c.surf,KS=[kl(-SB),kl(SB)],TS=nat?NAT:SURF,fA=A/S.grip,
      mu=KS.map(n=>TS[n].grip*MU*fA/G),B=KS.map(n=>BAND[n]),achter=brake>.05&&!gas&&U<.6,pw=(1-.32*stuk)*(stuk>.45&&Math.sin(c.t*9.7)+Math.sin(c.t*23.3)>1.45?.25:1),top=S.top*(1-.3*stuk),
      hel=[-(c.gx*sy+c.gz*cy)*G*.9,-(-c.gx*cy+c.gz*sy)*G*.9],n=4,h=dt/n,wk=cl(1-spd/8,0,1)*(gas>.3||achter?1:0)*(!wegkant||c.surf==='grass'||Math.hypot(c.gx,c.gz)>.12?1:0),sper=hb?0:2600,Rb=achter?0:c.rem*15500,Hb=hb?11000:0;let AX=0,AY=0,draai=0;
    for(let z=0;z<n;z++){
      const sp=Math.hypot(U,R),g=mu[0]<mu[1]?mu[1]*G:mu[0]*G;
      // naloop: de voorwielen willen vanzelf de rijrichting in, dat voel je in een echt stuur en het helpt je tegensturen
      const v0=sp>3&&U>1?cl(Math.atan2(R+r*VA,U),-.75,.75):0,vl=Math.sign(v0)*Math.max(0,Math.abs(v0)-B[0][1]*.95)*cl((sp-3)/6,0,1),dw=cl((c.st*(c.st*vl>0?1-.6*Math.min(1,Math.abs(vl)*8):1)+stuk*.05*(c.kant||1))*maxStuur(sp,g,B[0][1])+vl*.8,-.62,.62);c.dl+=(dw-c.dl)*Math.min(1,h*26);
      // motor: koppel per versnelling, begrensd door vermogen
      if(!z&&wk){if(achter?hel[0]>0:hel[0]<0)hel[0]*=1-.8*wk;hel[1]*=1-.6*wk}const gem=(om[0]+om[1]+om[2]+om[3])/4,gt=GEARS[Math.max(1,c.gear)],rn=cl(Math.abs(gem)/gt,0,1.1),kr=(.62+.75*rn-.5*rn*rn)*(rn>1.02?0:1);
      const door=Math.max(0,(om[2]+om[3])/2-Math.max(3,Math.abs(U)));let Fm=achter?-4200*brake*cl((7+U)/2,0,1):c.gp*pw*(.42+.58*Math.max(c.boost,.85*wk))*Math.min(15500,PMAX/(gt*.8))*kr*(c.shift>0?.08:1)*cl(1.25-door/9,.35,1);if(U>top)Fm*=cl(1-(U-top)/5,0,1);
      if(!gas&&!achter)Fm-=cl(gem,-1,1)*(420+90*(7-gt/10)*rn);// afremmen op de motor
      const N0=M*G/4,lx=M*c.ax*HZ/LW/2,ly=M*c.ay*HZ/(2*SB),dr=.12*U*U;let FX=0,FY=0,TZ=0;const cd=Math.cos(c.dl),sd=Math.sin(c.dl),mid=((om[0]+om[1])-(om[2]+om[3]))/2;
      for(let i=0;i<4;i++){const v=i<2,j=i&1,x=v?VA:-AA,y=j?SB:-SB,b=B[j],N=Math.max(0,N0*(v?1.05:.95)+(v?-lx:lx)+(j?-ly:ly)*(v?.48:.52)*1+dr*.25);
        const wx=U-r*y,wy=R+r*x,L=v?wx*cd+wy*sd:wx,D=v?wy*cd-wx*sd:wy,nz=Math.max(Math.abs(L),Math.abs(om[i])*.9,2.6),sx=(om[i]-L)/nz/b[0],st=-D/Math.max(Math.hypot(L,D),2.6)/b[1],q=Math.hypot(sx,st)+1e-6;
        const m=mu[j]*(1.05-.05*N/N0)*(v?.97:1.02),F=m*N*(b[2]+(1-b[2])*2*q/(1+q*q))*(q<1?2*q/(1+q*q)/(b[2]+(1-b[2])*2*q/(1+q*q)):1),fl=F*sx/q,fd=F*st/q;
        const zij=om[i^1]-om[i],Td=Fm*(v?.2:.3)+(v?700:1500)*cl(zij,-3,3)/3+sper*cl(v?-mid:mid,-4,4)/4*.5,J=IW+h*2*m*N/(b[0]*nz);
        let rf=Rb*(v?.31:.19)*(hb&&!v?0:cl(1.15+(sx*b[0]+.1)*3.2,.3,1))+(v?0:Hb/2);om[i]+=h*(Td-fl)/J;const af=rf*h/J;om[i]=Math.abs(om[i])<=af?0:om[i]-Math.sign(om[i])*af;
        const fx=v?fl*cd-fd*sd:fl,fy=v?fl*sd+fd*cd:fd;FX+=fx;FY+=fy;TZ+=x*fy-y*fx}
      let bx=FX/M,by=FY/M;const wr=(S.drag*Math.min(1,sp/8)+.18+sp*sp*.00055)*Math.min(1,sp/2),ux=sp>.01?U/sp:0,uy=sp>.01?R/sp:0;bx-=wr*ux;by-=wr*uy;AX=bx;AY=by;
      {const u=U;U+=(bx+hel[0]+R*r)*h;R+=(by+hel[1]-u*r)*h}gier+=r*h;r+=(TZ/IZ-r*(.7+(hb?0:1.6)*Math.min(1,Math.abs(c.slip))))*h;
      // het gewicht loopt met wat vertraging achter de versnelling aan: tikje rem of gas los en de achterkant wordt licht
      c.ax+=(bx-c.ax)*Math.min(1,h*9);c.ay+=(by-c.ay)*Math.min(1,h*8)}
    // slide vangen: tegensturen trekt de neus duidelijk terug, stuur los doet dat rustig; insturen of handrem houdt de drift juist vast
    if(!hb&&U>2){const sl=Math.atan2(R,U),g=Math.abs(sl),z=Math.sign(sl),tg=Math.max(0,k.steer*z),mee=Math.max(0,-k.steer*z),H=cl((g-.12)/.35,0,1)*(1-.95*mee)*cl((U-2)/6,0,1);
      if(H>0){if(r*z<0)r*=Math.exp(-dt*H*(1.6+3.4*tg));const doel=z*Math.min(2.4,g*(1.5+2.3*tg));if((doel-r)*z>0)r+=(doel-r)*Math.min(1,dt*H*(2+6*tg));const q=dt*H*(.35+1*tg),v0=Math.hypot(U,R);R*=1-q;const v1=Math.hypot(U,R);U+=(v0-v1)*.6}}
    a=AX;c.latA=c.ay;c.gw=cl(c.ax/13,-1,1);
    if(!gas&&!achter&&Math.hypot(U,R)<.3){U=R=r=0;om.fill(0)}
    const w1=cl(Math.max(om[2]-U,om[3]-U,(om[0]+om[1])/2-U)/8-.06,0,1.25);c.spin+=(w1-c.spin)*Math.min(1,dt*12);
  }else{/* in de lucht heb je niets te sturen en geen gas: de auto draait door zoals hij loskwam. Airbrake: rem houdt dat draaien meteen tegen en zet de neus vast */r*=Math.exp(-dt*(brake>.3?16:.7));if(c.strak)c.glijd=0;/* de vaart houdt zijn richting terwijl de auto draait */{const w=r*dt,C=Math.cos(w),D=Math.sin(w),u=U;U=u*C+R*D;R=R*C-u*D}c.latA=0;c.ax*=1-dt*4;c.ay*=1-dt*4;for(let i=0;i<4;i++)om[i]=cl(om[i]+(c.gp*26-c.rem*60)*dt,0,62);c.spin+=(gas*.9-c.spin)*Math.min(1,dt*5)}
  {const sp=Math.hypot(U,R);if(!c.ground)gier=r*dt;c.yaw-=gier;c.w=-r;const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw);if(sp>.02){const vx=sy*U-cy*R,vz=cy*U+sy*R,om0=c.v<0?U<.1:U<-.45*sp;c.v=om0?-sp:sp;c.phi=om0?Math.atan2(-vx,-vz):Math.atan2(vx,vz);c.slip=wrap(c.yaw-c.phi);}else{c.v=0;c.phi=c.yaw;c.slip=0}
   const g=Math.abs(c.slip);c.drift=c.v>6&&g>(c.drift?.12:.19)?-Math.sign(c.slip):0;c.bug=c.drift&&c.v>11&&g>(c.bug?.6:.85)?c.drift:0}
  c.hbWas=hb;c.acc=a;
  c.vy-=G*1.15*dt;c.x+=Math.sin(c.phi)*c.v*dt;c.z+=Math.cos(c.phi)*c.v*dt;c.y+=c.vy*dt;
  for(const e of track.haak?[0]:[0,1.3,-1.3]){const hx=c.x+Math.sin(c.yaw)*e,hz=c.z+Math.cos(c.yaw)*e,RB=e?.88:.95,o=hit&&hit(hx,hz,RB);
  if(o){let nx=hx-o.x,nz=hz-o.z,d=Math.hypot(nx,nz)||1;nx/=d;nz/=d;const push=RB+o.r-d;if(push>0){c.x+=nx*push;c.z+=nz*push}if(gas>.3&&o.r<1.3&&spd<4&&e>=0){const zy=Math.cos(c.yaw)*nx-Math.sin(c.yaw)*nz,s=c.wz=Math.abs(k.steer)>.2?-Math.sign(k.steer):c.t-(c.wt??-9)<1.2&&c.wz?c.wz:zy<0?-1:1;c.wt=c.t;c.x+=Math.cos(c.yaw)*s*2*dt;c.z-=Math.sin(c.yaw)*s*2*dt;c.yaw+=s*.8*dt;c.phi=wrap(c.phi+s*.8*dt)}
    let X=Math.sin(c.phi)*c.v,Z=Math.cos(c.phi)*c.v;const vn=X*nx+Z*nz;if(vn<0){const ve=1+.35*cl((-vn-1.5)/3,0,1),dr=cl((Math.abs(c.v)-1.5)/5,0,1);X-=nx*vn*ve;Z-=nz*vn*ve;const nv=Math.max(0,Math.hypot(X,Z)+vn*.25),sg=c.v<0?-1:1,ph=Math.atan2(X*sg,Z*sg);{const da=wrap(ph-c.phi),k=Math.abs(da)>1.2?0:dr;c.yaw+=cl(da,-.5,.5)*.35*k;c.w=c.w*(1-.4*dr)+cl(da,-.6,.6)*1.6*k}c.phi=Math.hypot(X,Z)>.4?ph:c.yaw;c.v=nv*sg;c.hit=Math.max(c.hit,cl(-vn/16,0,1));c.drift=c.bug=0;c.schuur=Math.min(1,Math.hypot(X,Z)/25);
      if(vn<-1.3){const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),k=cl((-vn-1.3)/19,0,1);c.klap={k,r:o.r,lx:-(nx*fz-nz*fx)*.95,lz:-(nx*fx+nz*fz)*2.2};if(c.dmg<.15&&Math.abs(c.klap.lx)>.05)c.kant=Math.sign(c.klap.lx);c.dmg=Math.min(1,c.dmg+.008+.17*k**1.25)}}}}
  const g=track.ground(c.x,c.z,c.i),e=.7,fx=Math.sin(c.phi),fz=Math.cos(c.phi);
  /* geen klap van een rand: is het aan een kant een opstap in plaats van een helling, dan telt alleen de andere kant */
  const vlak=(a,b)=>{const p=(a-g)/e,m=(g-b)/e,P=Math.abs(p)>1.1,Q=Math.abs(m)>1.1;return P&&Q?0:P?m:Q?p:(p+m)/2},hx=vlak(track.ground(c.x+e,c.z,c.i),track.ground(c.x-e,c.z,c.i)),hz=vlak(track.ground(c.x,c.z+e,c.i),track.ground(c.x,c.z-e,c.i));
  const gv=cl((hx*fx+hz*fz)*c.v,-(track.klim||14),track.klim||14),dy=c.y-g;
  if(dy<=0||(c.ground&&dy<.07&&c.vy-gv<(track.schans?.(c.x,c.z)?.02:c.strak?1.3:.9))){if(!c.ground&&c.air>.12)c.land=cl((gv-c.vy)/7,0,1);c.y=g;c.vy=gv;c.ground=true;c.air=0;c.rijs=gv>.5?(c.rijs||0)+gv*dt:(c.rijs||0)*Math.exp(-dt*10)}else{if(c.ground)c.vy=Math.min(c.vy,track.haak?1+25*(c.rijs||0)**2:2.2+6.5*(c.rijs||0));c.ground=false;c.air+=dt}/* een drempel gooit je minder hoog op dan een schans: de klim ervoor telt */
  // stand van de auto: op de grond volgt hij de helling, in de lucht houdt hij zijn stand en zakt de neus rustig mee met de vliegbaan
  if(c.ground){const m=Math.min(1,dt*(c.landT>0?11:45));c.landT=Math.max(0,(c.landT||0)-dt);c.gx+=(hx-c.gx)*m;c.gz+=(hz-c.gz)*m}
  else{const V=Math.sign(c.v)||1,ax=fx*V,az=fz*V,f=c.gx*ax+c.gz*az,l=c.gx*az-c.gz*ax,/* nosedown als gewone beweging: de voorwielen verliezen het eerst hun steun, dus de auto komt los met een klein beetje draai voorover; daarna houdt hij die vaart, en trekt de wind de neus rustig naar de vliegbaan. Airbrake dempt het draaien */f1=f+(c.nV||0)*dt,l1=l*(1-Math.min(1,dt*1.5));if(!(c.landT>=.3))c.nV=-.1*Math.min(1,Math.abs(c.v)/20);c.landT=.3;c.nV=c.nV||0;c.nV=brake>.3?c.nV*Math.exp(-dt*12):c.nV+((cl(c.vy/Math.max(Math.abs(c.v),8)-.04,-.6,.4)-f)*3.4-c.nV*1.1)*dt;c.gx=f1*ax+l1*az;c.gz=f1*az-l1*ax}
  // versnelling en toerental
  const sp=Math.abs(c.v),wl=(om[0]+om[1]+om[2]+om[3])/4;if(c.v<-.5&&!gas)c.gear=-1;else{if(c.gear<1)c.gear=1;if(c.shift<=0){if(c.gear<6&&wl>GEARS[c.gear]*(c.strak?VT:1)*.96&&sp>GEARS[c.gear]*(c.strak?VT:1)*.7&&gas){c.gear++;c.shift=.13;if(c.boost>.4)c.psst=Math.max(c.psst,c.boost*.45)}else if(c.gear>1&&sp<GEARS[c.gear-1]*(c.strak?VT:1)*.62){c.gear--;c.shift=.09}}}
  const want=cl(Math.abs(wl)/(GEARS[Math.max(1,c.gear)]*(c.strak?VT:1))+(sp<3?gas*.35:0),.14,1);c.rpm+=(want-c.rpm)*Math.min(1,dt*16);
  // carrosserie: overhellen en duiken als veren
  const rT=cl(c.latA*.0052,-.08,.08),pT=cl(-c.ax*.0052,-.065,.065)+c.land*.07;
  c.rollV+=((rT-c.roll)*90-c.rollV*11)*dt;c.roll+=c.rollV*dt;c.pitchV+=((pT-c.pitch)*85-c.pitchV*10)*dt;c.pitch+=c.pitchV*dt;c.t+=dt}
export const PIL={d:6,t:0.55,z:1.14,ff:0.354,yw:0.091,cs:0.2,k:0.85,b:0.5,a:1.213};
export function pilot(c,track,skill=1){const Q=PIL,v=Math.max(0,c.v),T=c.nat?NAT:SURF,g=T[c.surf].grip*MU,p=track.P[Math.min(track.N-1,c.i+1)],L=Q.d+v*Q.t,eh=-wrap(c.phi-p.h),ff=track.P[Math.min(track.N-1,c.i+1+Math.round(v*Q.ff/2))];let brake=0;
  for(let j=1;j<70;j++){const q=track.P[Math.min(track.N-1,c.i+j)],gq=T[q.kind].grip*MU,vm=Math.sqrt(gq*Q.k*skill/Math.max(Math.abs(q.c),.002)),x=c.v-Math.sqrt(vm*vm+2*gq*Q.b*Math.max(0,j-2)*2);if(x>0)brake=Math.max(brake,cl(.25+x*.5,0,1))}
  // route volgen: bocht vooruit lezen, afstand tot het midden en hoek wegwerken, en tegensturen als de achterkant komt
  const lim=.9*g/Math.max(v*v,9),kr=cl(ff.c-2*Q.z*eh/L-cl(c.lat,-4,4)/(L*L),-lim,lim),st=cl((kr*LW*Q.a+kr*v*v/g*.1+(kr*v+(c.w||0))*Q.yw+c.slip*Q.cs*(Math.abs(c.slip)>.1?1:0))/maxStuur(v,g,BAND[c.surf][1]),-1,1);
  return{gas:brake?0:1-Math.min(.9,Math.abs(st)*(c.nat?.6:.4)+Math.max(0,Math.abs(c.slip)-.08)*3+.5*Math.min(1,c.spin)),brake,hand:false,steer:st}}
export function simulate(track,start,finish,skill,nat=0){const c=Object.assign(newCar(track,start),{nat}),rec=[];let f=0,ml=0;while(c.i<finish&&c.t<600){step(c,pilot(c,track,skill),1/120,track,null);ml=Math.max(ml,Math.abs(c.lat));if(f++%6===0)rec.push(snap(c))}return{time:c.t,rec,maxLat:ml,end:c.i}}
const r=x=>Math.round(x*1000)/1000;
export const snap=c=>[r(c.x),r(c.y),r(c.z),r(c.yaw),r(c.v),r(c.st),r(c.roll),r(c.pitch),r(c.gx),r(c.gz),r(c.rpm),c.gear,(c.drift?1:0)|(c.bug?2:0)|(c.ground?4:0),c.i,r(c.boost),r(c.spin),r(c.dl/.5)];
