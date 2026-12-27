// Verkeersborden en bochtbordjes die je omver kunt rijden. Bij het bouwen onthoudt boek() welke hoekpunten van de samengevoegde
// bermspullen bij een bord horen; bij een aanrijding verdwijnen die daar en vliegt er een los bord met dezelfde vorm weg.
export const BORDEN=[];
const uniek=L=>[...new Set(L.filter(b=>b?.p))];
// bouwers = B's waar het bord in getekend wordt; roep het resultaat aan met de plekken van de palen [[x,z],...] als het bord af is
export function boek(bouwers,lijst=BORDEN,extra){const L=uniek(bouwers).map(b=>[b,b.p.length/3,b.i.length]);return(palen,meer)=>{const d=L.map(([b,v,i])=>({b,v0:v,v1:b.p.length/3,i0:i,i1:b.i.length})).filter(q=>q.v1>q.v0);if(d.length)lijst.push({palen,d,...extra,...meer})}}
export function maakOmver(T,{track,world}){
  const group=new T.Group,G=9.8,q=new T.Quaternion,a=new T.Vector3,r=new T.Vector3,vp=new T.Vector3,J=new T.Vector3,t=new T.Vector3,L=[],los=new Set;group.name='omver';
  for(const o of BORDEN){for(const[x,z]of o.palen)world.losmaken?.(x,z,.5);L.push({...o,om:false,g:null})}
  const grond=(x,z)=>world.hoogte?Math.max(world.hoogte(x,z),track.nearest(x,z)?track.ground(x,z):-1e9):track.ground(x,z);
  // los exemplaar: hoekpunten rond het eigen midden
  function maak(o){const g=new T.Group,S=[];const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const zie=(x,y,z)=>{const p=[x,y,z];for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}};
    if(o.inst){for(const[m]of o.inst.slice(0,o.stuks||2)){const e=m.geometry.clone().applyMatrix4(o.mat);S.push([e,m.material])}}
    else for(const d of o.d){const m=d.b.mesh;if(!m)continue;const A=m.geometry.attributes,e=new T.BufferGeometry;for(const n of['position','normal','uv','color'])if(A[n]){const s=A[n].itemSize;e.setAttribute(n,new T.BufferAttribute(A[n].array.slice(d.v0*s,d.v1*s),s))}e.setIndex(d.b.i.slice(d.i0,d.i1).map(k=>k-d.v0));S.push([e,m.material])}
    for(const[e]of S){const p=e.attributes.position;for(let i=0;i<p.count;i++)zie(p.getX(i),p.getY(i),p.getZ(i))}
    const c=lo.map((v,k)=>(v+hi[k])/2);c[1]=lo[1]*.42+hi[1]*.58;const P=[];// de plaat maakt hem topzwaar
    for(const[e,mat]of S){e.translate(-c[0],-c[1],-c[2]);e.computeBoundingSphere();const m=new T.Mesh(e,mat);m.castShadow=m.receiveShadow=true;g.add(m);const p=e.attributes.position;for(let i=0;i<p.count;i++)P.push([p.getX(i),p.getY(i),p.getZ(i)])}
    // steunpunten: de uitersten in veertien richtingen
    const pt=[],set=new Set;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(Math.abs(x)+Math.abs(y)+Math.abs(z)!==1&&x*y*z===0)continue;let b=0,m=-1e9;P.forEach((p,i)=>{const d=p[0]*x+p[1]*y+p[2]*z;if(d>m){m=d;b=i}});const k=P[b].map(v=>v.toFixed(2)).join();if(!set.has(k)){set.add(k);pt.push(new T.Vector3(...P[b]))}}
    o.g=g;o.c=c;o.pt=pt;o.h=hi[1]-lo[1];o.I=Math.max(.12,(o.h**2+Math.max(hi[0]-lo[0],hi[2]-lo[2])**2)/12);o.v=new T.Vector3;o.w=new T.Vector3}
  // de vaste versie weg of terug
  const nul=new T.Matrix4().makeScale(0,0,0);
  function draden(o,aan){const m=o.lijnM?.mesh;if(!m||!o.lijn)return;const p=m.geometry.attributes.position;m.userData.oud||=p.array.slice();for(const[a,b]of o.lijn){for(let i=a;i<b;i++)p.array[i*3+1]=aan?m.userData.oud[i*3+1]:-90;p.addUpdateRange(a*3,(b-a)*3)}p.needsUpdate=true}
  let laatst='';function vast(o,aan){draden(o,aan);if(o.inst){for(const[m,i,M]of o.inst){m.setMatrixAt(i,aan?M:nul);m.instanceMatrix.needsUpdate=true}return}
    for(const d of o.d){const p=d.b.mesh?.geometry.attributes.position;if(!p)continue;const n=(d.v1-d.v0)*3;d.oud||=p.array.slice(d.v0*3,d.v1*3);if(aan)p.array.set(d.oud,d.v0*3);else for(let i=d.v0;i<d.v1;i++){p.array[i*3]=d.oud[0];p.array[i*3+1]=-90;p.array[i*3+2]=d.oud[2]}p.addUpdateRange(d.v0*3,n);p.needsUpdate=true}}
  function reset(){for(const o of L)if(o.om){vast(o,true);o.om=false;o.g.visible=false}los.clear()}
  function stoot(o,p,j){o.v.add(j);o.w.addScaledVector(t.crossVectors(p,j),1/o.I)}// massa = 1
  // auto {x,z,yaw,v,lang,breed}; geeft de kracht (0..1) van de hardste nieuwe klap
  function update(dt,A,aan){let raak=0;const s=Math.sin(A.yaw),c=Math.cos(A.yaw),sp=Math.abs(A.v);
    if(aan&&sp>.6)for(const o of L){if(o.om)continue;const e=o.palen[0];if(Math.abs(e[0]-A.x)>7||Math.abs(e[1]-A.z)>7)continue;
      for(const[x,z]of o.palen){const dx=x-A.x,dz=z-A.z,f=dx*s+dz*c,b=-dx*c+dz*s;if(Math.abs(f)>(A.lang||2.1)+.08||Math.abs(b)>(A.breed||.88)+.08)continue;
        if(!o.g){maak(o);group.add(o.g)}vast(o,false);o.om=true;o.g.visible=true;o.g.position.set(...o.c);o.g.quaternion.identity();o.tel=0;o.v.set(0,0,0);o.w.set(0,0,0);
        // de bumper raakt de paal laag: de voet schiet naar voren, het bord klapt over de motorkap
        const k=Math.min(sp,30)*Math.sign(A.v);r.set(0,Math.max(-o.c[1]+grond(x,z)+(A.hoog||.5),-o.h*.45),0);J.set(s*k*.55-c*b*sp*.12,1.2+sp*.13,c*k*.55+s*b*sp*.12);stoot(o,r,J);o.w.clampLength(0,11);o.w.y+=(Math.random()-.5)*sp*.25;los.add(o);if(los.size>12){const e=los.values().next().value;los.delete(e);const m=grond(e.g.position.x,e.g.position.z)+.1;if(e.g.position.y>m+.3)e.g.visible=false}laatst=o.soort||'bord';raak=Math.max(raak,Math.min(1,.15+sp/30));break}}
    for(const o of los){const p=o.g.position,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,g0=grond(p.x,p.z),hx=(grond(p.x+.6,p.z)-g0)/.6,hz=(grond(p.x,p.z+.6)-g0)/.6,x0=p.x,z0=p.z;o.tel+=dt;let rust=false;
      for(let k=0;k<n;k++){o.v.y-=G*h;p.addScaledVector(o.v,h);const w=o.w.length();if(w>.001)o.g.quaternion.premultiply(q.setFromAxisAngle(a.copy(o.w).divideScalar(w),w*h)).normalize();
        let diep=0,m=0;for(const l of o.pt){r.copy(l).applyQuaternion(o.g.quaternion);const d=g0+hx*(p.x+r.x-x0)+hz*(p.z+r.z-z0)+.015-p.y-r.y;if(d<=0)continue;m++;diep=Math.max(diep,d);vp.crossVectors(o.w,r).add(o.v);
          if(vp.y<0){const e=vp.y<-1.5?.28:0,jy=-(1+e)*vp.y/(1+(r.x*r.x+r.z*r.z)/o.I);const vh=Math.hypot(vp.x,vp.z)||1,f=Math.min(.55*jy,vh*.5/(1+r.lengthSq()/o.I));stoot(o,r,J.set(-vp.x/vh*f,jy,-vp.z/vh*f))}}
        if(m){p.y+=diep*.5;const x=Math.exp(-h*(m>2?5:1.6));o.w.multiplyScalar(x);if(m>2)o.v.multiplyScalar(Math.exp(-h*2));rust=m>2}}
      if(o.tel>1.2&&rust&&o.v.length()<.25&&o.w.length()<.35||o.tel>9)los.delete(o)}
    return raak}
  // bochtbordjes van de route: instanties [mesh, nummer, matrix]
  function erbij(D){for(const o of D)L.push({stuks:o.stuks,palen:o.palen,inst:o.inst,mat:o.mat,om:false,g:null})}
  return{group,update,reset,erbij,L,los,get laatst(){return laatst}}}
