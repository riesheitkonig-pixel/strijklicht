// De oprit aan de Hoogstraat (los van de route, bereikbaar met vrij rijden): blauwe bedrijfsbus met gele letters, een man met rood haar en een lama.
// Het huis en de bomen komen uit de open kaartdata, de oprit zelf ligt als weg in toldijk.json. Geen huisnummer, bedrijfsnaam of kenteken in beeld.
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{vuil}from'./vuil.js';import{LICHT}from'./licht.js';import{bol,bot,smelt,net}from'./koeien.js';
const BUS=[1685.2,1392.8,Math.atan2(.915,.4)],LAMA=[1696.4,1389.0,1.15];
export const MAN=[1688.8,1393.2,{ha:Math.atan2(27,3),toon:.1,k:1.03,jas:0x2c4a35,broek:0x27344c,huid:0xe3b795,rood:0xb5461a}];
// geknipte beukenhaag aan de linkerkant van de oprit en langs de weg: [x,z,hoogte,looprichting]
const lijn=(P,h)=>{const o=[];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.05);for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,h,Math.atan2(-(b[1]-a[1]),b[0]-a[0])])}return o};
export const HAGEN=[...lijn([[1622.5,1370.6],[1650,1381.5],[1672,1390.2],[1696,1399.2]],1.35),...lijn([[1690.4,1351.2],[1698,1368],[1705.6,1385.4]],1.15)];
export function bouwHoogstraat(T,H,solid){const out=[],V=(x,y,z)=>new T.Vector3(x,y,z),seg=n=>LICHT?Math.max(8,n*.55|0):n;
  /* ---- bedrijfsbus: 5,5 m lang, 2,38 m hoog; +z vooruit ---- */
  {const per={lak:[],mat:[],glas:[],lamp:[]},kl=new T.Color,BL='#0f49a3',DK='#17181a',GR='#2b2d30',ZI='#9b9ea2';
  const zet=(m,g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);kl.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([kl.r,kl.g,kl.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));per[m].push(g)};
  const prof=(m,P,w,x,c,b=.02)=>{const s=new T.Shape(P.map(p=>new T.Vector2(...p))),d=Math.max(.002,w-2*b),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:LICHT?1:4,curveSegments:8});g.rotateY(-Math.PI/2).translate(x+d/2,0,0);zet(m,g,c)};
  const doos=(m,x,y,z,a,b,d,c,rx=0)=>zet(m,new T.BoxGeometry(a,b,d).applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),V(1,1,1))),c);
  const boog=(z,r)=>Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return[z+Math.cos(t)*r,.36+Math.sin(t)*r]}),VA=1.78,AA=-1.5,W=1.98;
  const lijf=[[-2.72,.36],[-2.76,.62],[-2.76,1.5],[-2.70,2.2],[-2.62,2.33],[-2.45,2.38],[.62,2.38],[.95,2.33],[1.16,2.2],[1.80,1.52],[1.95,1.43],[2.45,1.24],[2.62,1.1],[2.70,.85],[2.70,.36],...boog(VA,.43),...boog(AA,.43)];
  prof('lak',lijf,W,0,BL,.06);prof('mat',[[-2.6,.3],[2.55,.3],[2.55,.8],[-2.6,.8]],1.5,0,DK,.01);
  // bumpers, dorpels, grille
  prof('mat',[[2.28,.3],[2.68,.32],[2.75,.42],[2.75,.68],[2.62,.72],[2.28,.72]],1.96,0,GR,.04);prof('mat',[[-2.82,.34],[-2.5,.34],[-2.5,.62],[-2.82,.62]],1.94,0,GR,.03);for(const s of[1,-1])prof('mat',[[-1.02,.33],[1.3,.33],[1.3,.46],[-1.02,.46]],.05,s*.985,GR,.012);
  doos('mat',0,.93,2.675,1.0,.2,.06,DK,-.12);for(let k=0;k<4;k++)doos('mat',0,.87+k*.045,2.715-k*.006,.94,.012,.02,ZI);
  for(const s of[1,-1]){prof('lamp',[[2.36,.92],[2.70,.86],[2.655,1.08],[2.42,1.2]],.34,s*.79,'#d9dedf',.02);doos('lamp',s*.9,1.35,-2.755,.13,.62,.04,'#8d1512');doos('lamp',s*.9,1.1,-2.76,.13,.1,.04,'#d9760f');
    // zijruit, spiegel, naden, grepen en stootlijst
    prof('glas',[[.22,1.42],[1.62,1.42],[1.09,2.1],[.95,2.16],[.22,2.16]],.02,s*.988,'#0d1215',.004);doos('mat',s*.99,1.79,.72,.02,.72,.04,DK);
    prof('mat',[[1.32,1.4],[1.46,1.4],[1.46,1.72],[1.32,1.72]],.2,s*1.17,DK,.03);doos('mat',s*1.03,1.45,1.38,.14,.05,.06,DK);for(const z of[1.66,.16,-1.0])doos('mat',s*.989,z===1.66?1.0:1.3,z,.012,z===1.66?.8:1.75,.012,'#0a1c3c');doos('mat',s*.989,1.36,-.42,.014,.014,1.16,'#0a1c3c');for(const z of[.36,-.02])doos('mat',s*1.0,1.24,z,.03,.045,.17,DK);doos('mat',s*.99,.78,-.6,.03,.1,.95,GR);doos('mat',s*.99,.78,.72,.03,.1,.95,GR)}
  // voorruit, ruitenwissers, achterdeuren
  zet('glas',new T.PlaneGeometry(1.72,.88,1,4).applyMatrix4(new T.Matrix4().compose(V(0,1.875,1.502),new T.Quaternion().setFromEuler(new T.Euler(-.755,0,0)),V(1,1,1))),'#0d1215');for(const x of[-.5,.25])doos('mat',x,1.6,1.79,.6,.015,.02,DK,-.75);
  doos('mat',0,1.3,-2.765,.014,1.8,.012,'#0a1c3c');for(const s of[1,-1])doos('glas',s*.43,1.82,-2.752,.58,.46,.02,'#0d1215',-.05);doos('mat',.1,1.12,-2.78,.05,.2,.04,DK);doos('mat',0,.75,-2.775,.5,.11,.02,'#e0b414');doos('mat',0,.52,2.765,.5,.11,.02,'#e0b414');
  // wielen
  for(const z of[VA,AA])for(const s of[1,-1]){const la=(P,c)=>zet('mat',new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),seg(36)).rotateZ(-s*Math.PI/2).translate(s*.86,.345,z),c);la([[.2,-.11],[.31,-.115],[.34,-.09],[.345,0],[.34,.09],[.31,.115],[.215,.108]],'#161617');la([[.216,.107],[.205,.06],[.12,.075],[.1,.095],[0,.098]],ZI);la([[0,-.1],[.21,-.1]],DK);for(let k=0;k<5;k++){const t=k*1.2566;zet('mat',new T.CylinderGeometry(.026,.026,.012,10).rotateZ(Math.PI/2).translate(s*(.86+.074),.345+Math.cos(t)*.155,z+Math.sin(t)*.155),DK)}}
  const G=new T.Group,smal=y=>1-.085*Math.max(0,(y-1.25)/1.13)**1.7,knijp=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*smal(p.getY(i)));g.computeVertexNormals();return g};
  const mat={lak:vuil(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.1,envMapIntensity:1.1,side:T.DoubleSide}),.3),mat:vuil(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),.45),glas:new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.2,envMapIntensity:1.7,side:T.DoubleSide}),lamp:new T.MeshStandardMaterial({vertexColors:true,roughness:.14,envMapIntensity:1.5,side:T.DoubleSide})};
  for(const k in per){const m=new T.Mesh(knijp(mergeGeometries(per[k])),mat[k]);m.castShadow=m.receiveShadow=true;m.name='bedrijfsbus-'+k;G.add(m)}
  {const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.fillStyle='#ffd413';g.textAlign='center';g.textBaseline='middle';g.font='italic 900 190px Arial Black,Arial,sans-serif';g.fillText('KLUSBUS',512,112,980);g.fillRect(40,222,944,16);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const bord=(w,h,x,y,z,ry,n)=>{const g=new T.PlaneGeometry(w,h,1,6).rotateY(ry).translate(x,y,z),q=new T.Mesh(knijp(g),m);q.receiveShadow=true;q.name=n;G.add(q)};for(const s of[1,-1])bord(2.3,.575,s*.998,1.76,-1.32,s*Math.PI/2,'bus-letters');bord(.95,.24,0,1.08,0,0,'bus-letters-voor');G.children.at(-1).geometry.rotateX(-1.2).translate(0,.24,1.17);bord(1.0,.25,0,1.4,-2.79,Math.PI,'bus-letters-achter')}
  const[X,Z,h]=BUS,f=[Math.sin(h),Math.cos(h)],op=(a,b)=>H(X+f[0]*a-f[1]*b,Z+f[1]*a+f[0]*b),v=op(VA,0),a=op(AA,0),li=op(0,-.86),re=op(0,.86);G.rotation.order='YXZ';G.rotation.set(-Math.atan2(v-a,VA-AA),h,Math.atan2(li-re,1.72));G.position.set(X,(v+a)/2+.085,Z);
  for(const q of[-2,-1,0,1,2])solid(X+f[0]*q,Z+f[1]*q,.98);G.updateMatrix();for(const m of G.children){m.geometry.applyMatrix4(G.matrix);m.geometry.computeBoundingSphere();m.userData={x:X,z:Z,ver:600};out.push(m)}}
  /* ---- lama: gesloten wollige huid uit versmolten vormen, 1,75 m tot de oren; +z = neus ---- */
  {const D=[],v=(f,k=.08)=>D.push([f,k]),ZW=0;
  v(bol([0,1.02,-.05],[.27,.27,.55]));v(bol([0,1.0,.33],[.235,.27,.24]),.12);v(bol([0,1.05,-.45],[.25,.25,.22]),.12);v(bol([0,.93,-.05],[.25,.24,.42]),.1);
  v(bot([0,1.08,.45],[0,1.55,.66],.155,.098),.14);v(bol([0,1.62,.7],[.095,.1,.115]),.06);v(bot([0,1.605,.78],[0,1.56,.93],.066,.046),.05);v(bol([0,1.7,.665],[.075,.055,.08]),.05);// kop met kuif
  v(bot([.055,1.68,.665],[.075,1.84,.655],.026,.022),.03);v(bol([.066,1.885,.672],[.017,.045,.022]),.03);// banaanvormige oren
  v(bot([.13,.95,.36],[.12,.52,.38],.105,.058),.09);v(bot([.12,.52,.38],[.12,.1,.375],.042,.033),.05);v(bol([.12,.045,.395],[.045,.045,.065]),.03);
  v(bot([.14,.98,-.43],[.13,.6,-.42],.14,.07),.1);v(bot([.13,.6,-.42],[.125,.44,-.52],.056,.043),.05);v(bot([.125,.44,-.52],[.125,.1,-.47],.041,.034),.04);v(bol([.125,.045,-.45],[.045,.045,.065]),.03);
  v(bot([0,1.17,-.62],[0,1.0,-.76],.07,.055),.06);v(bol([0,.95,-.77],[.06,.1,.05]),.05);
  const kr=(x,y,z)=>Math.sin(x*41+Math.sin(z*23)*1.7)*Math.sin(y*37+Math.sin(x*29)*1.4)*Math.sin(z*43+Math.sin(y*31)*1.6),wol=(y,z)=>Math.min(1,Math.max(0,(y-.6)/.16))*(1-Math.min(1,Math.max(0,(z-.74)/.05)))*(1-Math.min(1,Math.max(0,(y-1.7)/.06)));
  const f0=(x,y,z)=>{const a=Math.abs(x);let d=9;for(const[g,k]of D)d=smelt(d,g(a,y,z),k);return d},f=(x,y,z)=>{const d=f0(x,y,z);return d>.12||d<-.12?d:d-.016*kr(Math.abs(x),y,z)*wol(y,z)};
  const{p,ix}=net({f,o:0,hoog:2.02},LICHT?.036:.022),n=[],c=[],e=.007;for(let i=0;i<p.length;i+=3){const[x,y,z]=[p[i],p[i+1],p[i+2]],a=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=Math.hypot(...a)||1;a.forEach((q,j)=>a[j]=q/l);n.push(...a);
    const ao=Math.min(1,Math.max(.4,.55+f0(x+a[0]*.12,y+a[1]*.12,z+a[2]*.12)*4)),w=wol(y,z),vlek=Math.sin(x*5+1)+Math.sin(z*6.3+.7)+Math.sin(y*7+z*3)>.95?1:0,wit=[.74,.68,.57],br=[.3,.15,.07];let k=wit.map((q,j)=>q+(br[j]-q)*vlek*w);k=k.map(q=>q*(1+.55*kr(Math.abs(x),y,z)*w*.5));
    const snuit=Math.min(1,Math.max(0,(z-.885)/.05))*(y>1.4?1:0);k=k.map((q,j)=>q+([.09,.07,.06][j]-q)*snuit);if(y<.075)k=[.05,.04,.035];c.push(...k.map(q=>q*ao))}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
  const oog=mergeGeometries([1,-1].flatMap(s=>[new T.SphereGeometry(.0165,12,8).scale(.7,1,1.15).translate(s*.083,1.635,.765),new T.SphereGeometry(.007,8,6).scale(1,.6,1.3).translate(s*.02,1.578,.968)]));
  const[X,Z,h]=LAMA,M=new T.Matrix4().makeRotationY(h).setPosition(X,H(X,Z)-.01,Z);for(const[q,mt,nm]of[[g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.7,side:T.DoubleSide}),'lama'],[oog,new T.MeshStandardMaterial({color:0x0b0806,roughness:.08,envMapIntensity:1.6}),'lama-oog']]){q.applyMatrix4(M);q.computeBoundingSphere();const m=new T.Mesh(q,mt);m.castShadow=nm==='lama';m.receiveShadow=true;m.name=nm;m.userData={x:X,z:Z,ver:400};out.push(m)}
  for(const q of[-.35,.3])solid(X+Math.sin(h)*q,Z+Math.cos(h)*q,.36)}
  return out}
