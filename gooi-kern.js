// Spelregels van de Gooi- en smijtrace, los van beeld en geluid zodat ze droog te testen zijn.
// Alles wat gegooid wordt loopt in baanmeters: s = meters langs de baanpunten (2 m per punt), lat = meters naar rechts van het midden. Zo werkt het op elke baan, ook op hoge dekken.
// Wie geraakt wordt beslist dat zelf: elke speler rekent treffers alleen uit voor zijn eigen rijders (eigen=true) en meldt ze aan de rest.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));export const TOL=.95,VEILIG=2,WEG=4,PLU=14,MEEUW=2.6;
export const FLES=0,KRAT=1,GIER=2,KAAS=3,EEND=4,FRIK=5,PARAPLU=6,MEEUWEN=7,RAAK=9;
// kans per voorwerp; f = 0 voor wie op kop ligt en 1 voor de laatste
export const kansen=f=>[22,20-10*f,18-8*f,f>0?3+20*f:0,10+4*f,6+18*f,16-6*f,f>=.5?15*f*f:0];
export function kies(f,r=Math.random()){const K=kansen(f);let q=r*K.reduce((a,b)=>a+b,0);for(let i=0;i<8;i++)if((q-=K[i])<0)return i;return FLES}
export function maakKern({track,start,fin,uit=()=>{},op=()=>{}}){
  const P=track.P,rest=i=>track.rest?track.rest[cl(i,0,P.length-1)]:Math.max(0,fin-i)*2,ST=track.strengen;
  // baanmeters -> plek in de wereld; loopt door op de volgende weg als een keuzeroute ophoudt
  const plaats=(s,lat,o={})=>{const f=cl(s/2,0,P.length-1.001),i=Math.floor(f),u=f-i,a=P[i],b=P[i+1],h=a.h+Math.atan2(Math.sin(b.h-a.h),Math.cos(b.h-a.h))*u,far=Math.hypot(b.x-a.x,b.z-a.z)>8,w=far?0:u;o.h=h;o.i=i;o.x=a.x+(b.x-a.x)*w-Math.cos(h)*lat;o.z=a.z+(b.z-a.z)*w+Math.sin(h)*lat;const y=(a.y||0)+((b.y||0)-(a.y||0))*w;let g=y;try{const q=track.ground(o.x,o.z,i);if(Number.isFinite(q)&&Math.abs(q-y)<1.2)g=q}catch{}o.y=g;return o};
  // van een plek op de weg naar baanmeters
  const meter=(x,z,i)=>{const p=P[i];return i*2+cl((x-p.x)*Math.sin(p.h)+(z-p.z)*Math.cos(p.h),-3,3)};
  const kratten=[];for(const[a,b]of ST?ST.map(([a,b])=>[a<=start&&start<=b?start:a,Math.min(b,fin)]):[[start,fin]])for(let i=a+50,n=0;i<b-45;i+=68,n++){let j=i;while(j<i+20&&(P[j].gat||P[j].kp))j++;const W=P[j].W||3,m=W>5.5?4:W>3.4?3:2,r=Math.min(W-.7,4.6);for(let k=0;k<m;k++){const lat=-r+2*r*k/(m-1)+(n%2&&m>2?.35:0),q=plaats(j*2,lat);kratten.push({s:j*2,lat,x:q.x,y:q.y,z:q.z,h:q.h,weg:-1e9})}}
  let A=new Map,D=[],nu=0,teller=Math.floor(Date.now()/100)%1e8;const gezien={},orde=[];
  const maak=(id,naam,eigen)=>{const a={id,naam,eigen,x:0,y:0,z:0,yaw:0,v:0,i:start,lat:0,s:start*2,s0:start*2,vak:[],inv:-1,tol:0,tolR:1,glad:0,klad:null,boost:0,plu:-1,eendT:-9,duw:0,klaar:0,weg:false,hint:-1};A.set(id,a);return a};
  function zet(a,x,y,z,yaw,v,i,lat){a.x=x;a.y=y;a.z=z;a.yaw=yaw;a.v=v;if(i===undefined){const q=track.nearest(x,z,a.hint);if(!q){a.lat=99;return a}i=q.i;lat=q.lat;a.hint=i}a.i=i;a.lat=lat;a.s=meter(x,z,i);if(a.nieuw!==false){a.s0=a.s;a.nieuw=false}return a}
  const nog=a=>rest(a.i)-(a.s-a.i*2),stand=()=>[...A.values()].filter(a=>!a.weg||a.klaar).sort((a,b)=>a.klaar&&b.klaar?a.klaar-b.klaar:a.klaar?-1:b.klaar?1:nog(a)-nog(b)),plek=id=>stand().findIndex(a=>a.id===id)+1;
  const stuur=(a,...r)=>{const e=[++teller,Math.round(nu*100),...r];uit(a,e);return e};
  // wat er bij een worp hoort, voor iedereen hetzelfde
  function voeruit(a,e,t0){const k=e[2],[nr,,,s,lat,v,lv,doel]=e;const leef=[1.9,26,19,14][k];
    if(k<=KAAS)D.push({id:a.id+':'+nr,nr,van:a.id,k,s:s/10,s0:s/10,lat:lat/10,v:v/10,lv:lv/10,doel:orde[doel]||null,t0,t:t0,eind:t0+(k===KAAS&&v<0?4:leef),dy:0});
    else if(k===EEND){a.eendT=t0;for(const b of A.values()){if(!b.eigen||b===a||b.klaar||b.inv>nu)continue;const af=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);if(af>24)continue;if(b.plu>nu){b.plu=-1;b.inv=nu+1;op('blok',b,k,a);continue}const kant=Math.sign(b.lat-a.lat)||(nr%2?1:-1),W=(P[b.i]?.W||3)+.8;/* opzij, maar niet de sloot in */b.duw=Math.abs(b.lat)<W?cl(b.lat+kant*3,-W,W)-b.lat:0;b.inv=nu+1;op('kwaak',b,k,a)}}
    else if(k===FRIK)a.boost=t0+2.4;else if(k===PARAPLU)a.plu=t0+PLU;
    else if(k===MEEUWEN)D.push({id:a.id+':'+nr,nr,van:a.id,k,s:a.s,s0:a.s,lat:0,v:0,lv:0,doel:orde[doel]||null,t0,t:t0,eind:t0+MEEUW+3.4,dy:0,x:a.x,y:a.y+3,z:a.z});op('gooi',a,k)}
  function gooi(id,terug=false){const a=A.get(id);if(!a||!a.vak.length||a.tol>0||a.klaar)return-1;const k=a.vak.shift(),R=stand(),n=R.indexOf(a);let v=0,lv=0,d=-1,s=a.s,lat=cl(a.lat,-25,25);
    if(k===FLES){v=terug?Math.min(-8,a.v-34):a.v+30;s+=terug?-2.5:2.5;let b=null;for(const q of R)if(q!==a&&!q.klaar){const ds=(q.s-a.s)*(terug?-1:1);if(ds>2&&ds<60&&Math.abs(q.lat-a.lat)<5&&(!b||ds<b[0]))b=[ds,q]}if(b){const t=b[0]/Math.max(8,Math.abs(v-b[1].v));lv=cl((b[1].lat-a.lat)/Math.max(.15,t),-7,7)}}
    else if(k===KRAT||k===GIER)s-=5;
    else if(k===KAAS){s+=terug?-3:3;v=terug?-26:cl(a.v+17,46,78);if(!terug&&n>0){let m=n-1;while(m>=0&&R[m].klaar)m--;if(m>=0)d=orde.indexOf(R[m].id)}}
    else if(k===MEEUWEN){const q=R.find(q=>!q.klaar&&q!==a);if(q)d=orde.indexOf(q.id)}
    voeruit(a,stuur(a,k,Math.round(s*10),Math.round(lat*10),Math.round(v*10),Math.round(lv*10),d),nu);return k}
  // een gebeurtenis van een andere speler; elke maar een keer, oud nieuws van voor deze race telt niet
  function ontvang(id,L){const a=A.get(id);if(!a||a.eigen||!Array.isArray(L))return;for(const e of L.slice(-12)){if(!Array.isArray(e)||e.length>9||!e.every(Number.isFinite)||e[0]<=(gezien[id]||0))continue;gezien[id]=e[0];const t=e[1]/100;if(t<nu-6||t>nu+3)continue;if(e[2]===RAAK){const van=orde[e[3]];D=D.filter(d=>{if(d.van!==van||d.nr!==e[4])return true;if(d.k===MEEUWEN||d.k===GIER)return true;op('stuk',a,d.k,d);return false});if(e[5])a.plu=-1;op(e[5]?'blok':'raak',a,e[6]??0,A.get(van))}else if(Number.isInteger(e[2])&&e[2]>=0&&e[2]<=MEEUWEN&&e.length===8)voeruit(a,e,Math.min(t,nu))}}
  function treffer(a,d){const blok=a.plu>nu,vrij=a.inv>nu;if(vrij&&!blok){op('stuk',a,d.k,d);stuur(a,RAAK,orde.indexOf(d.van),d.nr,1,d.k);return}
    if(blok){a.plu=-1;a.inv=nu+1}else{if(d.k===GIER){a.glad=1.3;a.klad=['gier',nu+4];a.inv=nu+1.3+VEILIG}else if(d.k===MEEUWEN){a.klad=['meeuw',nu+4.6];a.glad=.5;a.inv=nu+.5+VEILIG}else{a.tol=TOL;a.tolR=d.nr%2?1:-1;a.inv=nu+TOL+VEILIG}}
    stuur(a,RAAK,orde.indexOf(d.van),d.nr,blok?1:0,d.k);op(blok?'blok':'raak',a,d.k,A.get(d.van))}
  const veeg=(a0,a1,b0,b1,L)=>{let d1=a1-b1,d0=a0-b0;if(Math.abs(b1-b0)>14)d0=d1;return Math.min(d0,d1)<L&&Math.max(d0,d1)>-L};
  function stap(t,dt){nu=t;
    for(const a of A.values()){if(a.tol>0)a.tol=Math.max(0,a.tol-dt);if(a.glad>0)a.glad=Math.max(0,a.glad-dt);if(a.klad&&a.klad[1]<nu)a.klad=null;if(a.weg||a.klaar)continue;
      for(const k of kratten)if(k.weg<nu&&Math.abs(k.s-a.s)<60&&Math.abs(k.lat-a.lat)<1.45&&veeg(k.s,k.s,a.s0,a.s,2)&&Math.abs(k.y-a.y)<2.2){k.weg=nu+WEG;if(a.eigen&&a.vak.length<2){const n=stand().filter(q=>!q.weg||q.klaar).length,f=n>1?(plek(a.id)-1)/(n-1):.5;const w=kies(f);a.vak.push(w);a.pakT=nu;op('krat',a,w,k)}else op('krat',a,-1,k)}}
    D=D.filter(d=>{const doel=A.get(d.doel);
      if(d.k===MEEUWEN){if(doel&&!doel.weg&&!doel.klaar&&d.t<d.t0+MEEUW&&nu>=d.t0+MEEUW&&doel.eigen&&!d.raak){d.raak=1;treffer(doel,d)}d.t=nu;return nu<d.eind&&!!doel}
      // in kleine stappen tot nu, ook als het bericht laat binnenkwam
      d.s0=d.s;let q=Math.min(2,nu-d.t);d.t=nu;while(q>1e-6){const h=Math.min(q,1/60);q-=h;d.s+=d.v*h;if(d.k===FLES)d.lat+=d.lv*h;if(d.k===KAAS&&d.v>0){const ds=doel?doel.s-d.s:1e9,wil=doel&&!doel.weg&&Math.abs(ds)<70?doel.lat:0;d.lat+=cl(wil-d.lat,-6.5*h,6.5*h);if(doel&&ds<-12)d.eind=Math.min(d.eind,nu+1)}
        if(ST){const k=ST.findIndex(w=>d.s0/2<=w[1]+.5);if(k>=0&&d.s/2>ST[k][1]&&track.vervolg[k]!==undefined&&track.vervolg[k]!==null){d.s=d.s0=track.vervolg[k]*2+(d.s-ST[k][1]*2)}}}
      if(d.s<0||d.s>(P.length-2)*2||nu>d.eind){op('op',null,d.k,d);return false}
      const w=plaats(d.s,d.lat,d);d.y+=d.k===FLES?1+1.3*Math.sin(cl((nu-d.t0)/1.9,0,1)*Math.PI):0;
      for(const a of A.values()){if(!a.eigen||a.weg||a.klaar)continue;if(d.van===a.id&&(d.k===FLES||d.k===KAAS||nu-d.t0<1.5))continue;const R=d.k===GIER?2.1:d.k===KAAS?1.7:1.5;if(Math.abs(d.lat-a.lat)<R&&veeg(d.s0,d.s,a.s0,a.s,d.k===GIER?1.9:2.3)&&Math.abs(d.y-a.y)<2.6){if(d.k===GIER){if(a.inv<=nu||a.plu>nu)treffer(a,d);continue}treffer(a,d);return false}}
      return true});
    for(const a of A.values())a.s0=a.s}
  // extra draai van de neus tijdens een tol of slip, alleen voor het oog
  const draai=a=>a.tol>0?a.tolR*Math.PI*2*(1-(a.tol/TOL)**1.6):a.glad>0?Math.sin(a.glad*9)*.3*Math.min(1,a.glad*2):0;
  return{kratten,get D(){return D},get A(){return A},get nu(){return nu},orde,rest,plaats,maak,zet,stand,plek,gooi,ontvang,stap,draai,leeg(){A=new Map;D=[];orde.length=0;for(const k of kratten)k.weg=-1e9;nu=0}}}
// Computerrijders: ze volgen de opgenomen richttijd-rit en schuiven daar opzij voor kratten en rommel. Geen botsvorm, dus nooit een onzichtbare muur.
export function maakBots(K,track,fin,rec){const P=track.P,L=[];let af=[0];for(let k=1;k<rec.length;k++)af.push(af[k-1]+Math.hypot(rec[k][0]-rec[k-1][0],rec[k][1]-rec[k-1][1],rec[k][2]-rec[k-1][2]));let hint=-1;const lat=rec.map(q=>{const n=track.nearest(q[0],q[2],q[13]??hint);hint=n?.i??hint;return n?cl(n.lat,-9,9):0}),eind=af.at(-1);
  const kop=q=>{const d=cl(q.d,0,eind-.01);while(q.k<rec.length-2&&af[q.k+1]<=d)q.k++;while(q.k>0&&af[q.k]>d)q.k--;return(d-af[q.k])/Math.max(1e-6,af[q.k+1]-af[q.k])};
  function erbij(id,naam,soort,vaart,d){const a=K.maak(id,naam,true),q={a,id,naam,soort,vaart,d,k:0,v:0,lat:0,o:0,wil:0,wilT:0,mikT:0,s:null,slim:.62+vaart*.2};a.bot=q;L.push(q);zet(q,0);a.s0=a.s;return q}
  function zet(q){const u=kop(q),a=rec[q.k],b=rec[q.k+1],m=(k)=>a[k]+(b[k]-a[k])*u,i=a[13],h=P[cl(i,0,P.length-1)].h,l0=lat[q.k]+(lat[q.k+1]-lat[q.k])*u,o=q.lat-l0,gx=m(8)||0,gz=m(9)||0,dx=-Math.cos(h)*o,dz=Math.sin(h)*o,yaw=a[3]+Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]))*u,s=q.s=[m(0)+dx,m(1)+(Math.abs(gx)<1?gx*dx:0)+(Math.abs(gz)<1?gz*dz:0),m(2)+dz,yaw+K.draai(q.a),q.v,0,m(6)||0,m(7)||0,gx,gz];K.zet(q.a,s[0],s[1],s[2],yaw,q.v,i,q.lat);return s}
  function stap(dt,mij,rijdt){for(const q of L){const a=q.a;if(a.klaar){q.v=Math.max(0,q.v-9*dt);continue}if(!rijdt){zet(q);continue}
      const u=kop(q),r=rec[q.k][4]+(rec[q.k+1][4]-rec[q.k][4])*u,W=Math.max(1,(P[a.i].W||3)-.9),l0=lat[q.k];
      // elastiek: wie ver voor je ligt houdt een beetje in, wie achterligt geeft bij
      const gat=mij?K.rest(mij.i)-K.rest(a.i):0;let doel=Math.max(9,Math.abs(r)*q.vaart*(1-cl(gat/800,-.13,.32)));if(a.boost>K.nu)doel=doel*1.22+6;if(a.tol>0)doel*=.32;else if(a.glad>0)doel*=.7;q.v+=cl(doel-q.v,-26*dt,(q.v<20?11:7)*dt);
      // zijkant kiezen: eerst rommel ontwijken, dan een krat, anders de rijlijn
      if((q.wilT-=dt)<0){q.wilT=.25+Math.random()*.2;q.wil=l0+q.o;let best=1e9;if(a.vak.length<2)for(const k of K.kratten){const ds=k.s-a.s;if(k.weg<K.nu+ds/Math.max(8,q.v)&&ds>4&&ds<75&&Math.abs(k.y-a.y)<8){const p=ds+Math.abs(k.lat-a.lat)*5;if(p<best){best=p;q.wil=k.lat}}}
        for(const d of K.D){const ds=d.s-a.s;if((d.k===1||d.k===2)&&ds>2&&ds<42&&Math.abs(d.lat-q.wil)<2.3&&(d.nr*7+q.id.length*3+q.id.charCodeAt(q.id.length-1))%10<q.slim*10){q.wil=d.lat+(d.lat>0?-2.7:2.7);break}}q.wil=cl(q.wil,-W,W)}
      if(a.duw){const m=cl(a.duw,-7*dt,7*dt);q.lat+=m;a.duw=Math.abs(a.duw-m)<.01?0:a.duw-m;q.wilT=.5}else q.lat+=cl(q.wil-q.lat,-(1+q.v*.075)*dt,(1+q.v*.075)*dt);
      q.d+=q.v*dt;if(q.d>=eind-.5||a.i>=fin){a.klaar=K.nu||.01;zet(q);continue}zet(q);denk(q,a,dt)}}
  // gooien als het zin heeft, met wat bedenktijd
  function denk(q,a,dt){if(!a.vak.length||a.tol>0){q.mikT=.8+Math.random()*2;return}if((q.mikT-=dt)>0)return;q.mikT=.3;q.houT=(q.houT||0)+.3;const k=a.vak[0],R=K.stand().filter(b=>b!==a&&!b.klaar&&!b.weg),ds=R.map(b=>[b.s-a.s,b]),voor=ds.some(([d,b])=>d>5&&d<48&&Math.abs(b.lat-a.lat)<4),achter=ds.some(([d])=>d<-6&&d>-55);let doe=false,terug=false;
    if(k===FLES){doe=voor||(terug=ds.some(([d,b])=>d<-5&&d>-30&&Math.abs(b.lat-a.lat)<3));if(voor)terug=false}else if(k===KRAT||k===GIER)doe=achter;else if(k===KAAS)doe=K.plek(a.id)>1;else if(k===EEND)doe=ds.some(([,b])=>Math.hypot(b.x-a.x,b.z-a.z)<16);else doe=true;
    if(doe||q.houT>14){K.gooi(a.id,terug);q.mikT=1.5+Math.random()*3;q.houT=0}}
  return{L,erbij,stap,eind}}
