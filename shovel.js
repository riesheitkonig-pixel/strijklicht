// Shovel op het erf waar je start: compacte wiellader op ware maat (6,4 m lang, 2,95 m hoog, 2,65 m tussen de wielen, bak 2,25 m), zonder merknaam.
// Eigen assen: +z vooruit, +y omhoog, oorsprong op de grond midden tussen de assen.
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{vuil}from'./vuil.js';import{LICHT}from'./licht.js';
export function bouwShovel(T,H,solid,[X,Z,h]){
  const G=new T.Group,per={lak:[],staal:[],rubber:[],glas:[],lamp:[]},kl=new T.Color,seg=n=>LICHT?Math.max(8,n*.55|0):n;
  const GEEL='#f0a808',GRIJS='#3b3c3d',DONKER='#1c1d1e',STAAL='#8d8f90',V=(x,y,z)=>new T.Vector3(x,y,z);
  const zet=(m,g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);kl.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=kl.r;a[i*3+1]=kl.g;a[i*3+2]=kl.b}g.setAttribute('color',new T.BufferAttribute(a,3));per[m].push(g)};
  // zijaanzicht [z,y] uitgetrokken over breedte w, met afgeschuinde randen
  const prof=(m,P,w,x,c,b=.02)=>{const s=new T.Shape(P.map(p=>new T.Vector2(...p))),d=Math.max(.002,w-2*b),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:LICHT?1:3,curveSegments:8});g.rotateY(-Math.PI/2).translate(x+d/2,0,0);zet(m,g,c)};
  const doos=(m,x,y,z,a,b,d,c,rx=0,ry=0,rz=0)=>zet(m,new T.BoxGeometry(a,b,d).applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1))),c);
  const buis=(m,a,b,r,c,r2=r,n=16)=>{const A=V(...a),D=V(...b).sub(A),l=D.length();zet(m,new T.CylinderGeometry(r2,r,l,seg(n)).applyMatrix4(new T.Matrix4().compose(A.addScaledVector(D,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()),V(1,1,1))),c)};
  const pijp=(m,P,r,c,n=20)=>zet(m,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p))),seg(n),r,6),c),pen=(x,y,z,r,w,c=STAAL)=>buis('staal',[x-w/2,y,z],[x+w/2,y,z],r,c,r,18);
  const boog=(z,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[z+Math.cos(t)*r,y+Math.sin(t)*r]});
  /* ---- wielen: 1,34 m hoog, 45 cm breed, blokprofiel in visgraat ---- */
  const R=.67,W=.44,AS=1.325,SP=.87;
  for(const z of[AS,-AS])for(const s of[1,-1]){const cx=s*SP,la=(m,P,c,n=44)=>zet(m,new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),seg(n)).rotateZ(-s*Math.PI/2).translate(cx,R,z),c);
    la('rubber',[[.33,-W/2+.03],[.36,-W/2],[.5,-W/2-.012],[.6,-W/2+.012],[.632,-W/2+.05],[.638,0],[.632,W/2-.05],[.6,W/2-.012],[.5,W/2+.012],[.36,W/2],[.33,W/2-.03]],'#1a1a1b');
    const N=LICHT?14:22;for(let k=0;k<N;k++)for(const e of[-1,1]){const t=(k+(e>0?.5:0))/N*6.2832,M=new T.Matrix4().makeTranslation(cx,R,z).multiply(new T.Matrix4().makeRotationX(t));
      zet('rubber',new T.BoxGeometry(W*.47,.045,.105).applyMatrix4(M.clone().multiply(new T.Matrix4().makeTranslation(e*W*.262,.648,0)).multiply(new T.Matrix4().makeRotationY(e*.38))),'#202021');
      zet('rubber',new T.BoxGeometry(.03,.09,.085).applyMatrix4(M.clone().multiply(new T.Matrix4().makeTranslation(e*(W/2-.001),.595,.03*e))),'#1d1d1e')}
    la('lak',[[.345,W/2-.02],[.345,W/2+.008],[.322,W/2+.012],[.312,W/2-.03],[.285,W/2-.10],[.25,W/2-.115],[.235,W/2-.06],[.155,W/2-.045],[.15,W/2-.045]],GEEL,40);la('lak',[[0,-W/2+.05],[.34,-W/2+.03]],GEEL,24);
    la('staal',[[.158,W/2-.05],[.152,W/2+.03],[.105,W/2+.05],[.095,W/2+.085],[0,W/2+.09]],'#33302c',24);for(let k=0;k<10;k++){const t=k/10*6.2832;buis('staal',[cx+s*(W/2-.055),R+Math.cos(t)*.196,z+Math.sin(t)*.196],[cx+s*(W/2-.02),R+Math.cos(t)*.196,z+Math.sin(t)*.196],.015,STAAL,.015,6)}}
  for(const z of[AS,-AS]){buis('staal',[-.66,R,z],[.66,R,z],.12,DONKER);zet('staal',new T.SphereGeometry(.23,seg(18),seg(12)).translate(0,R,z),DONKER)}
  /* ---- achterwagen: frame, tank, treden, motorkap, contragewicht ---- */
  doos('staal',0,.78,-1.15,.62,.3,2.6,DONKER);doos('staal',0,.78,.62,.5,.34,1.3,DONKER);buis('staal',[0,.5,.12],[0,1.0,.12],.1,STAAL);// knikpunt
  prof('lak',[[-.62,.98],[.42,.98],[.52,1.12],[.52,1.36],[.4,1.5],[-.7,1.5]],1.34,0,GEEL,.03);
  for(const s of[1,-1]){prof('lak',[[-.6,.52],[.38,.52],[.46,.62],[.46,1.0],[-.6,1.0]],.34,s*.73,GEEL,.03);doos('staal',s*.95,.42,-.08,.3,.035,.5,GRIJS);doos('staal',s*.93,.68,-.08,.24,.03,.46,GRIJS);for(const z of[-.3,.14])doos('staal',s*1.0,.54,z,.03,.27,.04,GRIJS);
    // achterspatbord en voorspatbord: dunne schaal om het wiel
    const sp=(z,a,b,q)=>prof('staal',[...boog(z,R,.80,a,b,14),...boog(z,R,.765,b,a,14)],q,s*.87,DONKER,.008);sp(-AS,.12,2.35,.5);sp(AS,.85,2.95,.5);
    prof('lak',[[-2.60,1.15],[-.70,1.15],[-.70,1.86],[-1.0,1.87],[-1.75,1.80],[-2.42,1.63],[-2.58,1.45]],.05,s*.665,GEEL,.02);
    // donker zijrooster met golvende onderrand
    prof('staal',[[-2.42,1.46],[-2.1,1.36],[-1.5,1.44],[-.95,1.46],[-.86,1.52],[-.86,1.74],[-1.2,1.76],[-1.8,1.69],[-2.36,1.55]],.02,s*.697,DONKER,.005);for(let k=0;k<4;k++)doos('staal',s*.709,1.52+k*.055,-1.3-k*.02,.008,.012,.78-k*.05,'#0d0d0e',.06,0,0)}
  prof('staal',[[-2.55,1.0],[-.66,1.0],[-.66,1.86],[-1.0,1.88],[-1.75,1.815],[-2.44,1.64],[-2.60,1.42]],1.30,0,GRIJS,.03);
  for(let k=0;k<7;k++)doos('staal',0,1.835-k*.028,-1.62-k*.105,.92,.012,.035,DONKER,-.24,0,0);
  for(let k=0;k<8;k++)doos('staal',0,1.12+k*.058,-2.605+Math.max(0,k-4)*.022,1.12,.018,.03,DONKER,.2,0,0);
  prof('lak',[[-2.76,.92],[-2.64,.72],[-2.15,.64],[-2.05,.72],[-2.05,1.08],[-2.72,1.14]],1.98,0,GEEL,.045);doos('staal',0,.66,-2.5,.18,.12,.3,DONKER);
  for(const s of[1,-1]){prof('lamp',[[-2.785,.96],[-2.74,.96],[-2.74,1.06],[-2.775,1.06]],.2,s*.82,'#a31309',.004);doos('lamp',s*.655,1.01,-2.762,.09,.08,.03,'#d86a10');doos('lamp',s*.5,1.75,-2.31,.1,.08,.06,'#cfd4d4')}
  // luchtfilter met stofkap en uitlaat
  buis('staal',[-.42,1.84,-.98],[-.42,2.08,-.98],.055,DONKER);buis('staal',[-.42,2.06,-.98],[-.42,2.1,-.98],.13,DONKER,.15);buis('staal',[-.42,2.1,-.98],[-.42,2.2,-.98],.12,'#26282a',.12);buis('staal',[-.42,2.2,-.98],[-.42,2.235,-.98],.15,DONKER,.11);buis('staal',[.42,1.82,-1.1],[.42,2.14,-1.1],.042,'#4a4440');buis('staal',[.42,2.12,-1.1],[.42,2.2,-1.17],.04,'#4a4440');
  /* ---- cabine ---- */
  const VR=[[.52,1.42],[.60,1.8],[.60,2.2],[.44,2.74]],B=.66,AZ=-.62;// voorruit in vier punten
  for(const s of[1,-1]){pijp('staal',VR.map(([z,y])=>[s*B,y,z]),.034,DONKER);buis('staal',[s*B,1.45,AZ],[s*B,2.76,AZ+.05],.042,DONKER);buis('staal',[s*B,1.0,-.12],[s*B,2.75,-.12],.03,DONKER);buis('staal',[s*B,2.75,.42],[s*B,2.75,AZ+.04],.034,DONKER);
    prof('glas',[[AZ+.03,1.48],[.52,1.48],[.59,1.8],[.59,2.2],[.43,2.73],[AZ+.07,2.73]],.012,s*(B+.002),'#a9c3c4',0);
    // deur loopt door tot de treden
    prof('staal',[[-.60,1.02],[-.10,1.02],[-.10,1.5],[-.60,1.5]],.02,s*.685,DONKER,.004);prof('glas',[[-.55,1.08],[-.15,1.08],[-.15,1.46],[-.55,1.46]],.012,s*.7,'#7d9697',0);doos('staal',s*.70,1.62,-.18,.03,.12,.035,GRIJS);
    pijp('staal',[[s*.72,1.2,.22],[s*.79,1.3,.25],[s*.79,1.95,.3],[s*.70,2.1,.32]],.014,DONKER);
    pijp('staal',[[s*.66,2.6,.48],[s*.86,2.62,.66],[s*.93,2.52,.7]],.014,DONKER);doos('staal',s*.95,2.36,.7,.19,.36,.05,DONKER,0,s*.18,0);doos('lamp',s*.95,2.36,.672,.16,.32,.006,'#9fb2ba',0,s*.18,0);
    for(const[z,x]of[[.47,.5],[-.66,.5]])doos('lamp',s*x,2.72,z+(z>0?.06:-.03),.15,.1,.06,'#eef0ea');doos('staal',s*.5,2.72,.49,.18,.13,.06,DONKER)}
  for(let i=0;i<3;i++){const[a,b]=[VR[i],VR[i+1]],g=new T.PlaneGeometry(B*2,Math.hypot(b[0]-a[0],b[1]-a[1])).rotateX(-Math.atan2(a[0]-b[0],b[1]-a[1])*-1*-1);g.translate(0,(a[1]+b[1])/2,(a[0]+b[0])/2);zet('glas',g,'#a9c3c4')}
  zet('glas',new T.PlaneGeometry(B*2,1.2).rotateY(Math.PI).translate(0,2.13,AZ+.02),'#a9c3c4');
  for(const[z,y]of[[.44,2.75],[AZ+.05,2.75],[.52,1.44]])buis('staal',[-B,y,z],[B,y,z],.034,DONKER);
  prof('lak',[[-.78,2.80],[.52,2.80],[.62,2.83],[.56,2.90],[.2,2.945],[-.6,2.945],[-.76,2.90]],1.46,0,GEEL,.035);prof('staal',[[-.72,2.75],[.5,2.75],[.5,2.81],[-.72,2.81]],1.36,0,DONKER,.01);
  buis('lamp',[.38,2.97,-.52],[.38,3.09,-.52],.058,'#f07a08',.048);buis('staal',[.38,2.93,-.52],[.38,2.97,-.52],.066,DONKER);pijp('staal',[[-.52,2.93,.1],[-.53,3.2,.06],[-.55,3.45,0]],.005,DONKER,8);
  // binnenin: stoel, stuur, console, ruitenwisser
  prof('staal',[[-.42,1.5],[.02,1.5],[.05,1.74],[-.2,1.78],[-.28,1.8],[-.38,2.36],[-.5,2.36],[-.46,1.7]],.5,0,'#26272a',.04);buis('staal',[0,1.5,.36],[0,1.98,.26],.035,DONKER);zet('staal',new T.TorusGeometry(.19,.014,8,seg(28)).rotateX(1.15).translate(0,2.0,.25),DONKER);prof('staal',[[.28,1.5],[.5,1.5],[.52,1.86],[.36,1.9]],.44,0,DONKER,.03);doos('staal',.36,1.85,-.05,.13,.1,.42,DONKER);
  pijp('staal',[[.1,1.46,.56],[.02,1.8,.63],[-.18,2.2,.625]],.009,DONKER,10);doos('staal',-.1,2.1,.628,.012,.5,.014,DONKER,-.05,0,.42);
  /* ---- voorwagen: toren, lampen, hefarmen, kiepstang, cilinders ---- */
  doos('staal',0,.8,1.3,.6,.42,.95,DONKER);
  for(const s of[1,-1]){prof('lak',[[.82,.78],[1.72,.72],[1.72,1.05],[1.42,1.42],[1.28,1.86],[1.12,1.94],[.96,1.88],[.86,1.42]],.07,s*.30,GEEL,.015);prof('lak',[[.92,1.55],[1.3,1.55],[1.26,1.88],[1.12,1.95],[.97,1.89]],.05,s*.545,GEEL,.012);
    prof('lak',[[.9,1.58],[1.18,1.58],[1.14,1.72],[.94,1.72]],.52,s*.78,GEEL,.02);doos('staal',s*1.0,1.86,1.08,.22,.2,.15,DONKER);doos('lamp',s*1.0,1.86,1.16,.18,.15,.012,'#f1f3ee');doos('lamp',s*1.0,1.71,1.13,.16,.05,.05,'#e07a12');
    // hefarm: van het draaipunt boven in de toren, met knik, naar de bak
    prof('staal',[[1.0,1.76],[1.10,1.62],[1.62,1.36],[2.02,1.02],[2.36,.46],[2.42,.30],[2.55,.27],[2.62,.38],[2.56,.56],[2.26,1.14],[1.86,1.56],[1.22,1.88],[1.06,1.88]],.095,s*.43,GRIJS,.014);
    pen(s*.43,1.77,1.12,.062,.2);pen(s*.43,.39,2.52,.055,.2);pen(s*.43,1.18,1.9,.045,.16);
    buis('staal',[s*.43,.82,1.12],[s*.43,1.02,1.52],.062,DONKER);buis('staal',[s*.43,1.0,1.5],[s*.43,1.18,1.88],.032,'#c9cccd');
    // kiepstel: tuimelaar op de dwarsbuis, stang naar de bovenkant van de bak
    prof('staal',[[1.92,1.12],[2.06,1.02],[2.16,1.1],[2.15,1.45],[2.10,1.90],[2.0,1.92],[1.95,1.5]],.05,s*.15,GRIJS,.01);prof('staal',[[2.0,1.86],[2.06,1.94],[2.16,1.88],[2.60,1.02],[2.62,.88],[2.52,.88]],.045,s*.21,GRIJS,.01);pen(s*.18,1.87,2.06,.04,.2);pen(s*.18,.93,2.57,.04,.2)
    pijp('staal',[[s*.24,1.3,1.6],[s*.25,1.62,1.75],[s*.22,1.66,1.95],[s*.17,1.4,2.02]],.014,'#111213')}
  buis('staal',[-.43,1.13,2.04],[.43,1.13,2.04],.085,GRIJS);buis('staal',[0,1.62,1.16],[0,1.74,1.62],.062,DONKER);buis('staal',[0,1.73,1.6],[0,1.86,2.04],.034,'#c9cccd');pen(0,1.86,2.05,.036,.3);pen(0,1.61,1.14,.045,.6);
  /* ---- bak: gebogen schaal, zijwanden, snijrand en tanden ---- */
  const BK=[[3.50,.045],[2.86,.05],[2.70,.09],[2.60,.19],[2.555,.34],[2.56,.56],[2.60,.80],[2.68,1.02],[2.80,1.20]],D=.022,bin=BK.map(([z,y],i)=>{const a=BK[Math.max(0,i-1)],b=BK[Math.min(BK.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[z+(b[1]-a[1])/l*D,y-(b[0]-a[0])/l*D]});
  prof('staal',[...BK,...bin.reverse()],2.2,0,'#4a4a49',.004);for(const s of[1,-1]){prof('staal',[...BK,[2.92,1.18],[3.30,.52],[3.52,.13]],.03,s*1.11,'#434444',.006);prof('staal',[[2.90,1.2],[2.97,1.17],[3.38,.5],[3.56,.12],[3.56,.03],[3.46,.03],[3.31,.46]],.05,s*1.115,GRIJS,.006)}
  doos('staal',0,1.2,2.83,2.2,.05,.09,GRIJS,.3);doos('staal',0,.04,3.50,2.25,.034,.2,'#77756f');for(let k=0;k<8;k++){const x=-1.04+k*2.08/7;prof('staal',[[3.42,.02],[3.76,.03],[3.62,.075],[3.42,.095]],.085,x,'#6d6b66',.008)}
  for(const s of[1,-1])for(const x of[.36,.5])prof('staal',[[2.42,.30],[2.5,.24],[2.63,.24],[2.60,.62],[2.5,.52]],.03,s*x,GRIJS,.006);for(const s of[1,-1])prof('staal',[[2.5,.84],[2.62,.80],[2.68,1.0],[2.55,1.0]],.03,s*.255,GRIJS,.006);
  const mat={lak:vuil(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.05,envMapIntensity:1,side:T.DoubleSide}),.5),staal:vuil(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.25,side:T.DoubleSide}),.6),rubber:vuil(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}),.75),glas:new T.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:.1,transparent:true,opacity:.26,envMapIntensity:1.8,side:T.DoubleSide,depthWrite:false}),lamp:new T.MeshStandardMaterial({vertexColors:true,roughness:.14,envMapIntensity:1.5,side:T.DoubleSide})};
  for(const k in per){const m=new T.Mesh(mergeGeometries(per[k]),mat[k]);m.castShadow=k!=='glas'&&k!=='lamp';m.receiveShadow=k!=='glas';m.name='shovel-'+k;G.add(m)}
  {const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');g.fillStyle='#1c1d1e';g.font='800 72px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('L50H',128,43);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.35,roughness:.5});for(const s of[1,-1]){const q=new T.Mesh(new T.PlaneGeometry(.38,.119),m);q.position.set(s*.678,1.24,.12);q.rotation.y=s*Math.PI/2;q.receiveShadow=true;q.name='shovel-type';G.add(q)}}
  // neerzetten: vier wielen op de grond, helling volgen
  const f=[Math.sin(h),Math.cos(h)],op=(a,b)=>H(X+f[0]*a-f[1]*b,Z+f[1]*a+f[0]*b),v=op(AS,0),a=op(-AS,0),li=op(0,-SP),re=op(0,SP);G.rotation.order='YXZ';G.rotation.set(-Math.atan2(v-a,2*AS),h,Math.atan2(li-re,2*SP));G.position.set(X,(v+a)/2+.002,Z);
  for(const[a,r]of[[-1.9,1.05],[-1,1.12],[0,1.0],[1,1.12],[1.9,.8]])solid(X+f[0]*a,Z+f[1]*a,r);for(const b of[-.7,0,.7])solid(X+f[0]*3.05-f[1]*b,Z+f[1]*3.05+f[0]*b,.52);
  // de wereld staat stil en rekent geen plaatsing meer na: plek in de punten zelf bakken
  G.updateMatrix();for(const m of G.children){m.updateMatrix();m.geometry.applyMatrix4(m.matrix).applyMatrix4(G.matrix);m.position.set(0,0,0);m.rotation.set(0,0,0);m.updateMatrix();m.geometry.computeBoundingSphere()}G.position.set(0,0,0);G.rotation.set(0,0,0);G.updateMatrix();return G}
