// Ghosts: ritten klein inpakken om online te bewaren, weer uitpakken, en als doorschijnende auto's met naam laten meerijden.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),MAAL=k=>k<3?100:k===4?100:k>10&&k<14?1:1000,WR=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pers=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
// rec: 30 momentopnames per seconde. Bewaard: 10 per seconde, per kolom de verschillen, samengeperst
export async function pakIn(rec){const L=rec.filter((_,i)=>i%3===0),K=rec[0].length,N=L.length,d=new Int16Array(N*K);for(let k=0;k<K;k++){let o=Math.round((L[0][k]||0)*MAAL(k));for(let i=1;i<N;i++){const v=Math.round((L[i][k]||0)*MAAL(k)),e=cl(v-o,-32767,32767);d[k*N+i]=e;o+=e}}
  const b=await pers(d.buffer,new CompressionStream('deflate-raw'));let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return{k:K,n:N,b:Array.from({length:K},(_,k)=>Math.round((L[0][k]||0)*MAAL(k))),d:btoa(s)}}
export async function pakUit(q){if(!q||!(q.k>=17&&q.k<=40&&q.n>5&&q.n<12000)||typeof q.d!=='string'||!Array.isArray(q.b))return null;const s=atob(q.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const r=await pers(u,new DecompressionStream('deflate-raw'));if(r.byteLength!==q.k*q.n*2)return null;const d=new Int16Array(r.buffer),L=Array.from({length:q.n},()=>new Array(q.k));
  for(let k=0;k<q.k;k++){let o=+q.b[k]||0;for(let i=0;i<q.n;i++){if(i)o+=d[k*q.n+i];L[i][k]=o/MAAL(k)}}
  const uit=[];for(let i=0;i<q.n-1;i++)for(let f=0;f<3;f++){const a=L[i],b=L[i+1],t=f/3;uit.push(a.map((v,k)=>k===3?v+WR(b[3]-v)*t:k>10&&k<14?v:v+(b[k]-v)*t))}uit.push(L.at(-1));return uit}
const KL=['#ffc53a','#7fd6ff','#ff8a5c','#a9e08a','#d9a0ff'];
export function maakGhosts(T,scene){
  const group=new T.Group;group.name='ghosts';scene.add(group);let L=[];const U=new T.Vector3,F=new T.Vector3,X=new T.Vector3,M=new T.Matrix4,E=new T.Euler;
  const vorm=soort=>{const g=[],prof=(P,w,x=0)=>{const e=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:w,bevelEnabled:false});e.rotateY(-Math.PI/2).translate(x+w/2,0,0);g.push(e)},wiel=(x,z,r,b)=>g.push(new T.CylinderGeometry(r,r,b,18).rotateZ(Math.PI/2).translate(x,r,z));
    if(soort==='truck'){prof([[2.6,1.56],[2.5,2.2],[.95,2.3],[.35,2.86],[-.75,2.86],[-.85,2.3],[-2.6,2.25],[-2.6,1.56]],1.9);for(const x of[-1.17,1.17])for(const z of[1.55,-1.5])wiel(x,z,.84,.6)}
    else if(soort==='brommer'){prof([[.35,.55],[.3,.8],[-.55,.8],[-.6,.55],[-.1,.3]],.22);g.push(new T.CapsuleGeometry(.2,.45,4,12).translate(0,1.15,-.12),new T.SphereGeometry(.16,14,10).translate(0,1.62,-.02));wiel(0,.62,.29,.08);wiel(0,-.58,.29,.08)}
    else if(soort==='super'){prof([[2.2,.18],[2.15,.42],[1.3,.7],[.7,.8],[.25,1.1],[.2,.85],[-.65,.85],[-.7,1.08],[-1.9,.9],[-2.15,.85],[-2.15,.2]],1.7);prof([[-1.85,1.15],[-2.2,1.25],[-2.2,1.2]],1.85);for(const x of[-.82,.82])for(const z of[1.25,-1.25])wiel(x,z,.345,.28)}
    else{prof([[2.05,.2],[2.03,.7],[1,.92],[.35,1.38],[-1.2,1.42],[-1.85,.95],[-2,.9],[-2,.22]],1.55);for(const x of[-.76,.76])for(const z of[1.25,-1.25])wiel(x,z,.315,.22)}
    return g};
  const naam=(t,k)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');q.font='800 54px Arial';q.textAlign='center';q.textBaseline='middle';q.lineWidth=10;q.lineJoin='round';q.strokeStyle='#0b120be6';q.strokeText(t,256,50,496);q.fillStyle=k;q.fillText(t,256,50,496);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false}));s.renderOrder=20;return s};
  const weg=()=>{for(const o of L){group.remove(o.g,o.s);o.g.traverse(m=>m.geometry?.dispose());o.mat.dispose();o.s.material.map.dispose();o.s.material.dispose()}L=[]};
  const mix=(a,b,t,k)=>a[k]+(b[k]-a[k])*t;
  // lijst: [{naam,plek,rec,soort}]
  function zet(lijst){weg();for(const r of lijst){const k=KL[(r.plek-1)%KL.length],g=new T.Group,mat=new T.MeshStandardMaterial({color:k,emissive:k,emissiveIntensity:.35,roughness:.5,transparent:true,opacity:.42});for(const e of vorm(r.soort)){const m=new T.Mesh(e,mat);m.renderOrder=12;g.add(m)}const s=naam(r.plek+'. '+r.naam,k);group.add(g,s);g.visible=s.visible=false;L.push({...r,g,s,mat})}}
  function update(t,cam,aan){for(const o of L){const f=t*30,n=o.rec.length-1,z=aan&&f>=0&&f<n+60;o.g.visible=o.s.visible=z;if(!z)continue;const h=cl(f,0,n-.001),i=Math.floor(h),q=h-i,a=o.rec[i],b=o.rec[i+1]||a,x=mix(a,b,q,0),y=mix(a,b,q,1),zz=mix(a,b,q,2),w=a[3]+WR(b[3]-a[3])*q;o.g.position.set(x,y,zz);
    if(o.soort==='brommer'||o.soort==='truck')o.g.quaternion.setFromEuler(E.set(-mix(a,b,q,7),w,mix(a,b,q,6),'YXZ'));else{U.set(-mix(a,b,q,8),1,-mix(a,b,q,9)).normalize();F.set(Math.sin(w),0,Math.cos(w));F.addScaledVector(U,-F.dot(U)).normalize();X.crossVectors(U,F);o.g.quaternion.setFromRotationMatrix(M.makeBasis(X,U,F))}
    const d=Math.hypot(cam.position.x-x,cam.position.y-y,cam.position.z-zz);o.mat.opacity=.46*cl((d-3)/6,.12,1);const m=cl(d*.055,.7,14);o.s.scale.set(m*2.4,m*.45,1);o.s.position.set(x,y+(o.soort==='truck'?3.4:1.9)+m*.2,zz);o.s.material.opacity=cl((d-3)/4,.15,1)*cl((900-d)/300,.25,1)}}
  return{group,zet,update,weg,get n(){return L.length}}}
