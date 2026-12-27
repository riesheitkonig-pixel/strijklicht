// Baan "Het Zonnedek": lijn, hoogtes en breedtes. Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const START=12;
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht)
const A=80*Math.PI/4,H4=60*Math.PI/2,DEEL=[[70.9,0],[A,80],[24.2,0],[A,-80],[13.7,0],[A,-80],[24.2,0],[A,80],[418.9,0],[H4,-60],[392,0],[H4,-60],[968,0]];
// hoogteknikken [x, y]: de afdaling, en de klim met het gat ertussen
const AF=[[0,80],[784,80],[816,64],[848,64],[944,16],[2000,16]],OP=[[-2000,144+1008],[880,16],[2000,16]],BOVEN=[[-2000,104],[688,104],[736,80],[2000,-552]],LIPX=768,LAX=736;
const knik=(K,x)=>{let j=0;while(j<K.length-2&&x>=K[j+1][0])j++;const[a,b]=[K[j],K[j+1]];return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))},zacht=(K,x,r=9)=>{let s=0;for(let q=-r;q<=r;q++)s+=knik(K,x+q);return s/(2*r+1)};
export function maakZonnedek(){
  OP[0][1]=16+.5*(880+2000);const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0}
  for(let q=0;q<2;q++){const r=10,S=new Float64Array(n+1);for(let i=0;i<n;i++)S[i+1]=S[i]+k[i];k=Float32Array.from(k,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(n,i+r+1);return(S[h]-S[l])/(h-l)})}
  let x=408,z=944,h=Math.PI/2;const P=[];for(let i=0;i<n;i++){if(i%4===0)P.push({x,z,h,k:k[i],s:i*d});h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  const N=P.length,at=i=>P[cl(i,0,N-1)],FIN=N-34,G9=grens[9]/2,G12=grens[12]/2;
  let LIP=0,LA=0;P.forEach((p,i)=>{if(i>G12&&p.x>=LIPX)LIP=i;if(i>G12&&!LA&&p.x<=LAX)LA=i});
  P.forEach((p,i)=>{p.i=i;p.t=0;p.kind='asphalt';p.yd=p.nb=p.nw=p.bt=0;p.kp=1;p.dam=[1,1];p.B=[0,0];p.wal=[0,0];
    p.gat=i>LIP&&i<LA?1:0;p.y=i<=G9?zacht(AF,p.x):i<G12?16:i<=LIP+2?zacht(OP,p.x):zacht(BOVEN,p.x);p.yg=p.v=p.y;
    // breed na de tweede lange bocht en na de landing, smal bij de klim en de finish
    p.W=p.w=i>G12&&i<=LIP+4?16+32*Math.min(sm(1172,1112,p.x),sm(888,930,p.x)):i>LIP?16+32*sm(300,356,p.x):16;p.E=p.W+2.4;p.c=p.k});
  P.forEach((p,i)=>{p.kv=i>LIP-5&&i<LA+5?0:(at(i-4).y+at(i+4).y-2*p.y)/64});
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){const l=Math.max(0,hint-12),h=Math.min(N-1,hint+24);for(let i=l;i<=h;i++)q(i);if(bd<3600&&(b>l||!l)&&(b<h||h===N-1))return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-3;i<=a+3;i++)for(let j=c-3;j<=c+3;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>3600?null:pack(b,x,z)}
  const terrein=(x,z)=>.9*Math.sin(x*.011+z*.004)+.7*Math.sin(z*.013-x*.006)-.4;
  const kruin=(p,lat,y)=>y-.03*(lat/p.W)**2;
  const dekY=(q,lat)=>{const j=cl(q.i+Math.sign(q.al),0,N-1),a=q.p,b=P[j],over=q.i<=LIP+2&&j>LIP+2||j<=LIP+2&&q.i>LIP+2;return kruin(a,lat,over?a.y:a.y+(b.y-a.y)*cl(Math.abs(q.al)/2,0,.5))};
  const opDek=q=>Math.abs(q.lat)<=q.p.E&&Math.abs(q.al)<3&&!(q.i>LIP&&q.i<LA||q.i===LIP&&q.al>0||q.i===LA&&q.al<0);
  // vast oppervlak voor de wereld: dek waar het dek ligt, anders het land eronder
  function hoogte(x,z,hint=-1){const q=nearest(x,z,hint);return q&&opDek(q)?dekY(q,q.lat):terrein(x,z)}
  // voor wie rijdt: van het dek af is van het dek af. Op het dek loopt het vlak onzichtbaar iets door, zodat de rand de auto niet kantelt
  let onder=false,cy=1e9;
  function ground(x,z,hint=-1){if(hint>=0&&P[hint]&&!P[hint].gat&&hyp(x-P[hint].x,z-P[hint].z)<.01){onder=false;return kruin(P[hint],0,P[hint].y)}
    if(onder)return terrein(x,z);const q=nearest(x,z,hint);if(!q||Math.abs(q.lat)>q.p.E+2.5||Math.abs(q.al)>4)return terrein(x,z);return dekY(q,cl(q.lat,-q.p.E,q.p.E))}
  // afsnijden mag: ligt er een ander stuk dek onder je, dan land je daarop en rijd je daar verder
  function dekOnder(x,z,y){const a=Math.floor(x/C),b=Math.floor(z/C);let n=null,hy=-1e9;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const m of H.get(key(i,j))||[]){const q=pack(m,x,z);if(Math.abs(q.al)>1.3||!opDek(q))continue;const d=dekY(q,q.lat);if(d<=y+1.5&&d>hy){hy=d;n=q}}return n}
  function haak(c){cy=c.y;let q=nearest(c.x,c.z,c.i);if(!q||!opDek(q)||c.y<dekY(q,q.lat)-1.5){const n=dekOnder(c.x,c.z,c.y);if(n&&Math.abs(n.i-c.i)>12){c.i=n.i;q=n}}onder=!q||!opDek(q)||c.y<dekY(q,q.lat)-1.5;const v=Math.abs(c.v);return cl(1+v*v*P[c.i].kv/9.81,.75,1.5)*1.2}
  const gevallen=c=>onder&&!!c.ground,terug=i=>i>LIP-125&&i<LA?LIP-125:i;
  const g=j=>Math.round(grens[j]/2),NM=[[0,'Startdek'],[g(1)-4,'De Slinger'],[g(8)-4,'De Afdaling'],[g(9)-14,'Eerste lange bocht'],[g(10)+4,'Het lange stuk'],[g(11)-14,'Tweede lange bocht'],[g(12)+4,'Het brede dek'],[LIP-60,'De Klim'],[LA,'Hoog dek']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(a,b,s,r,txt)=>({i:a-1,e:b+1,s,g:r,t:'',txt}),noten=[nt(g(1),g(2),1,5,'Rechts'),nt(g(3),g(6),-1,5,'Lang links'),nt(g(7),g(8),1,5,'Rechts, dan omlaag'),nt(g(9),g(10),-1,4,'Lang links'),nt(g(11),g(12),-1,4,'Lang links, wordt breed')],
    bij=(f)=>P.findIndex(f);
  return{P,N,step:2,poorten:[bij((p,i)=>i>g(8)&&p.x>1010),bij((p,i)=>i>g(10)&&p.z<560),bij((p,i)=>i>LA&&p.x<600)],nearest,weg:()=>null,straat:()=>null,ground,muur:()=>null,hit:()=>null,autoY:()=>cy,hoogte,terrein,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,gevallen,onder:()=>onder,terug,klim:45,
    // op de knik van de afdaling mag de auto loskomen
    schans:(x,z)=>x>770&&x<900&&z>900||x>764&&x<800&&z<500,noten,map:{},length:(N-1)*2,start:START,fin:FIN,lip:LIP,landing:LA,randen:[],grens:grens.map(v=>v/2),haakN:()=>1}}
