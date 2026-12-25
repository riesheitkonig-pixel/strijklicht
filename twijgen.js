// Tekent de twijgen met blad voor de boomatlas. Los van bomen.js, zodat dit ook in een aparte rekendraad (tex-werker.js) kan.
import{rng,mix,sm,cl,canvas}from'./world-tex.js';
// ---------- bladtekening ----------
// 16 vakken van 512 px: twaalf voor de bomen, vier voor struiken en hagen (vak 15: hart, helemaal dicht blad en onderin een effen strook voor hout in de schaduwkaart)
export const VAK={eik:0,eikV:1,berk:2,berkV:3,pop:4,popV:5,wilg:6,els:7,den:8,denV:9,spar:10,sparH:11,struik:12,struikL:13,heg:14,dicht:15};
export const hoek=i=>{const k=i>>2;return[(k&1)*1024+(i&1)*512,(k>>1)*1024+((i>>1)&1)*512]};
const VORM={eik:[.56,t=>Math.sin(Math.PI*Math.pow(t,.72))**.8*(1+.3*Math.cos(t*6.2832*3.5+.6))],berk:[.74,t=>Math.min(1,t*4.5)**.7*Math.pow(1-t,.8)*1.45*(1+.07*Math.cos(t*70))],pop:[.92,t=>Math.min(1,t*3.6)**.6*Math.pow(1-t,.62)*1.3*(1+.05*Math.cos(t*50))],els:[.82,t=>Math.sin(Math.PI*Math.pow(t,.9))**.62*(1+.04*Math.cos(t*60))],wilg:[.17,t=>Math.sin(Math.PI*Math.pow(t,.7))]};
const KL={eik:[[88,102,60],[98,106,62],[124,116,66],[112,94,56],[80,94,56],[92,100,56],[156,122,58],[140,102,52]],berk:[[172,156,76],[152,146,70],[126,134,64],[178,162,84],[110,122,60],[142,130,64]],pop:[[136,140,68],[112,124,60],[154,146,74],[98,114,56],[124,130,62],[140,126,64]],els:[[84,92,52],[98,100,54],[76,84,48],[112,106,56],[92,94,52],[136,112,54]],wilg:[[124,130,78],[144,142,80],[108,118,70],[158,146,78],[132,132,74],[116,122,72]]};
function bladen(soort){const[w,f]=VORM[soort],L=96;return KL[soort].map((k,n)=>{const[c,g]=canvas(Math.ceil(L*w)+6,L+8),m=c.width/2,W=L*w/2,r=rng(n*7+soort.length),pad=()=>{g.beginPath();for(let i=0;i<=40;i++){const t=i/40;g.lineTo(m-f(t)*W,L-t*(L-6))}for(let i=40;i>=0;i--){const t=i/40;g.lineTo(m+f(t)*W,L-t*(L-6))}g.closePath()};
    g.strokeStyle='#5d4a2c';g.lineWidth=3;g.beginPath();g.moveTo(m,L+8);g.lineTo(m,L-6);g.stroke();pad();const s=v=>`rgb(${k.map(q=>cl(q*v*1.2,0,255)|0)})`,q=g.createLinearGradient(m-W,0,m+W,0);q.addColorStop(0,s(1.16));q.addColorStop(.49,s(1.04));q.addColorStop(.51,s(.8));q.addColorStop(1,s(.92));g.fillStyle=q;g.fill();g.save();g.globalCompositeOperation="source-atop";
    for(let i=0;i<26;i++){g.fillStyle=r()<.5?'rgba(70,42,16,.16)':'rgba(235,210,120,.12)';g.beginPath();g.arc(m+(r()-.5)*W*2.2,r()*L,2+r()*9,0,7);g.fill()}g.strokeStyle='rgba(226,206,140,.5)';g.lineWidth=1.6;g.beginPath();g.moveTo(m,L);g.lineTo(m,8);g.stroke();g.lineWidth=.9;for(let i=1;i<7;i++){const y=L-i*13;for(const e of[-1,1]){g.beginPath();g.moveTo(m,y);g.lineTo(m+e*W,y-13);g.stroke()}}g.restore();return c})}
const zet=(g,s,x,y,a,l,by=1,fl=1,sm=1)=>{const k=l/s.height;g.save();g.translate(x,y);g.rotate(a);g.scale(k*fl*sm,k);g.drawImage(s,-s.width/2,-s.height*by);g.restore()};
const lijn=(g,x,y,u,v,w,k,b=0)=>{g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2-(v-y)*b,(y+v)/2+(u-x)*b,u,v);g.stroke()};
// elk blad in vier lichtsterktes: wat onderop ligt is donker, wat bovenop ligt vangt licht. Dat geeft een twijg diepte.
const lagen=L=>[.44,.26,.1,0].map(d=>L.map(s=>{if(!d)return s;const[c,g]=canvas(s.width,s.height);g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(14,20,8,${d})`;g.fillRect(0,0,c.width,c.height);return c}));
export function tekenTwijgen(g,{pines,fir,leaf}){const B=Object.fromEntries(Object.keys(VORM).map(k=>[k,lagen(bladen(k))]));if(leaf){B.struik=lagen([...leaf.donker.slice(0,4),...leaf.groen.slice(2,5),...leaf.olijf.slice(0,4),...leaf.goud.slice(0,2),leaf.roest[1]]);B.heg=lagen([...leaf.donker,...leaf.groen.slice(0,3)])}
  const vak=(i,f)=>{const[x,y]=hoek(i);g.save();g.translate(x,y);g.beginPath();g.rect(3,3,506,506);g.clip();f(rng(i*31+5));g.restore()};
  // een twijg: hoofdas met om en om zijtwijgen; blad staat aan de twijgen vast. Z = tekenschaal (kleiner = verder weg)
  const twijg=(r,S,[x,y],a,L,Z,{hout='#4b3d2e',n=9,zij=.5,hoekz=.95,bl=44,dicht=1,hang=0,sub=2})=>{const pt=[];let px=x,py=y,h=a;const m=10;for(let i=0;i<=m;i++){pt.push([px,py,h]);h+=(r()-.5)*.22+hang*(i<4?0:.02);px+=Math.sin(h)*L/m;py-=Math.cos(h)*L/m}
    for(let i=0;i<m;i++)lijn(g,pt[i][0],pt[i][1],pt[i+1][0],pt[i+1][1],Math.max(1,6*Z*(1-i/m*.75)),hout);const as=[[pt,L]];
    for(let k=0;k<n;k++){const f=.1+.82*(k+r()*.5)/n,p=pt[Math.min(m,f*m|0)],s=k&1?1:-1,b=p[2]+s*(hoekz+(r()-.5)*.35),l=L*zij*(1-f*.62)*(.75+r()*.5),q=[];let u=p[0],v=p[1],w=b;for(let i=0;i<=6;i++){q.push([u,v,w]);w+=(r()-.5)*.25-s*.05;u+=Math.sin(w)*l/6;v-=Math.cos(w)*l/6}for(let i=0;i<6;i++)lijn(g,q[i][0],q[i][1],q[i+1][0],q[i+1][1],Math.max(.8,3*Z*(1-i/8)),hout);as.push([q,l]);
      for(let j=0;j<sub;j++){const o=q[1+(r()*4|0)],t=o[2]+(j&1?1:-1)*(.5+r()*.5),e=l*(.3+r()*.25),z=[];let u=o[0],v=o[1];for(let i=0;i<4;i++){z.push([u,v,t]);u+=Math.sin(t)*e/3;v-=Math.cos(t)*e/3}lijn(g,z[0][0],z[0][1],z[3][0],z[3][1],Math.max(.7,1.8*Z),hout);as.push([z,e])}}
    const O=[];for(const[q,l]of as){const c=Math.max(2,Math.round(l/(bl*Z*.42)*dicht));for(let k=0;k<c;k++){const f=mix(q===pt?.28:.16,1,(k+r()*.7)/c),i=Math.min(q.length-1,f*(q.length-1)|0),p=q[i];O.push([p[0]+(r()-.5)*5*Z,p[1]+(r()-.5)*5*Z,p[2]+(f>.96?(r()-.5)*.5:(k&1?1:-1)*(.55+r()*.75)),bl*Z*(.68+r()*.5)])}}
    for(let i=O.length-1;i>0;i--){const j=r()*(i+1)|0,w=O[i];O[i]=O[j];O[j]=w}O.forEach((o,i)=>{const f=i/O.length+(r()-.5)*.3,D=B[S][f<.22?0:f<.46?1:f<.74?2:3];zet(g,D[r()*D.length|0],o[0],o[1],o[2],o[3],1,1,.5+r()*.52)})};
  vak(0,r=>twijg(r,'eik',[256,508],0,440,1,{n:15,zij:.64,bl:33,dicht:.5,sub:3}));
  vak(1,r=>{for(const[a,l]of[[-.72,350],[.66,370],[-.3,450],[.34,420],[.02,470]])twijg(r,'eik',[256+a*60,508],a,l,.5,{n:11,zij:.44,bl:36,dicht:.36,sub:2})});
  vak(2,r=>{for(const[x,a,l]of[[250,-.05,470],[262,.2,430],[248,-.24,420]])twijg(r,'berk',[x,508],a,l,.8,{hout:'#3a2a22',n:9,zij:.38,hoekz:.6,bl:32,dicht:.8})});
  vak(3,r=>{for(const[a,l]of[[-.42,420],[.44,420],[-.2,470],[.18,470],[0,440]])twijg(r,'berk',[256,508],a,l,.5,{hout:'#3a2a22',n:9,zij:.32,hoekz:.6,bl:34,dicht:.75,sub:1})});
  vak(4,r=>twijg(r,'pop',[256,508],0,450,1,{hout:'#6a5c44',n:13,zij:.54,hoekz:.75,bl:31,dicht:.8}));
  vak(5,r=>{for(const[a,l]of[[-.58,380],[.56,380],[-.2,450],[.24,440],[0,320]])twijg(r,'pop',[256,508],a,l,.55,{hout:'#5a4d3a',n:10,zij:.44,hoekz:.75,bl:36,dicht:.55,sub:1})});
  vak(6,r=>{for(const[x,a,l]of[[250,-.04,480],[258,.15,460],[254,-.2,450]])twijg(r,'wilg',[x,508],a,l,.9,{hout:'#7a6a38',n:8,zij:.42,hoekz:.42,bl:52,dicht:1.3,sub:1})});
  vak(7,r=>twijg(r,'els',[256,508],0,440,1,{hout:'#453a30',n:13,zij:.56,bl:34,dicht:.8}));
  // den: kluwens naalden aan het einde van knoestige twijgjes
  const den=(r,n,l,Z)=>{const t=[];for(let k=0;k<n;k++){const a=((k+.5)/n-.5)*2.7+(r()-.5)*.25,d=(210+r()*190)*(1-Math.abs(a)*.14);t.push([256+Math.sin(a)*d*.86,470-Math.cos(a)*d,a])}for(const[x,y,a]of t){lijn(g,256,510,x,y,5*Z,'#54402f',.06*(a>0?1:-1));}
    for(const[x,y,a]of t)for(let k=0;k<5;k++){const f=.45+r()*.55;zet(g,pines[r()<.62?0:1],mix(256,x,f)+(r()-.5)*24,mix(510,y,f)+(r()-.5)*24,a+(r()-.5)*1.5,l*(.7+r()*.5),1,r()<.5?1:-1)}};
  vak(8,r=>den(r,9,150,1));vak(9,r=>den(r,17,92,.7));
  // spar: platte tak van boven gezien, en een neerhangend gordijntje van twijgen
  vak(10,r=>{lijn(g,256,512,256,30,6,'#4a3b2c');for(let k=0;k<13;k++){const f=k/13,y=500-f*440;for(const s of[-1,1]){const L=mix(232,60,f**.85)*(f<.07?.7:1)*(.72+r()*.36),a=s*(1.05-.35*f+(r()-.5)*.16),x2=256+Math.sin(a)*L,y2=y-Math.cos(a)*L;lijn(g,256,y,x2,y2,2.4,'#4a3b2c');const n=Math.max(1,Math.round(L/40));for(let m=0;m<=n;m++){const e=m/n*.8;zet(g,fir[m===n?2:r()*4|0],mix(256,x2,e),mix(y,y2,e),a+(m&1?1:-1)*r()*.7,mix(74,54,f)*(.75+r()*.5),.98,r()<.5?1:-1)}}}zet(g,fir[1],256,110,0,100)});
  vak(11,r=>{lijn(g,20,500,492,500,5,'#4a3b2c');for(let k=0;k<13;k++){const x=26+k*38+(r()-.5)*16,L=(190+r()*290)*(1-.35*Math.abs(k/8-1));let y=500;while(500-y<L){zet(g,fir[r()*4|0],x+(r()-.5)*14,y,(r()-.5)*.7,70+r()*30,.98,r()<.5?1:-1);y-=38}}});
  if(!leaf)return;
  // struik: losse stengels uit een voet, met klein blad; daarnaast een ijlere twijg voor de buitenrand
  vak(12,r=>{for(const[a,l]of[[-.7,330],[.68,350],[-.34,430],[.36,440],[.02,480]])twijg(r,'struik',[256+a*90,508],a,l,.62,{hout:'#40352a',n:10,zij:.42,hoekz:.8,bl:36,dicht:.85,sub:1})});
  vak(13,r=>{for(const[a,l]of[[-.42,400],[.4,430],[-.05,490]])twijg(r,'struik',[256+a*50,508],a,l,.62,{hout:'#40352a',n:9,zij:.4,hoekz:.7,bl:34,dicht:.65,sub:1})});
  // geschoren haag: lapje dicht klein blad met een rafelige rand
  const lap=(r,n,l,rand,laag)=>{for(let k=0;k<n;k++){const f=k/n,a=r()*6.283,q=Math.sqrt(r())*rand,x=256+Math.cos(a)*q*(1+.12*Math.sin(a*5)),y=256+Math.sin(a)*q*(1+.12*Math.cos(a*7)),D=B.heg[laag??(f<.4?0:f<.62?1:f<.82?2:3)];zet(g,D[r()*D.length|0],x,y,r()*6.283,l*(.7+r()*.6),.5,1,.8)}};
  vak(14,r=>lap(r,760,38,225));
  vak(15,r=>{g.fillStyle='#11160a';g.fillRect(0,0,512,512);lap(r,900,40,330);g.fillStyle='#1a1f10';g.fillRect(0,440,512,72)});
}
