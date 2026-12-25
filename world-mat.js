// Materialen met kleine shader-aanpassingen: grond en weg, blad met tegenlicht. Schors en verre bomen: bomen.js.
import{SPIEGEL,KOPLAMP}from'./nabewerking.js';import{SLIJT}from'./world-tex.js';
export const patch=(m,key,fn)=>{m.onBeforeCompile=s=>fn(s);m.customProgramCacheKey=()=>key;return m};
export const WIND=`uniform float uTime;uniform vec3 uCam;
vec3 sway(vec3 p,vec3 o,float h){float k=p.y/h;k*=k;float a=uTime*.9+o.x*.13+o.z*.11;p.xz+=vec2(sin(a)+.5*sin(a*2.3),cos(a*.8))*.13*k;return p;}
`;
// Gras is nooit een soort: droge plekken, blauwgroene pollen en geler kort gras. Dezelfde plekken voor grond, losse halmen (gras.js) en pollen, zodat ze in elkaar overlopen.
// a = ruis van 61 m, b = ruis van 7,3 m. vlaag = windvlaag die over het veld trekt, 0..1. mat = minder verzadigd groen.
export const GRASSOORT=`
vec3 grasSoort(vec3 a,vec3 b){vec3 t=mix(vec3(1.),vec3(1.62,1.16,.70),.9*smoothstep(.5,.74,a.b*.5+b.r*.5));t=mix(t,vec3(.52,.70,.66),.85*smoothstep(.54,.72,b.g*.7+a.r*.3));return mix(t,vec3(1.42,1.26,.55),.7*smoothstep(.52,.76,b.b*.55+a.g*.45));}
vec3 grasMat(vec3 c){return mix(c,dot(c,vec3(.3,.59,.11))*vec3(1.12,1.,.72),.24);}
// regen in de herfst: nat gras is onder een lichte grijze lucht juist licht en kleurig. Geelgroen als basis, vlekken oker en roest, donkere gaten ertussen. k = 1 in de ruige berm, klein in weiland: dat blijft groen, maar niet egaal.
vec3 natGras(vec3 c,vec3 a,vec3 b,float n,float k){if(n<.5)return c;float l=dot(c,vec3(.3,.59,.11));c=mix(c,l*vec3(1.16,1.14,.40),.5);
 c=mix(c,l*vec3(1.55,1.08,.36),mix(.28,.6,k)*smoothstep(.47,.62,a.b*.35+b.r*.65));c=mix(c,l*vec3(1.6,.84,.38),.42*k*smoothstep(.56,.68,b.b*.7+a.r*.3));return c*mix(1.75,2.1,k)*mix(1.,mix(.72,.5,k),smoothstep(.55,.68,b.g*.75+a.g*.25));}
float vlaag(vec2 p,float t,float r){float s=sin(p.x*.105+p.y*.071-t*1.25+r*5.)*.6+sin(p.x*.031-p.y*.052-t*.7+r*3.)*.4;return smoothstep(-.2,.95,s);}
`;
const GRONDU={};// ruis van de grond, ook voor de pollen
// Bladlicht: rondom gebogen licht plus doorschijnend tegenlicht, met de schaduw van de zon erin.
export const LEAF=k=>`
void RE_Leaf(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight r){
 float nl=dot(gn,dl.direction),w=clamp((nl+.35)/1.35,0.,1.);float b=pow(clamp(dot(gv,-dl.direction),0.,1.),4.);
 vec3 t=m.diffuseColor*vec3(1.15,1.12,.58);
 r.directDiffuse+=dl.color*(w*w*m.diffuseColor*.95+t*(clamp(-nl*.5+.5,0.,1.)*.3+b*1.1)*${k.toFixed(2)})*RECIPROCAL_PI;}
#undef RE_Direct
#define RE_Direct RE_Leaf
`;
export const ALPHA=`#ifdef USE_ALPHATEST
 {vec2 tx=vMapUv*vec2(textureSize(map,0));float mip=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));float al=diffuseColor.a*(1.+min(mip,4.)*.07);al=clamp((al-alphaTest)/max(fwidth(al),.06)+.5,0.,1.);if(al<.04)discard;diffuseColor.a=al;}
#endif`;
// alleen kleur schrijven, dekking via MSAA; de alpha van het doelbeeld blijft 1
export const cover=(T,m)=>Object.assign(m,{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
export function leafMaterial(T,U,map,{h=18,flutter=.02,trans=1,fade=0,at=.48,ground=false,env=.8,schaduw=.95,strooi=0,niv=null}={}){
  const pol=h===.9&&flutter===.03&&!!GRONDU.tNoise;// graspollen: kleur en voet zoals het gras eromheen
  const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:at,alphaToCoverage:true,roughness:.78,metalness:0,envMapIntensity:env});cover(T,m);m.shadowSide=T.DoubleSide;
  return patch(m,`leaf${h}|${flutter}|${trans}|${fade}|${ground}|${schaduw}|${strooi}|${!!niv}|${pol}`,s=>{Object.assign(s.uniforms,U,niv,pol&&GRONDU);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIND+(pol?'uniform sampler2D tNoise;uniform float uNat;\n'+GRASSOORT:'')+(niv?'uniform vec4 uNiv;varying float vNiv;\n':'')).replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 io=instanceMatrix[3].xyz;transformed=sway(transformed,io,${h.toFixed(1)});transformed+=objectNormal*sin(uTime*3.1+position.x*2.+position.z*3.+io.x)*${flutter.toFixed(3)}*min(1.,position.y);
 ${pol?`{vec3 na=textureLod(tNoise,io.xz/61.,0.).rgb,nb=textureLod(tNoise,io.xz/7.3,0.).rgb;vColor.rgb=grasMat(grasMat(vColor.rgb*grasSoort(na,nb)))*.88*mix(.62,1.,smoothstep(0.,.3,position.y))*mix(vec3(1.),vec3(1.42,.86,.58),step(.87,fract(io.x*7.31+io.z*3.77))*smoothstep(.35,.6,nb.g));vColor.rgb=natGras(vColor.rgb,na,nb,uNat,.7);transformed.y*=mix(.6,1.1,nb.r);transformed.xz+=vec2(.8,.6)*vlaag(io.xz,uTime,na.g)*.16*position.y*position.y;}`:''}
 ${fade?`float fd=distance((modelMatrix*vec4(io,1.)).xz,uCam.xz);transformed*=1.-smoothstep(${(fade*.72).toFixed(1)},${fade.toFixed(1)},fd);`:''}${niv?'float nd=distance(io.xz,cameraPosition.xz);vNiv=smoothstep(uNiv.x-2.5,uNiv.x+2.5,nd)*(1.-smoothstep(uNiv.y-3.,uNiv.y+3.,nd));if(vNiv<=0.)transformed=vec3(0.);':''}`);
    if(niv)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uNiv;varying float vNiv;');
    s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',(niv?`{float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(uNiv.z>.5?dn>=vNiv:1.-dn>=vNiv+.001)discard;}
`:'')+ALPHA).replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+LEAF(trans))
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <aomap_fragment>',`${pol?"reflectedLight.indirectDiffuse*=vec3(1.45,1.35,1.1);":""}reflectedLight.indirectDiffuse*=min(1.1,vColor.g*${schaduw.toFixed(2)}+${(1.05-schaduw).toFixed(2)});reflectedLight.indirectSpecular*=.35*vColor.g;${strooi?`
#if NUM_DIR_LIGHTS>0
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.72,.98,1.1)*vColor.g*(.65+.35*dot(normal,directionalLights[0].direction)+vec3(1.5,1.3,.4)*pow(max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),3.)*2.4)*${strooi.toFixed(3)};
#endif`:''}`)})}

const GROUND_PARS=`precision highp sampler2DArray;
${GRASSOORT}uniform sampler2DArray tCol,tNrm;uniform sampler2D tCover,tNoise;uniform sampler2D tAir,tRand;uniform sampler2D tSlijt;uniform float uNat,uTijd;uniform vec4 uRect,uAir;varying vec3 vW,vN0;
#ifdef ROAD
float stip(float y,float lang,float rond){float q=mod(y,rond),w=fwidth(y)+.02;return smoothstep(0.,w,q)*(1.-smoothstep(lang,lang+w,q));}
float lijn(float x,float m,float h){float w=fwidth(x)+.004;return 1.-smoothstep(h-w*.5,h+w*.5,abs(x-m));}
varying vec3 vRoad,vKind;varying vec2 vDir;
#ifdef VLAK
varying vec3 vTint;
#endif
#ifdef BERM
uniform sampler2D tBerm;
#endif
#ifndef SNEL
`+KOPLAMP+`uniform sampler2D tVorig;uniform mat4 uVorigVP;uniform float uSpiegel;
// weerspiegeling uit het vorige beeld: loop langs de teruggekaatste straal tot hij achter iets verdwijnt
vec4 spiegel(vec3 P,vec3 R,float j){float st=.3*(1.+j),t=st;vec3 a=P,q=P;vec2 v=vec2(-1.);float laatst=0.;
 for(int i=0;i<15;i++){q=P+R*t;vec4 c=uVorigVP*vec4(q,1.);if(c.w<.1)break;v=c.xy/c.w*.5+.5;if(v.x<0.||v.x>1.||v.y>1.||v.y<0.)break;laatst=1.;float d=textureLod(tVorig,v,0.).a;
  if(c.w>d+.02&&c.w<d+st*1.6+.4){for(int k=0;k<5;k++){vec3 m=(a+q)*.5;c=uVorigVP*vec4(m,1.);vec2 w=c.xy/c.w*.5+.5;if(c.w>textureLod(tVorig,w,0.).a){q=m;v=w;}else a=m;}vec2 e=smoothstep(vec2(0.),vec2(.08),v)*smoothstep(vec2(0.),vec2(.08),1.-v);return vec4(textureLod(tVorig,v,0.).rgb,e.x*e.y);}
  a=q;st*=1.42;t+=st;}
 // niets geraakt: lucht, als die in beeld is
 vec4 c=uVorigVP*vec4(P+R*400.,1.);if(c.w<.1)return vec4(0.);v=c.xy/c.w*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.12),v)*smoothstep(vec2(0.),vec2(.12),1.-v);vec4 l=textureLod(tVorig,clamp(v,0.,1.),0.);return vec4(l.rgb,e.x*e.y*step(300.,l.a));}
#endif
#endif
vec3 gW=vec3(0.,1.,0.);float gPl=0.,gPlas=0.,gOp=0.;
vec4 gC;vec3 gN;vec2 gAR;float gG=0.,gHard=0.,gH=.5;// gG: hoeveel gras hier staat; gHard: laag mengen op hoogte (losse blaadjes en halmen); gH: hoogte van de laatste laag

vec2 dX,dY;
// een laag erbij mengen; T/B = richting van de textuur-assen in de wereld
void lay(float l,vec2 uv,float s,mat2 R,float w,vec3 tint){if(w<.004)return;vec2 q=R*uv/s,gx=R*dX/s,gy=R*dY/s;vec4 c=textureGrad(tCol,vec3(q,l),gx,gy);
#ifdef SNEL
 vec4 n=vec4(.5,.5,1.,.92);
#else
 vec4 n=textureGrad(tNrm,vec3(q,l),gx,gy);
#endif

 float k=w>.996?1.:clamp((w*1.5-.25+(c.a-.42)*.9),0.,1.);k=gHard>.5?smoothstep(0.,.3,w*1.5-.5+(c.a-.42)*1.25):mix(w,k,.8);gH=c.a;vec2 t=(n.rg*2.-1.)*vec2(1.,-1.)*R;gC=vec4(mix(gC.rgb,c.rgb*tint,k),1.);gN=mix(gN,vec3(t.x,1.,t.y),k);gAR=mix(gAR,vec2(n.b,n.a),k);gG=mix(gG,l>5.5?1.:0.,k);}
`;
const GROUND_MAIN=`
 vec2 w=vW.xz;dX=dFdx(w);dY=dFdy(w);
 vec3 n1=texture2D(tNoise,w/61.).rgb,n2=texture2D(tNoise,w/7.3).rgb,n3=texture2D(tNoise,w/1.37).rgb;
 vec3 cov=texture2D(tCover,(w-uRect.xy)/uRect.zw).rgb;
 float dist=length(vW-cameraPosition);mat2 I=mat2(1.,0.,0.,1.),J=mat2(.8,.6,-.6,.8);
 gC=vec4(.2,.2,.1,1.);gN=vec3(0.,1.,0.);gAR=vec2(1.,.9);
 float lf=smoothstep(.34,.62,cov.r+(n2.r-.5)*.5+(n3.g-.5)*.16),fd=smoothstep(.42,.6,cov.g+(n3.r-.5)*.12);
 vec3 gt=mix(vec3(.80,.90,.66),vec3(1.02,1.02,.74),n1.r)*mix(.78,1.12,n2.b)*mix(.86,1.08,n1.g);
 lay(6.,w,2.2,I,1.,gt);
#ifndef SNEL
 // soorten, donker tussen de sprieten, bleker als je er laag overheen kijkt, windvlagen
 {float laag=1.-abs(vW.y-cameraPosition.y)/max(dist,.01),nb=1.-smoothstep(10.,45.,dist);vec3 sr=grasSoort(n1,n2);gt*=sr;gC.rgb*=sr*mix(1.,mix(.62,1.22,smoothstep(.12,.5,gH)),nb)*mix(vec3(.9),vec3(1.16,1.1,.98),pow(laag,4.))*(.93+.2*vlaag(w,uTijd,n1.g)*smoothstep(6.,30.,dist));}
 lay(6.,w,7.9,J,.42*smoothstep(8.,50.,dist),gt);
#endif

 lay(0.,w,3.1,J,smoothstep(.55,.85,n2.g*.6+n1.g*.4+cov.r*.3)*mix(.45,.85,cov.r),vec3(.66,.76,.5));
 lay(5.,w,3.,J,fd,mix(vec3(.85),vec3(1.12,1.05,.9),n1.g));
 lay(1.,w,1.9,I,lf*(.72+.28*n3.b),mix(vec3(.72,.62,.5),vec3(1.1,.92,.66),n2.b));
 // luchtfoto: dichtbij als tint, verderop als kleur
 {vec2 aq=(w-uAir.xy)/uAir.zw;vec2 e=min(aq,1.-aq);float inA=smoothstep(0.,.02,min(e.x,e.y)),in1=1.-.75*smoothstep(.25,.7,cov.r);vec3 air=mix(texture2D(tRand,(w-uRect.xy)/uRect.zw).rgb,texture2D(tAir,aq).rgb,inA);float al=dot(air,vec3(.3,.59,.11));air=mix(air,al*vec3(.80,1.13,.50),.55*(1.-fd));air*=min(1.,.21/max(al,.01));
#ifdef ROAD
  in1*=.35;
#endif
  gC.rgb*=mix(vec3(1.),clamp(air/vec3(.2,.215,.12),.6,1.55),in1*.5);gC.rgb=mix(gC.rgb,air*.62*(.82+.36*n2.b),in1*smoothstep(16.,46.,dist)*.9);}
#ifdef BERM
 // berm.js: rechtgetrokken luchtfoto langs de route (rijen van 248 m, 18 m breed). bw = hoe zwaar hij telt, bf = kleur, kaal = kale grond
 float bw=smoothstep(204.,216.,vRoad.y)*(1.-smoothstep(BERM_EIND,vRoad.y))*(1.-smoothstep(6.9,8.3,abs(vRoad.x))),pad=smoothstep(BERM_ZAND0,vRoad.y)*(1.-smoothstep(BERM_ZAND1,vRoad.y)),oprit=smoothstep(BERM_OPRIT,vRoad.y),kaal;vec3 bf;
 {float s=max(vRoad.y,0.),r=min(floor(s/248.),BERM_RIJEN-1.);vec2 k=vec2(1./256.,1./(18.*BERM_RIJEN));bf=textureGrad(tBerm,vec2((s-r*248.+4.)/256.,(r*144.+clamp(vRoad.x+9.,.4,17.6)*8.)/(144.*BERM_RIJEN)),dFdx(vRoad.yx)*k,dFdy(vRoad.yx)*k).rgb;}
 const vec3 toon=vec3(1.02,1.,.95);// asfalt blijft grijs: de foto geeft alleen licht en donker, niet de groene zweem van algen en takken
 {float l=dot(bf,vec3(.3,.59,.11));float kv=bf.r/max(bf.g,.01),hv=smoothstep(.3,.37,l)*(1.-smoothstep(1.05,1.11,kv))*bw;kaal=smoothstep(.97,1.1,kv)*smoothstep(.2,.34,l)*bw;lay(2.,w,1.7,J,kaal*(1.-hv)*.92,vec3(.95,.93,.86));lay(3.,w,1.5,I,hv,vec3(2.4));kaal=max(kaal,hv);
  vec3 vb=max(bf-.045,0.)*mix(vec3(.8,.78,.68),vec3(.6,.61,.61),kaal);vb=mix(vb,vec3(dot(vb,vec3(.3,.59,.11))),kaal*.4);vb*=min(1.,.2/max(dot(vb,vec3(.3,.59,.11)),.01));float gl=dot(gC.rgb,vec3(.3,.59,.11));gC.rgb=mix(gC.rgb,vb*clamp(gl/mix(.075,.16,kaal),.45,1.7),bw*mix(.72,.85,kaal)*(1.-.4*pad));}
#endif
#ifdef ROAD
 float a=abs(vRoad.x),W=vRoad.z,rn=(n2.g-.5)*.55+(n3.r-.5)*.34;
 vec2 rq=vec2(vRoad.x,-vRoad.y);float pw=step(.75,vKind.x);// provinciale weg
#ifdef VLAK
 if(vRoad.y<.02)discard;rq=-w;rn=0.;
#endif
 vec3 kd=vKind;float kn=(n3.g-.5)*.7+(n2.r-.5)*.5;
 float kD=smoothstep(.42,.58,kd.y+kn*(1.-abs(kd.y*2.-1.))),kB=smoothstep(.46,.54,kd.z+kn*.25*(1.-abs(kd.z*2.-1.)));
 float fray=mix(mix(mix(.55,1.35,kD),.3,kB),.22,pw);
 float worn=(1.-smoothstep(W-.1,W+.75,a+rn*1.1))*mix(.8,.45,pw);
#ifndef SNEL
 vec2 su=vec2(vRoad.x/6.+.5,vRoad.y/24.);
#ifdef VLAK
 su=w.yx/vec2(6.,24.);
#endif
 vec4 sl=texture2D(tSlijt,su);float as=(1.-kD)*(1.-kB);
#ifdef BERM
 worn*=mix(mix(.5+.5*smoothstep(.35,.65,n2.b*.6+n3.r*.4),1.,kaal),1.,kD);// grind en modder: vol waar de foto kale grond laat zien, daarbuiten rafelig
#endif
#endif
 float leeg=step(vKind.x,-.4);worn*=1.-leeg;// kruising: de echte wegen liggen hier als losse laag overheen
  lay(2.,w,2.1,I,worn*(1.-lf*.6),vec3(.72,.7,.62));
 float on=1.-smoothstep(W-.16,W+.02,a+rn*fray);
#if !defined(SNEL)&&!defined(VLAK)
 float ed=a+(sl.a-.4)*step(1.5,a)*mix(.34,.12,pw)+(n2.g-.5)*mix(.2,.06,pw);if(as>.01)on=mix(on,1.-smoothstep(W-.075,W-.045,ed),as);// afgebrokkelde asfaltrand
#endif
 on*=1.-leeg;
#ifdef DOOR
 on=1.;
#endif
 if(on>.003){
  vec4 bC=gC;vec3 bN=gN;vec2 bA=gAR;
  float mac=mix(.82,1.12,n1.b)*mix(.92,1.07,n2.r);
  float tr=exp(-pow((a-.82)/.33,2.));if(pw>.5)tr=exp(-pow((a-1.32)/.36,2.))+exp(-pow((a-2.82)/.36,2.));
  // asfalt
  if(kD<.99&&kB<.99){lay(3.,w,1.5,I,1.,mix(vec3(1.46,1.49,1.47)*mac*(1.-.1*tr),vec3(1.74,1.74,1.71)*mix(1.,mac,.35)*(1.-.2*tr),pw));
#ifndef SNEL
   lay(3.,w,.93,J,.4,
#else
   lay(3.,w,5.3,J,.35,
#endif
   mix(vec3(1.38,1.41,1.39)*mac,vec3(1.68,1.68,1.65)*(1.-.2*tr),pw));gN.xz*=mix(1.,.45,tr);gAR.y=mix(.93,.70,tr*(.6+.5*n2.r));
   lay(2.,w,1.7,J,.34*(1.-pw)*smoothstep(W-1.1,W,a+rn*.7),vec3(.8,.78,.7));}
#ifdef BERM
  {vec3 rr=vec3(pow(clamp(dot(bf,vec3(.3,.59,.11))/.413,.3,1.5),1.5));gC.rgb*=mix(vec3(1.),rr*1.95,(1.-kD)*(1.-kB)*step(204.,vRoad.y));
   
#ifndef SNEL
   // reparaties en vlekken die echt op de foto staan, scherper gemaakt: foto gedeeld door zijn eigen omgeving
   {float s=max(vRoad.y,0.),r=min(floor(s/248.),BERM_RIJEN-1.);float om=dot(textureLod(tBerm,vec2((s-r*248.+4.)/256.,(r*144.+clamp(vRoad.x+9.,1.5,16.5)*8.)/(144.*BERM_RIJEN)),4.5).rgb,vec3(.3,.59,.11));gC.rgb*=mix(1.,clamp(pow(dot(bf,vec3(.3,.59,.11))/max(om,.02),1.3),.72,1.32),as*(1.-smoothstep(W-.7,W-.2,a)));}
   gHard=1.;lay(2.,w,1.4,J,(1.-pw)*as*smoothstep(W-.5,W+.05,a+rn*.5)*.62,vec3(1.5));gHard=0.;
#else
   lay(2.,w,1.4,J,(1.-pw)*(1.-kD)*(1.-kB)*smoothstep(W-.75,W-.05,a+rn*1.1)*.8,vec3(1.5));
#endif
   gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*toon,.8*(1.-kD)*(1.-kB)*step(204.,vRoad.y));}
#endif
#ifdef TOON
  gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*vec3(1.03,1.,.94)*1.88,(1.-kD)*(1.-kB));// zelfde helderheid als het gemeten wegdek
#endif
#ifndef SNEL
  // slijtage van het asfalt: grote lichte en donkere vlekken, gladde rijsporen in een ondiepe kuil, donkere streep ertussen, scheuren, gedichte naden en vakken
  if(as>.01){float sw=smoothstep(.3,.62,n1.r*.6+n2.b*.4),sc=sl.r*mix(.35,1.,sw)*(1.-.55*pw),vk=sl.g*smoothstep(.36,.46,n1.g)*(1.-.6*pw),mid=exp(-pow(a/.34,2.));vec3 g=gC.rgb;
   g*=mix(mix(.70,.86,pw),mix(1.34,1.14,pw),sl.b)*(1.+.13*tr-.11*mid)*mix(1.,.8,smoothstep(W-.6,W-.1,a));g*=mix(.8,1.12,smoothstep(.2,.42,gH)*(1.-smoothstep(12.,40.,dist)*.5));
   g=mix(g,g*vec3(.60,.61,.63),vk);g*=1.-.72*sc;{float gt0=sl.a*step(a,1.44)*(1.-.75*pw);gt0=smoothstep(.34,.5,gt0+(gH-.38)*-.9*step(.03,gt0));g*=1.-.32*gt0;gAR.x*=1.-.3*gt0;gN.xz*=1.+1.4*gt0;}gC.rgb=mix(gC.rgb,g,as);gN.xz*=1.-.45*vk*as;gAR.y=mix(gAR.y,mix(mix(.95,.6,tr*(.55+.45*sl.b)),.78,vk),as);gAR.x*=1.-.5*sc*as;
#if !defined(VLAK)&&!defined(DOOR)
   gC.rgb*=1.-.3*smoothstep(W-.2,W-.075,ed)*as*(1.-pw);gN.xz+=vec2(-vDir.y,vDir.x)*sign(vRoad.x)*(a-.82)*tr*.16*as*(1.-pw);
#endif
  }
#endif
  // klinkers
  if(kB>.01){vec2 d0=dX,d1=dY;
#ifdef VLAK
   vec2 f=vec2(0.,1.);
#else
   vec2 f=vDir;
#endif
   mat2 M=mat2(-f.y,-f.x,f.x,-f.y);dX=M*dX;dY=M*dY;mat2 R45=mat2(.7071,.7071,-.7071,.7071);
   vec3 sC=gC.rgb,sN=gN;vec2 sA=gAR;
#ifndef SNEL
   if(dist<16.){vec2 pq=R45*rq/1.75;float hh=textureGrad(tCol,vec3(pq,4.),R45*dX/1.75,R45*dY/1.75).a;vec3 zv=normalize(cameraPosition-vW);rq-=M*zv.xz/(zv.y+.35)*(.62-hh)*.016*(1.-dist/16.);}// diepte: de voeg schuift achter de steen
#endif
   lay(4.,rq,1.75,R45,1.,vec3(.98,.96,.94)*mac);
#ifndef SNEL
   // elke steen zijn eigen tint en stand: geen herhaling
   {vec2 cq=R45*rq/.0875,cc=floor(cq);float kk=mod(cc.x-cc.y,4.);vec2 id=kk<2.?vec2(cc.x-kk,cc.y):vec2(cc.x+500.,cc.y+kk-3.);vec3 hs=fract(sin(vec3(dot(id,vec2(12.9898,78.233)),dot(id,vec2(39.346,11.135)),dot(id,vec2(73.156,52.235))))*43758.5453);
    float zi=1.-smoothstep(.35,1.1,(length(R45*dX)+length(R45*dY))/.0875);gC.rgb*=mix(1.,mix(.7,1.3,hs.x)*mix(1.,1.28,step(.94,hs.y)),zi);gN.xz+=(hs.yz-.5)*.26*zi*smoothstep(.2,.4,gH);gC.rgb*=mix(1.,mix(.42,1.1,smoothstep(.14,.36,gH)),1.-smoothstep(10.,34.,dist));}
#endif
   vec3 q=gN;q.xz=mix(vec2(1.),vec2(.8),tr)*(q.xz*M);q=vec3(q.x,q.y,q.z);
   float moss=smoothstep(.55,.95,n2.g*.5+n3.b*.3+smoothstep(.9,W,a)*.42-.25*tr);
#ifndef SNEL
   moss*=mix(1.25,.45,smoothstep(.16,.4,gH));// mos en zand zitten in de voeg
#endif
   gC.rgb=mix(gC.rgb,vec3(.085,.095,.035),min(moss,1.)*.62);gC.rgb*=1.-.14*tr;
#ifdef VLAK
   float gr=vDir.y>.5||vDir.y<.05?.86:.6;
#else
   float gr=.86;
#endif
   gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*vec3(2.5,2.43,2.28),gr);// verweerde grijze betonklinkers
   
#ifdef TOON
   gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*vec3(1.06,1.,.88),.6)*1.7;
#endif
#ifdef BERM
   // verzakte rand: stenen hellen naar de berm, zand en mos in de voegen; het spoor is schoner
   {float rz=smoothstep(W-.75,W-.12,a+rn*.6),sg=vRoad.x<0.?-1.:1.;q.xz+=vec2(-vDir.y,vDir.x)*sg*.3*rz;gC.rgb*=mix(vec3(1.),vec3(pow(clamp(dot(bf,vec3(.3,.59,.11))/.359,.4,1.5),1.2)),.8)*mix(1.22,.8,rz);gC.rgb=mix(gC.rgb,vec3(.11,.09,.055),rz*(.3+.45*n3.g));}
#endif
   gC.rgb=mix(sC,gC.rgb,kB);gN=mix(sN,q,kB);gAR=mix(sA,gAR,kB);dX=d0;dY=d1;}
  // zandweg met karrensporen
  if(kD>.01){vec3 sC=gC.rgb,sN=gN;vec2 sA=gAR;lay(2.,w,2.4,I,1.,vec3(1.34,1.4,1.2)*mix(.85,1.18,n2.r)*mac);lay(2.,w,.93,J,.4,vec3(1.42,1.48,1.28)*mac);gN.xz*=.75;
   float rt=exp(-pow((a-.8+(n2.b-.5)*.22)/.3,2.));gC.rgb*=mix(1.12,.58,rt*(.5+.6*n1.r));gAR.y*=mix(1.,.72,rt*n1.r);gN.xz*=mix(1.,.6,rt);
   float mid=1.-smoothstep(.2,.46,a+(n2.r-.5)*.4+(n3.r-.5)*.3);
#ifdef BERM
   // zandpad: blad en aarde in de kleur van de foto, een diep en een ondiep spoor, plassen in de kuilen; oprijlaan: vlakke halfverharding zonder middenberm
   {float d1=exp(-pow((vRoad.x-.82+(n2.b-.5)*.3)/.24,2.)),d2=exp(-pow((vRoad.x+.86+(n2.r-.5)*.34)/.3,2.)),kuil=smoothstep(.54,.66,n1.b*.62+n2.g*.38);
   gC.rgb*=mix(vec3(1.),vec3(.86,.86,.86)*(1.-.34*d1*pad-.16*d2*pad),pad);gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*mix(vec3(1.2,.96,.72),vec3(1.08,.99,.82),oprit),.75);
   mid*=mix(1.,.55+.6*n1.r,pad)*(1.-.88*oprit);lay(1.,w,1.6,I,pad*(1.-mid)*smoothstep(.45,.8,n2.b*.45+n3.g*.3+smoothstep(.9,2.2,a)*.45-d1*.3)*.8,vec3(.8,.68,.5));
   gPl=pad*kD*kuil*max(d1,d2*.6);gPl=smoothstep(.38,.62,gPl+(n3.r-.5)*.12);}
#endif
   lay(6.,w,1.5,J,mid*.94,gt*.92);lay(1.,w,1.9,I,smoothstep(.55,.8,n3.b*.5+n2.g*.3+cov.b*.34)*mid*.8,vec3(1.));
#ifndef BERM
   gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*vec3(1.12,1.,.80),.6);
#endif
   gC.rgb=mix(sC,gC.rgb,kD);gN=mix(sN,gN,kD);gAR=mix(sA,gAR,kD);}
  // blad langs de rand en los op de weg
  float lv=smoothstep(.68,.84,cov.b*.36+n2.b*.3+n3.r*.27+smoothstep(W-1.05,W,a)*.36-tr*.13);
  lv*=1.-.75*pw;
#ifndef SNEL
  gHard=1.;lay(1.,w,1.5,J,lv*.72,vec3(1.0,.86,.62));gHard=0.;
#else
  lay(1.,w,1.5,J,lv*.9,vec3(1.0,.86,.62));
#endif
#ifdef VLAK
  // vDir.x: 1 beton, 2 fietspad; vDir.y: gras tussen de stenen
  float bt=1.-smoothstep(.3,.7,abs(vDir.x-1.)),fp=smoothstep(1.4,1.7,vDir.x);gC.rgb*=mix(vec3(1.),vec3(1.14,1.14,1.16),(1.-kD)*(1.-kB)*(1.-bt)*(1.-fp));gC.rgb*=mix(vec3(1.),vec3(1.32,1.3,1.26),bt);gC.rgb*=mix(vec3(1.),vec3(1.26,1.25,1.24),fp);
  if(vDir.y>.01)lay(6.,w,1.3,J,vDir.y*smoothstep(.25,.6,n3.g*.6+n2.r*.4),gt);
  gC.rgb*=vTint;// gemeten kleur van dit vlak
  {float rs=1.-smoothstep(0.,.3,vRoad.y+0.*W);gC.rgb*=1.-.12*rs;}
#endif
  // belijning: gesleten witte verf
  if(vKind.x>.3&&(vKind.x<.7||vKind.x>.93)){float y=vRoad.y,m;if(pw>.5)m=max(max(lijn(vRoad.x,.5,.065)*stip(y,9.,10.),lijn(vRoad.x,-.5,.065)*stip(y+1.6,9.,10.)),lijn(a,W-.32,.07)*stip(y,3.,6.));else
#ifdef BERM
   m=lijn(a,1.43,.055)*stip(y+(vRoad.x<0.?.7:1.3),1.,2.);// fietsstrook van 1,45 m, gemeten
#else
   m=lijn(a,W-.78,.055)*stip(y,1.,2.);
#endif

   m*=smoothstep(.12,.5,n3.g*.55+n2.b*.35+.22)*.93;gC.rgb=mix(gC.rgb,vec3(.74,.73,.69),m);gN.xz*=1.-.5*m;gAR.y=mix(gAR.y,.8,m);}
#ifdef BERM
  gC.rgb=mix(gC.rgb,vec3(.075,.062,.044),gPl*.8);gN=mix(gN,vec3(0.,1.,0.),gPl*.96);gAR=mix(gAR,vec2(1.,.8),gPl);
#endif
  gC.rgb=mix(bC.rgb,gC.rgb,on);gN=mix(bN,gN,on);gAR=mix(bA,gAR,on);
 }
#if !defined(SNEL)&&!defined(VLAK)&&!defined(DOOR)
 // gras kruipt in plukjes over de rand
 {float kr=smoothstep(W-.3,W+.12,a+(n3.g-.5)*.34+(n2.r-.5)*.3)*(1.-smoothstep(W+.5,W+1.1,a))*(1.-kD)*(1.-leeg)*(1.-.6*lf);
#ifdef BERM
 kr*=1.-.8*kaal;
#endif
 gHard=1.;lay(6.,w,1.15,J,kr*.95,gt*.68);gHard=0.;}
#endif
 gAR.x*=mix(1.,.72,smoothstep(.28,0.,abs(a-W-.05))*(1.-kD)*(1.-leeg));
#endif
#ifndef SNEL
 gC.rgb=mix(gC.rgb,grasMat(gC.rgb),gG);
#endif
 // regen: donkere, glimmende weg met plassen in de sporen en kringen van druppels
 float natR=.95;if(uNat>.5){float op=0.,sp=0.,rk=.1;
#ifdef ROAD
  rk=mix(.1,1.,smoothstep(.35,2.4,a-W)*(1.-smoothstep(4.6,6.,a-W)));
  sp=exp(-pow((a-.85)/.42,2.));
#if defined(VLAK)||defined(DOOR)
  op=1.;
#else
  op=1.-smoothstep(W-.15,W+.2,a);
#endif
#endif
  float plas=op*smoothstep(.515,.63,n1.g*.46+n2.r*.4+n3.b*.08+sp*.13);
#ifndef SNEL
#ifdef ROAD
  plas=op*smoothstep(.535,.585,n1.g*.38+n2.r*.36+(1.-sl.b)*.1+n3.b*.05+sp*.15);{float gt0=sl.a*step(a,1.44)*as*(1.-.75*pw);plas=max(plas,op*smoothstep(.16,.34,gt0));}// scherpe waterrand, plassen in de sporen en de donkere vlekken
#endif
#endif
  gPlas=plas;gOp=op;gC.rgb=mix(gC.rgb*mix(.95,1.,op),natGras(gC.rgb,n1,n2,1.,rk),gG*(1.-op));gC.rgb=mix(gC.rgb,dot(gC.rgb,vec3(.3,.59,.11))*vec3(1.,1.01,1.),op*.35)*(1.-.8*plas);natR=mix(mix(.82,.40,op),.1,plas);gN.xz*=mix(1.,.55,op)*(1.-.92*plas);gAR.x=mix(gAR.x,1.,plas);
#ifndef SNEL
  if(plas>.15&&dist<24.){for(int i=0;i<2;i++){vec2 g=w/(.34+.17*float(i))+float(i)*3.7,id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),t=fract(uTijd*(1.3+h)+h*9.);vec2 o=f-(vec2(fract(h*17.3),fract(h*31.7))-.5)*.5;float r=length(o)-t*.4;gN.xz+=o/(length(o)+.01)*sin(r*48.)*exp(-r*r*190.)*(1.-t)*.42*plas*(1.-dist/24.);}}
#endif
 }
 gPlas=max(gPlas,gPl);gOp=max(gOp,gPl);natR=mix(natR,.08,gPl);// plassen in het zandpad spiegelen mee, ook als het droog is
 gC.rgb=mix(gC.rgb,vec3(.25,.30,.25),(1.-gPl)*gG*(1.-.7*step(.5,uNat))*.13*smoothstep(.35,.75,n1.g)*smoothstep(4.,40.,dist));// dauw
 float canopy=mix(1.,mix(.80,.88,uNat),smoothstep(.1,.9,cov.b));diffuseColor.rgb=gC.rgb;
`;
// Gras staat rechtop: laag zonlicht valt op de halmen en schijnt erdoorheen, ook als het veld zelf bijna evenwijdig aan de stralen ligt.
const GRASLICHT=`
void RE_Gras(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight r){
 RE_Direct_Physical(dl,gp,gn,gv,cc,m,r);if(gG<.01)return;float nl=dot(gn,dl.direction),b=max(dot(gv,-dl.direction),0.);b*=b;
 r.directDiffuse+=dl.color*gG*smoothstep(-.12,.14,nl)*(m.diffuseColor*(.30+.36*pow(max(dot(gv,dl.direction),0.),2.))+m.diffuseColor*vec3(1.2,1.1,.5)*(.08+.6*b*b))*RECIPROCAL_PI;}
#undef RE_Direct
#define RE_Direct RE_Gras
`;
export function groundMaterial(T,G,road,vlak=false,door=false,berm=null){GRONDU.tNoise=G.tNoise;GRONDU.uNat=G.uNat;const m=new T.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.8});if(road)m.defines={...m.defines,ROAD:1};if(vlak)m.defines.VLAK=1;if(door)m.defines.DOOR=1;if(berm)m.defines[berm==='toon'?'TOON':'BERM']=1;const V=berm?.userData;if(V?.rijen){const f=(a,b)=>`${a.toFixed(1)},${b.toFixed(1)}`,z=V.zand;Object.assign(m.defines,{BERM_RIJEN:V.rijen.toFixed(1),BERM_EIND:f(...V.eind),BERM_ZAND0:f(z[0],z[1]),BERM_ZAND1:f(z[2],z[3]),BERM_OPRIT:f(...V.oprit)})}
  if(berm&&berm!=='toon')m.userData.berm=berm;// ook voor gras.js
  return patch(m,'ground'+road+vlak+door+(berm?berm==='toon'?'toon':'berm':''),s=>{Object.assign(s.uniforms,G,SPIEGEL,{tSlijt:SLIJT});if(berm&&berm!=='toon')s.uniforms.tBerm={value:berm};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW,vN0;\n#ifdef ROAD\nattribute vec3 aRoad,aKind;attribute vec2 aDir;varying vec3 vRoad,vKind;\n#ifdef VLAK\nattribute vec3 aTint;varying vec3 vTint;\n#endif\nvarying vec2 vDir;\n#endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;vN0=normal;\n#ifdef ROAD\n vRoad=aRoad;vKind=aKind;vDir=aDir;\n#ifdef VLAK\n vTint=aTint;\n#endif\n#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GROUND_PARS).replace('#include <map_fragment>',GROUND_MAIN)
      .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+GRASLICHT).replace('#include <roughnessmap_fragment>','float roughnessFactor=uNat>.5?natR:mix(clamp(gAR.y,.5,1.),.08,gPl);')
      .replace('#include <normal_fragment_maps>',`{float nk=1.35*mix(1.,.5,smoothstep(20.,120.,dist));vec3 nw=normalize(normalize(vN0)*max(gN.y,.2)+vec3(gN.x,0.,gN.z)*nk);gW=nw;normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`)
      .replace('#include <aomap_fragment>',`
#if defined(ROAD)&&!defined(SNEL)
 if(uSpiegel>.5&&gOp>.02&&dist<90.){vec3 nk=normalize(mix(vN0,gW,mix(.35,.12,gPlas))),kv=normalize(vW-cameraPosition),R=reflect(kv,nk);R.y=max(R.y,.01);float F=.02+.98*pow(1.-clamp(-dot(kv,nk),0.,1.),5.);vec4 z=spiegel(vW,normalize(R),fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
  float k=z.a*gOp*(1.-smoothstep(60.,90.,dist))*mix(.55,1.,gPlas);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,min(z.rgb,vec3(4.))*mix(F*1.15+.035,F,gPlas)*1.2,k);
  if(uKopK>0.){reflectedLight.directSpecular+=kopStreep(vW,kv,gW,gPlas)*gOp;reflectedLight.directDiffuse+=diffuseColor.rgb*kopWarm(vW);}}
#endif
 `+'float gao=canopy*mix(.35,1.,gAR.x);reflectedLight.indirectDiffuse*=gao*mix(vec3(1.),vec3(1.12,1.02,.84),(1.-uNat)*(1.-canopy)*5.)*(1.+.42*gG*(1.-uNat));reflectedLight.indirectSpecular*=gao*.7;reflectedLight.directDiffuse*=mix(.65,1.,gAR.x);')})}
