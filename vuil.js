// Vuil, vlekken en matte plekken in de shader: kost geen geometrie en deelt een ruisplaat van 256 punten.
import{noiseTexture}from'./world-tex.js';
let plaat=null;export const NAT={value:0};// 1 bij regen, gezet door world.js
export const ruisplaat=T=>plaat||=noiseTexture(T);
// plek op het vlak in wereldmeters: muren (langs, hoogte), liggende vlakken (x, z)
export const VERT='\nvec4 vw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvw=instanceMatrix*vw;vNw=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;\n#else\nvNw=mat3(modelMatrix)*objectNormal;\n#endif\nvWp=(modelMatrix*vw).xyz;';
export const PLEK='vec3 vn=abs(vNw);vec2 vh=vn.y>.75*(vn.x+vn.z)?vWp.xz:vec2(vn.x>vn.z?vWp.z:vWp.x,vWp.y);';
// sterk: 0..1; stof = kleur van het vuil
export function vuil(T,m,sterk=.6,stof=[.15,.125,.09]){const oud=m.onBeforeCompile,s0=oud.toString(),k0=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey():s0.length>40?s0:'';m.onBeforeCompile=function(s,r){oud.call(this,s,r);s.uniforms.tVuil={value:ruisplaat(T)};s.uniforms.uNatV=NAT;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vNw;').replace('#include <begin_vertex>','#include <begin_vertex>'+VERT);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tVuil;uniform float uNatV;varying vec3 vWp,vNw;float vuilV;').replace('#include <color_fragment>',`#include <color_fragment>
 {${PLEK}float a=texture2D(tVuil,vh*.23).r,b=texture2D(tVuil,vh*vec2(1.7,.5)).g,c=texture2D(tVuil,vh*2.9+.3).b;vuilV=smoothstep(.38,.85,a*.55+b*.35+c*.25)*${sterk.toFixed(2)};
 float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l),${(sterk*.22).toFixed(3)});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${stof.join()})*(.35+l*1.6),vuilV*.62)*(1.+(c-.5)*${(sterk*.34).toFixed(3)});diffuseColor.rgb*=1.-uNatV*(.22+.2*b);}`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(vuilV-.12)*.5,.05,1.);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.32),uNatV*(.45+.5*clamp(vNw.y,0.,1.)));')};
  m.customProgramCacheKey=()=>'vuil'+sterk+stof+k0;return m}
