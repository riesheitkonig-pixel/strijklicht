// Snelle versie van de grondvragen aan track.js, alleen voor het bouwen van de wereld: precies dezelfde sommen (tot op de laatste bit),
// maar zonder per vraag nieuwe lijstjes en objecten te maken. Bij het opbouwen worden ze ruim een miljoen keer gesteld.
// Track.js blijft de baas: klopt een steekproef niet precies met track.js, dan gebruiken we gewoon track.js zelf.
import{cl,mix,sm}from'./world-tex.js';
const hyp=Math.hypot;
export function maakGrond(track,map){
  const{P,N}=track,C=24,px=new Float64Array(N),pz=new Float64Array(N),fx=new Float64Array(N),fz=new Float64Array(N),W=new Float64Array(N),nb=new Float64Array(N),yd=new Float64Array(N),dam=[new Float64Array(N),new Float64Array(N)];
  let a0=1e9,a1=-1e9,c0=1e9,c1=-1e9;P.forEach((p,i)=>{px[i]=p.x;pz[i]=p.z;fx[i]=Math.sin(p.h);fz[i]=Math.cos(p.h);W[i]=p.W;nb[i]=p.nb;yd[i]=p.yd;dam[0][i]=p.dam[0];dam[1][i]=p.dam[1];const a=Math.floor(p.x/C),c=Math.floor(p.z/C);a0=Math.min(a0,a);a1=Math.max(a1,a);c0=Math.min(c0,c);c1=Math.max(c1,c)});
  // per vak van 24 m alle wegpunten uit de 5 x 5 vakken eromheen, in dezelfde volgorde als track.js ze langsgaat
  a0-=2;c0-=2;const nA=a1+3-a0,nC=c1+3-c0,vak=new Map,lijst=new Array(nA*nC);P.forEach((p,i)=>{const k=(Math.floor(p.x/C)-a0)*nC+Math.floor(p.z/C)-c0;vak.has(k)?vak.get(k).push(i):vak.set(k,[i])});const LEEG=new Int32Array(0);
  const haal=(a,c)=>{const o=[];for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)if(i>=0&&j>=0&&i<nA&&j<nC)for(const k of vak.get(i*nC+j)||[])o.push(k);return lijst[a*nC+c]=o.length?Int32Array.from(o):LEEG};
  // uitkomst van de laatste vraag: punt, langs, dwars
  const q={i:-1,al:0,lat:0};
  const zet=(b,x,z)=>{q.i=b;const dx=x-px[b],dz=z-pz[b];q.al=dx*fx[b]+dz*fz[b];q.lat=-dx*fz[b]+dz*fx[b];return b};
  function bijS(x,z,hint){if(hint>=0){let b=-1,bd=900;const e=Math.min(N-1,hint+24);for(let i=Math.max(0,hint-12);i<=e;i++){const u=px[i]-x,v=pz[i]-z,d=u*u+v*v;if(d<bd){bd=d;b=i}}if(b>=0){zet(b,x,z);if(Math.abs(q.lat)<=W[b]+.3&&Math.abs(q.al)<=2.2)return b}}
    let b=-1,bd=1e9;const a=Math.floor(x/C)-a0,c=Math.floor(z/C)-c0;if(a>=0&&c>=0&&a<nA&&c<nC){const L=lijst[a*nC+c]||haal(a,c);for(let n=0;n<L.length;n++){const i=L[n],u=px[i]-x,v=pz[i]-z,d=Math.sqrt(u*u+v*v)-W[i];if(d<bd){bd=d;b=i}}}if(b<0)return q.i=-1;return zet(b,x,z)}
  function bij(x,z,hint){if(track.strengen)return bijS(x,z,hint);let b=-1,bd=1e9;if(hint>=0){const e=Math.min(N-1,hint+24);for(let i=Math.max(0,hint-12);i<=e;i++){const u=px[i]-x,v=pz[i]-z,d=u*u+v*v;if(d<bd){bd=d;b=i}}if(!(bd<900)){b=-1;bd=1e9}}
    if(b<0){const a=Math.floor(x/C)-a0,c=Math.floor(z/C)-c0;if(a>=0&&c>=0&&a<nA&&c<nC){const L=lijst[a*nC+c]||haal(a,c);for(let n=0;n<L.length;n++){const i=L[n],u=px[i]-x,v=pz[i]-z,d=u*u+v*v;if(d<bd){bd=d;b=i}}}}
    q.i=b;if(b>=0){const dx=x-px[b],dz=z-pz[b];q.al=dx*fx[b]+dz*fz[b];q.lat=-dx*fz[b]+dz*fx[b]}return b}
  const dist=(x,z,h=-1)=>bij(x,z,h)<0?99:hyp(q.lat,Math.max(0,Math.abs(q.al)-2));
  const nearest=(x,z,hint=-1)=>{const i=bij(x,z,hint);return i<0?null:{i,p:P[i],al:q.al,lat:q.lat,W:W[i]}};
  const HT=map.height||null,cm=HT&&Float64Array.from(HT.cm);
  function base(x,z){let y=.2*Math.sin(x*.043+z*.031)+.13*Math.sin(z*.083-x*.057)+.05*Math.sin(x*.171+z*.147);if(!HT)return y;
    const nx=HT.nx,nz=HT.nz,u=cl((x-HT.x0)/HT.step,0,nx-1),v=cl((z-HT.z0)/HT.step,0,nz-1),a=Math.floor(u),b=Math.floor(v),t=u-a,s=1-t,A0=s*s*s/6,A1=(3*t*t*t-6*t*t+4)/6,A2=(-3*t*t*t+3*t*t+3*t+1)/6,A3=t*t*t/6,w=v-b,r=1-w,i0=a<1?0:a-1,i2=a+1>nx-1?nx-1:a+1,i3=a+2>nx-1?nx-1:a+2;
    for(let j=0;j<4;j++){const R=cl(b+j-1,0,nz-1)*nx,h=0+A0*cm[R+i0]+A1*cm[R+a]+A2*cm[R+i2]+A3*cm[R+i3];y+=h*(j===0?r*r*r/6:j===1?(3*w*w*w-6*w*w+4)/6:j===2?(-3*w*w*w+3*w*w+3*w+1)/6:w*w*w/6)*.01}return y}
  const vlakP=(d,W)=>d<W?-.04*(d/W)**2:-.04+.16*sm(W+2.6,W+4.6,d),breed=(d,W)=>d<W?-.05*(d/W)**2:-.05-.05*sm(W+.2,W+2,d)+.22*sm(10.6,13.4,d),dig=track.dig;
  // hoogte als het dichtstbijzijnde punt (q), de afstand en de sloot al bekend zijn
  const hoogte=(x,z,d,dg)=>{const i=q.i,w=W[i],a=track.profile(d,w),dm=dam[q.lat>0?1:0][i],b=dm?a+(vlakP(d,w)-a)*dm:a,c=nb[i]?b+(breed(d,w)-b)*nb[i]:b;return base(x,z)+c*(1-yd[i])-(dg?dg*sm(w+.6,w+2,d):0)};
  const ground=(x,z,hint=-1)=>{const dg=dig(x,z);return bij(x,z,hint)<0?base(x,z)+.12-dg:hoogte(x,z,hyp(q.lat,Math.max(0,Math.abs(q.al)-2)),dg)};
  // steekproef: rond de route, met en zonder hint, en ver erbuiten
  let goed=true;for(let n=0;n<420&&goed;n++){const i=n*37%N,l=(n*7919%1000/1000-.5)*(n%5?34:260),x=px[i]-fz[i]*l+n%3*.37,z=pz[i]+fx[i]*l,h=n%2?i:-1,a=track.nearest(x,z,h),b=nearest(x,z,h);if(!a!==!b||a&&(a.i!==b.i||a.al!==b.al||a.lat!==b.lat||a.W!==b.W)||track.ground(x,z,h)!==ground(x,z,h)||track.base(x,z)!==base(x,z))goed=false}
  if(!goed){console.warn('grond: wijkt af van track.js, langzame weg gebruikt');const t=track,D=(x,z,h=-1)=>{const r=t.nearest(x,z,h);q.i=r?r.i:-1;if(r){q.al=r.al;q.lat=r.lat}return r?hyp(r.lat,Math.max(0,Math.abs(r.al)-2)):99};return{goed,q,dist:D,H:HL=>(x,z,h=-1)=>{const d=D(x,z,h);if(d>14)return HL(x,z)-t.dig(x,z);const g=t.ground(x,z,h);return d<11?g:mix(g,HL(x,z)-t.dig(x,z),sm(11,14,d))},track}}
  const H=HL=>(x,z,h=-1)=>{const d=dist(x,z,h),dg=dig(x,z);if(d>14)return HL(x,z)-dg;const g=hoogte(x,z,d,dg);return d<11?g:mix(g,HL(x,z)-dg,sm(11,14,d))};
  return{goed,q,dist,H,track:{...track,nearest,ground,base}}}
