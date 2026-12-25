// Gras rond de camera: losse halmen die in de wereld vaststaan, in drie ringen (dichtbij veel en fijn, verder weg minder en breder).
// Waar het staat en hoe hoog de grond daar is, tekent de grafische kaart zelf af: de grond wordt van bovenaf op een kaartje gezet
// (hoogte, wel of geen gras, hoe ruig). Het staat dus nooit op de weg, op verharding, op akkers, in tuinen of in gebouwen.
import{patch}from'./world-mat.js';import{rng}from'./world-tex.js';
const MAAT=168,PIX=672,STAP=9;
const RING=[{r:12,n:56000,h:7,segm:2,b:.0042,sp:.10},{r:30,n:64000,h:7,segm:1,b:.0065,sp:.17},{r:72,n:80000,h:7,segm:0,b:.012,sp:.30}];
// licht op een halm: rondom, helder met de zon mee, en doorschijnend tegen de zon in
const LICHT=`
void RE_Halm(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight r){
 float c=dot(gv,dl.direction),mee=max(c,0.),te=max(-c,0.),w=.42+.3*max(dot(gn,dl.direction),0.)+.42*mee*mee;te*=te;
 r.directDiffuse+=dl.color*m.diffuseColor*(w*(.55+.45*vTop)+vec3(1.15,1.12,.55)*te*te*1.1*(.3+.7*vTop)+vec3(2.2)*vGlim*smoothstep(.45,.9,vTop)*te*te)*RECIPROCAL_PI;}
#undef RE_Direct
#define RE_Direct RE_Halm
`;
export function maakGras(T,{renderer,G,bodem,dicht,meshes,uTime,soort}){
  const groep=new T.Group;groep.name='gras';
  // ---------- kaartje van de grond ----------
  const rt=new T.WebGLRenderTarget(PIX,PIX,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),S=new T.Scene,oog=new T.OrthographicCamera(-MAAT/2,MAAT/2,MAAT/2,-MAAT/2,1,400);oog.up.set(0,0,-1);
  const tD=new T.CanvasTexture(dicht);tD.flipY=false;const uBasis={value:0},uMidden={value:new T.Vector2(1e6,1e6)},K={tCover:G.tCover,uRect:G.uRect,tDicht:{value:tD},uBasis};
  const mm=(defines)=>new T.ShaderMaterial({defines,side:T.DoubleSide,uniforms:K,vertexShader:`varying vec3 w,r;varying vec4 k;
#ifdef WEG
 attribute vec3 aRoad,aKind;attribute vec2 aDir;
#endif
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;r=vec3(9.,0.,0.);k=vec4(0.);
#ifdef WEG
 r=aRoad;k=vec4(aKind,aDir.y);
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 w,r;varying vec4 k;uniform sampler2D tCover,tDicht;uniform vec4 uRect;uniform float uBasis;
 void main(){vec2 q=(w.xz-uRect.xy)/uRect.zw;vec3 c=texture2D(tCover,q).rgb,d=texture2D(tDicht,q).rgb;float m=(1.-smoothstep(.25,.55,c.r))*(1.-smoothstep(.3,.5,c.g))*(1.-step(.3,max(d.g,d.b))),t=0.;
#ifdef VLAK
 if(r.y<.02)discard;m=0.;
#elif defined(WEG)
 float e=abs(r.x)-r.z;m*=smoothstep(.0,.3,e);t=smoothstep(.35,2.4,e)*(k.x>.75?.3:1.)*(1.-smoothstep(4.6,6.,e)*.5);
#endif
 gl_FragColor=vec4(w.y-uBasis,m,t,1.);}`});
  const M={grond:mm({}),weg:mm({WEG:1}),vlak:mm({WEG:1,VLAK:1})};for(const m of meshes){const o=new T.Mesh(m.geometry,M[soort(m.material)]);o.matrixAutoUpdate=false;S.add(o)}
  // het kaartje schuift met hele beeldpunten: anders verspringt al het gras bij elke verversing een beetje
  const heel=v=>Math.round(v*PIX/MAAT)*MAAT/PIX;
  function teken(p){const cam={x:heel(p.x),y:p.y,z:heel(p.z)};oog.position.set(cam.x,cam.y+200,cam.z);oog.lookAt(cam.x,cam.y,cam.z);oog.updateMatrixWorld();uBasis.value=Math.round(cam.y);uMidden.value.set(cam.x,cam.z);
    const o=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color),a=renderer.getClearAlpha(),ac=renderer.autoClear;renderer.autoClear=true;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.render(S,oog);renderer.setRenderTarget(o);renderer.setClearColor(c,a);renderer.autoClear=ac}
  // ---------- halmen ----------
  const r=rng(4242),ringen=RING.map(({r:R,n,h,segm,b,sp},q)=>{const g=new T.InstancedBufferGeometry,p=[],ix=[];
    for(let k=0;k<h;k++){const s0=p.length/3;for(let i=0;i<=segm;i++)for(const s of[-1,1])p.push(s,i/(segm+1),k);p.push(0,1,k);for(let i=0;i<segm;i++){const a=s0+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const a=s0+segm*2;ix.push(a,a+1,a+2)}
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const z=new Float32Array(n*4);for(let i=0;i<z.length;i++)z[i]=r();g.setAttribute('zaad',new T.InstancedBufferAttribute(z,4));g.instanceCount=n;
    const B=R*1.66,U={tGrond:{value:rt.texture},uBasis,uMidden,uBox:{value:new T.Vector2},uTime,uR:{value:new T.Vector4(R,b,sp,B)},tNoise:G.tNoise,tAir:G.tAir,uAir:G.uAir,uNat:G.uNat};
    const m=new T.MeshStandardMaterial({roughness:.8,metalness:0,side:T.DoubleSide});patch(m,'gras'+!!bodem,s=>{Object.assign(s.uniforms,U,bodem);
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 zaad;uniform sampler2D tGrond,tNoise,tAir;uniform vec2 uMidden,uBox;uniform vec4 uR,uAir;uniform float uBasis,uTime,uNat;varying vec3 vKl;varying float vTop,vGlim;
${bodem?'uniform sampler2D tBodem;uniform vec4 uBodem;':''}
 float hs(float a){return fract(sin(a)*43758.5453);}`).replace('#include <beginnormal_vertex>',`
 vec2 wp=uBox+mod(zaad.xy*uR.w-uBox,uR.w)-.5*uR.w;float id=zaad.z*91.7+position.z*7.31,a1=hs(id)*6.2832,a2=hs(id+3.1)*6.2832,hv=hs(id+5.7);wp+=vec2(cos(a1),sin(a1))*uR.z*sqrt(hs(id+1.7));
 vec4 gr=texture2D(tGrond,vec2((wp.x-uMidden.x)/${MAAT}.+.5,.5-(wp.y-uMidden.y)/${MAAT}.));float af=distance(wp,cameraPosition.xz);
 vec3 r1=texture2D(tNoise,wp/61.).rgb,r2=texture2D(tNoise,wp/7.3).rgb;
 float ho=mix(.055+.075*r2.b,.10+.30*r2.r*r2.r+.06*r1.g,gr.b)*(.55+.75*hv)*smoothstep(uR.x,uR.x*.72,af)*smoothstep(.25,.7,gr.g+zaad.w*.3-.15);
${bodem?` // bodemkaart: geen gras op akkers, kort op weiland en gazon
 vec2 bq=(wp-uBodem.xy)*uBodem.zw;float ty=bq.x>0.&&bq.y>0.&&bq.x<1.&&bq.y<1.?floor(texture2D(tBodem,bq).r*255./16.+.02):0.;if(ty>3.5&&ty<9.5)ho=0.;else if(ty>.5&&ty<11.5&&abs(ty-3.)>.5)ho=min(ho,.13);`:''}
 vec2 di=vec2(cos(a2),sin(a2));vec3 objectNormal=normalize(vec3(-di.y*.45*(hs(id+9.)-.5)*2.,1.,di.x*.45));`)
       .replace('#include <begin_vertex>',`vec3 transformed;{float y=position.y;vec2 wi=vec2(sin(uTime*1.7+wp.x*.31+wp.y*.17)+.5*sin(uTime*4.1+wp.x*1.3+zaad.w*6.),cos(uTime*1.3+wp.y*.27))*.10*(.5+r1.b);
 vec2 le=di.yx*vec2(1.,-1.)*(.25+.55*hs(id+2.2))+wi;float br=max(uR.y*(.7+.6*hv),af*.00062)*(1.-y*.75);transformed=vec3(wp.x,uBasis+gr.r-.012,wp.y);transformed.xz+=di*position.x*br+le*ho*y*y;transformed.y+=ho*y*(1.-.18*y*dot(le,le));
 // zelfde kleur als de grasmat eronder
 vec2 aq=(wp-uAir.xy)/uAir.zw;vec2 e2=min(aq,1.-aq);vec3 lu=texture2D(tAir,aq).rgb;float al=dot(lu,vec3(.3,.59,.11));lu=mix(lu,al*vec3(.80,1.13,.50),.55);lu*=min(1.,.21/max(al,.01));lu=mix(vec3(1.),clamp(lu/vec3(.2,.215,.12),.6,1.55),.5*smoothstep(0.,.02,min(e2.x,e2.y)));
 vec3 kl=mix(vec3(.075,.135,.028),vec3(.115,.165,.045),r1.r)*mix(.8,1.15,r2.b);${bodem?'if(ty>.5&&ty<11.5){vec3 A=texture2D(tAir,aq).rgb;A=mix(A,dot(A,vec3(.3,.59,.11))*vec3(.86,1.08,.72),.3);kl=A*min(1.,.21/max(dot(A,vec3(.3,.59,.11)),.01))*mix(.7,.95,r2.b);lu=vec3(1.);}':''}float dor=step(.93,hs(id+4.4))+step(.8,hs(id+4.4))*gr.b*.6;kl=mix(kl,vec3(.26,.22,.11),min(dor,1.)*.75);vKl=kl*lu*(.75+.5*hv)*(uNat>.5?.8:1.);vTop=y;vGlim=step(.94,hs(id+7.7));vKl=mix(vKl,vec3(.27,.33,.28),.2*smoothstep(.35,.75,r1.g)*(1.-.6*gr.b)*y);
 if(ho<.012||gr.g<.05)transformed=vec3(0.,-1e4,0.);}`).replace('#include <color_vertex>','');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKl;varying float vTop,vGlim;// vGlim: glinstering hoort bij een halm, niet bij een beeldpunt, anders flikkert het\n').replace('#include <color_fragment>','diffuseColor.rgb=vKl*(.6+.6*vTop);')
       .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+LICHT)
       .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.7+.55*vTop;reflectedLight.indirectSpecular*=.5*vTop;')});
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.renderOrder=5;o.matrixAutoUpdate=false;const f=new T.Vector3;o.onBeforeRender=(a,b,cam)=>{cam.getWorldDirection(f);const l=Math.hypot(f.x,f.z)||1,k=Math.min(1,l*1.5)*R*.4;U.uBox.value.set(cam.position.x+f.x/l*k,cam.position.z+f.z/l*k)};groep.add(o);return{o,g,n}});
  let aan=true;return{groep,rt,update(cam){if(!aan)return;if(Math.hypot(cam.x-uMidden.value.x,cam.z-uMidden.value.y)>STAP&&cam.y<1e4)teken(cam)},
    quality(q){aan=q>0;for(const[i,k]of ringen.entries()){k.o.visible=q===2||q===1&&i===1;k.g.instanceCount=q>1?k.n:Math.round(k.n*.24)}},over(v){groep.visible=!v}}}
