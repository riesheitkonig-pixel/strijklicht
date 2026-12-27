// Bier dat van een open voertuig af vliegt (kameel, bbq-auto): flessen in de echte wereld, met schuim, stuiteren en gerinkel.
import{flesGeo,flesMat}from'./flessen.js';
export function maakBierregen(T,{puff,snd,grond}){
  const N=36,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),m=new T.InstancedMesh(flesGeo(T),flesMat(T),N),L=Array.from({length:N},()=>({p:V(),v:V(),q:new T.Quaternion,w:V(),n:-1,s:0,lig:false})),M=new T.Matrix4,S=V(),d=V(),dq=new T.Quaternion,ZIJ=V(0,0,1),nul=new T.Matrix4().makeScale(0,0,0);m.name='bierregen';m.frustumCulled=false;m.castShadow=true;m.visible=false;for(let i=0;i<N;i++)m.setMatrixAt(i,nul);let tik=0,rust=0;
  function gooi(p,v){const o=L.find(o=>o.n<0)||L.reduce((a,b)=>a.n>b.n?a:b);o.p.copy(p);o.v.copy(v);o.q.setFromAxisAngle(d.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),Math.random()*6);o.w.set((Math.random()-.5)*26,(Math.random()-.5)*14,(Math.random()-.5)*26);o.n=0;o.s=0;o.lig=false;m.visible=true}
  const a=V(),b=V();
  // klap: rondom, vanaf allebei de zijkanten en over de rug. mw = stand van het voertuig, vx/vz = zijn snelheid
  function klap(mw,k,vx,vz){if(rust>0||!(k>.08))return 0;rust=.6;const n=Math.min(22,8+Math.round(k*18)),h0=Math.random()*6.28;for(let i=0;i<n;i++){const h=h0+(i+Math.random()*.7)/n*Math.PI*2,x=Math.sin(h),z=Math.cos(h),kr=2.4+k*4+Math.random()*2.6;a.set(x*.85,1.25+Math.random()*.7,z*.75).applyMatrix4(mw);b.set(x*kr,0,z*kr).transformDirection(mw).multiplyScalar(kr);b.y+=3+k*2.6+Math.random()*2.4;b.x+=vx*.55;b.z+=vz*.55;gooi(a,b);for(let j=0;j<2;j++)puff(a.x,a.y,a.z,b.x*.6+(Math.random()-.5)*2,b.y*.55+Math.random()*1.5,b.z*.6+(Math.random()-.5)*2,.7,.16+Math.random()*.16,j?[.96,.92,.78,.5]:[.85,.55,.14,.5])}
    for(const[f,t]of[[3400,0],[5200,60],[2700,130],[4300,210]])setTimeout(()=>snd.burst(f,.14,.2,'bandpass'),t);return n}
  function update(dt){rust-=dt;tik-=dt;if(!m.visible||!(dt>0))return;dt=Math.min(dt,.05);let n=0;for(let i=0;i<N;i++){const o=L[i];if(o.n<0){m.setMatrixAt(i,nul);continue}o.n+=dt;if(o.n>9){o.n=-1;m.setMatrixAt(i,nul);continue}n++;
      if(!o.lig){o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);const w=o.w.length();if(w>.01)o.q.premultiply(dq.setFromAxisAngle(d.copy(o.w).divideScalar(w),w*dt));
        // de eerste seconde spuit er schuim uit de hals
        if(o.n<1&&(o.s-=dt)<0){o.s=.07;puff(o.p.x,o.p.y,o.p.z,o.v.x*.4,o.v.y*.3,o.v.z*.4,.5,.1+Math.random()*.1,[.97,.93,.8,.45])}
        const g=grond(o.p.x,o.p.z)+.04;if(Number.isFinite(g)&&o.p.y<g&&o.p.y>g-3){o.p.y=g;const vy=-o.v.y;if(vy>1.4){o.v.y=vy*.38;o.v.x*=.62;o.v.z*=.62;o.w.multiplyScalar(.6);if(tik<=0){tik=.045;snd.burst(4200+Math.random()*2600,.05,Math.min(.16,vy*.025),'bandpass')}}else{o.v.y=0;const r=Math.max(0,1-dt*3.2);o.v.x*=r;o.v.z*=r;o.w.multiplyScalar(Math.max(0,1-dt*7));/* plat gaan liggen */d.copy(ZIJ).applyQuaternion(o.q);const y=d.y;d.y=0;if(d.lengthSq()>.001&&Math.abs(y)>.02){const e=d.clone().normalize();d.y=y;d.normalize();dq.setFromUnitVectors(d,e);o.q.premultiply(new T.Quaternion().slerp(dq,Math.min(1,dt*12)))}if(o.v.lengthSq()<.02&&Math.abs(y)<.03)o.lig=true}}else if(o.p.y<-200)o.n=99}
      const s=Math.min(1,(9-o.n)*1.5);m.setMatrixAt(i,M.compose(o.p,o.q,S.set(s,s,s)))}
    m.instanceMatrix.needsUpdate=true;if(!n)m.visible=false}
  return{mesh:m,klap,gooi,update,weg(){for(const o of L)o.n=-1;m.visible=false},get n(){return L.filter(o=>o.n>=0).length}}}
