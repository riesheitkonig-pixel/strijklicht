// Twee losse kliko's op de inrit aan de Bakermarksedijk, waar je recht op afrijdt als je de bocht mist. Ze staan niet in de botskaart: je rijdt ze omver.
import{B}from'./world-build.js';
const PLEK=[[1290.3,-914.9,.12,[.09,.25,.12]],[1289.6,-915.0,-.2,[.24,.25,.26]]],HX=.29,HY=.53,HZ=.36;// plek (oost, zuid), scheef, kleur deksel; beide Toldijk-routes komen hier langs
export function makeKliko(T,{track,aan:hier}){
  const group=new T.Group,L=[],m=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,envMapIntensity:.8,side:T.DoubleSide}),q=new T.Quaternion,v=new T.Vector3,u=new T.Vector3,X=[[1,0,0],[0,1,0],[0,0,1]].map(a=>new T.Vector3(...a)),H=[HX,HY,HZ];
  // oorsprong in het midden; +z is de voorkant, de wielen en de greep zitten achter
  const maak=dek=>{const b=new B,K=[.075,.085,.08],D=[.03,.03,.032],U=[[0,0],[1,0],[1,1],[0,1]],r=(y,x,z0,z1)=>[[-x,y,z1],[x,y,z1],[x,y,z0],[-x,y,z0]],o=r(-.47,.2,-.22,.23),t=r(.38,.27,-.31,.33);
    for(let i=0;i<4;i++){const j=(i+1)%4;b.poly([o[i],o[j],t[j],t[i]],U,K)}b.poly([...o].reverse(),U,K);
    b.box([0,.385,.01],[.29,0,0],[0,.025,0],[0,0,.345],K);// rand
    const a=r(.41,.292,-.33,.375),e=r(.47,.24,-.27,.3);e[2][1]=e[3][1]=.52;for(let i=0;i<4;i++){const j=(i+1)%4;b.poly([a[i],a[j],e[j],e[i]],U,dek)}b.poly(e,U,dek);// bol deksel
    b.box([0,.42,.39],[.09,0,0],[0,.012,0],[0,0,.03],dek);b.cyl([-.24,.44,-.375],[.24,.44,-.375],.017,.017,8,D);for(const s of[-1,1]){b.box([s*.2,.42,-.34],[.018,0,0],[0,.03,0],[0,0,.045],D);
      b.cyl([s*.2,-.43,-.25],[s*.265,-.43,-.25],.1,.1,14,D);b.cyl([s*.266,-.43,-.25],[s*.267,-.43,-.25],.1,0,14,D);b.cyl([s*.2,-.43,-.25],[s*.199,-.43,-.25],.1,0,14,D);b.box([s*.12,-.05,.292],[.012,0,0],[0,.36,.04],[0,0,.012],K)}
    b.cyl([-.2,-.43,-.25],[.2,-.43,-.25],.014,.014,6,D);b.box([0,.2,.312],[.075,0,0],[0,.05,.006],[0,0,.004],[.62,.62,.58]);// as en sticker
    const g=new T.Mesh(b.geo(T),m);g.castShadow=g.receiveShadow=true;return g};
  if(hier)for(const[x,z,s,k]of PLEK){const g=maak(k);group.add(g);L.push({g,x0:x,z0:z,y0:track.ground(x,z)+HY,h:2.72+s,v:new T.Vector3,w:new T.Vector3,los:false,tel:0})}
  const reset=()=>{for(const o of L){o.g.position.set(o.x0,o.y0,o.z0);o.g.quaternion.setFromAxisAngle(X[1],o.h);o.v.set(0,0,0);o.w.set(0,0,0);o.los=false;o.tel=0}};reset();
  const steun=o=>H.reduce((a,h,i)=>a+h*Math.abs(u.copy(X[i]).applyQuaternion(o.g.quaternion).y),0);// hoogte van het midden als hij net de grond raakt
  // auto {x,z,yaw,v}; geeft de kracht (0..1) van de hardste nieuwe klap terug
  function update(dt,a,aan){let raak=0;for(const o of L){const p=o.g.position;o.tel-=dt;
    if(aan&&p.y-track.ground(p.x,p.z)<1.5){const s=Math.sin(a.yaw),c=Math.cos(a.yaw),dx=p.x-a.x,dz=p.z-a.z,f=dx*s+dz*c,b=-dx*c+dz*s,F=(a.lang||2.1)+.3-Math.abs(f),R=(a.breed||.88)+.28-Math.abs(b);
      if(F>0&&R>0){const sp=Math.abs(a.v),kant=Math.sign(b)||1;
        if(F<R+.5||sp<1.5){const t=F*Math.sign(f);p.x+=s*t;p.z+=c*t}else{p.x-=c*kant*R;p.z+=s*kant*R}
        if(o.tel<=0&&sp>.8){const e=a.v*(.7+Math.random()*.2),zij=(b*.9+(Math.random()-.5)*.8)*Math.min(1.6,sp*.12+.2);o.v.set(s*e-c*zij,Math.min(6.5,.5+sp*.24),c*e+s*zij);o.w.set(c*a.v*.55,(Math.random()-.5)*sp*.5,-s*a.v*.55).clampLength(0,13);o.los=true;o.tel=.35;raak=Math.max(raak,Math.min(1,sp/22))}}}
    if(!o.los)continue;
    o.v.y-=9.8*dt;p.addScaledVector(o.v,dt);const w=o.w.length();if(w>.001)o.g.quaternion.premultiply(q.setFromAxisAngle(v.copy(o.w).divideScalar(w),w*dt)).normalize();
    const y=track.ground(p.x,p.z)+steun(o);if(p.y<=y){p.y=y;if(o.v.y<-1.2){o.v.y*=-.32;o.w.multiplyScalar(.72)}else o.v.y=0;const r=Math.exp(-dt*3.4);o.v.x*=r;o.v.z*=r;o.w.multiplyScalar(Math.exp(-dt*3));
      // plat gaan liggen op de dichtstbijzijnde kant
      let i=1,m=0;for(let k=0;k<3;k++){const d=u.copy(X[k]).applyQuaternion(o.g.quaternion).y;if(Math.abs(d)>Math.abs(m)){m=d;i=k}}
      if(w<5){u.copy(X[i]).applyQuaternion(o.g.quaternion).multiplyScalar(Math.sign(m)||1);q.setFromUnitVectors(u,X[1]);const n=q.clone().multiply(o.g.quaternion);o.g.quaternion.slerp(n,1-Math.exp(-dt*7));p.y=track.ground(p.x,p.z)+steun(o);if(Math.abs(m)>.9995&&o.v.lengthSq()<.02&&w<.1)o.los=false}}}
    return raak}
  return{group,update,reset,L}}
