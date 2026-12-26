// Koeien uit een gesloten huid: het lijf is een som van vloeiend versmolten vormen, waar een net omheen wordt getrokken (surface nets). Drie houdingen: staan, grazen, liggen.
// Assen: neus +z, omhoog +y. Kleurkanalen per punt: r = kale huid (snuit, uier), g = hoef, b = schaduw in plooien.
const H=Math.hypot,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
export const bol=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=H(a,b,d),q=H(a/r[0],b/r[1],d/r[2]);return q<1e-9?-Math.min(...r):k*(k-1)/q};
export const bot=(a,b,r0,r1,sx=1)=>{const d=[(b[0]-a[0])/sx,b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2;return(x,y,z)=>{const p=(x-a[0])/sx,q=y-a[1],s=z-a[2],t=cl((p*d[0]+q*d[1]+s*d[2])/l);return(H(p-d[0]*t,q-d[1]*t,s-d[2]*t)-mix(r0,r1,t))*Math.min(1,sx)}};
export const smelt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function lijf(pose){const lig=pose==='lig',graas=pose==='graas',o=lig?-.56:0,D=[],v=(f,k=.09)=>D.push([f,k]);
  v(bol([0,1.0+o,.02],[.335,.375,.78]));v(bol([0,.93+o,-.2],[.35,.33,.5]),.12);v(bol([0,1.12+o,-.68],[.265,.25,.27]),.12);v(bol([0,1.03+o,.55],[.255,.36,.29]),.14);
  v(bot([0,1.35+o,.52],[0,1.355+o,-.72],.055,.05),.1);v(bol([.18,1.29+o,-.52],[.07,.05,.13]),.17);v(bol([.12,1.27+o,-.9],[.05,.05,.06]),.08);v(bol([0,.74+o,.68],[.11,.17,.17]),.13);
  const N=graas?[[0,1.12,.66],[0,.72,1.17]]:[[0,1.16+o,.66],[0,1.43+o,1.1]],K=graas?[[0,.66,1.22],[0,.21,1.45]]:[[0,1.47+o,1.14],[0,1.25+o,1.53]];
  v(bot(N[0],N[1],.235,.125,.56),.17);v(bot([0,N[0][1]-.18,N[0][2]+.06],[0,N[1][1]-.12,N[1][2]-.02],.11,.05,.45),.1);// halskwab
  v(bot(K[0],K[1],.128,.072,.84),.08);v(bol([0,K[0][1]+.05,K[0][2]-.01],[.1,.07,.09]),.05);v(bol([.075,mix(K[0][1],K[1][1],.26)+.035,mix(K[0][2],K[1][2],.26)+(graas?.05:.02)],[.035,.03,.04]),.04);
  v(bol([0,K[1][1]-(graas?.02:.015),K[1][2]+(graas?.01:.02)],[.078,.062,.055]),.07);v(bot([0,mix(K[0][1],K[1][1],.35)-.09,mix(K[0][2],K[1][2],.35)-(graas?.06:.02)],[0,K[1][1]-.055,K[1][2]-.03],.06,.045,.85),.05);
  if(!lig){// voorbeen, knie, kogel, hoef; achterbeen met hak
    v(bot([.16,.98,.55],[.155,.52,.585],.125,.066),.1);v(bol([.155,.49,.592],[.06,.075,.063]),.05);v(bot([.155,.46,.58],[.155,.17,.57],.046,.04),.04);v(bol([.155,.14,.575],[.05,.05,.056]),.04);v(bot([.155,.1,.585],[.155,.035,.6],.052,.062),.025);
    v(bot([.17,1.05,-.66],[.18,.66,-.62],.2,.105),.12);v(bot([.18,.68,-.63],[.17,.5,-.79],.1,.056),.07);v(bol([.17,.5,-.8],[.052,.07,.055]),.04);v(bot([.17,.47,-.79],[.17,.17,-.735],.046,.042),.04);v(bol([.17,.14,-.73],[.052,.05,.058]),.04);v(bot([.17,.1,-.72],[.17,.035,-.7],.053,.063),.025);
    v(bol([0,.68,-.42],[.17,.13,.21]),.07)}
  else{v(bot([.24,.3,.6],[.3,.09,.35],.11,.06),.08);v(bot([.3,.08,.35],[.27,.06,.72],.055,.045),.05);v(bol([.27,.055,.76],[.05,.045,.07]),.03);v(bot([.27,.36,-.6],[.4,.13,-.3],.2,.09),.12);v(bot([.4,.1,-.3],[.42,.06,-.72],.065,.045),.05);v(bot([.42,.06,-.7],[.4,.05,-.52],.05,.05),.03)}
  return{f:(x,y,z)=>{const a=Math.abs(x);let d=9;for(const[g,k]of D)d=smelt(d,g(a,y,z),k);return d},K,o}}
export function net(L,c){const{f}=L,X=Math.ceil(.56/c)*2,Y=Math.ceil((L.hoog||1.66)/c),Z=Math.ceil(2.9/c),x0=-X*c/2,y0=L.o?-.03:-.045,z0=-1.12,I=(i,j,k)=>i+(X+1)*(j+(Y+1)*k),V=new Float32Array((X+1)*(Y+1)*(Z+1));
  for(let k=0;k<=Z;k++)for(let j=0;j<=Y;j++)for(let i=0;i<=X/2;i++){const v=f(x0+i*c,y0+j*c,z0+k*c);V[I(i,j,k)]=V[I(X-i,j,k)]=v}
  const p=[],ix=[],at=new Int32Array(V.length).fill(-1),E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let n=0,s=[0,0,0];for(const e of E){const a=V[I(i+e[0],j+e[1],k+e[2])],b=V[I(i+e[3],j+e[4],k+e[5])];if(a<0!==b<0){const t=a/(a-b);n++;for(let q=0;q<3;q++)s[q]+=mix(e[q],e[q+3],t)}}if(n){at[I(i,j,k)]=p.length/3;p.push(x0+(i+s[0]/n)*c,y0+(j+s[1]/n)*c,z0+(k+s[2]/n)*c)}}
  const vlak=(a,b,d,e,om)=>{if(Math.min(a,b,d,e)<0)return;om?ix.push(a,b,d,a,d,e):ix.push(a,d,b,a,e,d)};
  for(let k=1;k<Z;k++)for(let j=1;j<Y;j++)for(let i=1;i<X;i++){const v=V[I(i,j,k)]<0;if(v!==V[I(i+1,j,k)]<0)vlak(at[I(i,j-1,k-1)],at[I(i,j,k-1)],at[I(i,j,k)],at[I(i,j-1,k)],v);if(v!==V[I(i,j+1,k)]<0)vlak(at[I(i-1,j,k-1)],at[I(i-1,j,k)],at[I(i,j,k)],at[I(i,j,k-1)],v);if(v!==V[I(i,j,k+1)]<0)vlak(at[I(i-1,j-1,k)],at[I(i,j-1,k)],at[I(i,j,k)],at[I(i-1,j,k)],v)}
  return{p,ix}}
function vorm(pose,fijn){const L=lijf(pose),{f,K,o}=L,{p,ix}=net(L,fijn?.034:.07),n=[],k=[],e=.006,lig=pose==='lig',graas=pose==='graas';
  const kop=K[1];for(let i=0;i<p.length;i+=3){const[x,y,z]=[p[i],p[i+1],p[i+2]],a=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=H(...a)||1;a.forEach((q,j)=>a[j]=q/l);n.push(...a);
    const snuit=1-cl((H(x,y-kop[1]+.01,z-kop[2]-.05)-.075)/.03),uier=lig?0:1-cl((H(x/.17,(y-.65)/.115,(z+.42)/.2)-1)/.12),ao=cl(.42+f(x+a[0]*.13,y+a[1]*.13,z+a[2]*.13)*4.4,.3,1)*(lig?1:mix(.72,1,cl((y-.55)/.4+Math.abs(x)*0+cl(Math.abs(a[0])))));
    k.push(cl(Math.max(snuit,uier)),lig?-1:y<.085?1:0,ao)}
  // losse delen: oren, ogen, neusgaten, staart, spenen, oormerken
  const net2=(R,kl)=>{const s=p.length/3,w=R[0].length;for(const r of R)for(const q of r){p.push(...q.slice(0,3));n.push(0,0,0);k.push(...kl)}for(let i=0;i<R.length-1;i++)for(let j=0;j<w-1;j++){const a=s+i*w+j;ix.push(a,a+1,a+w+1,a,a+w+1,a+w)}const N=n;for(let i=0;i<R.length;i++)for(let j=0;j<w;j++){const P=(u,v)=>R[Math.min(R.length-1,Math.max(0,u))][v<0?w-2:v>=w?1:v],a=P(i,j+1),b=P(i,j-1),c=P(i+1,j),d=P(i-1,j),t=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],q=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],m=[t[1]*q[2]-t[2]*q[1],t[2]*q[0]-t[0]*q[2],t[0]*q[1]-t[1]*q[0]],z=(s+i*w+j)*3;let l=H(...m);if(l<1e-9){const M=[0,0,0];R.forEach(r=>M.forEach((_,v)=>M[v]+=r[0][v]/R.length));m.forEach((_,v)=>m[v]=P(i,j)[v]-M[v]);l=H(...m)||1}for(let v=0;v<3;v++)N[z+v]=m[v]/l}};
  const S=fijn?10:5,bolm=(c,r,kl,X=[1,0,0],Y=[0,1,0],Z=[0,0,1])=>{const m=fijn?7:4;net2(Array.from({length:m+1},(_,i)=>Array.from({length:S+1},(_,j)=>{const a=i/m*Math.PI,b=j/S*6.2832,u=Math.cos(a)*r[0],v=Math.sin(a)*Math.cos(b)*r[1],w=Math.sin(a)*Math.sin(b)*r[2];return[0,1,2].map(q=>c[q]+X[q]*u+Y[q]*v+Z[q]*w)})),kl)},pijp=(P,r,kl)=>net2(P.map((c,i)=>Array.from({length:S+1},(_,j)=>{const b=j/S*6.2832;return[c[0]+Math.cos(b)*r[i],c[1]+Math.sin(b)*r[i]*.2,c[2]+Math.sin(b)*r[i]]})),kl);
  for(const s of[-1,1]){const oy=K[0][1]+(graas?.045:.02),oz=K[0][2]-(graas?.05:.015);bolm([s*.2,oy,oz],[.128,.062,.02],[.12,0,.75],[s*.97,-.18,-.12],[.18*s,.95,.2],[0,-.2,.97]);
    if(fijn){bolm([s*.215,oy-.012,oz+.026],[.02,.03,.004],[2,0,1]);const t=.27,ey=mix(K[0][1],K[1][1],t)+(graas?.03:.035),ez=mix(K[0][2],K[1][2],t)+(graas?.055:.025);bolm([s*.103,ey,ez],[.012,.02,.024],[0,3,1]);bolm([s*.036,kop[1]+(graas?-.022:.008),kop[2]+(graas?.052:.066)],[.012,.01,.012],[0,3,1]);if(!lig)for(const z of[-.34,-.49])bolm([s*.065,.55,z],[.014,.045,.014],[1,0,.8])}}
  const st=lig?[[0,1.28+o,-.93],[.03,1.0+o,-1.02],[.12,.78+o,-1.03],[.25,.64+o,-.98]]:[[0,1.29,-.92],[0,1.22,-.99],[0,1.02,-1.02],[.01,.78,-1.0],[.02,.58,-.98]];pijp(st,st.map((_,i)=>mix(.034,.014,i/(st.length-1))),[0,0,.9]);const q=st.at(-1);bolm([q[0],q[1]-.09,q[2]],[.045,.13,.045],[0,0,.7]);
  return{p:new Float32Array(p),n:new Float32Array(n),k:new Float32Array(k),ix:new Uint16Array(ix)}}
// alle vormen als losse getallen; mag vooraf in een rekendraad (koeienVooraf), anders pas als ze nodig zijn
const HOUD=['sta','graas','lig'];let klaar=null;export const koeData=()=>HOUD.map(p=>[true,false].map(f=>vorm(p,f))),koeienVooraf=d=>{klaar=d};
const geo=(T,{p,n,k,ix})=>{const g=new T.BufferGeometry;for(const[q,a]of[['position',p],['normal',n],['aVel',k]])g.setAttribute(q,new T.BufferAttribute(a,3));g.setIndex(new T.BufferAttribute(ix,1));return g};
export function maakKoeien(T){// aEigen: zaadje, bruin (0/1), vuil
  const mat=new T.MeshStandardMaterial({roughness:.82,envMapIntensity:.9,side:T.DoubleSide});mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aEigen,aVel;varying vec3 vEigen,vVel,vPlek;').replace('#include <begin_vertex>','#include <begin_vertex>\n vEigen=aEigen;vVel=aVel;vPlek=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vEigen,vVel,vPlek;
float kh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float kn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
     .replace('#include <map_fragment>',`vec3 kp=vPlek;kp.y+=vVel.g<-.5?.56:0.;float zd=vEigen.x*61.;float vlek=kn(kp*vec3(2.2,1.9,1.75)+zd)+.16*kn(kp*9.+zd)-.08+.028*(kn(kp*vec3(60.,60.,60.))-.5);
 vlek+=.55*smoothstep(1.02,1.2,kp.z)-.9*smoothstep(.052,.028,abs(kp.x)+.02*kn(kp*14.+zd))*smoothstep(1.08,1.2,kp.z);// donkere kop met bles
 vlek-=.42*smoothstep(.62,.5,kp.y)*step(.03,vEigen.z)+.25*smoothstep(-.95,-1.02,kp.z);
 float d=smoothstep(.475,.5,vlek);vec3 donker=mix(vec3(.0125,.0115,.0125),vec3(.2,.066,.026),vEigen.y),wit=vec3(.6,.575,.525);vec3 k=mix(wit,donker,d);
 float haar=kn(kp*vec3(150.,42.,70.))*.6+kn(kp*vec3(320.,90.,160.))*.4;k*=.72+.56*haar;k+=.02*d*pow(haar,3.);
 float mod=smoothstep(.75,.1,kp.y)*.55+.35*smoothstep(-.6,-.95,kp.z);k=mix(k,vec3(.13,.09,.05),mod*smoothstep(.42,.7,kn(kp*7.+zd*1.7))*vEigen.z);
 float rz=step(1.5,vVel.r);k=mix(k,mix(vec3(.36,.2,.17),vec3(.055,.045,.045),kp.z>.9?.35+.6*step(.4,fract(vEigen.x*7.))*(1.-vEigen.y):0.)*(.8+.4*haar),min(1.,vVel.r)*(1.-rz));k=mix(k,vec3(.85,.52,.02),rz);
 k=mix(k,vec3(.045,.036,.03),clamp(vVel.g,0.,1.));k=mix(k,vec3(.006),step(2.,vVel.g));diffuseColor.rgb=k*vVel.b;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.12,step(2.,vVel.g));roughnessFactor=mix(roughnessFactor,.45,clamp(vVel.r,0.,1.)*.8);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 q=vPlek*vec3(130.,38.,62.);float a=kn(q),fw=clamp(1.-length(fwidth(q))*.8,0.,1.);normal=normalize(normal+(vec3(kn(q+vec3(.7,0,0)),kn(q+vec3(0,.7,0)),kn(q+vec3(0,0,.7)))-a)*.55*fw*(1.-step(2.,vVel.g)));}`)
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vVel.b;reflectedLight.indirectSpecular*=vVel.b*.6;')};mat.customProgramCacheKey=()=>'koe';
  klaar??=koeData();return klaar.map(([a,b])=>({fijn:geo(T,a),grof:geo(T,b),mat}))}
