// Baan "Psies Psas": opgebouwd uit stroken (recht of cirkelboog) op de plekken uit de aangeleverde kaart, 1 op 1 in meters. Zelfde interface als track.js.
// x = oost, z = zuid, y = omhoog. Per strook: s = meters vooruit, l = meters naar rechts van het hart.
const PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const START=9,HB=14,KANTEL=.268;// halve wegbreedte; schuine wegdelen hellen 15 graden
// water: [x0,z0,x1,z1,waterhoogte,randhoogte]
export const PLAS1=[706,470,831,928,21.8,23],PLAS2=[840,388,1000,516,23,26],GRAS=10;
// heuvels lopen vanaf de rand van deze vlakken omlaag; de letters zeggen aan welke kanten
const HEUVEL=[[...PLAS1.slice(0,4),23,'wozn'],[...PLAS2.slice(0,4),26,'wozn'],[626,366,706,622,23,'wz']];
// kwartpijp: vanaf z0 over straal R omhoog; tot `kap` is het gewoon een helling, daarboven een wand. poort = de liggende finishpoort erboven
export const PIJP={x0:650,x1:658,z0:310,y:23,R:24,kap:16,poort:[639,332,671,340,117]};
export const pijpY=z=>PIJP.y+PIJP.R-Math.sqrt(Math.max(0,PIJP.R**2-cl(z-PIJP.z0,0,PIJP.R)**2)),// hoogte van de ronding
  vlakY=(q,z)=>q[5]==='pijp'?pijpY(z):q[4];
const terug=t=>t*KANTEL;
// ---- de weg, in rijvolgorde ----
// x,z,h = begin; R = straal (+ = rechtsaf), L = lengte, hb = halve breedte, mid = hart van een smalle strook naast het hart van de weg,
// o = plek van de rijlijn naast het hart aan begin en eind, y(s,l) = hoogte, k = ondergrond, st = uiterlijk, vol = tot de grond toe dicht
const Q=PI/2,ZN=.6435,XN=.9273;
const ROUTE=[
  {n:'Startplatform',x:784,z:736,h:0,L:32,y:()=>34,k:'asphalt',st:'tech'},
  {n:'Startplatform',x:784,z:768,h:0,L:64,o:[0,-10],y:s=>mix(34,26,sm(0,32,s)),k:'asphalt',st:'tech'},
  {n:'Eerste brug',x:784,z:832,h:0,L:64,hb:4.5,mid:-10,o:[-10,-10],y:()=>26,k:'asphalt',st:'brug'},
  {n:'Sneeuwbocht',x:784,z:896,h:0,R:16,L:16*Q,o:[-10,-10],y:()=>26,k:'dirt',st:'sneeuw'},
  {n:'Sneeuwbocht',x:768,z:912,h:-Q,R:48,L:48*Q,o:[-10,9],y:()=>26,k:'dirt',st:'sneeuw'},
  {n:'Sneeuwbocht',x:720,z:864,h:-PI,L:64,o:[9,9],y:()=>26,k:'dirt',st:'sneeuw'},
  {n:'Tweede brug',x:720,z:800,h:-PI,L:62,hb:4.5,mid:9,o:[9,9],y:()=>26,k:'asphalt',st:'brug'},
  {n:'Zandslinger',x:729,z:738,h:-PI,R:80,L:80*ZN,y:()=>26,k:'dirt',st:'zand'},
  {n:'Zandslinger',x:745,z:690,h:-PI-ZN,R:-80,L:80*ZN,y:()=>26,k:'dirt',st:'zand'},
  {n:'De Afloper',x:761,z:642,h:-PI,L:32,y:(s,l)=>26+sm(0,32,s)*terug(HB+l),k:'dirt',st:'zand',tilt:1},
  {n:'De Afloper',x:761,z:610,h:-PI,L:32,y:(s,l)=>26+terug(HB+l),k:'dirt',st:'zand',tilt:1,ruw:4},
  {n:'De Afloper',x:761,z:578,h:-PI,R:80,L:80*Q,y:(s,l)=>26+terug(HB+l),k:'dirt',st:'zand',tilt:1},
  {n:'De Afloper',x:841,z:498,h:Q,L:32,y:(s,l)=>26+terug(HB+l),k:'dirt',st:'zand',tilt:1},
  {n:'De Waterlus',x:873,z:498,h:Q,L:54,water:1},
  {n:'De Waterlus',x:927,z:498,h:Q,R:-39,L:39*PI,water:1},
  {n:'De Waterlus',x:927,z:420,h:-Q,L:85,water:1},
  {n:'De Lange Rechtse',x:842,z:420,h:-Q,L:32,y:()=>23,k:'brick',st:'ruw',vol:1,ruw:4},
  {n:'De Lange Rechtse',x:810,z:420,h:-Q,R:48,L:48*PI,o:[0,6],y:()=>23,k:'brick',st:'ruw',vol:1},
  // de schuine opgang: rechts laag, links 8 m hoger, over 64 m naar vlak. Links staat hij op de kaart met een wand; hier loopt hij in 18 m op
  {n:'De Schuine',x:810,z:324,h:Q,L:64,o:[6,0],y:(s,l)=>mix(23,23+(1-sm(6,64,s))*terug(Math.min(HB-l,20)),sm(0,18,s)),k:'asphalt',st:'tech',vol:1,tilt:1},
  {n:'De Scherpe S',x:874,z:324,h:Q,L:32,y:()=>23,k:'asphalt',st:'tech',vol:1},
  {n:'De Scherpe S',x:906,z:324,h:Q,R:-16,L:16*Q,y:()=>23,k:'asphalt',st:'tech',vol:1},
  {n:'De Scherpe S',x:922,z:308,h:PI,R:40,L:40*XN,y:()=>23,k:'asphalt',st:'tech',vol:1},
  {n:'De Scherpe S',x:938,z:276,h:PI-XN,R:-40,L:40*XN,y:()=>23,k:'asphalt',st:'tech',vol:1},
  {n:'De Scherpe S',x:954,z:244,h:PI,R:-16,L:16*Q,y:()=>23,k:'asphalt',st:'tech',vol:1},
  // links 8 m omlaag, wissel naar rechts omlaag, en weer vlak
  {n:'De Wissel',x:938,z:228,h:-Q,L:64,y:(s,l)=>23-sm(0,64,s)*terug(HB-l),k:'asphalt',st:'tech',vol:1,tilt:1},
  {n:'De Wissel',x:874,z:228,h:-Q,L:32,y:(s,l)=>{const u=sm(0,32,s);return 23-(1-u)*terug(HB-l)-u*terug(HB+l)},k:'asphalt',st:'tech',vol:1,tilt:1},
  {n:'De Wissel',x:842,z:228,h:-Q,L:32,y:(s,l)=>23-(1-sm(0,32,s))*terug(HB+l),k:'asphalt',st:'tech',vol:1,tilt:1},
  {n:'Hoge baan',x:810,z:228,h:-Q,L:32,y:()=>23,k:'asphalt',st:'tech',vol:1},
  {n:'Hoge baan',x:778,z:228,h:-Q,L:32,o:[0,2],y:()=>23,k:'asphalt',st:'tech',vol:1,ruw:4},
  // het podium: lange linkse met opstaande buitenrand, dan de smalle laan naar de finish
  {n:'Podiumbocht',x:746,z:226,h:-Q,R:-84,L:84*Q,hb:12,o:[0,-4],y:(s,l)=>23+.04*Math.max(0,l-7)**2*(1-sm(80,122,s)),k:'asphalt',st:'podium'},
  {n:'Finishlaan',x:662,z:310,h:0,L:312,o:s=>-4*(1-sm(24,80,s)),hb:s=>mix(12,6,sm(26,72,s)),y:()=>23,k:'asphalt',st:'podium',vol:1},
  // rechts in de uitgang van de podiumbocht: een kwartpijp, straal 24, die recht omhoog wijst naar de hoge poort. Zij telt niet mee in de rijlijn
  {n:'Kwartpijp',x:654,z:310,h:0,L:PIJP.kap,hb:4,y:s=>PIJP.y+PIJP.R-Math.sqrt(PIJP.R**2-s*s),k:'asphalt',st:'pijp',vol:1,los:1},
  {n:'Uitloop',x:662,z:622,h:0,L:78,uit:1}];
// ---- vlakken naast de weg waar je ook op kunt rijden: [x0,z0,x1,z1,hoogte,soort] ----
export const VLAK=[[626,366,656,622,23,'gras'],[668,430,706,622,23,'gras'],[626,270,656,366,21,'beton'],[668,302,690,430,21,'beton'],[650,326,658,334,47,'pijp'],
  [816,433,848,485,26,'steen'],[840,484,872,512,25.7,'beton']];
const STROOK=ROUTE.filter(p=>p.y);
for(const p of ROUTE){p.hb??=HB;p.mid??=0;p.o??=[0,0];p.O=typeof p.o==='function'?p.o:s=>mix(p.o[0],p.o[1],sm(0,p.L,s));p.fx=Math.sin(p.h);p.fz=Math.cos(p.h);if(p.R){p.cx=p.x-Math.cos(p.h)*p.R;p.cz=p.z+Math.sin(p.h)*p.R}
  p.B=s=>typeof p.hb==='number'?p.hb:p.hb(s);const m=typeof p.hb==='number'?p.hb:p.hb(0);
  // plek van (s,l) en andersom
  p.op=p.R?(s,l)=>{const h=p.h-s/p.R,r=p.R-l;return[p.cx+Math.cos(h)*r,p.cz-Math.sin(h)*r,h]}:(s,l)=>[p.x+p.fx*s-p.fz*l,p.z+p.fz*s+p.fx*l,p.h];
  p.loc=p.R?(x,z)=>{const vx=x-p.cx,vz=z-p.cz,r=Math.hypot(vx,vz),g=Math.sign(p.R);let a=wr(p.h-Math.atan2(-vz*g,vx*g))*g;if(a<-.6)a+=2*PI;return[a*Math.abs(p.R),p.R-r*g]}:(x,z)=>{const a=x-p.x,b=z-p.z;return[a*p.fx+b*p.fz,-a*p.fz+b*p.fx]};
  let b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<=16;i++)for(const l of[p.mid-m,p.mid+m]){const[x,z]=p.op(p.L*i/16,l);b=[Math.min(b[0],x),Math.min(b[1],z),Math.max(b[2],x),Math.max(b[3],z)]}p.bb=[b[0]-2,b[1]-2,b[2]+2,b[3]+2]}
export function maakPsas(){
  // ---- rijlijn: dicht bemonsteren, knikken gladstrijken, om de 2 m een punt ----
  let D=[];for(const p of ROUTE){if(p.los)continue;const n=Math.round(p.L/.25);for(let i=0;i<n;i++){const s=(i+.5)/n*p.L,l=p.O(s),[x,z]=p.op(s,l);D.push([x,z,p,s])}}
  for(let q=0;q<2;q++){const r=12,n=D.length;D=D.map((d,i)=>{const m=Math.min(r,i,n-1-i);let x=0,z=0;for(let j=i-m;j<=i+m;j++){x+=D[j][0];z+=D[j][1]}return[x/(2*m+1),z/(2*m+1),d[2],d[3]]})}
  const P=[];{let v=0,w=0;for(let i=0;i<D.length;i++){if(i)v+=Math.hypot(D[i][0]-D[i-1][0],D[i][1]-D[i-1][1]);if(v>=w){P.push({x:D[i][0],z:D[i][1],q:D[i][2]});w+=2}}}
  const N=P.length,at=i=>P[cl(i,0,N-1)];
  // ---- hoogte van alles wat vastligt ----
  const buitenaf=(q,x,z)=>[Math.max(q[0]-x,0,x-q[2]),Math.max(q[1]-z,0,z-q[3])],in_=(q,x,z)=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3];
  const inham=(x,z)=>cl(Math.max(x-846,Math.abs(z-420)-15)/7,0,1);// 0 = vlakke uitrit uit het water
  function terrein(x,z){if(in_(PLAS1,x,z)){const e=Math.min(x-706,831-x,z-470,928-z);return PLAS1[4]+(e<7?1.2*(1-e/7):0)}
    if(in_(PLAS2,x,z)){const e=Math.min(x-840,1000-x,z-388,516-z);return e<7?23+3*(1-e/7)*inham(x,z):23}
    let y=GRAS;for(const q of HEUVEL){const[a,b]=buitenaf(q,x,z),k=q[5];if(!a&&!b||x<q[0]&&!k.includes('w')||x>q[2]&&!k.includes('o')||z<q[1]&&!k.includes('n'))continue;y=Math.max(y,q[4]-.5*Math.max(0,Math.hypot(a,b)-3.3))}
    return x>805&&x<=840&&Math.abs(z-420)<26?Math.min(y,22+Math.max(0,Math.abs(z-420)-16)*.45):y}// inham voor de weg uit het water
  // hoogste vlak op deze plek dat niet boven `max` ligt; null = geen
  function dek(x,z,max=1e9,plat=true){let y=-1e9;for(const p of STROOK){const b=p.bb;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;const[s,l]=p.loc(x,z);if(s<-.02||s>p.L+.02||Math.abs(l-p.mid)>p.B(cl(s,0,p.L))+.05)continue;const v=p.y(cl(s,0,p.L),l);if(v>y&&v<=max)y=v}
    if(plat)for(const q of VLAK)if(x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3]){const h=vlakY(q,z);if(h>y&&h<=max)y=h}return y>-1e8?y:null}
  const hoogte=(x,z)=>{const d=dek(x,z),t=terrein(x,z);return d===null?t:Math.max(d,t)};
  let S0=0;P.forEach((p,i)=>{const a=at(i-1),b=at(i+1),q=p.q;p.i=i;p.h=Math.atan2(b.x-a.x,b.z-a.z);p.road=q.n;p.gat=0;p.nat=q.water?1:0;
    p.y=q.water?PLAS2[4]:q.uit?terrein(p.x,p.z):hoogte(p.x,p.z);p.kind=q.k||(q.water?'dirt':'grass');
    p.W=p.w=q.st==='brug'?4.5:q.st==='podium'?7:q.water?HB:q.ruw?HB-q.ruw:q.uit?HB:HB-1;p.E=q.st==='brug'||q.ruw||q.st==='podium'?p.W:HB;
    p.t=0;p.yd=p.nb=p.nw=p.bt=0;p.kp=1;p.dam=[1,1];p.B=[0,0];p.wal=[0,0]});
  // de smalle laan: halve breedte volgt de strook
  P.forEach(p=>{if(p.q.n==='Finishlaan'){const[s]=p.q.loc(p.x,p.z);p.W=p.w=p.E=s<30?6:Math.max(4,Math.min(7,p.q.B(cl(s,0,312))-Math.abs(p.q.loc(p.x,p.z)[1]-p.q.mid)))}});
  // rijdt de lijn naast het hart, dan reikt de weg aan die kant minder ver (de rest van het wegdek komt uit weg())
  P.forEach(p=>{if(!p.q.y||p.q.n==='Finishlaan')return;const u=Math.abs(p.q.loc(p.x,p.z)[1]-p.q.mid);if(u>.6)p.W=p.w=p.E=Math.max(4,Math.min(p.W,HB-(p.q.ruw||0)-u))});
  P.forEach((p,i)=>{p.v=p.yg=p.y;p.k=0;for(const m of[1,2])p.k-=wr(at(i+m).h-at(i-m).h)/(m*8);p.c=p.k;p.kv=0});
  const bij=f=>P.findIndex(f),UIT=bij(p=>p.q.uit),FIN=UIT-1,naad=[];P.forEach((p,i)=>{if(i&&p.q!==P[i-1].q)naad.push(i)});
  // ---- dichtstbijzijnde punt ----
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){const l=Math.max(0,hint-12),h=Math.min(N-1,hint+24);for(let i=l;i<=h;i++)q(i);if(bd<900&&(b>l||!l)&&(b<h||h===N-1))return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-3;i<=a+3;i++)for(let j=c-3;j<=c+3;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>3600?null:pack(b,x,z)}
  // ---- voor wie rijdt: je rijdt op het hoogste vlak dat niet boven je ligt; wat hoger ligt is een wand of een dak ----
  let cy=1e9,wie=0,onder=false,pijp=null,hoog=false,pt=0,cyV=0,zak=0;const STAP=.9,ZW=9.81*1.15;
  function ground(x,z,hint=-1){const p=P[hint];if(p&&x===p.x&&z===p.z){cy=p.y;onder=hoog=false;pijp=null;return p.y}if(pijp)return GRAS;const t=terrein(x,z),d=dek(x,z,cy+STAP);return d===null||d<t&&t<cy+STAP?t:d}
  function haak(c,dt=0){cy=c.y;if(c.cy!==undefined){zak=Math.max(zak-4*dt,c.vy<-8?Math.min(3,c.vy*c.vy/150):0);cy+=zak}// de brommer veert na een hoge val diep in: het dek blijft dan zijn dek
    if(hoog&&c.i<FIN)c.i=FIN;
    // afsnijden mag: rijd je ergens anders op de baan, dan ga je daar verder
    let q=nearest(c.x,c.z,c.i);if(!q||Math.abs(q.lat)>HB+5){const n=nearest(c.x,c.z);if(n&&(!q||Math.abs(n.i-c.i)>12)){c.i=n.i;q=n}}
    wie=c.i;const p=P[c.i],v=Math.abs(c.v),d=dek(c.x,c.z,cy+STAP);onder=c.y<p.y-1.5&&dek(c.x,c.z,cy+STAP,false)===null;
    // de kwartpijp: vaart wordt hoogte. De auto volgt de ronding tot hij recht omhoog wijst en vliegt dan los (de brommer met zijn eigen vering niet: die botst op de steile kant)
    if(c.t<pt-.5)pijp=null,hoog=false;pt=c.t;if(!pijp&&c.ground&&c.cy===undefined&&c.v>14&&c.x>PIJP.x0+.6&&c.x<PIJP.x1-.6&&c.z>=PIJP.z0&&c.z<PIJP.z0+3&&Math.abs(wr(c.phi))<.35)pijp={a:Math.asin((c.z-PIJP.z0)/PIJP.R),w:c.v,x:c.x};
    if(pijp&&dt){const q=pijp,R=PIJP.R;q.w-=ZW*Math.sin(q.a)*dt;q.a+=q.w/R*dt;const boven=q.a>=Q,sa=Math.sin(Math.min(q.a,Q)),ca=boven?0:Math.cos(q.a);if(q.a<=0){pijp=null;c.v=q.w;c.vy=0}else{
      c.x=q.x;c.z=PIJP.z0+R*sa;c.y=PIJP.y+R*(1-ca);c.phi=c.yaw=0;c.w=0;c.v=boven?1.4:q.w*ca;c.vy=q.w*sa;c.ground=false;c.air=.001;c.gx=0;c.gz=Math.min(2.4,sa/Math.max(ca,.01));cy=c.y;if(boven)pijp=null;return 1}}
    // door de liggende poort in de lucht: ook dat is de finish, zolang je alle checkpoints hebt
    {const[a,b,e,f,y]=PIJP.poort;if(!hoog&&!c.ground&&(cyV-y)*(c.y-y)<=0&&cyV!==c.y&&c.x>a&&c.x<e&&c.z>b-2&&c.z<f+2)hoog=true;cyV=c.y;if(c.ground)hoog=false;if(hoog){c.i=FIN;c.lat=0;onder=false}}
    if(c.ground&&Math.abs(c.y-PLAS2[4])<.4&&in_(PLAS2,c.x,c.z)&&!(d>c.y-.1)){c.v*=1-.09*dt;return .95}// ondiep water remt een beetje
    return p.q.st==='sneeuw'?1:1.12}
  // ---- zichtbare wanden: de dichte zijkanten van de baan en de plateaus ----
  const blok=(x,z,nx,nz,d,r)=>d>=0?{x:x-nx*(d+1),z:z-nz*(d+1),r:1}:{x:x-nx*.01,z:z-nz*.01,r:-d};
  function muur(x,z,r){if(cy>1e8||pijp)return null;let beste=null,bd=r;const kan=(d,y,f)=>{if(d<bd&&y>cy+STAP+.1){bd=d;beste=f}};
    for(const p of STROOK){if(!p.vol)continue;const b=p.bb;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;const[s,l]=p.loc(x,z),B=p.B(cl(s,0,p.L)),ll=l-p.mid,ds=Math.max(-s,s-p.L),dl=Math.abs(ll)-B;if(ds>r||dl>r)continue;
      const sc=cl(s,0,p.L),lc=p.mid+cl(ll,-B,B),y=p.y(sc,lc);
      if(ds<=0&&dl<=0){// er al in: langs de kortste kant eruit
        if(ds>dl){const[a,c]=p.op(s,l),[e,f]=p.op(s+(s<p.L/2?-1:1)*.5,l);kan(ds,y,blok(x,z,(e-a)*2,(f-c)*2,ds))}else{const h=p.op(s,l)[2],m=Math.sign(ll)||1;kan(dl,y,blok(x,z,-Math.cos(h)*m,Math.sin(h)*m,dl))}continue}
      const[a,c]=p.op(sc,lc),d=Math.hypot(x-a,z-c);if(d>1e-6)kan(d,y,blok(x,z,(x-a)/d,(z-c)/d,d))}
    for(const q of VLAK){if(x<q[0]-r||x>q[2]+r||z<q[1]-r||z>q[3]+r)continue;const a=cl(x,q[0],q[2]),c=cl(z,q[1],q[3]),d=Math.hypot(x-a,z-c),y=vlakY(q,x>q[0]&&x<q[2]&&z<q[3]?c+2.5:c);if(d>1e-6){kan(d,y,blok(x,z,(x-a)/d,(z-c)/d,d));continue}
      const e=[x-q[0],q[2]-x,z-q[1],q[3]-z],m=e.indexOf(Math.min(...e));kan(-e[m],y,blok(x,z,m===0?-1:m===1?1:0,m===2?-1:m===3?1:0,-e[m]))}
    return beste}
  // van de baan: je wordt niet teruggezet, het spel zegt alleen dat het kan
  const gevallen=c=>onder&&!!c.ground;
  // andere ondergrond dan die van de rijlijn: overal waar weg ligt houd je grip
  function weg(x,z){const y=cy>1e8?1e9:cy+STAP;for(const p of STROOK){const b=p.bb;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;const[s,l]=p.loc(x,z);if(s<0||s>p.L)continue;const a=Math.abs(l-p.mid),B=p.B(s);if(a>B||p.y(s,l)>y)continue;return p.ruw&&a>B-p.ruw?null:p.k}
    if(in_(PLAS2,x,z)||in_(PLAS1,x,z))return'dirt';for(const q of VLAK)if(q[5]!=='gras'&&x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3]&&vlakY(q,z)<=y)return'yard';return null}
  const wp=(x,z)=>{let b=0,d=1e9;P.forEach((p,i)=>{const e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;b=i}});return b};
  const nt=(a,b,s,g,txt)=>({i:wp(...a),e:wp(...b),s,g,t:'',txt});
  const noten=[nt([794,884],[729,866],1,3,'Rechts, keren'),nt([729,738],[761,642],1,5,'Slinger rechts'),nt([761,580],[840,498],1,4,'Rechts, loopt af naar buiten'),nt([927,498],[927,420],-1,3,'Links keren door het water'),nt([810,420],[808,324],1,3,'Lang rechts'),nt([906,324],[922,309],-1,1,'Scherp links'),nt([924,300],[953,250],1,3,'Rechts'),nt([954,244],[939,228],-1,1,'Scherp links'),nt([746,226],[662,310],-1,4,'Lang links, wordt smal')];
  return{P,N,step:2,// de zes checkpoints van de kaart
    poorten:[wp(794,891),wp(729,802),wp(761,639),wp(966,454),wp(812,324),wp(794,228)],nearest,weg,straat:()=>null,ground,muur,hit:muur,autoY:()=>cy,hoogte,dek,terrein,kruin:(p,l,y)=>y,dig:()=>0,natbij:()=>false,base:terrein,haak,gevallen,onder:()=>onder,klim:45,
    schans:(x,z)=>x>868&&x<880&&z>480&&z<516,noten,map:{},length:(N-1)*2,start:START,fin:FIN,gaten:[],randen:[],stroken:STROOK,route:ROUTE,naad,haakN:()=>1,get wie(){return wie}}}
