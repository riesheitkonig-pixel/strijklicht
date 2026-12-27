// Bruine halveliterflessen: in de koelkast, in Arnes hand en los door de cabine. Coördinaten vanaf zijn stoel: +x = naar de bestuurder, +z = vooruit.
export function flesGeo(T){
  const P=[[0,-.092],[.030,-.092],[.034,-.087],[.034,.030],[.031,.050],[.022,.072],[.0155,.090],[.0135,.118],[.0135,.126],[.016,.128],[.016,.140],[0,.141]],F=[],K=new T.Color;
  // kleur per ring: bruin glas, blanco etiket, kroonkurk
  const ring=[];for(let i=0;i<P.length;i++){if(i===3){ring.push([.0345,-.060,0],[.0349,-.060,1],[.0349,.012,1],[.0345,.012,0])}ring.push([...P[i],i>8?2:0])}
  const g=new T.LatheGeometry(ring.map(([r,y])=>new T.Vector2(r,y)),14),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){K.set(['#4a1f06','#e4d6ae','#b9962f'][ring[i%ring.length][2]]);c.set([K.r,K.g,K.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g.rotateX(Math.PI/2)}
export const flesMat=T=>new T.MeshStandardMaterial({vertexColors:true,roughness:.14,emissive:'#3a1503',emissiveIntensity:.12});
export function maakLos(T,geo,mat,tik){
  const N=10,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),m=new T.InstancedMesh(geo,mat,N),L=Array.from({length:N},()=>({p:V(),v:V(),a:V(0,0,1),w:V(),n:-1,rust:0})),q=new T.Quaternion,M=new T.Matrix4,S=V(1,1,1),O=V(0,0,1),d=V(),nr=V();m.name='arne:los';m.frustumCulled=false;m.castShadow=true;m.visible=false;
  let doos,B=[],tikT=0;
  // cabine: wanden, schuine voorruit, dashboard, stoelen, inzittenden en koelkast
  function ruimte(truck,k){const bx=truck?.94:.72,z=truck?.06:0;doos=truck?{x0:-.28,x1:1.22,y0:.27,y1:1.32,z0:-.80,gy:.88,gz:.86,dz:-1.05}:{x0:-.27,x1:.99,y0:.27,y1:1.24,z0:-1.45,gy:.90,gz:.78,dz:-1.5};
    B=[[truck?[-.3,.66,.45]:[-.3,.62,.42],truck?[1.24,.92,.92]:[1.0,.90,.85]]];for(const x of[0,bx])B.push([[x-.23,.27,-.42],[x+.23,.47,.17]],[[x-.21,.4,-.62],[x+.21,1.16,-.46]],[[x-.20,.45,-.48],[x+.20,.97,-.22]],[[x-.095,.97,-.50],[x+.095,1.24,-.25]]);B.push([[k.x-.2,.26,k.z-.17],[k.x+.2,k.y+.21,k.z+.17]]);if(!truck)B.pop(),B.push([[k.x-.2,.5,k.z-.17],[k.x+.2,k.y+.21,k.z+.17]])}
  function gooi(p,v,a){let o=L.find(o=>o.n<0)||L.reduce((x,y)=>x.n>y.n?x:y);o.p.copy(p);o.v.copy(v);o.a.copy(a||O).normalize();o.w.set((Math.random()-.5)*22,(Math.random()-.5)*12,(Math.random()-.5)*22);o.n=0;m.visible=true}
  function bots(o,r){const vn=o.v.dot(nr);if(vn<0){o.v.addScaledVector(nr,-vn*1.42);o.v.multiplyScalar(.86);o.w.multiplyScalar(.7);if(vn<-.7&&tikT<=0){tik?.(Math.min(1,-vn/5));tikT=.05}}if(nr.y>.7)o.grond=1}
  function stap(o,h,gx,gz){o.grond=0;o.v.x+=gx*h;o.v.z+=gz*h;o.v.y-=9.8*h;o.p.addScaledVector(o.v,h);const r=.04,p=o.p,D=doos;
    for(const[a,b]of B){d.set(Math.min(b[0],Math.max(a[0],p.x)),Math.min(b[1],Math.max(a[1],p.y)),Math.min(b[2],Math.max(a[2],p.z)));nr.copy(p).sub(d);let l=nr.length();if(l>=r)continue;if(l>1e-5){nr.divideScalar(l);p.copy(d).addScaledVector(nr,r)}else{const u=[p.x-a[0],b[0]-p.x,p.y-a[1],b[1]-p.y,p.z-a[2],b[2]-p.z],i=u.indexOf(Math.min(...u)),k=i>>1;nr.set(0,0,0).setComponent(k,i&1?1:-1);p.setComponent(k,i&1?b[k]+r:a[k]-r)}bots(o)}
    if(p.x<D.x0+r){p.x=D.x0+r;nr.set(1,0,0);bots(o)}if(p.x>D.x1-r){p.x=D.x1-r;nr.set(-1,0,0);bots(o)}if(p.y>D.y1-r){p.y=D.y1-r;nr.set(0,-1,0);bots(o)}if(p.z<D.z0+r){p.z=D.z0+r;nr.set(0,0,1);bots(o)}if(p.y<D.y0+r){p.y=D.y0+r;nr.set(0,1,0);bots(o)}
    const zg=p.y>D.gy?D.gz+(p.y-D.gy)*D.dz:D.gz;if(p.z>zg-r){p.z=zg-r;if(p.y>D.gy)nr.set(0,D.dz,-1).normalize();else nr.set(0,0,-1);bots(o)}
    const w=o.w.length();if(w>.01)o.a.applyAxisAngle(d.copy(o.w).divideScalar(w),w*h);if(o.grond){o.a.y*=1-h*14;o.a.normalize();o.w.multiplyScalar(1-h*7);o.v.x*=1-h*1.6;o.v.z*=1-h*1.6}}
  return{mesh:m,ruimte,gooi,get aantal(){return L.filter(o=>o.n>=0).length},plekken:()=>L.filter(o=>o.n>=0).map(o=>o.p.toArray()),schud(v,k){for(const o of L)if(o.n>=0){o.v.addScaledVector(v,.5+Math.random()*.5);o.v.y+=.6+Math.random()*2*k}},leeg(){for(const o of L)o.n=-1;m.visible=false},
    // geeft terug hoeveel flessen weer netjes de koelkast in zijn (na een halve minuut stil liggen)
    update(dt,gx,gz){if(!m.visible)return 0;tikT-=dt;let af=0,n=0;const s=Math.max(1,Math.ceil(dt*180));for(let i=0;i<N;i++){const o=L[i];if(o.n>=0){for(let k=0;k<s;k++)stap(o,dt/s,gx,gz);if((o.n+=dt)>30){o.n=-1;af++}else n++}S.setScalar(o.n>=0?1:0);m.setMatrixAt(i,M.compose(o.p,q.setFromUnitVectors(O,o.a),S))}S.setScalar(1);m.instanceMatrix.needsUpdate=true;m.visible=n>0;return af}}}
