// Baan "De Stapelplaats": eigen ontwerp. Korte techbaan: krappe bochten achter elkaar over een containerterrein, met een verhoogd dek in het midden.
// Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const START=12;
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht), verkanting als helling
const DEEL=[[78,0,0],[41.4,20,0],[22,0,0],[38.3,-18,0],[20,0,0],[85.4,24,0.2],[28,0,0],[43.5,-32,0],[22,0,0],[43.5,32,0],[32,0,0],[72.8,-24,0],[20,0,0],[41.4,20,0],[26,0,0]];
export function maakStapelplaats(){
  const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n),t=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0;t[i]=DEEL[j][2]*Math.sign(DEEL[j][1])}
  const glad=(a,m)=>{const r=Math.round(m/d/2);for(let q=0;q<2;q++){const S=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)S[i+1]=S[i]+a[i];a=Float32Array.from(a,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(S[h]-S[l])/(h-l)})}return a};
  k=glad(k,10);t=glad(t,16);
  const KN=[[0,.45],[grens[3]+4,.45],[grens[4]-2,2.6],[grens[6]+4,2.6],[grens[7]+10,.45],[tot,.45]];
  let y=new Float32Array(n);for(let i=0,j=0;i<n;i++){const s=i*d;while(j<KN.length-2&&s>=KN[j+1][0])j++;const[a,b]=[KN[j],KN[j+1]];y[i]=mix(a[1],b[1],cl((s-a[0])/(b[0]-a[0]),0,1))}y=glad(y,14);
  let x=-180,z=-60,h=Math.PI/2;const P=[];for(let i=0;i<n;i++){const s=i*d;if(i%4===0)P.push({x,z,h,k:k[i],t:t[i],s,yg:y[i]});h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  const N=P.length,at=i=>P[cl(i,0,N-1)],FIN=N-34;
  P.forEach((p,i)=>{p.i=i;p.W=p.w=6;p.kind='asphalt';p.yd=p.nb=p.nw=p.kp=0;p.dam=[1,1];
    p.v=p.y=p.yg;p.gat=0;p.bt=sm(.8,1,p.y)});
  P.forEach(p=>{p.c=p.k/(1+Math.abs(p.t)*2.6);p.wal=[0,0]});
  const gr=j=>Math.round(grens[j]/2),rand=(a,b,s)=>{for(let i=Math.max(0,a);i<=Math.min(N-1,b);i++){const e=Math.min(i-a,b-i);P[i].wal[s]=cl(e/5,.02,1)}};
  // betonnen randen aan beide kanten van het dek; op de grond is alles open
  const dek=P.filter(p=>p.bt>.5).map(p=>p.i),BO=[[dek[0]-2,dek.at(-1)+2,0],[dek[0]-2,dek.at(-1)+2,1]];for(const b of BO)rand(...b);
  P.forEach(p=>{p.B=[0,1].map(s=>p.wal[s]?p.W+1.3+3.4*(1-sm(0,1,p.wal[s])):0);p.E=p.W+1.6});
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)q(i);if(bd<64)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>2500?null:pack(b,x,z)}
  // ---- terrein: vlak haventerrein
  const terrein=(x,z)=>.32+.05*Math.sin(x*.05+z*.031)+.04*Math.sin(z*.083-x*.041);
  const Q={y:0,v:0,t:0,W:0,E:0,bt:0};function tussen(q){const j=cl(q.i+Math.sign(q.al),0,N-1),f=cl(Math.abs(q.al)/2,0,.5),a=q.p,b=P[j];for(const m in Q)Q[m]=a[m]+(b[m]-a[m])*f;return Q}
  const kruin=(p,lat,y)=>{const a=Math.abs(lat);return y-lat*p.t-(a<p.W?.035*(a/p.W)**2:.035+.03*(a-p.W))};
  let vlucht=false,wie=0,druk=1,cy=1e9;
  function hoogte(x,z,hint,zweef){const q=nearest(x,z,hint);if(!q)return terrein(x,z);const p=tussen(q),a=Math.abs(q.lat),uit=Math.abs(q.al)>3;if(a<p.E&&!uit)return kruin(p,q.lat,p.y);
    const r=terrein(x,z);const y=kruin(p,Math.sign(q.lat)*p.E,p.y),e=hyp(Math.max(0,a-p.E),uit?Math.abs(q.al)-2:0),st=mix(.5,7,sm(.45,.55,p.bt));
    const v=y>r?y-e*st:y+e*.7,o=y>r?Math.max(r,v):Math.min(r,v),kn=Math.abs(v-r),w=1.1;return st<1&&kn<w?o+(y>r?1:-1)*(w-kn)**2/(4*w):o}
  const ground=(x,z,hint=-1)=>hoogte(x,z,hint,vlucht);
  P.forEach((p,i)=>{const a=at(i-4),b=at(i+4);p.kv=(a.y+b.y-2*p.y)/64});
  // haak voor physics.js: hoe hard de auto in de baan gedrukt wordt bepaalt de grip; boven het gat blijft de houding rustig
  function haak(c){wie=c.i;cy=c.y;const p=P[c.i],v=Math.abs(c.v);
    if(!c.ground&&c.air<.05&&Math.abs(c.lat)<p.E){const g=hoogte(c.x,c.z,c.i,false);if(c.y-g<.2){c.y=g;c.vy=Math.min(c.vy,cl((c.gx*Math.sin(c.phi)+c.gz*Math.cos(c.phi))*c.v,-14,14));c.ground=true;c.air=0}}
    const th=Math.abs(p.t),m=(1+v*v*(p.k*Math.sign(p.t||1)*th+p.kv)/9.81)/Math.sqrt(1+th*th);druk=cl(m,.75,1.55);return druk*(c.nat?1.25:1)}// geribbeld beton: houdt ook in de regen grip
  function muur(x,z,r){const auto=r>.9,q=nearest(x,z,auto?wie:-1);if(!q||Math.abs(q.al)>3)return null;const s=q.lat>0?1:0,B=q.p.B[s];
    // naast de schans en de landing: tegen de zichtbare betonwand bots je, je schiet er niet tegenop
    if(auto&&q.p.bt>.5&&!q.p.gat){const b=Math.abs(q.lat),E=q.p.E;if(b>E&&b-r<E&&kruin(q.p,Math.sign(q.lat)*E,q.p.y)-cy>.8){const e=E-1-b,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}}
    if(!B||auto&&cy<1e8&&cy>kruin(q.p,Math.sign(q.lat)*q.p.E,q.p.y)+1.05)return null;const a=Math.abs(q.lat);if(a+r<B||a-r>B+.6||auto&&a>B+.3)return null;
    const e=(a<B+.3?B+1:B-.4)-a,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}
  const NM=[[0,'Poort'],[gr(3)-4,'Oprit'],[gr(5)-4,'Keerdek'],[gr(7)-2,'Knik'],[gr(11)-4,'Kraanbocht'],[gr(13)-4,'Kade']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(j,s,g,txt)=>({i:gr(j)-1,e:gr(j+1)+1,s,g,t:'',txt}),noten=[nt(1,1,2,'Haaks rechts'),nt(3,-1,2,'Haaks links, omhoog'),nt(5,1,1,'Keerlus rechts over het dek'),nt(7,-1,4,'Links omlaag'),nt(9,1,4,'Rechts'),nt(11,-1,1,'Ver door links'),nt(13,1,2,'Haaks rechts, finish')];
  const mid=j=>Math.round((grens[j]+grens[j+1])/4);
  return{P,N,step:2,poorten:[mid(2),mid(5),mid(8),mid(10),mid(12)],nearest,weg:()=>null,straat:()=>null,ground,muur,hit:muur,autoY:()=>cy,hoogte:(x,z,i=-1)=>hoogte(x,z,i,false),terrein,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,noten,map:{},length:(N-1)*2,start:START,fin:FIN,randen:BO,grens:grens.map(g=>g/2),haakN:()=>druk,get wie(){return wie}}}
