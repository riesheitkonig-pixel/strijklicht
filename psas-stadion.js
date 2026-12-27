// Stadion rond "Psies Psas": ring van tribunes met dak, schermen, lichtmasten, vlaggen, publiek en een luchtschip. Alles eigen ontwerp, texturen getekend.
// x = oost, z = zuid, y = omhoog. De plattegrond is een afgeronde rechthoek om de baan heen; u telt vakken van ongeveer 8 m met de klok mee,
// d = meters naar buiten vanaf de binnenmuur, hoogtes zijn boven het veld (y0). Voor wie op het veld naar buiten kijkt loopt u van links naar rechts.
const PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const maal=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
// kleuren (lineair)
const WIT=[.8,.83,.86],LICHTGRIJS=[.52,.56,.6],GRIJS=[.3,.33,.37],DONKER=[.045,.055,.075],TURQ=[.015,.36,.46],KORAAL=[.86,.15,.07],ZON=[.95,.55,.04],NACHT=[.03,.07,.2],STAAL=[.42,.45,.49];
// doorsnede van de tribune
const ONDER={d:2,y:4,n:20,diep:1.6,op:.8},BOVEN={d:34,y:28,n:18,diep:1.7,op:1.15},ACHTER=BOVEN.d+BOVEN.n*BOVEN.diep,TOP=BOVEN.y+BOVEN.n*BOVEN.op,DAK=[[28,57],[36,58.4],[62,62],[80,56]],GEVEL=80;
const FONT='"Arial Black","Segoe UI Black",Arial,sans-serif';

// verzamelt vlakken met kleur per hoek; `naar` is de kant waar het vlak naartoe kijkt
class Vorm{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  vier(Q,kl,naar,uv){const[a,b,,d]=Q,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1,om=n[0]*naar[0]+n[1]*naar[1]+n[2]*naar[2]<0;n=maal(n,(om?-1:1)/l);
    const s=this.p.length/3,per=Array.isArray(kl[0]);for(let k=0;k<4;k++){const c=per?kl[k]:kl;this.p.push(...Q[k]);this.n.push(...n);this.u.push(...(uv?uv[k]:[0,0]));this.c.push(...c)}this.i.push(...(om?[s,s+2,s+1,s,s+3,s+2]:[s,s+1,s+2,s,s+2,s+3]))}
  // balk van A naar Z; b = breedte dwars (vlak), h = hoogte van de doorsnede
  balk(A,Z,b,h,kl,b2=b,h2=h){const v=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]],l=Math.hypot(...v)||1,D=maal(v,1/l);let r=Math.abs(D[1])>.97?[1,0,0]:[D[2],0,-D[0]];r=maal(r,1/Math.hypot(...r));const w=[D[1]*r[2]-D[2]*r[1],D[2]*r[0]-D[0]*r[2],D[0]*r[1]-D[1]*r[0]];
    const H=(P,bb,hh)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[0,1,2].map(k=>P[k]+r[k]*i*bb/2+w[k]*j*hh/2)),q=H(A,b,h),t=H(Z,b2,h2),K=[maal(w,-1),r,w,maal(r,-1)];
    for(let i=0;i<4;i++){const j=(i+1)%4;this.vier([q[i],q[j],t[j],t[i]],kl,K[i])}this.vier(q,kl,maal(D,-1));this.vier(t,kl,D)}
  geo(T){const g=new T.BufferGeometry;for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(this.i);return g}}

// ---- plattegrond: ruim om de baan, tot waar het land vlak is ----
function maakVak(track){const{P}=track,land=track.terrein||track.hoogte;let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(const p of P){const e=p.E||p.W||8;bx0=Math.min(bx0,p.x-e);bx1=Math.max(bx1,p.x+e);bz0=Math.min(bz0,p.z-e);bz1=Math.max(bz1,p.z+e)}
  let vak;for(let m=64;m<=120;m+=4){const a=(bx1-bx0)/2+m,b=(bz1-bz0)/2+m,R=Math.min(a,b)*.58,x=(bx0+bx1)/2,z=(bz0+bz1)/2,A=a-R,C=b-R;
    // afstand tot de binnenmuur, + = buiten; met de richting naar buiten
    const maat=(px,pz)=>{const dx=px-x,dz=pz-z,qx=Math.abs(dx)-A,qz=Math.abs(dz)-C,sx=Math.sign(dx)||1,sz=Math.sign(dz)||1;if(qx>0&&qz>0){const l=Math.hypot(qx,qz);return{d:l-R,nx:qx/l*sx,nz:qz/l*sz}}return qx>qz?{d:qx-R,nx:sx,nz:0}:{d:qz-R,nx:0,nz:sz}};
    const vier=v=>Math.max(4,Math.round(v/32)*4),D=[];let u=0;const stuk=(o)=>{o.u=u;u+=o.n;D.push(o)};
    for(let k=0;k<4;k++){const f=k*PI/2,L=2*(k%2?C:A),sx=[-1,1,1,-1][k],sz=[-1,-1,1,1][k],n=[Math.sin(f),-Math.cos(f)];stuk({x:x+sx*A+n[0]*R,z:z+sz*C+n[1]*R,f,L,n:vier(L)});const kx=[1,1,-1,-1][k],kz=[-1,1,1,-1][k];stuk({x:x+kx*A,z:z+kz*C,f,R,n:vier(R*PI/2)})}
    const U=u,deel=v=>{v=(v%U+U)%U;return D.find(s=>v<s.u+s.n)||D[7]};
    // [x, z, buiten x, buiten z, meters per vak]
    const plek=(v,d)=>{v=(v%U+U)%U;const s=deel(v),t=(v-s.u)/s.n;if(s.R){const f=s.f+t*PI/2,q=s.R+d,c=Math.sin(f),e=-Math.cos(f);return[s.x+c*q,s.z+e*q,c,e,q*PI/2/s.n]}const c=Math.sin(s.f),e=-Math.cos(s.f);return[s.x+Math.cos(s.f)*t*s.L+c*d,s.z+Math.sin(s.f)*t*s.L+e*d,c,e,s.L/s.n]};
    let lo=1e9,hi=-1e9,som=0,n=0;for(let i=0;i<U;i++)for(const d of[-14,0]){const[px,pz]=plek(i,d),y=land(px,pz);lo=Math.min(lo,y);hi=Math.max(hi,y);som+=y;n++}
    let ruim=1e9;for(const p of P)ruim=Math.min(ruim,-maat(p.x,p.z).d-(p.E||p.W||8));
    vak={x,z,a,b,R,U,D,plek,deel,maat,y0:som/n,vlak:hi-lo,ruim,marge:m};if(vak.vlak<.3&&ruim>=48)break}
  return vak}

// ---- getekende platen ----
function plaat(T,b,h,teken,{herhaal=true,ani=8,srgb=true}={}){const c=document.createElement('canvas');c.width=b;c.height=h;teken(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);if(herhaal)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=ani;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const woord=(g,t,x,y,px,kleur,b,schuin='italic ')=>{g.font=`${schuin}900 ${px}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=kleur;g.fillText(t,x,y,b)};
const pijlen=(g,x,y,b,h,n,kleur)=>{g.fillStyle=kleur;const s=b/n;for(let i=0;i<n;i++){const a=x+i*s;g.beginPath();g.moveTo(a,y);g.lineTo(a+s*.45,y);g.lineTo(a+s*.95,y+h/2);g.lineTo(a+s*.45,y+h);g.lineTo(a,y+h);g.lineTo(a+s*.5,y+h/2);g.fill()}};
// een vak van 8 m: links het trappetje, daarna kuipstoelen. Onderste helft = zitting, bovenste helft = voorkant van de rij
const tekenStoelen=(g,b,h)=>{g.fillStyle='#8f969c';g.fillRect(0,0,b,h);const tr=b*.13;g.fillStyle='#f2f2ee';g.fillRect(0,0,tr,h);g.fillStyle='#b9bdbf';g.fillRect(0,h*.46,tr,h*.05);g.fillRect(0,h*.95,tr,h*.05);const n=14,s=(b-tr)/n;for(let i=0;i<n;i++){const x=tr+i*s+s*.1,w=s*.8;g.fillStyle='#fff';g.fillRect(x,h*.03,w,h*.36);g.fillStyle='#d5d9dc';g.fillRect(x,h*.33,w,h*.07);g.fillStyle='#fff';g.fillRect(x,h*.6,w,h*.3);g.fillStyle='#e3e6e8';g.fillRect(x+w*.1,h*.64,w*.8,h*.16)}};
// vier stroken met elk negen toeschouwers van voren
const HUID=['#f0c8a4','#dca57c','#b97a50','#8a5636','#5e3a26'],HAAR=['#241a14','#4a3020','#8a6030','#d0a860','#6a6a6a','#101014'],SHIRT=['#12a5b8','#f0563a','#ffffff','#ffc02a','#28407e','#e8e8ea','#38b06a','#d83a62','#5f6b7a','#0f7f96'];
const tekenPubliek=(g,b,h)=>{const r=rng(71),k=a=>a[r()*a.length|0],H=h/4;g.clearRect(0,0,b,h);for(let v=0;v<4;v++)for(let i=0;i<9;i++){const m=(i+.5+(r()-.5)*.25)*b/9,y=(v+1)*H,s=H*(.86+r()*.12),sh=k(SHIRT),hu=k(HUID),B=b/9*.62,hoofd=y-s*.82;
  g.fillStyle='#2c3444';g.fillRect(m-B*.42,y-s*.2,B*.84,s*.2);g.fillStyle=sh;g.beginPath();g.moveTo(m-B*.5,y-s*.14);g.lineTo(m-B*.5,y-s*.56);g.quadraticCurveTo(m-B*.46,y-s*.67,m,y-s*.68);g.quadraticCurveTo(m+B*.46,y-s*.67,m+B*.5,y-s*.56);g.lineTo(m+B*.5,y-s*.14);g.fill();
  g.lineCap='round';g.lineWidth=B*.2;const arm=r();for(const z of[-1,1]){g.strokeStyle=sh;g.beginPath();g.moveTo(m+z*B*.42,y-s*.58);if(arm<.36){g.lineTo(m+z*B*.66,y-s*.78);g.stroke();g.strokeStyle=hu;g.beginPath();g.moveTo(m+z*B*.66,y-s*.78);g.lineTo(m+z*B*.58,y-s*.96)}else{g.lineTo(m+z*B*.56,y-s*.34);g.stroke();g.strokeStyle=hu;g.beginPath();g.moveTo(m+z*B*.56,y-s*.34);g.lineTo(m+z*B*.2,y-s*.3)}g.stroke()}
  if(r()<.25){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(m-B*.5,y-s*.48,B,s*.08)}
  g.fillStyle=hu;g.fillRect(m-B*.11,hoofd,B*.22,s*.18);g.beginPath();g.ellipse(m,hoofd,B*.27,s*.125,0,0,7);g.fill();g.fillStyle=r()<.3?k(SHIRT):k(HAAR);g.beginPath();g.ellipse(m,hoofd-s*.035,B*.29,s*.11,0,PI,2*PI);g.fill()}};
const tekenMuur=(g,b,h)=>{g.fillStyle='#f4f6f7';g.fillRect(0,0,b,h);g.fillStyle='#0f8fa3';g.fillRect(0,h*.88,b,h*.12);const q=b/4;g.fillStyle='#0f8fa3';g.fillRect(0,0,q,h);woord(g,'PSIES PSAS',q*.5,h*.46,h*.52,'#fff',q*.86);pijlen(g,q*1.1,h*.2,q*.8,h*.5,6,'#f0563a');g.fillStyle='#1b2a55';g.fillRect(q*2,0,q,h);woord(g,'VOL GAS',q*2.5,h*.46,h*.56,'#ffc02a',q*.8);pijlen(g,q*3.1,h*.2,q*.8,h*.5,6,'#0f8fa3');g.fillStyle='rgba(20,30,50,.35)';for(let i=0;i<8;i++)g.fillRect(i*b/8,0,3,h)};
const tekenBand=(g,b,h)=>{g.fillStyle='#071426';g.fillRect(0,0,b,h);woord(g,'PSIES PSAS',b*.16,h*.54,h*.74,'#35e0f0',b*.28);pijlen(g,b*.33,h*.2,b*.14,h*.6,5,'#ff6a45');woord(g,'HOU HEM ERIN',b*.65,h*.54,h*.74,'#ffffff',b*.3);pijlen(g,b*.83,h*.2,b*.14,h*.6,5,'#ffc02a')};
// vier beelden onder elkaar voor de grote schermen
const tekenScherm=(g,b,h)=>{const H=h/4,vlak=(i,a,c)=>{const v=g.createLinearGradient(0,i*H,b,(i+1)*H);v.addColorStop(0,a);v.addColorStop(1,c);g.fillStyle=v;g.fillRect(0,i*H,b,H)};
  vlak(0,'#0b7f98','#0a2a5c');g.fillStyle='rgba(255,255,255,.12)';for(let i=-2;i<9;i++){g.beginPath();g.moveTo(i*b/7,H);g.lineTo(i*b/7+H*.8,0);g.lineTo(i*b/7+H*.8+b*.05,0);g.lineTo(i*b/7+b*.05,H);g.fill()}woord(g,'PSIES',b*.5,H*.32,H*.4,'#fff',b*.8);woord(g,'PSAS',b*.5,H*.72,H*.4,'#ffc02a',b*.8);
  vlak(1,'#f0563a','#b01f3c');pijlen(g,b*.06,H*1.12,b*.88,H*.2,8,'rgba(255,255,255,.85)');woord(g,'VOL GAS',b*.5,H*1.56,H*.36,'#fff',b*.86);pijlen(g,b*.06,H*1.78,b*.88,H*.12,12,'rgba(255,255,255,.5)');
  // eigen beeldje: autootje dat over een gat springt
  vlak(2,'#59c4ee','#d8f3ff');g.fillStyle='#ffd24a';g.beginPath();g.arc(b*.82,H*2.24,H*.12,0,7);g.fill();g.fillStyle='#3da04a';g.fillRect(0,H*2.84,b,H*.16);g.fillStyle='#454d58';g.beginPath();g.moveTo(0,H*2.86);g.lineTo(0,H*2.72);g.lineTo(b*.3,H*2.6);g.lineTo(b*.3,H*2.86);g.fill();g.fillRect(b*.68,H*2.66,b*.32,H*.2);g.save();g.translate(b*.5,H*2.42);g.rotate(-.08);g.fillStyle='#f0563a';g.fillRect(-b*.085,-H*.05,b*.17,H*.1);g.beginPath();g.moveTo(-b*.055,-H*.05);g.lineTo(-b*.03,-H*.13);g.lineTo(b*.03,-H*.13);g.lineTo(b*.055,-H*.05);g.fill();g.fillStyle='#1a2030';for(const x of[-.05,.05]){g.beginPath();g.arc(b*x,H*.05,H*.05,0,7);g.fill()}g.restore();
  vlak(3,'#16224a','#0b7f98');for(let y=0;y<4;y++)for(let x=0;x<16;x++)if((x+y)%2){g.fillStyle=y<2?'#fff':'#fff';g.fillRect(x*b/16,H*(3+(y<2?y*.09:.82+(y-2)*.09)),b/16,H*.09)}woord(g,'GEEN GAS TERUG',b*.5,H*3.5,H*.3,'#fff',b*.9);
  // beeldpunten
  g.fillStyle='rgba(0,0,0,.13)';for(let x=0;x<b;x+=8)g.fillRect(x,0,2,h);for(let y=0;y<h;y+=8)g.fillRect(0,y,b,2)};
/** Het gras zelf ligt in psas-wereld.js. `vak` in het resultaat geeft de binnenmaat (x, z, a, b, R, maat(x,z)). */
export function bouwStadion({T,renderer,root,track}){
  const vak=maakVak(track),{U,plek,y0}=vak,r=rng(4807),groep=new T.Group;groep.name='psas-stadion';root.add(groep);let ani=8;try{ani=Math.min(8,+renderer.capabilities.getMaxAnisotropy()||8)}catch{}
  const tijd={value:0},pt=(u,d,y)=>{const q=plek(u,d);return[q[0],y0+y,q[1]]},uit=u=>{const q=plek(u,0);return[q[2],0,q[3]]},op=[0,1,0],neer=[0,-1,0];
  const bouw=new Vorm,stoel=new Vorm,dak=new Vorm,glas=new Vorm,muur=new Vorm,band=new Vorm,scherm=new Vorm,lamp=new Vorm,plein=new Vorm;
  // midden van elke rechte kant: acht vakken zonder bovenring, daar hangt het scherm
  const open=new Uint8Array(U),KIER=8,midden=[];for(const s of vak.D)if(!s.R){const m=s.u+s.n/2,k=Math.min(KIER,s.n-4);midden.push({u:m,k});for(let i=m-k/2;i<m+k/2;i++)open[i]=1}
  // strook tussen twee punten van de doorsnede, van vak u tot u+1; naar = [naar buiten, omhoog]
  const strook=(B,u,A,Z,kl,naar,uv,kl2=kl)=>{const n=uit(u+.5);B.vier([pt(u,...A),pt(u+1,...A),pt(u+1,...Z),pt(u,...Z)],[kl,kl,kl2,kl2],[n[0]*naar[0],naar[1],n[2]*naar[0]],uv)};
  const STL=[TURQ,WIT,KORAAL,TURQ,ZON,WIT],stoelkleur=(u,j,ring)=>{const s=vak.deel(u),v=u-s.u-s.n/2+.5;return STL[Math.floor(Math.abs(v)*.34+(ring?j*.16:-j*.13)+40)%STL.length]};
  const rijen=(ring,u,f0,f1)=>{for(let j=0;j<ring.n;j++){const d=ring.d+j*ring.diep,y=ring.y+j*ring.op,t=j/ring.n,k=maal(stoelkleur(u,j,ring===BOVEN),mix(f0,f1,t*t));
    strook(stoel,u,[d,y-ring.op],[d,y],k,[-1,0],[[0,0],[1,0],[1,.5],[0,.5]]);strook(stoel,u,[d,y],[d+ring.diep,y],k,[0,1],[[0,.5],[1,.5],[1,1],[0,1]])}};
  for(let u=0;u<U;u++){const om=u%2;
    // binnenmuur met reling, en een pad van licht beton ervoor
    const v=[[u/4,0],[(u+1)/4,0],[(u+1)/4,1],[u/4,1]];strook(bouw,u,[0,-3],[0,0],GRIJS,[-1,0]);strook(muur,u,[0,0],[0,3.4],[1,1,1],[-1,0],v);strook(bouw,u,[0,3.4],[2,3.4],WIT,[0,1]);bouw.balk(pt(u,.3,4.4),pt(u+1,.3,4.4),.12,.12,STAAL);bouw.balk(pt(u,.3,3.4),pt(u,.3,4.4),.1,.1,STAAL);
    strook(plein,u,[-14,.04],[-13.2,.04],TURQ,[0,1]);strook(plein,u,[-13.2,.04],[-1.2,.04],om?[.5,.52,.54]:[.55,.57,.59],[0,1]);strook(plein,u,[-1.2,.04],[0,.04],om?KORAAL:WIT,[0,1]);
    rijen(ONDER,u,1,.5);
    // rondgang met glazen zalen onder de bovenring
    const d1=ONDER.d+ONDER.n*ONDER.diep,y1=ONDER.y+(ONDER.n-1)*ONDER.op;strook(bouw,u,[d1,y1],[d1+3,y1],maal(LICHTGRIJS,.6),[0,1]);strook(glas,u,[d1+3,y1],[d1+3,25.4],[.1,.2,.27],[-1,0],undefined,[.2,.36,.45]);bouw.balk(pt(u,d1+2.9,y1),pt(u,d1+2.9,25.4),.25,.25,WIT);
    strook(bouw,u,[32.8,25.4],[d1+3,25.4],maal(GRIJS,.7),[0,-1]);strook(bouw,u,[32.8,25.4],[32.8,25.9],WIT,[-1,0]);strook(band,u,[32.8,25.9],[32.8,27.9],[1,1,1],[-1,0],[[u/4,0],[(u+1)/4,0],[(u+1)/4,1],[u/4,1]]);strook(bouw,u,[32.8,27.9],[32.8,28.6],WIT,[-1,0]);strook(bouw,u,[32.8,28.6],[33.1,28.6],WIT,[0,1]);strook(bouw,u,[33.1,28.6],[33.1,27],LICHTGRIJS,[1,0]);
    if(open[u])strook(bouw,u,[33.1,27],[ACHTER,27],LICHTGRIJS,[0,1]);else{strook(bouw,u,[33.1,BOVEN.y-BOVEN.op],[34,BOVEN.y-BOVEN.op],LICHTGRIJS,[0,1]);rijen(BOVEN,u,1,.62)}
    // achterwand met een lichtspleet onder het dak
    strook(bouw,u,[ACHTER,open[u]?27:TOP-1.2],[ACHTER,55],om?maal(WIT,.72):maal(WIT,.62),[-1,0]);strook(glas,u,[ACHTER,55],[ACHTER,61.4],[.3,.5,.6],[-1,0]);
    // dak: heldere voorrand, wit doek, gekleurde randlijst
    strook(bouw,u,[DAK[0][0],55.6],DAK[0],u%8<4?TURQ:WIT,[-1,0]);strook(glas,u,DAK[0],DAK[1],[.5,.72,.8],[0,1]);strook(glas,u,DAK[0],DAK[1],[.55,.75,.82],[0,-1]);for(let k=1;k<3;k++){const c=om?WIT:maal(WIT,.94);strook(dak,u,DAK[k],DAK[k+1],c,[.1,1])}strook(dak,u,[36,58.2],[ACHTER,61.4],maal(WIT,.8),[0,-1],undefined,maal(WIT,.6));
    // gevel buiten: verticale platen boven een glazen onderkant, met een breed voetpad
    strook(glas,u,[GEVEL-4,0],[GEVEL-4,9],[.12,.22,.28],[1,0]);strook(bouw,u,[GEVEL-4,9],[GEVEL,9],maal(GRIJS,.8),[0,-1]);const g=(u*7+3)%11,gk=g===0?KORAAL:g===4?ZON:g%3===0?TURQ:g%2?WIT:maal(WIT,.86);strook(bouw,u,[GEVEL,9],DAK[3],gk,[1,0]);strook(plein,u,[GEVEL-4,.04],[GEVEL+18,.04],om?[.5,.52,.54]:[.55,.57,.59],[0,1])}
  // zijwanden waar de bovenring ophoudt
  for(let u=0;u<U;u++)if(open[u]!==open[(u+1)%U]){const v=u+1,[x,z]=plek(v-.5,0),[X,Z]=plek(v+.5,0),s=open[u]?-1:1,n=[(X-x)*s,0,(Z-z)*s];bouw.vier([pt(v,33.1,27),pt(v,ACHTER,27),pt(v,ACHTER,TOP+1),pt(v,33.1,28.8)],maal(WIT,.8),n);bouw.balk(pt(v,33.1,28.9),pt(v,ACHTER,TOP+1.1),.5,.5,KORAAL)}
  // ---- spanten: witte bogen over het dak tot op de grond ----
  for(let u=0;u<U;u+=4){const K=[[27,57.6,1],[36,60.4,2],[62,64.6,2.8],[82,58,2.6],[85,24,2],[87,-1,1.6]];for(let k=0;k<5;k++)bouw.balk(pt(u,K[k][0],K[k][1]),pt(u,K[k+1][0],K[k+1][1]),1,K[k][2],WIT,1,K[k+1][2]);
    if(!open[u]&&!open[(u+U-1)%U])bouw.balk(pt(u,ACHTER-.6,TOP),pt(u,46,59.4),.5,.5,LICHTGRIJS);
    // lampen onder de dakrand
    lamp.balk(pt(u+1.4,30,56.2),pt(u+2.6,30,56.2),1.1,.5,[1,1,1])}
  // ---- hangende doeken tussen de spanten ----
  for(let u=2;u<U;u+=8)if(!open[u]&&!open[u-1]){const n=uit(u),k=[TURQ,KORAAL,ZON,NACHT][(u>>3)%4],q=(e,y)=>{const m=plek(u,29)[4];return pt(u+e/m,29,y)};for(const s of[-1,1])bouw.vier([q(-1.9,55.6),q(1.9,55.6),q(1.9,45.5),q(-1.9,47.2)],[k,k,maal(k,.8),maal(k,.8)],[n[0]*s,0,n[2]*s]);bouw.balk(q(-2.1,55.6),q(2.1,55.6),.2,.2,STAAL)}
  // ---- grote schermen ----
  for(const m of midden){const br=Math.min(48,m.k*plek(m.u,0)[4]-8),H=br/2.2,yb=30,d=40,mv=plek(m.u,d)[4],q=(e,y,dd=d)=>pt(m.u+e/mv,dd,y),n=uit(m.u),inw=[-n[0],0,-n[2]],h=br/2;
    scherm.vier([q(-h,yb),q(h,yb),q(h,yb+H),q(-h,yb+H)],[1,1,1],inw,[[0,0],[1,0],[1,1],[0,1]]);bouw.vier([q(-h-1.4,yb-1.4,d+.3),q(h+1.4,yb-1.4,d+.3),q(h+1.4,yb+H+1.4,d+.3),q(-h-1.4,yb+H+1.4,d+.3)],DONKER,inw);
    for(const[a,b]of[[[-h-.9,yb-1.6],[-h-.9,yb+H+1.6]],[[h+.9,yb-1.6],[h+.9,yb+H+1.6]],[[-h-1.6,yb-.9],[h+1.6,yb-.9]],[[-h-1.6,yb+H+.9],[h+1.6,yb+H+.9]]])bouw.balk(q(...a),q(...b),1.4,1.4,WIT);for(const s of[-1,1]){bouw.balk(q(s*h*.7,27,d+2),q(s*h*.7,59,d+2),1.4,1.4,GRIJS);bouw.balk(q(s*h*.7,27,d+13),q(s*h*.7,yb+H*.8,d+2),.8,.8,GRIJS)}}
  // ---- lichtmasten achter de tribune ----
  const masten=[];for(const s of vak.D)for(const t of s.R?[.5]:s.n>40?[.25,.75]:[])masten.push(Math.round(s.u+s.n*t)+2);
  for(const u of masten){const d=92,n=uit(u),q=(e,y,dd=d)=>{const m=pt(u,dd,y);return[m[0]-n[2]*e,m[1],m[2]+n[0]*e]};for(const s of[-1,1])bouw.balk(q(s*5,-1),q(s*2.6,88),1.7,1.7,WIT,.9,.9);for(let y=8;y<86;y+=11){const b=mix(5,2.6,y/88),c=mix(5,2.6,(y+11)/88);bouw.balk(q(-b,y),q(b,y),.5,.5,LICHTGRIJS);bouw.balk(q(-b,y),q(c,Math.min(88,y+11)),.35,.35,LICHTGRIJS)}
    // lampenbord: schuin naar het veld
    const V=(e,k,dd=0)=>q(e,87+k*.93-dd*.36,d-1.2+k*.36*-1-dd*.93),kijk=[-n[0],-.38,-n[2]];bouw.vier([V(-10,-1),V(10,-1),V(10,13),V(-10,13)],GRIJS,kijk);bouw.vier([V(-10,-1,-.5),V(10,-1,-.5),V(10,13,-.5),V(-10,13,-.5)],WIT,maal(kijk,-1));for(const[a,b]of[[[-10,-1],[10,-1]],[[-10,13],[10,13]],[[-10,-1],[-10,13]],[[10,-1],[10,13]]])bouw.balk(V(...a),V(...b),.7,.7,WIT);
    for(let i=0;i<7;i++)for(let j=0;j<5;j++){const e=-8.4+i*2.8,k=1.1+j*2.45;lamp.vier([V(e-1,k-.9,.15),V(e+1,k-.9,.15),V(e+1,k+.9,.15),V(e-1,k+.9,.15)],[1,1,1],kijk)}}
  // ---- materialen en samengevoegde delen ----
  const std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0,...o}),leg=(v,m,naam)=>{const o=new T.Mesh(v.geo(T),m);o.name='stadion-'+naam;o.castShadow=false;/* zo'n hoge ring zou met een lage zon de hele baan in de schaduw zetten */o.receiveShadow=false;groep.add(o);return o};
  leg(bouw,std({}),'bouw');leg(stoel,std({map:plaat(T,512,128,tekenStoelen,{ani})}),'stoelen');leg(dak,std({roughness:.6,emissive:0xffffff,emissiveIntensity:.1}),'dak');leg(glas,std({roughness:.12,metalness:.35}),'glas');
  leg(muur,std({map:plaat(T,2048,218,tekenMuur,{ani})}),'muur');leg(plein,std({roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}),'plein').receiveShadow=true;
  leg(lamp,new T.MeshBasicMaterial({color:new T.Color(2.2,2.15,2)}),'lampen');
  const tb=plaat(T,2048,128,tekenBand,{ani}),ts=plaat(T,1024,1864,tekenScherm,{ani});ts.repeat.set(1,.25);ts.offset.set(0,.75);
  leg(band,new T.MeshBasicMaterial({map:tb,color:new T.Color(1.35,1.35,1.35)}),'lichtband');leg(scherm,new T.MeshBasicMaterial({map:ts,color:new T.Color(1.3,1.3,1.3)}),'schermen');
  // ---- publiek: stroken van negen mensen, per kant een lijst; springen en de wave zitten in de shader ----
  const tribune=[];{const g=new T.PlaneGeometry(1,1).translate(0,.5,0),nn=g.attributes.normal;for(let i=0;i<4;i++)nn.setXYZ(i,0,.6,.8);const m=new T.MeshStandardMaterial({map:plaat(T,1024,1024,tekenPubliek,{herhaal:false,ani:4}),alphaTest:.45,roughness:.9});
    m.onBeforeCompile=s=>{s.uniforms.uTijd=tijd;s.vertexShader='uniform float uTijd;attribute vec3 aMens;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(aMens.y>.5?uv.x:1.-uv.x,(uv.y+aMens.x)*.25);').replace('#include <begin_vertex>',`#include <begin_vertex>
 float golf=pow(max(0.,cos(aMens.z*6.2832-uTijd*.45)),60.);transformed.y+=max(0.,sin(uTijd*(4.+aMens.y*3.)+aMens.y*40.))*.09*step(.35,fract(aMens.y*7.3))+golf*.4;`)};m.customProgramCacheKey=()=>'psas-publiek';
    const lijst=[[],[],[],[]],M=new T.Matrix4,X=new T.Vector3,Y=new T.Vector3(0,1,0),Z=new T.Vector3;for(let u=0;u<U;u++){const kant=vak.D.indexOf(vak.deel(u))>>1;for(const ring of[ONDER,BOVEN]){if(ring===BOVEN&&open[u])continue;for(let j=0;j<ring.n;j++)for(const f of[.35,.785]){if(r()<.2)continue;const d=ring.d+(j+.42)*ring.diep,q=plek(u+f,d);lijst[kant].push([q,y0+ring.y+j*ring.op,q[4]*.42,(u+f)/U,ring===ONDER?mix(1,.55,(j/ring.n)**2):mix(1,.68,(j/ring.n)**2)])}}}
    for(const L of lijst){for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}const G=g.clone(),a=new Float32Array(L.length*3),I=new T.InstancedMesh(G,m,L.length),k=new T.Color;L.forEach(([q,y,b,w,s],i)=>{X.set(-q[3]*b,0,q[2]*b);Z.set(-q[2],0,-q[3]);M.makeBasis(X,Y.set(0,1.34,0),Z).setPosition(q[0],y,q[1]);I.setMatrixAt(i,M);a[i*3]=r()*4|0;a[i*3+1]=r();a[i*3+2]=w;const h=s*(.85+r()*.25);I.setColorAt(i,k.setRGB(h,h,h))});
      G.setAttribute('aMens',new T.InstancedBufferAttribute(a,3));I.name='stadion-publiek';I.userData.n=L.length;I.computeBoundingSphere();groep.add(I);tribune.push(I)}}
  // ---- vlaggen op de spanten ----
  let vlag;{const g=new T.PlaneGeometry(7,3.6,8,1).translate(3.5,0,0),m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85});m.onBeforeCompile=s=>{s.uniforms.uTijd=tijd;s.vertexShader='uniform float uTijd;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float fz=instanceMatrix[3].x*.31+instanceMatrix[3].z*.17,wv=position.x*.15;transformed.z+=sin(position.x*1.25-uTijd*5.+fz)*.55*wv;transformed.y-=wv*wv*.35+sin(position.x*.8-uTijd*3.1+fz)*.14*wv;`)};m.customProgramCacheKey=()=>'psas-vlag';
    const n=U/4,I=new T.InstancedMesh(g,m,n),M=new T.Matrix4,k=new T.Color,st=new Vorm;for(let i=0;i<n;i++){const[x,z]=plek(i*4,62);st.balk([x,y0+65,z],[x,y0+78,z],.28,.28,STAAL,.16,.16);M.makeRotationY(.55+(r()-.5)*.25).setPosition(x+.1,y0+76,z);I.setMatrixAt(i,M);I.setColorAt(i,k.setRGB(...[TURQ,WIT,KORAAL,ZON][i%4]))}I.computeBoundingSphere();I.name='stadion-vlaggen';groep.add(I);vlag=I;vlag.userData.stok=leg(st,std({roughness:.4,metalness:.5}),'vlaggenstokken')}
  // ---- luchtschip dat rondjes om het stadion vliegt; neus naar +z ----
  let schip;{const v=new Vorm,n=18,s=14,L=54,rad=t=>7.2*Math.pow(Math.sin(PI*Math.pow(t,.86)),.62),q=(i,k)=>{const t=i/n,f=k/s*2*PI;return[Math.cos(f)*rad(t),Math.sin(f)*rad(t),L*(.5-t)]};
    for(let i=0;i<n;i++)for(let k=0;k<s;k++){const Q=[q(i,k),q(i,k+1),q(i+1,k+1),q(i+1,k)],m=[0,1,2].map(j=>(Q[0][j]+Q[2][j])/2),c=i<2?KORAAL:i>14?TURQ:k%7===0||k%7===6?ZON:WIT;v.vier(i?Q:[Q[2],Q[3],Q[0],Q[1]],c,[m[0],m[1],m[2]*.05])}
    for(let k=0;k<4;k++){const f=k*PI/2+PI/4,c=Math.cos(f),e=Math.sin(f),P=(a,z)=>[c*a,e*a,z];for(const m of[-1,1])v.vier([P(2.5,-15),P(2,-26),P(9.5,-27),P(8.5,-21)],KORAAL,[-e*m,c*m,0])}v.balk([0,-8.2,8],[0,-8.2,-3],2.6,2.2,NACHT);for(const m of[-1,1])v.balk([m*2.6,-7.8,-1],[m*2.6,-7.8,-4],1.1,1.1,LICHTGRIJS);schip=leg(v,std({roughness:.45,flatShading:false}),'luchtschip');schip.frustumCulled=false}
  // de wereld wordt bevroren: het luchtschip werkt zijn eigen matrix bij
  schip.rotation.order='YXZ';const vaar=t=>{const f=t*.016+2.2,A=vak.a+125,C=vak.b+125,x=Math.sin(f)*A,z=-Math.cos(f)*C;schip.position.set(vak.x+x,y0+122+Math.sin(t*.21)*4,vak.z+z);schip.rotation.set(Math.sin(t*.17)*.03,Math.atan2(Math.cos(f)*A,Math.sin(f)*C),0);schip.updateMatrix();schip.matrixWorldNeedsUpdate=true};vaar(0);
  function update(t){tijd.value=t%3600;tb.offset.x=t*.02%1;ts.offset.y=.75-.25*(Math.floor(t/6)%4);vaar(t)}
  function quality(q){const f=[.35,.7,1][q]??1;for(const I of tribune)I.count=Math.ceil(I.userData.n*f);vlag.visible=q>0;schip.visible=q>0}
  // Botsen: precies tegen wat er staat. Lager dan de muur is dat de muur, daarboven de schuine rijen stoelen; boven alles langs mag gewoon.
  const voorkant=y=>y<ONDER.y?0:y<20?ONDER.d+(y-ONDER.y)*ONDER.diep/ONDER.op:y<BOVEN.y?32.8:y<TOP?BOVEN.d+(y-BOVEN.y)*BOVEN.diep/BOVEN.op:y<61?ACHTER:1e9;
  function hit(x,z,r){const q=vak.maat(x,z);if(q.d<-r)return null;const cy=track.autoY?track.autoY():1e9,y=cy<1e8?cy-y0:0,d=q.d-voorkant(y);if(d<=-r||q.d>110)return null;
    // d = hoe ver het midden voorbij de wand is; de cirkel ligt altijd aan de buitenkant
    return d<0?{x:x-q.nx*d,z:z-q.nz*d,r:.001}:{x:x+q.nx,z:z+q.nz,r:1+d}}
  return{update,quality,hit,vak,y0,groep}}
