// Gedeelde baan- en terreinlogica. x = oost, z = zuid, y = omhoog, meters.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// Echt maaiveld (AHN, raster van 8 m, vloeiend via een B-spline) plus kleine golven voor wat leven in de weg.
let HT=null;const bs=t=>{const u=1-t;return[u*u*u/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6]};
export function base(x,z){let y=.2*Math.sin(x*.043+z*.031)+.13*Math.sin(z*.083-x*.057)+.05*Math.sin(x*.171+z*.147);if(!HT)return y;
  const u=cl((x-HT.x0)/HT.step,0,HT.nx-1),v=cl((z-HT.z0)/HT.step,0,HT.nz-1),a=Math.floor(u),b=Math.floor(v),A=bs(u-a),B=bs(v-b);
  for(let j=0;j<4;j++){const r=cl(b+j-1,0,HT.nz-1)*HT.nx;let q=0;for(let i=0;i<4;i++)q+=A[i]*HT.cm[r+cl(a+i-1,0,HT.nx-1)];y+=q*B[j]*.01}return y}
export function makeTrack(map){
  HT=map.height||null;
  // strengen = losse wegen achter elkaar in dezelfde lijst (keuzeroutes); zonder strengen is alles een doorlopende weg
  const R=map.route,N=R.length,STR=map.strengen||null,HEEL=[0,N-1],streng=i=>STR?STR.find(q=>i<=q[1])||STR.at(-1):HEEL,P=R.map(([x,z],i)=>{const[s0,s1]=streng(i),a=R[Math.max(s0,i-1)],b=R[Math.min(s1,i+1)];return{x,z,h:Math.atan2(b[0]-a[0],b[1]-a[1])}});
  P.forEach((p,i)=>{const[s0,s1]=streng(i),a=P[Math.max(s0,i-3)],b=P[Math.min(s1,i+3)],d=Math.atan2(Math.sin(b.h-a.h),Math.cos(b.h-a.h));p.c=-d/12;// + = rechtsaf
    const z=map.zones.filter(q=>q.i<=i).at(-1);p.kind=z.k;p.road=z.n;p.w=z.w||(z.k==='dirt'?2.9:3.3);p.y=base(p.x,p.z)});
  P.forEach((p,i)=>{let s=0;for(let j=-5;j<=5;j++)s+=P[Math.min(N-1,Math.max(0,i+j))].kind==='yard';p.yd=s/11});// 1 = op het erf: vlak, zonder berm en greppel
  P.forEach((p,i)=>{const[s0,s1]=streng(i);let s=0,n=0;for(let j=Math.max(s0,i-8);j<=Math.min(s1,i+8);j++){s+=P[j].w;n++}p.W=s/n});// W = halve wegbreedte
  const[n0,n1]=map.provinciaal||[1e9,-1];P.forEach((p,i)=>{p.nb=sm(n0-7,n0+2,i)*(1-sm(n1-2,n1+7,i));p.nw=i>=n0&&i<=n1?1:0;// nb = provinciale weg: vlakke berm met fietspad
    p.dam=[0,1].map(s=>{let q=0;if(map.dam)for(let j=-3;j<=3;j++)q+=+map.dam[s][cl(i+j,0,N-1)];return Math.min(1,q/4)})});// dam = inrit of zijweg: geen greppel
  P.forEach(p=>p.kp=0);for(const[a,b]of map.kruispunt||[]){for(let i=a;i<=b;i++)P[i].kp=1;for(let i=Math.max(0,a-5);i<=Math.min(N-1,b+5);i++){const t=Math.min(1,(5-Math.max(a-i,i-b,0))/5);P[i].dam=P[i].dam.map(d=>Math.max(d,t))}}// kp = kruising: de echte wegen liggen er los overheen
  const C=24,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const k=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(k)?H.get(k).push(i):H.set(k,[i])});
  // dichtstbijzijnde wegpunt; hint = vorige index (snel). null als verder dan ~48 m
  // elke echte weg op de kaart: soort wegdek op een plek, of null
  const WS=16,wh=new Map,WR={primary:3.85,tertiary:2.8,unclassified:2.2,residential:2.2,service:1.8,track:1.5,cycleway:1.2};for(const r of map.roads||[]){const w=r.t==='primary'?3.85:r.w||WR[r.t];if(!w)continue;const k=r.t==='track'?'dirt':/Muizengat/.test(r.n)?'brick':'asphalt';for(let i=1;i<r.g.length;i++){const[a,b]=[r.g[i-1],r.g[i]],s=[a[0],a[1],b[0]-a[0],b[1]-a[1],w,k,r];for(let x=Math.floor((Math.min(a[0],b[0])-5)/WS);x<=Math.floor((Math.max(a[0],b[0])+5)/WS);x++)for(let z=Math.floor((Math.min(a[1],b[1])-5)/WS);z<=Math.floor((Math.max(a[1],b[1])+5)/WS);z++){const c=key(x,z);wh.has(c)?wh.get(c).push(s):wh.set(c,[s])}}}
  function weg(x,z,m=0){for(const s of wh.get(key(Math.floor(x/WS),Math.floor(z/WS)))||[]){const t=cl(((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1),0,1);if(hyp(s[0]+s[2]*t-x,s[1]+s[3]*t-z)<s[4]+m)return s[5]}return null}
  // straat waar je echt op rijdt (ook zijwegen); {n,t} of null
  function straat(x,z){let b=null,bd=9;for(const s of wh.get(key(Math.floor(x/WS),Math.floor(z/WS)))||[]){const t=cl(((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1),0,1),d=hyp(s[0]+s[2]*t-x,s[1]+s[3]*t-z)-s[4]+(s[6].n?0:.6);if(d<.8&&d<bd){bd=d;b=s[6]}}return b&&{n:b.n||'',t:b.t}}
  // bij keuzeroutes: naast de eigen weg telt de weg waarvan de rand het dichtst bij is
  function dichtbij(x,z,hint){if(hint>=0){let b=-1,bd=900;for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++){const u=P[i].x-x,v=P[i].z-z,d=u*u+v*v;if(d<bd){bd=d;b=i}}if(b>=0){const q=pack(b,x,z);if(Math.abs(q.lat)<=q.W+.3&&Math.abs(q.al)<=2.2)return q}}
    let b=-1,bd=1e9;const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const k of H.get(key(i,j))||[]){const u=P[k].x-x,v=P[k].z-z,d=Math.sqrt(u*u+v*v)-P[k].W;if(d<bd){bd=d;b=k}}return b<0?null:pack(b,x,z)}
  function nearest(x,z,hint=-1){if(STR)return dichtbij(x,z,hint);let b=-1,bd=1e9;const t=i=>{const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<bd){bd=d;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)t(i);if(bd<900)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const k of H.get(key(i,j))||[])t(k);return b<0?null:pack(b,x,z)}
  function pack(i,x,z){const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}}// lat + = rechts
  // hoogte van de grond, inclusief berm en greppel langs de route
  function ground(x,z,hint=-1){const q=nearest(x,z,hint);const dg=sloten?dig(x,z):0;if(!q)return base(x,z)+.12-dg;
    const d=hyp(q.lat,Math.max(0,Math.abs(q.al)-2)),p=q.p,a=profile(d,q.W),dm=p.dam[q.lat>0?1:0],b=dm?a+(vlakP(d,q.W)-a)*dm:a,c=p.nb?b+(breed(d,q.W)-b)*p.nb:b;return base(x,z)+c*(1-p.yd)-(dg?dg*sm(q.W+.6,q.W+2,d):0)}
  const vlakP=(d,W)=>d<W?-.04*(d/W)**2:-.04+.16*sm(W+2.6,W+4.6,d),breed=(d,W)=>d<W?-.05*(d/W)**2:-.05-.05*sm(W+.2,W+2,d)+.22*sm(10.6,13.4,d);
  // echte sloten: uitgegraven langs de omtrek van de kaart
  const sloten=map.sloot?.length?new Map:null,SC=6;if(sloten)for(const g of map.sloot){const xs=g.map(p=>p[0]),zs=g.map(p=>p[1]);for(let a=Math.floor((Math.min(...xs)-1)/SC);a<=Math.floor((Math.max(...xs)+1)/SC);a++)for(let b=Math.floor((Math.min(...zs)-1)/SC);b<=Math.floor((Math.max(...zs)+1)/SC);b++){if(rand(g,(a+.5)*SC,(b+.5)*SC)>-SC){const k=key(a,b);sloten.has(k)?sloten.get(k).push(g):sloten.set(k,[g])}}}
  function rand(g,x,z){let o=false,m=1e9;for(let i=0,j=g.length-1;i<g.length;j=i++){const a=g[i],b=g[j],ux=b[0]-a[0],uz=b[1]-a[1],t=cl(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1);m=Math.min(m,hyp(a[0]+ux*t-x,a[1]+uz*t-z));if((a[1]>z)!==(b[1]>z)&&x<ux*(z-a[1])/uz+a[0])o=!o}return o?m:-m}
  function dig(x,z){let d=0;for(const g of sloten?.get(key(Math.floor(x/SC),Math.floor(z/SC)))||[])d=Math.max(d,.95*sm(-.6,.9,rand(g,x,z)));return d}
  // waar een echte sloot ligt komt geen nagemaakte greppel
  if(sloten){const d=P.map(p=>[-1,1].map(s=>[2.4,3.2,4,4.8].some(l=>dig(p.x-Math.cos(p.h)*s*(p.W+l),p.z+Math.sin(p.h)*s*(p.W+l))>.3)?1:0));P.forEach((p,i)=>{for(const s of[0,1]){let q=0;for(let j=-3;j<=3;j++)q+=d[cl(i+j,0,N-1)][s];p.dam[s]=Math.max(p.dam[s],Math.min(1,q/4))}})}
  const natbij=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(sloten?.has(key(Math.floor(x/SC)+a,Math.floor(z/SC)+b)))return true;return false};
  const profile=(d,W)=>d<W?-.04*(d/W)**2:-.04-.38*sm(W+.9,W+2.2,d)+.54*sm(W+2.8,W+4.6,d);
  // halve breedte van een weg zoals hij getekend is; null = geen rijweg
  const breed2=r=>r.t==='path'?null:r.t==='primary'?3.85:Math.max(r.w||WR[r.t]||0,/Hoogstraat/.test(r.n)&&r.t!=='track'?2.95:/unclassified|tertiary/.test(r.t)?2.45:0)||null;
  // punt dat op een weg valt naar de berm schuiven
  function vanWeg(x,z,m){for(const s of wh.get(key(Math.floor(x/WS),Math.floor(z/WS)))||[]){const w=breed2(s[6])+m,t=cl(((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1),0,1);let u=x-s[0]-s[2]*t,v=z-s[1]-s[3]*t,d=hyp(u,v);if(d<w){if(d<.05){u=-s[3];v=s[2];d=hyp(u,v)||1}x=s[0]+s[2]*t+u/d*w;z=s[1]+s[3]*t+v/d*w}}return[x,z]}
  // resterende meters tot de finish over het net, en per streng het punt waar hij op een andere uitkomt
  let rest=null,vervolg=null;if(STR){rest=new Float64Array(N);vervolg=[];const F=map.finish,L=STR.length-1,klaar=[L];for(let i=STR[L][0];i<=STR[L][1];i++)rest[i]=Math.max(0,F-i)*2;for(let k=0;k<L;k++){const[a,e]=STR[k];let b=-1,bd=1e9;for(const q of klaar)for(let i=STR[q][0];i<=STR[q][1];i++){const d=hyp(P[i].x-P[e].x,P[i].z-P[e].z);if(d<bd){bd=d;b=i}}vervolg[k]=b;for(let i=a;i<=e;i++)rest[i]=(e-i)*2+rest[b];klaar.push(k)}}
  return{strengen:STR,streng,rest,vervolg,breed:breed2,vanWeg,P,N,step:2,nearest,weg,straat,ground,dig,natbij,base,profile,map,length:(N-1)*2}}
