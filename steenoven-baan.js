// Baan "De Steenoven": eigen ontwerp. Van de laadkade omlaag, langs de ringoven, over de dijk om de plas, met een sprong over de haven en een finish tussen de tasvelden.
// Zelfde interface als track.js. x = oost, z = zuid, y = omhoog, meters. lat + = rechts.
const hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const WATER=-1.6,START=18;// START in wegpunten van 2 m
// stukken: lengte in m, straal in m (+ = rechtsaf, 0 = recht), verkanting als helling
const DEEL=[[112,0,0],[90,-290,.1],[52,0,0],[134,136,.34],[160,145,.35],[146,136,.34],[84,0,0],[84,0,0],[74,0,0],[192,-168,.3],[20,0,0],[78,215,.12],[80,-235,.11],[222,0,0]];
const GAT=24,ZAK=2.6,LAND=.095,OP=.05;// sprong: open stuk, hoogteverschil tot de landing, helling van de landing en van de schans
export function maakSteenoven(){
  const d=.5,tot=DEEL.reduce((a,q)=>a+q[0],0),n=Math.round(tot/d)+1,grens=[0];for(const q of DEEL)grens.push(grens.at(-1)+q[0]);
  let k=new Float32Array(n),t=new Float32Array(n);for(let i=0,j=0;i<n;i++){while(j<DEEL.length-1&&i*d>=grens[j+1])j++;k[i]=DEEL[j][1]?1/DEEL[j][1]:0;t[i]=DEEL[j][2]*Math.sign(DEEL[j][1])}
  const glad=(a,m,keer=2)=>{const r=Math.round(m/d/2);for(let q=0;q<keer;q++){const S=new Float64Array(a.length+1);for(let i=0;i<a.length;i++)S[i+1]=S[i]+a[i];a=Float32Array.from(a,(_,i)=>{const l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(S[h]-S[l])/(h-l)})}return a};
  k=glad(k,30);t=glad(t,34);
  // hoogte: knikpunten, daarna glad; de sprong komt er los overheen
  const LIPs=2*Math.round(grens[7]/2+15),L1=LIPs+GAT,HL=9.4,KN=[[0,9.5],[52,9.5],[150,3.4],[250,1.5],[330,1.7],[430,4.6],[grens[6]-10,5],[LIPs-46,HL-1.9],[LIPs+40,HL-1.9+OP*86]];
  let y=new Float32Array(n);for(let i=0,j=0;i<n;i++){const s=i*d;while(j<KN.length-2&&s>=KN[j+1][0])j++;const[a,b]=[KN[j],KN[j+1]];y[i]=mix(a[1],b[1],cl((s-a[0])/(b[0]-a[0]),0,1))}y=glad(y,30);
  const lipY=y[Math.round(LIPs/d)],eind=.9,landing=s=>{const u=s-L1,T0=lipY-ZAK;// recht aflopend, dan vloeiend uit naar het terrein
    const len=(T0-eind)/LAND,uit=46;if(u<len-uit/2)return T0-LAND*u;const v=Math.min(uit,u-len+uit/2);return T0-LAND*(len-uit/2)-LAND*(v-v*v/(2*uit))};
  let x=-250,z=-120,h=Math.PI/2;const R=[];for(let i=0;i<n;i++){const s=i*d;if(i%4===0)R.push({x,z,h,k:k[i],t:t[i],s,yg:y[i]});h-=k[i]*d;x+=Math.sin(h)*d;z+=Math.cos(h)*d}
  const N=R.length,P=R,at=i=>P[cl(i,0,N-1)],LIP=Math.round(LIPs/2),LA=Math.round(L1/2),FIN=N-70;
  const vlot=WATER+.95;
  P.forEach((p,i)=>{p.i=i;p.W=p.w=mix(7.2,6.6,sm(20,60,i));if(i>=LIP-26&&i<LA+40)p.W=p.w=7;p.kind='asphalt';p.yd=p.nb=p.nw=p.kp=0;p.dam=[1,1];
    const s=p.s;p.v=s<=LIPs?p.yg:s>=L1?landing(s):0;p.y=p.v;p.gat=i>LIP&&i<LA?1:0;if(p.gat){const u=s-LIPs;p.y=mix(vlot,lipY-ZAK,cl((u-7)/(GAT-7),0,1))}
    // beton: laadkade, schans en landing; muur = steile keermuur, wal = betonnen rand waar je langs glijdt [links, rechts]
    p.bt=Math.max(1-sm(50,56,i),sm(LIP-30,LIP-24,i)*(1-sm(LA+30,LA+36,i)))});
  // onzichtbare baan van de sprong: glad vlak tussen schans en landing, alleen gebruikt zolang de auto erboven vliegt (houding van de auto)
  const y0=lipY,y1=lipY-ZAK;P.forEach((p,i)=>{if(!p.gat){p.v=p.y;return}const u=(p.s-LIPs)/GAT,a=u*u*(3-2*u);p.v=y0*(1-a)+y1*a+GAT*(OP*(u*u*u-2*u*u+u)-LAND*(u*u*u-u*u))-1.3*sm(0,.5,u)*(1-sm(.5,1,u))});
  // gevoelde kromming voor de rijder en de bijrijder: wat er na aftrek van de verkanting overblijft
  P.forEach(p=>{const b=Math.abs(p.t);p.c=p.k/(1+b*2.6)});
  // betonnen randen
  const rand=(a,b,s)=>{for(let i=Math.max(0,a);i<=Math.min(N-1,b);i++){const e=Math.min(i-a,b-i);(p=>{p.wal[s]=a<=0&&i<6||b>=N-1&&i>N-7?1:cl(e/6,.02,1)})(P[i])}};P.forEach(p=>p.wal=[0,0]);
  const bocht=[Math.round(grens[3]/2)-8,Math.round(grens[6]/2)+10];rand(0,72,0);rand(0,72,1);rand(bocht[0],bocht[1],0);rand(LIP-32,LA+34,0);rand(LIP-32,LA+34,1);const B2=[Math.round(grens[9]/2)-4,Math.round(grens[10]/2)+6];rand(B2[0],B2[1],1);
  // boven het gat staat niets, dus daar bots je ook nergens tegen
  P.forEach(p=>{if(p.gat)p.wal=[0,0]});
  P.forEach(p=>{p.B=[0,1].map(s=>p.wal[s]?p.W+1.3+3.4*(1-sm(0,1,p.wal[s])):0);p.E=p.W+1.6});
  const C=20,H=new Map,key=(a,b)=>a*100003+b;P.forEach((p,i)=>{const q=key(Math.floor(p.x/C),Math.floor(p.z/C));H.has(q)?H.get(q).push(i):H.set(q,[i])});
  const pack=(i,x,z)=>{const p=P[i],fx=Math.sin(p.h),fz=Math.cos(p.h),dx=x-p.x,dz=z-p.z;return{i,p,al:dx*fx+dz*fz,lat:-dx*fz+dz*fx,W:p.W}};
  function nearest(x,z,hint=-1){let b=-1,bd=1e9;const q=i=>{const e=(P[i].x-x)**2+(P[i].z-z)**2;if(e<bd){bd=e;b=i}};
    if(hint>=0){for(let i=Math.max(0,hint-12);i<=Math.min(N-1,hint+24);i++)q(i);if(bd<1600)return pack(b,x,z);b=-1;bd=1e9}
    const a=Math.floor(x/C),c=Math.floor(z/C);for(let i=a-2;i<=a+2;i++)for(let j=c-2;j<=c+2;j++)for(const m of H.get(key(i,j))||[])q(m);return b<0||bd>2500?null:pack(b,x,z)}
  // ---- terrein: fabrieksterrein, plas buiten de dijk, havenkom dwars onder de sprong ----
  const M=P[Math.round((bocht[0]+bocht[1])/2)],mx=P.slice(...bocht).reduce((a,p)=>a+p.x,0)/(bocht[1]-bocht[0]),mz=P.slice(...bocht).reduce((a,p)=>a+p.z,0)/(bocht[1]-bocht[0]),G=P[Math.round((LIP+LA)/2)],gx=Math.sin(G.h),gz=Math.cos(G.h);
  // afstand tot de waterkant, + = in het water. Haven: rechte kom met kaaimuren, haaks op de sprong; achteraan breder naar de plas
  function haven(x,z){const a=(x-G.x)*gx+(z-G.z)*gz,l=-(x-G.x)*gz+(z-G.z)*gx;return Math.min(GAT/2-.4-Math.abs(a)+(l<-46?20*sm(-46,-90,l):0),72-l)}// rechts (noord) de kom, links (zuid) breder naar de plas
  function plas_(x,z){const w=14*Math.sin(x*.012+1)+9*Math.sin(z*.021)+5*Math.sin((x+z)*.05);const a=hyp((x-mx-215)/1.0,(z-mz-60)*.92),b=hyp((x-G.x-110)*.5,z-G.z-225);let v=Math.max(265-a+w,185-b+w*.7);if(binnen(x,z))v=-60;const q=nearest(x,z);if(q&&(q.i>LA+20||q.i<bocht[0]-20))v=Math.min(v,Math.abs(q.lat)-30);return v}
  // het fabrieksterrein ligt binnen de bocht van de dijk en is altijd droog
  const ring=[];for(let i=bocht[0]-10;i<=LIP;i+=5)ring.push([P[i].x,P[i].z]);ring.push([P[LA+60].x,P[LA+60].z-20],[P[LA+60].x,P[bocht[0]].z]);
  function binnen(x,z){let o=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])o=!o}return o}
  function water(x,z){return Math.max(haven(x,z),plas_(x,z))}
  function land(x,z){return .35+.22*Math.sin(x*.031+z*.019)+.16*Math.sin(z*.067-x*.041)+.08*Math.sin(x*.13+z*.11)}
  function terrein(x,z){const hv=haven(x,z),pl=plas_(x,z);let g=land(x,z);if(pl>-14)g=mix(g,-4.6,sm(-14,26,pl));if(hv>0)g=mix(g,-4.6,sm(0,.02+6*sm(-46,-60,-(x-G.x)*gz+(z-G.z)*gx),hv));return g}
  // hoogte dwars op de baan
  const Q={y:0,v:0,t:0,W:0,E:0,bt:0};function tussen(q){const j=cl(q.i+Math.sign(q.al),0,N-1),f=cl(Math.abs(q.al)/2,0,.5),a=q.p,b=P[j];for(const m in Q)Q[m]=a[m]+(b[m]-a[m])*f;return Q}
  const kruin=(p,lat,y)=>{const a=Math.abs(lat);return y-lat*p.t-(a<p.W?.035*(a/p.W)**2:.035+.03*(a-p.W))};
  let vlucht=false,wie=0,druk=1,cy=1e9;
  function hoogte(x,z,hint,zweef){const q=nearest(x,z,hint);if(!q)return terrein(x,z);const g=q.p.gat,p=tussen(q),a=Math.abs(q.lat),uit=Math.abs(q.al)>3;if(a<p.E&&!uit)return kruin(p,q.lat,zweef&&q.i>LIP-8&&q.i<LA+2?p.v:p.y);
    const r=terrein(x,z);if(g)return r;const y=kruin(p,Math.sign(q.lat)*p.E,p.y),e=hyp(Math.max(0,a-p.E),uit?Math.abs(q.al)-2:0),st=mix(.42,7,sm(.45,.55,p.bt));
    const v=y>r?y-e*st:y+e*.6,o=y>r?Math.max(r,v):Math.min(r,v);// zachte voet van het talud
    const kn=Math.abs(v-r),w=1.1;return st<1&&kn<w?o+(y>r?1:-1)*(w-kn)**2/(4*w):o}
  const ground=(x,z,hint=-1)=>Math.max(WATER-.35,hoogte(x,z,hint,vlucht));
  // haak voor physics.js: hoe hard de auto in de baan gedrukt wordt (verkanting, kuil en kruin) bepaalt de grip
  P.forEach((p,i)=>{const a=at(i-4),b=at(i+4);p.kv=p.gat||i>LIP-5&&i<LA+5?0:(a.y+b.y-2*p.y)/64});
  function haak(c){wie=c.i;cy=c.y;const p=P[c.i],v=Math.abs(c.v);
    // in de lucht boven de haven: houd de houding rustig, tot de auto echt te laag komt
    if(c.i>LIP-8&&c.i<LA+2&&Math.cos(c.phi-p.h)>.5){const q=nearest(c.x,c.z,c.i),t=q&&Math.abs(q.lat)<p.E?kruin(tussen(q),q.lat,Q.v):1e9;vlucht=t<1e9&&(c.i<=LIP?v>17:vlucht&&c.y>t+.02);const s=q?q.i*2+q.al-LIPs:-9;if(vlucht&&c.ground&&s>-1.5&&s<2){c.ground=false;c.vy=OP*v;c.y+=.04}}else{vlucht=false;
      // de vering drukt de wielen op de weg: alleen de schans mag de auto laten vliegen
      if(!c.ground&&c.air<.05&&Math.abs(c.lat)<p.E){const g=hoogte(c.x,c.z,c.i,false);if(c.y-g<.2){c.y=g;c.vy=Math.min(c.vy,cl((c.gx*Math.sin(c.phi)+c.gz*Math.cos(c.phi))*c.v,-14,14));c.ground=true;c.air=0}}}
    const th=Math.abs(p.t),n=(1+v*v*(p.k*Math.sign(p.t||1)*th+p.kv)/9.81)/Math.sqrt(1+th*th);return druk=cl(n,.75,1.55)}
  // betonnen rand als gladde muur: je glijdt erlangs en blijft nergens haken. r > .9 = de auto
  function muur(x,z,r){const auto=r>.9,q=nearest(x,z,auto?wie:-1);if(!q||Math.abs(q.al)>3)return null;const s=q.lat>0?1:0,B=q.p.B[s];if(!B||auto&&cy<1e8&&cy>kruin(q.p,Math.sign(q.lat)*q.p.E,q.p.y)+1.05)return null;const a=Math.abs(q.lat);if(a+r<B||a-r>B+.6||auto&&a>B+.3)return null;// wie toch achter de rand belandt, mag er gewoon weer doorheen
    const d=(a<B+.3?B+1:B-.4)-a,m=s?1:-1;return{x:x-Math.cos(q.p.h)*m*d,z:z+Math.sin(q.p.h)*m*d,r:1}}
  const NM=[[0,'Laadkade'],[Math.round(grens[1]/2)-6,'Ovenbocht'],[bocht[0]+4,'Kleidijk'],[LIP-34,'Havensprong'],[LA+6,'Loswal'],[B2[0]+4,'Schippersbocht'],[Math.round(grens[11]/2),'Tasveld']];P.forEach((p,i)=>{for(const[a,nn]of NM)if(i>=a)p.road=nn});
  const nt=(i,e,s,g,txt)=>({i,e,s,g,t:'',txt}),gr=j=>Math.round(grens[j]/2);
  const noten=[nt(gr(1)-2,gr(2)-4,-1,6,'Vol gas links'),nt(gr(3)-6,gr(6)-2,1,5,'Lang rechts, hang erin'),nt(LIP-6,LA+14,0,6,'Sprong, stuur recht'),nt(gr(9)-2,gr(10)-4,-1,5,'Links, verkant'),nt(gr(11)-2,gr(12)-4,1,6,'Flauw rechts'),nt(gr(12)-1,gr(13)-4,-1,6,'Flauw links, finish')];
  return{P,N,step:2,nearest,weg:()=>null,straat:()=>null,ground,muur,hit:muur,autoY:()=>cy,hoogte:(x,z,i=-1)=>hoogte(x,z,i,false),terrein,water,haven,plas:plas_,kruin,dig:()=>0,natbij:()=>false,base:terrein,haak,noten,map:{},length:(N-1)*2,start:START,fin:FIN,lip:LIP,landing:LA,gat:[LIPs,L1],vlot,bocht,bocht2:B2,grens:grens.map(g=>g/2),G,as:[gx,gz],plek:[mx,mz],haakN:()=>druk,get wie(){return wie}}}
