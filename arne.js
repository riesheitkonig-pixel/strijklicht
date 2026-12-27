// Arne: bijrijder zonder helm. Een huid met botten (een tekenbeurt) plus zijn weizenglas. main.js haalt dit pas op als je hem kiest.
// Assen als de auto: neus +z, links +x. x = 0 is het hart van zijn stoel. Vormen: vloeiend versmolten lichamen (zie koeien.js) met een net eromheen.
import{bol,bot,smelt}from'./koeien.js';import{LICHT}from'./licht.js';import{ARNE,JIJ}from'./arne-zinnen.js';import{maakKoelkast}from'./koelkast.js';import{flesGeo,flesMat,maakLos}from'./flessen.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,st=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},H=Math.hypot,PI=Math.PI;
const[STOEL,ROMP,HOOFD,HAAR,KAAK,MOND,WENK,LID,OL,OR,BL,VL,HL,BR,VR,HR]=Array(16).keys(),HK=[0,1.135,-.375],SCH=[.172,.895,-.405],LA=.285,LB=.25;
const som=D=>(x,y,z)=>{let d=9;for(const[g,k]of D)d=smelt(d,g(x,y,z),k);return d};
// net om een vorm f<0 binnen een doos; losse punten per cel, dus gelijkmatige driehoeken
function net(f,[x0,y0,z0,x1,y1,z1],c){const X=Math.ceil((x1-x0)/c),Y=Math.ceil((y1-y0)/c),Z=Math.ceil((z1-z0)/c),I=(i,j,k)=>i+(X+1)*(j+(Y+1)*k),V=new Float32Array((X+1)*(Y+1)*(Z+1)),p=[],ix=[],at=new Int32Array(V.length).fill(-1),E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
  for(let k=0;k<=Z;k++)for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)V[I(i,j,k)]=f(x0+i*c,y0+j*c,z0+k*c);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let n=0,a0=0,a1=0,a2=0;for(const e of E){const a=V[I(i+e[0],j+e[1],k+e[2])],b=V[I(i+e[3],j+e[4],k+e[5])];if(a<0!==b<0){const t=a/(a-b);n++;a0+=mix(e[0],e[3],t);a1+=mix(e[1],e[4],t);a2+=mix(e[2],e[5],t)}}if(n){at[I(i,j,k)]=p.length/3;p.push(x0+(i+a0/n)*c,y0+(j+a1/n)*c,z0+(k+a2/n)*c)}}
  const vlak=(a,b,d,e,om)=>{if(Math.min(a,b,d,e)<0)return;om?ix.push(a,b,d,a,d,e):ix.push(a,d,b,a,e,d)};
  for(let k=1;k<Z;k++)for(let j=1;j<Y;j++)for(let i=1;i<X;i++){const v=V[I(i,j,k)]<0;if(v!==V[I(i+1,j,k)]<0)vlak(at[I(i,j-1,k-1)],at[I(i,j,k-1)],at[I(i,j,k)],at[I(i,j-1,k)],v);if(v!==V[I(i,j+1,k)]<0)vlak(at[I(i-1,j,k-1)],at[I(i-1,j,k)],at[I(i,j,k)],at[I(i,j,k-1)],v);if(v!==V[I(i,j,k+1)]<0)vlak(at[I(i-1,j-1,k)],at[I(i,j-1,k)],at[I(i,j,k)],at[I(i-1,j,k)],v)}
  return{p,ix}}
const helling=(f,x,y,z,e=.004)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=H(a,b,c)||1;return[a/l,b/l,c/l]};
const duw=(f,p,d=.003)=>{p=[...p];for(let i=0;i<14;i++){const n=helling(f,...p),q=(d-f(...p))*.8;for(let k=0;k<3;k++)p[k]+=n[k]*q}return p};
const voor=(f,x,y,z)=>{for(let i=0;i<60;i++){const d=f(x,y,z);if(d<2e-4)break;z-=d*.6}return z};
const lijn=(P,t)=>{const n=P.length-1,q=cl(t)*n,i=Math.min(n-1,q|0),u=q-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};

/* ---- vormen ---- */
const h=(x,y,z)=>[x+HK[0],y+HK[1],z+HK[2]],OOG=[.0312,.001,.0655];
// baard in hoofdmaten: 0 = kaal, 1 = vol
function baard(X,y,z){const x=Math.abs(X),wang=mix(-.060,-.031,st(.016,.066,x)),kaak=st(wang+.010,wang-.014,y)*(.62+.38*st(wang-.004,wang-.03,y)),snor=st(.034,.026,x)*st(-.0445,-.049,y),bak=st(.0615,.0705,x)*st(.03,.012,y)*.8;return Math.max(kaak,snor*.95,bak)*st(-.142,-.118,y)*st(-.03,-.005,z+.02*st(-.07,-.1,y))}
function hoofdVorm(){const D=[],v=(f,k)=>D.push([f,k]),s=(x,y,z)=>[Math.abs(x),y,z];
  v(bol([0,.03,-.018],[.0765,.086,.0965]),.02);v(bol([0,-.035,.022],[.061,.07,.061]),.05);v(bol([0,-.0935,.052],[.024,.019,.021]),.03);v(bot([.054,-.052,-.006],[.018,-.094,.047],.017,.016),.035);v(bol([.0365,-.026,.053],[.024,.019,.021]),.03);v(bol([0,.05,.055],[.05,.035,.026]),.03);
  v(bot([.012,.0215,.0785],[.045,.0205,.0595],.0075,.0085),.018);v(bot([0,.012,.0775],[0,-.034,.0975],.0072,.0112),.016);v(bol([0,-.0365,.099],[.0115,.0098,.0108]),.008);v(bol([.0108,-.0405,.0885],[.0078,.0068,.0092]),.008);v(bol([0,-.0655,.0755],[.024,.02,.0125]),.02);
  v(bot([0,-.06,-.035],[0,-.2,-.04],.051,.056),.045);const f=som(D),kas=bol([OOG[0],OOG[1],.0875],[.0195,.0125,.0185]);
  return(X,Y,Z)=>{const x=Math.abs(X),y=Y-HK[1],z=Z-HK[2];let d=f(x,y,z);const k=.012,a=-kas(x,y,z),q=Math.max(k-Math.abs(d-a),0)/k;d=Math.max(d,a)+q*q*k*.25;return z>-.05&&y<.04&&y>-.15?d-.0030*baard(x,y,z):d}}
const plooi=(x,y,z)=>.0032*Math.sin(y*62+Math.sin(x*17+1)*1.7+z*14)*st(.95,.66,y)+.0022*Math.sin(x*48+y*23+Math.sin(z*30)*1.4);
function trui(){const s=[],v=(f,k=.05)=>s.push([f,k]);v(bol([0,.585,-.40],[.172,.13,.132]));v(bol([0,.76,-.415],[.172,.185,.112]),.1);v(bot([.04,.915,-.415],[.155,.893,-.408],.062,.066),.07);v(bot([0,.94,-.41],[0,.985,-.40],.082,.075),.04);v(bot([0,.487,-.40],[0,.50,-.40],.145,.147),.012);
  // capuchon: slap in de nek, voorrand loopt in een V naar de hals
  v(bot([.078,.972,-.375],[.092,.985,-.45],.026,.034),.02);v(bot([.092,.985,-.45],[0,.978,-.515],.034,.040),.03);v(bol([0,.905,-.515],[.115,.095,.05]),.04);v(bot([.074,.974,-.365],[.017,.925,-.305],.022,.0165),.014);
  v(bol([0,.605,-.292],[.105,.065,.022]),.018);// buikzak
  const f=som(s),hals=bol([0,1.03,-.392],[.066,.088,.07]);return(X,y,z)=>Math.max(f(Math.abs(X),y,z)+plooi(X,y,z),-hals(X,y,z))}
const broek=(()=>{const f=som([[bot([.085,.50,-.36],[.115,.585,-.12],.088,.077),.05],[bot([.115,.585,-.12],[.135,.62,.09],.077,.064),.04],[bot([.135,.62,.09],[.125,.48,.33],.063,.052),.03],[bot([.125,.48,.33],[.102,.355,.55],.052,.050),.03]]);return(X,y,z)=>f(Math.abs(X),y,z)+.0035*Math.sin(z*48+Math.sin(X*30)*1.5+y*20)+.0022*Math.sin(z*90+X*40)})();
const schoen=(()=>{const f=som([[bot([.102,.40,.545],[.10,.345,.57],.047,.045),.02],[bot([.10,.33,.565],[.10,.322,.69],.04,.035),.03],[bol([.10,.318,.71],[.042,.032,.045]),.02]]),z=bot([.10,.296,.555],[.10,.296,.715],.043,.044);return(X,y,q)=>{const x=Math.abs(X);return Math.min(f(x,y,q),Math.max(z(x,y,q),.283-y,y-.309))}})();
const E=[SCH[0],SCH[1]-LA,SCH[2]],P=[SCH[0],SCH[1]-LA-LB,SCH[2]];// elleboog en pols in de rusthouding: arm recht omlaag
const mouwV=(()=>{const f=som([[bot([SCH[0]-.02,SCH[1]+.004,SCH[2]],[...SCH],.06,.064),.04],[bot(SCH,E,.063,.053),.04],[bot(E,[E[0],E[1]-.045,E[2]],.053,.05),.03],[bol([E[0],E[1]-.036,E[2]],[.058,.018,.058]),.012],[bol([E[0],E[1]-.062,E[2]],[.0535,.0135,.0535]),.008]]);return(x,y,z)=>f(x,y,z)+.0036*Math.sin(y*74+Math.sin(x*30+z*22)*1.8)*st(.86,.72,y)+.002*Math.sin(y*140+x*60)})();
// hand om een greep: u = langs de vingers, v = duimkant, w = rug van de hand; de greep staat op u=.078, w=-.034
// binnenmaat van het glas op hoogte y (0 = midden van zijn hand)
const WY=[[-.09,.0285],[-.05,.0262],[0,.0275],[.05,.0335],[.10,.0415],[.135,.0432],[.17,.0398]],wijd=y=>{for(let i=1;i<WY.length;i++)if(y<=WY[i][0]){const a=WY[i-1],b=WY[i];return mix(a[1],b[1],st(a[0],b[0],y))}return .0398};
const GREEP=[-.034,-.078,0],hp=(u,v,w)=>[P[0]+w,P[1]-u,P[2]+v];
const handV=los=>{const D=[],v=(f,k)=>D.push([f,k]);v(bot([E[0],E[1]-.03,E[2]],[P[0],P[1]+.12,P[2]],.0415,.0375),.03);v(bot([P[0],P[1]+.12,P[2]],P,.0375,.0262),.03);v(bot(hp(.0,0,0),hp(.03,.004,.0),.0255,.026),.02);
  v(bot(hp(.035,.018,.0),hp(.072,.022,.004),.0165,.0135),.02);v(bot(hp(.035,-.014,.0),hp(.07,-.02,.003),.0165,.0125),.02);v(bot(hp(.03,.002,-.002),hp(.07,.0,.004),.019,.0145),.02);
  [.031,.0105,-.010,-.0295].forEach((y,i)=>{let a=null;const r=[.0093,.0096,.0092,.008][i],R=los?.050:.0425,L=[2.55,2.7,2.6,2.3][i]*(los?.60:1);for(let k=0;k<=4;k++){const g=.25+k/4*L,q=hp(.078+Math.sin(g)*R,y*(1-k*.02),-.034-(los?.0075:0)+Math.cos(g)*R);if(a)v(bot(a,q,r*(1-k*.045+.045),r*(1-k*.045)),k===1?.012:.004);a=q}});
  if(los){v(bot(hp(.022,.018,-.008),hp(.05,.044,-.022),.0155,.0125),.02);v(bot(hp(.05,.044,-.022),hp(.074,.054,-.034),.0118,.0102),.008);v(bot(hp(.074,.054,-.034),hp(.096,.054,-.046),.0102,.0085),.005)}else{v(bot(hp(.022,.018,-.008),hp(.048,.036,-.030),.0155,.0125),.02);v(bot(hp(.048,.036,-.030),hp(.066,.034,-.062),.0118,.0102),.008);v(bot(hp(.066,.034,-.062),hp(.088,.028,-.074),.0102,.0085),.005)}return som(D)};

export function maakArne(T,{klank=()=>0,ondertitel=()=>{},tik=()=>{}}={}){
  const F=LICHT?1.42:1,p=[],n=[],k=[],a=[],si=[],sw=[],ix=[],C=c=>new T.Color(c).toArray(),V=(...q)=>new T.Vector3(...q);let zd=5,MZ=0;const R=()=>(zd=zd*16807%2147483647)/2147483647;
  // soort: 0 huid, 1 trui, 2 broek, 3 schoen, 4 haar, 5 nat of glas, 6 band en koord, 7 metaal
  const punt=(q,m,kl,soort,ex,ao,W)=>{p.push(...q);n.push(...m);k.push(...kl);a.push(soort,ex,ao);const b=[0,0,0,0],w=[0,0,0,0];let s=0;W.forEach(([i,g],j)=>{b[j]=i;w[j]=g;s+=g});si.push(...b);sw.push(...w.map(g=>g/s))};
  const huid=(f,doos,c,{kl,soort,ex=()=>0,w,weg,ao=.03,spiegel=false,kant=spiegel?[1,-1]:[1],fn=f})=>{const g=net(f,doos,c*F),N=g.p.length/3,o=[];for(let i=0;i<N;i++){const q=[g.p[i*3],g.p[i*3+1],g.p[i*3+2]];o[i]=weg&&weg(...q)}
    for(const s of kant){const af=new Int32Array(N).fill(-1),ha=i=>{if(af[i]<0){const q=[g.p[i*3],g.p[i*3+1],g.p[i*3+2]],m=helling(fn,...q),sch=cl(.35+.65*f(q[0]+m[0]*ao,q[1]+m[1]*ao,q[2]+m[2]*ao)/ao,.25,1);af[i]=p.length/3;punt([q[0]*s,q[1],q[2]],[m[0]*s,m[1],m[2]],typeof kl==='function'?kl(...q):kl,soort,ex(...q),sch,w(q[0],q[1],q[2],s))}return af[i]};
      for(let i=0;i<g.ix.length;i+=3){const[x,y,z]=[g.ix[i],g.ix[i+1],g.ix[i+2]];if(o[x]&&o[y]&&o[z])continue;const A=ha(x),B=ha(y),D=ha(z);s>0?ix.push(A,B,D):ix.push(A,D,B)}}};
  // platte of ronde streng langs punten L met normaal m(t); b en d = halve breedte en dikte bij t
  const streng=(L,m,b,d,seg,rond,{kl,soort,ex,ao=()=>1,w})=>{const o=p.length/3,q=t=>lijn(L,t);for(let i=0;i<=seg;i++){const t=i/seg,c=q(t),u=q(Math.min(1,t+.02)),v=q(Math.max(0,t-.02)),r=[u[0]-v[0],u[1]-v[1],u[2]-v[2]],l=H(...r)||1;for(let j=0;j<3;j++)r[j]/=l;let N=m(t,c);const e=N[0]*r[0]+N[1]*r[1]+N[2]*r[2];N=N.map((g,j)=>g-e*r[j]);const nl=H(...N)||1;N=N.map(g=>g/nl);const S=[r[1]*N[2]-r[2]*N[1],r[2]*N[0]-r[0]*N[2],r[0]*N[1]-r[1]*N[0]],B=b(t),D=d(t);
      for(let j=0;j<=rond;j++){const h=j/rond*2*PI,x=Math.cos(h),y=Math.sin(h),z=[0,1,2].map(g=>S[g]*x/B+N[g]*y/D),zl=H(...z)||1;punt([0,1,2].map(g=>c[g]+S[g]*x*B+N[g]*y*D),z.map(g=>g/zl),typeof kl==='function'?kl(t):kl,soort,ex?ex(t,j/rond):0,ao(t),w(t,c));if(i<seg&&j<rond){const A=o+i*(rond+1)+j,G=A+rond+1;ix.push(A,A+1,G,A+1,G+1,G)}}}};
  const HUID=C('#d9a184'),HUIDR=C('#cf8672'),LIP=C('#8f5347'),ROOD=C('#8f1a1c'),BLAUW=C('#1b2740'),HAARK=C('#291910'),WIT=C('#e9e6de'),OKER=C('#b97c1a'),DON=C('#1b1a19');
  /* ---- hoofd ---- */
  const kop=hoofdVorm(),hw=(x,y,z)=>{const Y=y-HK[1],Z=z-HK[2],n=st(-.095,-.165,Y+Math.max(0,-Z-.02)*.3),j=st(-.062,-.085,Y)*st(-.01,.03,Z)*(1-n);return[[HOOFD,Math.max(.001,1-n-j)],[KAAK,j],[ROMP,n]]};
  huid(kop,[-.09,HK[1]-.165,HK[2]-.125,.09,HK[1]+.13,HK[2]+.125],.0070,{soort:0,w:hw,ao:.016,ex:(x,y,z)=>baard(x,y-HK[1],z-HK[2]),weg:(x,y,z)=>{const Y=y-HK[1],Z=z-HK[2];return Z<.008+Math.max(0,Y-.03)*.9&&Y>-.05||Y>.075||Y<-.12&&Z<-.02},
    kl:(x,y,z)=>{const X=Math.abs(x),Y=y-HK[1],Z=z-HK[2],r=cl(.7*(1-cl((H((X-.04)/.022,(Y+.03)/.018)-.3)))+.35*(1-cl((H(X/.013,(Y+.036)/.012)-.4)))*(Z>.08?1:0));const o=.0+.32*(1-cl((H((X-OOG[0])/.02,(Y+.002)/.014)-.5)/.6));return HUID.map((q,i)=>mix(q,HUIDR[i],r)*(1-o*[.6,.8,.8][i]))}});
  // ogen: ringen om de kijkrichting, zodat de rand van de iris scherp is
  for(const[s,b]of[[1,OL],[-1,OR]]){const o=p.length/3,G=[0,11.5,12,20,27,28.5,31,50,80,110],K=[[.004,.003,.003],[.004,.003,.003],C('#4a2a14'),C('#6a3f1f'),C('#4e2c15'),C('#1c100a'),C('#d9d2c8'),C('#d6cbbf'),C('#c9a99a'),C('#a87868')],M=LICHT?12:18,c=h(OOG[0]*s,OOG[1],OOG[2]);
    G.forEach((g,i)=>{for(let j=0;j<=M;j++){const A=g*PI/180,B=j/M*2*PI,d=[Math.sin(A)*Math.cos(B),Math.sin(A)*Math.sin(B),Math.cos(A)],r=i<7?.01285:.0125;punt(d.map((q,e)=>c[e]+q*r),d,K[i].map(q=>q*(d[1]>.25?.72:1)),5,0,1,[[b,1]]);if(i&&j<M){const x=o+i*(M+1)+j,y=x-M-1;ix.push(y,x,x+1,y,x+1,y+1)}}});
    {const g=o=>punt([c[0]+.0032+o[0]*.0013,c[1]+.0042+o[1]*.0013,c[2]+.0121],[0,.3,.95],[1.6,1.6,1.6],5,1,1,[[HOOFD,1]]),e=p.length/3;for(let i=0;i<6;i++)g([Math.cos(i*PI/3),Math.sin(i*PI/3)]);for(let i=1;i<5;i++)ix.push(e,e+i,e+i+1)}
    // oogleden: bovenste draait met een eigen bot, onderste staat stil; wimpers als donkere rand
    for(const bo of[1,-1]){const o=p.length/3,N=LICHT?8:12,M=5;for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const az=mix(-1.35,1.35,i/N),rn=(bo>0?.40:.33)*Math.cos(az*1.02)**.8*(1+.12*Math.sin(az*s*1.2)),el=bo*mix(rn,1.75,(j/M)**1.3),r=j?.0141:.0137,d=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],kl=j===0?(bo>0?[.02,.012,.01]:HUIDR.map(q=>q*.6)):HUID.map((q,e)=>mix(HUIDR[e],q,j/M)*mix(.72,.95,j/M));punt(d.map((q,e)=>c[e]+q*r),d,kl,0,0,1,[[bo>0?LID:HOOFD,1]]);if(i<N&&j<M){const x=o+i*(M+1)+j,y=x+M+1;bo>0?ix.push(x,y,x+1,y,y+1,x+1):ix.push(x,x+1,y,y,x+1,y+1)}}}
    // wenkbrauw
    const wb=[[.0095,.0215],[.022,.0275],[.036,.0285],[.0505,.0205]].map(([x,y])=>{const q=h(x*s,y,.13);q[2]=voor(kop,...q)+.0008;return q});streng(wb,()=>[.35*s,.15,1],t=>mix(.0049,.0018,t**1.5),()=>.0026,8,6,{kl:HAARK,soort:4,ex:(t,v)=>s*3+v+7,w:()=>[[WENK,1]]})}
  // mond: lippen, en een donkere holte met tanden die opengaat als hij praat
  const lip=(L,r)=>L.map(([x,y])=>{const q=h(x,y,.13);q[2]=voor(kop,...q)-r*.35;return q}),dun=(r,m=.25)=>t=>r*(m+(1-m)*Math.sin(cl(t)*PI)**.7);
  streng(lip([[-.0235,-.0655],[-.012,-.0615],[-.004,-.0602],[0,-.0612],[.004,-.0602],[.012,-.0615],[.0235,-.0655]],.003),()=>[0,.35,1],dun(.0033),dun(.0029),12,6,{kl:LIP,soort:0,w:()=>[[HOOFD,1]]});
  streng(lip([[-.0225,-.066],[-.012,-.069],[0,-.0702],[.012,-.069],[.0225,-.066]],.0036),()=>[0,-.2,1],dun(.0042),dun(.0036),12,6,{kl:LIP.map(q=>q*1.12),soort:0,w:t=>{const q=Math.sin(t*PI);return[[KAAK,.02+.95*q],[HOOFD,1-.95*q]]}});
  {const zm=voor(kop,...h(0,-.0655,.13)),e=(c,r,kl,soort)=>{const o=p.length/3;for(let i=0;i<=5;i++)for(let j=0;j<=12;j++){const A=i/5*PI/2,B=j/12*2*PI,d=[Math.sin(A)*Math.cos(B),Math.sin(A)*Math.sin(B),Math.cos(A)];punt(d.map((q,g)=>c[g]+q*r[g]),d,kl,soort,0,.6,[[MOND,1]]);if(i&&j<12){const x=o+i*13+j,y=x-13;ix.push(y,x,x+1,y,x+1,y+1)}}};e([0,HK[1]-.0655,zm-.001],[.0155,.0078,.0036],[.025,.006,.006],6);e([0,HK[1]-.0622,zm+.0004],[.0112,.0024,.0032],[.62,.58,.5],5);e([0,HK[1]-.0704,zm+.0002],[.009,.0025,.0028],[.28,.07,.07],5);MZ=zm}
  /* ---- haar: ondervacht plus losse plukken, met een pony schuin over het voorhoofd ---- */
  const HC=[0,HK[1]+.031,HK[2]-.02],HR3=[.0905,.0985,.1085],vacht=(()=>{const f=som([[bol(HC,HR3),.02],[bot(h(0,0,-.075),h(0,-.115,-.066),.054,.044),.04],[bol(h(.066,-.02,-.018),[.024,.05,.036]),.02]]);return(X,y,z)=>{const x=Math.abs(X),Y=y-HK[1],Z=z-HK[2];return Math.max(f(x,y,z),(Z-(.018+(Y-.02)*.95-(x>.055?.012:0)))*.72)}})(),streep=(x,y,z)=>Math.atan2(x,z-HC[2])*9;
  huid(vacht,[-.11,HK[1]-.17,HK[2]-.14,.11,HK[1]+.145,HK[2]+.12],.013,{soort:4,kl:HAARK.map(q=>q*.7),ex:(x,y,z)=>40+streep(x,y,z)*.7,ao:.02,w:(x,y,z)=>{const q=st(-.02,-.12,y-HK[1]);return[[HOOFD,1-q*.45],[HAAR,q*.45]]}});
  const pluk=(az0,po0,az1,po1,b,til,krul=0)=>{const S=6,L=[],A=PI/180;for(let i=0;i<=S;i++){const t=i/S,az=mix(az0,az1,t**.8)*A+Math.sin(t*4+krul*9)*.03,po=mix(po0,po1,t),hang=Math.max(0,po-93),q=Math.min(po,93)*A,l=1+til*Math.sin(Math.min(1,t*1.25)*PI*.8)+.012,in_=1-hang*.0026+(t>.8?(t-.8)*krul*1.1:0);const d=[Math.sin(q)*Math.sin(az)*in_,Math.cos(q)-hang*.0172,Math.sin(q)*Math.cos(az)*in_];L.push(d.map((e,j)=>HC[j]+HR3[j]*e*(j===1&&hang?1:l)))}const id=R()*50,tint=.8+R()*.55;
    streng(L,(t,c)=>[(c[0]-HC[0])/HR3[0],cl((c[1]-HC[1])/HR3[1],-.15,2),(c[2]-HC[2])/HR3[2]],t=>b*(.55+.45*Math.sin(t*PI*.75+.3))*(1-t**5*.85),t=>.0056*(1-t**4*.75),LICHT?4:5,4,{soort:4,kl:t=>HAARK.map((q,i)=>q*tint*(1+t*[.35,.28,.22][i])),ex:(t,v)=>id+v*3+t*.25,ao:t=>.55+.45*st(0,.4,t),w:(t,c)=>{const q=st(.25,1,t)*.95;return[[HOOFD,1-q],[HAAR,q]]}})};
  const M=LICHT?.62:1,reeks=(N,f)=>{N=Math.round(N*M);for(let i=0;i<N;i++)f((i+.5)/N,()=>(R()-.5)*2)};
  reeks(15,(t,r)=>{for(const s of[1,-1])pluk(s*mix(62,128,t)+r()*5,mix(24,34,R()),s*mix(66,126,t)+r()*7,mix(124,136,t)+r()*7,.0165,.05+R()*.05,r()*.7)});
  reeks(17,(t,r)=>pluk(mix(118,242,t)+r()*5,30+R()*20,mix(122,238,t)+r()*7,154+r()*9,.0185,.05+R()*.04,R()*1.1));
  reeks(9,(t,r)=>pluk(mix(130,230,t)+r()*5,20+R()*20,mix(130,230,t)+r()*9,112+r()*10,.019,.09+R()*.05,R()));
  reeks(22,(t,r)=>pluk(t*360+r()*9,2+R()*12,t*360+r()*16+14,mix(66,96,R()),.0185,.09+R()*.08,r()));
  // pony: van de scheiding (zijn linkerkant) naar rechts over het voorhoofd
  reeks(17,(t,r)=>pluk(mix(46,8,t)+r()*4,mix(30,18,R()),mix(47,-62,t)+r()*4,mix(77,93,Math.sin(t*PI*.8))+r()*4.5,.0165,.085+R()*.055,r()*.35));
  /* ---- lijf ---- */
  const lf=trui(),rw=()=>[[ROMP,1]];
  huid(lf,[-.27,.45,-.60,.27,1.045,-.23],.0245,{soort:1,kl:(x,y)=>ROOD.map(q=>q*(y<.505?.82:1)),w:(x,y)=>{const q=st(.56,.48,y);return[[ROMP,1-q*.8],[STOEL,q*.8]]},ao:.035});
  huid(broek,[0,.38,-.48,.23,.72,.64],.031,{soort:2,spiegel:true,kl:BLAUW,w:()=>[[STOEL,1]],ao:.04});
  huid(schoen,[.03,.27,.49,.17,.45,.78],.021,{soort:3,spiegel:true,kl:(x,y,z)=>y<.311?DON:z>.725?C('#3a3d36'):y>.395?C('#4c5148'):C('#6c7563'),w:()=>[[STOEL,1]],ao:.02});
  for(const s of[1,-1])for(let i=0;i<4;i++){const z=.60+i*.024,L=[-.018,0,.018].map(x=>duw(schoen,[s*(.10+x),.40,z],.002));streng(L,()=>[0,1,.4],()=>.0025,()=>.002,3,4,{kl:C('#b6b09c'),soort:6,w:()=>[[STOEL,1]]})}
  const arm=(x,y,z,s)=>{const[b,v]=s>0?[BL,VL]:[BR,VR],q=st(E[1]+.045,E[1]-.045,y),t=st(SCH[1]-.05,SCH[1]+.05,y)*.55;return[[b,(1-q)*(1-t)],[v,q],[ROMP,t]]};
  huid(mouwV,[.07,E[1]-.09,-.50,.26,.98,-.31],.0195,{soort:1,spiegel:true,kl:ROOD,w:arm,ao:.025});
  for(const[y0,y1,c]of[[P[1]-.14,P[1]+.016,.0082],[P[1]+.0005,E[1]-.03,.0145]])for(const K of[1,-1])huid(handV(K<0),[.09,y0,-.46,.235,y1,-.345],c,{soort:0,kant:[K],ex:(x,y)=>y>P[1]+.02?.13:0,kl:(x,y,z)=>{const r=st(P[1]-.055,P[1]-.085,y)*.45;return HUID.map((q,i)=>mix(q,HUIDR[i],r)*.97)},w:(x,y,z,s)=>{const q=st(P[1]+.03,P[1]-.01,y);return[[s>0?VL:VR,1-q],[s>0?HL:HR,q]]},ao:.014,weg:(x,y)=>y>E[1]-.05||c>.01*F&&y<P[1]-.002});
  // koorden: uit de hals, los over de borst, met donkere uiteinden
  for(const s of[1,-1]){const L=[[.021,.923],[.03,.90],[.037,.86],[.041,.81],[.04+s*.004,.755+s*.012]].map(([x,y])=>duw(lf,[x*s,y,voor(lf,x*s,y,-.2)],.0035));streng(L,()=>[0,0,1],t=>t>.9?.0042:.0036,t=>t>.9?.0042:.0033,16,6,{kl:t=>t>.9?DON:WIT,soort:6,ex:t=>t*50,w:rw})
    // zespuntsgordel van de stoel
    const G=[[.088,.985,-.56],[.094,1.0,-.47],[.096,.98,-.385],[.092,.92,-.32],[.078,.84,-.27],[.056,.72,-.25],[.022,.60,-.24]].map((q,i)=>i?duw(lf,[q[0]*s,q[1],q[2]],.0085):[q[0]*s,q[1],q[2]]);streng(G,(t,c)=>helling(lf,...c),()=>.0235,()=>.0018,14,4,{kl:OKER,soort:6,w:rw});
    const A=[[.20,.47,-.42],[.165,.55,-.30],[.09,.585,-.24],[.02,.60,-.23]].map((q,i)=>i?duw(lf,[q[0]*s,q[1],q[2]],.0095):[q[0]*s,q[1],q[2]]);streng(A,(t,c)=>helling(lf,...c),()=>.0235,()=>.0018,8,4,{kl:OKER,soort:6,w:rw});
    const b=lijn(G,.62),m=helling(lf,...b);streng([[b[0]-.028,b[1],b[2]+m[2]*.004],[b[0]+.028,b[1],b[2]+m[2]*.004]],()=>m,()=>.016,()=>.0045,1,8,{kl:C('#aeb1b1'),soort:7,w:rw})}
  {const c=duw(lf,[0,.60,-.23],.004);streng([c,[c[0],c[1],c[2]+.014]],()=>[0,1,0],()=>.031,()=>.031,1,14,{kl:C('#8d9090'),soort:7,w:rw});streng([[0,c[1],c[2]+.012],[0,c[1],c[2]+.0155]],()=>[0,1,0],t=>t?.001:.031,t=>t?.001:.031,1,14,{kl:C('#8d9090'),soort:7,w:rw})}
  // weizenglas van een halve liter: slank onderin, daar zit zijn hand omheen; bier en schuim volgen de stand van vulling
  const draai=(pr,N)=>{const g=new T.LatheGeometry(pr.map(([r,y])=>new T.Vector2(r,y)),N);return g.rotateX(PI/2)},NF=LICHT?10:14;
  /* ---- materiaal ---- */
  const nat={value:0};
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});mat.onBeforeCompile=s=>{s.uniforms.uNat=nat;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aA;varying vec3 vA,vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aA;vPl=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNat;varying vec3 vA,vPl;float aRuw=.8,aMet=0.,aStr=0.;
float ah(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float an(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
 {float so=vA.x;vec3 q=vPl*1000.;float fw=length(fwidth(q));
 if(so<.5){float a=an(q*vec3(.62,.2,.62)),b=an(q*vec3(1.5,.45,1.5)+7.),d=mix(.55,a*.55+b*.45,clamp(1.6-fw*.7,0.,1.));float m=smoothstep(.0,.5,vA.y*1.3-d*.72);diffuseColor.rgb*=.94+.12*an(q*.09)+.03*(an(q*.8)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.021,.0125,.0075)*(.5+1.5*d),m*.95);aRuw=mix(.5+.1*an(q*.3),.72,m);aStr=m;}
 else if(so<1.5){float f=clamp(1.3-fw*.45,0.,1.),a=an(q*vec3(.75,.75,.75));diffuseColor.rgb*=1.+.34*(a-.5)*f+.16*(an(q*.05)-.5);aRuw=.95;}
 else if(so<2.5){float f=clamp(1.3-fw*.45,0.,1.);diffuseColor.rgb*=1.+.5*(an(q*vec3(1.,.5,.5))-.5)*f+.3*(an(q*.035)-.5);aRuw=.93;}
 else if(so<3.5){diffuseColor.rgb*=.85+.3*an(q*.22);aRuw=.82;}
 else if(so<4.5){float l=an(vec3(vA.y*7.,vA.y*.5,1.))*.6+an(vec3(vA.y*19.,3.,2.))*.4;aStr=l;diffuseColor.rgb*=.45+1.15*l;aRuw=.40+.25*l;}
 else if(so<5.5){aRuw=.07;}
 else if(so<6.5){diffuseColor.rgb*=.85+.3*an(q*.6);aRuw=.75;}
 else{aRuw=.32;aMet=.95;}
 if(so>.5&&so<2.5){float n=smoothstep(.05,.45,uNat*1.15-length((vPl-vec3(.03,.66,-.2))*vec3(1.5,1.,.8))*1.5+.25*(an(vPl*24.)-.5));n*=step(.01,uNat);diffuseColor.rgb*=1.-.52*n;aRuw=mix(aRuw,.42,n);}}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=aRuw;').replace('#include <metalnessmap_fragment>','float metalnessFactor=aMet;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float so=vA.x;if(so>3.5&&so<4.5){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(aStr),hy=dFdy(aStr);normal=normalize(normal+clamp((normalize(dx)*hx+normalize(dy)*hy)*1.1,-.45,.45));}
 else if(so<2.5&&so>.5){vec3 q=vPl*vec3(620.);float f=clamp(1.2-length(fwidth(q))*.6,0.,1.),a=an(q);normal=normalize(normal+(vec3(an(q+vec3(.8,0,0)),an(q+vec3(0,.8,0)),an(q+vec3(0,0,.8)))-a)*.35*f);}}`)
    .replace('#include <aomap_fragment>',`#include <aomap_fragment>
 {float o=vA.z*.72;reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*(vA.x>4.5&&vA.x<5.5?1.:vA.x>3.5&&vA.x<4.5?.16:.5);if(vA.x>3.5&&vA.x<4.5){reflectedLight.directSpecular*=vec3(.34,.26,.2);reflectedLight.indirectSpecular*=vec3(.8,.62,.5);reflectedLight.indirectDiffuse*=vec3(1.1,.88,.7);}if(vA.x<.5){reflectedLight.indirectDiffuse*=vec3(1.1,1.,.95);reflectedLight.directDiffuse*=vec3(1.06,.99,.95);}}`)};mat.customProgramCacheKey=()=>'arne';
  const g=new T.BufferGeometry;for(const[q,v,m]of[['position',p,3],['normal',n,3],['color',k,3],['aA',a,3],['skinWeight',sw,4]])g.setAttribute(q,new T.Float32BufferAttribute(v,m));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setIndex(p.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));
  /* ---- botten ---- */
  const group=new T.Group;group.name='arne';group.position.x=-.36;const D=(q,s)=>[q[0]*s,q[1],q[2]],plek=[[0,0,0],[0,.50,-.40],[0,1.02,-.40],h(0,.05,-.02),h(0,-.022,-.005),[0,HK[1]-.0635,MZ],h(0,0,0),h(...OOG),h(...OOG),h(-OOG[0],OOG[1],OOG[2]),D(SCH,1),D(E,1),D(P,1),D(SCH,-1),D(E,-1),D(P,-1)];plek[LID][0]=0;
  const ouder=[-1,0,1,2,2,2,2,2,2,2,ROMP,BL,VL,ROMP,BR,VR],B=plek.map(()=>new T.Bone);B.forEach((b,i)=>{const o=ouder[i];if(o<0)b.position.set(...plek[i]);else{b.position.set(...plek[i].map((v,j)=>v-plek[o][j]));B[o].add(b)}});
  const mesh=new T.SkinnedMesh(g,mat);mesh.add(B[0]);group.add(mesh);group.updateMatrixWorld(true);mesh.bind(new T.Skeleton(B));mesh.castShadow=mesh.receiveShadow=true;mesh.boundingSphere=new T.Sphere(V(0,.8,-.05),.95);mesh.boundingBox=new T.Box3(V(-.5,.2,-.7),V(.5,1.5,.85));mesh.name='arne';
  const GM=new T.MeshStandardMaterial({color:'#1f2523',roughness:.05,transparent:true,opacity:.22,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});GM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=totalDiffuse*opacity+totalSpecular;\n#include <opaque_fragment>')};GM.customProgramCacheKey=()=>'arneglas';
  const glas=new T.Mesh(draai([[0,-.088],[.031,-.088],[.032,-.084],...Array.from({length:13},(_,i)=>{const y=-.076+i*.02;return[wijd(y)+.0016,y]}),[.0415,.166],[.0395,.166]],NF+8),GM);glas.position.set(...GREEP);glas.name='arne:glas';B[HL].add(glas);glas.renderOrder=2;
  // bier (onder) en schuim (boven) als een draaivorm; bij knoeien en drinken zakt de rand mee
  const RI=9;let peil=1,peilV=-1;const bier=(()=>{const g=draai([[0,-.078],...Array.from({length:RI},(_,i)=>[.03,i*.01]),[.03,.1],...Array.from({length:4},(_,i)=>[.03,.1+i*.01]),[0,.14]],NF+4),n=g.attributes.position.count,k=new Float32Array(n*3),per=RI+7;for(let i=0;i<n;i++){const s=(i%per)>RI;k.set(s?[.93,.86,.68]:[.78,.33,.035].map(v=>v*(.75+.5*(i%per)/RI)),i*3)}g.setAttribute('color',new T.BufferAttribute(k,3));const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#7a3503',emissiveIntensity:.16}));m.position.set(...GREEP);m.name='arne:bier';B[HL].add(m);m.userData.per=per;return m})();
  function schenk(){if(Math.abs(peil-peilV)<.002)return;peilV=peil;const q=bier.geometry.attributes.position,per=bier.userData.per,top=-.076+.205*peil,sch=.024*Math.min(1,peil*3);for(let i=0;i<q.count;i++){const j=i%per,seg=(i/per|0)/(NF+4)*PI*2;let y,r;if(j===0){y=-.078;r=0}else if(j<=RI){y=mix(-.076,top,(j-1)/(RI-1));r=wijd(y)-.0012}else if(j<per-1){y=top+sch*(j-RI-1)/4;r=wijd(y)-.001}else{y=top+sch*1.12;r=0}q.setXYZ(i,r*Math.sin(seg),-r*Math.cos(seg),y)}q.needsUpdate=true;bier.geometry.computeVertexNormals();bier.visible=peil>.015}
  // druppels die uit het glas vliegen
  const ND=LICHT?16:36,drup=new T.InstancedMesh(new T.IcosahedronGeometry(.0036,1),new T.MeshStandardMaterial({color:'#e9a63c',roughness:.15,emissive:'#6a3000',emissiveIntensity:.2}),ND),DR=Array.from({length:ND},()=>({p:V(),v:V(),l:0})),M0=new T.Matrix4;drup.frustumCulled=false;drup.visible=false;group.add(drup);let drupT=0;
  function knoei(k){const weg=Math.min(peil,.16+k*.55);if(peil<.04)return false;peil-=weg;nat.value=Math.min(1,nat.value+weg*1.3);bier.updateWorldMatrix(true,false);group.updateWorldMatrix(true,false);const o=V(0,0,.14).applyMatrix4(bier.matrixWorld);group.worldToLocal(o);const n=Math.ceil(ND*Math.min(1,.4+k));for(let i=0;i<n;i++){const d=DR[i];d.p.copy(o).add(V((Math.random()-.5)*.07,Math.random()*.03,(Math.random()-.5)*.07));d.v.set((Math.random()-.5)*1.3,.7+Math.random()*(1+k),(Math.random()-.25)*1.5);d.l=.35+Math.random()*.45}drupT=.9;drup.visible=true;return true}
  function druppel(dt){if(!drup.visible)return;drupT-=dt;for(let i=0;i<ND;i++){const d=DR[i];d.l-=dt;if(d.l>0){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt)}const s=d.l>0?.6+(i%5)*.22:0;drup.setMatrixAt(i,M0.makeScale(s,s*1.3,s).setPosition(d.p))}drup.instanceMatrix.needsUpdate=true;if(drupT<0)drup.visible=false}
  schenk();
  const inHand=links=>{const b=B[links?HL:HR],x=links?GREEP[0]:-GREEP[0];for(const o of[glas,bier]){if(o.parent!==b)b.add(o);o.position.set(x,GREEP[1],GREEP[2]||0)}};
  const wenkY=B[WENK].position.y;
  /* ---- armen: twee botten, hand om een greep ---- */
  const Q=()=>new T.Quaternion,m4=new T.Matrix4,inv=new T.Matrix4,X=V(),Y=V(),Z=V(),q1=Q(),q2=Q(),q3=Q(),qh=Q(),Gr=V(),As=V(),Sv=V(),El=V(),Po=V(),dr=V(),pl=V(),as=V();
  function grijp(s,gr,duim){const S=Sv.set(SCH[0]*s,SCH[1],SCH[2]),[b,v,ha]=s>0?[BL,VL,HL]:[BR,VR,HR];Gr.copy(gr).applyMatrix4(inv);As.copy(duim).transformDirection(inv);El.set(S.x+s*.1,S.y-.26,S.z+.05);
    for(let i=0;i<3;i++){X.copy(Gr).sub(El).normalize();X.addScaledVector(As,-X.dot(As)).normalize();Y.copy(X).negate();Z.copy(As);X.crossVectors(Y,Z);qh.setFromRotationMatrix(m4.makeBasis(X,Y,Z));Po.set(GREEP[0]*s,GREEP[1],0).applyQuaternion(qh).negate().add(Gr);
      dr.copy(Po).sub(S);const L=cl(dr.length(),.1,LA+LB-.004);dr.normalize();const e=(LA*LA-LB*LB+L*L)/(2*L),hh=Math.sqrt(Math.max(0,LA*LA-e*e));pl.set(s*.55,-1,-.35);pl.addScaledVector(dr,-pl.dot(dr)).normalize();El.copy(S).addScaledVector(dr,e).addScaledVector(pl,hh);if(i===2)Po.copy(S).addScaledVector(dr,L)}
    // schouder en elleboog delen dezelfde scharnieras, zodat de mouw niet wringt
    X.copy(El).sub(S).normalize();Z.copy(Po).sub(El).normalize();as.crossVectors(X,Z).normalize().negate();const zet=(d,q)=>{Y.copy(d).negate();q.setFromRotationMatrix(m4.makeBasis(as,Y,pl.crossVectors(as,Y)))};zet(X,q1);zet(Z,q2);B[b].quaternion.copy(q1);B[v].quaternion.copy(q3.copy(q1).invert().multiply(q2));B[ha].quaternion.copy(q3.copy(q2).invert().multiply(qh))}
  // koelkast achterin; KG = waar zijn linkerhand een vol glas pakt (vanaf zijn stoel gezien)
  const FG=flesGeo(T),FM=flesMat(T),kast=maakKoelkast(T,FG,FM),KG=V();group.add(kast.group);
  const fles=new T.Mesh(FG,FM);fles.position.set(...GREEP);fles.castShadow=true;fles.visible=false;fles.name='arne:fles';B[HL].add(fles);const los=maakLos(T,FG,FM,tik);group.add(los.mesh);
  const straal=new T.Mesh(new T.CylinderGeometry(.0035,.0022,1,8),new T.MeshStandardMaterial({color:'#e9a63c',roughness:.1,emissive:'#7a3d00',emissiveIntensity:.35}));straal.visible=false;group.add(straal);const zetKast=truck=>{kast.max=truck?1.35:1.75;kast.group.position.set(...(truck?[.47,.812,-.635]:[.36,.755,-1.14]));KG.set(...(truck?[.36,.83,-.50]:[.33,.86,-.88]));los.ruimte(truck,kast.group.position);los.leeg();kast.voorraad=16};zetKast(false);
  // inschenken: glas naar rechts, fles uit de koelkast, schuin inschenken, lege fles over de schouder, glas terug naar links
  const HG=V(-.035,.80,.05),HGd=V(.02,1,.10).normalize(),HGs=V(.42,.90,.06).normalize(),PR=V(.175,1.035,.055),PRd=V(-.86,-.44,.02).normalize(),TS=V(.20,1.02,-.12),TSd=V(.1,1,-.35).normalize(),KGd=V(0,.12,1).normalize(),PAKT=1.8,GOOI=6.1;
  let KEY=null,wil=false,deurO=0,losT=0,klok=0;const pakPlek=(u,p,d)=>{KEY||=[[0,RL,RLd],[.65,HG,HGd],[.78,HG,HGd],[1.6,KG,KGd],[1.85,KG,KGd],[2.65,PR,PRd],[5.6,PR,PRd],[GOOI,TS,TSd],[6.8,HG,HGd],[6.95,HG,HGd],[7.6,RL,RLd]];let i=0;while(i<KEY.length-2&&u>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],q=st(a[0],b[0],u);p.copy(a[1]).lerp(b[1],q);d.copy(a[2]).lerp(b[2],q).normalize();if(b[1]===KG||a[1]===KG){const s=Math.sin(q*PI);p.x+=s*.10;p.y+=s*.07}};
  const PT=V(),PV=V(),PA=V(),wereldFles=()=>{group.updateWorldMatrix(true,true);const M=m4.copy(group.matrixWorld).invert().multiply(fles.matrixWorld);PT.setFromMatrixPosition(M);PA.setFromMatrixColumn(M,2)};
  // klap: flessen schieten uit de koelkast, en een fles die hij vasthoudt vliegt uit zijn hand
  function vlieg(k,lx,lz){const l=Math.hypot(lx,lz)||1,dx=lx/l,dz=lz/l,K=2.2+k*4;PV.set(dx*K*.8,0,dz*K);los.schud(PV,k);
    if(fles.visible){wereldFles();fles.visible=false;straal.visible=false;los.gooi(PT,PV.set(dx*K*.8+(Math.random()-.5),1.4+k*2,dz*K),PA)}if(pak>=0){pak=-1;wil=true;leegT=.8;inHand(true)}
    if(t-losT<.6)return;losT=t;deurO=1.6;const n=Math.min(kast.voorraad,1+Math.round(k*4),4),g=kast.group.position;for(let i=0;i<n;i++){kast.voorraad--;PT.set(g.x-.12+i*.08,g.y+.12+Math.random()*.08,g.z+.22);los.gooi(PT,PV.set(dx*K*.7+(Math.random()-.5)*1.2,1.7+Math.random()*1.3,Math.max(1.2,dz*K)*(.8+Math.random()*.5)))}}
  /* ---- gedrag ---- */
  let t=0,ph=0,phV=0,ro=0,roV=0,hop=0,hopV=0,haX=0,haXV=0,haZ=0,haZV=0,kijk=0,wilK=0,kijkT=1,knip=2,vast=0,vastT=0,slok=-1,slokT=9,mo=0,praatT=0,op=0,schrik=0,ks=0,ko=0,boos=0,leegT=0,pak=-1;const bz0=()=>cl(boos*1.4);
  const RL=V(.098,.752,.0),RLd=V(.10,1,.12).normalize(),SL=V(),SLd=V(-.12,-.02,-.99).normalize(),SLu=V(0,1,-.02).normalize(),RR=V(-.118,.664,-.0),RRd=V(.96,.05,.28).normalize(),DK=V(-.142,1.286,-.13),DKd=V(.05,.12,1).normalize(),gA=V(),gB=V();
  function update(dt,c,rijdt){if(!group.visible)return;dt=Math.min(dt,.05);t+=dt;const v=Math.abs(c.v||0),ay=rijdt?cl(c.ay||0,-14,14):0,ax=rijdt?cl(c.ax||0,-14,14):0,N=Math.max(1,Math.ceil(dt*120)),e=dt/N;
    for(let i=0;i<N;i++){phV+=((cl(-ax*.016,-.1,.2)-ph)*90-phV*11)*e;ph+=phV*e;roV+=((cl(ay*.016,-.2,.2)-ro)*80-roV*10)*e;ro+=roV*e;hopV+=(-hop*420-hopV*15)*e;hop+=hopV*e;haXV+=((cl(-ax*.03+phV*-.06,-.2,.2)-haX)*150-haXV*7)*e;haX+=haXV*e;haZV+=((cl(ay*.03-roV*.06,-.2,.2)-haZ)*150-haZV*7)*e;haZ+=haZV*e}
    if(rijdt){if(c.land>.3){hopV-=c.land*.35;vastT=Math.max(vastT,1.6);schrik=1}hopV+=(Math.random()-.5)*v*(c.surf==='asphalt'?.0006:.002);if(c.ground===false&&v>8||c.inLus||c.lus)vastT=Math.max(vastT,.9);if(Math.abs(c.slip||0)>.5&&v>9)vastT=Math.max(vastT,.7)}hop=cl(hop,-.03,.022);
    jij(dt);vastT-=dt;schrik=Math.max(0,schrik-dt*.8);vast+=((vastT>0?1:0)-vast)*(1-Math.exp(-dt*(vastT>0?11:3.2)));praatT-=dt;boos=Math.max(0,boos-dt*.22);druppel(dt);if(slok>.9&&slok<2.5)peil=Math.max(0,peil-dt*.07);if((c.inLus||c.lus)&&rijdt&&peil>.05&&Math.random()<dt*2.5)knoei(.35);nat.value=Math.max(0,nat.value-dt*.012);deurO-=dt;kast.voorraad+=los.update(dt,rijdt?-ay*.8:0,rijdt?-ax*.8:0);if((peil<.12||wil)&&pak<0){leegT+=dt;if(leegT>3&&praatT<0&&slok<0&&!c.inLus){pak=0;leegT=0}}let pk=0,gs=0;if(pak>=0){const u0=pak;pak+=dt;const over=q=>u0<q&&pak>=q;pk=st(.8,1.5,pak)*(1-st(1.9,2.7,pak));gs=st(2.1,2.7,pak)*(1-st(5.5,5.9,pak));if(over(.7))inHand(false);if(over(PAKT)){fles.visible=true;if(kast.voorraad<1)kast.voorraad=16;kast.voorraad--}if(pak>2.75&&pak<5.5&&peil<1){peil=Math.min(1,peil+dt*.38);if((klok-=dt)<0){klok=.16+Math.random()*.1;tik?.(-.5)}}if(over(5.5)){peil=1;wil=false;if(rijdt&&praatT<0)zeg(kies('vol'))}if(over(GOOI)&&fles.visible){wereldFles();fles.visible=false;los.gooi(PT,PV.set(.35,1.3,-2.2),PA)}if(over(6.88))inHand(true);if(pak>7.6){pak=-1;slokT=2.5+Math.random()*3}}kast.open(Math.max(pak>=0?st(.9,1.5,pak)*(1-st(2.2,3,pak)):0,st(0,.5,deurO)));schenk();const pr=praatT>0;
    // blik: naar de bestuurder als hij praat, anders de bocht in of wat rond
    if((kijkT-=dt)<0){const r=Math.random();wilK=r<.27?1:r<.42?-.35:r<.55?.2:0;kijkT=wilK===1?1+Math.random()*1.4:2+Math.random()*4}const doel=pk>.1?1.35*pk:gs>.1&&!pr?.12:vast>.5&&!pr?0:slok>=0?.05:pr?1.02:wilK===1?.98:wilK+cl(-ay*.02,-.25,.25);kijk+=(doel-kijk)*(1-Math.exp(-dt*5.5));
    if(slok<0&&(slokT-=dt)<0&&peil>.12&&pak<0&&!pr&&vast<.1&&Math.abs(ay)<4&&Math.abs(ax)<5)slok=0;let sl=0;if(slok>=0){slok+=dt/(vast>.3||pr?.6:1);sl=st(0,.9,slok)*(1-st(2.5,3.4,slok));if(vast>.3||pr)slok=Math.max(slok,2.5);if(slok>3.4){slok=-1;slokT=22+Math.random()*30}}
    const adem=Math.sin(t*1.7)*.006,R=B[ROMP];R.position.y=plek[ROMP][1]+hop*.7;R.rotation.set(ph*.75+adem-vast*.04,kijk*.13+pk*.34,ro*.75-pk*.10);R.updateMatrix();inv.copy(R.matrix).multiply(m4.makeTranslation(-plek[ROMP][0],-plek[ROMP][1],-plek[ROMP][2])).invert();
    const kn=pr?Math.sin(t*5.3)*.035+Math.sin(t*3.1)*.03:0,hd=B[HOOFD];hd.rotation.set(ph*.9-sl*.20+gs*.26+kn+vast*.05-hop*1.5+.02,kijk*.78+(pr?Math.sin(t*8)*.10*bz0():0),ro*.9-(pr?.07:0)+Math.sin(t*.43)*.02,'YXZ');
    B[HAAR].rotation.set(cl(haX*.55+Math.sin(t*9)*Math.min(v,40)*.0003,-.12,.12),0,cl(haZ*.55,-.12,.12));B[HAAR].position.y=.115+.05-plek[HOOFD][1]+HK[1]-.115+hop*-.35;
    if((ks-=dt)<0){ks=.5+Math.random()*1.8;ko=(Math.random()-.5)*.22}const ey=cl(kijk*.24+(pr||wilK===1?0:ko),-.35,.35);for(const o of[OL,OR])B[o].rotation.set(sl*.15-.02,ey,0);
    if((knip-=dt)<-.13)knip=1.8+Math.random()*3.6;const di=knip<0?Math.sin(cl(-knip/.13)*PI):0;B[LID].rotation.x=mix(.02-.16*Math.max(schrik,pr?.35*Math.max(0,Math.sin(t*2.3)):0)+sl*.22,.76,di);
    op+=((pr?.5+.5*Math.sin(t*2.3):schrik)-op)*(1-Math.exp(-dt*9));const bz=cl(boos*1.4);B[WENK].position.y=wenkY+.003+op*.004*(1-bz)-bz*.0068;B[WENK].rotation.z=.035+op*.03;
    const md=pr?cl(.25+.55*Math.abs(Math.sin(t*11.3))*(.6+.4*Math.sin(t*4.1))+.2*Math.sin(t*17)):schrik*.5+sl*.12;mo+=(md-mo)*(1-Math.exp(-dt*26));B[KAAK].rotation.x=mo*.095;B[MOND].scale.set(1-mo*.12,Math.max(.02,mo*.92),mo<.04?.02:1);B[MOND].position.y=plek[MOND][1]-plek[HOOFD][1]-mo*.0035;
    // linkerhand: flesje op zijn been, of aan de mond. Rechterhand: op zijn been, of aan de beugel boven het raam
    hd.updateMatrix();SL.set(0,HK[1]-.066-plek[HOOFD][1],MZ+.006-plek[HOOFD][2]).applyMatrix4(hd.matrix).applyMatrix4(R.matrix);SL.addScaledVector(SLd,-.17).addScaledVector(SLu,.036);gA.copy(RL).lerp(SL,sl);gA.z+=Math.sin(sl*PI)*.07;gA.y+=hop*.5;if(vast>.01)gA.addScaledVector(gB.set(-.02,.05,.0),vast*(1-sl));gB.copy(RLd).lerp(SLd,st(.35,1,sl)).normalize();if(pak>=0){pakPlek(pak,gA,gB);gA.y+=hop*.5}grijp(1,gA,gB);
    gA.copy(RR).lerp(DK,vast);gA.z+=Math.sin(vast*PI)*.10;gA.x-=Math.sin(vast*PI)*.0;gB.copy(RRd).lerp(DKd,vast).normalize();if(pak>=0){const h=st(0,.62,pak)*(1-st(7,7.6,pak));gA.lerp(HG,h);gA.y+=hop*.5*h;gB.lerp(SLu.copy(HGd).lerp(HGs,gs),h).normalize();SLu.set(0,1,-.02).normalize()}grijp(-1,gA,gB);
    // straaltje bier van de flessenhals naar het glas
    straal.visible=fles.visible&&pak>2.75&&pak<5.5;if(straal.visible){wereldFles();PT.addScaledVector(PA,.138);m4.copy(group.matrixWorld).invert().multiply(bier.matrixWorld);PV.set(0,0,-.07+.2*peil).applyMatrix4(m4);PA.copy(PV).sub(PT);const l=PA.length();straal.position.copy(PT).addScaledVector(PA,.5);straal.scale.set(1,l,1);straal.quaternion.setFromUnitVectors(Y.set(0,1,0),PA.divideScalar(l))}}
  /* ---- commentaar ---- */
  const oud={},laatst=[];let rust=6,zegT=0,wacht=null,wachtT=0,gras=0,traag=0,stilT=0,spin=0,bocht=0,schoon=0,weg=0;
  const HARD=/^(klap|mors|vol|hek|kliko|bord|mens|dier|lus|lusval|spin|om|sprong|terug|dief)$/;
  // ingesproken zinnen die ook zonder gemorst bier kloppen
  const EIGENZ=ARNE.filter(z=>/^(Remmen, man|Nog één keer|Wie heeft jou|Geef mij dat|Rij toch eens)/.test(z.zin));const NATZ=ARNE.filter(z=>/^(Ik zit hier in|Mijn broek|Zonde van|Jij betaalt)/.test(z.zin));let klapZ=-9;
  const kies=soort=>kiesUit(ARNE.filter(z=>z.soort===soort),soort);
  function kiesUit(L,soort='eigen'){if(!L.length)return null;let V=L.filter(z=>!laatst.includes(z.id));if(!V.length)V=L.filter(z=>z.id!==oud[soort]);const z=V[Math.random()*V.length|0]||L[0];oud[soort]=z.id;laatst.push(z.id);if(laatst.length>ARNE.length*.6)laatst.shift();return z}
  // iets gebeurd: onthouden tot er ruimte is. Belangrijk mag na 13 s weer, de rest na 24 s.
  function meld(soort,kans=1){if(Math.random()>kans||rust>(HARD.test(soort)?0:-11))return;if(wacht&&HARD.test(wacht)&&!HARD.test(soort))return;wacht=soort;wachtT=3.2}
  function zeg(z){const d=klank(z.zin)||0;praatT=d||.5+z.zin.length*.052;if(d)ondertitel('',0);else ondertitel('Arne: '+z.zin,1.6+z.zin.length*.05);rust=8+Math.random()*4;weg=0}
  // elke melding in beeld komt hier ook langs: daar reageert hij op, en zolang die er staat houdt hij zijn mond
  const OP=[[/^Kliko/,'kliko'],[/hek$/,'hek'],[/^(Bord|Die stond|Weer een bord|Dat wordt bellen|Paaltje)/,'bord'],[/^Looping/,'lus'],[/valt eruit/,'lusval'],[/^Verkeerde kant/,'om'],[/^Sprong/,'sprong'],[/seconden straf/,'terug'],[/^(Boe|Hihi)/,'dier'],[/^(Oei|Hij leeft|Pardon|Geen zorgen|Kijk uit, pub)/,'mens'],[/^Rijden/,'start']];
  function hoor(tekst,d){zegT=Math.max(zegT,d);for(const[r,s]of OP)if(r.test(tekst)){if(s==='start'){rust=-12;meld(s,.7)}else meld(s);break}}
  function klap(k,lx=0,lz=1){if(k>.12)vlieg(k,lx,lz);if(k>.1){vastT=Math.max(vastT,1.2+k*2);schrik=1;hopV-=k*.25}let m=false;if(k>.12){boos=1;m=knoei(k);if((m||k>.2)&&t-klapZ>3.5){klapZ=t;wacht=null;zeg(kies('mors'))}}return m}
  function let_op(dt,c,vrij,W){// alleen tijdens het rijden
    rust-=dt;zegT-=dt;const v=Math.abs(c.v),naast=c.surf==='grass'&&!vrij&&Math.abs(c.lat||0)>W;schoon+=dt;
    gras=naast&&v>4?gras+dt:0;if(gras>.8){gras=-9;schoon=0;meld('gras')}if(v>5&&Math.abs(c.slip||0)>1.7){if(!spin)meld('spin');spin=1;schoon=0}else if(Math.abs(c.slip||0)<.4)spin=0;if(c.hit>.15)schoon=0;
    stilT=v<.8&&!c.inLus?stilT+dt:0;if(stilT>8){stilT=-20;meld('stil')}traag=!vrij&&v>2&&v<11&&!naast?traag+dt:0;if(traag>9){traag=-12;meld('traag')}
    if(Math.abs(c.ay)>6.5&&v>15&&!naast)bocht+=dt;else{if(bocht>1.4&&schoon>6)meld('netjes',.22);bocht=0}
    if(v>38&&rust<-14)meld('snel',dt*.12);if(rust<-3&&!wacht&&Math.random()<dt*.35){const q=Math.random();if(q<.6)zeg(kiesUit(nat.value>.2?[...EIGENZ,...NATZ]:EIGENZ));else{wacht='los';wachtT=3.2}}
    if(wacht){wachtT-=dt;if(zegT<-.15){const z=/^(hek|bord|kliko|spin|gras|terug|lusval)$/.test(wacht)&&Math.random()<.6?kiesUit(EIGENZ):kies(wacht);wacht=null;if(z)zeg(z)}else if(wachtT<0)wacht=null}}
  // er wordt een fles uit de koelkast gejat, of hij komt terug
  let jijT=0,jijN=-1;const jij=dt=>{if(jijT>0&&(jijT-=dt)<=0){if(praatT>0){jijT=.15;return}let i;do i=Math.random()*JIJ.length|0;while(i===jijN);jijN=i;const z=JIJ[i].zin,d=klank(z)||0;rust=Math.max(rust,(d||2.5)+1);ondertitel(d?'':'Jij: '+z,d?0:1.8+z.length*.05)}};
  function dief(wat){if(wat==='jij'){jijT=.25;return true}deurO=wat==='pak'?1.4:deurO;if(wat==='pak'){if(kast.voorraad<1)return false;kast.voorraad--;boos=1;return true}if(wat==='terug'){kast.voorraad++;return true}wacht=null;if(praatT<=0){boos=1;zeg(kies('dief'))}return true}
  function opnieuw(){wacht=null;praatT=0;rust=3;gras=traag=stilT=bocht=spin=0;vastT=0;peil=1;nat.value=0;boos=leegT=0;pak=-1;wil=false;deurO=0;jijT=0;inHand(true);fles.visible=straal.visible=false;los.leeg();kast.voorraad=16;kast.open(0);schenk();ondertitel('',0)}
  return{group,mesh,B,update,klap,dief,hoor,let_op,opnieuw,zeg,kies,driehoeken:ix.length/3+glas.geometry.index.count/3,get peil(){return peil},get pak(){return pak},los,kast,zet:o=>{if('truck'in o)zetKast(o.truck);if('peil'in o)peil=o.peil;if('pak'in o)pak=o.pak;if('boos'in o)boos=o.boos;if('kijk'in o)kijk=wilK=o.kijk,kijkT=9;if('praat'in o)praatT=o.praat;if('vast'in o)vast=o.vast,vastT=o.vast?9:0;if('slok'in o)slok=o.slok;if('knip'in o)knip=o.knip}}}
