// De looping: een houten kurkentrekker in de wei langs de Muizengatweg. Rij je er recht in, dan volgt het voertuig de baan; te weinig vaart en je valt eruit.
// a = langs, b = dwars (+ = rechts), t = hoek in de lus. De uitgang ligt SH meter naast de ingang.
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';import{LICHT}from'./licht.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),R=7,SH=5.2,B=1.85,PI2=Math.PI*2,G=9.81;
export function maakLus(T,{track,world,crowd,van,tot}){
  const P=track.P,basis=(x,z)=>track.ground(x,z),group=new T.Group;group.name='looping';let d=null;
  const pt=(a,b,q=d)=>[q.x+q.s*a-q.c*b,q.z+q.c*a+q.s*b],plek=(x,z)=>{const u=x-d.x,v=z-d.z;return[u*d.s+v*d.c,-u*d.c+v*d.s]};
  const vrij=(i,l)=>{const p=P[i],q={h:p.h,s:Math.sin(p.h),c:Math.cos(p.h),x:p.x-Math.cos(p.h)*l,z:p.z+Math.sin(p.h)*l,i,l};let lo=1e9,hi=-1e9;
    for(let a=-26;a<=30;a+=1.6)for(let b=-2.6;b<=SH+2.6;b+=1.3){const kern=Math.abs(a)<10;if(!kern&&(a<0?b>2.7:b<SH-2.7))continue;const[x,z]=pt(a,b,q);if(world.hit(x,z,1))return null;const n=track.nearest(x,z);if(!n||Math.abs(n.lat)<n.W+1.5||track.weg(x,z,.3)||track.dig(x,z)>.12)return null;if(kern){const y=basis(x,z);lo=Math.min(lo,y);hi=Math.max(hi,y);if(crowd.all.some(o=>Math.hypot(o.hx-x,o.hz-z)<1.4))return null}}
    return hi-lo>.6?null:q};
  zoek:for(let l=9;l<30;l+=1)for(let i=van;i<tot;i+=2)for(const s of[1,-1])if(d=vrij(i,s*l+(s<0?-SH:0)))break zoek;
  if(!d)return{d:null,group,hit:()=>null,stap:()=>false,kijk:null};
  d.y0=basis(d.x,d.z);d.y1=basis(...pt(0,SH));const baan=(t,o=0)=>{const f=t/PI2,[x,z]=pt(R*Math.sin(t),SH*f+o);return[x,d.y0+(d.y1-d.y0)*f+.06+R*(1-Math.cos(t)),z]};
  // ---- bouwen ----
  const doek=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};let z0=77;const r=()=>(z0=z0*16807%2147483647)/2147483647;
  const hout=doek(256,512,g=>{for(let k=0;k<16;k++){const v=118+r()*50;g.fillStyle=`rgb(${v*1.06},${v*.86},${v*.6})`;g.fillRect(0,k*32,256,32);for(let q=0;q<26;q++){g.fillStyle=`rgba(${r()<.5?'50,34,20':'200,170,125'},${.06+r()*.16})`;g.fillRect(r()*256,k*32+r()*30,30+r()*150,1+r()*1.5)}g.fillStyle='rgba(18,12,8,.85)';g.fillRect(0,k*32,256,2.5)}g.fillStyle='rgba(20,17,15,.28)';g.fillRect(52,0,34,512);g.fillRect(170,0,34,512)});hout.wrapT=T.RepeatWrapping;
  const N=LICHT?48:96,p=[],u=[],ix=[],L=[];for(let a=-15;a<0;a+=1.5)L.push([a,0,null]);for(let k=0;k<=N;k++)L.push([0,0,k/N*PI2]);for(let a=1.5;a<=15;a+=1.5)L.push([a,SH,null]);
  let s=0,vo=null;const punt=([a,b0,t],o,op=0)=>{if(t!==null){const q=baan(t,o),m=-op;q[0]+=d.s*Math.sin(t)*m;q[2]+=d.c*Math.sin(t)*m;q[1]+=Math.cos(t)*op;return q}const[x,z]=pt(a,b0+o);return[x,basis(x,z)+.06+op,z]};
  L.forEach((q,k)=>{const m=punt(q,0);if(vo)s+=Math.hypot(m[0]-vo[0],m[1]-vo[1],m[2]-vo[2]);vo=m;for(const o of[-B,B]){const v=punt(q,o);p.push(v[0]-d.x,v[1]-d.y0,v[2]-d.z);u.push(o>0?1:0,s/4)}if(k){const a=k*2;ix.push(a-2,a-1,a,a,a-1,a+1)}});
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const dek=new T.Mesh(g,new T.MeshStandardMaterial({map:hout,roughness:.82,envMapIntensity:.7,side:T.DoubleSide}));group.add(dek);
  const V=[],kl=new T.Color,kleur=(q,c)=>{q=q.index?q.toNonIndexed():q;q.deleteAttribute('uv');kl.set(c);const n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([kl.r,kl.g,kl.b],i*3);q.setAttribute('color',new T.BufferAttribute(a,3));V.push(q)},rel=v=>new T.Vector3(v[0]-d.x,v[1]-d.y0,v[2]-d.z),O=new T.Vector3(0,1,0);
  const staaf=(a,b,dik,c,n=8)=>{const l=a.distanceTo(b),q=new T.CylinderGeometry(dik,dik,l,n);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(O,b.clone().sub(a).normalize()));kleur(q.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2),c)};
  // stalen randen in rood en wit, dwarsribben onder het hout, en lampjes
  const lamp=[];for(const o of[-B-.06,B+.06])for(let k=1;k<L.length;k++)staaf(rel(punt(L[k-1],o,.05)),rel(punt(L[k],o,.05)),.085,(k>>2)&1?'#b3241b':'#e9e4d8',LICHT?5:8);
  for(let k=12;k<=N-2;k+=LICHT?4:3){const q=[0,0,k/N*PI2];staaf(rel(punt(q,-B-.15,-.12)),rel(punt(q,B+.15,-.12)),.06,'#3a3d40',6);if(!(k%6))for(const o of[-B-.08,B+.08])lamp.push(rel(punt(q,o,.2)))}
  // schragen: per kant twee poten naar de zijkanten en een spits naar de top, buiten de rijbaan om
  const grond=(a,b)=>{const[x,z]=pt(a,b);return rel([x,basis(x,z)-.2,z])},st=[];const poot=(a,b,t,o)=>{const v=grond(a,b),w=rel(punt([0,0,t],o,-.1));staaf(v,w,.11,'#4a5358');st.push([a,b]);kleur(new T.BoxGeometry(.7,.3,.7).translate(v.x,v.y+.25,v.z),'#8d8b84');return[v,w]};
  for(const[o,t1]of[[-1,1],[1,1],[-1,3],[1,3]]){const t=t1*Math.PI/2,mb=SH*t1/4,a=t1===1?R+3:-R-3;const b=mb+o*(B+1.1),bin=(t1===1)!==(o<0);if(!bin)poot(a,b,t,o*B);const[v,w]=poot(t1===1?R+1:-R-1,o<0?-B-2.6:SH+B+2.6,t1===1?Math.PI*.82:Math.PI*1.18,o*B);const m=v.clone().lerp(w,.45);if(!bin)staaf(m,rel(punt([0,0,t],o*B,-.1)),.07,'#4a5358',6)}
  // bord bij de ingang
  const bord=new T.Mesh(new T.PlaneGeometry(3.4,1.2),new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide,map:doek(1024,360,g=>{g.fillStyle='#e9e1cc';g.fillRect(0,0,1024,360);g.strokeStyle='#b3241b';g.lineWidth=22;g.strokeRect(16,16,992,328);g.fillStyle='#b3241b';g.textAlign='center';g.font='800 178px sans-serif';g.fillText('LOOPING',512,190);g.fillStyle='#26282a';g.font='700 84px sans-serif';g.fillText('minstens 65 km/u',512,300)})}));
  {const[x,z]=pt(-13,-4.1),y=basis(x,z);bord.position.set(x-d.x,y-d.y0+1.75,z-d.z);bord.rotation.y=d.h+Math.PI;group.add(bord);for(const o of[-1.4,1.4]){const[x1,z1]=pt(-12.95,-4.1+o);staaf(rel([x1,y-.2,z1]),rel([x1,y+2.2,z1]),.06,'#5b4630')}st.push([-13,-5.5],[-13,-2.7])}
  const verf=new T.Mesh(mergeGeometries(V),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.3,envMapIntensity:.9}));group.add(verf);
  const lg=new T.IcosahedronGeometry(.085,1),lm=new T.InstancedMesh(lg,new T.MeshStandardMaterial({color:'#ffe6b0',emissive:'#ffb648',emissiveIntensity:2.2}),lamp.length),M4=new T.Matrix4;lamp.forEach((v,i)=>lm.setMatrixAt(i,M4.makeTranslation(v.x,v.y,v.z)));group.add(lm);
  dek.castShadow=dek.receiveShadow=verf.castShadow=verf.receiveShadow=true;group.position.set(d.x,d.y0,d.z);group.updateMatrixWorld(true);
  // ---- rijden ----
  // botsing met de poten en met het stuk baan dat schuin omhoog loopt, voor wie er niet recht in rijdt
  const hit=(x,z,Rr,y,c0)=>{if(Math.abs(x-d.x)>22||Math.abs(z-d.z)>22)return null;if(c0?.v>3&&Math.abs(wrap(c0.phi-d.h))<.5){const[a,b]=plek(c0.x,c0.z);if(Math.abs(b)<2.4&&a<2)return null}const[a,b]=plek(x,z);for(const q of st)if(Math.hypot(a-q[0],b-q[1])<Rr+.2){const[X,Z]=pt(...q);return{x:X,z:Z,r:.2}}
    if(y>d.y0+3)return null;for(const v of[1,-1]){const A=cl(a*v,2.4,5.6),t=Math.asin(A/R)/PI2*SH,mid=v>0?t:SH-t,C=cl(b,mid-B,mid+B),e=a-A*v,f=b-C,m=Math.hypot(e,f);if(m>=Rr)continue;let ca=A*v,cb=C;if(m>.01){ca-=e/m*.3;cb-=f/m*.3}else ca=a+v*.3;const[X,Z]=pt(ca,cb);return{x:X,z:Z,r:.3}}return null};
  // geeft true zolang het voertuig in de lus zit; c.lus = hoek voor het beeld (blijft na een val nog even naijlen)
  let zeg='';function stap(c,k,dt){
    if(!c.inLus){if(c.lus){c.lus=wrap(c.lus);const w=dt*5.2;c.lus=Math.abs(c.lus)<w?0:c.lus-Math.sign(c.lus)*w}
      if(!c.ground||c.v<4||Math.hypot(c.x-d.x,c.z-d.z)>16||c.lusW>c.t)return false;const[a,b]=plek(c.x,c.z);if(a<0&&Math.abs(b)<2.4&&Math.abs(wrap(c.phi-d.h))<.5){const e=wrap(d.h-b*-.09-c.phi),m=e*dt*3.2;c.phi+=m;c.yaw+=m+wrap(c.phi-c.yaw)*dt*3;return false}if(a<0||a>1.8||Math.abs(b)>1.9||Math.abs(wrap(c.phi-d.h))>.5)return false;c.inLus=true;c.lusT=Math.asin(a/R);c.lusO=b-SH*c.lusT/PI2;c.lusV=c.v;c.lusM=0}
    const gas=+k.gas||0,rem=+k.brake||0;let v=c.lusV,t=c.lusT;v+=(-G*Math.sin(t)+(v>0?gas*3*cl(1.6-v/30):0)-Math.sign(v)*(rem*7+.25+v*v*.0012))*dt;t+=v*dt/R;c.lusM=Math.max(c.lusM,t);
    c.lusO=cl(c.lusO-c.lusO*dt*.8+(+k.steer||0)*(k.rechts??-1)*-1*Math.abs(v)*.09*dt,-.95,.95);const N=v*v/R+G*Math.cos(t),s=baan(t,c.lusO);c.lusT=t;c.lusV=v;[c.x,c.y,c.z]=s;c.yaw=c.phi=d.h;c.slip=c.w=c.roll=c.pitch=c.gx=c.gz=c.drift=c.bug=c.vy=0;c.rollV=c.pitchV=0;if('th'in c)c.th=c.ro=c.thV=c.roV=0;c.v=v;c.ground=true;c.air=0;c.ax=0;c.ay=0;c.lus=t;c.t+=dt;c.st+=((+k.steer||0)-c.st)*dt*8;c.om?.fill(v);c.rpm+=(cl(.35+Math.abs(v)/32+gas*.15,.2,1)-c.rpm)*dt*8;const q=track.nearest(c.x,c.z,c.i);if(q){c.i=q.i;c.lat=q.lat}
    if(t>=PI2){uit(c);c.lus=0;c.v=v;zeg='rond';return true}if(t<0){uit(c);c.lus=0;c.v=v;c.lusW=c.t+1.2;return true}
    if(N<0&&Math.cos(t)<.2){uit(c);c.v=v*Math.cos(t);c.vy=v*Math.sin(t);c.ground=false;c.lus=wrap(t);c.lusW=c.t+2.5;zeg='val'}return true}
  const uit=c=>{c.inLus=false};
  return{d,group,hit,stap,R,get zeg(){const z=zeg;zeg='';return z},// oogpunt van de volgcamera: schuin achter de lus, aan de open kant
    kijk:(()=>{const s=d.l>0?1:-1,[x,z]=pt(-19,s>0?SH+13:-13);return new T.Vector3(x,Math.max(basis(x,z)+1.6,d.y0+4.2),z)})()}}
