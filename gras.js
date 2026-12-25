// Gras rond de camera: losse halmen die in de wereld vaststaan, in drie ringen (dichtbij veel en fijn, verder weg minder en breder).
// Waar het staat en hoe hoog de grond daar is, tekent de grafische kaart zelf af: de grond wordt van bovenaf op een kaartje gezet
// (hoogte, wel of geen gras, hoe ruig). Het staat dus nooit op de weg, op verharding, op akkers, in tuinen of in gebouwen.
import{patch,GRASSOORT}from'./world-mat.js';import{rng}from'./world-tex.js';import{LICHT as TEL}from'./licht.js';
const MAAT=168,PIX=672,STAP=9;
// Elke ring is een vierkant van VAK x VAK vakken. De pollen staan per vak bij elkaar in de lijst, en alleen vakken binnen de straal en in beeld worden getekend.
const VAK=5,ZIJ=1.9,RING=[{r:12,n:73000,h:7,segm:1,b:.0042,sp:.10,stand:2},{r:30,n:84000,h:7,segm:1,b:.0065,sp:.17,stand:2},{r:72,n:105000,h:7,segm:0,b:.012,sp:.30,stand:2},{r:30,n:20000,h:7,segm:1,b:.0065,sp:.17,stand:1}];// de laatste: stand midden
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
#ifdef BERM
uniform sampler2D tBerm;
#endif
 void main(){float dor=0.;vec2 q=(w.xz-uRect.xy)/uRect.zw;vec3 c=texture2D(tCover,q).rgb,d=texture2D(tDicht,q).rgb;float m=(1.-smoothstep(.25,.55,c.r))*(1.-smoothstep(.3,.5,c.g))*(1.-step(.3,max(d.g,d.b))),t=0.;
#ifdef VLAK
 if(r.y<.02)discard;m=0.;
#elif defined(WEG)
 float e=abs(r.x)-r.z;m*=smoothstep(-.16,.2,e);t=smoothstep(.35,2.4,e)*(k.x>.75?.3:1.)*(1.-smoothstep(4.6,6.,e)*.5);
#ifdef BERM
 // kale of verharde berm op de luchtfoto: daar staat geen gras; bruiner op de foto = dorrer gras
 if(r.y>210.&&r.y<BERM_EIND&&abs(r.x)<7.5){float s=r.y,q0=min(floor(s/248.),BERM_RIJEN-1.);vec3 b=texture2D(tBerm,vec2((s-q0*248.+4.)/256.,(q0*144.+(r.x+9.)*8.)/(144.*BERM_RIJEN))).rgb;float kv=b.r/max(b.g,.01),l=dot(b,vec3(.3,.59,.11));m*=1.-.9*max(smoothstep(.97,1.1,kv)*smoothstep(.2,.34,l),smoothstep(.3,.37,l)*(1.-smoothstep(1.05,1.11,kv)))*smoothstep(.1,.4,e);dor=smoothstep(.82,1.04,kv);}
#endif
#endif
 gl_FragColor=vec4(w.y-uBasis,m,t,dor);}`});
  const M={grond:mm({}),weg:mm({WEG:1}),vlak:mm({WEG:1,VLAK:1})};const route=meshes.find(m=>m.material.userData.berm)?.material;if(route){const f=route.userData.berm,V=f.userData;M.route=mm({WEG:1,BERM:1,BERM_RIJEN:V.rijen.toFixed(1),BERM_EIND:V.eind[0].toFixed(1)});M.route.uniforms={...K,tBerm:{value:f}}}
  for(const m of meshes){const o=new T.Mesh(m.geometry,m.material===route?M.route:M[soort(m.material)]);o.matrixAutoUpdate=false;S.add(o)}
  // het kaartje schuift met hele beeldpunten: anders verspringt al het gras bij elke verversing een beetje
  const heel=v=>Math.round(v*PIX/MAAT)*MAAT/PIX;
  function teken(p){const cam={x:heel(p.x),y:p.y,z:heel(p.z)};oog.position.set(cam.x,cam.y+200,cam.z);oog.lookAt(cam.x,cam.y,cam.z);oog.updateMatrixWorld();uBasis.value=Math.round(cam.y);uMidden.value.set(cam.x,cam.z);
    const o=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color),a=renderer.getClearAlpha(),ac=renderer.autoClear;renderer.autoClear=true;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.render(S,oog);renderer.setRenderTarget(o);renderer.setClearColor(c,a);renderer.autoClear=ac}
  // ---------- halmen ----------
  const r=rng(4242),ringen=RING.filter(k=>!TEL||k.stand===1).map(({r:R,n,h,segm,b,sp,stand})=>{const p=[],ix=[];
    for(let k=0;k<h;k++){const s0=p.length/3;for(let i=0;i<=segm;i++)for(const s of[-1,1])p.push(s,i/(segm+1),k);p.push(0,1,k);for(let i=0;i<segm;i++){const a=s0+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const a=s0+segm*2;ix.push(a,a+1,a+2)}
    const pos=new T.Float32BufferAttribute(p,3),idx=new T.Uint16BufferAttribute(ix,1),VV=VAK*VAK,per=Math.round(n/VV),z=new Float32Array(per*VV*4);for(let i=0;i<z.length;i+=4){const v=i/4/per|0;z[i]=((v/VAK|0)+r()*.9999)/VAK;z[i+1]=(v%VAK+r()*.9999)/VAK;z[i+2]=r();z[i+3]=r()}
    const lijst=new T.InstancedInterleavedBuffer(z,4,1),B=R*ZIJ,U={tGrond:{value:rt.texture},uBasis,uMidden,uBox:{value:new T.Vector2},uTime,uR:{value:new T.Vector4(R,b,sp,B)},tNoise:G.tNoise,tAir:G.tAir,uAir:G.uAir,uNat:G.uNat};
    const m=new T.MeshStandardMaterial({roughness:.8,metalness:0,side:T.DoubleSide});patch(m,'gras'+!!bodem,s=>{Object.assign(s.uniforms,U,bodem);
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 zaad;uniform sampler2D tGrond,tNoise,tAir;uniform vec2 uMidden,uBox;uniform vec4 uR,uAir;uniform float uBasis,uTime,uNat;varying vec3 vKl;varying float vTop,vGlim;
${bodem?'uniform sampler2D tBodem;uniform vec4 uBodem;':''}
 float hs(float a){return fract(sin(a)*43758.5453);}${GRASSOORT}`).replace('#include <beginnormal_vertex>',`
 vec2 wp=uBox+mod(zaad.xy*uR.w-uBox,uR.w)-.5*uR.w;float id=zaad.z*91.7+position.z*7.31,a1=hs(id)*6.2832,a2=hs(id+3.1)*6.2832,hv=hs(id+5.7);wp+=vec2(cos(a1),sin(a1))*uR.z*sqrt(hs(id+1.7));
 vec4 gr=texture2D(tGrond,vec2((wp.x-uMidden.x)/${MAAT}.+.5,.5-(wp.y-uMidden.y)/${MAAT}.));float af=distance(wp,cameraPosition.xz);
 vec3 r1=texture2D(tNoise,wp/61.).rgb,r2=texture2D(tNoise,wp/7.3).rgb;
 float ho=mix(.055+.075*r2.b,.10+.30*r2.r*r2.r+.06*r1.g,gr.b)*(.5+.75*hv*hv+.25*hv)*smoothstep(uR.x,uR.x*.72,af)*smoothstep(.25,.7,gr.g+zaad.w*.3-.15);
${bodem?` // bodemkaart: geen gras op akkers, kort op weiland en gazon
 vec2 bq=(wp-uBodem.xy)*uBodem.zw;float ty=bq.x>0.&&bq.y>0.&&bq.x<1.&&bq.y<1.?floor(texture2D(tBodem,bq).r*255./16.+.02):0.;if(ty>3.5&&ty<9.5)ho=0.;else if(ty>.5&&ty<11.5&&abs(ty-3.)>.5)ho=min(ho,.13);`:''}
 // soorten: 9% bloeihalm (lang, dun, dor), 12% breed blad (kort, platter), 13% dor en omgevallen
 float so=hs(id+6.3),halm=step(.91,so)*step(.1,gr.b+r2.g*.35),breed=step(so,.12),plat=step(.12,so)*step(so,.25);ho*=1.+halm*(.7+.5*hv)-breed*.4-plat*.25;
 vec2 di=vec2(cos(a2),sin(a2));vec3 objectNormal=normalize(vec3(-di.y*.45*(hs(id+9.)-.5)*2.,1.,di.x*.45));`)
       .replace('#include <begin_vertex>',`vec3 transformed;{float y=position.y;vec2 wi=vec2(sin(uTime*1.7+wp.x*.31+wp.y*.17)+.5*sin(uTime*4.1+wp.x*1.3+zaad.w*6.),cos(uTime*1.3+wp.y*.27))*.10*(.5+r1.b);float vl=vlaag(wp,uTime,r1.g);wi=wi*(.6+.8*vl)+vec2(.8,.6)*vl*.32;
 vec2 le=di.yx*vec2(1.,-1.)*(.25+.55*hs(id+2.2))*(1.+plat*1.6+breed*.7-halm*.6)+wi;float br=max(uR.y*(.7+.6*hv)*(1.+breed*1.5-halm*.45),af*.00062)*(1.-y*.75);transformed=vec3(wp.x,uBasis+gr.r-.012,wp.y);transformed.xz+=di*position.x*br+le*ho*y*y;transformed.y+=ho*y*(1.-.18*y*dot(le,le));
 // zelfde kleur als de grasmat eronder
 vec2 aq=(wp-uAir.xy)/uAir.zw;vec2 e2=min(aq,1.-aq);vec3 lu=texture2D(tAir,aq).rgb;float al=dot(lu,vec3(.3,.59,.11));lu=mix(lu,al*vec3(.80,1.13,.50),.55);lu*=min(1.,.21/max(al,.01));lu=mix(vec3(1.),clamp(lu/vec3(.2,.215,.12),.6,1.55),.5*smoothstep(0.,.02,min(e2.x,e2.y)));
 vec3 kl=mix(vec3(.075,.135,.028),vec3(.115,.165,.045),r1.r)*mix(.8,1.15,r2.b);${bodem?'if(ty>.5&&ty<11.5){vec3 A=texture2D(tAir,aq).rgb;A=mix(A,dot(A,vec3(.3,.59,.11))*vec3(.86,1.08,.72),.3);kl=A*min(1.,.21/max(dot(A,vec3(.3,.59,.11)),.01))*mix(.7,.95,r2.b);lu=vec3(1.);}':''}kl=grasMat(kl*grasSoort(r1,r2))*mix(vec3(1.),vec3(.84,1.02,.8),breed);float dor=plat*.9+halm*mix(.45,1.,y)+step(.88-.35*gr.a,hs(id+4.4))+gr.a*.3;kl=mix(kl,mix(vec3(.20,.165,.085),vec3(.30,.25,.14),hv),min(dor,1.)*.78);kl*=.93+.24*vl*y;vKl=natGras(kl*lu*(.75+.5*hv),r1,r2,uNat,mix(.1,1.,smoothstep(.1,.9,gr.b)))*(uNat>.5?.70:1.);vTop=y;vGlim=step(.94,hs(id+7.7));vKl=mix(vKl,vec3(.27,.33,.28),.2*smoothstep(.35,.75,r1.g)*(1.-.6*gr.b)*y);
 if(ho<.012||gr.g<.05)transformed=vec3(0.,-1e4,0.);}`).replace('#include <color_vertex>','');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKl;varying float vTop,vGlim;// vGlim: glinstering hoort bij een halm, niet bij een beeldpunt, anders flikkert het\n').replace('#include <color_fragment>','diffuseColor.rgb=vKl*(.6+.6*vTop);')
       .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>'+LICHT)
       .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=(.7+.55*vTop)*vec3(1.75,1.56,1.18);reflectedLight.indirectSpecular*=.5*vTop;')});
    // een net per vak, dat vanaf dat vak ook de volgende vakken van dezelfde rij kan tekenen (rij = vaste x, oplopende z)
    const net=Array.from({length:VV},(_,v)=>{const g=new T.InstancedBufferGeometry;g.setAttribute('position',pos);g.setIndex(idx);g.setAttribute('zaad',new T.InterleavedBufferAttribute(lijst,4,v*per*4));g.instanceCount=per;const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.renderOrder=5;o.matrixAutoUpdate=false;o.visible=false;groep.add(o);return o});
    return{net,R,B,U,per,stand}});
  // welke vakken zijn in beeld? Draait vlak voor elk beeld, met de camera waarmee echt getekend wordt.
  const f=new T.Vector3,PV=new T.Matrix4,F=new T.Frustum,bol=new T.Vector3,zie=new Uint8Array(VAK);
  function kies(cam){f.setFromMatrixColumn(cam.matrixWorld,2).negate();F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const cx=cam.matrixWorld.elements[12],cy=cam.matrixWorld.elements[13],cz=cam.matrixWorld.elements[14],l=Math.hypot(f.x,f.z)||1,k=Math.min(1,l*1.5)*.4;
    for(const{net,R,B,U,per,stand:s}of ringen){if(s!==stand&&!TEL){for(const o of net)o.visible=false;continue}
      // het vierkant schuift met hele vakken, dus een vak valt nooit over de rand in tweeen
      const c=B/VAK,bx=Math.round((cx+f.x/l*k*R)/c)*c,bz=Math.round((cz+f.z/l*k*R)/c)*c,rb=c*.71+.6,plek=(i,b)=>{const q=(i*c-b)%B;return b+(q<-1e-3?q+B:q<0?0:q)-B/2+c/2};U.uBox.value.set(bx,bz);
      for(let i=0;i<VAK;i++){const x=plek(i,bx);for(let j=0;j<VAK;j++){const z=plek(j,bz);bol.set(x,cy-1.2,z);zie[j]=Math.hypot(x-cx,z-cz)<R+rb&&F.planes[0].distanceToPoint(bol)>-rb&&F.planes[1].distanceToPoint(bol)>-rb?1:0}
        for(let j=0;j<VAK;j++){const o=net[i*VAK+j];o.visible=!!zie[j]&&!(j&&zie[j-1]);if(o.visible){let e=j;while(e<VAK&&zie[e])e++;o.geometry.instanceCount=(e-j)*per}}}}}
  let haak=false;const hang=()=>{let s=groep;while(s.parent)s=s.parent;if(!s.isScene)return;haak=true;const oud=s.onBeforeRender;s.onBeforeRender=(a,b,cam,d)=>{oud.call(s,a,b,cam,d);if(aan&&groep.visible)kies(cam)}};let stand=2;
  let aan=true;return{groep,rt,update(cam){if(!haak)hang();if(!aan)return;if(Math.hypot(cam.x-uMidden.value.x,cam.z-uMidden.value.y)>STAP&&cam.y<1e4)teken(cam)},
    quality(q){aan=q>0;stand=q;if(!aan)for(const k of ringen)for(const o of k.net)o.visible=false},over(v){groep.visible=!v}}}
