// Veel dezelfde modellen in het landschap (geparkeerde auto's, koeien): dichtbij het volle model, verderop een lichte versie. Wordt ververst als de camera een stuk verder is.
export function zwerm(T,L,soorten,{nabij=75,ver=420}={}){const out=[],m4=new T.Matrix4,q=new T.Quaternion,up=new T.Vector3(0,1,0),p=new T.Vector3,s=new T.Vector3;
  const per=soorten.map((S,k)=>{const l=L.filter(o=>o.soort===k);if(!l.length)return null;l.forEach(o=>{q.setFromAxisAngle(up,o.h);o.m=m4.clone().compose(p.set(o.x,o.y,o.z),q,s.setScalar(o.schaal||1))});
    return[S.fijn,S.grof].map((g,n)=>{const geo=g.clone(),a=new T.InstancedBufferAttribute(new Float32Array(l.length*3),3);a.setUsage(T.DynamicDrawUsage);geo.setAttribute('aEigen',a);const I=new T.InstancedMesh(geo,S.mat,l.length);I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.count=0;out.push(I);return{I,a,l,n}})}).filter(Boolean);
  // kijkt niet naar de kijkrichting, alleen naar de afstand
  const ververs=(cam,f=1)=>{const A=(nabij*Math.min(1,f))**2,B=(ver*f)**2;for(const paar of per)for(const{I,a,l,n}of paar){let k=0;for(const o of l){const d=(o.x-cam.x)**2+(o.z-cam.z)**2;if(d>B||(d<A)!==(n===0))continue;I.setMatrixAt(k,o.m);a.setXYZ(k++,...o.eigen)}I.count=k;I.visible=k>0;I.instanceMatrix.needsUpdate=true;a.needsUpdate=true}};
  return{meshes:out,ververs,soorten}}
