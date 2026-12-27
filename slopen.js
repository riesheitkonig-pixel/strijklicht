// Schuren en schuurtjes waar de monstertruck dwars doorheen kan. Woonhuizen, stallen en grote hallen blijven staan.
// panden.js boekt per schuur welke hoekpunten en botscirkels erbij horen; hier storten ze in tot een berg planken en stenen.
import{LICHT}from'./licht.js';
export const SCHUREN=[];
export const magSlopen=(s,p)=>(s==='klein'||s==='schuur'&&p.opp<260)&&p.d<240;
export function maakSloop(T,{track,world,puff,snd}){
  const N=LICHT?110:240,m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.7}),N),nul=new T.Matrix4().makeScale(0,0,0),M=new T.Matrix4,q=new T.Quaternion,a=new T.Vector3,maat=new T.Vector3,kl=new T.Color,deel=[],bij=new Map;let kop=0,druk=false;
  m.name='puin';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.visible=false;for(let i=0;i<N;i++){m.setMatrixAt(i,nul);m.setColorAt(i,kl.set('#777'))}
  const sl=(x,z)=>x.toFixed(2)+','+z.toFixed(2);for(const s of SCHUREN)for(const o of s.vast)bij.set(sl(o[0],o[1]),s);
  const grond=(x,z)=>track.nearest(x,z)?track.ground(x,z):world.hoogte?.(x,z)??0;
  function teken(s,aan){for(const d of s.d){const p=d.b.mesh?.geometry.attributes.position;if(!p)continue;d.oud||=p.array.slice(d.v0*3,d.v1*3);if(aan)p.array.set(d.oud,d.v0*3);else for(let i=d.v0;i<d.v1;i++){p.array[i*3]=d.oud[0];p.array[i*3+1]=-90;p.array[i*3+2]=d.oud[2]}p.addUpdateRange(d.v0*3,(d.v1-d.v0)*3);p.needsUpdate=true}}
  function sloop(s,c){if(s.om)return;s.om=true;for(const[x,z,r]of s.vast)world.losmaken(x,z,r+.01);teken(s,false);m.visible=druk=true;const[x0,z0,x1,z1]=s.p.b,H=Math.max(2,...s.p.R.flatMap(r=>r.P.map(v=>v[1]))),n=Math.min(LICHT?45:100,30+(x1-x0)*(z1-z0)*.7|0),fx=Math.sin(c.phi)*c.v,fz=Math.cos(c.phi)*c.v,R=Math.random,steen=s.p.opp>48;
    for(let k=0;k<n;k++){const i=kop++%N,x=x0+(x1-x0)*(.1+R()*.8),z=z0+(z1-z0)*(.1+R()*.8),y=grond(x,z)+R()*H,plank=R()<(steen?.5:.8),na=1/(1+Math.hypot(x-c.x,z-c.z)*.22);
      deel[i]={i,x,y,z,vx:fx*na*(.4+R()*.7)+(R()-.5)*4,vy:1+R()*5*na+R()*2,vz:fz*na*(.4+R()*.7)+(R()-.5)*4,q:new T.Quaternion().random(),w:new T.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(12),s:plank?[.12+R()*.16,.03+R()*.03,.9+R()*2.1]:[.2+R()*.45,.1+R()*.2,.25+R()*.5],rust:0};
      kl.set(plank?['#5b4632','#6f5a43','#3c4238','#80705a'][R()*4|0]:['#8a4a35','#9a5b41','#7b3f2f','#8f8a80'][R()*4|0]);m.setColorAt(i,kl)}
    m.instanceColor.needsUpdate=true;for(let k=0;k<(LICHT?12:28);k++)puff(x0+(x1-x0)*R(),s.p.y0+R()*H,z0+(z1-z0)*R(),fx*.2+(R()-.5)*5,.6+R()*2.4,fz*.2+(R()-.5)*5,2.2+R()*1.6,2+R()*2.4,[.62,.56,.47,.2]);
    snd.botsing(1,'muur');snd.botsing(.9,'hout');setTimeout(()=>snd.botsing(.5,'hout'),260);c.v*=.93;c.hit=Math.max(c.hit||0,.55);c.gesloopt=(c.gesloopt||0)+1}
  // vervangt de gewone botskaart als je in de truck zit: een schuur geeft mee zodra je vaart hebt
  function hit(x,z,R,c){for(let k=0;k<3;k++){const o=world.hit(x,z,R);if(!o)return null;const s=bij.get(sl(o.x,o.z));if(!s||s.om||Math.abs(c.v)<4)return o;sloop(s,c)}return world.hit(x,z,R)}
  function reset(){for(const s of SCHUREN)if(s.om){s.om=false;teken(s,true);for(const[x,z,r]of s.vast)world.solid(x,z,r)}for(let i=0;i<N;i++)m.setMatrixAt(i,nul);m.instanceMatrix.needsUpdate=true;deel.length=0;kop=0;druk=m.visible=false}
  // herhaling: daar wordt niet gebotst, dus kijk of de truck in een schuur staat
  function inSchuur(x,z,c){for(const s of SCHUREN){const b=s.p.b;if(!s.om&&x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])sloop(s,c)}}
  function update(dt){if(!druk)return;druk=false;for(const o of deel){if(!o||o.rust>.4)continue;druk=true;o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const w=o.w.length();if(w>.01)o.q.premultiply(q.setFromAxisAngle(a.copy(o.w).divideScalar(w),w*dt));
      if(o.gx===undefined||Math.abs(o.x-o.gx)+Math.abs(o.z-o.gz)>.8){o.gx=o.x;o.gz=o.z;o.gy=grond(o.x,o.z)}const g=o.gy+o.s[1]*.5+.02;if(o.y<g){o.y=g;o.vy=o.vy<-2?-o.vy*.25:0;const f=Math.exp(-dt*7);o.vx*=f;o.vz*=f;o.w.multiplyScalar(Math.exp(-dt*9));a.set(0,1,0).applyQuaternion(o.q);if(a.y<0)a.negate();const v=q.setFromUnitVectors(a,T.Object3D.DEFAULT_UP).multiply(o.q);o.q.slerp(v,1-Math.exp(-dt*9));if(Math.hypot(o.vx,o.vz)<.15)o.rust+=dt}
      M.compose(a.set(o.x,o.y,o.z),o.q,maat.set(o.s[0],o.s[1],o.s[2]));m.setMatrixAt(o.i,M)}m.instanceMatrix.needsUpdate=true}
  return{mesh:m,hit,reset,update,inSchuur,sloop,lijst:SCHUREN}}
