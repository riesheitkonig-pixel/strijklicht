// Het echte landschap rond de route: gewaspercelen (BRP), bomen en struiken (AHN, BGT) en de naar gewas gekleurde luchtfoto.
// Gemaakt door gereedschap/land-haal.mjs, land-bomen.mjs en land-bouw.mjs; geldt voor de hele kaart en dus voor beide echte routes.
import{img,rng,mix,cl}from'./world-tex.js';import{LICHT,MAX}from'./licht.js';
// soorten in de bodemkaart
export const GRAS=1,JONG=2,RUIG=3,STOPPEL=4,MAISSTOPPEL=5,MAIS=6,BLAD=7,KAAL=8,GEZAAID=9,BOOMGAARD=10,GAZON=11,BOS=12,SLOOT=13;
const bytes=s=>{const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(i);return o};
export async function laadLand(T,map){const url=f=>new URL('./assets/'+f,import.meta.url).href,[J,lucht,png]=await Promise.all([fetch(url(map.eigen?.land||'land.json')).then(r=>r.json()),img(map.eigen?.lucht||'land-lucht.jpg'),fetch(url(map.eigen?.bodem||'land-bodem.png')).then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}))]);
  const{w,h,s,x0,z0}=J.bodem,KM=J.q||10,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(png,0,0);// alleen losse bytekaarten bewaren: een volle beeldkopie van 24 MB houdt de geheugenopruimer tijdens het bouwen onnodig bezig
  const n=w*h,D=new Uint8Array(n),HK=new Uint8Array(n),TV=new Uint8Array(n);for(let y=0;y<h;y+=256){const m=Math.min(256,h-y),d=g.getImageData(0,y,w,m).data;for(let i=0,k=y*w;i<d.length;i+=4,k++){D[k]=d[i]>>4;HK[k]=d[i+1];TV[k]=d[i+2]}}c.width=c.height=1;
  const cel=(x,z)=>{const i=Math.floor((x-x0)/s),j=Math.floor((z-z0)/s);return i<0||j<0||i>=w||j>=h?-1:j*w+i},soort=(x,z)=>{const k=cel(x,z);return k<0?0:D[k]},toeval=(x,z)=>{const k=cel(x,z);return k<0?0:TV[k]/255},hoek=(x,z)=>{const k=cel(x,z);return k<0?0:HK[k]/255*Math.PI};
  // masker: canvas op eigen raster met alleen de gevraagde soorten in een kleur
  const masker=(L,rgb)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const q=o.getContext('2d'),im=q.createImageData(w,h),d=im.data;const zoek=new Uint32Array(256),v=(255<<24|rgb[2]<<16|rgb[1]<<8|rgb[0])>>>0,u=new Uint32Array(d.buffer);for(const l of L)zoek[l]=v;for(let k=0;k<n;k++)u[k]=zoek[D[k]];q.putImageData(im,0,0);return o},teken=(k,m)=>k.drawImage(m,x0,z0,w*s,h*s);
  const B=bytes(J.bomen),V=new DataView(B.buffer),bomen=[];for(let o=0;o<B.length;o+=7)bomen.push([J.x0+V.getUint16(o,true)/KM,J.z0+V.getUint16(o+2,true)/KM,B[o+4]/5,B[o+5]/10,B[o+6]]);
  const Q=bytes(J.laag),W=new DataView(Q.buffer),laag=[];for(let o=0;o<Q.length;o+=6)laag.push([J.x0+W.getUint16(o,true)/KM,J.z0+W.getUint16(o+2,true)/KM,Q[o+4]/50,Q[o+5]]);
  let bk=png;if(LICHT){bk=document.createElement('canvas');bk.width=w>>1;bk.height=h>>1;if(bk.height>MAX){bk.width=w*MAX/h|0;bk.height=MAX}const q=bk.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(png,0,0,bk.width,bk.height);png.close()}const t=new T.Texture(bk);t.flipY=false;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
  map.aerial={file:J.lucht.file,x0:J.lucht.x0,x1:J.lucht.x1,z0:J.lucht.z0,z1:J.lucht.z1};
  return{lucht,bomen,laag,soort,toeval,hoek,masker,teken,akker:(x,z)=>{const k=soort(x,z);return k>=STOPPEL&&k<=GEZAAID},weide:(f,i)=>{const k=soort(...f(i));return!(k>=STOPPEL&&k<=GEZAAID)},stro:(x,z)=>soort(x,z)===STOPPEL&&toeval(x,z)<.4,U:{tBodem:{value:t},uBodem:{value:new T.Vector4(x0,z0,1/(w*s),1/(h*s))}},D,HK,TV,w,h,s,x0,z0}}
// Bos of open per wegpunt en kant, uit de gemeten kronen: alleen F waar op 5 en op 11 m naast de weg echt een gesloten bos staat.
export function landLangs(P,L){const kant=s=>P.map(p=>{const f=d=>L.soort(p.x-Math.cos(p.h)*s*(p.W+d),p.z+Math.sin(p.h)*s*(p.W+d))===BOS;return f(5)&&f(11)?'F':'O'});return[kant(-1),kant(1)]}

// ---------- grond ----------
// Per soort een eigen structuur (maaibanen, rijsporen, stoppels, rijen), in de kleur van de luchtfoto zodat dichtbij en ver op elkaar aansluiten.
const PARS='uniform sampler2D tBodem;uniform vec4 uBodem;\nfloat rij(float v,float p,float b){float f=abs(fract(v/p)-.5)*p,w=fwidth(v)*.7+.004;return mix(1.-smoothstep(b-w,b+w,f),2.*b/p,smoothstep(.25,.6,w/p));}\n';
const LAND=`
 {vec2 bq=(w+(n3.rg-.5)*1.5-uBodem.xy)*uBodem.zw,aq=(w-uAir.xy)/uAir.zw;if(bq.x>0.&&bq.y>0.&&bq.x<1.&&bq.y<1.){vec3 bd=texture2D(tBodem,bq).rgb;float ty=floor(bd.r*255./16.+.02);
  if(ty>.5&&ty<11.5||ty>12.5){float hk=bd.g*3.14159,na=1.-smoothstep(22.,90.,dist),na2=1.-smoothstep(90.,520.,dist);vec2 f=vec2(cos(hk),sin(hk));float u=dot(w,f),v=dot(w,vec2(-f.y,f.x))+(n1.r-.5)*1.2;mat2 M=mat2(f.x,-f.y,f.y,f.x);const vec3 LW=vec3(.3,.59,.11);
   vec3 A=texture2D(tAir,aq).rgb;A*=min(1.,.21/max(dot(A,LW),.01))*.66*(.84+.32*n2.b);float tv=bd.b;
#ifndef SNEL
   A*=mix(.8,1.2,n1.g)*mix(.93,1.08,texture2D(tNoise,w/233.).r);// grote vlekken: natter, droger, meer mest
#endif
   if(ty>12.5)A=mix(A,vec3(.05,.066,.022),.5);
   bool gras=ty<3.5||ty>9.5;if(gras)A=mix(A,dot(A,LW)*vec3(.86,1.08,.72),.3);float lg=gras?6.:ty<4.5?5.:0.;lay(lg,w,gras?1.7:ty<4.5?3.:2.3,M,1.,vec3(1.));vec3 tx=gC.rgb;float Lm=dot(textureLod(tCol,vec3(.5,.5,lg),10.).rgb,LW),dt=dot(tx,LW)/max(Lm,.02);
   vec3 c=A*mix(1.,dt,.25+.65*na);
   if(gras){c=mix(c,c*tx/max(dot(tx,LW),.01)*1.05*vec3(.86,1.06,.8),.3*na);float bw=mix(5.6,8.8,tv),scherp=.25+fwidth(v)/bw*12.,baan=smoothstep(-scherp,scherp,sin(v*6.2832/bw)),st=ty>2.5?0.:ty>1.5?.17:.05+.1*step(.45,tv);c*=1.+st*(baan-.5)*2.*na2*mix(vec3(.9,.95,1.05),vec3(1.1,1.,.8),baan);
#ifndef SNEL
    c*=mix(vec3(1.),grasSoort(n1,n2),ty>2.5?.9:.62);c*=.92+.2*vlaag(w,uTijd,n1.g)*(.4+.6*na2);// plekken en windvlagen
#endif
    
    float sp=max(rij(v+.9,12.8,.2),rij(v-.9,12.8,.2))*step(ty,2.5)*(.35+.65*n1.b);c=mix(c,vec3(.075,.07,.034),sp*.3*na2);
    float pol=smoothstep(.55,.8,n2.g*.6+n3.b*.4)*(ty>2.5?.55:.3);c*=1.-pol*.3*na;if(ty>2.5&&(ty<10.5||ty>11.5))c=mix(c,c*vec3(1.35,1.12,.8),smoothstep(.4,.7,n1.g*.6+n2.r*.4)*.6);gN.xz*=.8;}
   else if(ty<4.5){c=mix(c,A*vec3(1.25,1.18,1.05)*dt,.5*na);float b=rij(v,.16,.035)*na;c*=1.+.22*b;c*=1.-.24*rij(v,6.,.3)*na2;c=mix(c,c*vec3(1.4,1.28,1.05),smoothstep(.35,.6,n3.r*.5+n2.g*.5)*rij(v+1.5,6.,.75)*.7*na2);c*=mix(.86,1.12,n2.r);}
   else{// bouwland: aarde met rijen
    vec3 aarde=vec3(.078,.055,.036)*mix(.75,1.2,dt*.5)*(.85+.3*n2.r);
    if(ty<5.5){float r=rij(v,.75,.09)*smoothstep(.3,.55,n3.g*.6+n3.r*.4);c=mix(aarde,vec3(.21,.17,.09)*dt,max(r*na,.34*(1.-na)+.16*n2.g));}
    else if(ty<6.5)c=mix(aarde*.7,c,.35+.65*smoothstep(60.,160.,dist));
    else if(ty<7.5){float r=smoothstep(.12,.62,rij(v,.5,.17)+(n3.g-.5)*.9);c=mix(aarde*.6,vec3(.043,.088,.02)*mix(.65,1.5,n3.b)*dt,mix(.75,r,na));gN.xz+=(n3.rg-.5)*.8*na;}
    else if(ty<8.5){c=mix(aarde,aarde*1.25,n1.g);float g=sin(v*6.2832/.42)*na*(1.-smoothstep(.1,.3,fwidth(v)));c*=1.+.2*g;gN.xz+=vec2(-f.y,f.x)*cos(v*6.2832/.42)*.38*na*(1.-smoothstep(.1,.3,fwidth(v)))+(n3.rg-.5)*.7*na;}
    else{float r=rij(v,.25,.05)*smoothstep(.25,.5,n3.g);c=mix(aarde,vec3(.065,.115,.025)*(.7+.6*n2.g),max(r*na,mix(.5,.32,na)));c=mix(c,aarde*.8,max(rij(v+.9,18.,.18),rij(v-.9,18.,.18))*.7*na2);}}
   gC.rgb=c;gAR.y=mix(gAR.y,.95,.6);}}}
`;
export function landShader(m,U){const oud=m.onBeforeCompile,sleutel=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{oud(s,r);Object.assign(s.uniforms,U);const f=s.fragmentShader,k=['#ifdef ROAD\n float a=abs(vRoad.x)',' // regen: donkere',' float canopy='].find(q=>f.split(q).length===2);if(!k){console.warn('land: haak in de grondshader niet gevonden');return}s.fragmentShader=f.replace('#include <common>','#include <common>\n').replace('uniform sampler2DArray tCol',PARS+'uniform sampler2DArray tCol').replace(k,()=>LAND+k)};m.customProgramCacheKey=()=>sleutel+'land'}

// ---------- staande mais ----------
// Alleen op percelen waar het gewasregister mais meldt en die nog niet geoogst zijn: de buitenste rijen echt, het hart zie je vanaf de weg niet.
export function maakMais(T,L,{geo,mat,H,track,blocked,ver=300}){const{D,HK,TV,w,h,s,x0,z0}=L,r=rng(606),vak=new Map,out=[],m=new T.Matrix4,q=new T.Quaternion,Y=new T.Vector3(0,1,0),p=new T.Vector3,S=new T.Vector3,c=new T.Color,is=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&D[j*w+i]===MAIS;
  const G=new Set;track.P.forEach((t,i)=>{if(i%12)return;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(a*a+b*b<37)G.add((Math.floor(t.x/50)+a)+','+(Math.floor(t.z/50)+b))});let n=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(D[j*w+i]!==MAIS)continue;const x=x0+(i+.5)*s,z=z0+(j+.5)*s;if(!is(i-1,j)||!is(i+1,j)||!is(i,j-1)||!is(i,j+1))continue;let diep=4;for(let e=2;e<4&&diep===4;e++)if(!is(i-e,j)||!is(i+e,j)||!is(i,j-e)||!is(i,j+e))diep=e;if(diep===4||!G.has(Math.floor(x/50)+','+Math.floor(z/50)))continue;
    const k=j*w+i,hk=HK[k]/255*Math.PI,ph=TV[k]/255,fx=Math.cos(hk),fz=Math.sin(hk),v=-x*fz+z*fx,u=x*fx+z*fz;for(let a=Math.ceil((v-s*.7)/.75);a*.75<v+s*.7;a++)for(let b=Math.ceil((u-s*.7)/.95);b*.95<u+s*.7;b++){const X=b*.95*fx-a*.75*fz,Z=b*.95*fz+a*.75*fx;if(Math.abs(X-x)>s/2||Math.abs(Z-z)>s/2||blocked(X,Z))continue;const e=.8+r()*.4,kl=Math.floor(X/90)+','+Math.floor(Z/90);let V=vak.get(kl);if(!V)vak.set(kl,V=[]);
      V.push([X+(r()-.5)*.1,Z+(r()-.5)*.2,-hk+(r()-.5)*.7,.9+ph*.18+r()*.16,[e*mix(.95,1.35,ph),e*mix(1,.98,ph),e*mix(.75,.66,ph)]]);n++}}
  for(const[k,V]of vak){const[a,b]=k.split(',').map(Number),I=new T.InstancedMesh(geo,mat,V.length);V.forEach(([x,z,hk,sy,kl],i)=>{I.setMatrixAt(i,m.compose(p.set(x,H(x,z)-.03,z),q.setFromAxisAngle(Y,hk),S.set(.9,sy,.9)));I.setColorAt(i,c.setRGB(...kl))});const cx=(a+.5)*90,cz=(b+.5)*90;I.boundingSphere=new T.Sphere(p.set(cx,H(cx,cz),cz).clone(),70);I.castShadow=I.receiveShadow=true;I.visible=false;I.userData={vol:V.length,dun:true};out.push([I,cx,cz,ver+64])}
  out.n=n;return out}
