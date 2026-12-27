// De studio naast de start van Het Zonnedek: decor met een juichende presentator, uit assets/studio.json (gereedschap/studio-maken.mjs). Neus +z, omhoog +y.
import*as T from'three';
export const laadStudio=()=>fetch(new URL('./assets/studio.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Ontbreekt: studio.json');return r.json()});
export function zetStudio(D,root,{x,y,z,h,s}){
  const by=(t,C)=>{const b=atob(t),o=new Uint8Array(b.length);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(i);return new C(o.buffer)},g=new T.Group,man=new T.Group;g.name='studio';g.position.set(x,y,z);g.rotation.y=h;g.scale.setScalar(s);g.add(man);root.add(g);
  for(const k in D){const d=D[k],p=by(d.p,Int16Array),q=by(d.q,Int8Array),c=by(d.c,Uint8Array),e=new T.BufferGeometry,licht=/Licht/.test(k);
    e.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,v=>v/10000),3));e.setAttribute('normal',new T.BufferAttribute(Float32Array.from(q,v=>v/127),3));e.setAttribute('color',new T.BufferAttribute(Float32Array.from(c,v=>(v/255)**2*(licht?1.5:1)),3));e.setIndex(new T.BufferAttribute(by(d.i,Uint16Array),1));
    const m=new T.Mesh(e,licht?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide,transparent:d.a<.98,opacity:d.a}));m.name='studio-'+k;m.castShadow=!licht;m.receiveShadow=!licht;(/^man/.test(k)?man:g).add(m)}
  // hij staat niet stil: kleine sprongetjes, en af en toe een draai heen en weer
  return{update(t,cam){g.visible=Math.hypot(cam.x-x,cam.z-z)<900;if(!g.visible)return;man.position.y=Math.abs(Math.sin(t*4.2))*.16;man.updateMatrix();man.updateWorldMatrix(false,true)}}}
