// Baan "De Keienkuil": eigen ontwerp. Een korte sprint van een halve minuut door een grindgroeve: van de weegbrug de kuil in, twee verkante bochten over de bodem, een sprong en een finish tussen de grindbergen.
// Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const START=14,RAND=15;// START in wegpunten van 2 m, RAND = hoogte van het maaiveld boven de kuil
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht), verkanting als helling
const DEEL=[[104,0,0],[150,150,.26],[34,0,0],[214,-128,.36],[46,0,0],[164,150,.32],[162,0,0],[96,-250,.1],[166,0,0]];
const GAT=22,ZAK=2.3,LAND=.09,OP=.06;// sprong: open stuk, hoogteverschil tot de landing, helling van de landing en van de schans
export function maakKeienkuil(){
  const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n),t=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0;t[i]=DEEL[j][2]*Math.sign(DEEL[j][1])}
  const glad=(a,m)=>{const r=Math.round(m/d/2);for(let q=0;q<2;q++){const S=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)S[i+1]=S[i]+a[i];a=Float32Array.from(a,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(S[h]-S[l])/(h-l)})}return a};
  k=glad(k,30);t=glad(t,34);
  const LIPs=2*Math.round((grens[6]+84)/2),L1=LIPs+GAT,HL=7.4,KN=[[0,RAND+.3],[78,RAND+.3],[176,8.2],[262,3.2],[400,1.1],[grens[5],.9],[grens[6]-20,1.6],[LIPs-52,HL-3],[LIPs+40,HL-3+.075*92]];
  let y=new Float32Array(n);for(let i=0,j=0;i<n;i++){const s=i*d;while(j<KN.length-2&&s>=KN[j+1][0])j++;const[a,b]=[KN[j],KN[j+1]];y[i]=mix(a[1],b[1],cl((s-a[0])/(b[0]-a[0]),0,1))}y=glad(y,30);
  const lipY=y[Math.round(LIPs/d)],eind=.9,landing=s=>{const u=s-L1,T0=lipY-ZAK,len=(T0-eind)/LAND,uit=40;if(u<len-uit/2)return T0-LAND*u;const v=Math.min(uit,u-len+uit/2);return T0-LAND*(len-uit/2)-LAND*(v-v*v/(2*uit))};
  let x=-330,z=-90,h=Math.PI/2;const P=[];for(let i=0;i<n;i++){const s=i*d;if(i%4===0)P.push({x,z,h,k:k[i],t:t[i],s,yg:y[i]});h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  const N=P.length,at=i=>P[cl(i,0,N-1)],LIP=LIPs/2,LA=L1/2,FIN=N-46,BODEM=.7;
  P.forEach((p,i)=>{p.i=i;p.W=p.w=mix(7,6.6,sm(20,60,i));if(i>=LIP-26&&i<LA+40)p.W=p.w=7;p.kind='asphalt';p.yd=p.nb=p.nw=p.kp=0;p.dam=[1,1];
    const s=p.s;p.v=s<=LIPs?p.yg:s>=L1?landing(s):0;p.y=p.v;p.gat=i>LIP&&i<LA?1:0;if(p.gat)p.y=mix(BODEM,lipY-ZAK,cl((s-LIPs-7)/(GAT-7),0,1));
    p.bt=Math.max(1-sm(40,46,i),sm(LIP-30,LIP-24,i)*(1-sm(LA+30,LA+36,i)))});
  const y0=lipY,y1=lipY-ZAK;P.forEach(p=>{if(!p.gat){p.v=p.y;return}const u=(p.s-LIPs)/GAT,a=u*u*(3-2*u);p.v=y0*(1-a)+y1*a+GAT*(OP*(u*u*u-2*u*u+u)-LAND*(u*u*u-u*u))-1.3*sm(0,.5,u)*(1-sm(.5,1,u))});
  P.forEach(p=>{p.c=p.k/(1+Math.abs(p.t)*2.6);p.wal=[0,0]});
  const gr=j=>Math.round(grens[j]/2),rand=(a,b,s)=>{for(let i=Math.max(0,a);i<=Math.min(N-1,b);i++){const e=Math.min(i-a,b-i);P[i].wal[s]=a<=0&&i<6||b>=N-1&&i>N-7?1:cl(e/6,.02,1)}};
  // betonnen randen: op de kade, aan de buitenkant van de bochten en langs de sprong
  const BO=[[0,gr(1)+4,1],[0,gr(2)+8,0],[gr(3)-6,gr(4)+10,1],[gr(5)-6,gr(6)+8,0],[LIP-32,LA+34,1]];for(const b of BO)rand(...b);// links van de sprong is open: daar mag je afsnijden
  // boven het gat staat niets, dus daar bots je ook nergens tegen
  P.forEach(p=>{if(p.gat)p.wal=[0,0]});
  P.forEach(p=>{p.B=[0,1].map(s=>p.wal[s]?p.W+1.3+3.4*(1-sm(0,1,p.wal[s])):0);p.E=p.W+1.6});
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)q(i);if(bd<1600)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>2500?null:pack(b,x,z)}
  // ---- terrein: de kuil volgt de baan, met twee terrassen in de wand; vooraf uitgerekend op een raster van 6 m ----
  const R=6,xs=P.map(p=>p.x),zs=P.map(p=>p.z),X0=Math.min(...xs)-260,Z0=Math.min(...zs)-260,nx=Math.ceil((Math.max(...xs)+260-X0)/R)+1,nz=Math.ceil((Math.max(...zs)+260-Z0)/R)+1,D=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=X0+i*R,b=Z0+j*R;let m=1e9;for(let q=52;q<N;q+=4)m=Math.min(m,hyp(P[q].x-a,P[q].z-b)-mix(4,62,sm(52,140,q)));for(let q=0;q<52;q+=4)m=Math.max(m,Math.min(60,90-2.2*hyp(P[q].x-a,P[q].z-b)));D[j*nx+i]=m+9*Math.sin(a*.021+1)+7*Math.sin(b*.027)}
  const rest=(x,z)=>{const u=cl((x-X0)/R,0,nx-1.001),v=cl((z-Z0)/R,0,nz-1.001),a=u|0,b=v|0,q=b*nx+a,e=u-a,f=v-b;return mix(mix(D[q],D[q+1],e),mix(D[q+nx],D[q+nx+1],e),f)};// + = buiten de kuil
  const trap=v=>v<=0?0:v<14?5*sm(0,12,v):v<30?5+5*sm(18,28,v):10+5*sm(35,47,v);
  const terrein=(x,z)=>{const w=rest(x,z),g=trap(w),f=g/RAND;return .1+g+(.18+.5*f)*(Math.sin(x*.031+z*.019)+.7*Math.sin(z*.047-x*.029))+.1*Math.sin(x*.17+z*.13)*(1-f)+.35*sm(2,8,w)*(1-sm(44,52,w))*Math.sin(x*.21+Math.sin(z*.13)*2)};
  const Q={y:0,v:0,t:0,W:0,E:0,bt:0};function tussen(q){const j=cl(q.i+Math.sign(q.al),0,N-1),f=cl(Math.abs(q.al)/2,0,.5),a=q.p,b=P[j];for(const m in Q)Q[m]=a[m]+(b[m]-a[m])*f;return Q}
  const kruin=(p,lat,y)=>{const a=Math.abs(lat);return y-lat*p.t-(a<p.W?.035*(a/p.W)**2:.035+.03*(a-p.W))};
  let vlucht=false,wie=0,druk=1,cy=1e9;
  function hoogte(x,z,hint,zweef){const q=nearest(x,z,hint);if(!q)return terrein(x,z);const g=q.p.gat,p=tussen(q),a=Math.abs(q.lat),uit=Math.abs(q.al)>3;if(a<p.E&&!uit)return kruin(p,q.lat,zweef&&q.i>LIP-8&&q.i<LA+2?p.v:g?q.p.y+(p.y-q.p.y)*(q.i>LIP+1&&q.i<LA-1?1:0):q.i===LIP&&q.al>0||q.i===LA&&q.al<0?q.p.y:p.y);
    const r=terrein(x,z);if(g)return Math.min(r,q.p.y+(a-p.E)*.5);const y=kruin(p,Math.sign(q.lat)*p.E,p.y),e=hyp(Math.max(0,a-p.E),uit?Math.abs(q.al)-2:0),st=mix(.5,7,sm(.45,.55,p.bt));
    const v=y>r?y-e*st:y+e*.7,o=y>r?Math.max(r,v):Math.min(r,v),kn=Math.abs(v-r),w=1.1;return st<1&&kn<w?o+(y>r?1:-1)*(w-kn)**2/(4*w):o}
  const ground=(x,z,hint=-1)=>hoogte(x,z,hint,vlucht);
  P.forEach((p,i)=>{const a=at(i-4),b=at(i+4);p.kv=p.gat||i>LIP-5&&i<LA+5?0:(a.y+b.y-2*p.y)/64});
  // haak voor physics.js: hoe hard de auto in de baan gedrukt wordt bepaalt de grip; boven het gat blijft de houding rustig
  function haak(c){wie=c.i;cy=c.y;const p=P[c.i],v=Math.abs(c.v);
    if(c.i>LIP-8&&c.i<LA+2&&Math.cos(c.phi-p.h)>.5){const q=nearest(c.x,c.z,c.i),t=q&&Math.abs(q.lat)<p.E?kruin(tussen(q),q.lat,Q.v):1e9;vlucht=t<1e9&&(c.i<=LIP?v>17:vlucht&&c.y>t+.02);const s=q?q.i*2+q.al-LIPs:-9;if(vlucht&&c.ground&&s>-1.5&&s<2){c.ground=false;c.vy=OP*v;c.y+=.04}}else{vlucht=false;
      if(!c.ground&&c.air<.05&&Math.abs(c.lat)<p.E){const g=hoogte(c.x,c.z,c.i,false);if(c.y-g<.2){c.y=g;c.vy=Math.min(c.vy,cl((c.gx*Math.sin(c.phi)+c.gz*Math.cos(c.phi))*c.v,-14,14));c.ground=true;c.air=0}}}
    const th=Math.abs(p.t),m=(1+v*v*(p.k*Math.sign(p.t||1)*th+p.kv)/9.81)/Math.sqrt(1+th*th);return druk=cl(m,.75,1.55)}
  function muur(x,z,r){const auto=r>.9,q=nearest(x,z,auto?wie:-1);if(!q||Math.abs(q.al)>3)return null;const s=q.lat>0?1:0,B=q.p.B[s];
    // naast de schans en de landing: tegen de zichtbare betonwand bots je, je schiet er niet tegenop
    if(auto&&q.p.bt>.5&&!q.p.gat){const b=Math.abs(q.lat),E=q.p.E;if(b>E&&b-r<E&&kruin(q.p,Math.sign(q.lat)*E,q.p.y)-cy>.8){const e=E-1-b,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}}
    if(!B||auto&&cy<1e8&&cy>kruin(q.p,Math.sign(q.lat)*q.p.E,q.p.y)+1.05)return null;const a=Math.abs(q.lat);if(a+r<B||a-r>B+.6||auto&&a>B+.3)return null;
    const e=(a<B+.3?B+1:B-.4)-a,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*e,z:z+Math.sin(q.p.h)*m*e,r:1}}
  const NM=[[0,'Weegbrug'],[gr(1)-6,'Afdaling'],[gr(3)-4,'Kiezelbocht'],[gr(5)-4,'Zeefbocht'],[LIP-34,'Bandsprong'],[LA+6,'Grindhaven']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(i,e,s,g,txt)=>({i,e,s,g,t:'',txt}),noten=[nt(gr(1)-2,gr(2)-4,1,5,'Rechts omlaag'),nt(gr(3)-6,gr(4)-2,-1,5,'Lang links, hang erin'),nt(gr(5)-4,gr(6)-4,1,5,'Rechts, verkant'),nt(LIP-6,LA+12,0,6,'Sprong, stuur recht'),nt(gr(7)-2,gr(8)-4,-1,6,'Flauw links, finish')];
  return{P,N,step:2,poorten:[150,290,LA+36],nearest,weg:()=>null,straat:()=>null,ground,muur,hit:muur,autoY:()=>cy,hoogte:(x,z,i=-1)=>hoogte(x,z,i,false),terrein,wand:rest,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,noten,map:{},length:(N-1)*2,start:START,fin:FIN,lip:LIP,landing:LA,gat:[LIPs,L1],bodem:BODEM,randen:BO,grens:grens.map(g=>g/2),haakN:()=>druk,get wie(){return wie}}}
