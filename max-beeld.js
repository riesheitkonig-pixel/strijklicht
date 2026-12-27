// Max in het groot: zijn eigen model (assets/max.json, uit gereedschap/max-maken.mjs), staand langs de baan en één kolos waar je onderdoor rijdt. Zijn kop draait mee met wie langskomt. Neus +z, omhoog +y.
import*as T from'three';
const GROND=4.186,MIDZ=2,NEK=[0,-.75,-.75+MIDZ],SPREID=.75,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const laadMax=()=>fetch(new URL('./assets/max.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Ontbreekt: max.json');return r.json()});
// waar de poten staan: [opzij, naar voren], in modelmaat
export const poten=wijd=>[-.48,-3.52].flatMap(z=>[1,-1].map(e=>[e*(.68+(wijd?SPREID:0)),z+MIDZ]));
export function maakMaxen(D){
  const by=(s,C)=>{const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(i);return new C(o.buffer)},p=by(D.p,Uint16Array),q=by(D.q,Int8Array),c=by(D.c,Uint8Array),ix=by(D.i,Uint16Array),n=D.n;
  const maak=wijd=>{const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),SI=new Uint16Array(n*4),SW=new Float32Array(n*4);
    for(let i=0;i<n;i++){let[x,y,z]=[0,1,2].map(k=>D.mn[k]+p[i*3+k]/65535*D.sp);const w=st(-1.55,-.5,y)*st(-2.6,-1.2,z);if(wijd)x+=Math.max(-1,Math.min(1,x/.3))*SPREID*st(-2.1,-3.5,y);P.set([x,y+GROND,z+MIDZ],i*3);for(let k=0;k<3;k++){N[i*3+k]=q[i*3+k]/127;K[i*3+k]=(c[i*3+k]/255)**2}SI[i*4+1]=1;SW[i*4]=1-w;SW[i*4+1]=w}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('skinIndex',new T.BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.BufferAttribute(SW,4));g.setIndex(new T.BufferAttribute(ix,1));g.addGroup(0,D.mat,0);g.addGroup(D.mat,ix.length-D.mat,1);if(wijd){g.computeVertexNormals()}g.boundingSphere=new T.Sphere(new T.Vector3(0,2.9,0),5.2);return g};
  const G=[maak(false),maak(true)],M=[new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}),new T.MeshStandardMaterial({vertexColors:true,roughness:.25})];
  // [x, y, z, richting, schaal, kolos]
  return(x,y,z,h,s,kolos=false)=>{const m=new T.SkinnedMesh(G[+kolos],M),lijf=new T.Bone,k=new T.Bone;k.position.set(NEK[0],NEK[1]+GROND,NEK[2]);k.rotation.order='YXZ';lijf.add(k);m.add(lijf);m.position.set(x,y,z);m.rotation.y=h;m.scale.setScalar(s);m.updateMatrixWorld(true);m.bind(new T.Skeleton([lijf,k]));m.boundingSphere=G[0].boundingSphere.clone();m.castShadow=m.receiveShadow=true;m.name='maxbeeld';let a=0,b=0,vt=null;
    // kijkt de rijder na, met een knikje
    const kijk=(t,cam)=>{const dx=cam.x-x,dz=cam.z-z,d=Math.hypot(dx,dz);if(d>420)return;const dt=vt===null?1:Math.min(.1,Math.max(0,t-vt));vt=t;let w=Math.atan2(dx,dz)-h;w=Math.atan2(Math.sin(w),Math.cos(w));const doel=Math.abs(w)>2.3?0:Math.max(-1,Math.min(1,w)),op=Math.max(-.2,Math.min(.4,Math.atan2(y+4.6*s-cam.y,Math.max(d,6))*.7))+Math.sin(t*2.6)*.03;a+=(doel-a)*Math.min(1,dt*3);b+=(op-b)*Math.min(1,dt*3);k.rotation.set(b,a,Math.sin(t*1.3)*.06);k.updateMatrix();k.updateWorldMatrix(false,false)};return{g:m,kijk,s,plek:[x,y,z,h]}}}
// Af en toe laat een Max iets vallen. Rijd je eroverheen, dan is het plat.
export function maakDrollen(T,maxen,H){
  const pr=[[0,0],[.5,0],[.6,.1],[.56,.24],[.42,.32],[.47,.42],[.42,.54],[.29,.6],[.32,.69],[.26,.79],[.13,.84],[.12,.93],[.03,1.06],[0,1.08]],g=new T.LatheGeometry(pr.map(q=>new T.Vector2(...q)),14),MX=36,I=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:'#4a2c17',roughness:.55,side:T.DoubleSide}),MX),L=[],m=new T.Matrix4,q=new T.Quaternion,Y=new T.Vector3(0,1,0),p=new T.Vector3,sv=new T.Vector3;I.count=0;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.instanceMatrix.setUsage(T.DynamicDrawUsage);I.name='drollen';
  let vt=null;for(const o of maxen)o.drol=2+Math.random()*9;
  const update=(t,cam)=>{const dt=vt===null?0:Math.min(.1,Math.max(0,t-vt));vt=t;if(!dt)return;let nieuw=false;
    for(const o of maxen){const[x,y,z,h]=o.plek;if(Math.hypot(cam.x-x,cam.z-z)>280||(o.drol-=dt)>0)continue;o.drol=7+Math.random()*9;const s=o.s,b=(Math.random()-.5)*.8*s,a=-(2.55+Math.random()*.5)*s,X=x+Math.sin(h)*a+Math.cos(h)*b,Z=z+Math.cos(h)*a-Math.sin(h)*b;if(L.length>=MX)L.shift();L.push({x:X,z:Z,y:y+2.3*s,g:H(X,Z)-.04,v:0,s:s*.24,d:Math.random()*6.3,p:1,t:1})}
    for(const o of L){if(o.y>o.g){o.v+=9.81*dt;o.y-=o.v*dt;if(o.y<=o.g){o.y=o.g;o.p=.62}nieuw=true}else{if(o.t===1&&Math.hypot(cam.x-o.x,cam.z-o.z)<o.s*.7+2.6&&cam.y-o.y<8)o.t=.14;if(Math.abs(o.p-o.t)>.004){o.p+=(o.t-o.p)*Math.min(1,dt*9);nieuw=true}}}
    if(!nieuw)return;I.count=L.length;L.forEach((o,i)=>I.setMatrixAt(i,m.compose(p.set(o.x,o.y,o.z),q.setFromAxisAngle(Y,o.d),sv.set(o.s*(1.5-.5*o.p),o.s*o.p,o.s*(1.5-.5*o.p)))));I.instanceMatrix.needsUpdate=true};
  return{mesh:I,update}}
