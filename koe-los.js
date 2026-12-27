// Koeien die je schept: ze rollen over motorkap, voorruit en dak, en blijven in de laadbak (monstertruck) of op het dak (rallyauto) liggen
// tot je ze eraf stuurt. Op de grond krabbelen ze na een paar tellen overeind en kijken ze je beledigd aan.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,HART=.45;
// [m voor het midden, hoogte van de carrosserie]
const DAK={auto:[[2.3,.75],[1.8,.84],[.95,.97],[.3,1.31],[0,1.43],[-1.5,1.44],[-1.9,1.1],[-2.5,.8]],truck:[[2.7,1.7],[2.5,2.2],[.95,2.32],[.4,2.86],[-.7,2.9],[-.95,2.3],[-2.6,2.28]]};
const PLEK={auto:[0,1.43,-.5],truck:[0,2.29,-1.92]},MAAT={auto:[2.3,.95],truck:[2.7,1.35]};
const dak=(D,b)=>{if(b>=D[0][0])return D[0][1];for(let i=1;i<D.length;i++)if(b>=D[i][0]){const p=D[i-1],q=D[i];return mix(q[1],p[1],(b-q[0])/(p[0]-q[0]))}return D.at(-1)[1]};
export function maakKoeLos(T,{track,world,crowd,snd}){
  const group=new T.Group,K=world.kudde,L=K?.L||[],bezig=new Set,nul=new T.Matrix4().makeScale(0,0,0),M=new T.Matrix4,N=new T.Matrix4,q=new T.Quaternion,q2=new T.Quaternion,a=new T.Vector3,v=new T.Vector3,een=new T.Vector3(1,1,1),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
  let mee=null,soort='',dier='Koe';group.name='koe-los';
  const grond=(x,z)=>world.hoogte?Math.max(world.hoogte(x,z),track.nearest(x,z)?track.ground(x,z):-1e9):track.ground(x,z);
  const mesh=(o,k)=>{const S=K.soorten(o)[k],g=new T.BufferGeometry;for(const n in S.fijn.attributes)g.setAttribute(n,S.fijn.attributes[n]);g.setIndex(S.fijn.index);g.setAttribute('aEigen',new T.InstancedBufferAttribute(new Float32Array(o.eigen),3));const m=new T.InstancedMesh(g,S.mat,1);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.visible=false;group.add(m);return m};
  // geluid van het dier zelf; p>1 = angstig: hoger en korter
  const roep=(o,v,p=1)=>o.paard?snd.paard?.(v*(p>1?1.1:1)):snd.koe?.(v,p);
  function weg(o){o.thuis||={m:o.m,x:o.x,z:o.z};o.m=nul;K.vers(o)}
  function thuis(o){if(!o.thuis)return;if(o.staat==='sta')world.losmaken(o.x,o.z,.8);if(o.st)world.solid(o.thuis.x,o.thuis.z,.75);Object.assign(o,{m:o.thuis.m,x:o.thuis.x,z:o.thuis.z,st:''});o.staat='';if(o.lig){o.lig.visible=o.op.visible=false}K.vers(o)}
  function reset(){for(const o of bezig)thuis(o);if(mee)crowd.vol(null);bezig.clear();mee=null}
  // auto {x,y,z,yaw,phi,v,soort}; geeft de kracht van de klap (0 = niets geraakt)
  function stoot(A){const B=MAAT[A.soort];if(!B||!L.length)return null;const sp=Math.abs(A.v);if(sp<6)return null;const s=Math.sin(A.yaw),c=Math.cos(A.yaw);
    for(const o of L){if(Math.abs(o.x-A.x)>5||Math.abs(o.z-A.z)>5||o.st&&o.staat!=='sta')continue;const dx=o.x-A.x,dz=o.z-A.z,f=dx*s+dz*c,b=dx*c-dz*s;// b: links +
      if(Math.abs(f)>B[0]+1.05||Math.abs(b)>B[1]+.55)continue;
      world.losmaken(o.x,o.z,.8);weg(o);o.lig||=mesh(o,2);o.op||=mesh(o,0);o.op.visible=false;o.lig.visible=true;bezig.add(o);o.st='1';o.t=0;o.q||=new T.Quaternion;o.p||=new T.Vector3;o.v||=new T.Vector3;o.w||=new T.Vector3;
      if(A.v>0&&f>B[0]*.45&&Math.abs(b)<B[1]){o.staat='rol';o.f0=Math.min(f,B[0]+.3);o.b0=b;o.duur=cl((A.soort==='truck'?22:17)/sp,.7,1.4);o.plof=0;o.kant=Math.sign(b)||1;o.blijf=!mee&&crowd.leeg()&&(A.soort==='truck'||sp<32&&Math.random()<.75);if(o.blijf){mee=o;crowd.vol(o)}}
      else{o.staat='vlieg';o.stuit=0;const k=Math.sign(b)||1;o.p.set(o.x,grond(o.x,o.z)+.8,o.z);q.setFromAxisAngle(Y,o.h);o.q.copy(q);o.v.set(Math.sin(A.phi)*A.v*.45+c*k*3,3+sp*.08,Math.cos(A.phi)*A.v*.45-s*k*3);o.w.set((Math.random()-.5)*4,(Math.random()-.5)*4,-k*3).applyQuaternion(q)}
      roep(o,.9);dier=o.paard?'Paard':'Koe';snd.botsing(.7,'mens');return{b,dier,k:Math.min(1,sp/30),rol:o.staat==='rol'}}return null}
  function valt(o,A,zij){o.staat='vlieg';o.t=0;o.stuit=0;const s=Math.sin(A.yaw),c=Math.cos(A.yaw);o.v.set(Math.sin(A.phi)*A.v*.6+c*zij,1.8,Math.cos(A.phi)*A.v*.6-s*zij);o.w.copy(a.set(-1.5,0,-Math.sign(zij)*2.5).applyAxisAngle(Y,A.yaw));if(mee===o){mee=null;crowd.vol(null)}}
  // A: ook mat (stand van de auto), ay, klap, land
  function update(dt,A,live){let nieuws='';if(A.soort!==soort){if(mee||bezig.size)reset();soort=A.soort}
    for(const o of bezig){o.t+=dt;
      if(o.staat==='rol'||o.staat==='mee'){const D=DAK[A.soort],P=PLEK[A.soort];if(!D||!A.mat){thuis(o);bezig.delete(o);continue}const k=o.staat==='mee'?1:Math.min(1,o.t/o.duur),e=o.blijf?P[2]:-2.9;
        // rolt om zijn lengteas over de auto, draait op het laatst met zijn kop naar achteren
        const f=o.f0+(e-o.f0)*(k*.6+k*k*.4),in_=cl(o.t*7),hoek=-Math.PI*2*k,dr=o.blijf?cl((k-.55)/.45):0,dz=dr*dr*(3-2*dr);
        let y=dak(D,f)+HART+.28*Math.abs(Math.sin(hoek));if(o.blijf)y=mix(y,P[1]+HART,cl((k-.8)/.2))+Math.sin(cl((k-.5)*2)*Math.PI)*.45;y=mix(.75,y,in_);if(o.staat==='mee')y+=o.hop=Math.max(0,(o.hop||0)+((A.land>.3?1:-1)*dt*2));
        if(o.staat==='mee'){/* paniek: spartelt in vlagen, heftiger bij een klap, een sprong of een harde bocht */o.vlaag-=dt;const wild=(A.klap||0)>.15||A.land>.3||Math.abs(A.ay||0)>6.5;if(o.vlaag<=0||wild&&o.doel<.9){o.doel=wild?1:.6+Math.random()*.4;o.duurV=.8+Math.random()*1.3;o.vlaag=o.duurV+.5+Math.random()*1.5;if(live&&o.boe<.8)o.boe=0}if((o.duurV-=dt)<0)o.doel=.16;o.str+=(o.doel*(A.soort==='truck'?1:.6)-o.str)*Math.min(1,dt*7);const f0=o.fase;o.fase+=dt*(6+9*o.str);if(live&&o.str>.45&&Math.floor(o.fase/Math.PI)>Math.floor(f0/Math.PI))snd.burst(150,.1,.22*o.str)}
        a.set(mix(o.b0,0,o.blijf?k:k*.3),y,f);if(o.staat==='mee'){a.x+=o.glij+Math.sin(o.fase*.7)*.1*o.str;a.z+=Math.sin(o.fase*.43)*.14*o.str;a.y+=Math.abs(Math.sin(o.fase))*.24*o.str}
        q.setFromAxisAngle(X,hoek).multiply(q2.setFromAxisAngle(Y,o.kant*mix(Math.PI/2,Math.PI,dz)));if(o.staat==='mee'){const s=o.str;q.multiply(q2.setFromAxisAngle(Y,Math.sin(o.fase*.55)*.3*s)).multiply(q2.setFromAxisAngle(X,Math.sin(o.fase*1.05+.8)*.2*s)).multiply(q2.setFromAxisAngle(Z,Math.sin(o.t*2.1)*.03+cl(A.ay||0,-9,9)*.02+Math.sin(o.fase*.8)*.38*s))}
        N.compose(a,q,een);M.multiplyMatrices(A.mat,N);M.decompose(o.p,o.q,v);
        if(o.staat==='rol'){if(o.t>[.02,.35,.7,9][o.plof]*o.duur){snd.botsing([.6,.7,.5][o.plof],'mens');o.plof++}
          if(k===1){if(o.blijf){o.staat='mee';o.t=0;o.grip=1;o.glij=0;o.boe=.7;o.str=0;o.doel=1;o.fase=0;o.duurV=1.6;o.vlaag=2.6;roep(o,.9,1.25);nieuws='mee'}else valt(o,A,(Math.random()-.5)*2)}}
        else{const T0=A.soort==='truck',zw=Math.max(0,Math.abs(A.ay||0)-(T0?6:4.2))*.16+(A.klap||0)*(o.t>.6?(T0?.5:1.4):0);o.grip=Math.min(1,o.grip+(zw?-zw:.12)*dt);o.glij+=((A.ay||0)*.03*(1.3-o.grip)-o.glij)*Math.min(1,dt*3);
          if(live&&(o.boe-=dt)<0){o.boe=1.3+Math.random()*2.2;roep(o,.8+.2*o.str,1.12+.3*o.str)}if(o.grip<=0){valt(o,A,(Math.sign(A.ay)||1)*3);roep(o,1,1.3);nieuws='af'}}}
      else if(o.staat==='vlieg'){o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);const w=o.w.length();if(w>.01)o.q.premultiply(q.setFromAxisAngle(a.copy(o.w).divideScalar(w),w*dt)).normalize();const g=grond(o.p.x,o.p.z)+HART;
        if(o.p.y<g){o.p.y=g;if(o.v.y<-2.2&&o.stuit++<2){o.v.y*=-.3;o.v.x*=.7;o.v.z*=.7;o.w.multiplyScalar(.6);snd.burst(120,.25,.3)}else{o.v.y=0;const s=Math.exp(-dt*3.2);o.v.x*=s;o.v.z*=s;o.w.multiplyScalar(Math.exp(-dt*6));
          a.copy(Z).applyQuaternion(o.q);q.setFromAxisAngle(Y,Math.atan2(a.x,a.z));o.q.slerp(q,1-Math.exp(-dt*5));o.rust=(o.rust||0)+dt;if(Math.hypot(o.v.x,o.v.z)<.4&&o.rust>2.2){o.rust=0;const h=Math.atan2(a.x,a.z);o.staat='op';o.t=0;o.h2=h}}}}
      else if(o.staat==='op'){if(Math.hypot(o.p.x-A.x,o.p.z-A.z)>3.6){o.staat='sta';o.t=0;o.x=o.p.x;o.z=o.p.z;world.solid(o.x,o.z,.75);o.lig.visible=false;o.op.visible=true;if(live&&Math.hypot(o.x-A.x,o.z-A.z)<60)roep(o,.4)}}
      const S=o.schaal||1;if(o.staat==='sta'){const e=cl(o.t/.5),y=grond(o.x,o.z);a.set(o.x,y-.55*(1-e)**2,o.z);o.op.setMatrixAt(0,M.compose(a,q.setFromAxisAngle(Y,o.h2),v.set(S,S,S)));o.op.instanceMatrix.needsUpdate=true}
      else{M.compose(o.p,o.q,v.set(S,S,S)).multiply(N.makeTranslation(0,-HART,-.15));o.lig.setMatrixAt(0,M);o.lig.instanceMatrix.needsUpdate=true}}
    return nieuws}
  return{group,stoot,update,reset,L,bezig,get mee(){return mee},get dier(){return dier}}}
