// Materialen van De Steenoven: grond en weg uit dezelfde fotolagen als de andere banen, plus beton, tasstenen, staal, hout en water.
import * as T from 'three';import{canvas,rng,noiseTexture,buildingTextures}from'./world-tex.js';
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
function normaal(c,k){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,[o,g]=canvas(W,H),im=g.createImageData(W,H),h=(x,y)=>d[(((y+H)%H)*W+(x+W)%W)*4+1]/255;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(h(x-1,y)-h(x+1,y))*k,b=(h(x,y+1)-h(x,y-1))*k,l=1/Math.hypot(a,b,1),j=(y*W+x)*4;im.data[j]=127.5+a*l*127.5;im.data[j+1]=127.5+b*l*127.5;im.data[j+2]=127.5+l*127.5;im.data[j+3]=255}g.putImageData(im,0,0);return tex(o,false)}
const PARS=`precision highp sampler2DArray;
uniform sampler2DArray tCol,tNrm;uniform sampler2D tNoise;uniform float uNat,uTijd;uniform vec2 uLijn;varying vec3 vW,vN0;varying vec4 vS;varying vec4 vB;
vec3 gC,gN;vec2 gA,dX,dY;
void lay(float l,vec2 uv,float s,mat2 R,float w,vec3 tint){if(w<.004)return;vec2 q=R*uv/s,gx=R*dX/s,gy=R*dY/s;vec4 c=textureGrad(tCol,vec3(q,l),gx,gy),n=textureGrad(tNrm,vec3(q,l),gx,gy);
 float k=w>.996?1.:mix(w,clamp((w*1.5-.25+(c.a-.42)*.9),0.,1.),.8);vec2 t=(n.rg*2.-1.)*vec2(1.,-1.)*R;gC=mix(gC,c.rgb*tint,k);gN=mix(gN,vec3(t.x,1.,t.y),k);gA=mix(gA,n.ba,k);}
float lijn(float x,float m,float h){float w=fwidth(x)+.004;return 1.-smoothstep(h-w*.5,h+w*.5,abs(x-m));}
`;
const MAIN=`
 vec2 w=vW.xz;dX=dFdx(w);dY=dFdy(w);vec3 n1=texture2D(tNoise,w/61.).rgb,n2=texture2D(tNoise,w/7.3).rgb,n3=texture2D(tNoise,w/1.37).rgb;
 float dist=length(vW-cameraPosition);mat2 I=mat2(1.,0.,0.,1.),J=mat2(.8,.6,-.6,.8);gC=vec3(.1);gN=vec3(0.,1.,0.);gA=vec2(1.,.9);
 // vS = grind, klei, klinkers, kaal
 float br=(n2.r-.5)*.55+(n3.g-.5)*.3,wg=smoothstep(.36,.64,vS.x+br*step(.01,vS.x)),wk=smoothstep(.34,.66,vS.y+br*step(.01,vS.y)),wb=smoothstep(.45,.55,vS.z+br*.35*step(.01,vS.z));
 vec3 gt=mix(vec3(.78,.84,.62),vec3(1.12,1.,.72),n1.r)*mix(.78,1.14,n2.b);
 lay(6.,w,2.2,I,1.,gt);lay(6.,w,7.9,J,.42*smoothstep(8.,50.,dist),gt);
 lay(2.,w,2.1,I,wg,vec3(1.16,1.,.84)*mix(.8,1.12,n1.g)*mix(.86,1.1,n2.g));lay(2.,w,6.7,J,wg*.4,vec3(1.1,.95,.8));
 // baksteengruis kleurt het terrein rood
 {float gr=wg*smoothstep(.42,.7,n1.b*.55+n2.r*.45);gC*=mix(vec3(1.),vec3(1.38,.86,.66),gr*.85);}
 lay(2.,w,3.4,J,wk,vec3(1.5,1.06,.66)*mix(.78,1.12,n2.r));lay(4.,w,2.05,I,wb*(.94-.3*smoothstep(.6,.85,n2.g)),vec3(1.22,.86,.74)*mix(.75,1.1,n1.g));
 // vochtige oever
 {float o=1.-smoothstep(-1.5,-.5,vW.y+(n2.r-.5)*.5);gC=mix(gC,gC*vec3(.46,.42,.36),o);gA.y=mix(gA.y,.45,o);}
 float op=0.,sp=0.,verf=0.,a=abs(vB.x),W=vB.z,nk=1.;
#ifdef BAAN
 {float bt=smoothstep(.45,.55,vB.w),s=vB.y,rn=(n2.g-.5)*.2+(n3.r-.5)*.14;op=1.-smoothstep(W+.52,W+.62,a+rn*.25);
 // versleten berm naast de weg
 lay(2.,w,1.9,I,(1.-smoothstep(W+.4,W+2.1,a+rn*3.))*.75,vec3(1.05,.94,.8));
 if(op>.003){vec3 bC=gC,bN=gN;vec2 bA=gA;float mac=mix(.86,1.1,n1.b)*mix(.93,1.06,n2.r),sl=sin(s*.011)*1.3;
  sp=exp(-pow((abs(vB.x-sl)-.82)/.36,2.));float sp2=exp(-pow((abs(vB.x+sl*.7-.6)-.84)/.3,2.))*.5;float slijt=max(sp,sp2)*mix(.55,1.,texture2D(tNoise,vec2(vB.x*.21,s*.006)).r);
  lay(3.,w,1.5,I,1.,vec3(1.02,1.02,1.03)*mac);lay(3.,w,5.3,J,.4,vec3(.98,.98,1.)*mac);gC*=1.-.34*slijt;
  // langsnaad en reparaties
  gC*=1.-.35*lijn(vB.x,.06*sin(s*.4),.012);{float v=step(.79,texture2D(tNoise,vec2(floor(s/11.)*.137,floor(vB.x/3.5+4.)*.271)).g);gC*=1.-.13*v;}
  if(bt>.01){vec3 b=vec3(.315,.298,.268)*mix(.72,1.18,n1.g)*mix(.84,1.12,n2.b)*mix(.93,1.06,n3.r);vec2 pl=vec2(vB.x,s);float jw=min(abs(fract(pl.y/5.+.5)-.5)*5.,abs(abs(pl.x)-W*.5));if(abs(pl.x)<.4)jw=min(jw,abs(pl.x));float fj=fwidth(s)+fwidth(vB.x)+.006;b*=1.-.55*(1.-smoothstep(.012,.02+fj,jw));b*=1.+.09*(fract(sin(dot(floor(vec2(pl.x/(W*.5)+4.,pl.y/5.+.5)),vec2(12.9,78.2)))*43758.5)-.5)*2.;b*=1.-.36*slijt;b*=1.-.25*smoothstep(.62,.8,n2.g*.6+n1.r*.4);
   gC=mix(gC,b,bt);gN=mix(gN,vec3(gN.x*.25,1.,gN.z*.25),bt);gA=mix(gA,vec2(1.,.8),bt);}
  // rollaag van bakstenen langs de rand
  {float rl=smoothstep(W-.01,W+.01,a)*(1.-bt),st=fract(s/.105),q=fract(sin(floor(s/.105)*12.7)*4375.5),fd=1.-smoothstep(.03,.16,fwidth(s/.105)*.3);vec3 b=mix(vec3(.30,.095,.05),vec3(.4,.17,.095),q)*mix(.75,1.1,n2.r);b*=mix(.82,mix(.35,1.,smoothstep(.02,.12,st)*smoothstep(1.,.9,st)),fd);gC=mix(gC,b,rl);gN=mix(gN,vec3(0.,1.,0.),rl*.8);}
  verf=lijn(a,W-.22,.075);float ds=s-uLijn.x,fi=s-uLijn.y;verf=max(verf,lijn(ds,3.2,.16)*step(a,W-.2));for(int i=0;i<2;i++)verf=max(verf,lijn(ds,-4.6-float(i)*7.,.05)*step(1.,a)*step(a,3.3));
  if(abs(fi)<1.8&&a<W-.15)verf=max(verf,mod(floor((vB.x+20.)/.9)+floor((fi+9.)/.9),2.));
  verf*=smoothstep(.1,.42,n3.g*.5+n2.b*.4+.2)*(1.-.5*slijt);gC=mix(gC,vec3(.66,.64,.58),verf*.92);
  gC=mix(bC,gC,op);gN=mix(bN,gN,op);gA=mix(bA,gA,op);gA.y=mix(gA.y,gA.y-.16*slijt,op);nk=mix(1.,.55,op);}}
#endif
 float natR=.95;if(uNat>.5){float plas=op*smoothstep(.57,.69,n1.g*.46+n2.r*.4+n3.b*.08+sp*.13)*step(.985,normalize(vN0).y);gC*=mix(.7,.52,op)*(1.-.35*plas);natR=mix(mix(.8,.33,op),.08,plas);gN.xz*=mix(1.,.5,op)*(1.-.92*plas);gA.x=mix(gA.x,1.,plas);
  if(plas>.15&&dist<24.){for(int i=0;i<2;i++){vec2 g=w/(.34+.17*float(i))+float(i)*3.7,id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),t=fract(uTijd*(1.3+h)+h*9.);vec2 o=f-(vec2(fract(h*17.3),fract(h*31.7))-.5)*.5;float r=length(o)-t*.4;gN.xz+=o/(length(o)+.01)*sin(r*48.)*exp(-r*r*190.)*(1.-t)*.42*plas*(1.-dist/24.);}}}
 diffuseColor.rgb=gC;
`;
// voor de grindgroeve: geel zand en grijs grind in plaats van klei en baksteengruis, en doffer
const ZAND=s=>s.replace('vec3(1.38,.86,.66),gr*.85','vec3(1.05,1.02,.96),gr*.85').replace('vec3(1.16,1.,.84)*mix','vec3(1.16,1.13,1.04)*mix').replace('vec3(1.1,.95,.8)','vec3(1.06,1.03,.95)').replace('mix(vec3(.30,.095,.05),vec3(.4,.17,.095),q)','mix(vec3(.2,.19,.17),vec3(.28,.265,.24),q)').replace('float op=0.,sp=0.','{float gl=dot(gC,vec3(.3,.55,.15)),zd=wg*.78;gC=mix(gC,gl*mix(vec3(1.16,1.02,.8),vec3(1.5,1.2,.78),smoothstep(.35,.7,n2.r*.6+n1.b*.4)),zd);gA.y=mix(gA.y,1.,wg*.75);}\n float op=0.,sp=0.');
export function grondMat(U,baan,kuil=false){const m=new T.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.85});if(baan)m.defines={...m.defines,BAAN:1};m.customProgramCacheKey=()=>'steengrond'+baan+kuil;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aSoort;attribute vec4 aBaan;varying vec3 vW,vN0;varying vec4 vS,vB;').replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;vN0=normal;vS=aSoort;vB=aBaan;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+PARS).replace('#include <map_fragment>',kuil?ZAND(MAIN):MAIN).replace('#include <roughnessmap_fragment>','float roughnessFactor=uNat>.5?natR:clamp(gA.y,'+(kuil?'.86':'.55')+',1.);')
     .replace('#include <normal_fragment_maps>','{float k=1.35*nk*mix(1.,.5,smoothstep(20.,120.,dist));vec3 nw=normalize(normalize(vN0)*max(gN.y,.2)+vec3(gN.x,0.,gN.z)*k);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}')
     .replace('#include <aomap_fragment>','float gao=mix(.4,1.,gA.x);reflectedLight.indirectDiffuse*=gao;reflectedLight.indirectSpecular*=gao*.7;')};return m}
export function maakMat(arr,kuil=false){
  const U={tCol:{value:arr.col},tNrm:{value:arr.nrm},tNoise:{value:noiseTexture(T)},uNat:{value:0},uTijd:{value:0},uLijn:{value:new T.Vector2}},M={U,grond:grondMat(U,false,kuil),baan:grondMat(U,true,kuil)},r=rng(7);
  const std=o=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMapIntensity:.85,...o}),per=(t,u,v)=>{t.repeat.set(1/u,1/v);return t};// uv in meters
  const bt=buildingTextures(T);M.steen=std({map:per(bt.brick,1.76,.88),normalMap:per(bt.brickN,1.76,.88),roughness:.9});M.pan=std({map:per(bt.roof,.9,1.3),normalMap:per(bt.roofN,.9,1.3),roughness:.75});M.hout=std({map:per(bt.plank,1.3,2.6),roughness:.85});
  {// beton: vlekken, gietnaden en gaatjes van de bekisting; tegel van 4 m
    const N=512,[c,g]=canvas(N);g.fillStyle='#a9a59b';g.fillRect(0,0,N,N);for(let i=0;i<420;i++){const x=r()*N,y=r()*N,q=20+r()*90,v=r()<.5?'70,66,58':'214,208,194';for(const ox of[0,N,-N])for(const oy of[0,N,-N]){const G=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,q);G.addColorStop(0,`rgba(${v},.09)`);G.addColorStop(1,`rgba(${v},0)`);g.fillStyle=G;g.fillRect(x+ox-q,y+oy-q,2*q,2*q)}}
    for(let i=0;i<24000;i++){const v=r()<.5?40:225;g.fillStyle=`rgba(${v},${v},${v},.07)`;g.fillRect(r()*N,r()*N,1+r()*2,1+r()*2)}for(let i=0;i<260;i++){const x=r()*N,l=40+r()*190,y=r()*N;const G=g.createLinearGradient(0,y,0,y+l);G.addColorStop(0,'rgba(52,46,38,.16)');G.addColorStop(1,'rgba(52,46,38,0)');g.fillStyle=G;g.fillRect(x,y,1+r()*5,l)}
    g.fillStyle='rgba(38,34,30,.5)';g.fillRect(0,0,N,3);g.fillRect(0,0,3,N);g.fillStyle='rgba(38,34,30,.22)';for(const y of[128,256,384])g.fillRect(0,y,N,2);g.fillStyle='rgba(28,25,22,.75)';for(const x of[96,352])for(const y of[64,192,320,448]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}
    M.beton=std({map:per(tex(c),4,4),normalMap:per(normaal(c,2.2),4,4),roughness:.88})}
  {// gestapelde stenen zonder voeg: koppen en strekken, elke steen zijn eigen bakkleur; tegel 1,7 x 1,64 m
    const W=1024,H=1024,[c,g]=canvas(W,H),[hc,h]=canvas(W,H),nx=16,ny=25,bw=W/nx,bh=H/ny;g.fillStyle='#2e1c14';g.fillRect(0,0,W,H);h.fillStyle='#000';h.fillRect(0,0,W,H);
    for(let y=0;y<ny;y++)for(let x=0;x<nx;){const str=(y%5===2),w=str?2:1,q=r(),v=.86+r()*.22,K=q<.5?[166,96,68]:q<.78?[150,80,58]:q<.93?[180,122,88]:[122,80,66],j=(r()-.5)*4;g.fillStyle=`rgb(${K[0]*v},${K[1]*v},${K[2]*v})`;g.fillRect(x*bw+1.5+r()*2,y*bh+1.5+r()*1.5,w*bw-4-r()*3,bh-3.5-r());const e=190+r()*60;h.fillStyle=`rgb(${e},${e},${e})`;h.fillRect(x*bw+3,y*bh+3+j*0,w*bw-6,bh-6);x+=w}
    for(let i=0;i<30000;i++){g.fillStyle=r()<.6?'rgba(24,12,6,.14)':'rgba(255,214,180,.1)';g.fillRect(r()*W,r()*H,1+r()*4,1+r()*3)}
    M.tas=std({map:per(tex(c),1.7,1.64),normalMap:per(normaal(hc,2.4),1.7,1.64),roughness:.92});M.tas.vertexColors=false}
  M.staal=std({roughness:.5,metalness:.45});M.lak=std({roughness:.6});
  {// verroest staal en damwand
    const N=512,[c,g]=canvas(N);g.fillStyle='#6d4530';g.fillRect(0,0,N,N);for(let i=0;i<900;i++){const x=r()*N,y=r()*N,q=6+r()*42,K=['94,54,32','132,76,42','52,38,32','78,62,52'][r()*4|0],G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,`rgba(${K},.35)`);G.addColorStop(1,`rgba(${K},0)`);g.fillStyle=G;g.fillRect(x-q,y-q,2*q,2*q)}for(let i=0;i<14000;i++){const v=r()*90;g.fillStyle=`rgba(${v+60},${v+20},${v},.2)`;g.fillRect(r()*N,r()*N,1+r()*2,1+r()*3)}M.roest=std({map:per(tex(c),3,3),roughness:.85,metalness:.25})}
  M.glas=std({roughness:.08,metalness:.2,envMapIntensity:1.6});
  {// water: donker, met kleine golfjes van twee kanten
    const N=256,H=new Float32Array(N*N),W=[];for(let i=0;i<46;i++){const a=(r()-.5)*2.4,k=2+r()*r()*22|0;W.push([Math.round(Math.cos(a)*k)||1,Math.round(Math.sin(a)*k),r()*6.28,1/(k+2)])}for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[a,b,f,m]of W)v+=Math.sin((a*x+b*y)/N*6.2832+f)*m;H[y*N+x]=v}
    const[c,g]=canvas(N),im=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(H[y*N+(x+N-1)%N]-H[y*N+(x+1)%N])*2.6,b=(H[((y+N-1)%N)*N+x]-H[((y+1)%N)*N+x])*2.6,l=1/Math.hypot(a,b,1),j=(y*N+x)*4;im.data[j]=127.5+a*l*127.5;im.data[j+1]=127.5+b*l*127.5;im.data[j+2]=127.5+l*127.5;im.data[j+3]=255}g.putImageData(im,0,0);const t=tex(c,false);
    const m=M.water=new T.MeshStandardMaterial({color:0x33483d,roughness:.09,metalness:0,envMapIntensity:2.1});m.customProgramCacheKey=()=>'steenwater';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTijd:U.uTijd,uNat:U.uNat,tGolf:{value:t}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D tGolf;uniform float uTijd,uNat;').replace('#include <normal_fragment_maps>',`{vec2 w=vW.xz;float d=length(vW-cameraPosition),f=mix(.3,.07,smoothstep(8.,260.,d));vec3 g=texture2D(tGolf,w/11.+uTijd*vec2(.021,.013)).xyz+texture2D(tGolf,w.yx/4.3-uTijd*vec2(.034,.021)).xyz+texture2D(tGolf,w/37.+uTijd*vec2(.006,-.008)).xyz-1.5;normal=normalize((viewMatrix*vec4(normalize(vec3(g.x*f,1.,g.y*f)),0.)).xyz);}`)
       .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.3,uNat);roughnessFactor=mix(roughnessFactor,.26,smoothstep(60.,420.,length(vW-cameraPosition)));')}}
  M.nat=v=>{U.uNat.value=v?1:0;for(const[m,d,n]of[[M.steen,.9,.62],[M.pan,.75,.42],[M.hout,.85,.6],[M.beton,.88,.5],[M.tas,.92,.62],[M.staal,.5,.32],[M.lak,.6,.35],[M.roest,.85,.55]]){m.roughness=v?n:d;m.color.setScalar(v?.72:1)}};
  return M}
export function naambord(txt,bg,fg,w=2048,h=256){const[c,g]=canvas(w,h),r=rng(3);g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(22,22,w-44,h-44);g.fillStyle=fg;let q=h*.62;do g.font=`800 ${q-=2}px Archivo,"Arial Narrow",Arial,sans-serif`;while(g.measureText(txt).width>w*.84);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h*.54);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${60+r()*40|0},${44+r()*30|0},30,${r()*.2})`;g.fillRect(r()*w,r()*h,1+r()*7,1+r()*4)}const t=tex(c);return new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16,roughness:.65,envMapIntensity:.8,side:T.DoubleSide})}
