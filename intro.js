// Introfilmpje: de rijder loopt tussen het juichende publiek door naar de auto, zwaait, stapt in en start de motor.
import * as T from 'three';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const GANG=1.3,VAN=-17;// looppad: zoveel m naast het hart van de auto (kant van de rijder), begin zoveel m erachter
const DEUR=8.9,IN=9.3,START=10.1,EIND=12.6;
// plekken voor het publiek aan weerszijden van het looppad, in m naast en achter de auto
export function haag(x0,z0,h){const f=[Math.sin(h),Math.cos(h)],uit=[];let k=7;const r=()=>(k=k*16807%2147483647)/2147483647;for(let b=VAN-3;b<-3.6;b+=.62)for(const s of[-1,1])for(const rij of[0,1]){if(rij&&r()<.25)continue;const a=GANG+s*(1.95+rij*.95+r()*.35),q=b+r()*.3;uit.push([x0+f[0]*q+f[1]*a,z0+f[1]*q-f[0]*a])}return uit}
export function makeIntro({scene,track,snd,L,car}){
  const g=new T.Group,mat=(c,r=.85,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),STOF=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),OKER=mat(0xc98a1e,.6),ZW=mat(0x1b1c1a,.7),HELM=mat(0x4c6135,.22),VIZ=mat(0x0b0d10,.08,.4);
  const kl=h=>new T.Color(h),PAK=kl(0xa89f87),GR=kl(0x44562f),OK=kl(0xc98a1e),ZWK=kl(0x1b1c1a),kno=(p,x,y,z=0,o=new T.Bone)=>{o.position.set(x,y,z);p.add(o);return o};
  const zet=(p,geo,m,x=0,y=0,z=0,s)=>{const nn=geo.attributes.normal;for(let i=0;i<nn.count;i++)if(!(Math.hypot(nn.getX(i),nn.getY(i),nn.getZ(i))>1e-6))nn.setXYZ(i,0,Math.sign(geo.attributes.position.getY(i))||1,0);const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  // stoffen buis langs de y-as: rij [y, breedte, diepte, z-verschuiving], vloeiend, met plooien die dieper worden bij de gewrichten; kleur per hoogte
  const tab=(R,y)=>{for(let i=1;i<R.length;i++)if(y>=R[i][0]){const[p,q]=[R[i-1],R[i]],t=cl((y-q[0])/(p[0]-q[0]),0,1),e=t*t*(3-2*t)*.6+t*.4;return p.map((v,k)=>q[k]+(v-q[k])*e)}return R.at(-1)};
  const buis=(R,kleur,plooi=.004,gew=[],zd=0)=>{R=R.map(q=>[q[0],q[1],q[2],q[3]||0]);const n=64,m=30,y0=R[0][0],y1=R.at(-1)[0],P=[],C=[],I=[];for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n,[,w,d,zz=0]=tab(R,y);let pl=plooi*.25;for(const q of gew)pl+=plooi*1.05*Math.exp(-(((y-q)/.06)**2));for(let j=0;j<=m;j++){const h=j/m*Math.PI*2,f=(Math.sin(y*95+Math.sin(h*2+zd)*1.7+zd)*.6+Math.sin(y*51-h*2+zd*2)*.5)*pl;P.push(Math.cos(h)*(w+f),y,Math.sin(h)*(d+f)+zz);const c=kleur(y,h);C.push(c.r,c.g,c.b);if(i<n&&j<m){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}}}
    const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();const N=G.attributes.normal;for(let i=0;i<=n;i++){const a=i*(m+1),b=a+m,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;for(const k of[a,b])N.setXYZ(k,x/l,y/l,z/l)}return G};
  // ledemaat uit een stuk dat soepel buigt in elleboog of knie
  const lid=(p,x,y,R,buig,kleur,zd)=>{const a=kno(p,x,y),b=kno(a,0,buig),G=buis(R,kleur,.0045,[buig,R[0][0]-.06,R.at(-1)[0]+.05],zd),P=G.attributes.position,si=[],sw=[];for(let i=0;i<P.count;i++){const t=sm(-.07,.07,buig-P.getY(i));si.push(0,1,0,0);sw.push(1-t,t,0,0)}G.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
    const o=new T.SkinnedMesh(G,STOF);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;a.add(o);g.updateMatrixWorld(true);o.bind(new T.Skeleton([a,b]));return[a,b]};
  const romp=kno(g,0,.92),borst=kno(romp,0,0);
  zet(borst,buis([[.60,.052,.052,.0],[.575,.085,.07,0],[.545,.15,.088,-.004],[.50,.196,.108,-.006],[.42,.198,.124,0],[.30,.182,.124,.004],[.16,.162,.112,.002],[.06,.168,.116,-.004],[-.02,.176,.122,-.01],[-.09,.158,.108,-.008],[-.135,.09,.07,0],[-.15,.01,.01,0]],(y,h)=>y>.574?ZWK:y>.402&&y<.432?GR:y>.366&&y<.398?OK:y>.095&&y<.128?ZWK:Math.sin(h)>.96&&y>.13?ZWK:PAK,.005,[.13,-.04,.5],2),STOF);
  zet(borst,new T.TorusGeometry(.062,.016,8,26).rotateX(Math.PI/2),ZW,0,.592,0);
  const hoofd=kno(borst,0,.715,.012);{const G=new T.SphereGeometry(1,44,32),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),kin=Math.max(0,z)*Math.max(0,-y),on=y<-.55?(-.55-y)*.55:0;P.setXYZ(i,x*.122*(1-.1*Math.max(0,-y)),(y+on)*.14,z*.142+kin*.05)}G.computeVertexNormals();zet(hoofd,G,HELM);
    const V=[],I=[];for(let j=0;j<=8;j++)for(let i=0;i<=24;i++){const h=(i/24-.5)*2.3,e=.36-j/8*.62,c=Math.cos(e);V.push(Math.sin(h)*c*.125,Math.sin(e)*.142+.004,Math.cos(h)*c*.1455+Math.max(0,-Math.sin(e))*.03);if(i<24&&j<8){const a=j*25+i;I.push(a,a+25,a+1,a+1,a+25,a+26)}}const W=new T.BufferGeometry;W.setAttribute('position',new T.Float32BufferAttribute(V,3));W.setIndex(I);W.computeVertexNormals();zet(hoofd,W,VIZ);
    const K=[],J=[];for(let i=0;i<=20;i++){const h=(i/20-.5)*2;for(const[r,y]of[[.128,.056],[.158+.035*Math.max(0,Math.cos(h*1.5)),.05]]){K.push(Math.sin(h)*r*.9,y+.012*Math.cos(h),Math.cos(h)*r*1.08)}if(i<20){const a=i*2;J.push(a,a+1,a+2,a+1,a+3,a+2)}}const S=new T.BufferGeometry;S.setAttribute('position',new T.Float32BufferAttribute(K,3));S.setIndex(J);S.computeVertexNormals();const M=ZW.clone();M.side=T.DoubleSide;zet(hoofd,S,M);
    const str=[];for(let i=0;i<=20;i++){const e=.62+i/20*2.2;str.push(new T.Vector3(0,Math.sin(e)*.1405,Math.cos(e)*.1425))}zet(hoofd,new T.TubeGeometry(new T.CatmullRomCurve3(str),30,.006,6),OKER)}
  const arm=s=>{const[a,b]=lid(borst,s*.178,.475,[[.062,.012,.012],[.045,.05,.052],[0,.074,.076],[-.08,.066,.07],[-.2,.056,.06],[-.3,.05,.054],[-.38,.048,.05],[-.5,.036,.038],[-.53,.034,.036]],-.29,y=>y<-.36&&y>-.385?OK:y<-.395&&y>-.415?GR:y<-.505?ZWK:PAK,s);
    zet(b,new T.SphereGeometry(1,16,12),ZW,0,-.285,.006,[.03,.058,.042]);zet(b,new T.CapsuleGeometry(.0115,.035,4,8),ZW,-s*.012,-.265,.045).rotation.x=-.5;zet(b,new T.CapsuleGeometry(.024,.04,4,10),ZW,0,-.33,.018,[.8,1,1.35]);return[a,b]};
  const been=s=>{const[a,b]=lid(romp,s*.088,-.03,[[.05,.03,.04],[.02,.082,.1],[-.06,.095,.112,-.004],[-.2,.084,.096],[-.36,.066,.074,.004],[-.44,.062,.07,.006],[-.56,.06,.068,-.01],[-.72,.052,.056,-.006],[-.8,.055,.06,-.002],[-.815,.045,.05]],-.42,(y,h)=>s*Math.cos(h)>.955&&y<-.03?GR:PAK,s+4);
    zet(b,new T.CylinderGeometry(.05,.045,.13,16),ZW,0,-.375,-.002);const G=new T.SphereGeometry(1,20,14),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,x*.047*(1+.12*z),(y<0?y*.45:y*(1-.35*Math.max(0,z)))*.062,z*.135+.045)}G.computeVertexNormals();zet(b,G,ZW,0,-.43,0);return[a,b]};
  const A=[arm(1),arm(-1)],B=[been(1),been(-1)];g.visible=false;scene.add(g);L.prepare(g);
  let t=-1,c=null,f=[0,1],stap=0,ev=0;const p={x:0,y:0,z:0},pl=(a,b,h,o)=>{const x=c.x+f[0]*b+f[1]*a,z=c.z+f[1]*b-f[0]*a;return o.set(x,track.ground(x,z,c.i)+h,z)},doel=new T.Vector3;
  // afgelegde weg: vlot doorlopen, laatste stap rustig uitlopen
  const LEN=-VAN-.05,V=LEN/(DEUR-.75),weg=s=>s<DEUR-1.1?V*s:Math.min(LEN,V*(DEUR-1.1)+V*.35*(1-(1-cl((s-DEUR+1.1)/.7,0,1))**2));
  return{get bezig(){return t>=0},get tijd(){return t},get klaar(){return t>=EIND},get cockpit(){return t>=IN},get motor(){return t>=START+.75},wie:p,
    begin(auto){c=auto;f=[Math.sin(c.yaw),Math.cos(c.yaw)];t=0;stap=0;ev=0;g.visible=true},stop(){t=-1;g.visible=false},
    zwart(){return Math.max(1-sm(0,.5,t),sm(DEUR-.12,DEUR+.08,t)*(1-sm(IN,IN+.45,t)))},
    rpm(){const k=t-START-.75;return k<0?.02:k<.18?k/.18*.75:.13+.62*Math.exp(-(k-.18)*3)+(k>1?.4*Math.sin(cl((k-1)/.5,0,1)*Math.PI):0)},
    update(dt){t+=dt;const d=weg(t),b=VAN+d;pl(GANG,b,0,doel);Object.assign(p,{x:doel.x,y:doel.y,z:doel.z});const v=t<DEUR-1.1?1:1-sm(DEUR-1.1,DEUR-.5,t),fa=d/.74*Math.PI,s=Math.sin(fa);
      const draai=sm(DEUR-.95,DEUR-.35,t);g.position.set(doel.x,doel.y+.012+Math.abs(Math.cos(fa))*.028*v,doel.z);g.rotation.y=c.yaw-draai*Math.PI/2;
      const zw=sm(3.9,4.4,t)*(1-sm(6.1,6.6,t)),reik=sm(DEUR-.55,DEUR-.1,t);
      for(const[i,k]of[[0,1],[1,-1]]){B[i][0].rotation.x=-s*k*.52*v;B[i][1].rotation.x=(.12+Math.max(0,Math.cos(fa)*k)*.95)*v;A[i][0].rotation.set(s*k*.42*v,0,k*.13);A[i][1].rotation.x=-.35*v-.12}
      // zwaaien naar het publiek, daarna de hand naar de deurgreep
      A[0][0].rotation.z+=zw*2.55;A[0][0].rotation.x*=1-zw;A[0][1].rotation.set(-.4*(1-zw),0,zw*(.35+Math.sin(t*9)*.42));A[1][0].rotation.x-=reik*1.05;A[1][1].rotation.x-=reik*.35;
      borst.rotation.set(.04*v,s*.09*v,0);hoofd.rotation.set(reik*.25,Math.sin(t*1.7)*.38*v*(1-zw*.4),0);
      if(t<DEUR&&Math.floor(fa/Math.PI+.5)!==stap){stap=Math.floor(fa/Math.PI+.5);snd.burst(420+Math.random()*160,.07,.2);snd.burst(1900,.04,.05,'bandpass')}
      // deur, gordel, startmotor
      const E=[[DEUR-.15,()=>snd.burst(2300,.03,.35,'bandpass')],[IN-.1,()=>{snd.burst(105,.24,.95);snd.burst(620,.07,.4)}],[IN+.4,()=>snd.burst(3100,.025,.3,'bandpass')],[START,()=>snd.starter(.8)]];while(ev<E.length&&t>=E[ev][0])E[ev++][1]();
      if(t<IN)g.visible=true;else g.visible=false;snd.feest(dt,t<IN?1:.4)},
    camera(cam,smal){const b=VAN+weg(t);let fov;cam.up.set(0,1,0);if(t<3.7){const k=t/3.7;pl(GANG+.75-k*.35,b-3.3+k*.5,1.05+k*.45,cam.position);pl(GANG-.25,b+5,1.15,doel);fov=52}
      else if(t<6.7){const k=(t-3.7)/3;pl(GANG-.75+k*.2,-2.9-k*.25,1.0+k*.12,cam.position);pl(GANG,b,1.25,doel);fov=42-k*3}
      else{const k=(t-6.7)/2.4;pl(GANG+2.15-k*.25,2.5-k*.35,1.5,cam.position);pl(GANG-.25,Math.max(b,-3.4)*.75-.1,1.12,doel);fov=50}
      cam.lookAt(doel);return smal?fov*1.25:fov}}}
