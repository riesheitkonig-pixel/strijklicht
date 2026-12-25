// Bomen langs de weg: eik, berk, populier, els, knotwilg, grove den en spar. De takken groeien echt naar het licht toe
// (ruimtekolonisatie), en alle detailniveaus komen uit hetzelfde skelet, zodat een boom niet verspringt als je dichterbij komt.
import{LICHT}from'./licht.js';import{rng,mix,sm,cl,canvas}from'./world-tex.js';import{Geo,V,add,sub,dot,cross,norm,lerp,rdir,perp}from'./world-flora.js';import{patch,WIND,LEAF,ALPHA,cover}from'./world-mat.js';
const len=a=>Math.hypot(...a);
import{VAK,hoek}from'./twijgen.js';export{VAK};
const UV=i=>{const[x,y]=hoek(i);return[(x+5)/2048,(y+5)/2048,(x+507)/2048,(y+507)/2048]};

// ---------- skelet ----------
// kroon: lijst van bollen [x,y,z,rx,ry] waarin de lichtpunten liggen; stam: hoogte tot waar een doorgaande stam staat
function skelet(r,{H,bol,punten=420,stap=.42,bereik=4.6,klaar=.95,stam,slinger=.5,trek=[0,.12,0],gril=.5,r0,leeg=0,open=0}){
  const A=[],vol=bol.map(b=>b[3]*b[3]*b[4]),som=vol.reduce((a,b)=>a+b),holte=Array.from({length:leeg},()=>{const b=bol[r()*bol.length|0],d=rdir(r);return[b[0]+d[0]*b[3]*.8,b[1]+d[1]*b[4]*.7,b[2]+d[2]*b[3]*.8,open*(.7+r()*.6)]});
  while(A.length<punten){let t=r()*som,i=0;while((t-=vol[i])>0&&i<bol.length-1)i++;const b=bol[i],d=rdir(r),q=r()**.42,p=V(b[0]+d[0]*b[3]*q,b[1]+d[1]*b[4]*q,b[2]+d[2]*b[3]*q);if(holte.some(h=>len(sub(p,h))<h[3]))continue;A.push([p,1e9,0])}
  const P=[],ou=[],ri=[],ki=[];const nieuw=(p,o,d)=>{const i=P.length;P.push(p);ou.push(o);ri.push(d);ki.push(0);if(o>=0)ki[o]++;for(const a of A){const q=len(sub(a[0],p));if(q<a[1]){a[1]=q;a[2]=i}}return i};
  const a1=r()*6.28,a2=r()*6.28,ns=Math.max(3,Math.ceil(stam/stap));let o=-1;for(let i=0;i<=ns;i++){const f=i/ns,y=stam*f;o=nieuw(V((Math.sin(f*5.5+a1)*.45+Math.sin(a1)*.5)*slinger*f,y,(Math.cos(f*4.7+a2)*.45+Math.cos(a2)*.5)*slinger*f),o,V(0,1,0))}const top=o;
  for(let it=0;it<90&&A.length&&P.length<2400;it++){const G=new Map;for(let i=A.length-1;i>=0;i--){const a=A[i];if(a[1]<klaar){A[i]=A.at(-1);A.pop();continue}if(a[1]>bereik+it*.05)continue;const d=norm(sub(a[0],P[a[2]]));G.has(a[2])?G.set(a[2],add(G.get(a[2]),d)):G.set(a[2],d)}
    if(!G.size)break;let n=0;for(const[i,d]of G){if(ki[i]>3||P[i][1]<Math.min(stam,bol.reduce((m,b)=>Math.min(m,b[1]-b[4]),99))*.8)continue;const v=norm(add(add(add(norm(d),ri[i],.55),trek),rdir(r),gril));nieuw(add(P[i],v,stap*(.85+r()*.3)),i,v);n++}if(!n)break}
  // dikte: elke tak is zo dik als alles wat eraan hangt; de macht volgt uit de dikte van de stamvoet
  const N=P.length,tip=new Float32Array(N);for(let i=N-1;i>=0;i--){if(!ki[i])tip[i]=1;if(ou[i]>=0)tip[ou[i]]+=tip[i]}const R=Array.from(tip,t=>{const f=t/tip[0];return r0*f**.45*mix(.45,1,sm(0,.06,f))});
  for(let i=0;i<N;i++)if(i<=ns)R[i]=Math.max(R[i],r0*mix(1,.16,(i/ns)**1.1)*(stam>H*.6?1:.9));
  // ketens: de dikste zijtak loopt door
  const kind=Array.from({length:N},()=>[]);for(let i=1;i<N;i++)kind[ou[i]].push(i);const K=[],loop=[[0,-1]];while(loop.length){const[s,van]=loop.pop(),k=van>=0?[van]:[];let i=s;for(;;){k.push(i);const c=kind[i].sort((a,b)=>(b<=ns)-(a<=ns)||R[b]-R[a]);if(!c.length)break;for(const q of c.slice(1))loop.push([q,i]);i=c[0]}K.push({k,tak:van>=0})}
  return{H,P,R,tip,ri,ki,ou,K,ns}}
const kroonmaat=S=>{const L=S.P.filter((_,i)=>S.tip[i]<3&&i>S.ns),xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),zs=L.map(p=>p[2]),m=(a,f)=>a.sort((x,y)=>x-y)[Math.min(a.length-1,a.length*f|0)],y0=m(ys,.02),y1=m(ys,.99);return{C:V((m(xs,.03)+m(xs,.97))/2,(y0+y1)/2,(m(zs,.03)+m(zs,.97))/2),R:Math.max(1,(m(xs,.97)-m(xs,.03)+m(zs,.97)-m(zs,.03))/4+.4),h:Math.max(1,(y1-y0)/2+.5)}};

// buis met wortelaanzet: R(j,hoek)
function buis(g,P,R,zij,kl,{u=1,sv=1,wortel=0,fase=0,ruw=0,knoest=[]}={}){const s0=g.k,n=P.length;let vl=0;const as=[];let a=null;for(let j=0;j<n;j++){const t=norm(sub(P[Math.min(n-1,j+1)],P[Math.max(0,j-1)]));a=a?norm(add(a,t,-dot(a,t))):norm(cross(Math.abs(t[1])<.9?V(0,1,0):V(1,0,0),t));as.push([a,cross(t,a)])}
  for(let j=0;j<n;j++){if(j)vl+=len(sub(P[j],P[j-1]));const[a,b]=as[j],c=kl(j,P[j],R[j]),w=wortel?Math.exp(-Math.max(0,P[j][1]+.05)*2.6)*wortel:0;for(let k=0;k<=zij;k++){const f=k/zij*6.2832;let m=w?1+w*(.45+.75*Math.max(0,Math.cos(f*5+fase))**1.5*(.7+.3*Math.sin(f*2+fase*3)))+.05*Math.sin(f*3+P[j][1]*2+fase):1;if(ruw){const y=P[j][1];m+=wortel*.24*Math.exp(-Math.max(0,y)*1.15)+ruw*(.05*Math.sin(f*3+y*1.3+fase)+.045*Math.sin(f*5-y*2.1+fase*2)+.035*Math.sin(f*2+y*3.7+fase));for(const[ky,kf,ks]of knoest){let d=Math.abs(f-kf);d=Math.min(d,6.2832-d);m+=ks*Math.exp(-(((y-ky)/.17)**2)-(d/.48)**2)}}const d=add([a[0]*Math.cos(f),a[1]*Math.cos(f),a[2]*Math.cos(f)],b,Math.sin(f)),nn=w>.05?norm(add(d,V(0,1,0),w*.8)):d;g.v(add(P[j],d,R[j]*m),nn,k/zij*u,vl*sv,c)}}
  const w=zij+1;for(let j=0;j<n-1;j++)for(let k=0;k<zij;k++){const q=s0+j*w+k;g.i.push(q,q+1,q+w,q+1,q+w+1,q+w)}
  // knoesten en ribben vangen alleen licht als de normaal de echte vorm volgt
  if(ruw){const pt=(j,k)=>{const q=(s0+j*w+(k+zij)%zij)*3;return[g.p[q],g.p[q+1],g.p[q+2]]};for(let j=0;j<n;j++)for(let k=0;k<=zij;k++){const q=(s0+j*w+k)*3,o=[g.n[q],g.n[q+1],g.n[q+2]];let m=norm(cross(sub(pt(j,k+1),pt(j,k-1)),sub(pt(Math.min(n-1,j+1),k),pt(Math.max(0,j-1),k))));if(dot(m,o)<0)m=m.map(v=>-v);m=norm(add(o,m,1.6));g.n[q]=m[0];g.n[q+1]=m[1];g.n[q+2]=m[2]}}}
// hout van het skelet op een detailniveau: min = dunste tak, st = tussenstap in punten
function hout(S,{min,zij,st,dik=1,wortel=.9,schors,fase=1,sv,maxT=1e9,ruw=1}){const g=new Geo;let n=0;
  // punt en dikte van de stam op hoogte y
  const op=(k,y)=>{let i=1;while(i<S.ns&&S.P[k[i]][1]<y)i++;const a=S.P[k[i-1]],b=S.P[k[i]],t=(y-a[1])/Math.max(.01,b[1]-a[1]);return[lerp(a,b,t),mix(S.R[k[i-1]],S.R[k[i]],cl(t))]};
  for(const{k,tak}of S.K){if(!tak){// stam: extra ringen onderaan voor de wortelaanzet
      const P=[],R=[],y1=S.P[k[1]][1],U0=Math.max(1,Math.round(S.R[k[0]]*5.2));if(zij>6){const top=S.P[k[S.ns]][1],r=rng(fase*7+3),knoest=[];for(let y=.5+r()*.6;y<Math.min(7,top);y+=.35+r()*1.1)knoest.push([y,r()*6.283,(.1+r()*.2)*ruw]);
      for(let y=-.35;y<Math.min(6,top-.1);y+=y<.5?.13:y<1.4?.2:.27){const[p,q]=op(k,y);P.push(p);R.push(q*dik)}const y2=P.at(-1)[1];for(let i=1;i<k.length;i++){if(S.P[k[i]][1]<y2+.2&&i<=S.ns)continue;if(i>S.ns&&i%st&&i<k.length-1)continue;P.push(S.P[k[i]]);R.push(S.R[k[i]]*dik)}buis(g,P,R,16,schors,{u:U0,sv:sv??.8,wortel,fase,ruw,knoest});continue}
      for(const y of[-.35,0,.5]){if(y>=y1)break;P.push(lerp(S.P[k[0]],S.P[k[1]],y/y1));R.push(S.R[k[0]]*dik)}for(let i=1;i<k.length;i++){const q=S.R[k[i]]*dik;if(i%(i<=S.ns?Math.max(1,st-1):st)&&i<k.length-1&&i!==S.ns)continue;P.push(S.P[k[i]]);R.push(q)}buis(g,P,R,zij,schors,{u:U0,sv:sv??.8,wortel,fase});continue}
    if(S.R[k[1]]<min||++n>maxT)continue;const P=[S.P[k[0]]],R=[Math.min(S.R[k[0]]*.92,S.R[k[1]]*1.35)*dik];for(let i=1;i<k.length;i++){if(S.R[k[i]]<min*.55)break;const e=i===k.length-1||S.R[k[i+1]]<min*.55;if(i%st&&!e&&i>1)continue;P.push(S.P[k[i]]);R.push(e?.004:S.R[k[i]]*dik)}if(P.length<2)continue;
    const q=S.R[k[1]];buis(g,P,R,q>.09?Math.max(3,Math.round(zij*.62)):q>.035?Math.max(3,Math.round(zij*.4)):3,schors,{u:1,sv:q>.08?1.2:2})}
  return g}
// twijgkaarten: een lijst voor alle niveaus
function kaarten(S,r,{n,maat,hang=0,op=.25,uit=.55,tipmax=3,los=.7}){const M=kroonmaat(S),c=[];S.P.forEach((p,i)=>{if(i>S.ns&&S.tip[i]<=tipmax)c.push(i)});if(!c.length)return{M,L:[]};for(let i=c.length-1;i>0;i--){const j=r()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]]}
  const L=[];for(let k=0;k<n;k++){const i=c[k%c.length],p=S.P[i],o=norm([(p[0]-M.C[0])/M.R,(p[1]-M.C[1])/M.h,(p[2]-M.C[2])/M.R]),d=norm(add(add(add(add(S.ri[i],o,uit),V(0,1,0),op),rdir(r),los),V(0,-1,0),hang)),s=maat*(.72+r()*.56),v=k<c.length&&!S.ki[i]?1:.6+r()*.4;L.push({b:add(add(p,d,-s*.12),rdir(r),.2),d,s:s*v,z:perp(d,r),q:r()})}return{M,L}}
function blad({M,L},r,{vak,deel=1,groot=1,vouw=0,buig=0,kruis=false,k0=.5,ao=1}){const g=new Geo,nf=p=>norm([(p[0]-M.C[0])/M.R,(p[1]-M.C[1])/M.h+.28,(p[2]-M.C[2])/M.R]),uv=UV(vak);
  const cf=p=>{const d=Math.hypot((p[0]-M.C[0])/M.R,(p[1]-M.C[1])/M.h,(p[2]-M.C[2])/M.R),a=mix(k0*.8,1.12,sm(.3,1.08,d))*mix(.72,1.06,sm(-1,1,(p[1]-M.C[1])/M.h));return[a,a,a]};
  for(let k=0;k<L.length*deel;k++){const t=L[k],s=t.s*groot,m=add(t.b,t.d,t.s*.5),b=add(m,t.d,-s*.5),j=rdir(r),v=.8+t.q*.32,w=(t.q*7919%1-.5)*.16;const N=p=>norm(add(nf(p),j,.3)),C=p=>{const a=cf(p);return[a[0]*v*(1+w),a[1]*v,a[2]*v*(1-w)]};g.card(b,t.d,t.z,s*.98,s*1.04,uv,N,C,vouw,buig);if(kruis)g.card(b,t.d,norm(cross(t.d,t.z)),s*.98,s*1.04,uv,N,C,0,0)}return g}
const voeg=(T,a,b)=>{const g=new Geo;for(const k of['p','n','u','c','m'])g[k]=a[k].concat(b[k]);const k=a.k;g.i=a.i.concat(b.i.map(x=>x+k));const o=g.build(T);o.addGroup(0,a.i.length,0);o.addGroup(a.i.length,b.i.length,1);o.computeBoundingBox();return o};
// schaduwvorm: als het lichtste niveau, maar het hout gebruikt een dichte plek uit het bladbeeld. Zo is een boom in de schaduwkaart een tekenopdracht in plaats van twee.
function werper(T,sch){const g=sch.clone();g.clearGroups();const[x,y]=hoek(15),u=g.attributes.uv,I=g.index,n=sch.groups[0].count;for(let k=0;k<n;k++)u.setXY(I.getX(k),(x+256)/2048,(y+476)/2048);return g}
// de drie niveaus uit een skelet
function lagen(T,S,K,o,schors,min){const r=rng(o.zaad+9),w=o.wortel??.9;return[
  voeg(T,hout(S,{min:min[0],zij:12,st:2,schors,wortel:w,sv:o.sv,fase:o.zaad,ruw:o.ruw??1}),blad(K,r,{vak:o.vak,buig:o.buig??0,k0:o.k0})),
  voeg(T,hout(S,{min:min[1]*1.25,zij:5,st:4,schors,wortel:w,sv:o.sv,fase:o.zaad}),blad(K,r,{vak:o.vakV??o.vak,deel:o.deel??.38,groot:o.groot??1.36,k0:o.k0})),
  voeg(T,hout(S,{min:min[2],zij:3,st:5,dik:.93,schors,wortel:w*.8,sv:o.sv,fase:o.zaad}),blad(K,r,{vak:o.vakV??o.vak,deel:(o.deel??.38)*.16,groot:(o.groot??1.36)*2.2,k0:o.k0}))]}

const GR=(a,b=.8)=>(j,p,R)=>{const d=mix(b,1,sm(.02,.12,R));return a.map(v=>v*d)};
const SOORT={
  eik(T,zaad,H,R,laag=.3,vol=6,ijl=.24){const r=rng(zaad),bol=[[0,H*.6,0,R*.78,H*.3]];for(let k=0;k<vol;k++){const a=k/vol*6.283+r()*.7,y=H*(laag+.13+r()*.34);bol.push([Math.cos(a)*R*.6,y,Math.sin(a)*R*.6,R*.4,H*(.1+r()*.05)])}bol.push([(r()-.5)*R*.6,H*.84,(r()-.5)*R*.6,R*.42,H*.12]);
    const S=skelet(r,{H,bol,punten:900,stam:H*laag,slinger:.36,gril:.6,r0:H*.0215,trek:[0,.06,0],leeg:9,open:R*ijl,stap:.46,bereik:6,klaar:.85}),K=kaarten(S,r,{n:LICHT?2600:3300,maat:.92,op:.02,uit:.65,los:.75,tipmax:4});return lagen(T,S,K,{zaad,vak:0,vakV:1,k0:.5},GR([.92,.88,.8],.62),[.021,.055,.12])},
  berk(T,zaad,H,R){const r=rng(zaad),bol=[[0,H*.56,0,R*.95,H*.24],[0,H*.8,0,R*.55,H*.18],[(r()-.5)*R,H*.42,(r()-.5)*R,R*.7,H*.12]];const S=skelet(r,{H,bol,punten:760,stam:H*.88,slinger:.9,gril:.34,r0:H*.0105,trek:[0,.5,0],leeg:5,open:R*.4,stap:.45,klaar:.75}),K=kaarten(S,r,{n:2400,maat:.97,hang:1.35,op:0,uit:.5,los:.42,tipmax:3});
    return lagen(T,S,K,{zaad,ruw:.35,sv:.42,vak:2,vakV:3,wortel:.55,k0:.62},(j,p,Q)=>{const t=sm(.028,.05,Q),b=sm(1.3,.1,p[1]);return[mix(.16,1,t)*mix(1,.42,b),mix(.12,.98,t)*mix(1,.4,b),mix(.1,.93,t)*mix(1,.36,b)]},[.014,.034,.06])},
  populier(T,zaad,H,R){const r=rng(zaad),bol=[];for(let k=0;k<6;k++){const f=k/5;bol.push([(r()-.5)*.5,H*mix(.3,.88,f),(r()-.5)*.5,R*mix(1,.42,f**1.6),H*.13])}const S=skelet(r,{H,bol,punten:900,stam:H*.92,slinger:.5,gril:.3,r0:H*.0145,trek:[0,.7,0],leeg:5,open:R*.3,stap:.46,klaar:.8}),K=kaarten(S,r,{n:2700,maat:1.0,op:.55,uit:.4,los:.6});return lagen(T,S,K,{zaad,vak:4,vakV:5,k0:.52},GR([1.02,1,.86],.7),[.02,.045,.08])},
  els(T,zaad,H,R){const r=rng(zaad),bol=[[0,H*.4,0,R,H*.2],[0,H*.64,0,R*.78,H*.2],[0,H*.85,0,R*.42,H*.12]];const S=skelet(r,{H,bol,punten:800,stam:H*.86,slinger:.5,gril:.45,r0:H*.0145,trek:[0,.25,0],leeg:4,open:R*.35,stap:.42,klaar:.75}),K=kaarten(S,r,{n:2400,maat:.96,op:.3,uit:.5,los:.7});return lagen(T,S,K,{zaad,vak:7,vakV:5,k0:.5},GR([.62,.6,.55],.7),[.013,.04,.07])},
  // es: vrije stam, takken die als een waaier omhoog lopen, open kroon
  es(T,zaad,H,R){const r=rng(zaad),bol=[[0,H*.62,0,R*.72,H*.24]];for(let k=0;k<5;k++){const a=k/5*6.283+r()*.8,y=H*(.58+r()*.22);bol.push([Math.cos(a)*R*.56,y,Math.sin(a)*R*.56,R*.38,H*.13])}bol.push([(r()-.5)*R*.5,H*.86,(r()-.5)*R*.5,R*.5,H*.11]);
    const S=skelet(r,{H,bol,punten:680,stam:H*.42,slinger:.4,gril:.38,r0:H*.0165,trek:[0,.42,0],leeg:8,open:R*.36,stap:.46,bereik:6,klaar:.8}),K=kaarten(S,r,{n:1750,maat:.95,op:.22,uit:.55,los:.7,tipmax:3});return lagen(T,S,K,{zaad,vak:4,vakV:5,k0:.6,wortel:.6},GR([1.02,1,.9],.7),[.018,.048,.09])},
  // schietwilg: korte stam, brede losse kroon van opgaande takken, bleek blad
  schietwilg(T,zaad,H,R){const r=rng(zaad),bol=[[0,H*.52,0,R*.8,H*.26]];for(let k=0;k<5;k++){const a=k/5*6.283+r();bol.push([Math.cos(a)*R*.6,H*(.45+r()*.3),Math.sin(a)*R*.6,R*.42,H*.17])}bol.push([0,H*.84,0,R*.5,H*.14]);
    const S=skelet(r,{H,bol,punten:700,stam:H*.2,slinger:.6,gril:.42,r0:H*.024,trek:[0,.34,0],leeg:5,open:R*.3,stap:.48,bereik:6,klaar:.85}),K=kaarten(S,r,{n:1850,maat:1,hang:.35,op:.1,uit:.55,los:.6,tipmax:4});return lagen(T,S,K,{zaad,vak:6,vakV:6,k0:.6},GR([.86,.82,.72],.7),[.02,.05,.1])},
  // knotwilg: dikke korte stam met knoest, daarop een pruik van rechte loten
  wilg(T,zaad){const r=rng(zaad),H=7.2,hk=2.3,P=[],R=[],tip=[],ri=[],ki=[],ou=[],K=[];const nw=(p,q,d,o,t,k)=>{P.push(p);R.push(q);ri.push(d);ou.push(o);tip.push(t);ki.push(k);return P.length-1};const st=[];for(let i=0;i<=6;i++){const f=i/6;st.push(nw(V(Math.sin(f*2+zaad)*.16*f,hk*f,Math.cos(f*2.3)*.14*f),[.3,.27,.255,.26,.3,.4,.3][i],V(0,1,0),i-1,99,1))}K.push({k:st,tak:false});
    for(let k=0;k<30;k++){const a=k*2.4,u=Math.sqrt((k+.5)/30)*.95,d=norm(V(Math.cos(a)*Math.sin(u),Math.cos(u)*1.05+.1,Math.sin(a)*Math.sin(u))),L=(3.5+r()*1.7)*(1-.18*u),o=add(P[5],d,.18),ks=[];let q=o,e=d,vo=st[5];for(let i=0;i<=7;i++){const f=i/7;vo=nw(q,mix(.042,.008,f),e,vo,i>2?1:50,i===7?0:1);ks.push(vo);e=norm(add(add(e,rdir(r),.1),V(0,-1,0),.05*f*u*2));q=add(q,e,L/7)}K.push({k:[st[5],...ks],tak:true})}
    const S={H,P,R,tip,ri,ki,ou,K,ns:6},M=kaarten(S,r,{n:760,maat:1.2,op:.3,uit:.3,los:.65,hang:.2});return lagen(T,S,M,{zaad,vak:6,vakV:6,wortel:.7,k0:.55,deel:.45,groot:1.45},GR([.86,.82,.7],1),[.006,.036,.2])},
  den(T,zaad,H,R){const r=rng(zaad),bol=[[0,H*.9,0,R*.45,H*.05]];for(let k=0;k<10;k++){const a=k*2.4+r()*.8,f=k/10,y=H*mix(.56,.9,f)+r(),l=R*mix(.82,.36,f)*(.6+r()*.6);bol.push([Math.cos(a)*l,y+l*.16,Math.sin(a)*l,R*(.27+r()*.12),H*.034])}
    const S=skelet(r,{H,bol,punten:420,stam:H*.88,slinger:.9,gril:.5,r0:H*.0125,trek:[0,.2,0],stap:.46,bereik:4.2,klaar:.7}),K=kaarten(S,r,{n:1700,maat:.84,op:.75,uit:.35,los:.75,tipmax:3});
    for(let k=0;k<7;k++){const i=Math.round(S.ns*(.24+k*.045+r()*.02)),p=S.P[i],a=r()*6.28,l=.35+r()*.9,s=S.P.length;for(let q=1;q<3;q++){S.P.push(add(p,V(Math.cos(a)*l,-.12*q,Math.sin(a)*l),q*.5));S.R.push(q<2?.026:.008)}S.K.push({k:[i,s,s+1],tak:true})}// dode stompen
    return lagen(T,S,K,{zaad,vak:8,vakV:9,wortel:.45,k0:.5,buig:0},(j,p,Q)=>{const t=sm(H*.3,H*.58,p[1]),q=sm(.03,.06,Q);return[mix(.95,1.3,t)*mix(.7,1,q),mix(.9,.94,t)*mix(.6,1,q),mix(.84,.6,t)*mix(.6,1,q)]},[.018,.055,.09])},
  // spar: kransen van doorhangende takken met neerhangende twijgen
  spar(T,zaad,H){const maak=(niv)=>{const r=rng(zaad),st=new Geo,b=new Geo,sch=()=>[.74,.66,.6],n=niv?6:12,P=Array.from({length:n},(_,i)=>V(Math.sin(i*.7)*.06,i?H*(i/(n-1))**1.15:-.3,Math.cos(i*.9)*.06));buis(st,P,P.map((_,i)=>mix(.2,.012,i/(n-1))*(niv>1?.92:1)),[12,6,4][niv],sch,{u:2,sv:.8,wortel:.6,fase:zaad});
      const cf0=p=>{const e=mix(3,.35,cl(p[1]/H)),d=Math.hypot(p[0],p[2])/e,a=mix(.42,1.08,sm(.1,.95,d))*mix(.78,1.06,p[1]/H);return[a*.97,a,a*.97]},nf=p=>norm([p[0],.5+Math.hypot(p[0],p[2])*.3,p[2]]);let y=.9,w=0;const sp=[1,3,5][niv];
      while(y<H*.975){const t=y/H,L0=mix(2.95,.34,t**.92)*(y<1.6?.8:1),m=t>.8?5:6;for(let k=0;k<m;k++){const a=k/m*6.283+w*1.13+(r()-.5)*.5,L=L0*(.62+r()*.56),dr=mix(-.3,.62,t**1.4)+(r()-.5)*.2,o=V(P[0][0],y+(r()-.5)*.34,0),q=r(),v=.8+q*.36;if(w%sp)continue;
          const hd=V(Math.cos(a),0,Math.sin(a)),z=norm(V(-Math.sin(a),(r()-.5)*.3,Math.cos(a))),d=norm(add(hd,V(0,1,0),dr)),j=rdir(r),N=p=>norm(add(nf(p),j,.5)),C=p=>cf0(p).map(c=>c*v),g=[1,1.5,2.2][niv],breed=L*[.62,.95,1.15][niv];
          // tak in twee knikken: eerst omlaag, dan punt weer omhoog
          const s0=b.k,uv=UV(10),rij=niv?[0,1]:[0,.5,1],kol=[-1,0,1];for(const f of rij)for(const e of kol){const pt=add(add(add(o,d,L*f),z,e*breed*.5),V(0,1,0),-.16*L*Math.sin(f*Math.PI)*(niv?0:1)+.1*L*f*f-Math.abs(e)*breed*.16);b.v(pt,N(pt),mix(uv[0],uv[2],(e+1)/2),mix(uv[3],uv[1],f),C(pt))}for(let f=0;f<rij.length-1;f++)for(let e=0;e<2;e++){const i=s0+f*3+e;b.quad(i,i+1,i+4,i+3)}
          if(niv<2&&L>.7){const u=UV(11),hb=Math.min(1.1,L*.42)*g,p0=add(o,d,L*.2),i=b.k;const Q=[p0,add(o,d,L*.98),add(add(o,d,L*.98),V(0,-1,0),hb*.55),add(p0,V(0,-1,0),hb)],W=[[u[0],u[3]],[u[2],u[3]],[u[2],u[1]],[u[0],u[1]]];Q.forEach((p,n)=>b.v(p,norm(add(N(p),z,.35)),...W[n],C(p).map(c=>c*(n>1?1:.8))));b.quad(i,i+1,i+2,i+3)}}
        y+=mix(.36,.24,t);w++}
      const N=nf,C=cf0,u=UV(10);for(const z of[V(1,0,0),V(0,0,1)])b.card(V(0,H-.9,0),V(0,1,0),z,.5,1.15,u,N,C);return voeg(T,st,b)};return[maak(0),maak(1),maak(2)]}};
// soort: maker, schors (0 den, 1 grijs, 2 berk), kleur van het uitgesmeerde blad op afstand
const LIJST=[['eik',[11,15.6,6.1,.3],1,[.11,.095,.035]],['eik',[23,14.2,6.4,.26],1,[.11,.095,.035]],['eik',[47,13.4,4.4,.32],1,[.11,.095,.035]],['berk',[7,16,3.1],2,[.24,.18,.05]],['berk',[31,14.6,3.3],2,[.24,.18,.05]],['populier',[5,20.5,3.1],1,[.16,.14,.045]],['els',[9,14,3.3],1,[.09,.09,.03]],['wilg',[3],1,[.17,.16,.07]],['den',[13,20,4.6],0,[.05,.065,.03]],['den',[37,18.6,4.9],0,[.05,.065,.03]],['spar',[17,17.4],0,[.03,.05,.02]],['es',[21,12.6,3.7],1,[.15,.14,.045]],['es',[58,13.4,3.4],1,[.15,.14,.045]],['schietwilg',[41,14,5],1,[.15,.155,.08]],
  // nog twee slanke laaneiken: bijna alle bomen langs de route zijn smalle eiken, met een model zag je steeds dezelfde boom
  ...(LICHT?[]:[['eik',[71,14.4,4.2,.38,7,.3],1,[.11,.095,.035]],['eik',[104,12.6,4.5,.26,5,.27],1,[.11,.095,.035]]])];
export function maakBomen(T){return LIJST.map(([n,a,schors,rand])=>{const L=SOORT[n](T,...a),b=L[0].boundingBox,R=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z);return{hi:L[0],lo:L[1],sch:L[2],werp:werper(T,L[2]),H:b.max.y,R,schors,rand}})}

// ---------- welke boom staat waar ----------
// Gemeten boom (land.json): soort per rij gekozen in gereedschap/land-bouw.mjs, hoogte en kroonbreedte uit de hoogtekaart. Geeft [schaal, model, r, g, b, schaal omhoog].
// k: 1 eik 2 es 3 populier 4 els 5 knotwilg 6 schietwilg 7 berk 8 spar 9 den 10 fruit- of kleine boom
export function boomMaat(B,x,z,h,d,k,hk){const q=hk(x,z,1),q2=hk(x,z,2),v=d/h,m=k===1?(v<.62?(B.length>15?[2,14,15][hk(x,z,5)*3|0]:2):q<.5?0:1):k===2?(q<.5?11:12):k===3?5:k===4?6:k===5?7:k===6?13:k===7?(q<.5?3:4):k===8?10:k===9?(q<.5?8:9):6,b=B[m],sy=h/b.H,sx=cl(d/(1.8*b.R),sy*.55,sy*1.75),br=.84+q2*.3,wm=(hk(x,z,3)-.5)*.2;
  return[sx,m,...(m>7&&m<11?[br*1.02,br*1.02,br*.86]:[br*(.88+wm),br*(1.02-Math.abs(wm)*.25),br*(1-wm)]),sy]}
// De plekken en maten liggen vast (daar hangen de botsingen aan); hier krijgt elke plek alleen een soort en een kleur, uit de plek zelf.
export function kiesSoorten(trees,B,map,HV){const nat=new Set,k=(x,z)=>(x/9|0)+','+(z/9|0),lijn=(a,b)=>{const l=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let i=0;i<=l;i++)nat.add(k(mix(a[0],b[0],i/l),mix(a[1],b[1],i/l)))};for(const g of[...(map.sloot||[]),...(map.water||[]),...(map.streams||[])])for(let i=1;i<g.length;i++)lijn(g[i-1],g[i]);
  const h=(x,z,n)=>{const s=Math.sin(x*12.9898+z*78.233+n*37.7)*43758.5453;return s-Math.floor(s)},streek=(x,z)=>cl(.5+.3*Math.sin(x*.0113+z*.0071+2)+.3*Math.sin(z*.0137-x*.0059+.7));
  for(const t of trees){const[x,,z]=t,v=t[5],ho=t[9]*HV[v],q=h(x,z,1),q2=h(x,z,2);let s;if(v<2)s=q<.5?8:9;else if(v===2)s=10;else{const w=nat.has(k(x,z)),m=streek(x,z)+(q-.5)*.34;s=w&&ho<11&&q2<.75?7:w&&q2<.5?6:ho>19.5&&q2<.6?5:m<.5?q2*3|0:m<.64?3+(q2*2|0):m<.8?5:ho<8&&q2<.5?6:q2<.5?6:q2*3|0;if(s===7&&ho<4)s=6}
    const b=B[s],br=.84+q2*.3,wm=(h(x,z,3)-.5)*.2;t[4]*=HV[v]/b.H*(s===7?1.25:1);t[9]=ho/b.H;t[4]=Math.min(t[4],t[9]*1.3);t[5]=s;if(s>7){t[6]=br*(s<10?1.05:.98);t[7]=br*1.02;t[8]=br*.86}else{t[6]=br*(.94+wm);t[7]=br*(1-Math.abs(wm)*.25);t[8]=br*(1.06-wm)}}}

// ---------- materialen ----------
// Elke boom zijn eigen kroon: dezelfde rustige vervorming en dezelfde gaten in blad, hout en schaduw, uit de plek van de boom. Kost geen extra model.
const GRIL=`
float zaad(vec3 o){vec3 q=fract(o.xzx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z)*6.2832;}
vec3 gril(vec3 p,float s,float L){p*=L;float k=smoothstep(1.2,6.5,p.y);vec3 q=p;q.xz*=1.+k*(.15*sin(p.x*.8+s*3.+p.y*.35)+.13*sin(p.z*.95-s*5.+p.y*.55)+.08*sin(p.y*1.7+s*7.));
 q.xz+=k*vec2(sin(p.y*.45+s),cos(p.y*.4+s*2.))*.19+vec2(cos(s*4.),sin(s*4.))*max(p.y,0.)*.016;q.y+=k*.45*sin(p.x*.7+s*2.)*cos(p.z*.6+s*6.);return q/L;}
float gat(vec3 p,float s,float L){p*=L;return(1.-smoothstep(.2,.44,sin(p.x*1.15+s*4.)*sin(p.y*.95+s*2.3)*sin(p.z*1.15-s*6.)))*(1.-smoothstep(.25,.5,sin(p.x*3.1-s*3.)*sin(p.y*2.7+s*5.)*sin(p.z*3.1+s*2.)));}
`;
// Bladlicht met diepte: vAo is 1 aan de buitenkant van de kroon en laag in het hart. Tegenlicht schijnt door de dunne rand, het hart blijft donker.
// onder een dicht wolkendek komt het licht van de hele hemel en dwars door het blad: dan blijft herfstkleur leesbaar in plaats van effen grijs
const GRIJS='{float zw=1.-smoothstep(.25,1.4,dot(directionalLights[0].color,vec3(.33)));reflectedLight.indirectDiffuse*=mix(vec3(1.22,1.2,1.12),vec3(2.15,2.,1.55),zw);}\n';
const KROONLICHT=`
void RE_Kroon(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight r){
 float nl=dot(gn,dl.direction),w=clamp((nl+.3)/1.3,0.,1.),b=pow(clamp(dot(gv,-dl.direction),0.,1.),4.),dun=vAo*vAo;
 vec3 t=m.diffuseColor*vec3(1.22,1.14,.5);
 r.directDiffuse+=dl.color*(w*w*m.diffuseColor*1.02*mix(.7,1.,vAo)+t*(clamp(-nl*.5+.5,0.,1.)*.34+b*1.5)*dun)*RECIPROCAL_PI;}
#undef RE_Direct
#define RE_Direct RE_Kroon
`;
// maat = 5 / hoogte van de plant tot de kroon: bomen 1, struiken 4,5; vervorm = 0 voor geschoren hagen
export function kroonMateriaal(T,U,map,{h=18,flutter=.02,fade=0,env=.8,strooi=.105,niv=null,maat=1,vervorm=1,at=.45}={}){
  const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:at,alphaToCoverage:true,roughness:.74,metalness:0,envMapIntensity:env});cover(T,m);m.shadowSide=T.DoubleSide;const f=v=>v.toFixed(3);
  return patch(m,`kroon${h}|${flutter}|${fade}|${strooi}|${maat}|${vervorm}|${!!niv}`,s=>{Object.assign(s.uniforms,U,niv);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIND+GRIL+'attribute vec3 aMid;varying float vAo;'+(niv?'uniform vec4 uNiv;varying float vNiv;\n':'')).replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 io=instanceMatrix[3].xyz;float zd=zaad(io);vAo=min(color.g,1.1);
 ${niv?'float nd=distance(io.xz,cameraPosition.xz);vNiv=smoothstep(uNiv.x-2.5,uNiv.x+2.5,nd)*(1.-smoothstep(uNiv.y-3.,uNiv.y+3.,nd));if(vNiv<=0.)transformed=vec3(0.);else':''}
 {${vervorm?`transformed=gril(aMid,zd,${f(maat)})+(position-aMid)*gat(aMid,zd,${f(maat)});`:''}
 float vl=zd+dot(aMid,vec3(2.1,3.3,2.7));transformed=sway(transformed,io,${h.toFixed(1)})+(objectNormal*sin(uTime*2.7+vl)+vec3(0.,1.,0.)*sin(uTime*3.9+vl*1.7)*length(position-aMid))*${f(flutter)}*min(1.,position.y);
 // plukjes die al verkleurd zijn: dof groen naast oker
 float tl=.22*sin(dot(aMid,vec3(23.,31.,17.)))+.5+.4*sin(aMid.x*${f(.9*maat)}+zd*5.+aMid.y*${f(.6*maat)})*sin(aMid.z*${f(.8*maat)}+zd*3.);vColor.rgb*=mix(vec3(.88,.95,.95),vec3(1.24,1.03,.72),smoothstep(.35,1.05,tl));
 ${fade?`float fd=distance((modelMatrix*vec4(io,1.)).xz,uCam.xz);transformed*=1.-smoothstep(${(fade*.72).toFixed(1)},${fade.toFixed(1)},fd);`:''}}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;'+(niv?'uniform vec4 uNiv;varying float vNiv;':'')).replace('#include <alphatest_fragment>',(niv?`{float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(uNiv.z>.5?dn>=vNiv:1.-dn>=vNiv+.001)discard;}
`:'')+ALPHA).replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+KROONLICHT)
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=(vAo*.8+.32)*(.86+.24*normal.y);reflectedLight.indirectSpecular*=.35*vAo;
#if NUM_DIR_LIGHTS>0
 ${GRIJS} reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.78,.98,1.02)*vAo*(.6+.4*dot(normal,directionalLights[0].direction)+vAo*vec3(1.6,1.35,.35)*pow(max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),3.)*2.6)*${f(strooi)};
#endif`)})}
// dezelfde vervorming in de schaduwkaart, anders valt de schaduw naast de boom
export function werpMateriaal(T,map,maat=1,vervorm=1){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.45,side:T.DoubleSide});return patch(m,'kroonwerp'+maat+vervorm,s=>{const q=maat.toFixed(3);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GRIL+'attribute vec3 aMid;').replace('#include <begin_vertex>',vervorm?`float zd=zaad(instanceMatrix[3].xyz);vec3 transformed=gril(aMid,zd,${q})+(position-aMid)*gat(aMid,zd,${q});`:'vec3 transformed=position;');
  // in de grovere schaduwzones middelt het bladbeeld uit tot half doorzichtig: zonder deze correctie verdween daar de hele kroonschaduw
  s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','{vec2 tx=vMapUv*vec2(textureSize(map,0));float mip=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));if(diffuseColor.a*(1.+min(mip,5.)*.2)<alphaTest)discard;}')})}
export function schorsMaten(T,U,kaart,norm,vrij=false){const[c,g]=canvas(512,1024),r=rng(77);g.fillStyle='#cfc8ba';g.fillRect(0,0,512,1024);
  const vlek=(x,y,w,h,k)=>{g.fillStyle=k;for(const o of[-512,0,512])for(const p of[-1024,0,1024]){g.beginPath();g.ellipse(x+o,y+p,w,h,0,0,7);g.fill()}};for(let i=0;i<1800;i++){const v=r();vlek(r()*512,r()*1024,8+r()*46,1+r()*5,v<.5?'rgba(244,240,230,.2)':v<.8?'rgba(150,132,112,.13)':'rgba(196,150,110,.12)')}
  for(let i=0;i<560;i++)vlek(r()*512,r()*1024,4+r()*r()*54,.7+r()*1.5,`rgba(44,36,30,${.45+r()*.5})`);
  for(let i=0;i<13;i++){const x=r()*512,y=r()*1024,s=10+r()*r()*58;for(let k=0;k<s*1.5;k++){const a=(r()-.5)*2;vlek(x+a*s,y+(1-Math.abs(a))*s*(r()-.3)*1.1,2+r()*7,1.5+r()*5,`rgba(${28+r()*24},${24+r()*18},${20+r()*14},.75)`)}}
  const bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.anisotropy=8;
  // niv: overgang tussen detailniveaus met hetzelfde puntraster als de bladeren, zodat stammen niet omklappen of door elkaar flikkeren
  const mk=(map,grijs,ns,licht,mos,niv=null)=>{const m=new T.MeshStandardMaterial({map,normalMap:norm,vertexColors:true,roughness:.94,envMapIntensity:.85,side:T.FrontSide});m.shadowSide=T.DoubleSide;m.normalScale.set(ns,ns);m.userData.basis={map,grijs,licht};const E={uGr:{value:grijs},uLi:{value:licht},uMos:{value:mos}};
    return patch(m,'schors'+(niv?'niv':'')+vrij,s=>{Object.assign(s.uniforms,U,E,niv);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIND+GRIL+(niv?'uniform vec4 uNiv;varying float vNiv;':'')+'varying float vH,vZd;varying vec3 vMn,vMp;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vH=position.y*instanceMatrix[1].y;vMn=mat3(instanceMatrix)*objectNormal;vZd=zaad(instanceMatrix[3].xyz);${vrij?'transformed=gril(transformed,vZd,1.);':''}transformed=sway(transformed,instanceMatrix[3].xyz,18.);vMp=(instanceMatrix*vec4(transformed,1.)).xyz;${niv?'{float nd=distance(instanceMatrix[3].xz,cameraPosition.xz);vNiv=smoothstep(uNiv.x-2.5,uNiv.x+2.5,nd)*(1.-smoothstep(uNiv.y-3.,uNiv.y+3.,nd));if(vNiv<=0.)transformed=vec3(0.);}':''}`).replace('#include <color_vertex>','vColor=color;');
      if(niv)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uNiv;varying float vNiv;').replace('#include <alphatest_fragment>','{float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(uNiv.z>.5?dn>=vNiv:1.-dn>=vNiv+.001)discard;}');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH,vZd;varying vec3 vMn,vMp;uniform float uGr,uLi,uMos;').replace('#include <color_fragment>',`float bl=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 gs=vec3(1.,.985,.92)*pow(bl*6.,1.75)/6.;diffuseColor.rgb=mix(diffuseColor.rgb,gs,uGr)*vColor*uLi*(.82+.32*fract(vZd*3.7));
 {vec3 mn=normalize(vMn);float nz=sin(vMp.y*5.1+vMp.x*9.)*.5+sin(vMp.y*13.7-vMp.z*11.)*.3+sin(vMp.x*31.+vMp.y*23.)*.2,k=smoothstep(.12,.72,dot(mn,vec3(-.72,.35,-.45))*.62+nz*.24+.95*exp(-max(vH,0.)*1.5)-.16+.12*fract(vZd*5.3)+.12*(1.-smoothstep(2.,7.,vH)))*uMos;diffuseColor.rgb*=1.-.3*smoothstep(.1,.8,sin(vMp.x*5.+vMp.z*6.+sin(vMp.y*.7)*1.3)*.6+sin(vMp.y*.45+vMp.x*2.)*.4)*uGr;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.11,.03)*(.55+bl*6.),k*.85);diffuseColor.rgb*=mix(1.,.5,smoothstep(.55,-.05,vH));}`).replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=1.05;reflectedLight.indirectSpecular*=.3;')})};
  const set=niv=>[mk(kaart,0,1.3,1.5,.55,niv),mk(kaart,.9,1.6,1.3,1,niv),mk(bt,0,.35,1,.5,niv)],uit=set(null);uit.met=set;return uit}

// Verre bomen: vlak naar de camera met twee vooraf getekende aanzichten (plus hun spiegelbeeld), zodat een boom ook van opzij klopt.
export function verMateriaal(T,U,map,B,struik=-1){const n=B.length,m=new T.MeshStandardMaterial({map,alphaTest:.45,alphaToCoverage:true,roughness:.9,envMapIntensity:.8,side:T.DoubleSide});cover(T,m);
  return patch(m,'ver'+n+'|'+struik,s=>{Object.assign(s.uniforms,U,{uSize:{value:B.map(b=>new T.Vector2(b.R*2,b.H))}});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nuniform vec3 uCam;uniform float uCut;uniform vec2 uSize[${n}];attribute vec2 aVar;varying float vShade,vNiv,vZd;varying vec3 vAan;${GRIL}`)
      .replace('#include <beginnormal_vertex>',`vec3 io=instanceMatrix[3].xyz;vec2 td=uCam.xz-io.xz;float dc=length(td);td/=max(dc,.01);vec3 rt=vec3(td.y,0.,-td.x);vec2 sz=uSize[int(aVar.x+.5)];float he=atan(max(0.,uCam.y-io.y-8.),dc)*.62;vec3 op=vec3(-td.x*sin(he),cos(he),-td.y*sin(he));vec3 objectNormal=normalize(rt*position.x*2.+vec3(td.x,0.,td.y)*.55+vec3(0.,position.y*1.1-.35,0.));vShade=position.y;`)
      .replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;')
      .replace('#include <begin_vertex>',`{float c=cos(aVar.y),k=sin(aVar.y);vec2 l=vec2(td.x*c-td.y*k,td.x*k+td.y*c);float a=floor(aVar.x+.5);vMapUv=vec2((a+(l.y<0.?1.-uv.x:uv.x))/${n}.,uv.y*.5);vAan=vec3((a+(l.x<0.?1.-uv.x:uv.x))/${n}.,uv.y*.5+.5,smoothstep(-.14,.14,abs(l.x)-abs(l.y)));}
 vZd=zaad(io);float cut=uCut;${struik<0?'':`if(int(aVar.x+.5)==${struik})cut=fract(aVar.x)>.1?-50.:112.;`}vNiv=smoothstep(cut-5.,cut+5.,distance(io.xz,cameraPosition.xz));
 vec3 transformed=vNiv<=0.?vec3(0.):rt*position.x*sz.x+op*position.y*sz.y;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vShade,vNiv,vZd;varying vec3 vAan;').replace('#include <map_fragment>',`{float kx=(.05*sin(vShade*7.+vZd*3.)+.035*sin(vShade*15.-vZd*5.))*smoothstep(.2,.5,vShade)/${n}.;vec2 a=vMapUv,b=vAan.xy;float ca=floor(a.x*${n}.),cb=floor(b.x*${n}.);a.x=clamp(a.x+kx,(ca+.01)/${n}.,(ca+.99)/${n}.);b.x=clamp(b.x+kx,(cb+.01)/${n}.,(cb+.99)/${n}.);
 diffuseColor*=vAan.z<.001?texture2D(map,a):vAan.z>.999?texture2D(map,b):mix(texture2D(map,a),texture2D(map,b),vAan.z);diffuseColor.rgb*=vec3(.93,1.,1.12);}`).replace('#include <alphatest_fragment>','if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vNiv)discard;\n'+ALPHA).replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+LEAF(.75))
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.55,1.,vShade);reflectedLight.indirectSpecular*=.2;\n#if NUM_DIR_LIGHTS>0\n'+GRIJS+'#endif')})}
// de aanzichten tekenen: kolom per soort, onder van voren en boven van opzij
export function tekenVer(T,renderer,B,schors,blad){const n=B.length,W=LICHT?112:224,H=LICHT?256:512,rt=new T.WebGLRenderTarget(W*n,H*2,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,samples:LICHT?0:4});rt.texture.anisotropy=4;
  const old={rt:renderer.getRenderTarget(),c:renderer.getClearColor(new T.Color),a:renderer.getClearAlpha(),ac:renderer.autoClear,sm:renderer.shadowMap.autoUpdate},sc=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,0,.1,90);
  const ms=schors.map(m=>{const{map,grijs,licht}=m.userData.basis,b=new T.MeshBasicMaterial({map,vertexColors:true});return patch(b,'verS'+grijs+licht,s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,1.,.94)*pow(l*6.,1.25)/6.,${grijs.toFixed(2)})*${(licht*.85).toFixed(2)};}`)})}),mb=new T.MeshBasicMaterial({map:blad,vertexColors:true,side:T.DoubleSide,alphaTest:.35}),mesh=new T.Mesh(B[0].hi,[ms[0],mb]);mesh.frustumCulled=false;sc.add(mesh);renderer.autoClear=true;renderer.shadowMap.autoUpdate=false;rt.scissorTest=true;cam.position.set(0,0,45);
  B.forEach((b,i)=>{mesh.geometry=b.hi;mesh.material=[ms[b.schors],mb];cam.left=-b.R;cam.right=b.R;cam.top=b.H;cam.bottom=0;cam.updateProjectionMatrix();for(const k of[0,1]){mesh.rotation.y=k?-Math.PI/2:0;rt.viewport.set(i*W,k*H,W,H);rt.scissor.set(i*W,k*H,W,H);renderer.setClearColor(new T.Color().setRGB(...b.rand),0);renderer.setRenderTarget(rt);renderer.render(sc,cam)}});
  renderer.setRenderTarget(old.rt);renderer.setClearColor(old.c,old.a);renderer.autoClear=old.ac;renderer.shadowMap.autoUpdate=old.sm;for(const m of[...ms,mb])m.dispose();return rt}
