// Extra aankleding van de Dollemansstraat-route: rotonde, middengeleiders, rode fietspaden, bermpalen en komborden.
// Belijning en bordplekken zijn afgelezen van de PDOK-luchtfoto (8 cm), geleiders en banden komen uit de BGT (map.rand). Raakt de route zelf niet.
import{boek}from'./omver.js';import{B}from'./world-build.js';import{rng,mix,cl,sm,canvas}from'./world-tex.js';
const hyp=Math.hypot,inR=(g,x,z)=>{let o=false;for(let i=0,j=g.length-1;i<g.length;j=i++)if((g[i][1]>z)!==(g[j][1]>z)&&x<(g[j][0]-g[i][0])*(z-g[i][1])/(g[j][1]-g[i][1])+g[i][0])o=!o;return o};
const opp=g=>Math.abs(g.reduce((s,p,i)=>{const q=g[(i+1)%g.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
// raster over vlakken: snel weten welk vlak op een plek ligt
const raster=(L,C=20)=>{const G=new Map,add=(g,n)=>{const X=g.map(p=>p[0]),Z=g.map(p=>p[1]);for(let a=Math.floor(Math.min(...X)/C);a<=Math.floor(Math.max(...X)/C);a++)for(let b=Math.floor(Math.min(...Z)/C);b<=Math.floor(Math.max(...Z)/C);b++){const k=a+','+b;(G.get(k)||G.set(k,[]).get(k)).push([g,n])}};L.forEach(add);return{add,op:(x,z)=>{const q=(G.get(Math.floor(x/C)+','+Math.floor(z/C))||[]).find(e=>inR(e[0],x,z));return q?q[1]:-1}}};

// ---------- na het bouwen ----------
export function verrijk({THREE:T,scene,track,map},w){const t0=performance.now(),{P,N}=track,r=rng(5120),X0=Math.floor(Math.min(...P.map(p=>p.x))-600),Z0=Math.floor(Math.min(...P.map(p=>p.z))-600);
  // zelfde maaiveld als world.js
  const Hc=new Map,LH=(i,j)=>{const k=i*4096+j;let v=Hc.get(k);if(v===undefined)Hc.set(k,v=track.base(X0+i*8,Z0+j*8)+.12);return v},HL=(x,z)=>{const a=(x-X0)/8,b=(z-Z0)/8,i=a|0,j=b|0,u=a-i,v=b-j;return mix(mix(LH(i,j),LH(i+1,j),u),mix(LH(i,j+1),LH(i+1,j+1),u),v)};
  const af=(q)=>q?hyp(q.lat,Math.max(0,Math.abs(q.al)-2)):99,H=(x,z)=>{const q=track.nearest(x,z),d=af(q);if(d>14)return HL(x,z)-track.dig(x,z);const g=track.ground(x,z);return d<11?g:mix(g,HL(x,z)-track.dig(x,z),sm(11,14,d))};
  // bovenkant van de losse verharding (world.js legt die een paar cm boven de grond)
  const laag=(x,z,o=0)=>{const q=track.nearest(x,z),d=q?af(q)-q.W:40,kp=q&&P[q.i].kp;return H(x,z)+(d<0&&!kp?.005:mix(.03,.12,sm(5,11,kp?Math.max(3,d):d)))+o};
  const hard=raster(map.vlak.map(v=>v.g[0])),BAK=160,bak=new Map,vak=(x,z)=>{const a=Math.floor(x/BAK),b=Math.floor(z/BAK),k=a+','+b;let m=bak.get(k);if(!m)bak.set(k,m={x:(a+.5)*BAK,z:(b+.5)*BAK,v:new B,s:new B,p:new B,r:new B,k:new B,w:new B});return m};
  const grid=new Map,solid=(x,z,R)=>{const k=(x>>3)+','+(z>>3);(grid.get(k)||grid.set(k,[]).get(k)).push([x,z,R])};
  const off=(i,l)=>[P[i].x-Math.cos(P[i].h)*l,P[i].z+Math.sin(P[i].h)*l],U4=[[0,0],[1,0],[1,1],[0,1]],GAL=[.5,.52,.52],WIT=[.62,.61,.57],tel={verf:0,paal:0,band:0};
  const F=(x,z,h,y=H(x,z))=>{const s=Math.sin(h),c=Math.cos(h);return{x,y,z,h,m:vak(x,z),p:(a,b,u=0)=>[x+s*a-c*b,y+u,z+c*a+s*b],A:k=>[s*k,0,c*k],Z:k=>[-c*k,0,s*k]}};
  const doos=(f,a,b,u,la,lb,lu,c,m=f.m.v)=>m.box(f.p(a,b,u+lu/2),f.Z(-lb/2),[0,lu/2,0],f.A(la/2),c),buis=(f,a,b,R,c,n=7,R2=R,m=f.m.v)=>m.cyl(f.p(...a),f.p(...b),R,R2,n,c);

  // ---- verf ----
  const vlakje=(Q,c)=>{const[a,b,d]=Q,u=(b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1]);if(u<0)Q=[...Q].reverse();const v=.9+r()*.14;vak(...Q[0]).p.poly(Q.map(q=>[q[0],laag(q[0],q[1],.02),q[1]]),Q.map(()=>[0,0]),c.map(k=>k*v));tel.verf++};
  const blok=(x,z,h,la,lb,c=WIT)=>{const s=Math.sin(h),k=Math.cos(h),p=(a,b)=>[x+s*a-k*b,z+k*a+s*b];vlakje([p(-la/2,-lb/2),p(la/2,-lb/2),p(la/2,lb/2),p(-la/2,lb/2)],c)},tand=(x,z,h)=>{const s=Math.sin(h),k=Math.cos(h),p=(a,b)=>[x+s*a-k*b,z+k*a+s*b];vlakje([p(-.33,-.27),p(.35,0),p(-.33,.27)],WIT)};
  // foto(cx,cz,m per pixel): punten van de luchtfoto naar de kaart
  const foto=(cx,cz,B)=>{const m=B/1000,g=([a,b])=>[cx+(a-500)*m,cz+(b-500)*m];return{g,
    blokken:(L,s=.5)=>L.map(g).forEach((q,i,A)=>{const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)];blok(...q,Math.atan2(b[0]-a[0],b[1]-a[1]),s,s)}),tanden:(L,h)=>L.map(g).forEach(q=>tand(...q,h)),
    streepjes:(L,h,l=.75,b=.12)=>L.map(g).forEach(q=>blok(...q,h,l,b)),
    lijn:(L,b=.12,streep=0,gat=0)=>{const A=L.map(g);let t=0;for(let i=1;i<A.length;i++){const[a,c]=[A[i-1],A[i]],l=hyp(c[0]-a[0],c[1]-a[1]),h=Math.atan2(c[0]-a[0],c[1]-a[1]);if(streep){for(;t<l;t+=streep+gat)blok(mix(a[0],c[0],t/l),mix(a[1],c[1],t/l),h,streep,b);t-=l}else{const n=Math.ceil(l/1.4);for(let k=0;k<n;k++)blok(mix(a[0],c[0],(k+.5)/n),mix(a[1],c[1],(k+.5)/n),h,l/n+.01,b)}}},
    vlak:(L,n=8,c=WIT)=>{const[a,b,d,e]=L.map(g),v=(s,t)=>[0,1].map(k=>mix(mix(a[k],b[k],t),mix(e[k],d[k],t),s));for(let k=0;k<n;k++)vlakje([v(0,k/n),v(1,k/n),v(1,(k+1)/n),v(0,(k+1)/n)],c)}}};
  const NO=Math.PI,ZU=0,OO=Math.PI/2,WE=-Math.PI/2;
  {const f=foto(-29,-369,28);// rotonde, zuidkant
    for(const L of[[[224,324],[249,349],[274,374],[301,397],[328,418],[357,439],[385,460]],[[283,460],[314,480],[344,497],[374,515]],[[493,504],[527,515],[563,523],[598,528],[635,530],[671,527]],[[475,554],[507,567],[540,578],[573,589]]])f.blokken(L);
    f.tanden([[250,298],[275,322],[299,345],[323,367],[349,386],[378,407],[402,427]],NO+.35);f.tanden([[497,603],[532,615],[566,627],[639,616],[673,613],[709,607]],ZU-.2);
    f.streepjes([[275,680],[312,686],[346,689],[270,745],[305,750],[340,754],[470,707],[506,713],[541,717],[462,773],[497,779],[533,785]],OO-.12)}
  {const f=foto(-14,-376,28);// oostkant
    for(const L of[[[420,210],[425,246],[428,283],[429,319],[428,355],[425,391],[421,427],[415,463],[407,498],[396,532],[385,566],[373,600],[359,634]],[[505,299],[506,334],[505,369],[501,403],[488,437]],[[463,508],[453,541],[442,574],[431,607]]])f.blokken(L);
    f.tanden([[371,490],[362,522],[351,554],[339,587],[326,621]],WE-.25);f.tanden([[541,371],[536,408],[526,447]],OO)}
  {const f=foto(-44,-392,28);// westkant
    for(const L of[[[638,345],[626,379],[615,412],[606,448],[600,484],[594,519],[588,555],[583,590],[580,626],[579,662],[580,698],[583,736],[587,771]],[[567,363],[557,398],[550,432],[543,466]],[[526,544],[520,579],[517,613],[516,649],[516,684],[519,719]]])f.blokken(L);
    f.tanden([[672,356],[664,390],[654,423],[645,456],[638,491]],OO);f.tanden([[492,538],[483,574],[479,610],[476,647]],WE);
    f.streepjes([[356,300],[349,333],[337,370],[326,405],[301,483],[292,515],[283,548],[423,320],[413,353],[405,389],[395,420],[368,500],[360,535],[350,570]],-.25);f.vlak([[0,342],[145,373],[138,400],[0,358]])}
  {const f=foto(-24,-403,28);// noordkant
    for(const L of[[[156,597],[191,593],[229,592],[263,594],[294,599],[330,606]],[[237,531],[272,537],[306,545],[340,555]],[[442,592],[475,609],[502,629],[530,650]],[[440,652],[470,675],[498,695],[526,717],[556,742],[580,766],[606,791]]])f.blokken(L);
    f.tanden([[152,514],[184,512],[244,492],[281,501],[314,510],[347,518]],NO);f.tanden([[422,682],[450,704],[478,725],[505,745],[530,769],[555,793],[580,818]],ZU-.55);
    f.streepjes([[287,297],[322,300],[356,305],[286,365],[318,371],[354,375],[484,320],[519,324],[557,328],[477,389],[512,393],[549,397]],OO-.12)}
  {const f=foto(-19,-382,90);f.vlak([[437,0],[450,0],[441,112],[426,112]],10);f.vlak([[338,830],[352,830],[333,1000],[320,1000]],12)}
  {const f=foto(12,-665,50);// noordelijke komgrens: geleider met versmalling
    f.lijn([[333,850],[335,640],[345,420],[357,250],[370,150]]);f.lijn([[376,115],[389,30]],.12,1,1.1);f.lijn([[343,850],[375,690],[410,560],[440,430],[465,310],[483,200]]);f.lijn([[487,168],[491,100],[497,5]],.12,1,1.1);f.vlak([[341,672],[377,676],[342,840],[335,840]]);
    f.blokken(Array.from({length:7},(_,k)=>[240-k*.3,900+k*18]))}
  {const f=foto(10,-690,120);f.vlak([[502,400],[518,402],[526,316],[523,316]]);f.lijn([[522,318],[529,286]],.12);f.blokken(Array.from({length:14},(_,k)=>[409-k*.45,882+k*7.6]));f.blokken(Array.from({length:12},(_,k)=>[391-k*.3,897+k*7.6]))}
  // bushaltes: het fietspad loopt over het perron, met witte strepen aan begin en eind
  for(const[cx,cz,L]of[[-160,585,[[423,133],[382,441]]],[-133,425,[[612,408],[573,686]]]]){const f=foto(cx,cz,70);for(const[x,z]of L)f.streepjes([-12,-6,0,6,12].map(k=>[x+k,z]),-.17,1.8,.14)}
  // fietspaden langs de N314: korte streepjes in het midden
  for(const w2 of map.roads){if(w2.t!=='cycleway'||w2.g.length<20&&!/Emmerik/.test(w2.n))continue;let t=1;for(let i=1;i<w2.g.length;i++){const[a,b]=[w2.g[i-1],w2.g[i]],l=hyp(b[0]-a[0],b[1]-a[1]),h=Math.atan2(b[0]-a[0],b[1]-a[1]);for(;t<l;t+=2.75){const x=mix(a[0],b[0],t/l),z=mix(a[1],b[1],t/l),q=track.nearest(x,z);if(!q||Math.abs(q.lat)>24||!P[q.i].nw||hard.op(x,z)<0)continue;const m=map.vlak[hard.op(x,z)].m;if(m==='fiets')blok(x,z,h,.3,.1)}t-=l}}

  const net=(G)=>{const g=G.map(h=>h.map(p=>new T.Vector2(...p)));if(T.ShapeUtils.isClockWise(g[0]))g[0].reverse();g.slice(1).forEach(h=>{if(!T.ShapeUtils.isClockWise(h))h.reverse()});const pts=g.flat().map(q=>[q.x,q.y]),mid=new Map;let tri=T.ShapeUtils.triangulateShape(g[0],g.slice(1));
    const len=(a,b)=>hyp(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1]),half=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let m=mid.get(k);if(m===undefined){m=pts.length;pts.push([(pts[a][0]+pts[b][0])/2,(pts[a][1]+pts[b][1])/2]);mid.set(k,m)}return m};
    for(let n=0;n<9;n++){const o=[];let any=false;for(let[a,b,c]of tri){let ab=len(a,b),bc=len(b,c),ca=len(c,a);const m=Math.max(ab,bc,ca);if(m<2.3){o.push([a,b,c]);continue}any=true;if(bc===m)[a,b,c]=[b,c,a];else if(ca===m)[a,b,c]=[c,a,b];const h=half(a,b);o.push([a,h,c],[h,b,c])}tri=o;if(!any)break}return{pts,tri}};
  // ---- rood asfalt op de fietspaden in de bebouwde kom; zelfde driehoeken als het pad eronder ----
  const roodHier=(x,z)=>z>-643&&z<(x<-39-(z+303)*.133?-168:-303);
  for(const v of map.vlak){if(v.m!=='fiets'||!v.g[0].some(p=>roodHier(...p)))continue;const{pts,tri}=net(v.g);
    const y=pts.map(p=>laag(...p,.008));for(const D of tri){const c=[0,1].map(k=>D.reduce((s,i)=>s+pts[i][k],0)/3),q=track.nearest(...c);if(!roodHier(...c)||q&&!P[q.i].kp&&af(q)-q.W<.12)continue;const Q=D.map(i=>[pts[i][0],y[i],pts[i][1]]);if((Q[1][2]-Q[0][2])*(Q[2][0]-Q[0][0])-(Q[1][0]-Q[0][0])*(Q[2][2]-Q[0][2])<0)Q.reverse();vak(...c).r.poly(Q,Q.map(p=>[p[0]/1.6,p[2]/1.6]),[.62,.58,.56])}}

  // ---- geleiders, banden en het hart van de rotonde, een paar centimeter hoger dan de weg ----
  const BETON=[.34,.33,.305],STEEN=[.62,.5,.45];
  for(const v of map.rand||[]){const L=[];v.g.forEach((a,i)=>{const b=v.g[(i+1)%v.g.length],l=hyp(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/2));for(let k=0;k<n;k++)L.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])});let s=0;L.forEach((p,i)=>{const q=L[(i+1)%L.length];s+=p[0]*q[1]-q[0]*p[1]});if(s<0)L.reverse();
    const n=L.length,A=Math.abs(s)/2,O=L.reduce((t,p,i)=>{const q=L[(i+1)%n];return t+hyp(p[0]-q[0],p[1]-q[1])},0),br=2*A/O,hg=v.s==='kern'?.07:v.s==='groen'?.24:v.d<1.6?.03:.11,b0=.14,smal=br<.5;tel.band++;const m=vak(...L[0]),Y=L.map(p=>laag(...p,hg));
    // binnenlijn: elk punt naar binnen langs de halve hoek
    const In=L.map((p,i)=>{const a=L[(i+n-1)%n],c=L[(i+1)%n],e1=[p[0]-a[0],p[1]-a[1]],e2=[c[0]-p[0],c[1]-p[1]],l1=hyp(...e1)||1,l2=hyp(...e2)||1,x=-e1[1]/l1-e2[1]/l2,z=e1[0]/l1+e2[0]/l2,l=hyp(x,z)||1;return[p[0]+x/l*b0,p[1]+z/l*b0]});
    const top=(Q,c,M=m.k,uv)=>{const u=(Q[1][2]-Q[0][2])*(Q[2][0]-Q[0][0])-(Q[1][0]-Q[0][0])*(Q[2][2]-Q[0][2]);if(u<0)Q=[...Q].reverse();M.poly(Q,Q.map(p=>uv?[0,0]:[p[0]/1.2,p[2]/1.2]),c)};
    for(let i=0;i<n;i++){const j=(i+1)%n,a=L[i],b=L[j];m.v.poly([[b[0],Y[j]-hg-.12,b[1]],[a[0],Y[i]-hg-.12,a[1]],[a[0],Y[i],a[1]],[b[0],Y[j],b[1]]],U4,BETON.map(k=>k*.82));if(!smal)top([[a[0],Y[i],a[1]],[b[0],Y[j],b[1]],[In[j][0],Y[j],In[j][1]],[In[i][0],Y[i],In[i][1]]],BETON,m.v,1)}
    if(v.s==='groen'){const c=[0,1].map(k=>L.reduce((t,p)=>t+p[k],0)/n),y=laag(...c,.5);for(let i=0;i<n;i++){const j=(i+1)%n;top([[In[i][0],Y[i],In[i][1]],[In[j][0],Y[j],In[j][1]],[c[0],y,c[1]]],[.07,.055,.035],m.v,1)}
      // lage heesters en een gestileerd wit beeld, zoals op de foto
      for(let k=0;k<54;k++){const a=k*2.4,R=3.5*Math.sqrt((k+.5)/54),x=c[0]+Math.cos(a)*R,z=c[1]+Math.sin(a)*R,g=.7+r()*.6,q=.34+r()*.22;m.v.ball([x,y-.12-.05*R,z],q,q*.75,q,r()<.2?[.16*g,.1*g,.04*g]:[.06*g,.085*g,.03*g],7)}
      const f=F(c[0]+.7,c[1]+1.3,.4,y);buis(f,[0,0,-.2],[0,0,2.5],.09,WIT,8,.06);for(let k=0;k<5;k++){const a=k*1.2566+.3;buis(f,[0,0,2.5],[.25,Math.cos(a)*1.25,2.5+Math.sin(a)*1.25],.055,WIT,6,.1)}for(const[a,b]of[[-1.6,1.9],[.8,2.6],[-2.2,-1]]){buis(f,[a,b,-.3],[a+.25,b,1.15],.05,WIT,6,.03);buis(f,[a+.25,b,1.15],[a-.5,b+.2,1.35],.05,WIT,6,.02)}solid(c[0],c[1],2.7);continue}
    const{pts,tri}=net([v.gat||smal?L:In,...(v.gat?[v.gat]:[])]),yy=pts.map(p=>laag(...p,hg));for(const t of tri)top(t.map(i=>[pts[i][0],yy[i],pts[i][1]]),smal?BETON:STEEN,smal?m.v:m.k,smal)}

  // ---- borden ----
  const[bc,g]=canvas(1024);{const cel=(n,fn)=>{g.save();g.translate((n&3)*256,(n>>2)*256);fn();g.restore()},rond=(k,R)=>{g.fillStyle=k;g.beginPath();g.arc(128,128,R,0,7);g.fill()},tekst=(s,x,y,z,k,al='center')=>{g.fillStyle=k;g.font=`bold ${z}px Arial`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)},BL='#0b4a9e',W2='#f2f1ec';
    cel(0,()=>{rond(W2,124);rond(BL,117);g.strokeStyle=g.fillStyle=W2;g.lineWidth=17;for(let k=0;k<3;k++){g.save();g.translate(128,128);g.rotate(k*2.094);g.beginPath();g.arc(0,0,66,.25,1.65);g.stroke();g.translate(66*Math.cos(.2),66*Math.sin(.2));g.rotate(.1);g.beginPath();g.moveTo(-28,8);g.lineTo(28,8);g.lineTo(0,-30);g.fill();g.restore()}});
    cel(1,()=>{rond(W2,124);rond(BL,117);g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle=W2;g.fillRect(-82,-13,96,26);g.beginPath();g.moveTo(6,-50);g.lineTo(84,0);g.lineTo(6,50);g.fill()});
    cel(2,()=>{g.fillStyle='#b3121b';g.beginPath();g.moveTo(6,22);g.lineTo(250,22);g.lineTo(128,238);g.fill();g.fillStyle=W2;g.beginPath();g.moveTo(52,49);g.lineTo(204,49);g.lineTo(128,184);g.fill()});
    cel(3,()=>{g.fillStyle='#0a5c33';g.fillRect(0,0,256,256);g.strokeStyle=W2;g.lineWidth=8;g.strokeRect(8,8,240,240);tekst('N314',128,132,86,W2)});
    // breed: 512 x 128
    const br=(n,fn)=>{g.save();g.translate((n&1)*512,256+(n>>1)*128);fn();g.restore()};
    for(const n of[0,1])br(n,()=>{g.fillStyle=W2;g.fillRect(0,0,512,128);g.fillStyle=BL;g.fillRect(7,7,498,114);tekst('Toldijk',256,68,78,W2);if(n){g.strokeStyle='#c01a20';g.lineWidth=15;g.beginPath();g.moveTo(12,118);g.lineTo(500,10);g.stroke()}});
    br(2,()=>{g.fillStyle='#fff';g.fillRect(0,0,512,128);g.fillStyle='#b3121b';for(let k=0;k<4;k++){const x=34+k*122;g.beginPath();g.moveTo(x,8);g.lineTo(x+42,8);g.lineTo(x+92,64);g.lineTo(x+42,120);g.lineTo(x,120);g.lineTo(x+50,64);g.fill()}});
    br(3,()=>{g.fillStyle=W2;g.fillRect(0,0,512,128);g.fillStyle=BL;g.fillRect(6,6,500,116);tekst('Zutphen',224,68,66,W2);g.save();g.translate(440,66);g.fillStyle=W2;g.fillRect(-8,-24,16,68);g.beginPath();g.moveTo(-32,-16);g.lineTo(32,-16);g.lineTo(0,-50);g.fill();g.restore()})}
  const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;bt.anisotropy=8;const C=n=>[(n&3)*256+1,(n>>2)*256+1,(n&3)*256+255,(n>>2)*256+255],BR=n=>[(n&1)*512+1,257+(n>>1)*128,(n&1)*512+511,383+(n>>1)*128];
  // f kijkt met de weggebruiker mee, het bord kijkt terug; achterkant grijs
  const plaat=(f,b,u,w2,h,U,rondje)=>{const[x,y,X,Y]=U.map(v=>v/1024),q=e=>[f.p(e,b-w2/2,u-h/2),f.p(e,b+w2/2,u-h/2),f.p(e,b+w2/2,u+h/2),f.p(e,b-w2/2,u+h/2)];f.m.s.poly(q(-.05),[[x,1-Y],[X,1-Y],[X,1-y],[x,1-y]],[1,1,1]);if(rondje){for(let k=0;k<12;k++){const a=k*.5236,c=a+.5236,R=w2*.485;f.m.v.poly([f.p(-.043,b,u),f.p(-.043,b+Math.cos(c)*R,u+Math.sin(c)*R),f.p(-.043,b+Math.cos(a)*R,u+Math.sin(a)*R)],[[0,0],[1,0],[0,1]],[.3,.31,.31])}}else if(rondje!==0)f.m.v.poly(q(-.043).reverse(),U4,[.3,.31,.31])};
  const paal=(f,h,b=0,R=.036)=>{buis(f,[0,b,-.35],[0,b,h],R,GAL,8);const q=f.p(0,b),e=track.nearest(q[0],q[2]);/* vlak naast de rijlijn: buigpaal, geen botsing */if(!e||Math.abs(e.lat)>2.4)solid(q[0],q[2],.12)};
  // geleiderpalen met geel vlak en pijl; [x, z, rijrichting]
  for(const[x,z,h]of[[-33.1,-354.3,NO+.12],[-25.6,-414.7,ZU+.1],[-53.4,-395.1,OO-.15],[5,-657.6,NO-.1],[10.8,-697.6,ZU]]){const f=F(x,z,h),bk=boek([f.m.v,f.m.s]);paal(f,1.95);plaat(f,0,1.68,.6,.6,C(1),1);doos(f,-.02,0,.35,.05,.32,.85,[.85,.62,.03]);bk([0].map(b=>{const q=f.p(0,b);return[q[0],q[2]]}));tel.paal++}
  // hart van de rotonde: rotondebord met bochtschild voor wie eraan komt
  for(const[x,z,h]of[[-29.2,-379.2,NO+.1],[-30.6,-389.9,ZU+.1],[-34.3,-385,OO]]){const f=F(x,z,h),bk=boek([f.m.v,f.m.s]);for(const b of[-.8,.8])paal(f,1.35,b);plaat(f,0,1.05,2,.5,BR(2));paal(f,2.35);plaat(f,0,2.05,.64,.64,C(0),1);bk([-.8,0,.8].map(b=>{const q=f.p(0,b);return[q[0],q[2]]}));tel.paal++}
  for(const[x,z,h]of[[-24.7,-363.9,NO],[-36.9,-409,ZU],[-52,-401.8,OO],[-9.8,-378.6,WE-.4]]){const f=F(x,z,h),bk=boek([f.m.v,f.m.s]);paal(f,2.75);plaat(f,0,2.35,.8,.72,C(2),0);bk([0].map(b=>{const q=f.p(0,b);return[q[0],q[2]]}));tel.paal++}
  {const f=F(-18.4,-401,NO+.1),bk=boek([f.m.v,f.m.s]);for(const b of[-.8,.8])paal(f,2.5,b,.045);plaat(f,0,2.15,2.1,.525,BR(3));bk([-.8,.8].map(b=>{const q=f.p(0,b);return[q[0],q[2]]}));}
  // komborden aan de overkant van de weg en het einde van de kom
  const kb=(x,z,h,n,extra)=>{const f=F(x,z,h),bk=boek([f.m.v,f.m.s]);for(const b of[-.62,.62])paal(f,2.55,b);plaat(f,0,2.2,1.72,.43,BR(n));bk([-.62,.62].map(b=>{const q=f.p(0,b);return[q[0],q[2]]}));tel.paal++};
  {const s=P[1131].h,n=P[1416].h,[a,b]=off(1131,-6.1),[c,d]=off(1417,7.2),[e,k]=off(1417,-8.9);kb(a,b,s+Math.PI,1);kb(c,d,n,1);kb(e,k,n+Math.PI,0)}

  // ---- bermplanken en reflectorpalen buiten de kom, om de 50 m; om de 100 m een wegnummerbordje ----
  {const[n0,n1]=map.provinciaal,[d0,d1]=map.dorp;for(let i=n0+12;i<n1-10;i+=25){if(i>d0-10&&i<d1+10||P[i].kp)continue;for(const s of[-1,1]){let j=i,x,z,ok=false;for(let k=0;k<9&&!ok;k++){j=i+(k&1?-1:1)*(k+1>>1);[x,z]=off(j,s*(P[j].W+1.35));ok=!P[j].kp&&![[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].some(o=>hard.op(x+o[0],z+o[1])>=0)&&!w.hit(x,z,.35)}if(!ok)continue;const f=F(x,z,P[j].h);
        doos(f,0,0,-.25,.055,.12,1.2,[.8,.8,.77]);doos(f,0,0,.62,.058,.123,.24,[.035,.035,.04]);for(const e of[-1,1])doos(f,e*.03,0,.67,.006,.055,.14,e*s<0?[.95,.05,.03]:[.92,.92,.9]);if(s>0&&(i-n0-12)%50===0)plaat(F(x,z,P[j].h),0,1.1,.26,.26,C(3));solid(x,z,.07);tel.paal++}}}

  // ---- samenvoegen ----
  const ruis=(steen)=>{const[c,k]=canvas(256),q=rng(steen?8:7);k.fillStyle=steen?'#a29089':'#9c857c';k.fillRect(0,0,256,256);if(steen)for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const v=.82+q()*.3;k.fillStyle=`rgb(${156*v},${130*v},${121*v})`;k.fillRect(x*32+(y&1)*16+1,y*16+1,30,14)}for(let n=0;n<7000;n++){const v=q();k.fillStyle=v<.5?'rgba(40,22,16,.2)':'rgba(225,190,172,.17)';k.fillRect(q()*256,q()*256,1+q()*2,1+q()*2)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
  const std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:.8,...o}),po=(a,b)=>({polygonOffset:true,polygonOffsetFactor:a,polygonOffsetUnits:b});
  const mats={v:std({side:T.DoubleSide,roughness:.7}),s:std({map:bt,alphaTest:.5,roughness:.45}),p:std({side:T.DoubleSide,roughness:.85,...po(-5,-10)}),r:std({map:ruis(0),roughness:.92,...po(-2,-5)}),k:std({map:ruis(1),roughness:.88,...po(-1,-2)}),w:std({side:T.DoubleSide,roughness:.6})},VER={v:380,s:420,p:360,r:620,k:520,w:210},stukken=[],groep=new T.Group;groep.name='dorp-details';let tri=0;
  for(const b of bak.values())for(const k in mats){if(!b[k].i.length)continue;const m=b[k].mesh=new T.Mesh(b[k].geo(T),mats[k]);m.castShadow=k==='v'||k==='s';m.receiveShadow=true;m.renderOrder=k==='p'?3:k==='r'?2.8:0;m.matrixAutoUpdate=false;m.userData={x:b.x,z:b.z,ver:VER[k]};if(k==='p'||k==='r'){const n=m.geometry.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)}groep.add(m);stukken.push(m);tri+=b[k].i.length/3}
  scene.add(groep);
  let LV=1,over=false,lx=1e9,lz=0;const nat0=Object.entries(mats).map(([k,m])=>[k,m,m.roughness,m.color.clone()]);
  const ververs=c=>{lx=c.x;lz=c.z;for(const m of stukken)m.visible=over||hyp(c.x-m.userData.x,c.z-m.userData.z)<m.userData.ver*LV};
  const hit=(x,z,R)=>{const a=w.hit(x,z,R);let best=a,bd=a?R+a.r-hyp(x-a.x,z-a.z):0;for(let i=(x>>3)-1;i<=(x>>3)+1;i++)for(let j=(z>>3)-1;j<=(z>>3)+1;j++)for(const q of grid.get(i+','+j)||[]){const d=R+q[2]-hyp(x-q[0],z-q[1]);if(d>bd){bd=d;best={x:q[0],z:q[1],r:q[2]}}}return best};
  return{...w,hit,pas:M=>{let n=w.pas(M);for(const g of grid.values())for(let k=g.length-1;k>=0;k--){const q=M.get(g[k].map(v=>v.toFixed(2)).join());if(!q)continue;n++;if(q.length)[g[k][0],g[k][1]]=q;else g.splice(k,1)}return n},vast:()=>w.vast().concat([...grid.values()].flat(2)),update(t,cam){w.update(t,cam);if(hyp(cam.x-lx,cam.z-lz)>4.5)ververs(cam)},overzicht(v){w.overzicht(v);if(v!==over){over=v;lx=1e9}},quality(q){w.quality(q);LV=[.55,.8,1][q];lx=1e9},nat(v){w.nat(v);for(const[k,m,ro,c]of nat0)if(k==='p'||k==='r'||k==='k'){m.roughness=v?.3:ro;m.color.copy(c).multiplyScalar(v?.55:1)}},stats:{...w.stats,extra:{...tel,driehoeken:tri,ms:Math.round(performance.now()-t0)}}}}
