// Baan "De Waddenzee": eigen ontwerp. Van de zeedijk af het drooggevallen wad op, over geulen en door de duinen van een eiland.
// Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts. Het water staat op y = 0.
const hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const START=12,DIJK={z:0,top:6.2,half:12},EILAND={x:-6,z:1063,rx:330,rz:190},SCHIP=[940,1020],KLEP=1028,KUIL={s:1690,a:112,b:54,x:0,z:0,h:0};
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht), verkanting als helling
const DEEL=[[290,0,0],[118,75,.12],[330,0,0],[150,-110,.1],[240,0,0],[190,70,.14],[520,0,0],[112,-92,.1],[118,0,0],[160,80,.13],[412,0,0]];
// schansen: plek van de lip in m, lengte van de oploop, hoogte, afstand tot het hart van de landingsbult (0 = vlak landen), hoogte daarvan
export const SPRONG=[[150,24,1.9,0,0],[486,22,1.6,0,0],[1028,14,.75,0,0],[1362,14,1,0,0],[1402,14,1,0,0],[1682,14,1.3,0,0],[1982,22,2,48,1.5],[2298,28,2.5,66,1.9],[2424,28,2.8,70,2.1]];
// geulen: hartlijn als functie, halve breedte en diepte. De eerste loopt oost-west, de tweede noord-zuid
const G1=x=>300+34*Math.sin(x/95+.6)+14*Math.sin(x/37),G2=z=>556+22*Math.sin(z/80+1)+9*Math.sin(z/31);
// afstand tot de hartlijn van de dichtstbijzijnde geul, negatief = erin
export const geul=(x,z)=>Math.min(Math.abs(z-G1(x))*.9-13-4*Math.sin(x/61),z>330?Math.abs(x-G2(z))*.93-11-5*Math.sin(z/47):99);
export function eiland(x,z){const e=hyp((x-EILAND.x)/EILAND.rx,(z-EILAND.z)/EILAND.rz);return 1-sm(.62,1.02,e+.05*Math.sin(x*.03)+.05*Math.sin(z*.041))}
// de Diepe Kuil: een langwerpig gat met een rand van droog zand eromheen. 0 = midden, 1 = waterlijn
export const kuil=(x,z)=>{const dx=x-KUIL.x,dz=z-KUIL.z,s=Math.sin(KUIL.h),c=Math.cos(KUIL.h);return hyp((dx*s+dz*c)/KUIL.a,(dz*s-dx*c)/KUIL.b)};
// het land zonder de weg: wad met banken en prielen, de dijk met de polder erachter, en het eiland met duinen
export function kaal(x,z){
  let y=.3+.17*Math.sin(x*.021+z*.013)+.12*Math.sin(z*.037-x*.011+1)+.07*Math.sin(x*.083+2)*Math.sin(z*.071);
  // ondiepe prielen: slingerende laagtes
  const r=Math.abs(Math.sin(x*.0113+1.3*Math.sin(z*.009))+Math.sin(z*.0147+1.1*Math.sin(x*.0083+2)));y-=.42*(1-sm(.03,.2,r))*sm(60,150,z);
  // zandbanken met de zeehonden
  for(const[a,b,q,h]of[[640,400,75,.8],[-60,560,95,.7],[470,650,48,.6]])y+=h*(1-sm(.35,1,hyp(x-a,(z-b)*1.5)/q));
  y-=1.5*(1-sm(-9,7,geul(x,z)));
  // verderop wordt het zee
  y-=2.2*sm(1250,1500,z)+1.6*sm(1150,1500,x)+1.6*sm(850,1300,-x);
  const e=eiland(x,z);if(e>0){const d=Math.abs(Math.sin(x*.026+Math.sin(z*.019))*Math.sin(z*.033+1.2*Math.sin(x*.015)));y=mix(y,2.1+7.2*d*d+1.1*Math.sin(x*.07)*Math.sin(z*.062),e)}
  // dijk: buitentalud 1:4, binnentalud 1:3, en de kwelder aan de voet
  const b=DIJK.top-Math.max(0,z-DIJK.half)*.25,l=DIJK.top-Math.max(0,-DIJK.half-z)*.33;y+=.5*sm(70,34,z);
  if(z>-DIJK.half)y=Math.max(y,b);else y=Math.max(.9+.2*Math.sin(x*.02)*Math.sin(z*.017),l);
  y=Math.max(-1.7,y);const kr=kuil(x,z);if(kr<1.5){y=mix(Math.max(y,.42),y,sm(1.15,1.5,kr));if(kr<1.04)y=mix(-7.3+.35*Math.sin(x*.21)*Math.sin(z*.17),y,sm(.42,1.04,kr))}return y}
import{tau,niveau as peilOp,zetSchip,DX,DZ,HOOG,SNEL}from'./wad-tij.js';
export function maakWad(){
  const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n),t=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0;t[i]=DEEL[j][2]*Math.sign(DEEL[j][1])}
  const glad=(a,m)=>{const r=Math.round(m/d/2);for(let q=0;q<2;q++){const S=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)S[i+1]=S[i]+a[i];a=Float32Array.from(a,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(S[h]-S[l])/(h-l)})}return a};
  k=glad(k,36);t=glad(t,40);
  let x=0,z=0,h=Math.PI/2;const X=new Float64Array(n),Z=new Float64Array(n),Hh=new Float64Array(n);for(let i=0;i<n;i++){X[i]=x;Z[i]=z;Hh[i]=h;h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  {const i=Math.round(KUIL.s/d);KUIL.x=X[i];KUIL.z=Z[i];KUIL.h=Hh[i]}
  // hoogte: eerst op de dijk, dan met het wad mee net boven het zand; door de geulen heen rijd je door ondiep water
  const KN=[[0,6.45],[500,6.45],[566,.6],[1700,.6]],DUIN=[1930,2230];let y=new Float32Array(n);for(let i=0;i<n;i++){const s=i*d;let j=0;while(j<KN.length-2&&s>=KN[j+1][0])j++;const[a,b]=[KN[j],KN[j+1]],dijk=mix(a[1],b[1],cl((s-a[0])/(b[0]-a[0]),0,1));
    const w=cl(kaal(X[i],Z[i])+.16,-.16,1.1),du=cl(kaal(X[i],Z[i]),1.5,4.4),op=sm(DUIN[0]-40,DUIN[0]+10,s)*(1-sm(DUIN[1]-30,DUIN[1]+40,s));y[i]=s<566?dijk:mix(w,du,op);const q=Math.abs(s-KUIL.s);if(q<140)y[i]=mix(mix(-6.7,.62,cl((q-46)/60,0,1)),y[i],sm(112,140,q));if(s>900&&s<1090)y[i]=s>KLEP?.45:.45+1.95*sm(896,930,s)}
  y=glad(y,22);for(let i=0;i<n;i++){const s=i*d;if(s<470)y[i]=6.45;if(s>=SCHIP[0]&&s<=KLEP)y[i]=2.4}const op=new Float32Array(n);for(const[l,o,u,g,b]of SPRONG)for(let i=0;i<n;i++){const s=i*d;if(s>l-o&&s<=l)op[i]=Math.max(op[i],u*((s-l+o)/o)**1.6);if(g){const e=s-l-g;if(e>-16&&e<34)op[i]=Math.max(op[i],b*(e<0?sm(-16,0,e):1-sm(0,34,e)))}}
  const P=[];for(let i=0;i<n;i+=4)P.push({x:X[i],z:Z[i],h:Hh[i],k:k[i],t:t[i],s:i*d,yg:y[i]+op[i]});
  const N=P.length,at=i=>P[cl(i,0,N-1)],FIN=N-34,ASF=243;
  P.forEach((p,i)=>{p.i=i;p.W=p.w=8;p.kind=i<=ASF?'asphalt':'yard';p.yd=p.nb=p.nw=p.kp=0;p.dam=[1,1];p.v=p.y=p.yg;p.gat=p.bt=0;p.c=p.k/(1+Math.abs(p.t)*2.6);p.wal=[0,0];p.B=[0,0];p.E=p.W+1.6;
    // planken op de schans
    p.pl=SPRONG.some(([l,o])=>i*2>l-Math.min(o-6,16)&&i*2<=l+.1)?1:0;const s=i*2;p.schip=s>=SCHIP[0]&&s<=SCHIP[1]?1:0;if(s>=920&&s<=KLEP)p.pl=p.schip?0:1;if(s>1660&&s<1690)p.pl=0});
  zetSchip(P[490].x,P[490].z,P[490].h);
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)q(i);if(bd<64)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>2500?null:pack(b,x,z)}
  // rijden kan overal: in de geulen sta je op een harde bodem, hooguit een halve meter onder water
  const terrein=(x,z)=>kuil(x,z)<1.04?kaal(x,z):Math.max(-.5,kaal(x,z));
  // hoe diep zit iets onder water? Alleen de Diepe Kuil telt; door de prielen rijd je gewoon heen
  const onderWater=(x,y,z,c)=>{if(c){cy=c.y;rij.x=c.x;rij.z=c.z;rij.y=c.y;rij.v=c.v;rij.h=c.phi;rij.grond=c.ground;rij.n++}if(c)tc=c.t;const w=peilOp(x,z,c?c.t:tijd);return y>w-.5?0:sm(.5,2,w-y)*(kuil(x,z)>1.04?.55:1)};
  // laag water op de weg of het zand, 0 tot 1. Nooit een muur: zie onderwater.js
  let tijd=0,tc=0,fase=0;const ondiep=c=>{const w=peilOp(c.x,c.z,c.t)-c.y;return w<.02||kuil(c.x,c.z)<1.04?0:cl(w/.4,0,1)*(1-sm(.6,1.2,w))};
  // de vloedgolf: k = hoe hard hij tilt, duw = meewerkend deel langs de baan, draai en bocht houden je boven de weg
  const GL={snel:SNEL,n:0,k:0,duw:0,draai:0,bocht:0},golf=c=>{const q=tau(c.x,c.z,c.t);if(q<=0||q>3)return null;const n=peilOp(c.x,c.z,c.t),k=cl(n-HOOG-.2,0,1);if(k<=0||c.y>n+1)return null;GL.n=n;GL.k=k;GL.duw=GL.draai=GL.bocht=0;const w=nearest(c.x,c.z,c.i);if(w&&Math.abs(w.lat)<40){const r=wrap(w.p.h-c.phi);if(Math.cos(r)>.2&&c.v>-1){let kr=.004;for(let j=0;j<60;j+=3)kr=Math.max(kr,Math.abs(P[Math.min(P.length-1,w.p.i+j)].k));GL.snel=Math.min(SNEL,Math.sqrt(7/kr));GL.duw=Math.max(0,DX*Math.sin(w.p.h)+DZ*Math.cos(w.p.h))*k;GL.draai=wrap(r+cl(w.lat*.05,-.4,.4))||1e-6;GL.bocht=-w.p.k}}return GL};
  // tijd zetten voor het beeld; geeft sirene, gerommel en een waarschuwing voor deze plek terug
  const TIJ={sirene:0,rommel:0,roep:''},tij=(t,x,z,live)=>{tijd=t;const q=tau(x,z,t);TIJ.sirene=live&&q>-17&&q<-3?1:0;TIJ.rommel=live?sm(-13,0,q)*(1-sm(3,9,q)):0;TIJ.roep='';const f=q>-17&&q<-2?1:q>=-2&&q<10?2:0;if(f!==fase){if(live&&f===1)TIJ.roep='Het water trekt weg. Er komt een vloedgolf!';if(live&&f===2&&fase===1)TIJ.roep='Vloedgolf! Gas erop!';fase=f}return TIJ};
  // de camera duikt mee als de auto kopje-onder gaat
  const duikCam=(s,y,x,z,hoog)=>{const n=peilOp(s[0],s[2],tijd),k=sm(hoog,hoog+.35,n-s[1]);return k?mix(y,Math.max(hoogte(x,z)+.45,Math.min(y,peilOp(x,z,tijd)-.5)),k):y};
  // afstand tot de weg op een grof raster
  const RR=10,xs=P.map(p=>p.x),zs=P.map(p=>p.z),X0=Math.min(...xs)-300,Z0=Math.min(...zs)-300,nx=Math.ceil((Math.max(...xs)+300-X0)/RR)+1,nz=Math.ceil((Math.max(...zs)+300-Z0)/RR)+1,AF=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=X0+i*RR,b=Z0+j*RR;let m=1e9;for(let q=0;q<N;q+=5){const e=(P[q].x-a)**2+(P[q].z-b)**2;if(e<m)m=e}AF[j*nx+i]=Math.sqrt(m)}
  const wand=(x,z)=>{const u=cl((x-X0)/RR,0,nx-1.001),v=cl((z-Z0)/RR,0,nz-1.001),a=u|0,b=v|0,q=b*nx+a,e=u-a,f=v-b;return mix(mix(AF[q],AF[q+1],e),mix(AF[q+nx],AF[q+nx+1],e),f)};
  const Q={y:0,v:0,t:0,W:0,E:0,bt:0};function tussen(q){const j=cl(q.i+Math.sign(q.al),0,N-1),f=cl(Math.abs(q.al)/2,0,.5),a=q.p,b=P[j];for(const m in Q)Q[m]=a[m]+(b[m]-a[m])*f;return Q}
  const kruin=(p,lat,y)=>{const a=Math.abs(lat);return y-lat*p.t-(a<p.W?.035*(a/p.W)**2:.035+.03*(a-p.W))};
  let druk=1,cy=1e9;const rij={x:0,z:0,y:0,v:0,h:0,n:0,grond:false};
  function hoogte(x,z,hint){const q=nearest(x,z,hint);if(!q)return terrein(x,z);const p=tussen(q),a=Math.abs(q.lat),uit=Math.abs(q.al)>3;if(q.p.schip&&!uit)return a<11.8?kruin(p,Math.sign(q.lat)*Math.min(a,p.W),p.y):terrein(x,z);if(a<p.E&&!uit)return kruin(p,q.lat,p.y);
    // de zijkant loopt als een zandtalud af naar het wad, nergens een rand
    const r=terrein(x,z),y=kruin(p,Math.sign(q.lat)*p.E,p.y),e=hyp(Math.max(0,a-p.E),uit?Math.abs(q.al)-2:0),v=y>r?y-e*.42:y+e*.55,o=y>r?Math.max(r,v):Math.min(r,v),kn=Math.abs(v-r),w=1.1;return kn<w?o+(y>r?1:-1)*(w-kn)**2/(4*w)*sm(0,3,e):o}
  const ground=(x,z,hint=-1)=>hoogte(x,z,hint);
  P.forEach((p,i)=>{const a=at(i-4),b=at(i+4);p.kv=SPRONG.some(([l,o,u,g])=>i*2>l-o-10&&i*2<l+g+44)||i*2>900&&i*2<1060||Math.abs(i*2-KUIL.s)<130?0:(a.y+b.y-2*p.y)/64});
  // de lip van een schans: daar kom je los met precies de helling van de oploop
  const LIPI=new Map(SPRONG.map(([l])=>{const i=Math.round(l/2);return[i,(P[i].y-P[i-1].y)/2]}));
  // haak voor physics.js: druk op de baan bepaalt de grip; aangereden zand houdt beter dan een erf
  function haak(c,dt){
    // de sprongen zijn lang: op een tweewieler houdt de rijder zijn neus in de vliegrichting, tenzij hij zelf een truc doet
    if(c.cy!=null&&!c.ground&&!(c.val>0)&&Math.abs(c.gew)<.3)c.sq+=(12*(Math.atan2(c.vy,Math.max(6,c.v))*.8-c.st2)-5*c.sq)*dt;
    const p=P[c.i],v=Math.abs(c.v),op=Math.abs(c.lat)<p.E;
    if(c.ground&&c.v>8&&op&&Math.cos(c.phi-p.h)>.5)for(const j of[c.i,c.i+1]){if(!LIPI.has(j))continue;const o=P[j],a=(c.x-o.x)*Math.sin(o.h)+(c.z-o.z)*Math.cos(o.h);if(a>-.95&&a<.6){c.ground=false;c.air=.001;c.vy=LIPI.get(j)*v*Math.cos(c.phi-p.h);c.y+=.04}}
    const th=Math.abs(p.t),m=op?(1+v*v*(p.k*Math.sign(p.t||1)*th+p.kv)/9.81)/Math.sqrt(1+th*th):1;druk=cl(m,.75,1.55);return druk*(c.nat?1.12:1)*(op&&p.kind==='yard'?1.18:1)}
  // naast de baan: hard zand rijdt lekker door, gras en vooral water remmen
  const weg=(x,z)=>{if(z<62&&z>-400)return null;{const q=nearest(x,z);if(q?.p.schip&&Math.abs(q.lat)<11.8)return'yard'}if(kuil(x,z)<1.04)return'dirt';const y=terrein(x,z);if(y<-.04||eiland(x,z)>.5)return null;return'dirt'};
  const gr=j=>Math.round(grens[j]/2);
  const NM=[[0,'De zeedijk'],[gr(1),'Dijkbocht'],[gr(2)+10,'Van de dijk af'],[gr(2)+66,'Het eerste priel'],[gr(3)-4,'Mosselbocht'],[gr(4)-4,'Naar de veerboot'],[470,'Veerboot De Slikhapper'],[516,'Over de geul'],[gr(5)-4,'Zeehondenbocht'],[gr(6)-4,'Onder Max door'],[790,'De Diepe Kuil'],[gr(7)-4,'Eilandbocht'],[gr(8)-4,'De duinen'],[gr(9)-4,'Vuurtorenbocht'],[gr(10)-4,'De zandbank']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(j,s,g,txt)=>({i:gr(j)-2,e:gr(j+1)-2,s,g,t:'',txt}),noten=[nt(1,1,4,'Rechts, dan van de dijk af'),nt(3,-1,5,'Lang links'),nt(5,1,4,'Lang rechts, keren'),nt(7,-1,5,'Links, de duinen in'),nt(9,1,4,'Rechts, dan twee grote sprongen')];
  const mid=j=>Math.round((grens[j]+grens[j+1])/4);
  return{P,N,step:2,klim:45,lippen:SPRONG.map(q=>q[0]/2),sprong:SPRONG,onderWater,ondiep,golf,tij,duikCam,niveau:(x,z)=>peilOp(x,z,tijd),nuNiveau:(x,z)=>peilOp(x,z,tc),get tijd(){return tijd},poorten:[mid(1),mid(3),mid(5),mid(7),mid(9)],nearest,weg,straat:()=>null,ground,muur:()=>null,hit:()=>null,autoY:()=>cy,rij,hoogte:(x,z,i=-1)=>hoogte(x,z,i),terrein,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,noten,map:{},length:(N-1)*2,start:START,fin:FIN,asf:ASF,randen:[],wand,grens:grens.map(g=>g/2),haakN:()=>druk}}
