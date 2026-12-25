// Texturen voor de omgeving: grondlagen (texture-array), bladeren en gras met eigen alphakanaal, decals, gevels.
import{tekenTwijgen}from'./twijgen.js';import{LICHT,halveer}from'./licht.js';
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const canvas=(w,h=w)=>{const c=self.document?document.createElement('canvas'):new OffscreenCanvas(w,h);c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});return[c,g]};
const A=new URL('./assets/',import.meta.url).href;
export async function img(p){const r=await fetch(A+p);if(!r.ok)throw Error('Ontbreekt: '+p);return createImageBitmap(await r.blob())}

// naadloze waarderuis, 0..1
function tileNoise(S,cells,seed){const r=rng(seed),g=Float32Array.from({length:cells*cells},r),o=new Float32Array(S*S);
  for(let y=0;y<S;y++){const fy=y/S*cells,iy=fy|0,ty=sm(0,1,fy-iy),a=iy*cells,b=(iy+1)%cells*cells;
    for(let x=0;x<S;x++){const fx=x/S*cells,ix=fx|0,tx=sm(0,1,fx-ix),jx=(ix+1)%cells;o[y*S+x]=mix(mix(g[a+ix],g[a+jx],tx),mix(g[b+ix],g[b+jx],tx),ty)}}return o}
function fbm(S,c,oct,seed){const o=new Float32Array(S*S);let amp=1,t=0;for(let k=0;k<oct;k++){const n=tileNoise(S,c<<k,seed+k*17);for(let i=0;i<o.length;i++)o[i]+=n[i]*amp;t+=amp;amp*=.55}for(let i=0;i<o.length;i++)o[i]/=t;return o}
export function noiseTexture(T){const S=256,a=fbm(S,4,5,1),b=fbm(S,8,4,9),c=fbm(S,16,3,31),d=new Uint8Array(S*S*4);
  const st=v=>255*cl((v-.5)*1.9+.5);for(let i=0;i<S*S;i++){d[i*4]=st(a[i]);d[i*4+1]=st(b[i]);d[i*4+2]=st(c[i]);d[i*4+3]=255}
  const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

const S=1024;
// normaal uit hoogte, naar RG; B=AO, A=ruwheid
function packN(out,o,h,k,rough,ao){for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,dx=(h[y*S+(x+1&1023)]-h[y*S+(x-1&1023)])*k,dy=(h[(y+1&1023)*S+x]-h[(y-1&1023)*S+x])*k,l=1/Math.hypot(dx,dy,1),j=o+i*4;
  out[j]=127.5-dx*l*127.5;out[j+1]=127.5+dy*l*127.5;out[j+2]=ao(h[i]);out[j+3]=rough(h[i])}}
const lum=(d,j)=>(d[j]*.3+d[j+1]*.59+d[j+2]*.11)/255;
function strokes(g,n,r,fn){for(let i=0;i<n;i++){const x=r()*S,y=r()*S;g.beginPath();const[x2,y2,cx,cy,c,w]=fn(x,y);g.strokeStyle=c;g.lineWidth=w;
  for(const ox of[0,S,-S])for(const oy of[0,S,-S]){if(x+ox<-90||x+ox>S+90||y+oy<-90||y+oy>S+90)continue;g.moveTo(x+ox,y+oy);g.quadraticCurveTo(cx+ox,cy+oy,x2+ox,y2+oy)}g.stroke()}}

// De zware teken- en rekenklussen staan los van three.js en lopen in rekendraden naast het bouwen van de wereld (tex-werker.js).
// Mag of kan dat ergens niet, dan gebeurt precies hetzelfde gewoon hier.
export const KLUS={grond:grondData,flora:floraData};
export function reken(klus){let w;const hier=async()=>klus==='koeien'?(await import('./koeien.js')).koeData():KLUS[klus]();return new Promise((goed,fout)=>{const zelf=()=>{w?.terminate();w=null;hier().then(goed,fout)};
  try{w=new Worker(new URL('./tex-werker.js',import.meta.url),{type:'module'});w.onmessage=e=>{const d=e.data;if(d.fout){console.warn('rekendraad:',d.fout);zelf()}else{w.terminate();goed(d.uit)}};w.onerror=e=>{e.preventDefault?.();zelf()};w.postMessage(klus)}catch{zelf()}})}
async function grondData(){
  const L=7,col=new Uint8Array(S*S*4*L),nrm=new Uint8Array(S*S*4*L),[c,g]=canvas(S);
  const px=b=>{g.drawImage(b,0,0,S,S);return g.getImageData(0,0,S,S).data};
  const tone=[[1,.96,.8],[1.42,1.2,.92],[1.02,1.1,1.14]];// kleurcorrectie per fotoscan
  const scans=['forrest_ground_01','forest_leaves_03','gravel_road'];
  const all=await Promise.all(scans.flatMap(n=>['Diffuse','nor_gl','arm'].map(k=>img(`tex/${n}_${k}.jpg`))));
  scans.forEach((_,l)=>{const o=l*S*S*4,[a,b,e]=tone[l];let d=px(all[l*3]);for(let j=0;j<d.length;j+=4){col[o+j]=cl(d[j]*a,0,255);col[o+j+1]=cl(d[j+1]*b,0,255);col[o+j+2]=cl(d[j+2]*e,0,255);col[o+j+3]=255*lum(d,j)}
    d=px(all[l*3+1]);for(let j=0;j<d.length;j+=4){nrm[o+j]=d[j];nrm[o+j+1]=d[j+1]}
    d=px(all[l*3+2]);for(let j=0;j<d.length;j+=4){nrm[o+j+2]=d[j];nrm[o+j+3]=d[j+1]}});
  const h=new Float32Array(S*S),n1=fbm(S,6,5,77),n2=fbm(S,3,4,12);
  const store=(l,k,rough,ao,kc=()=>1)=>{const d=g.getImageData(0,0,S,S).data,o=l*S*S*4;for(let i=0;i<S*S;i++){const j=i*4,f=kc(i);h[i]=lum(d,j);col[o+j]=cl(d[j]*f,0,255);col[o+j+1]=cl(d[j+1]*f,0,255);col[o+j+2]=cl(d[j+2]*f,0,255);col[o+j+3]=255*h[i]}packN(nrm,o,h,k,rough,ao)};
  {// 3 asfalt, 2 m per tegel: steenslag in bitumen
    const r=rng(5);g.fillStyle='#4b4a48';g.fillRect(0,0,S,S);
    for(let i=0;i<52000;i++){const x=r()*S,y=r()*S,q=1+r()*r()*3.6,v=80+r()*46+(r()<.04?30:0),w=r()*12;g.fillStyle=`rgba(${v+w},${v+w*.5},${v-w*.4},${.55+r()*.4})`;
      g.beginPath();for(let k=0;k<5;k++){const a=k*1.257+r()*.7;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
    store(3,2.2,v=>205+30*(1-v),v=>190+65*cl(v*2),i=>.84+.32*n1[i])}
  {// 4 klinkers in keperverband, cel 10,24 cm bij 2,048 m per tegel... 20 cellen
    const n=20,u=S/n,r=rng(8),tint=Array.from({length:997},()=>{const a=r(),b=r();return a<.62?[116+b*22,76+b*14,60+b*11]:a<.86?[100+b*16,68+b*9,57+b*8]:[128+b*18,92+b*14,71+b*11]}),im=g.createImageData(S,S),d=im.data;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const cx=x/u|0,cy=y/u|0,k=((cx-cy)%4+4)%4,fx=x/u-cx,fy=y/u-cy;let bx=cx,by=cy,lx,ly;
      if(k<2){bx=(cx-k+n)%n;lx=(fx+k)/2;ly=fy}else{const q=k-2;by=(cy+q-1+n)%n;lx=fx;ly=(fy+1-q)/2;bx=(cx+500)}// ligt of staat
      const ex=Math.min(lx,1-lx)*(k<2?2:1)*u,ey=Math.min(ly,1-ly)*(k<2?1:2)*u,e=Math.min(ex,ey)+(n1[y*S+x]-.5)*3,t=sm(1.6,5.5,e),q=tint[(bx*31+by*137)%997],i=y*S+x,s=(.78+.42*n1[i])*(1+(r()-.5)*.16);
      h[i]=t*(.72+.28*n1[i]);const j=i*4,z=1-t;d[j]=q[0]*s*t+58*z;d[j+1]=q[1]*s*t+54*z;d[j+2]=q[2]*s*t+42*z;d[j+3]=255}
    const o=4*S*S*4;for(let i=0;i<S*S*4;i+=4){col[o+i]=d[i];col[o+i+1]=d[i+1];col[o+i+2]=d[i+2];col[o+i+3]=255*h[i>>2]}packN(nrm,o,h,3.2,v=>232-36*v,v=>140+115*v)}
  {// 5 stoppelveld, 3 m
    const r=rng(21);g.fillStyle='#6b5438';g.fillRect(0,0,S,S);
    for(let i=0;i<9000;i++){const v=70+r()*55;g.fillStyle=`rgba(${v*1.15},${v*.9},${v*.62},.5)`;g.fillRect(r()*S,r()*S,2+r()*9,2+r()*7)}
    strokes(g,5200,r,(x,y)=>{const a=r()*6.28,l=8+r()*34,v=130+r()*80;return[x+Math.cos(a)*l,y+Math.sin(a)*l,x,y,`rgba(${v},${v*.84},${v*.52},.8)`,1+r()*1.6]});
    for(let row=0;row<20;row++)for(let k=0;k<230;k++){const x=r()*S,y=(row+.5)*S/20+(r()-.5)*11,v=150+r()*80;g.strokeStyle=`rgb(${v},${v*.86},${v*.52})`;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y-7-r()*9);g.stroke()}
    strokes(g,700,r,(x,y)=>[x+(r()-.5)*18,y-8-r()*14,x,y-6,`rgba(${85+r()*30},${105+r()*30},45,.8)`,1.5]);
    store(5,2.4,()=>240,v=>130+125*cl(v*1.6),i=>.8+.4*n2[i])}
  {// 6 grasmat, 2,2 m
    const r=rng(33);g.fillStyle='#34421f';g.fillRect(0,0,S,S);
    strokes(g,30000,r,(x,y)=>{const a=r()*6.28,l=12+r()*42,b=(r()-.5)*24,v=.55+r()*.75,q=r();const c=q<.62?[82,108,48]:q<.92?[106,126,62]:[150,144,92];return[x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a)*l*.5+b,y+Math.sin(a)*l*.5+b,`rgb(${c[0]*v},${c[1]*v},${c[2]*v})`,1.2+r()*2.2]});
    store(6,2.6,()=>232,v=>105+150*cl(v*2),i=>.78+.44*n1[i])}
  return{col,nrm,L}}
// direct bruikbaar; de inhoud komt later (klaar), voor het eerste gebruik
export function groundArrays(T){const mk=srgb=>{const t=new T.DataArrayTexture(null,S,S,1);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;return t},col=mk(true),nrm=mk(false);
  return{col,nrm,klaar:reken('grond').then(d=>{for(const[t,a]of[[col,d.col],[nrm,d.nrm]]){const q=LICHT&&t===nrm?halveer(a,S,S,d.L):{data:a,width:S,height:S};t.image={...q,depth:d.L};t.needsUpdate=true;if(LICHT)t.onUpdate=()=>{t.image.data=null;t.onUpdate=null}}})}}

// Canvas met alpha -> textuur waarvan ook de doorzichtige pixels een passende kleur hebben (geen donkere randen).
function alphaData(c){const W=c.width,H=c.height,[o,g]=canvas(W,H),a=c.getContext('2d').getImageData(0,0,W,H).data;
  const pyr=[];let p=c;for(let w=W>>1,h=H>>1;w>=8&&h>=4;w>>=1,h>>=1){const[q,k]=canvas(w,h);k.drawImage(p,0,0,w,h);pyr.push(q);p=q}
  for(const q of pyr.reverse())for(let k=0;k<4;k++)g.drawImage(q,0,0,W,H);g.drawImage(c,0,0);
  const d=g.getImageData(0,0,W,H).data;for(let i=3;i<d.length;i+=4)d[i]=a[i];
  return{data:new Uint8Array(d.buffer),width:W,height:H}}

// uitsnede met sleutelfunctie -> sprite
function cut(src,[x,y,w,h],key,k2){const[c,g]=canvas(w,h);g.drawImage(src,x,y,w,h,0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data;let e;
  if(k2){const[,q]=canvas(w,h);q.drawImage(k2,x,y,w,h,0,0,w,h);e=q.getImageData(0,0,w,h).data}
  for(let i=0;i<w*h;i++)d[i*4+3]=255*key(e||d,i*4,x+i%w,y+(i/w|0));g.putImageData(im,0,0);return c}
const recolor=(c,f)=>{const[o,g]=canvas(c.width,c.height);g.drawImage(c,0,0);const im=g.getImageData(0,0,o.width,o.height),d=im.data;for(let i=0;i<d.length;i+=4){const q=f(d[i],d[i+1],d[i+2]);d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2]}g.putImageData(im,0,0);return o};
// stempel: voet van de sprite (bx,by in 0..1) op x,y, hoek a (0 = omhoog), lengte len in px
function stamp(g,s,x,y,a,len,bx=.5,by=1,flip=1,al=1){const k=len/s.height;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(a);g.scale(k*flip,k);g.drawImage(s,-s.width*bx,-s.height*by);g.restore()}

export function floraAtlases(T){const uit={};for(const k of['trees','under','decals']){const t=uit[k]=new T.DataTexture(null,1,1);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4}
  uit.klaar=reken('flora').then(d=>{for(const k in d){uit[k].image=LICHT?halveer(d[k].data,d[k].width,d[k].height):d[k];uit[k].needsUpdate=true}});return uit}
async function floraData(){
  const[firD,firN,pine,shr,grs,fD,fA]=await Promise.all(['twigs/fir_tree_01_twig_diff_1k.jpg','twigs/fir_tree_01_twig_nor_gl_1k.jpg','twigs/pine_tree_01_twig_diff_1k.jpg','shrub_04/textures/shrub_04_diff_1k.jpg','grass_medium_01/textures/grass_medium_01_diff_1k.jpg','fern_02/textures/fern_02_diff_1k.jpg','fern_02/textures/fern_02_arm_1k.jpg'].map(img));
  // spar: alpha uit de normal map (vlakke achtergrondkleur)
  const[,q]=canvas(1);q.drawImage(firN,950,120,1,1,0,0,1,1);const bg=q.getImageData(0,0,1,1).data;
  const fk=(d,j,x,y)=>x+1.04*y>1697||y>625+(x-298)*1.45||(x<228&&y<92)?0:sm(16,44,Math.hypot(d[j]-bg[0],d[j+1]-bg[1],d[j+2]-bg[2]));
  const fir=[[200,45,230,275],[665,35,295,342],[310,405,355,390],[650,460,335,390],[545,95,60,138]].map(b=>recolor(cut(firD,b,fk,firN),(r,g,b)=>[r*1.3,g*1.2,b*.98]));
  const pk=(d,j)=>sm(22,52,Math.max(d[j],d[j+1],d[j+2]));
  const p1=cut(pine,[30,40,198,412],(d,j,x,y)=>y>375&&x<70?0:pk(d,j)),p2r=cut(pine,[665,345,295,185],(d,j,x,y)=>y<410-.6*(x-650)||y>482+(x-640)*.67?0:pk(d,j));
  const[p2,pg]=canvas(185,295);pg.translate(0,295);pg.rotate(-Math.PI/2);pg.drawImage(p2r,0,0);
  const pines=[p1,p2].map(c=>recolor(c,(r,g,b)=>[r*1.02,g*1.12,b*.8]));
  // losse gescande bladeren: voet, top, breedte
  const lf=[[140,325,218,103,76],[586,330,562,80,80],[521,640,490,412,102],[684,593,645,397,86],[60,960,138,740,74],[307,935,292,658,92],[463,945,432,717,102],[627,898,583,702,86]].map(([x,y,u,v,w])=>{const L=Math.hypot(u-x,v-y),[c,g]=canvas(Math.ceil(w*.62),Math.ceil(L*.62));g.scale(.62,.62);const W=w,m=W/2;g.beginPath();g.moveTo(m-2,L);g.bezierCurveTo(m-3,L*.8,1,L*.72,2,L*.45);g.bezierCurveTo(4,L*.2,m*.7,L*.06,m,1);g.bezierCurveTo(W-m*.7,L*.06,W-4,L*.2,W-2,L*.45);g.bezierCurveTo(W-1,L*.72,m+3,L*.8,m+2,L);g.fill();g.globalCompositeOperation='source-in';/* geen clip: die heeft in een rekendraad geen zachte rand */g.translate(m,L);g.rotate(-Math.atan2(u-x,-(v-y)));g.drawImage(shr,-x,-y);return c});
  const tints={goud:[186,148,66],oranje:[176,108,50],roest:[132,86,54],geel:[176,162,78],olijf:[122,128,58],groen:[92,112,52],donker:[70,90,46]};
  const leaf=Object.fromEntries(Object.entries(tints).map(([k,t])=>[k,lf.map(c=>recolor(c,(r,g,b)=>{const v=(r*.3+g*.55+b*.15)/122;return[t[0]*v,t[1]*v,t[2]*v]}))]));
  const[c,g]=canvas(2048);
  const cell=(i,fn)=>{g.save();g.translate((i&1)*1024,(i>>1)*1024);g.beginPath();g.rect(2,2,1020,1020);g.clip();fn();g.restore()};
  const twig=(x,y,u,v,w,col='#4a3b2c')=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2+(v-y)*.08,(y+v)/2-(u-x)*.08,u,v);g.stroke()};
  tekenTwijgen(g,{pines,fir});// de twijgen van de bomen: bomen.js
  const leafy=(seed,pal,n,big)=>()=>{const r=rng(seed),tw=[];for(let k=0;k<11;k++){const f=.06+k/11*.8,y=1000-f*800,s=k&1?1:-1,a=s*(1.15-.5*f)+(r()-.5)*.2,L=mix(470,260,f);tw.push([512+(r()-.5)*20,y,512+Math.sin(a)*L,y-Math.cos(a)*L*.85,a])}tw.push([512,560,512,110,0]);
    twig(512,1022,512,150,10);for(const t of tw)twig(t[0],t[1],t[2],t[3],5);
    for(let k=0;k<n;k++){const t=tw[r()*12|0],f=.12+r()*.95,x=mix(t[0],t[2],f)+(r()-.5)*46,y=mix(t[1],t[3],f)+(r()-.5)*46,P=leaf[pal[r()*pal.length|0]];stamp(g,P[r()*8|0],x,y,t[4]+(r()<.5?-1:1)*(.35+r()*.9),big*(.7+r()*.5),.5,1,r()<.5?1:-1,1);}
  };
  cell(3,leafy(7,['groen','groen','olijf','donker','donker','groen'],560,74));
  // ondergroei-atlas 2048x1024
  const[u,h]=canvas(2048,1024);const r=rng(11);
  const gk=(d,j)=>sm(16,46,Math.max(d[j],d[j+1],d[j+2])),tuft=[[205,765,304,131],[600,775,205,100],[30,890,160,106],[245,910,265,92],[590,882,210,133]].map(b=>recolor(cut(grs,b,gk),(r,g,b)=>[r*1.06+3,g*1.4+6,b*1.1])),seed=[[500,316,96,296],[964,232,52,336],[692,288,28,284]].map(b=>recolor(cut(grs,b,gk),(r,g,b)=>[r*.98+4,g*1.12+8,b*.86]));
  for(let k=0;k<17;k++){const t=tuft[r()*5|0],e=(r()+r())-1,s=(1.7+r()*1.75)*(1-.6*Math.abs(e));h.save();h.translate(512+e*330,508+r()*4);h.rotate((r()-.5)*.25);h.scale(r()<.5?s:-s,s*1.15);h.drawImage(t,-t.width/2,-t.height);h.restore()}
  h.save();h.beginPath();h.rect(0,514,1024,510);h.clip();for(let k=0;k<30;k++){const t=seed[r()*3|0];stamp(h,t,512+((r()+r())-1)*400,1010,(r()-.5)*.42,330+r()*150,.5,1,r()<.5?1:-1)}
  for(let k=0;k<150;k++){const e=r()+r()-1,x=512+e*440,a=(r()-.5)*.9,l=(170+r()*280)*(1-.5*Math.abs(e)),v=.7+r()*.6,q=r()<.16;h.strokeStyle=q?`rgb(${166*v},${152*v},${96*v})`:`rgb(${86*v},${116*v},${48*v})`;h.lineWidth=2.2+r()*2.4;h.beginPath();h.moveTo(x,1020);h.quadraticCurveTo(x+a*l*.25,1020-l*.7,x+a*l,1020-l);h.stroke()}
  for(let k=0;k<13;k++){const t=tuft[r()*5|0],e=r()+r()-1,s=(1.2+r()*1.1)*(1-.5*Math.abs(e));h.save();h.translate(512+e*370,1022);h.scale(r()<.5?s:-s,s*1.3);h.drawImage(t,-t.width/2,-t.height);h.restore()}h.restore();
  const ak=(d,j)=>sm(242,212,d[j+1]);// varenblad: alpha uit de arm-kaart
  const fr=[[88,108,150,860],[330,20,150,760]].map(b=>recolor(cut(fD,b,ak,fA),(r,g,b)=>[r*1.45+14,g*1.35,b*.9]));
  h.drawImage(fr[0],1032,6,240,1012);h.drawImage(recolor(fr[1],(r,g,b)=>[g*1.35,g*.98,b*.7]),1288,6,240,1012);
  // liggend blad
  for(let k=0;k<74;k++){const P=leaf[['goud','oranje','roest','roest','geel'][r()*5|0]],a=r()*6.28,d=Math.sqrt(r())*225;stamp(h,P[r()*8|0],1792+Math.cos(a)*d,256+Math.sin(a)*d,r()*6.28,34+r()*18,.5,.5)}
  {// mais, half verdord
    h.save();h.beginPath();h.rect(1538,514,508,508);h.clip();for(let p=0;p<4;p++){const x=1610+p*122+(r()-.5)*24;h.strokeStyle='#8a8346';h.lineWidth=9;h.beginPath();h.moveTo(x,1024);h.lineTo(x+(r()-.5)*16,560);h.stroke();
      for(let k=0;k<13;k++){const y=1000-k*33,s=k&1?1:-1,l=90+r()*70,v=.7+r()*.5,q=r()<.5;h.fillStyle=q?`rgb(${176*v},${150*v},${84*v})`:`rgb(${112*v},${124*v},${50*v})`;h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+s*l*.5,y-70,x+s*l,y+20+r()*30);h.quadraticCurveTo(x+s*l*.45,y-46,x,y+12);h.fill()}
      h.strokeStyle='#a48a55';h.lineWidth=3;for(let k=-3;k<4;k++){h.beginPath();h.moveTo(x,575);h.quadraticCurveTo(x+k*5,545,x+k*11,528);h.stroke()}}h.restore()}
  // decals op de weg, 1024: 4x4 cellen van 256... grote cellen van 512
  const[dc,d]=canvas(1024);const crack=(x,y,a,n,w)=>{d.lineCap='round';for(let i=0;i<n;i++){const nx=x+Math.cos(a)*9,ny=y+Math.sin(a)*9;d.strokeStyle=`rgba(22,21,20,${.55+r()*.4})`;d.lineWidth=w*(.5+r());d.beginPath();d.moveTo(x,y);d.lineTo(nx,ny);d.stroke();x=nx;y=ny;a+=(r()-.5)*.95;a+=(0-Math.sin(a-crack.dir))*.18;if(r()<.05&&w>1.2){const o=crack.dir;crack.dir=a+(r()<.5?1:-1);crack(x,y,crack.dir,n*.3|0,w*.6);crack.dir=o}}};
  const dq=(i,f)=>{d.save();d.translate((i&1)*512,(i>>1)*512);d.beginPath();d.rect(4,4,504,504);d.clip();f();d.restore()};
  dq(0,()=>{for(const x of[180,330]){crack.dir=Math.PI/2;crack(x,12,Math.PI/2,55,2.6)}});
  dq(1,()=>{for(let k=0;k<7;k++){crack.dir=r()*6.28;crack(256+(r()-.5)*150,256+(r()-.5)*150,crack.dir,22,2.2)}});
  dq(2,()=>{// reparatievak
    d.fillStyle='rgba(47,46,46,.93)';d.beginPath();const e=[[34,30],[478,38],[470,482],[40,474]];e.forEach((p,i)=>{const n=e[(i+1)%4];for(let k=0;k<12;k++)d.lineTo(mix(p[0],n[0],k/12)+(r()-.5)*7,mix(p[1],n[1],k/12)+(r()-.5)*7)});d.closePath();d.fill();d.lineWidth=7;d.strokeStyle='rgba(20,20,20,.8)';d.stroke();for(let k=0;k<7000;k++){const v=45+r()*75;d.fillStyle=`rgba(${v},${v},${v},.6)`;d.fillRect(44+r()*424,42+r()*424,1+r()*3,1+r()*3)}});
  dq(3,()=>{for(let k=0;k<34;k++){const P=leaf[['goud','oranje','roest','roest','geel','olijf'][r()*6|0]];stamp(d,P[r()*8|0],40+r()*430,40+r()*430,r()*6.28,30+r()*14,.5,.5)}});
  return{trees:alphaData(c),under:alphaData(u),decals:alphaData(dc)}}

const tex=(T,c,srgb=true,rep=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
function normalOf(T,c,k){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,[o,g]=canvas(W,H),im=g.createImageData(W,H),h=(x,y)=>lum(d,(((y+H)%H)*W+(x+W)%W)*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(h(x+1,y)-h(x-1,y))*k,dy=(h(x,y+1)-h(x,y-1))*k,l=1/Math.hypot(dx,dy,1),j=(y*W+x)*4;im.data[j]=127.5-dx*l*127.5;im.data[j+1]=127.5+dy*l*127.5;im.data[j+2]=127.5+l*127.5;im.data[j+3]=255}g.putImageData(im,0,0);return tex(T,o,false)}
export function buildingTextures(T){const r=rng(90);
  // baksteen: 8 stenen x 14 lagen = 1,76 x 0,88 m
  const[b,g]=canvas(1024,512);g.fillStyle='#a39684';g.fillRect(0,0,1024,512);const bw=128,bh=512/14;for(let y=0;y<14;y++)for(let x=-1;x<9;x++){const rr=rng((y*9+(x+8)%8)*77+5),v=.72+rr()*.42,ox=(y&1)*64;g.fillStyle=`rgb(${176*v},${(112+rr()*22)*v},${(88+rr()*18)*v})`;g.fillRect(x*bw+ox+2.5,y*bh+2.5,bw-5,bh-5)}
  for(let k=0;k<26000;k++){g.fillStyle=r()<.5?'rgba(30,18,10,.13)':'rgba(255,235,215,.09)';g.fillRect(r()*1024,r()*512,1+r()*4,1+r()*3)}
  // dakpannen: 4 x 4 = 0,9 x 1,3 m
  const[t,q]=canvas(512);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v0=.84+r()*.22;for(let i=0;i<128;i++){const f=i/128,s=f<.72?Math.sin(f/.72*Math.PI)*.75+.3:.32+.5*(f-.72)/.28;q.fillStyle=`rgb(${205*v0*s},${200*v0*s},${196*v0*s})`;q.fillRect(x*128+i,y*128,1,128)}const gr=q.createLinearGradient(0,y*128,0,y*128+128);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.16,'rgba(0,0,0,.12)');gr.addColorStop(.9,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.35)');q.fillStyle=gr;q.fillRect(x*128,y*128,128,128)}
  for(let k=0;k<9000;k++){q.fillStyle=r()<.7?'rgba(40,45,20,.12)':'rgba(200,200,170,.12)';q.fillRect(r()*512,r()*512,1+r()*6,1+r()*5)}
  // planken
  const[p,w]=canvas(512);for(let x=0;x<8;x++){const v=120+r()*60;w.fillStyle=`rgb(${v},${v},${v})`;w.fillRect(x*64,0,64,512);for(let k=0;k<70;k++){w.fillStyle=`rgba(0,0,0,${r()*.13})`;w.fillRect(x*64+r()*62,0,1+r()*2,512)}w.fillStyle='rgba(0,0,0,.8)';w.fillRect(x*64,0,4,512)}
  // ramen en deuren, 4 cellen
  const[e,d]=canvas(1024,512);const glass=(x,y,W,H)=>{const a=d.createLinearGradient(x,y,x+W*.5,y+H);a.addColorStop(0,'#5d6d78');a.addColorStop(.4,'#232a2e');a.addColorStop(1,'#12161a');d.fillStyle=a;d.fillRect(x,y,W,H);d.fillStyle='rgba(225,218,200,.32)';d.fillRect(x+3,y+3,W*.17,H-6);d.fillRect(x+W*.83-3,y+3,W*.17,H-6);d.fillStyle='rgba(0,0,0,.45)';d.fillRect(x,y,W,8)};
  const win=(x,n,m)=>{d.fillStyle='#e9e5da';d.fillRect(x,0,256,512);d.fillStyle='#31473a';d.fillRect(x+12,12,232,488);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const W=208/n,H=464/m;glass(x+24+i*W+5,24+j*H+5,W-10,H-10)}};
  win(0,2,1);win(256,2,3);
  d.fillStyle='#e9e5da';d.fillRect(512,0,256,512);d.fillStyle='#24402f';d.fillRect(532,16,216,496);glass(566,46,148,150);d.strokeStyle='rgba(0,0,0,.55)';d.lineWidth=5;d.strokeRect(562,236,72,240);d.strokeRect(648,236,72,240);d.fillStyle='#c9b476';d.fillRect(728,262,9,44);
  d.fillStyle='#2f4a37';d.fillRect(768,0,256,512);for(let k=0;k<12;k++){d.fillStyle='rgba(0,0,0,.42)';d.fillRect(768+k*21.4,0,2.5,512)}d.strokeStyle='#dcd6c6';d.lineWidth=9;d.strokeRect(774,6,120,506);d.strokeRect(898,6,120,506);d.lineWidth=6;for(const x of[774,898]){d.beginPath();d.moveTo(x,506);d.lineTo(x+120,256);d.moveTo(x,256);d.lineTo(x+120,256);d.stroke()}
  return{brick:tex(T,b),brickN:normalOf(T,b,1.5),roof:tex(T,t),roofN:normalOf(T,t,2.2),plank:tex(T,p),detail:tex(T,e,true,false)}}
export function bannerTexture(T,word,check){const[c,g]=canvas(2048,320);g.fillStyle='#17352f';g.fillRect(0,0,2048,320);g.fillStyle='#d98a2b';for(let k=-1;k<5;k++){g.beginPath();g.moveTo(k*70,320);g.lineTo(k*70+110,0);g.lineTo(k*70+145,0);g.lineTo(k*70+35,320);g.fill();g.beginPath();g.moveTo(2048-k*70,320);g.lineTo(2048-k*70-110,0);g.lineTo(2048-k*70-145,0);g.lineTo(2048-k*70-35,320);g.fill()}
  if(check)for(let x=0;x<64;x++)for(let y=0;y<2;y++){g.fillStyle=(x+y)&1?'#f3efe4':'#111';g.fillRect(x*32,256+y*32,32,32)}
  g.fillStyle='#f3efe4';g.font='italic 900 225px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.letterSpacing='26px';g.fillText(word,1024,check?132:166);return tex(T,c,true,false)}
