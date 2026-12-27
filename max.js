// Max de hond: eigen tekening, in een paar stemmingen, op borden langs de baan.
const PI=Math.PI,CR='#f6e3bd',GO='#50342a',DO='#3b251d',TA='#c97a2e',NE='#2a1816';
// tekent de kop van Max in een vak van 200 bij 200 rond (0,0). s: 'lach' | 'tong' | 'knipoog' | 'bril'
export function kop(g,s='lach'){const el=(x,y,a,b,r=0,k)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,2*PI);if(k){g.fillStyle=k;g.fill()}};
  for(const e of[-1,1]){g.save();g.scale(e,1);g.beginPath();g.moveTo(38,-66);g.bezierCurveTo(74,-92,108,-52,100,4);g.bezierCurveTo(97,38,74,46,64,22);g.closePath();g.fillStyle=DO;g.fill();g.beginPath();g.moveTo(52,-56);g.bezierCurveTo(76,-68,94,-40,88,2);g.bezierCurveTo(86,24,74,28,68,10);g.closePath();g.fillStyle='#2f1c16';g.fill();g.restore()}
  g.beginPath();g.moveTo(0,-82);g.bezierCurveTo(48,-84,72,-46,72,-6);g.bezierCurveTo(78,30,60,72,0,82);g.bezierCurveTo(-60,72,-78,30,-72,-6);g.bezierCurveTo(-72,-46,-48,-84,0,-82);g.fillStyle=GO;g.fill();
  g.beginPath();g.moveTo(0,-80);g.bezierCurveTo(12,-50,12,-26,26,-8);g.bezierCurveTo(64,0,66,48,40,64);g.bezierCurveTo(20,80,-20,80,-40,64);g.bezierCurveTo(-66,48,-64,0,-26,-8);g.bezierCurveTo(-12,-26,-12,-50,0,-80);g.fillStyle=CR;g.fill();
  for(const e of[-1,1])el(e*62,20,9,22,e*.15,TA);
  // open lachende bek met tong
  g.beginPath();g.moveTo(-47,24);g.bezierCurveTo(-30,36,-12,34,0,25);g.bezierCurveTo(12,34,30,36,47,24);g.bezierCurveTo(44,58,24,72,0,72);g.bezierCurveTo(-24,72,-44,58,-47,24);g.fillStyle='#5a1a1c';g.fill();g.save();g.clip();el(0,s==='tong'?62:70,25,s==='tong'?30:23,0,'#ee7f88');g.strokeStyle='#cf5a66';g.lineWidth=3;g.beginPath();g.moveTo(0,46);g.lineTo(0,74);g.stroke();g.fillStyle='#fff';for(const e of[-1,1]){g.beginPath();g.moveTo(e*35,28);g.lineTo(e*30,43);g.lineTo(e*23,31);g.fill()}g.restore();
  if(s==='tong'){g.beginPath();g.moveTo(-17,62);g.bezierCurveTo(-22,104,22,104,17,62);g.closePath();g.fillStyle='#ee7f88';g.fill();g.strokeStyle='#cf5a66';g.lineWidth=3;g.beginPath();g.moveTo(0,62);g.lineTo(0,86);g.stroke()}
  g.lineWidth=4.5;g.lineCap='round';g.strokeStyle=NE;g.beginPath();g.moveTo(-54,17);g.quadraticCurveTo(-50,25,-46,25);g.bezierCurveTo(-30,37,-12,35,0,25);g.bezierCurveTo(12,35,30,37,46,25);g.quadraticCurveTo(50,25,54,17);g.moveTo(0,25);g.lineTo(0,12);g.stroke();
  g.beginPath();g.moveTo(-19,-7);g.bezierCurveTo(-15,-17,15,-17,19,-7);g.bezierCurveTo(18,7,6,14,0,14);g.bezierCurveTo(-6,14,-18,7,-19,-7);g.fillStyle='#5b2f27';g.fill();el(-6,-8,6,3,-.2,'rgba(255,255,255,.55)');
  for(const e of[-1,1]){for(const[a,b]of[[30,12],[37,18],[33,4]])el(e*a,b,1.7,1.7,0,GO);if(s==='bril')continue;if(s==='knipoog'&&e>0){g.lineWidth=5.5;g.beginPath();g.moveTo(24,-28);g.quadraticCurveTo(36,-40,49,-27);g.stroke()}else{el(e*36,-30,11.5,13.5,0,NE);el(e*36+4,-35,4.3,4.8,0,'#fff');el(e*36-4,-25,2,2,0,'rgba(255,255,255,.7)')}g.lineWidth=9;g.strokeStyle=TA;g.beginPath();g.moveTo(e*24,-53);g.quadraticCurveTo(e*36,-61,e*48,-52);g.stroke();g.strokeStyle=NE}
  if(s==='bril'){g.fillStyle='#141414';for(const e of[-1,1]){g.beginPath();g.roundRect(e>0?9:-61,-46,52,32,[6,6,17,17]);g.fill()}g.fillRect(-12,-44,24,7);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=5;for(const e of[-1,1]){g.beginPath();g.moveTo(e*35-12,-22);g.lineTo(e*35+2,-40);g.stroke()}}}
const poot=(g,x,y,r,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y+r*.35,r*.62,r*.5,0,0,2*PI);g.fill();for(const[a,b]of[[-.72,-.2],[-.27,-.62],[.27,-.62],[.72,-.2]]){g.beginPath();g.ellipse(x+a*r,y+b*r,r*.22,r*.29,a*.4,0,2*PI);g.fill()}};
// [achtergrond, tweede kleur, tekstkleur, stemming, regels]
export const PLAAT=[['#f2b632','#e79a1c','#2a1d1b','lach',['MAX']],['#1f7a8c','#17606e','#fff6e0','tong',['WAF!']],['#d64933','#b93824','#fff6e0','bril',['MAX','GAS']],['#3b6b3a','#2f572f','#fff6e0','knipoog',['BRAAF','HOOR']],['#f4ead2','#e6d6b0','#b93824','lach',['SPRING','MAX!']],['#26385f','#1c2a49','#f2b632','tong',['ZIT.','BLIJF.','GAS.']]];
export function plaat(T,k){const[a,b,t,s,R]=PLAAT[k],c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,1024,512);
  g.fillStyle=b;for(let i=0;i<18;i++){if(i&1)continue;g.beginPath();g.moveTo(270,270);g.arc(270,270,1100,i/18*2*PI,(i+1)/18*2*PI);g.fill()}for(const[x,y,r]of[[955,70,34],[900,455,28],[590,60,24]])poot(g,x,y,r,b);
  g.save();g.translate(270,262);g.scale(2.45,2.45);kop(g,s);g.restore();g.fillStyle=t;g.textAlign='center';g.textBaseline='middle';const hg=R.length===1?210:R.length===2?165:125;g.font='900 '+hg+'px "Arial Black",Arial,sans-serif';R.forEach((q,i)=>g.fillText(q,752,262+(i-(R.length-1)/2)*hg*.98,455));
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=14;g.strokeRect(14,14,996,484);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x}
export function zetBorden(T,{track,off,H,F,balk,vrij,mesh,B,DK}){
  const P=track.P,V=PLAAT.map(()=>new B),PAAL=[.36,.37,.38];let n=0;
  const bord=(f,w,u,k)=>{const h=w/2;V[k].poly([f.p(0,w/2,u),f.p(0,-w/2,u),f.p(0,-w/2,u+h),f.p(0,w/2,u+h)],[[1,0],[0,0],[0,1],[1,1]],[1,1,1]);for(const e of[-1,1])balk('staal',f.p(-.12,e*w*.34,-.6),f.p(-.12,e*w*.34,u+h-.1),.2,PAAL);balk('lak',f.p(-.09,-w/2,u+h/2),f.p(-.09,w/2,u+h/2),.08,DK,h);n++};
  // aan weerszijden, naar de aankomende rijder gedraaid
  for(let i=16,k=0;i<track.N-6;i+=13,k++){const m=k&1?1:-1,l=m*(P[i].W+7+(k*7%5)),[x,z]=off(i,l);if(!vrij(x,z,5.5))continue;bord(F(x,z,P[i].h+PI-m*.42),k%4===2?8.5:6,1.1,k*5%6)}
  // reuzenbord achter elke bocht
  for(const q of track.noten){const i=Math.min(track.N-1,q.i+10),[x,z]=off(i,-q.s*26);if(vrij(x,z,12))bord(F(x,z,P[i].h+PI+q.s*.35),17,1.6,(q.i+q.g)%6)}
  // poort met Max boven elke schans, ruim boven je dak
  for(const[j,i0]of track.lippen.entries()){const i=Math.round(i0)-14,p=P[i],w=p.W+3.2,A=off(i,-w),Z=off(i,w),y=p.y+9.2,f={...F(p.x,p.z,p.h+PI,y)};for(const q of[A,Z])balk('staal',[q[0],H(...q)-.6,q[1]],[q[0],y+4.6,q[1]],.45,PAAL);for(const u of[-.15,4.55])balk('staal',[A[0],y+u,A[1]],[Z[0],y+u,Z[1]],.3,PAAL);
    for(const e of[-1,0,1]){const c={p:(a,b,u)=>f.p(a,b+e*7.4,u)};V[(j+e+6)%6].poly([c.p(.2,3.5,.4),c.p(.2,-3.5,.4),c.p(.2,-3.5,4),c.p(.2,3.5,4)],[[1,0],[0,0],[0,1],[1,1]],[1,1,1])}n++}
  V.forEach((b,k)=>{if(b.i.length)mesh(b.geo(T),new T.MeshStandardMaterial({map:plaat(T,k),roughness:.6,side:T.DoubleSide,envMapIntensity:.9}),{naam:'max-'+k})});return n}
