// Vrij rijden: de hele kaart is open. Hier staan de grond buiten de route, de rand van de wereld, botsen met de verre huizen,
// en de grote kaart waarop je de auto neerzet waar je wilt.
import{inBlok}from'./dorp.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),hyp=Math.hypot;
const RUST=52;// zo ver van de rand houdt de wereld op
export function makeVrij({track,world,map,zet,dicht}){
  const[X0,Z0,X1,Z1]=world.rand,rijbaar=map.roads.filter(r=>r.t!=='path'&&r.t!=='cycleway'),route=track.P.filter((_,i)=>i%3===0).map(p=>[p.x,p.z]);
  // wegen in vakken van 32 m, voor de afstand tot de rand van het wegdek
  const V=32,vak=new Map;for(const r of map.roads){const w=track.breed(r);if(!w)continue;for(let i=1;i<r.g.length;i++){const[a,b]=[r.g[i-1],r.g[i]],s=[a[0],a[1],b[0]-a[0],b[1]-a[1],w];for(let x=Math.floor((Math.min(a[0],b[0])-6)/V);x<=Math.floor((Math.max(a[0],b[0])+6)/V);x++)for(let z=Math.floor((Math.min(a[1],b[1])-6)/V);z<=Math.floor((Math.max(a[1],b[1])+6)/V);z++){const k=x*10007+z;vak.has(k)?vak.get(k).push(s):vak.set(k,[s])}}}
  const af=(x,z)=>{let m=9;for(const s of vak.get(Math.floor(x/V)*10007+Math.floor(z/V))||[]){const t=cl(((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1),0,1);m=Math.min(m,hyp(s[0]+s[2]*t-x,s[1]+s[3]*t-z)-s[4])}return m};
  // buiten de route ligt de getekende grond op een raster van 8 m en de weg daar 9 cm boven: de wielen volgen dat
  const ground=(x,z,h=-1)=>{const q=track.nearest(x,z,h),d=q?hyp(q.lat,Math.max(0,Math.abs(q.al)-2)):99;if(d<11)return track.ground(x,z,h);const y=world.hoogte(x,z)+.09*(1-sm(-.1,.9,af(x,z)));return d>14?y:track.ground(x,z,h)+(y-track.ground(x,z,h))*sm(11,14,d)};
  const baan={...track,ground};
  // muren van de verre huizen: rondjes langs de gevel
  const C=8,rooster=new Map;for(const b of world.huizen){const c=Math.cos(b.a),s=Math.sin(b.a),L=b.L/2,w=b.w/2,p=(u,v)=>{const x=b.x+u*c-v*s,z=b.z+u*s+v*c,k=Math.floor(x/C)*10007+Math.floor(z/C);rooster.has(k)?rooster.get(k).push([x,z]):rooster.set(k,[[x,z]])};
    for(const[l,f]of[[L,t=>{p(t,w-.4);p(t,.4-w)}],[w,t=>{p(L-.4,t);p(.4-L,t)}]]){const m=Math.max(.01,l-.4),n=Math.max(1,Math.ceil(2*m/.8));for(let i=0;i<=n;i++)f(-m+2*m*i/n)}}
  function hit(x,z,r){const o=world.hit(x,z,r);if(o)return o;const a=Math.floor(x/C),b=Math.floor(z/C);let best=null,bd=(r+.4)**2;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const q of rooster.get(i*10007+j)||[]){const d=(x-q[0])**2+(z-q[1])**2;if(d<bd){bd=d;best=q}}return best&&{x:best[0],z:best[1],r:.4}}
  // rand van de wereld: zacht tegenhouden. true = je staat ertegenaan
  function rand(c){const x=cl(c.x,X0+RUST,X1-RUST),z=cl(c.z,Z0+RUST,Z1-RUST);if(x===c.x&&z===c.z)return false;c.x=x;c.z=z;c.v*=.9;return true}
  const binnen=(g,x,z)=>{let o=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const a=g[i],b=g[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
  // past de auto (4 m lang) hier, met de neus in richting h?
  const past=(x,z,h)=>{if(x<X0+RUST||z<Z0+RUST||x>X1-RUST||z>Z1-RUST)return false;for(const l of[-1.5,0,1.5])if(hit(x+Math.sin(h)*l,z+Math.cos(h)*l,1.05))return false;return!map.buildings.some(b=>binnen(b,x,z))&&!world.huizen.some(b=>inBlok(b,x,z,.5))&&!map.water.some(b=>binnen(b,x,z))};
  function plek(x,z,h){x=cl(x,X0+RUST+2,X1-RUST-2);z=cl(z,Z0+RUST+2,Z1-RUST-2);if(past(x,z,h))return[x,z];for(let r=1;r<60;r+=.8)for(let a=0,n=Math.ceil(r*5);a<n;a++){const u=x+Math.sin(a/n*6.283)*r,v=z+Math.cos(a/n*6.283)*r;if(past(u,v,h))return[u,v]}return[x,z]}
  // dichtstbijzijnde weg (of de route): punt, richting en afstand
  function opWeg(x,z){let b=null;const doe=g=>{for(let i=1;i<g.length;i++){const p=g[i-1],q=g[i],u=q[0]-p[0],v=q[1]-p[1],t=cl(((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1),0,1),X=p[0]+u*t,Z=p[1]+v*t,d=hyp(X-x,Z-z);if((!b||d<b.d)&&X>X0+RUST&&X<X1-RUST&&Z>Z0+RUST&&Z<Z1-RUST)b={x:X,z:Z,h:Math.atan2(u,v),d}}};for(const r of rijbaar)doe(r.g);doe(route);return b}
  const mee=(h,yaw)=>Math.cos(h-yaw)<0?wrap(h+Math.PI):h;

  // ---------- de grote kaart ----------
  const el=document.querySelector('#kaart'),cv=el.querySelector('canvas'),q=cv.getContext('2d'),knop=n=>el.querySelector('[data-a='+n+']');let open=false,mx=0,mz=0,k=.3,dpr=1,doel=null,auto=null,foto=null;
  const naar=(x,z)=>[(x-mx)*k+innerWidth/2,(z-mz)*k+innerHeight/2],terug=(X,Y)=>[(X-innerWidth/2)/k+mx,(Y-innerHeight/2)/k+mz],kmin=()=>Math.min(innerWidth/(X1-X0),innerHeight/(Z1-Z0))*.95;
  const kaartFoto=()=>{if(foto)return;foto=new Image;foto.onload=teken;foto.src=new URL('./assets/'+map.aerial.file,import.meta.url).href};
  const pijl=(x,z,h,kl,r)=>{const[X,Y]=naar(x,z);q.save();q.translate(X,Y);q.rotate(Math.PI-h);q.beginPath();q.moveTo(0,-r);q.lineTo(r*.72,r*.8);q.lineTo(0,r*.42);q.lineTo(-r*.72,r*.8);q.closePath();q.fillStyle=kl;q.strokeStyle='#0b120b';q.lineWidth=3;q.lineJoin='round';q.stroke();q.fill();q.restore()};
  const greep=()=>{const[X,Y]=naar(doel.x,doel.z);return[X+Math.sin(doel.h)*58,Y+Math.cos(doel.h)*58]};
  function teken(){if(!open)return;const W=innerWidth,H=innerHeight;dpr=Math.min(devicePixelRatio,2);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    k=cl(k,kmin(),9);mx=cl(mx,X0,X1);mz=cl(mz,Z0,Z1);q.setTransform(dpr,0,0,dpr,0,0);q.fillStyle='#1c2a1c';q.fillRect(0,0,W,H);
    const a=map.aerial,[x0,y0]=naar(a.x0,a.z0),[x1,y1]=naar(a.x1,a.z1);if(foto?.complete&&foto.naturalWidth)q.drawImage(foto,x0,y0,x1-x0,y1-y0);
    q.save();q.translate(W/2-mx*k,H/2-mz*k);q.scale(k,k);q.lineCap=q.lineJoin='round';
    q.fillStyle='#b5613f';q.strokeStyle='#0008';q.lineWidth=1/k;q.beginPath();for(const b of map.buildings){b.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath()}for(const b of world.huizen){const c=Math.cos(b.a),s=Math.sin(b.a);[[1,1],[1,-1],[-1,-1],[-1,1]].forEach(([u,v],i)=>{const e=u*b.L/2,f=v*b.w/2,x=b.x+e*c-f*s,z=b.z+e*s+f*c;i?q.lineTo(x,z):q.moveTo(x,z)});q.closePath()}q.fill();if(k>.8)q.stroke();
    const lijn=(g,w,kl)=>{q.beginPath();g.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.lineWidth=w;q.strokeStyle=kl;q.stroke()},br=r=>Math.max((track.breed(r)||.8)*2,(r.t==='primary'?6:/track|service|path|cycleway/.test(r.t)?1.6:3.4)/k);
    for(const r of map.roads)lijn(r.g,br(r)+2.4/k,'#0b120bb0');for(const r of map.roads)lijn(r.g,br(r),r.t==='primary'?'#f2c230':r.t==='track'||r.t==='path'?'#c9a878':r.t==='cycleway'?'#c98a7a':'#f4f1e8');
    q.strokeStyle='#0009';q.lineWidth=3/k;q.setLineDash([12/k,9/k]);q.strokeRect(X0+RUST,Z0+RUST,X1-X0-RUST*2,Z1-Z0-RUST*2);q.setLineDash([]);q.restore();
    // straatnamen langs de weg, niet over elkaar heen
    q.font='700 15px Archivo,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';const bezet=[];for(const r of map.roads){if(!r.n||r.t==='cycleway')continue;let L=0;const D=r.g.map((p,i)=>L+=i?hyp(p[0]-r.g[i-1][0],p[1]-r.g[i-1][1]):0),w=q.measureText(r.n).width;if(L*k<w*.8)continue;for(const f of L*k>900?[.2,.5,.8]:[.5]){let i=1;while(i<D.length-1&&D[i]<L*f)i++;const A=r.g[i-1],B=r.g[i],t=(L*f-D[i-1])/(D[i]-D[i-1]||1),[X,Y]=naar(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t);if(X<0||Y<0||X>W||Y>H||bezet.some(b=>hyp(b[0]-X,b[1]-Y)<(b[2]===r.n?260:70)))continue;bezet.push([X,Y,r.n]);let h=Math.atan2(B[1]-A[1],B[0]-A[0]);if(Math.cos(h)<0)h+=Math.PI;q.save();q.translate(X,Y);q.rotate(h);q.lineWidth=4;q.strokeStyle='#0b120be0';q.strokeText(r.n,0,-13);q.fillStyle='#fff6e6';q.fillText(r.n,0,-13);q.restore()}}
    if(auto)pijl(auto.x,auto.z,auto.h,'#fff6e6',11);
    if(doel){const[X,Y]=naar(doel.x,doel.z),[gx,gy]=greep();q.strokeStyle='#0b120b';q.lineWidth=6;q.beginPath();q.moveTo(X,Y);q.lineTo(gx,gy);q.stroke();q.strokeStyle='#f3b04c';q.lineWidth=3;q.stroke();q.beginPath();q.arc(gx,gy,12,0,7);q.fillStyle='#f3b04c';q.strokeStyle='#0b120b';q.lineWidth=3;q.fill();q.stroke();pijl(doel.x,doel.z,doel.h,'#f3b04c',17)}
    knop('zet').disabled=knop('om').disabled=!doel;el.querySelector('p').textContent=doel?'Sleep aan het gele bolletje om de auto te draaien.':'Klik op een plek om de auto neer te zetten. Slepen verschuift de kaart, scrollen zoomt.'}
  const zoom=(f,X=innerWidth/2,Y=innerHeight/2)=>{const[a,b]=terug(X,Y);k=cl(k*f,kmin(),9);mx=a-(X-innerWidth/2)/k;mz=b-(Y-innerHeight/2)/k;teken()};
  function kies(X,Y){const[x,z]=terug(X,Y),w=opWeg(x,z),d=w&&w.d<Math.min(14,Math.max(2.5,12/k));doel=d?{x:w.x,z:w.z,h:mee(w.h,auto?.h||0)}:{x:cl(x,X0+RUST,X1-RUST),z:cl(z,Z0+RUST,Z1-RUST),h:doel?.h??auto?.h??0};teken()}
  const P=new Map;let stand='',gx=0,gy=0,weg=0,wijd=0;
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);gx=e.clientX;gy=e.clientY;weg=0;if(P.size===2){const[a,b]=[...P.values()];wijd=hyp(a[0]-b[0],a[1]-b[1]);stand='knijp';return}stand='schuif';if(doel){const[a,b]=greep();if(hyp(a-gx,b-gy)<26)stand='draai'}};
  cv.onpointermove=e=>{const v=P.get(e.pointerId);if(!v)return;const dx=e.clientX-v[0],dy=e.clientY-v[1];v[0]=e.clientX;v[1]=e.clientY;weg=Math.max(weg,hyp(e.clientX-gx,e.clientY-gy));
    if(stand==='knijp'&&P.size===2){const[a,b]=[...P.values()],w=hyp(a[0]-b[0],a[1]-b[1]);mx-=dx/2/k;mz-=dy/2/k;zoom(w/(wijd||w),(a[0]+b[0])/2,(a[1]+b[1])/2);wijd=w}else if(stand==='draai'){const[X,Y]=naar(doel.x,doel.z);doel.h=Math.atan2(e.clientX-X,e.clientY-Y);teken()}else if(stand==='schuif'&&weg>6){mx-=dx/k;mz-=dy/k;teken()}};
  cv.onpointerup=e=>{P.delete(e.pointerId);if(stand==='schuif'&&weg<=6)kies(e.clientX,e.clientY);if(!P.size)stand=''};cv.onpointercancel=e=>{P.delete(e.pointerId);if(!P.size)stand=''};
  cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-cl(e.deltaY,-240,240)*.0016),e.clientX,e.clientY)};cv.ondblclick=()=>klaar();
  function klaar(){if(!doel)return;const d=doel,[x,z]=plek(d.x,d.z,d.h);sluit(true);zet(x,z,d.h)}
  function sluit(stil){if(!open)return;open=false;P.clear();el.classList.add('hide');if(!stil)dicht()}
  const spring=p=>{doel={x:p.x,z:p.z,h:p.h};mx=p.x;mz=p.z;k=Math.max(k,1.6);teken()};
  knop('zet').onclick=klaar;knop('om').onclick=()=>{doel.h=wrap(doel.h+Math.PI);teken()};knop('dicht').onclick=()=>sluit();knop('in').onclick=()=>zoom(1.5);knop('uit').onclick=()=>zoom(1/1.5);knop('start').onclick=()=>spring(track.P[world.startIndex]);knop('eind').onclick=()=>spring(track.P[world.finishIndex]);
  addEventListener('resize',teken);
  return{baan,hit,rand,plek,opWeg:(x,z,yaw)=>{const w=opWeg(x,z);return w&&{...w,h:mee(w.h,yaw)}},klaar,sluit,get open(){return open},get doel(){return doel},
    toon(c){auto={x:c.x,z:c.z,h:c.yaw};doel=null;open=true;el.classList.remove('hide');kaartFoto();mx=c.x;mz=c.z;k=Math.max(kmin(),.45);teken()}}}
