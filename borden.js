// Verkeersborden, straatnaamborden, handwijzers en bochtschilden: aluminium plaat met omgezette rand, grijze achterkant met profielen, beugels en een verzinkte paal.
// f is een eigen assenstelsel: p(a,b,u) met a vooruit (rijrichting), b rechts, u omhoog; de voorkant van een bord kijkt naar -a.
import{rng,mix,canvas}from'./world-tex.js';
const S=2048,ALU=[.56,.575,.58],ZINK=[.63,.645,.65],DONKER=[.33,.34,.345],BL='#0a4596',WIT='#f1f1ec',ROOD='#b5121b',LETTER='Bahnschrift,"DIN Alternate","Roboto Condensed","Arial Narrow",Arial,sans-serif';
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
export const STRATEN=['Muizengatweg','Beekstraat','Hoogstraat','Holtslagweg','Bakermarksedijk','Z-Emmerikseweg','Dollemansstraat','Toldijk'];
const WIJS=[['Zutphen',-1],['Doetinchem',1],['Toldijk',1],['Steenderen',-1]];
// ---------- omtrekken (middelpunt 0,0; tegen de klok in vanaf de voorkant gezien) ----------
const boog=(L,x,y,r,a0,a1,n=6)=>{for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);L.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}},Pi=Math.PI;
const recht=(w,h,r)=>{const L=[],x=w/2-r,y=h/2-r;boog(L,x,-y,r,-Pi/2,0);boog(L,x,y,r,0,Pi/2);boog(L,-x,y,r,Pi/2,Pi);boog(L,-x,-y,r,Pi,Pi*1.5);return L},rond=R=>Array.from({length:36},(_,i)=>[Math.cos(i/36*2*Pi)*R,Math.sin(i/36*2*Pi)*R]);
const ruit=(z,r)=>recht(z,z,r).map(([x,y])=>[(x-y)*Math.SQRT1_2,(x+y)*Math.SQRT1_2]),drie=(z,r)=>{const h=z*.866,L=[],R=h*2/3-2*r;for(let k=0;k<3;k++){const a=-Pi/2+k*2*Pi/3;boog(L,Math.cos(a)*R,Math.sin(a)*R+h/6,r,a-Pi/3,a+Pi/3)}return L};
const pijl=(w,h,d)=>{const L=[],r=.025,k=h*.42,x=w/2,y=h/2;if(d>0){boog(L,-x+r,y-r,r,Pi/2,Pi,4);boog(L,-x+r,-y+r,r,Pi,Pi*1.5,4);L.push([x-k,-y],[x,-.012],[x,.012],[x-k,y])}else{boog(L,x-r,-y+r,r,-Pi/2,0,4);boog(L,x-r,y-r,r,0,Pi/2,4);L.push([-x+k,y],[-x,.012],[-x,-.012],[-x+k,-y])}return L};
// ---------- plaat ----------
const vlakken=(m,P,N,U,c)=>{const s=m.p.length/3;P.forEach((p,i)=>{m.p.push(...p);m.n.push(...(Array.isArray(N[0])?N[i]:N));m.u.push(...(U?U[i]:[0,0]));m.c.push(...c)});return s};
function plaat(f,L,b,u,uv,{dik=.022,a0=-.08,krom=.007}={}){const n=L.length,P=(a,q,k=0)=>{const l=Math.hypot(...q)||1;return f.p(a,b+q[0]*(1-k/l),u+q[1]*(1-k/l))},voor=norm(sub(f.p(-1,0,0),f.p(0,0,0))),achter=voor.map(v=>-v),zij=L.map(q=>{const l=Math.hypot(...q);return norm(sub(f.p(0,q[0]/l,q[1]/l),f.p(0,0,0)))}),mid=q=>norm([0,1,2].map(i=>voor[i]+q[i]));
  // voorkant met een heel licht gebogen rand, zodat de lucht er een lijntje in trekt
  let s=vlakken(f.s,[f.p(a0,b,u),...L.map(q=>P(a0,q,krom))],voor,[uv([0,0]),...L.map(q=>uv([q[0]*(1-krom/Math.hypot(...q)),q[1]*(1-krom/Math.hypot(...q))]))],[1,1,1]);for(let i=0;i<n;i++)f.s.i.push(s,s+1+i,s+1+(i+1)%n);
  const ring=(m,A,B,c,U)=>{const s=vlakken(m,[...A.map(q=>q[0]),...B.map(q=>q[0])],[...A.map(q=>q[1]),...B.map(q=>q[1])],U,c);for(let i=0;i<n;i++){const j=(i+1)%n;m.i.push(s+i,s+n+i,s+n+j,s+i,s+n+j,s+j)}};
  ring(f.s,L.map(q=>[P(a0,q,krom),voor]),L.map((q,i)=>[P(a0+.005,q),mid(zij[i])]),[1,1,1],[...L.map(q=>uv([q[0]*.985,q[1]*.985])),...L.map(q=>uv([q[0]*.985,q[1]*.985]))]);
  ring(f.k,L.map((q,i)=>[P(a0+.005,q),zij[i]]),L.map((q,i)=>[P(a0+dik,q),zij[i]]),ALU);ring(f.k,L.map(q=>[P(a0+dik,q),achter]),L.map(q=>[P(a0+dik,q,.016),achter]),ALU);ring(f.k,L.map((q,i)=>[P(a0+dik,q,.016),zij[i].map(v=>-v)]),L.map((q,i)=>[P(a0+.008,q,.016),zij[i].map(v=>-v)]),DONKER);
  s=vlakken(f.k,[f.p(a0+.008,b,u),...L.map(q=>P(a0+.008,q,.016))],achter,null,ALU);for(let i=0;i<n;i++)f.k.i.push(s,s+1+(i+1)%n,s+1+i)}
const doos=(f,a,b,u,la,lb,lu,c)=>{const o=f.p(a,b,u),d=(x,y,z)=>sub(f.p(a+x,b+y,u+z),o);f.k.box(o,d(0,-lb/2,0),d(0,0,lu/2),d(la/2,0,0),c)},buis=(f,a,b,r,c,n=12)=>f.k.cyl(f.p(...a),f.p(...b),r,r,n,c);
const paal=(f,b,h,r=.032)=>{buis(f,[0,b,-.4],[0,b,h],r,ZINK,14);buis(f,[0,b,h-.012],[0,b,h+.012],r*1.12,DONKER,14);f.k.ball(f.p(0,b,h+.012),r*1.1,r*.55,r*1.1,DONKER,12)};
// profiel over de achterkant, met beugel om de paal en twee bouten
const profiel=(f,b,u,w,palen,r=.032)=>{doos(f,-r-.012,b,u,.02,w,.034,ALU);for(const e of[-1,1])doos(f,-r-.004,b,u+e*.015,.018,w,.004,DONKER);for(const p of palen){buis(f,[0,p,u-.018],[0,p,u+.018],r+.006,ALU,14);for(const e of[-1,1]){doos(f,-.006,p+e*(r+.016),u,.03,.022,.03,ALU);buis(f,[.006,p+e*(r+.017),u],[.02,p+e*(r+.017),u],.008,DONKER,6)}}};

// ---------- beeldplaat ----------
function verweer(g,x,y,w,h,r,k=1){// stof, regenstrepen en wat groene aanslag onderin; het vlak zelf blijft goed leesbaar
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let i=0;i<26*k;i++){const X=x+r()*w,Y=y+r()*h*.5,l=h*(.15+r()*.5),q=g.createLinearGradient(0,Y,0,Y+l),v=.03+r()*.07;q.addColorStop(0,'rgba(60,54,40,0)');q.addColorStop(.25,`rgba(60,54,40,${v})`);q.addColorStop(1,'rgba(60,54,40,0)');g.fillStyle=q;g.fillRect(X,Y,1+r()*4,l)}
  for(let i=0;i<260*k;i++){g.fillStyle=r()<.6?`rgba(70,62,44,${r()*.16})`:`rgba(255,255,250,${r()*.1})`;g.beginPath();g.arc(x+r()*w,y+r()*h,.6+r()*r()*3.4,0,7);g.fill()}
  const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'rgba(64,72,38,.10)');q.addColorStop(.12,'rgba(64,72,38,0)');q.addColorStop(.72,'rgba(64,60,38,0)');q.addColorStop(1,'rgba(64,66,34,.24)');g.fillStyle=q;g.fillRect(x,y,w,h);g.restore()}
const vakUV=(x,y,w,h,bw,bh)=>q=>[(x+w/2+q[0]/bw*w)/S,1-(y+h/2-q[1]/bh*h)/S];
export{plaat,paal,profiel,recht,rond,drie,ruit,verweer,LETTER};
export function maakBorden(T,straten=STRATEN){const[c,g]=canvas(S),r=rng(8081);g.fillStyle='#8a8a86';g.fillRect(0,0,S,S);
  const cel=(n,f)=>{g.save();g.translate((n&3)*512+256,(n>>2)*512+256);g.beginPath();g.rect(-256,-256,512,512);g.clip();f();g.restore()},schijf=(k,R)=>{g.fillStyle=k;g.beginPath();g.arc(0,0,R,0,7);g.fill()},blok=(k,w,h,R)=>{g.fillStyle=k;g.beginPath();g.roundRect(-w/2,-h/2,w,h,R);g.fill()};
  // tekst op maat: letterhoogte z, hooguit w breed
  const tekst=(s,x,y,z,w,k=WIT,dik=600)=>{g.fillStyle=k;g.textAlign='center';g.textBaseline='alphabetic';g.font=`${dik} ${z}px ${LETTER}`;const m=g.measureText(s),kr=Math.min(1,w/m.width),hh=m.actualBoundingBoxAscent;g.save();g.translate(x,y+hh/2);g.scale(kr,1);g.fillText(s,0,0);g.restore()};
  cel(0,()=>{g.fillStyle=WIT;g.fillRect(-256,-256,512,512);g.rotate(Pi/4);blok('#f0a800',246,246,14)});// B1 voorrangsweg
  for(const[n,t]of[[1,'80'],[2,'60']])cel(n,()=>{g.fillStyle=ROOD;g.fillRect(-256,-256,512,512);schijf(WIT,196);tekst(t,0,2,276,318,'#131313',700)});
  cel(3,()=>{g.fillStyle=WIT;g.fillRect(-256,-256,512,512);schijf(BL,243);g.strokeStyle=WIT;g.lineCap=g.lineJoin='round';g.lineWidth=17;for(const x of[-98,98]){g.beginPath();g.arc(x,46,70,0,7);g.stroke()}g.lineWidth=16;g.beginPath();g.moveTo(-98,46);g.lineTo(-44,-52);g.lineTo(58,-52);g.lineTo(-8,46);g.closePath();g.moveTo(-8,46);g.lineTo(-54,-78);g.moveTo(98,46);g.lineTo(46,-92);g.lineTo(82,-104);g.stroke();g.lineWidth=20;g.beginPath();g.moveTo(-84,-82);g.lineTo(-28,-82);g.stroke();schijf(BL,0)});// G11 fietspad
  cel(4,()=>{g.fillStyle=BL;g.fillRect(-256,-256,512,512);g.strokeStyle=WIT;g.lineWidth=9;g.beginPath();g.roundRect(-238,-238,476,476,26);g.stroke();blok(WIT,300,236,34);g.fillStyle=BL;g.beginPath();g.roundRect(-128,-92,118,82,10);g.roundRect(10,-92,118,82,10);g.fill();g.fillStyle=WIT;g.fillRect(-124,100,48,42);g.fillRect(76,100,48,42);g.fillRect(-176,-60,20,60);g.fillRect(156,-60,20,60);g.fillStyle=BL;for(const x of[-104,104]){g.beginPath();g.arc(x,70,19,0,7);g.fill()}g.fillRect(-62,58,124,22)});// halte
  cel(5,()=>{g.fillStyle=ROOD;g.fillRect(-256,-256,512,512);g.fillStyle=WIT;g.beginPath();for(const q of drie(1,.02))g.lineTo(q[0]*330,-q[1]*330);g.fill()});// B6
  // hectometerbordjes: weg boven, kilometerstand eronder
  for(let k=0;k<8;k++){const x=1024+(k&3)*256,y=512+(k>>2)*256;g.save();g.translate(x+128,y+128);g.fillStyle='#0c6a3e';g.fillRect(-128,-128,256,256);g.strokeStyle=WIT;g.lineWidth=5;g.beginPath();g.roundRect(-118,-118,236,236,14);g.stroke();blok('#f0b400',0,0,0);g.fillStyle='#f0b400';g.beginPath();g.roundRect(-84,-98,168,78,8);g.fill();tekst('N314',0,-59,62,148,'#131313');tekst((8.2+k*.2).toFixed(1).replace('.',','),0,44,104,196);g.restore()}
  straten.forEach((s,n)=>{const y=1024+n*128;g.fillStyle=BL;g.fillRect(0,y,1024,128);g.strokeStyle=WIT;g.lineWidth=6;g.beginPath();g.roundRect(10,y+10,1004,108,12);g.stroke();tekst(s,512,y+64,92,900)});
  g.save();g.translate(1216,1856);g.beginPath();g.rect(-192,-192,384,384);g.clip();g.scale(.75,.75);g.fillStyle=ROOD;g.fillRect(-256,-256,512,512);schijf(WIT,196);tekst('50',0,2,276,318,'#131313',700);g.restore();// bebouwde kom
  WIJS.forEach(([s,d],n)=>{const y=1024+n*160,m=1536;g.fillStyle=BL;g.fillRect(1024,y,1024,160);const L=pijl(6.4,1,d);g.strokeStyle=WIT;g.lineWidth=7;g.lineJoin='round';g.beginPath();for(const q of L)g.lineTo(m+q[0]*160*.977,y+80-q[1]*160*.88);g.closePath();g.stroke();tekst(s,m-d*40,y+80,104,720);
    g.save();g.translate(m+d*396,y+80);g.scale(d,1);g.lineWidth=15;g.lineCap='butt';g.lineJoin='miter';g.strokeStyle=WIT;g.beginPath();g.moveTo(-52,0);g.lineTo(36,0);g.moveTo(2,-38);g.lineTo(42,0);g.lineTo(2,38);g.stroke();g.restore()});
  for(let n=0;n<6;n++)verweer(g,(n&3)*512,(n>>2)*512,512,512,r);for(let n=0;n<8;n++)verweer(g,0,1024+n*128,1024,128,r,.8);for(let n=0;n<4;n++)verweer(g,1024,1024+n*160,1024,160,r,.8);verweer(g,1024,512,1024,512,r,1.4);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;
  const cl=(n,w,h=w)=>vakUV((n&3)*512+4,(n>>2)*512+4,504,504,w,h),VORM={voorrang:w=>[ruit(w,.035),vakUV(4,4,504,504,w*1.414-.03,w*1.414-.03),w*1.414-.03],80:w=>[rond(w/2),cl(1,w),w],60:w=>[rond(w/2),cl(2,w),w],50:w=>[rond(w/2),vakUV(1027,1667,378,378,w,w),w],fiets:w=>[rond(w/2),cl(3,w),w],halte:w=>[recht(w,w,.03),cl(4,w),w],drie:w=>[drie(w,.03),cl(5,w),w*.866]};
  // L: van boven naar beneden [soort, breedte] ; straat en km hebben een volgnummer
  const bord=(f,h,L,kort=0)=>{paal(f,0,h+.03);let u=h-.01;for(const[n,w,k]of L){let om,uv,H;if(n==='straat'){H=w/7.8;om=recht(w,H,.014);uv=vakUV(2,1026+k*128,1020,124,w,H)}else if(n==='km'){H=w;om=recht(w,w,.016);uv=vakUV(1024+(k&3)*256+2,512+((k>>2)&1)*256+2,252,252,w,w)}else[om,uv,H]=VORM[n](w);const m=u-H/2;plaat(f,om,0,m,uv);if(H>.3)for(const e of[-1,1])profiel(f,0,m+e*H*.24,w*(n==='drie'?.42:.6),[0]);else profiel(f,0,m,w*.8,[0]);u-=H+.05}};
  const wijzer=(f,palen,u,n,w=2.05)=>{const h=w/6.4;plaat(f,pijl(w,h,WIJS[n][1]),0,u,vakUV(1026,1026+n*160,1020,156,w,h));for(const e of[-1,1])profiel(f,0,u+e*h*.22,w*.86,palen,.045)};
  const voor=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.05,roughness:.36,metalness:0,envMapIntensity:1.1}),metaal=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,envMapIntensity:1.7,side:T.DoubleSide});
  return{bord,wijzer,paal,voor,metaal}}

// ---------- bochtschild: geel met zwarte pijlen, op twee palen ----------
export function maakBochtschild(T,B,kant){const W=2.3,H=1.72,U=1.62,s=new B,k=new B,f={s,k,p:(a,b,u=0)=>[b,u,-a]},[c,g]=canvas(1024,768),r=rng(kant+77);
  g.fillStyle='#ffb71c';g.fillRect(0,0,1024,768);g.strokeStyle='#15140f';g.lineWidth=26;g.beginPath();g.roundRect(30,30,964,708,44);g.stroke();g.save();if(kant<0){g.translate(1024,0);g.scale(-1,1)}g.fillStyle='#15140f';for(const x of[150,492]){g.beginPath();g.moveTo(x,118);g.lineTo(x+176,118);g.lineTo(x+392,384);g.lineTo(x+176,650);g.lineTo(x,650);g.lineTo(x+216,384);g.fill()}g.restore();
  // opspattende modder onderin
  verweer(g,0,0,1024,768,r,2.4);for(let i=0;i<420;i++){const y=768-r()*r()*330;g.fillStyle=`rgba(${92+r()*26},${74+r()*20},${48+r()*14},${.16+r()*.4})`;g.beginPath();g.ellipse(r()*1024,y,1+r()*r()*9,1+r()*r()*7,r()*3,0,7);g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;plaat(f,recht(W,H,.1),0,U,q=>[q[0]/W+.5,q[1]/H+.5],{dik:.03,a0:-.1,krom:.012});
  for(const b of[-.72,.72])paal(f,b,U+H/2-.12,.04);for(const e of[-.5,0,.5])profiel(f,0,U+e*1.15,W*.9,[-.72,.72],.04);
  for(const b of[-.72,.72])for(const e of[-.575,.575]){buis(f,[-.108,b,U+e],[-.09,b,U+e],.017,ZINK,6);f.k.ball(f.p(-.106,b,U+e),.02,.02,.008,ZINK,8)}
  // eenvoudige achterkant voor op afstand: plaat en twee palen
  const e={p:f.p,k:new B};doos(e,-.085,0,U,.02,W-.04,H-.04,ALU);for(const b of[-.72,.72])buis(e,[0,b,-.1],[0,b,U+H/2-.11],.04,ZINK,5);
  return{voor:s.geo(T),metaal:k.geo(T),ver:e.k.geo(T),map:t}}

// ---------- bochtbordje van de rit: kleine gele plaat met een pijl op een houten paaltje ----------
export function maakBochtbordje(T,B,kant){const W=.72,H=.46,U=1.02,s=new B,k=new B,f={s,k,p:(a,b,u=0)=>[b,u,-a]},[c,g]=canvas(512,328),r=rng(kant+31);
  g.fillStyle='#f2b01e';g.fillRect(0,0,512,328);g.strokeStyle='#15140f';g.lineWidth=12;g.beginPath();g.roundRect(14,14,484,300,18);g.stroke();g.save();if(kant<0){g.translate(512,0);g.scale(-1,1)}g.fillStyle='#15140f';g.beginPath();for(const q of[[92,132],[270,132],[270,72],[420,164],[270,256],[270,196],[92,196]])g.lineTo(...q);g.fill();g.restore();
  verweer(g,0,0,512,328,r,.8);for(let i=0;i<120;i++){g.fillStyle=`rgba(${92+r()*26},${74+r()*20},${48+r()*14},${.12+r()*.3})`;g.beginPath();g.arc(r()*512,328-r()*r()*150,1+r()*r()*5,0,7);g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;plaat(f,recht(W,H,.02),0,U,q=>[q[0]/W+.5,q[1]/H+.5],{dik:.012,a0:-.045,krom:.004});
  const v={p:f.p,k:new B};for(const e of[f,v]){doos(e,0,0,.35,.045,.07,1.7,[.42,.33,.21]);doos(e,-.03,0,U,.01,W-.03,H-.03,[.4,.31,.2])}
  return{voor:s.geo(T),metaal:k.geo(T),ver:v.k.geo(T),map:t}}
