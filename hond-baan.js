// Baan "Het Hondenveld": eigen ontwerp. Springbaan door het gras met tien schansen; Max de hond kijkt overal toe.
// Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const START=12;
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht), verkanting als helling
const DEEL=[[250,0,0],[204,65,.14],[330,0,0],[188,-60,.14],[340,0,0],[126,80,.12],[210,0,0],[126,80,.12],[560,0,0]];
// schansen: plek van de lip in m, lengte van de oploop, hoogte, afstand tot het hart van de landingsbult (0 = vlak landen), hoogte daarvan
export const SPRONG=[[130,26,2.6,0,0],[500,22,2,42,1.6],[630,26,2.4,0,0],[1050,14,1.1,0,0],[1090,14,1.1,0,0],[1175,28,3.1,56,2.2],[1540,24,2.6,0,0],[1850,26,2.8,46,2],[1990,30,4.2,64,2.6],[2150,16,1.3,0,0]];
export function maakHondenveld(){
  const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n),t=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0;t[i]=DEEL[j][2]*Math.sign(DEEL[j][1])}
  const glad=(a,m)=>{const r=Math.round(m/d/2);for(let q=0;q<2;q++){const S=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)S[i+1]=S[i]+a[i];a=Float32Array.from(a,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(S[h]-S[l])/(h-l)})}return a};
  k=glad(k,36);t=glad(t,40);
  const KN=[[0,6],[250,6],[460,10],[780,16],[960,12],[1300,7],[1440,9],[1650,14],[1780,13],[tot-60,5],[tot,5]];
  let y=new Float32Array(n);for(let i=0,j=0;i<n;i++){const s=i*d;while(j<KN.length-2&&s>=KN[j+1][0])j++;const[a,b]=[KN[j],KN[j+1]];y[i]=mix(a[1],b[1],cl((s-a[0])/(b[0]-a[0]),0,1))}y=glad(y,90);const op=new Float32Array(n);for(const[l,o,u,g,b]of SPRONG)for(let i=0;i<n;i++){const s=i*d;if(s>l-o&&s<=l)op[i]=Math.max(op[i],u*((s-l+o)/o)**1.6);if(g){const e=s-l-g;if(e>-16&&e<34)op[i]=Math.max(op[i],b*(e<0?sm(-16,0,e):1-sm(0,34,e)))}}
  let x=-180,z=-60,h=Math.PI/2;const P=[];for(let i=0;i<n;i++){const s=i*d;if(i%4===0)P.push({x,z,h,k:k[i],t:t[i],s,yg:y[i]+op[i]});h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  const N=P.length,at=i=>P[cl(i,0,N-1)],FIN=N-34;
  P.forEach((p,i)=>{p.i=i;p.W=p.w=8;p.kind='asphalt';p.yd=p.nb=p.nw=p.kp=0;p.dam=[1,1];
    p.v=p.y=p.yg;p.gat=0;p.bt=0});
  P.forEach(p=>{p.c=p.k/(1+Math.abs(p.t)*2.6);p.wal=[0,0]});
  const gr=j=>Math.round(grens[j]/2),rand=(a,b,s)=>{for(let i=Math.max(0,a);i<=Math.min(N-1,b);i++){const e=Math.min(i-a,b-i);P[i].wal[s]=cl(e/5,.02,1)}};
  P.forEach(p=>{p.B=[0,1].map(s=>p.wal[s]?p.W+1.3+3.4*(1-sm(0,1,p.wal[s])):0);p.E=p.W+1.6});
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)q(i);if(bd<64)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>2500?null:pack(b,x,z)}
  // ---- terrein: het land volgt de weg en golft verderop tot heuvels; vooraf uitgerekend op een raster van 10 m ----
  const RR=10,xs=P.map(p=>p.x),zs=P.map(p=>p.z),X0=Math.min(...xs)-300,Z0=Math.min(...zs)-300,nx=Math.ceil((Math.max(...xs)+300-X0)/RR)+1,nz=Math.ceil((Math.max(...zs)+300-Z0)/RR)+1,D=new Float32Array(nx*nz),AF=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=X0+i*RR,b=Z0+j*RR;let w=0,s=0,m=1e9;for(let q=0;q<N;q+=5){const e=(P[q].x-a)**2+(P[q].z-b)**2,g=1/(e+60)**2;w+=g;s+=g*P[q].y;if(e<m)m=e}D[j*nx+i]=s/w;AF[j*nx+i]=Math.sqrt(m)}
  const ras=(A,x,z)=>{const u=cl((x-X0)/RR,0,nx-1.001),v=cl((z-Z0)/RR,0,nz-1.001),a=u|0,b=v|0,q=b*nx+a,e=u-a,f=v-b;return mix(mix(A[q],A[q+1],e),mix(A[q+nx],A[q+nx+1],e),f)},wand=(x,z)=>ras(AF,x,z);
  const terrein=(x,z)=>{const w=wand(x,z),g=sm(14,150,w);return ras(D,x,z)-.25+g*(9*Math.sin(x*.0091+1)*Math.sin(z*.0083+.5)+5*Math.sin(x*.021-z*.017))+sm(8,40,w)*(.8*Math.sin(x*.06+z*.045)+.5*Math.sin(z*.11-x*.08))+.08*Math.sin(x*.31+z*.27)};
  const Q={y:0,v:0,t:0,W:0,E:0,bt:0};function tussen(q){const j=cl(q.i+Math.sign(q.al),0,N-1),f=cl(Math.abs(q.al)/2,0,.5),a=q.p,b=P[j];for(const m in Q)Q[m]=a[m]+(b[m]-a[m])*f;return Q}
  const kruin=(p,lat,y)=>{const a=Math.abs(lat);return y-lat*p.t-(a<p.W?.035*(a/p.W)**2:.035+.03*(a-p.W))};
  let vlucht=false,wie=0,druk=1,cy=1e9;
  function hoogte(x,z,hint,zweef){const q=nearest(x,z,hint);if(!q)return terrein(x,z);const p=tussen(q),a=Math.abs(q.lat),uit=Math.abs(q.al)>3;if(a<p.E&&!uit)return kruin(p,q.lat,p.y);
    const r=terrein(x,z);const y=kruin(p,Math.sign(q.lat)*p.E,p.y),e=hyp(Math.max(0,a-p.E),uit?Math.abs(q.al)-2:0),st=mix(.5,7,sm(.45,.55,p.bt));
    const v=y>r?y-e*st:y+e*.7,o=y>r?Math.max(r,v):Math.min(r,v),kn=Math.abs(v-r),w=1.1;return st<1&&kn<w?o+(y>r?1:-1)*(w-kn)**2/(4*w):o}
  const ground=(x,z,hint=-1)=>hoogte(x,z,hint,vlucht);
  P.forEach((p,i)=>{const a=at(i-4),b=at(i+4);p.kv=SPRONG.some(([l,o,u,g])=>i*2>l-o-10&&i*2<l+g+44)?0:(a.y+b.y-2*p.y)/64});
  // haak voor physics.js: hoe hard de auto in de baan gedrukt wordt bepaalt de grip; boven het gat blijft de houding rustig
  // de lip van een schans: daar kom je los met precies de helling van de oploop
  const LIPI=new Map(SPRONG.map(([l])=>{const i=Math.round(l/2);return[i,(P[i].y-P[i-1].y)/2]}));
  function haak(c){wie=c.i;cy=c.y;const p=P[c.i],v=Math.abs(c.v);
    if(c.ground&&c.v>8&&Math.abs(c.lat)<p.E&&Math.cos(c.phi-p.h)>.5)for(const j of[c.i,c.i+1]){if(!LIPI.has(j))continue;const o=P[j],a=(c.x-o.x)*Math.sin(o.h)+(c.z-o.z)*Math.cos(o.h);if(a>-.95&&a<.6){c.ground=false;c.air=.001;c.vy=LIPI.get(j)*v*Math.cos(c.phi-p.h);c.y+=.04}}
    const th=Math.abs(p.t),m=(1+v*v*(p.k*Math.sign(p.t||1)*th+p.kv)/9.81)/Math.sqrt(1+th*th);druk=cl(m,.75,1.55);return druk*(c.nat?1.12:1)}// grof asfalt
  function muur(x,z,r){const auto=r>.9,q=nearest(x,z,auto?wie:-1);if(!q||Math.abs(q.al)>3)return null;const s=q.lat>0?1:0,B=q.p.B[s];
    // naast de schans en de landing: tegen de zichtbare betonwand bots je, je schiet er niet tegenop
    if(auto&&q.p.bt>.5&&!q.p.gat){const b=Math.abs(q.lat),E=q.p.E;if(b>E&&b-r<E&&kruin(q.p,Math.sign(q.lat)*E,q.p.y)-cy>.8){const e=E-1-b,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}}
    if(!B||auto&&cy<1e8&&cy>kruin(q.p,Math.sign(q.lat)*q.p.E,q.p.y)+1.05)return null;const a=Math.abs(q.lat);if(a+r<B||a-r>B+.6||auto&&a>B+.3)return null;
    const e=(a<B+.3?B+1:B-.4)-a,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}
  const NM=[[0,'Hok van Max'],[gr(1)-6,'Snuffelbocht'],[gr(2)-4,'Kluivenlaan'],[gr(3)-6,'Kwispelbocht'],[gr(4)-4,'Drie poten'],[gr(5)-4,'Mandbocht'],[gr(6),'Ballenveld'],[gr(7)-4,'Riembocht'],[gr(8),'Grote uitlaat']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(j,s,g,txt)=>({i:gr(j)-2,e:gr(j+1)-2,s,g,t:'',txt}),noten=[nt(1,1,4,'Lang rechts, keren'),nt(3,-1,4,'Lang links, keren'),nt(5,1,4,'Rechts'),nt(7,1,4,'Rechts, dan volgas')];
  const mid=j=>Math.round((grens[j]+grens[j+1])/4);
  return{P,N,step:2,klim:45,lippen:SPRONG.map(q=>q[0]/2),poorten:[mid(1),mid(3),mid(5),mid(7)],nearest,weg:()=>null,straat:()=>null,ground,muur,hit:muur,autoY:()=>cy,hoogte:(x,z,i=-1)=>hoogte(x,z,i,false),terrein,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,noten,map:{},length:(N-1)*2,start:START,fin:FIN,randen:[],wand,grens:grens.map(g=>g/2),haakN:()=>druk,get wie(){return wie}}}
