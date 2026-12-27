// Koelkastje achterin voor bijrijder Arne: witte kast, glazen deur, verlicht, met een voorraad weizen. Deur zit aan de linkerkant vast; voorkant = +z.
export function maakKoelkast(T,flesG,flesM){
  const W=.40,H=.42,D=.34,w=.022,G=new T.Group;G.name='koelkast';
  const bundel=(L,mat)=>{const p=[],n=[],k=[],c=new T.Color;for(const[g0,x,y,z,kl]of L){const g=g0.toNonIndexed().translate(x,y,z),P=g.attributes.position.array,N=g.attributes.normal.array;c.set(kl);for(let i=0;i<P.length;i+=3){p.push(P[i],P[i+1],P[i+2]);n.push(N[i],N[i+1],N[i+2]);k.push(c.r,c.g,c.b)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m};
  const doos=(a,b,c,x,y,z,k)=>[new T.BoxGeometry(a,b,c),x,y,z,k],rol=(r1,r2,h,x,y,z,k)=>[new T.CylinderGeometry(r1,r2,h,12),x,y,z,k],WIT='#e6e4dc';
  G.add(bundel([doos(w,H,D,-W/2+w/2,0,0,WIT),doos(w,H,D,W/2-w/2,0,0,WIT),doos(W-2*w,w,D,0,H/2-w/2,0,WIT),doos(W-2*w,.05,D,0,-H/2+.025,0,WIT),doos(W-2*w,H-w,w,0,0,-D/2+w/2,WIT),
    // spanband over de kast, zodat hij in de bocht blijft staan
    doos(W+.006,.006,.035,0,H/2+.003,0,'#c9701c'),doos(.006,H,.035,-W/2-.003,0,0,'#c9701c'),doos(.006,H,.035,W/2+.003,0,0,'#c9701c')],new T.MeshStandardMaterial({vertexColors:true,roughness:.38})));
  const L=[doos(W-2*w-.004,.006,D-.06,0,.0,-.005,'#cfe0e4'),doos(W-2*w-.004,H-.09,.004,0,.01,-D/2+w+.004,'#dff0f4')];
  // zestien flessen, liggend met de hals naar voren; wie er een pakt, haalt de bovenste weg
  const FL=new T.InstancedMesh(flesG,flesM,16),m4=new T.Matrix4;let n=0;for(const r of[0,1])for(const y of[-H/2+.05,.003])for(let i=0;i<4;i++)FL.setMatrixAt(n++,m4.makeTranslation(-.123+i*.082,y+.036+r*.069,-.035));FL.frustumCulled=false;G.add(FL);
  const binnen=bundel(L,new T.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#ffc55a',emissiveIntensity:.09}));binnen.castShadow=false;G.add(binnen);
  const deur=new T.Group;deur.position.set(W/2,0,D/2+.002);G.add(deur);const r=.026,X=-W/2;
  deur.add(bundel([doos(r,H,.024,X-W/2+r/2,0,.012,WIT),doos(r,H,.024,X+W/2-r/2,0,.012,WIT),doos(W-2*r,r,.024,X,H/2-r/2,.012,WIT),doos(W-2*r,.05,.024,X,-H/2+.025,.012,WIT),doos(.012,.15,.02,X-W/2+.02,.03,.036,'#8d9090')],new T.MeshStandardMaterial({vertexColors:true,roughness:.38})));
  const ruit=new T.Mesh(new T.PlaneGeometry(W-2*r,H-r-.05),new T.MeshStandardMaterial({color:'#cfe6ea',roughness:.08,transparent:true,opacity:.14,depthWrite:false}));ruit.position.set(X,.012,.014);ruit.renderOrder=1;deur.add(ruit);
  return{group:G,max:1.75,get voorraad(){return FL.count},set voorraad(n){FL.count=Math.max(0,Math.min(16,n))},open(k){deur.rotation.y=-k*this.max}}}
