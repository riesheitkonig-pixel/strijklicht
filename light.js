// Zon, hemellicht, nevel en schaduwen in drie zones. De lucht zelf staat in lucht.js, de nabewerking in nabewerking.js.
import * as T from 'three';import{CSM}from'three/addons/csm/CSM.js';import{SUN,Nevel,maakLucht}from'./lucht.js';import{maakNabewerking}from'./nabewerking.js';
import{LICHT}from'./licht.js';export{SUN};
// Schaduw opzoeken: zelfde 4 x 4 zachte rand als PCFSoft van three, maar met een vaste mipmap. Daardoor hoeft de videokaart alleen de schaduwzone
// uit te rekenen waar een punt in ligt (three rekent ze altijd alle drie uit) en zijn de shaders veel sneller klaar.
// Kaarten kleiner dan 1000 punten (stand snel) krijgen 2 x 2 in plaats van 4 x 4: een kwart van het werk, en van stand wisselen vraagt geen nieuwe shaders.
{const k='shadowmap_pars_fragment',s=T.ShaderChunk[k],a=s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a),c=s.indexOf('float getShadow(');
if(a>0&&b>a&&c>0)T.ShaderChunk[k]=s.slice(0,c)+'float tik(sampler2D m,vec2 p,float z){return step(z,unpackRGBAToDepth(textureLod(m,p,0.)));}\n'+s.slice(c,a)+`#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT )
 vec2 ts=1./shadowMapSize,f=fract(shadowCoord.xy*shadowMapSize+.5),o=shadowCoord.xy-f*ts;float z=shadowCoord.z;
 if(shadowMapSize.x<1000.)shadow=mix(mix(tik(shadowMap,o,z),tik(shadowMap,o+vec2(ts.x,0.),z),f.x),mix(tik(shadowMap,o+vec2(0.,ts.y),z),tik(shadowMap,o+ts,z),f.x),f.y);
 else{shadow=0.;for(int j=0;j<4;j++){vec2 q=o+vec2(0.,float(j)-1.)*ts;shadow+=dot(vec4(tik(shadowMap,q-vec2(ts.x,0.),z),tik(shadowMap,q,z),tik(shadowMap,q+vec2(ts.x,0.),z),tik(shadowMap,q+vec2(2.*ts.x,0.),z)),vec4(1.-f.x,1.,1.,f.x))*(j==0?1.-f.y:j==3?f.y:1.);}shadow*=1./9.;}
`+s.slice(b);else console.warn('schaduw: onbekende versie van three, eigen opzoeken overgeslagen')}
// nevelkleur van de zon af; negatief = zonder zongloed (regen, avond)
const NV={droog:[new T.Color(.43,.525,.65),.0027],nat:[new T.Color(-.57,-.585,-.585),.0088],avond:[new T.Color(-.17,-.115,-.105),.0026],avondNat:[new T.Color(-.075,-.085,-.1),.007],dag:[new T.Color(-.50,-.67,-.87),.0008]};
export async function makeLight({renderer,scene,camera,avond=false,dag=false}){
  renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info'),klein=LICHT||/swiftshader|llvmpipe|basic render|intel(?!.*arc)|uhd|iris|mali|adreno|powervr/i.test(info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'');
  scene.fog=new Nevel(...NV.droog);
  const{sky,U}=maakLucht({renderer,scene,avond,klein});
  // omgevingslicht komt uit dezelfde lucht, met grasland onder de horizon
  const pm=new T.PMREMGenerator(renderer),licht=nat=>{const S=new T.Scene,k=sky.clone();k.material=sky.material;S.add(k);const o=U.nat.value;U.nat.value=nat;U.env.value=1;const t=pm.fromScene(S,0,.1,100).texture;U.env.value=0;U.nat.value=o;return t};
  // avond in het stadion: weerkaatsing van de schemerlucht en een krans lampen
  function avondEnv(v=0){const S=new T.Scene,k=sky.clone(),b=new T.MeshBasicMaterial({color:new T.Color(1,.86,.64).multiplyScalar(v?16:26)}),d=new T.MeshBasicMaterial({color:v?0x1b1d1c:0x2a2115,side:T.BackSide});S.add(k,new T.Mesh(new T.CylinderGeometry(20,20,7,32,1,true),d));for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.3,m=new T.Mesh(new T.BoxGeometry(2.6,1.3,.2),b);m.position.set(Math.cos(a)*17,8.5,Math.sin(a)*17);m.lookAt(0,0,0);S.add(m)}for(let i=0;i<40;i++){const a=i/40*Math.PI*2,m=new T.Mesh(new T.BoxGeometry(1.4,.16,.1),b);m.position.set(Math.cos(a)*18.5,4.4,Math.sin(a)*18.5);m.lookAt(0,4.4,0);S.add(m)}return pm.fromScene(S,0,.1,100).texture}
  let natEnv;const droogEnv=scene.environment=avond?avondEnv():licht(0);
  const hemi=new T.HemisphereLight(0xb4c6da,0x59452c,.55);scene.add(hemi);
  const csm=new CSM({camera,parent:scene,cascades:3,maxFar:230,mode:'custom',customSplitsCallback:(n,a,b,t)=>{t.push(5.5/b,42/b,1)},shadowMapSize:2048,lightDirection:SUN.clone().negate(),lightIntensity:5.2,lightNear:1,lightFar:420,lightMargin:160,shadowBias:-.00012});
  csm.fade=true;csm.lights.forEach((l,i)=>{l.shadow.normalBias=[.004,.03,.09][i];l.shadow.radius=[2.2,1.6,1.2][i]});
  const done=new WeakSet;
  function prepare(root){root.traverse(o=>{if(!o.material)return;for(const m of[].concat(o.material)){if(done.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;done.add(m);
    const old=m.onBeforeCompile,own=Object.hasOwn(m,'customProgramCacheKey'),key=own?m.customProgramCacheKey():old.toString();csm.setupMaterial(m);const cs=m.onBeforeCompile;m.onBeforeCompile=function(s,r){old.call(this,s,r);cs.call(this,s,r)};m.customProgramCacheKey=()=>'csm|'+key;m.needsUpdate=true}})}
  // dingen die in de verste schaduwzone (vanaf 42 m) niet getekend hoeven te worden zolang mag() waar is
  const nietVer=(root,mag)=>root.traverse(m=>{if(!m.isMesh||m.userData.nietVer)return;m.userData.nietVer=true;const a=m.onBeforeShadow,b=m.onAfterShadow;let r=null;
    m.onBeforeShadow=function(...q){a.apply(this,q);const c=q[3];if(c.right-c.left>120&&mag()){const g=q[4];r=[g,g.drawRange.start,g.drawRange.count];g.setDrawRange(0,0)}};
    m.onAfterShadow=function(...q){if(r){r[0].setDrawRange(r[1],r[2]);r=null}b.apply(this,q)}});
  const na=maakNabewerking({renderer,scene,camera});
  const v=new T.Vector3,f=new T.Vector3,sp=new T.Vector2;let on=0,stand=2,beeld=0,nat=false;
  // stand 2 = mooi, 1 = midden, 0 = snel
  function quality(q){stand=q;const S=[960,1024,2048][q];csm.shadowMapSize=S;for(const[i,l]of csm.lights.entries()){const s=q>1&&i>1?4096:S;l.shadow.mapSize.set(s,s);l.shadow.map?.dispose();l.shadow.map=null;l.shadow.autoUpdate=true}na.stand(q);beeld=0}
  // droog: lage zon en heldere lucht. Regen: dicht wolkendek, grijze nevel, bijna geen zon
  function weer(w){nat=w;U.nat.value=w?1:0;const[k,d]=NV[avond?(w?'avondNat':'avond'):w?'nat':dag?'dag':'droog'];scene.fog.color.copy(k);scene.fog.density=d;U.nevel.value.set(k.r,k.g,k.b);
    scene.environment=w?(natEnv||=avond?avondEnv(1):licht(1)):droogEnv;scene.environmentIntensity=avond?(w?.7:.62):w?1:.95;
    hemi.intensity=avond?(w?.5:.6):w?.45:.55;/* blauw hemellicht van boven, warm teruggekaatst licht van het land */hemi.color.set(avond?0x8fa0bd:w?0xd0d2d0:0xb4c6da);hemi.groundColor.set(avond?0x5a4630:w?0x43443c:0x7a6c40);
    csm.lights.forEach(l=>{l.intensity=avond?(w?1.9:3.1):w?.2:5.8;l.color.set(avond?(w?0xf3ead8:0xffe4bd):w?0xdedfdc:0xffd6a0)});if(tegen)tegen.intensity=w?.5:.85;
    na.set(avond?{laag:.8,hoog:1.2,doel:.16}:w?{laag:.6,hoog:1.5,doel:.215}:{laag:.55,hoog:1.5,doel:.21});if(dag&&!w){/* open stadion midden op de dag: witte hoge zon, blauw licht uit de lucht */csm.lights.forEach(l=>l.color.set(0xfff3df));hemi.color.set(0xbfd8f5);hemi.intensity=1}na.reset()}
  // lichtmasten: schaduwlicht van opzij boven, tegenlicht uit de andere hoek; de lage zon blijft alleen als gloed in de lucht
  let tegen=null;if(avond){csm.lightDirection.set(-.42,-.78,-.46).normalize();tegen=new T.DirectionalLight(0xcfdcff,1);tegen.position.set(-.7,.6,-.55);scene.add(tegen)}if(dag)csm.lightDirection.set(-.55,-.62,-.42).normalize();weer(false);
  return{weer,csm,prepare,quality,nietVer,na,sky,NV,get dicht(){return scene.fog.density},basisDicht:w=>NV[avond?(w?'avondNat':'avond'):w?'nat':dag?'dag':'droog'][1],grond(y){scene.fog.grond=y},reset(){na.reset();on=-1},get stand(){return stand},
   // shaders alvast maken voor het doelbeeld waar straks echt in getekend wordt
   // en alvast voor een stuk van de wereld, terwijl de rest nog gebouwd wordt: de videokaart werkt dan ondertussen door
   alvast(o){prepare(o);const d=renderer.getRenderTarget();renderer.setRenderTarget(na.beeld);renderer.compile(o,camera,scene);renderer.setRenderTarget(d)},warm:q=>na.warm(q),
   async klaar(){const o=renderer.getRenderTarget();renderer.setRenderTarget(na.beeld);const p=renderer.compileAsync?.(scene,camera);renderer.setRenderTarget(o);await p},
   // alles een keer echt tekenen, in een hoekje van een paar punten: vormen en de laatste shadervarianten staan dan klaar, zodat er onderweg niets hapert
   proef(){const V=[],o=renderer.getRenderTarget(),d=new T.WebGLRenderTarget(4,4,{type:na.beeld.texture.type,samples:na.beeld.samples});scene.traverse(m=>{if(!(m.isMesh||m.isPoints||m.isLine))return;V.push([m,m.visible,m.frustumCulled,m.count]);if(m.isInstancedMesh){if(!m.instanceMatrix.count)return;m.count=1}m.visible=true;m.frustumCulled=false});
    renderer.setRenderTarget(d);renderer.render(scene,camera);renderer.setRenderTarget(o);d.dispose();for(const[m,v,f,n]of V){m.visible=v;m.frustumCulled=f;if(m.isInstancedMesh)m.count=n}},
   size(w,h,pr){renderer.setPixelRatio(pr);renderer.setSize(w,h,false);na.size(w,h,pr);camera.aspect=w/h;camera.updateProjectionMatrix();csm.updateFrustums()},
   render(dt,time){sky.position.copy(camera.position);U.tijd.value=time;camera.updateMatrixWorld();csm.update();if(stand<2){// verre schaduwen om en om verversen
     csm.lights.forEach((l,i)=>{const n=[1,1,4][i];/* dichtbij elk beeld, anders loopt de schaduw achter je wagen aan */l.shadow.autoUpdate=beeld<3||(beeld+i)%n===0});beeld++}
    v.copy(camera.position).addScaledVector(SUN,1000).project(camera);camera.getWorldDirection(f);const front=f.dot(SUN),doel=front>.05?Math.min(1,(front-.05)*3):0;on=on<0?doel:on+(doel-on)*Math.min(1,dt*8);sp.set(v.x*.5+.5,v.y*.5+.5);
    na.render(dt,{on:front>.02&&!nat&&!dag?on*(avond?.42:1):0,sp,nat,lampen:avond?null:csm.lights,belichting:renderer.toneMappingExposure/.95*(stand?1:1-.3*(nat?0:on))})}}}
