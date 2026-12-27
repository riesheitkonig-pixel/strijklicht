// Contactschaduw: zachte donkere vlekken onder de banden en de buik van de monstertruck, zodat hij bij elke zonnestand op de weg staat.
export function maakContact(T){
  const n=64,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i-n/2+.5,j-n/2+.5)/(n/2),k=Math.max(0,1-r);d[(j*n+i)*4+3]=255*k*k*(3-2*k)}
  const t=new T.DataTexture(d,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,map:t,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),5);
  m.frustumCulled=false;m.visible=false;m.renderOrder=1;m.name='contact';
  const M=new T.Matrix4,q=new T.Quaternion,p=new T.Vector3,s=new T.Vector3,a=new T.Vector3,b=new T.Vector3,c=new T.Vector3,X=[1.55,1.55,-1.5,-1.5,0],Y=[1.17,-1.17,1.17,-1.17,0],L=[1.7,1.7,1.7,1.7,4.6],B=[1.15,1.15,1.15,1.15,2.6];
  // x,y,z,yaw van de wagen; aan = truck in beeld en niet in de looping
  function zet(x,y,z,yaw,ground,aan){m.visible=aan;if(!aan)return;const sy=Math.sin(yaw),cy=Math.cos(yaw),g=(f,l)=>ground(x+sy*f-cy*l,z+cy*f+sy*l);
    for(let i=0;i<5;i++){const f=X[i],l=Y[i],h=g(f,l),e=i<4?.5:1.6,w=i<4?.4:1,los=Math.max(0,1-Math.max(0,y-h-.12)/.9);
      a.set(sy*2*e,g(f+e,l)-g(f-e,l),cy*2*e).normalize();b.set(cy*2*w,g(f,l-w)-g(f,l+w),-sy*2*w).normalize();c.crossVectors(a,b).normalize();b.crossVectors(c,a);
      M.makeBasis(b,c,a);q.setFromRotationMatrix(M);p.set(x+sy*f-cy*l,h+.06,z+cy*f+sy*l);s.set(B[i]*los,1,L[i]*los);m.setMatrixAt(i,M.compose(p,q,s))}
    m.instanceMatrix.needsUpdate=true}
  return{mesh:m,zet}}
