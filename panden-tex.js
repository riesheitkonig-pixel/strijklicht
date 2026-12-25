// Texturen voor de panden: foto's van steen, pannen, planken en plaat (Poly Haven, CC0) als stapel, plus een getekende plaat met ramen, deuren en panelen.
import{rng,canvas,img}from'./world-tex.js';import{LICHT}from'./licht.js';import{ruisplaat,NAT,VERT,PLEK}from'./vuil.js';
// lagen in assets/panden-kleur.jpg en panden-relief.jpg (elk 512 px); de kleur is genormaliseerd (gemiddelde = .4), de tint komt uit de vertexkleur
export const LAAG={oud:0,steen:1,pan:2,hout:3,staal:4,golf:5,beton:6,glad:7},MAAT={oud:[2.5,2.5],steen:[2,2],pan:[3.3,4.3],hout:[1.7,1.7],staal:[2,2],golf:[2.5,2.5],beton:[4,4],glad:[6,6]};
function stapel(T,b,srgb){const n=512,L=b.height/n,[,g]=canvas(n,b.height);g.drawImage(b,0,0);const D=new Uint8Array(n*n*4*L);for(let l=0;l<L;l++){const d=g.getImageData(0,l*n,n,n).data;for(let y=0;y<n;y++)D.set(d.subarray(y*n*4,y*n*4+n*4),(l*n+(n-1-y))*n*4)}// onderste rij eerst: v loopt omhoog
  const t=new T.DataArrayTexture(D,n,n,L);t.format=T.RGBAFormat;if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// cellen in de getekende plaat: 8 x 2, elk 256 x 512
export const CEL={roede:0,traam:1,breed:2,modern:3,deurOud:4,deurNieuw:5,deel:6,plank:7,sectie:8,schuif:9,stalraam:10,garage:11,pui:12,gaas:13,zon:14,wit:15};
export function celUV(c,m=.002){const x=c%8,y=c>>3;return[x/8+m,1-(y+1)/2+m*2,(x+1)/8-m,1-y/2-m*2]}
function plaat(T){const W=256,H=512,[c,g]=canvas(2048,1024),[r,q]=canvas(1024,512);q.fillStyle='#00c800';q.fillRect(0,0,1024,512);const R=rng(41);
  const op=(n,f)=>{g.save();g.translate(n%8*W,(n>>3)*H);g.beginPath();g.rect(0,0,W,H);g.clip();q.save();q.setTransform(.5,0,0,.5,n%8*W/2,(n>>3)*H/2);f();g.restore();q.restore()};
  const vl=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},ruw=(x,y,w,h,v,m=0)=>{q.fillStyle=`rgb(0,${v},${m})`;q.fillRect(x,y,w,h)};
  // glas: donker met een vage weerschijn, gordijnen of een vensterbank erachter
  const glas=(x,y,w,h,go=.5)=>{const a=g.createLinearGradient(x,y,x+w*.4,y+h);a.addColorStop(0,'#262e33');a.addColorStop(.45,'#12171a');a.addColorStop(1,'#090b0d');vl(x,y,w,h,a);if(go){g.fillStyle=`rgba(214,206,188,${go})`;const b=w*.2;for(const s of[0,1]){g.beginPath();const o=s?x+w:x,d=s?-1:1;g.moveTo(o,y);g.lineTo(o+d*b*1.3,y);g.quadraticCurveTo(o+d*b*1.1,y+h*.5,o+d*b*.7,y+h);g.lineTo(o,y+h);g.fill()}for(let k=0;k<6;k++){g.fillStyle='rgba(60,54,44,.22)';g.fillRect(x+k*b/6,y,1.5,h);g.fillRect(x+w-k*b/6,y,1.5,h)}}const s=g.createLinearGradient(0,y,0,y+h*.18);s.addColorStop(0,'rgba(0,0,0,.65)');s.addColorStop(1,'rgba(0,0,0,0)');vl(x,y,w,h*.18,s);ruw(x,y,w,h,14)};
  const lijst=(x,y,w,h,d,k)=>{g.strokeStyle=k;g.lineWidth=d;g.strokeRect(x+d/2,y+d/2,w-d,h-d);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1.5;g.strokeRect(x+d,y+d,w-2*d,h-2*d)};
  const planken=(x,y,w,h,n,k)=>{vl(x,y,w,h,k);for(let i=0;i<n;i++){const v=R();g.fillStyle=v<.5?`rgba(0,0,0,${v*.2})`:`rgba(255,255,255,${(v-.5)*.12})`;g.fillRect(x+i*w/n,y,w/n,h);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x+i*w/n,y,2,h)}for(let i=0;i<120;i++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,250,230'},${R()*.09})`;g.fillRect(x+R()*w,y+R()*h,1+R()*1.5,20+R()*120)}};
  const WIT='#dedacd',GR='#20382a';
  op(CEL.roede,()=>{vl(0,0,W,H,WIT);glas(16,16,W-32,H-32);lijst(12,12,W-24,H-24,14,GR);vl(W/2-7,12,14,H-24,GR);for(const y of[H*.36,H*.66])vl(12,y-4,W-24,8,GR)});
  op(CEL.traam,()=>{vl(0,0,W,H,WIT);glas(18,18,W-36,132,0);glas(18,172,W-36,H-190);lijst(14,14,W-28,140,12,GR);vl(0,152,W,20,WIT);lijst(14,170,W-28,H-184,12,GR);vl(W/2-6,170,12,H-184,GR)});
  op(CEL.breed,()=>{vl(0,0,W,H,'#e4e1d8');glas(12,18,164,H-36,.42);glas(192,30,52,H-60,.2);lijst(186,20,64,H-40,9,'#e9e6de')});
  op(CEL.modern,()=>{vl(0,0,W,H,'#3a3f42');glas(14,20,W/2-22,H-40,.3);glas(W/2+8,20,W/2-22,H-40,.3)});
  op(CEL.deurOud,()=>{vl(0,0,W,H,WIT);glas(24,20,W-48,76,0);vl(24,112,W-48,H-120,GR);glas(66,140,W-132,130,.6);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=5;g.strokeRect(54,300,66,170);g.strokeRect(W-120,300,66,170);g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=2;g.strokeRect(58,304,58,162);g.strokeRect(W-116,304,58,162);vl(W-46,300,9,38,'#b7a263')});
  op(CEL.deurNieuw,()=>{vl(0,0,W,H,'#e4e1d8');vl(20,20,W-40,H-24,'#2d3a45');glas(150,44,44,H-110,.2);for(let y=60;y<H-40;y+=46)vl(34,y,96,2,'rgba(0,0,0,.35)');vl(206,240,8,70,'#b9bcbd')});
  op(CEL.deel,()=>{vl(0,0,W,H,WIT);for(const x of[10,W/2+2]){planken(x,10,W/2-12,H-10,5,'#24402e');vl(x+4,60,W/2-20,14,'#1b3023');vl(x+4,H-90,W/2-20,14,'#1b3023');for(const y of[56,H-94]){vl(x+(x<20?0:W/2-60),y+5,46,8,'#15181a')}}vl(W/2-3,10,6,H,'#101a13');vl(W/2-16,250,9,30,'#14171a')});
  op(CEL.plank,()=>{vl(0,0,W,H,'#2a241c');planken(12,10,W-24,H-10,6,'#4a3f31');for(const y of[80,H-100])vl(12,y,W-24,22,'#3c3226');g.save();g.beginPath();g.moveTo(16,H-80);g.lineTo(40,H-80);g.lineTo(W-16,102);g.lineTo(W-40,102);g.fillStyle='#3c3226';g.fill();g.restore();vl(W-40,260,8,40,'#121314')});
  op(CEL.sectie,()=>{vl(0,0,W,H,'#c3c6c5');for(let i=0;i<8;i++){const y=i*H/8;vl(0,y,W,3,'rgba(0,0,0,.45)');vl(0,y+3,W,2,'rgba(255,255,255,.35)');vl(0,y+H/16,W,2,'rgba(0,0,0,.13)')}for(let i=0;i<4;i++)glas(14+i*60,H*.385,48,40,0);vl(W/2-14,H-52,28,6,'#24282a')});
  op(CEL.schuif,()=>{vl(0,0,W,H,'#9aa09c');for(let i=0;i<16;i++){vl(i*16,0,3,H,'rgba(0,0,0,.33)');vl(i*16+3,0,2,H,'rgba(255,255,255,.22)')}lijst(0,0,W,H,8,'#6d736f');vl(W/2-3,0,6,H,'#4e5451');ruw(0,0,W,H,120,60)});
  op(CEL.stalraam,()=>{vl(0,0,W,H,'#8f8b80');for(let i=0;i<3;i++)for(let j=0;j<3;j++)glas(14+i*78,20+j*162,70,148,0);g.fillStyle='rgba(190,186,170,.13)';g.fillRect(0,0,W,H)});
  op(CEL.garage,()=>{vl(0,0,W,H,'#d8d5cb');for(let i=0;i<9;i++)vl(10,10+i*56,W-20,3,'rgba(0,0,0,.28)');lijst(0,0,W,H,10,'#c5c1b5');vl(W/2-12,300,24,8,'#34383a')});
  op(CEL.pui,()=>{vl(0,0,W,H,'#d9d6cd');glas(12,14,110,H-26,.3);glas(134,14,110,H-26,.3)});
  op(CEL.gaas,()=>{const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#121715');a.addColorStop(.2,'#2b352f');a.addColorStop(1,'#3a463f');vl(0,0,W,H,a);for(let y=0;y<H;y+=6)vl(0,y,W,2.5,'rgba(120,138,126,.34)');for(let x=0;x<W;x+=6)vl(x,0,2,H,'rgba(100,118,106,.28)');for(let k=0;k<9;k++){vl(R()*W,0,10+R()*24,H,`rgba(${R()<.5?'0,0,0':'190,200,190'},.07)`)}});
  op(CEL.zon,()=>{// boven: paneel van 1,0 x 1,7 m; onder: dakraam
    vl(0,0,W,256,'#07090f');for(let i=0;i<6;i++)for(let j=0;j<10;j++){const v=8+R()*5;vl(6+i*41,5+j*25,39,23,`rgb(${v},${v+3},${v+13})`);vl(6+i*41+13,5+j*25,1,23,'rgba(150,160,175,.22)');vl(6+i*41+26,5+j*25,1,23,'rgba(150,160,175,.22)')}g.strokeStyle='#30343a';g.lineWidth=5;g.strokeRect(2,2,W-4,252);ruw(0,0,W,256,26,30);vl(0,256,W,256,'#33373a');glas(26,284,W-52,204,0)});
  op(CEL.wit,()=>{vl(0,0,W,256,'#fff');ruw(0,0,W,256,170);const a=g.createLinearGradient(0,256,0,512);a.addColorStop(0,'#050505');a.addColorStop(1,'#1d1b18');vl(0,256,W,256,a);ruw(0,256,W,256,250)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const u=new T.CanvasTexture(r);u.anisotropy=4;return[t,u]}
// welke delen van de panden en erven bij een baan horen; wat beide banen delen staat maar een keer in de bestanden
export const delenVan=map=>map.naam?map.naam==='Dollemansstraat'?['gedeeld','dollemansstraat']:null:['gedeeld','toldijk'];
let vast=null,vastBij='';export const pandTexturen=(T,delen)=>{const k=delen.join();if(k!==vastBij){vastBij=k;vast=maakTexturen(T,delen)}return vast};async function maakTexturen(T,delen){const F=n=>img(n),[k,n,...L]=await Promise.all([F('panden-kleur.jpg'),F('panden-relief.jpg'),...delen.map(d=>F(d+'-daken.jpg'))]);// dakplaten onder elkaar in een textuur
  const d=document.createElement('canvas');const f=LICHT?.5:1;d.width=2048*f;d.height=L.reduce((s,q)=>s+q.height,0)*f;const dg=d.getContext('2d');dg.scale(f,f);let dy=0;for(const q of L){dg.drawImage(q,0,dy);dy+=q.height;q.close()}const kleur=stapel(T,k,true),relief=stapel(T,n,false),[cel,stof]=plaat(T);const dak=new T.Texture(d);dak.flipY=false;dak.colorSpace=T.SRGBColorSpace;dak.anisotropy=8;dak.needsUpdate=true;return{kleur,relief,cel,stof,dak}}
// Verwering van gevels: vLaag = (laag, hoogte boven de grond, afstand tot de dakrand).
const GEVEL=`
 {${PLEK}float a=texture2D(tVuil,vh*.083).r,a2=texture2D(tVuil,vh*.31+.4).g,st=texture2D(tVuil,vec2(vh.x*.62,vh.y*.045+.2)).g,c=texture2D(tVuil,vh*1.9).b,h=max(vLaag.y,0.),t=max(vLaag.z,0.),L=vLaag.x,glad=step(3.5,L)*step(L,4.5),noord=clamp(.5-vNw.z*.5,0.,1.);
 vec3 k=diffuseColor.rgb;float l=dot(k,vec3(.3,.59,.11));
 k=mix(k,vec3(l),.16+.3*smoothstep(.45,.8,a2));k*=.8+.42*a;// kleurverschil over de hele muur
 k=mix(k,vec3(l*1.25+.035),smoothstep(.6,.86,a2*.7+c*.4)*.3*step(L,1.5));// uitslag en oude voeg
 k*=1.-.44*smoothstep(.5,.84,st)*(.35+.65*exp(-t*.55))*(1.-.3*glad);// regenstrepen, het sterkst onder de dakrand
 float v=exp(-h*(2.1+2.2*c))*(.75+.5*a2);k=mix(k,vec3(.085,.075,.052)*(.55+l),clamp(v*.9,0.,.85));// opspattend vuil
 float g=smoothstep(.85,.1,h-(a2-.4)*1.5)*(.25+.6*noord)*(1.-.6*glad);k=mix(k,vec3(.075,.092,.045)*(.7+l),clamp(g*.55,0.,.6));// groene aanslag
 k*=1.-.55*exp(-t*3.2);k*=1.-.35*exp(-h*6.);// schaduw onder de dakrand en bij de voet
 natV=uNatV*clamp(.3+.6*smoothstep(.36,.66,st)+.4*exp(-h*1.1)-.55*exp(-t*2.2),0.,1.);k*=1.-.45*natV;// regen: natte banen, droog vlak onder de dakrand
 diffuseColor.rgb=k;}`,DAKVUIL=`
 {${PLEK}float a=texture2D(tVuil,vWp.xz*.09).r,b=texture2D(tVuil,vWp.xz*.47+.3).g,c=texture2D(tVuil,vWp.xz*1.7).b;vec3 k=diffuseColor.rgb;float l=dot(k,vec3(.3,.59,.11));
 k*=(.82+.34*a)*(.9+.2*c);if(vLaag.x>1.5&&vLaag.x<5.5){k=mix(k,vec3(.095,.1,.05)*(.45+1.4*l),smoothstep(.6,.86,b*.75+c*.35)*.55);k=mix(k,vec3(l*.7+.13),smoothstep(.72,.8,c)*.35);}if(abs(vNw.y)<.995){natV=uNatV*(.75+.25*b);k*=1.-.42*natV;}diffuseColor.rgb=k;}`;
// Glas: wat erachter zit schuift mee met de kijkhoek, en ervoor spiegelt de lucht boven een donkere rand van bomen en erf
const GLAS=`
float glasM=0.;
#ifdef GLASDIEP
void glasDiep(inout vec4 kl,sampler2D cel,sampler2D stof,vec2 uv,vec3 pos){float g0=texture2D(stof,uv).g;vec3 px=dFdx(pos),py=dFdy(pos);vec2 dx=dFdx(uv),dy=dFdy(uv);glasM=smoothstep(.09,.06,g0);if(glasM<.5)return;vec3 N=normalize(cross(px,py)),V=normalize(-pos);if(dot(N,V)<0.)N=-N;vec3 a=cross(py,N),b=cross(N,px);float det=dot(px,a);if(abs(det)<1e-12)return;float c=max(dot(N,V),.18);
 vec3 D=-(V-N*dot(N,V))*(.16/c);vec2 o=(dx*dot(D,a)+dy*dot(D,b))/det;o=clamp(o,vec2(-.022,-.04),vec2(.022,.04));vec2 q=uv+o;if(floor(q*vec2(8.,2.))!=floor(uv*vec2(8.,2.)))return;if(textureGrad(stof,q,dx,dy).g<.075)kl.rgb=textureGrad(cel,q,dx,dy).rgb;else kl.rgb=vec3(.012);}
#endif
`,SPIEGEL=`#include <lights_fragment_end>
 if(glasM>.01){vec3 Vw=normalize(cameraPosition-vWp);vec3 gn=normalize(gl_FrontFacing?vNw:-vNw);float gc=abs(gn.y)<.3?1.:0.;vec2 gp=vec2(vWp.x+vWp.z,vWp.y);gn=normalize(gn+gc*vec3(texture2D(tVuil,gp*.11).r-.5,(texture2D(tVuil,gp*.17+.6).r-.5),texture2D(tVuil,gp*.13+.3).r-.5)*.075);
 vec3 R=reflect(-Vw,gn);float nv=clamp(dot(Vw,gn),0.,1.),F=.13+.87*pow(1.-nv,5.);vec2 rh=vec2(atan(R.x,R.z)*1.1,.5);float rand=.1+.2*texture2D(tVuil,rh).r+.07*texture2D(tVuil,rh*5.).g;vec3 lucht=mix(vec3(.62,.66,.7),vec3(.24,.33,.47),smoothstep(.0,.75,R.y));
 #ifdef USE_ENVMAP
 lucht=getIBLRadiance(geometryViewDir,normalize((viewMatrix*vec4(gn,0.)).xyz),.02);
 #endif
 vec3 bos=vec3(.035,.042,.03)*(.6+texture2D(tVuil,rh*9.).b);reflectedLight.indirectSpecular+=glasM*F*mix(bos,lucht,smoothstep(rand-.012,rand+.012,R.y));}`;
const inzet=(s,T,X)=>{s.uniforms.tVuil={value:ruisplaat(T)};s.uniforms.uNatV=NAT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vNw;').replace('#include <begin_vertex>','#include <begin_vertex>'+VERT);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tVuil;uniform float uNatV;varying vec3 vWp,vNw;float natV=0.;')};
// getekende plaat met ramen en deuren
export function celMateriaal(T,X){const m=new T.MeshStandardMaterial({map:X.cel,roughnessMap:X.stof,metalnessMap:X.stof,roughness:1,metalness:1,vertexColors:true,side:T.DoubleSide,envMapIntensity:.95});m.onBeforeCompile=s=>{inzet(s,T);s.fragmentShader=s.fragmentShader.replace('void main() {','#define GLASDIEP\n'+GLAS+'\nvoid main() {')
    .replace('#include <map_fragment>','vec4 celK=texture2D(map,vMapUv);glasDiep(celK,map,roughnessMap,vMapUv,-vViewPosition);diffuseColor*=celK;').replace('#include <color_fragment>',`#include <color_fragment>
 if(glasM<.5){${PLEK}float a=texture2D(tVuil,vh*.4).r,c=texture2D(tVuil,vh*vec2(2.3,.6)).g,l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l),.14)*(.8+.3*a)*(.86+.24*c);}`)
    .replace('#include <lights_fragment_end>',SPIEGEL)};m.customProgramCacheKey=()=>'pandcel';return m}
// materiaal met een laag per hoekpunt (attribuut laag); dak = met de luchtfoto eronder; cel = ook ramen en deuren (laag 8) in dezelfde tekenopdracht
export function lagenMateriaal(T,X,metDak,cel=false){const leeg=(v)=>{const t=new T.DataTexture(new Uint8Array(v),1,1);t.needsUpdate=true;return t},m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,envMapIntensity:.75,side:T.DoubleSide,map:metDak?X.dak:leeg([255,255,255,255]),normalMap:leeg([128,128,255,255])});if(metDak)m.normalMap.channel=1;m.userData.panden=1;
  m.onBeforeCompile=s=>{inzet(s,T);s.uniforms.tKleur={value:X.kleur};s.uniforms.tRelief={value:X.relief};if(cel){s.uniforms.tCel={value:X.cel};s.uniforms.tStof={value:X.stof}}s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 laag;varying vec3 vLaag;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLaag=laag;');
    const LG='min(floor(vLaag.x+.5),7.)',NM=T.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )','texture(tRelief,vec3(vNormalMapUv,'+LG+'))');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform mediump sampler2DArray tKleur;uniform mediump sampler2DArray tRelief;varying vec3 vLaag;'+(cel?'uniform sampler2D tCel,tStof;':'')).replace('void main() {',cel?'#define GLASDIEP\n'+GLAS+'\nvoid main() {':'void main() {').replace('#include <map_fragment>',`${metDak?'diffuseColor*=texture2D(map,vMapUv);':''}{vec3 k=texture(tKleur,vec3(vNormalMapUv,${LG})).rgb*2.5;if(vLaag.x<.5)k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.5);${metDak?'k=mix(vec3(1.),k,.72);':''}${cel?'vec4 ck=texture2D(tCel,vNormalMapUv);if(vLaag.x>7.5){glasDiep(ck,tCel,tStof,vNormalMapUv,-vViewPosition);k=ck.rgb;}':''}diffuseColor.rgb*=k;}`)
      .replace('#include <normal_fragment_maps>',cel?'if(vLaag.x<7.5){\n'+NM+'\n}':NM)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(metDak?DAKVUIL:cel?'if(vLaag.x<7.5&&vLaag.y>-50.)'+GEVEL+'else if(vLaag.x<7.5)'+DAKVUIL:GEVEL))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vLaag.x>3.5&&vLaag.x<4.5)roughnessFactor=.52;roughnessFactor=mix(roughnessFactor,.33,natV*.85);'+(cel?'if(vLaag.x>7.5)roughnessFactor=texture2D(tStof,vNormalMapUv).g;':''));
    if(cel)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',SPIEGEL)};m.customProgramCacheKey=()=>'panden'+(metDak?1:cel?2:0);return m}
