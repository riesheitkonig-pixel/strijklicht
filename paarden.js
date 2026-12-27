// Paarden in de wei, op dezelfde manier gemaakt als de koeien (koeien.js): een gesloten huid om versmolten vormen, met losse manen, staart en oren.
// Assen: neus +z, omhoog +y. aVel per punt: r = manen en staart, g = hoef (2+ = oog), b = schaduw in plooien.
import{bol,bot,smelt,net}from'./koeien.js';
const H=Math.hypot,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
function lijf(pose){const lig=pose==='lig',graas=pose==='graas',o=lig?-.74:0,D=[],v=(f,k=.09)=>D.push([f,k]);
  v(bol([0,1.17+o,-.06],[.285,.325,.7]));v(bol([0,1.27+o,-.6],[.275,.285,.31]),.13);v(bol([0,1.17+o,.48],[.235,.33,.27]),.14);v(bot([0,1.44+o,.42],[0,1.42+o,.05],.07,.05),.13);
  const N=graas?[[0,1.24,.6],[0,.74,1.2]]:[[0,1.28+o,.56],[0,1.9+o,1.0]],K=graas?[[0,.74,1.24],[0,.2,1.42]]:[[0,1.98+o,1.04],[0,1.66+o,1.47]];
  v(bot(N[0],N[1],.25,.125,.52),.16);v(bot([0,N[0][1]-.14,N[0][2]+.08],[0,N[1][1]-.12,N[1][2]-.01],.13,.07,.6),.1);
  v(bot(K[0],K[1],.128,.066,.74),.08);v(bol([.045,mix(K[0][1],K[1][1],.22)-.03,mix(K[0][2],K[1][2],.22)-(graas?.05:.04)],[.045,.1,.09]),.06);v(bol([0,K[1][1]-.005,K[1][2]+.01],[.056,.062,.065]),.04);
  if(!lig){v(bot([.14,1.1,.48],[.15,.62,.5],.125,.066),.1);v(bol([.15,.58,.505],[.054,.07,.056]),.04);v(bot([.15,.55,.5],[.15,.2,.49],.043,.036),.04);v(bol([.15,.17,.495],[.046,.05,.05]),.03);v(bot([.15,.11,.515],[.15,.035,.535],.045,.062),.025);
    v(bot([.15,1.16,-.62],[.17,.74,-.58],.215,.1),.12);v(bot([.17,.74,-.6],[.165,.55,-.79],.088,.052),.07);v(bol([.165,.55,-.79],[.048,.07,.052]),.04);v(bot([.165,.52,-.785],[.165,.2,-.74],.045,.037),.04);v(bol([.165,.17,-.735],[.047,.05,.05]),.03);v(bot([.165,.11,-.72],[.165,.035,-.695],.046,.063),.025)}
  else{v(bot([.2,.3,.52],[.27,.09,.3],.11,.055),.08);v(bot([.27,.08,.3],[.24,.055,.72],.05,.042),.05);v(bot([.24,.36,-.6],[.38,.13,-.28],.2,.085),.12);v(bot([.38,.1,-.28],[.4,.055,-.72],.06,.042),.05)}
  return{f:(x,y,z)=>{const a=Math.abs(x);let d=9;for(const[g,k]of D)d=smelt(d,g(a,y,z),k);return d},K,N,o,hoog:graas?1.7:lig?1.5:2.28}}
function vorm(pose,fijn){const L=lijf(pose),{f,K,N,o}=L,{p,ix}=net(L,fijn?.036:.075),n=[],k=[],e=.006,lig=pose==='lig',graas=pose==='graas';
  for(let i=0;i<p.length;i+=3){const[x,y,z]=[p[i],p[i+1],p[i+2]],a=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=H(...a)||1;a.forEach((q,j)=>a[j]=q/l);n.push(...a);k.push(0,lig?-1:y<.09?1:0,cl(.42+f(x+a[0]*.13,y+a[1]*.13,z+a[2]*.13)*4.4,.35,1))}
  const vlak=(P,kl)=>{const s=p.length/3,[a,b,c]=P,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=H(...q)||1;for(const v of P){p.push(...v);n.push(q[0]/l,q[1]/l,q[2]/l);k.push(...kl)}for(let i=2;i<P.length;i++)ix.push(s,s+i-1,s+i)};
  // ring van punten rond een lijn: staart, oren, ogen
  const pijp=(C,R,kl,sx=1,m=fijn?8:5)=>{const s=p.length/3;C.forEach((c,i)=>{for(let j=0;j<=m;j++){const b=j/m*6.2832,X=Math.cos(b),Z=Math.sin(b);p.push(c[0]+X*R[i]*sx,c[1],c[2]+Z*R[i]);n.push(X,0,Z);k.push(...kl)}});for(let i=0;i<C.length-1;i++)for(let j=0;j<m;j++){const a=s+i*(m+1)+j;ix.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}};
  const st=lig?[[0,.62,-.9],[.05,.42,-1.04],[.16,.16,-1.06],[.3,.05,-1.0]]:[[0,1.42,-.86],[0,1.34,-.99],[0,1.05,-1.05],[.01,.72,-1.04],[.02,.45,-1.0]];pijp(st,lig?[.05,.075,.075,.02]:[.04,.065,.09,.08,.015],[1,0,.9]);
  for(const s of[-1,1]){const a=[s*.058,K[0][1]+(graas?.06:.1),K[0][2]-(graas?.09:.03)],h=graas?[0,.05,-.13]:[0,.15,.01];pijp([a,[a[0]+s*.012,a[1]+h[1]*.5,a[2]+h[2]*.5],[a[0]+s*.004,a[1]+h[1],a[2]+h[2]]],[.032,.036,.003],[0,0,.85],.75);
    if(fijn){const t=.32,y=mix(K[0][1],K[1][1],t)+(graas?.02:.035),z=mix(K[0][2],K[1][2],t)+(graas?.05:.03);pijp([[s*.084,y-.02,z],[s*.09,y,z],[s*.084,y+.02,z]],[.004,.021,.004],[0,3,1],.8)}}
  // manen: plukken die van de nek naar een kant vallen, en een kuif
  const M=fijn?13:6;for(let i=0;i<M;i++){const t=i/M,u=(i+1.25)/M,q=v=>{const y=mix(N[0][1]+.2,N[1][1]+.16,v),z=mix(N[0][2]-.16,N[1][2]-.05,v),r=graas?[0,mix(N[0][1]+.24,N[1][1]+.12,v),mix(N[0][2]+.02,N[1][2]+.1,v)]:[0,y,z];return r};const a=q(t),b=q(u),l=.2+.07*Math.sin(i*2.7),dx=mix(.205,.125,t);
    vlak([[a[0]-.012,a[1]+.03,a[2]],[b[0]-.012,b[1]+.03,b[2]],[dx*.62,(a[1]+b[1])/2-.02,(a[2]+b[2])/2+.01],[dx,b[1]-l*.55,b[2]+.02],[dx+.012,b[1]-l,b[2]+.035],[dx+.008,a[1]-l*.9,a[2]+.03]],[1,0,.75+.25*(i%2)])}
  vlak([[-.03,K[0][1]+.13,K[0][2]-.02],[.035,K[0][1]+.13,K[0][2]-.02],[.02,mix(K[0][1],K[1][1],.3)+.1,mix(K[0][2],K[1][2],.3)+.075],[-.01,mix(K[0][1],K[1][1],.38)+.08,mix(K[0][2],K[1][2],.38)+.085]],[1,0,.9]);
  return{p:new Float32Array(p),n:new Float32Array(n),k:new Float32Array(k),ix:new Uint16Array(ix)}}
let klaar=null;export const paardData=()=>['sta','graas','lig'].map(p=>[true,false].map(f=>vorm(p,f))),paardenVooraf=d=>{klaar=d};
const geo=(T,{p,n,k,ix})=>{const g=new T.BufferGeometry;for(const[q,a]of[['position',p],['normal',n],['aVel',k]])g.setAttribute(q,new T.BufferAttribute(a,3));g.setIndex(new T.BufferAttribute(ix,1));return g};
export function maakPaarden(T){// aEigen: zaadje, vacht (0 bruin, .3 vos, .6 zwart, .9 schimmel), aftekening
  const mat=new T.MeshStandardMaterial({roughness:.55,envMapIntensity:.95,side:T.DoubleSide});mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aEigen,aVel;varying vec3 vEigen,vVel,vPlek;').replace('#include <begin_vertex>','#include <begin_vertex>\n vEigen=aEigen;vVel=aVel;vPlek=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vEigen,vVel,vPlek;
float ph(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float pn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
     .replace('#include <map_fragment>',`float lig=step(vVel.g,-.5);vec3 kp=vPlek;float zd=vEigen.x*61.,v=vEigen.y;
 vec3 b=v<.15?vec3(.15,.055,.022):v<.45?vec3(.27,.095,.032):v<.75?vec3(.017,.014,.013):vec3(.46,.45,.43),m=v<.15?vec3(.012,.01,.01):v<.45?vec3(.34,.16,.07):v<.75?vec3(.01,.009,.009):vec3(.3,.29,.28);
 float grof=pn(kp*3.+zd),haar=pn(kp*vec3(170.,46.,80.));b*=.82+.36*grof;b*=.86+.28*haar;if(v>=.75)b*=.84+.2*smoothstep(.2,.8,pn(kp*13.+zd));
 if(v<.15)b=mix(b,m,(1.-lig)*smoothstep(.72,.5,kp.y)*step(kp.z,.8));
 float sok=step(.5,fract(vEigen.z*7.))*(1.-lig)*smoothstep(.27,.24,kp.y+.03*pn(kp*20.+zd))*step(kp.z,.8);b=mix(b,vec3(.6,.57,.52),sok);
 float mk=max(clamp(vVel.r,0.,1.),0.);float str=pn(kp*vec3(140.,9.,60.)+zd);b=mix(b,m*(.6+.9*str),mk);
 b=mix(b,vec3(.05,.042,.035),clamp(vVel.g,0.,1.)*step(vVel.g,1.5));b=mix(b,vec3(.006),step(2.,vVel.g));diffuseColor.rgb=b*vVel.b;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.12,step(2.,vVel.g));')
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vVel.b;reflectedLight.indirectSpecular*=vVel.b*.6;')};mat.customProgramCacheKey=()=>'koe-paard';
  klaar??=paardData();return klaar.map(([a,b])=>({fijn:geo(T,a),grof:geo(T,b),mat}))}
