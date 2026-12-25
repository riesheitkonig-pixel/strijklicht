// Vormen van de ondergroei en gereedschap voor takken en bladkaarten; de bomen zelf staan in bomen.js.
import{rng,mix,sm,cl}from'./world-tex.js';import{hoek}from'./twijgen.js';
export const vakUV=i=>{const[x,y]=hoek(i);return[(x+5)/2048,(y+5)/2048,(x+507)/2048,(y+507)/2048]};
export const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export class Geo{constructor(){this.m=[];this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  get k(){return this.p.length/3}
  // mid = hart van de bladkaart waar het punt bij hoort (hout: het punt zelf); de schaders zetten elke kaart als geheel op zijn plek
  v(p,n,u,v,c,mid=p){this.m.push(...mid);this.p.push(...p);this.n.push(...n);this.u.push(u,v);this.c.push(...c)}
  quad(a,b,c,d){this.i.push(a,b,c,a,c,d)}
  tube(P,R,sides,ru,sv,col,cap=false){const s0=this.k;let vl=0;P.forEach((p,j)=>{const t=norm(sub(P[Math.min(P.length-1,j+1)],P[Math.max(0,j-1)])),a=norm(cross(Math.abs(t[1])<.9?V(0,1,0):V(1,0,0),t)),b=cross(t,a);if(j)vl+=Math.hypot(...sub(p,P[j-1]));const c=typeof col==='function'?col(j/(P.length-1)):col;
      for(let k=0;k<=sides;k++){const f=k/sides*6.2832,n=add([a[0]*Math.cos(f),a[1]*Math.cos(f),a[2]*Math.cos(f)],b,Math.sin(f));this.v(add(p,n,R[j]),n,k/sides*ru,vl*sv,c)}});
    const w=sides+1;for(let j=0;j<P.length-1;j++)for(let k=0;k<sides;k++){const a=s0+j*w+k;this.i.push(a,a+1,a+w,a+1,a+w+1,a+w)}}
  // takkaart: o = voet, up/side = eenheidsvectoren, rect = [u0,v0,u1,v1] met v0 boven; nf(p) = normaal, cf(p) = kleur
  card(o,up,side,w,h,[u0,v0,u1,v1],nf,cf,fold=.0,bend=0){const n=norm(cross(side,up)),s=this.k,mid=add(o,up,h*.5),cols=fold?[0,.5,1]:[0,1],rows=bend?[0,.5,1]:[0,1];
    for(const r of rows)for(const c of cols){let p=add(add(o,up,h*r),side,w*(c-.5));if(fold&&c===.5)p=add(p,n,w*fold);if(bend)p=add(p,V(0,-1,0),bend*h*r*r);this.v(p,nf(p),mix(u0,u1,c),mix(v1,v0,r),cf(p),mid)}
    const m=cols.length;for(let r=0;r<rows.length-1;r++)for(let c=0;c<m-1;c++){const a=s+r*m+c;this.quad(a,a+1,a+m+1,a+m)}}
  build(T){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aMid',new T.Float32BufferAttribute(this.m,3));g.setIndex(this.i);return g}}
const jit=(nf,r,k=.45)=>{const j=rdir(r);return p=>norm(add(nf(p),j,k))};
export const E=.004,CELL=i=>[(i&1)*.5+E,(i>>1)*.5+E,(i&1)*.5+.5-E,(i>>1)*.5+.5-E],rdir=r=>{const a=r()*6.283,z=r()*2-1,s=Math.sqrt(1-z*z);return[Math.cos(a)*s,z,Math.sin(a)*s]};
export const perp=(d,r)=>norm(cross(d,rdir(r)));
const U=(x,y,w,h)=>[x/2048+.002,y/1024+.002,(x+w)/2048-.002,(y+h)/1024-.002];
export function under(T){const up=()=>V(0,1,0),out={};
  const tuft=(rect,w,h,n,seed,dark=.68)=>{const g=new Geo,r=rng(seed);for(let k=0;k<n;k++){const a=k/n*3.1416+r()*.5,s=V(Math.cos(a),0,Math.sin(a)),l=norm(V(s[2]*(r()-.5)*.5,1,-s[0]*(r()-.5)*.5));g.card(V((r()-.5)*.2,-.03,(r()-.5)*.2),l,s,w,h,rect,()=>norm(V(s[2]*.25*(k&1?1:-1),1,-s[0]*.25*(k&1?1:-1))),p=>{const c=mix(dark,1.05,cl(p[1]/h*1.8));return[c,c,c]})}return g.build(T)};
  out.grass=tuft(U(0,0,1024,512),.6,.3,3,1);out.tall=tuft(U(0,538,1024,486),1.0,.7,2,2);out.maize=tuft(U(1536,512,512,512),1.5,2.35,2,3,.35);
  {const g=new Geo,r=rng(5);for(let k=0;k<11;k++){const a=k/11*6.283+r()*.4,L=.72+r()*.32,e=.75+r()*.5,d=norm(V(Math.cos(a),e,Math.sin(a)));g.card(V(Math.cos(a)*.03,-.02,Math.sin(a)*.03),d,V(-Math.sin(a),0,Math.cos(a)),L*.29,L,U(r()<.75?1032:1288,4,240,1016),p=>norm(V(p[0]*.6,1,p[2]*.6)),p=>{const c=mix(.4,1.08,cl(Math.hypot(p[0],p[2])*1.7));return[c,c,c]},.07,.62)}out.fern=g.build(T)}
  {const g=new Geo;g.card(V(0,.025,.6),V(0,.03,-1),V(1,0,0),1.2,1.2,U(1536,0,512,512),up,()=>[1,1,1]);out.leaves=g.build(T)}
  // struik: tien kromme stengels uit een voet, elk met een wolkje fijne twijgen, dus een losse rand en doorkijk in plaats van een bol
  {const g=new Geo,r=rng(9),nf=p=>norm(V(p[0],p[1]*.7+.12,p[2])),cf=p=>{const c=mix(.3,1.08,sm(.25,1.35,Math.hypot(p[0]*1.1,p[1],p[2]*1.1)))*mix(.72,1.05,sm(0,.9,p[1]));return[c,c,c]};
    for(let k=0;k<10;k++){const a=k*2.4+r()*.5,t=Math.sqrt((k+.4)/10),d=norm(V(Math.cos(a)*t,1.12-t*.62,Math.sin(a)*t)),L=(1.02+r()*.42)*(1-.12*t);for(let j=0;j<6;j++){const f=j<1?1:.12+.85*r()**.8,o=add(V(Math.cos(a)*.08,-.04,Math.sin(a)*.08),d,L*f-.32),e=norm(add(add(d,rdir(r),j<1?.25:.8),V(0,1,0),.18)),s=(.52+r()*.26)*(j<1?1.05:1);g.card(o,e,perp(e,r),s,s*1.05,vakUV(j<2?13:12),jit(nf,r,.55),cf)}}out.shrub=g.build(T)}
  // geschoren haag, een stuk van 1,1 m langs x: donker dicht hart met daaromheen klein blad op de geschoren vlakken
  {const g=new Geo,r=rng(29),X=.6,Yh=1.36,Z=.44,u=vakUV(15),w=vakUV(14),q=(o,up,sd,b,h,n)=>g.card(o,up,sd,b,h,[u[0],u[1],u[2],u[1]+(u[3]-u[1])*.8],()=>n,p=>{const c=mix(.42,.8,sm(0,1.2,p[1]));return[c,c,c]});
    q(V(0,0,Z*.78),V(0,1,0),V(1,0,0),X*2,Yh*.93,V(0,.2,.98));q(V(0,0,-Z*.78),V(0,1,0),V(-1,0,0),X*2,Yh*.93,V(0,.2,-.98));q(V(0,Yh*.93,Z*.78),V(0,0,-1),V(1,0,0),X*2,Z*1.56,V(0,1,0));q(V(X*.85,0,0),V(0,1,0),V(0,0,-1),Z*1.56,Yh*.93,V(.98,.2,0));q(V(-X*.85,0,0),V(0,1,0),V(0,0,1),Z*1.56,Yh*.93,V(-.98,.2,0));
    for(let k=0;k<54;k++){const v=k%9<3?2:k%9<8?k&1:3+(k&1),s=.34+r()*.2,x=(r()*2-1)*X,y=.06+r()*(Yh-.12),z=(r()*2-1)*Z*.9,n=v===2?V(0,1,0):v<2?V(0,.15,v?1:-1):V(v-3?1:-1,.15,0),p=v===2?V(x,Yh,z):v<2?V(x,y,v?Z:-Z):V(v-3?X:-X,y,z),m=norm(add(n,rdir(r),.55)),up=perp(m,r),c=mix(.55,1.08,sm(0,1.1,p[1]))*(.86+r()*.28);g.card(add(add(p,up,-s*.5),n,(r()-.6)*.07),up,norm(cross(up,m)),s,s,w,()=>norm(add(n,m,.5)),()=>[c,c,c])}out.heg=g.build(T)}
  return out}

// Fotoscan uitdunnen door hoekpunten per blokje samen te voegen
export function thin(T,geo,cell){const P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,I=geo.index,pc=new Map,key=new Map,vert=[],map=new Uint32Array(P.count);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.round(x/cell)+','+Math.round(y/cell)+','+Math.round(z/cell);let a=pc.get(k);if(!a)pc.set(k,a=[0,0,0,0]);a[0]+=x;a[1]+=y;a[2]+=z;a[3]++;
    const k2=k+'|'+(U.getX(i)*9|0)+','+(U.getY(i)*9|0);let j=key.get(k2);if(j===undefined){j=vert.length;key.set(k2,j);vert.push([a,0,0,0,0,0,0])}const v=vert[j];v[1]+=N.getX(i);v[2]+=N.getY(i);v[3]+=N.getZ(i);v[4]+=U.getX(i);v[5]+=U.getY(i);v[6]++;map[i]=j}
  const idx=[],seen=new Set;for(let t=0;t<I.count;t+=3){const a=map[I.getX(t)],b=map[I.getX(t+1)],c=map[I.getX(t+2)],A=vert[a][0],B=vert[b][0],C=vert[c][0];if(A===B||B===C||A===C)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);idx.push(a,b,c)}
  const g=new T.BufferGeometry,p=[],n=[],u=[];for(const[a,x,y,z,s,t,m]of vert){p.push(a[0]/a[3],a[1]/a[3],a[2]/a[3]);n.push(...norm([x,y,z]));u.push(s/m,t/m)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);return g}
