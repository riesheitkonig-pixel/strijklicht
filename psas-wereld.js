// Psies Psas: grond, water en daglicht. Het wegdek met alles eromheen staat in psas-blokken.js, de tribunes en masten in psas-stadion.js. Zelfde interface als world.js.
import * as T from 'three';import{PLAS1,PLAS2,PIJP}from'./psas-baan.js';import{bouwBlokken}from'./psas-blokken.js';import{bouwStadion}from'./psas-stadion.js';import{LICHT}from'./licht.js';
const PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
// naadloos gras met fijne sprieten en brede maaibanen: een plaat van 32 m
function grasTex(n){const d=new Uint8Array(n*n*4),r=rng(41),sp=new Float32Array(n*n);for(let k=0;k<n*n*.5;k++){const x=r()*n|0,y=r()*n|0,h=2+r()*5|0,v=(r()-.5)*.5;for(let j=0;j<h;j++)sp[((y+j)%n)*n+x]+=v}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,u=x/n*2*PI,v=y/n*2*PI,g=.1*Math.sin(u*3+Math.sin(v*2)*1.5)*Math.sin(v*3+1)+.07*Math.sin(u*7+v*5),b=cl(Math.sin(u)*9,-1,1)*.075,f=1+cl(sp[i],-.4,.4)*.55+g*.6+b;d[i*4]=cl(82*f*(1+g*.5),0,255);d[i*4+1]=cl(128*f,0,255);d[i*4+2]=cl(44*f,0,255);d[i*4+3]=255}
  const t=new T.DataTexture(d,n,n);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// golfjes: som van sinussen die op de rand precies aansluiten
function golfTex(n=128){const d=new Uint8Array(n*n*4),G=[[1,2,.6,.3],[3,-1,.5,1.7],[-2,5,.34,4],[6,3,.24,2.2],[-7,4,.2,.6],[4,-9,.16,5.1],[11,2,.1,3.3]];for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,b=0;for(const[p,q,s,f]of G){const c=Math.cos((x*p+y*q)/n*2*PI+f)*s;a+=c*p;b+=c*q}const l=1/Math.hypot(a*.05,b*.05,1),i=(y*n+x)*4;d[i]=127.5-a*.05*l*127.5;d[i+1]=127.5-b*.05*l*127.5;d[i+2]=127.5+l*127.5;d[i+3]=255}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
// de kwartpijp en de liggende finishpoort erboven: precies de maten uit PIJP, zodat je nergens op iets onzichtbaars rijdt
function pijpEnPoort(mesh){
  const p=[],kl=[],ix=[],vlak=(a,b,c,d,k)=>{const i=p.length/3;for(const v of[a,b,c,d]){p.push(...v);kl.push(...k)}ix.push(i,i+1,i+2,i,i+2,i+3)};
  const doos=(x0,y0,z0,x1,y1,z1,k)=>{const h=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];for(const f of[[0,1,2,3],[7,6,5,4],[4,5,1,0],[5,6,2,1],[6,7,3,2],[7,4,0,3]])vlak(...f.map(i=>h[i]),k)};
  const WIT=[.86,.87,.9],PAARS=[.3,.1,.62],GEEL=[.95,.62,.04],DONKER=[.1,.11,.14],GRIJS=[.36,.38,.43],{x0,x1,z0,y,R}=PIJP,M=LICHT?20:36,onder=21,at=i=>{const a=i/M*PI/2;return[z0+R*Math.sin(a),y+R*(1-Math.cos(a))]};
  for(let i=0;i<M;i++){const[a,b]=at(i),[c,d]=at(i+1),B=[x0,x0+.5,x0+3.2,x1-3.2,x1-.5,x1];// rijvlak: gele randen, om en om een paarse baan in het midden
    for(let j=0;j<5;j++)vlak([B[j],b,a],[B[j],d,c],[B[j+1],d,c],[B[j+1],b,a],j===0||j===4?GEEL:j===2?i*36/M%6<3?PAARS:WIT:GRIJS);
    for(const x of[x0,x1])vlak([x,onder,a],[x,onder,c],[x,d,c],[x,b,a],i*36/M%6<3?PAARS:DONKER)}
  vlak([x0,onder,z0+R],[x1,onder,z0+R],[x1,y+R,z0+R],[x0,y+R,z0+R],DONKER);
  const[a,b,c,d,h]=PIJP.poort,e=1.3,n=16;// raam rond de opening, geblokt
  for(let i=0;i<n;i++){const u=a+(c-a)*i/n,v=a+(c-a)*(i+1)/n;for(const[s,t]of[[b-e,b],[d,d+e]])doos(u,h-.7,s,v,h+.7,t,i%2?WIT:DONKER)}
  for(let i=0;i<6;i++){const u=b-e+(d-b+2*e)*i/6,v=b-e+(d-b+2*e)*(i+1)/6;for(const[s,t]of[[a-e,a],[c,c+e]])doos(s,h-.7,u,t,h+.7,v,i%2?DONKER:WIT)}
  for(const[s,t]of[[a-e,b-e],[c+e,b-e],[a-e,d+e],[c+e,d+e]])doos(s-.5,h-2.6,t-.5,s+.5,h+2.6,t+.5,GEEL);
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(kl,3));g.setIndex(ix);g.computeVertexNormals();
  mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.05,side:T.DoubleSide,emissive:0x15151c}),{cast:true,naam:'pijp-en-poort'})}
export async function bouwPsas({renderer,scene,track,onProgress=()=>{}}){
  const{P,N,start,fin}=track,root=new T.Group;root.name='psas';scene.add(root);const t0=performance.now(),pauze=()=>new Promise(r=>setTimeout(r)),tijd={};let tl=t0;const lap=n=>{const t=performance.now();tijd[n]=Math.round(t-tl);tl=t};
  const mesh=(g,m,{cast=false,recv=true,naam=''}={})=>{const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;o.name=naam;root.add(o);return o};
  // ---- grond: rasterlijnen precies op de randen van water en plateaus, zodat elke knik klopt ----
  onProgress(.08,'Het gras wordt gemaaid');await pauze();
  const grond=new T.MeshStandardMaterial({map:grasTex(LICHT?256:512),vertexColors:true,roughness:.95,envMapIntensity:.6});
  {const in_=(q,x,z)=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3],as=(lo,hi,vast)=>{const o=new Set(vast.map(v=>+v.toFixed(3)));for(let v=lo;v<=hi;v+=LICHT?8:5)o.add(v);let A=[...o].sort((a,b)=>a-b).filter((v,i,q)=>!i||v-q[i-1]>.01);let s=8;for(let v=hi+s;v<hi+1500;v+=s*=1.3)A.push(v);s=8;for(let v=lo-s;v>lo-1500;v-=s*=1.3)A.push(v);return A.sort((a,b)=>a-b)};
    const rand=(a,b,...m)=>[a,a+.6,b-.6,b,...m],X=as(590,1038,[...rand(PLAS1[0],PLAS1[2]),...rand(PLAS2[0],PLAS2[2]),846,853,993,713,713.6,824,823.4,626,626.6,805,805.4,705.4]),Z=as(240,966,[...rand(PLAS1[1],PLAS1[3]),...rand(PLAS2[1],PLAS2[3]),395,509,477,477.6,921,920.4,366,366.6,622,621.4,394.5,446,412,416,428,404,436]);
    const bodem=(x,z)=>{const h=track.terrein(x,z);if(in_(PLAS1,x,z)&&h<PLAS1[4]+.02)return 16.5;return in_(PLAS2,x,z)&&h<PLAS2[4]+.02?22.2:h};// onder water ligt de bodem dieper dan waar je op rijdt
    const p=[],uv=[],kl=[],ix=[],na=X.length;for(const z of Z)for(const x of X){let y=-1e9;for(const a of[-.004,.004])for(const b of[-.004,.004])y=Math.max(y,bodem(x+a,z+b));p.push(x,y-.07,z);uv.push(x/32,z/32);
      const diep=in_(PLAS1,x,z)||in_(PLAS2,x,z),oever=in_(PLAS2,x,z)&&y>22.9||in_(PLAS1,x,z)&&y>20,h=diep&&!oever?[.62,.74,.8]:[1,1,1],v=.94+.08*Math.sin(x*.021+1)*Math.sin(z*.017);kl.push(h[0]*v,h[1]*v,h[2]*v)}
    for(let j=0;j<Z.length-1;j++)for(let i=0;i<na-1;i++){const s=j*na+i;ix.push(s,s+na,s+1,s+1,s+na,s+na+1)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(kl,3));g.setIndex(ix);g.computeVertexNormals();mesh(g,grond,{naam:'terrein'})}lap('grond');
  // ---- water ----
  const golf=golfTex(),wm=new T.MeshStandardMaterial({color:0x1f86a8,roughness:.09,metalness:0,normalMap:golf,normalScale:new T.Vector2(.55,.55),transparent:true,opacity:.84,envMapIntensity:1.5,depthWrite:false});
  for(const[q,d]of[[PLAS1,0],[PLAS2,.02]]){const w=q[2]-q[0],h=q[3]-q[1],g=new T.PlaneGeometry(w,h).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/18,u.getY(i)*h/18);const o=mesh(g,wm,{naam:'water'});o.position.set((q[0]+q[2])/2,q[4]+d,(q[1]+q[3])/2);o.renderOrder=1}
  // ---- heldere middaglucht over de gewone hemel heen; bij regen gaat hij uit ----
  const dag={value:0},koepel=mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:dag},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}',
    fragmentShader:`varying vec3 d;uniform float t;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float w(vec2 p){float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*n(p);p=p*2.07+vec2(7.3,3.1);k*=.5;}return a;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,normalize(vec3(.55,.62,.42))),0.);vec3 c=mix(vec3(.50,.68,.88),vec3(.085,.27,.70),pow(y,.52));
     if(y>.03){vec2 q=v.xz/(v.y+.12)*1.5+t*.004;float a=smoothstep(.50,.72,w(q)),b=smoothstep(.45,.8,w(q+vec2(.12,.09)));c=mix(c,mix(vec3(1.22,1.23,1.26),vec3(.80,.86,.95),b*.7),a*.8*smoothstep(.03,.22,y));}
     c+=vec3(1.,.95,.84)*(pow(s,24.)*.12+pow(s,400.)*.9+18.*smoothstep(.99985,.99995,s));gl_FragColor=vec4(c,1.);}`}),{recv:false,naam:'daglucht'});koepel.frustumCulled=false;koepel.renderOrder=901;
  // ---- de twee grote onderdelen ----
  onProgress(.3,'De baan wordt in elkaar gezet');await pauze();const blokken=await bouwBlokken({T,renderer,root,track});lap('blokken');
  onProgress(.7,'De tribunes gaan open');await pauze();const stadion=await bouwStadion({T,renderer,root,track});lap('stadion');
  const DEEL=[blokken,stadion].filter(Boolean),hitW=(x,z,r)=>{const m=r>.9?track.muur(x,z,r):null;if(m)return m;for(const d of DEEL){const o=d.hit?.(x,z,r);if(o)return o}
    // voor wie iets neerzet: niet op de weg, niet in het water
    if(r<.9){const q=track.nearest(x,z);if(q&&Math.abs(q.lat)<q.p.E+1||track.dek(x,z)!==null)return{x,z,r:1}}return null};
  pijpEnPoort(mesh);
  // toeschouwers op het gras langs de finishlaan
  const publiek=[],rp=rng(77);for(let k=0;k<26;k++){const m=k&1?1:-1;publiek.push([662+m*(9+rp()*7),445+rp()*165])}
  let q0=2;function quality(q){q0=q;for(const d of DEEL)d.quality?.(q)}
  function update(t,cam){golf.offset.set(t*.012%1,t*.019%1);dag.value=t%3600;for(const d of DEEL)d.update?.(t,cam)}
  tijd.totaal=Math.round(performance.now()-t0);onProgress(1,'Het stadion is klaar');
  return{update,quality,hit:hitW,nat(v){koepel.visible=!v;grond.roughness=v?.6:.95;for(const d of DEEL)d.nat?.(v)},overzicht(v){for(const d of DEEL)d.overzicht?.(v)},startIndex:start,finishIndex:fin,publiek,stats:{tijd,...(blokken?.stats||{}),...(stadion?.stats||{})}}}
