// Mensen voor langs de route. Een huid per persoon: jas en broek zijn een som van vloeiende vormen waar een net omheen wordt getrokken (surface nets), het hoofd is een bol die op zo'n som is geprojecteerd.
// Alle gewrichten buigen in de vertexshader; stof, plooien, gezicht en patronen komen uit de fragmentshader. Drie maten detail, elk een tekenopdracht. Alle mensen zijn bedacht.
// Assen: gezicht naar +z, omhoog +y, voeten op y=0. Bindhouding: armen 50 graden van het lijf.
const H=Math.hypot,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const bol=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=H(a,b,d),q=H(a/r[0],b/r[1],d/r[2]);return q<1e-9?-Math.min(...r):k*(k-1)/q};
const bot=(a,b,r0,r1)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2;return(x,y,z)=>{const p=x-a[0],q=y-a[1],s=z-a[2],t=cl((p*d[0]+q*d[1]+s*d[2])/l);return H(p-d[0]*t,q-d[1]*t,s-d[2]*t)-mix(r0,r1,t)}};
const smelt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},som=D=>(x,y,z)=>{x=Math.abs(x);let d=9;for(const[f,k,min]of D)d=min?-smelt(-d,f(x,y,z),k):smelt(d,f(x,y,z),k);return d};
// romp uit doorsneden: [y, halve breedte, halve diepte, midden z]
const romp=R=>(x,y,z)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const p=R[Math.max(0,i-2)],a=R[i-1],b=R[i],q=R[Math.min(R.length-1,i+1)],t=cl((y-a[0])/(b[0]-a[0])),v=j=>.5*(2*a[j]+(b[j]-p[j])*t+(2*p[j]-5*a[j]+4*b[j]-q[j])*t*t+(3*a[j]-p[j]-3*b[j]+q[j])*t*t*t),w=v(1),d=v(2),k=(Math.abs(x/w)**2.35+Math.abs((z-v(3))/d)**2.35)**(1/2.35),e=(k-1)*Math.min(w,d);return Math.max(e,(y-R.at(-1)[0]),R[0][0]-y)};
const SI=Math.sin(.8727),CO=Math.cos(.8727),SCH=[.185,1.4,-.01],opArm=(a,n=0,z=0)=>[SCH[0]+SI*a+CO*n,SCH[1]-CO*a+SI*n,SCH[2]+z];
const JAS=(()=>{const f=som([[romp([[.85,.19,.138,-.012],[.93,.184,.134,-.011],[1.06,.167,.117,-.002],[1.2,.18,.121,.004],[1.31,.184,.12,0],[1.39,.15,.1,-.008],[1.45,.086,.076,-.014],[1.5,.07,.069,-.016],[1.515,.066,.066,-.016]]),.02],[bot([.04,1.452,-.016],[.165,1.408,-.012],.05,.052),.05],[bot(opArm(.0,-.006),opArm(.29),.06,.053),.045],[bot(opArm(.29),opArm(.6),.054,.044),.02]]);return(x,y,z)=>Math.max(f(x,y,z),(Math.abs(x)-SCH[0])*SI-(y-SCH[1])*CO-.545)})();
const BROEK=(()=>{const f=som([[romp([[.8,.13,.09,-.005],[.86,.172,.115,-.008],[.93,.17,.114,-.008],[1.02,.155,.104,0],[1.06,.15,.1,0]]),.02],[bol([.08,.865,-.055],[.083,.095,.066]),.05],[bot([.09,.87,.002],[.1,.5,.012],.09,.063),.035],[bot([.1,.5,.012],[.105,0,-.018],.063,.058),.04],[bol([.105,.36,-.025],[.05,.11,.045]),.05]]);return(x,y,z)=>Math.max(f(x,y,z),.04-y)})();
const SCHOEN=(()=>{const f=som([[bot([.104,.044,-.038],[.111,.04,.06],.038,.039),.03],[bot([.111,.036,.06],[.12,.028,.142],.041,.034),.03],[bot([.105,.06,-.015],[.105,.13,-.018],.05,.044),.05]]);return(x,y,z)=>Math.max(f(x,y,z),-y,y-.13)})();
const HC=[0,1.648,.004],HOOFD=som([[bol([0,1.69,-.012],[.077,.09,.096]),.02],[bol([0,1.63,.022],[.0635,.088,.066]),.04],[bol([0,1.556,.063],[.022,.018,.02]),.035],[bot([.05,1.6,-.002],[.016,1.555,.056],.019,.014),.035],[bol([.041,1.633,.058],[.021,.018,.018]),.025],[bot([.01,1.6795,.0835],[.045,1.6785,.066],.0085,.008),.018],[bol([.0325,1.6605,.1015],[.019,.011,.016]),.016,1],[bol([.0325,1.6605,.0705],[.0145,.0125,.0145]),.004],[bot([0,1.672,.085],[0,1.627,.1125],.0075,.0125),.014],[bol([.0105,1.6215,.0985],[.0085,.0075,.0095]),.007],[bol([0,1.5925,.0855],[.0235,.0055,.0095]),.008],[bol([0,1.5805,.0835],[.019,.0065,.0105]),.008],[bol([0,1.5865,.0972],[.017,.0011,.003]),.003,1]]);
// haargrens: laagste punt van het haar per richting (0 = voorhoofd, pi = nek)
const GRENS=[[0,1.728],[.55,1.731],[.95,1.708],[1.12,1.655],[1.4,1.652],[1.55,1.69],[1.9,1.684],[2.2,1.625],[2.6,1.588],[3.2,1.58]],grens=a=>{a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));let i=1;while(i<GRENS.length-1&&a>GRENS[i][0])i++;return mix(GRENS[i-1][1],GRENS[i][1],ss(GRENS[i-1][0],GRENS[i][0],a))};
// stof van een punt: 0 hoofd, 1 jas, 2 broek, 3 schoen, 4 haar, 5 hand, 6 pet/muts, 7 bril, 8 capuchon, 9 sjaal
const TORSO=y=>ss(.9,1.16,y);
function bouw(T,mate){const fijn=mate===0,grof=mate===2,p=[],n=[],bo=[],ma=[],ix=[];
  const punt=(P,N,b,m)=>{const l=H(...N)||1;p.push(...P);n.push(N[0]/l,N[1]/l,N[2]/l);bo.push(...b);ma.push(...m);return p.length/3-1};
  const e=.004,helling=(f,x,y,z,q=e)=>[f(x+q,y,z)-f(x-q,y,z),f(x,y+q,z)-f(x,y-q,z),f(x,y,z+q)-f(x,y,z-q)],dicht=(f,P,N,d=.07)=>cl(.35+f(P[0]+N[0]*d,P[1]+N[1]*d,P[2]+N[2]*d)/d*.65,.3,1);
  // gewichten: [gewricht (1 arm, 2 been, 3 hoofd) met teken van de kant, heup/schouder, knie/elleboog, meebuigen met de romp]
  const wJas=(x,y,z)=>{const s=x<0?-1:1,X=Math.abs(x)-SCH[0],Y=y-SCH[1],a=X*SI-Y*CO,b=X*CO+Y*SI,w=ss(-.05,.1,a)*ss(-.15,-.055,b);if(w>.001)return[s,w,ss(-.055,.055,a-.29),TORSO(y)*(1-w)+w];if(y<.96)return[2*s,(1-ss(.8,.96,y))*.6*ss(0,.07,Math.abs(x)),0,TORSO(y)];return[0,0,0,TORSO(y)]};
  const wBroek=(x,y)=>[x<0?-2:2,(1-ss(.79,.98,y))*ss(.0,.03,Math.abs(x)+Math.max(0,.8-y)),(1-ss(.43,.555,y)),TORSO(y)];
  const raster=(R,om=0)=>{for(let i=0;i<R.length-1;i++)for(let j=0;j<R[0].length-1;j++){const a=R[i][j],b=R[i][j+1],c=R[i+1][j+1],d=R[i+1][j];ix.push(a,b,c,a,c,d)}};
  // surface nets, spiegelbeeldig langs x
  const net=(f,X1,y0,y1,z0,z1,c,w,m,cy=c)=>{const X=Math.ceil(X1/c)*2,Y=Math.ceil((y1-y0)/cy),Z=Math.ceil((z1-z0)/c),x0=-X*c/2,I=(i,j,k)=>i+(X+1)*(j+(Y+1)*k),V=new Float32Array((X+1)*(Y+1)*(Z+1)),at=new Int32Array(V.length).fill(-1);
    for(let k=0;k<=Z;k++)for(let j=0;j<=Y;j++)for(let i=0;i<=X/2;i++)V[I(i,j,k)]=V[I(X-i,j,k)]=f(x0+i*c,y0+j*cy,z0+k*c);
    const E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
    for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let g=0,a0=0,a1=0,a2=0;for(const q of E){const a=V[I(i+q[0],j+q[1],k+q[2])],b=V[I(i+q[3],j+q[4],k+q[5])];if(a<0!==b<0){const t=a/(a-b);g++;a0+=mix(q[0],q[3],t);a1+=mix(q[1],q[4],t);a2+=mix(q[2],q[5],t)}}
      if(g){let P=[x0+(i+a0/g)*c,y0+(j+a1/g)*cy,z0+(k+a2/g)*c],N=helling(f,...P),l=H(...N)||1;const d=f(...P);N=N.map(v=>v/l);if(Math.abs(d)<c)P=P.map((v,q)=>v-N[q]*d);at[I(i,j,k)]=punt(P,N,w(...P),[m,0,dicht(f,P,N),0])}}
    const vlak=(a,b,d,g)=>{if(Math.min(a,b,d,g)>=0)ix.push(a,b,d,a,d,g)};
    for(let k=1;k<Z;k++)for(let j=1;j<Y;j++)for(let i=1;i<X;i++){const v=V[I(i,j,k)]<0;if(v!==V[I(i+1,j,k)]<0)vlak(at[I(i,j-1,k-1)],at[I(i,j,k-1)],at[I(i,j,k)],at[I(i,j-1,k)]);if(v!==V[I(i,j+1,k)]<0)vlak(at[I(i-1,j,k-1)],at[I(i-1,j,k)],at[I(i,j,k)],at[I(i,j,k-1)]);if(v!==V[I(i,j,k+1)]<0)vlak(at[I(i-1,j-1,k)],at[I(i,j-1,k)],at[I(i,j,k)],at[I(i-1,j,k)])}};
  // buis langs een as, geprojecteerd op een vorm: voor het verre model
  const buis=(f,A,U,W,S,rm,w,m)=>raster(A.map(a=>Array.from({length:S+1},(_,j)=>{const h=j/S*6.2832,d=[0,1,2].map(q=>U[q]*Math.cos(h)+W[q]*Math.sin(h));let r=0,b=rm;for(let i=0;i<9;i++){const t=(r+b)/2;f(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t)<0?r=t:b=t}const P=[0,1,2].map(q=>a[q]+d[q]*r);return punt(P,r<.004?d:helling(f,...P),w(...P),[m,0,dicht(f,P,d),0])})));
  // losse pijp met ellipsvormige doorsnede
  const pijp=(P,A,B,R,S,b,m)=>raster(P.map((c,i)=>Array.from({length:S+1},(_,j)=>{const h=j/S*6.2832,u=Math.cos(h),v=Math.sin(h),[ra,rb]=R[i],t=i===0?[0,1,2].map(q=>P[0][q]-P[1][q]):i===P.length-1?[0,1,2].map(q=>c[q]-P[i-1][q]):[0,0,0],l=(H(...t)||1),k=i===0||i===P.length-1?.8:0;return punt([0,1,2].map(q=>c[q]+A[q]*ra*u+B[q]*rb*v),[0,1,2].map(q=>(A[q]*u*rb+B[q]*v*ra)/(Math.max(ra,rb)||1)+t[q]/l*k),typeof b==='function'?b(i):b,m)})));
  if(!grof){const c=fijn?.03:.05;net(JAS,.68,.8,1.56,-.22,.22,c,wJas,1);net(BROEK,.24,.0,1.1,-.2,.2,fijn?.031:.05,wBroek,2,fijn?.031:.062);net(SCHOEN,.2,-.03,.17,-.14,.24,fijn?.0165:.034,(x)=>[x<0?-2:2,1,2,0],3)}
  else{buis(JAS,[.85,.95,1.08,1.22,1.34,1.42,1.5].map(y=>[0,y,-.003]),[1,0,0],[0,0,1],8,.21,(x,y,z)=>y<.96?wJas(x,y,z):[0,0,0,TORSO(y)],1);for(const s of[-1,1]){const S=P=>[P[0]*s,P[1],P[2]];buis(JAS,[.035,.11,.24,.34,.54].map(a=>S(opArm(a))),[s*CO,SI,0],[0,0,1],5,.085,wJas,1);buis(BROEK,[[.085,.93,0],[.09,.76,.003],[.1,.55,.01],[.1,.43,.0],[.105,.06,-.012]].map(S),[1,0,0],[0,0,1],5,.1,(x,y,z)=>[2*s,...wBroek(x,y).slice(1)],2);
    pijp([[s*.104,.05,-.1],[s*.107,.05,-.05],[s*.116,.04,.1],[s*.122,.03,.185]],[1,0,0],[0,1,0],[[.02,.03],[.048,.05],[.05,.04],[.02,.02]],5,[2*s,1,2,0],[3,0,.7,0])}}
  // hoofd: stralen vanuit het midden, dichter op het gezicht
  const straal=(f,d,extra)=>{let r=.03;while(r<.2&&f(HC[0]+d[0]*r,HC[1]+d[1]*r,HC[2]+d[2]*r)<0)r+=.008;let a=r-.008,b=r;for(let i=0;i<8;i++){const t=(a+b)/2;f(HC[0]+d[0]*t,HC[1]+d[1]*t,HC[2]+d[2]*t)<0?a=t:b=t}return a};
  const schil=(nu,nv,dicht_,maak)=>raster(Array.from({length:nv+1},(_,i)=>{const v=i/nv,t=v*Math.PI-(dicht_?.13*Math.sin(v*2*Math.PI):0);return Array.from({length:nu+1},(_,j)=>{const u=j/nu*2-1,a=(u-(dicht_?.55*Math.sin(u*Math.PI)/Math.PI:0))*Math.PI;return maak([Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)],a)})}));
  const hoofdP=d=>{const r=straal(HOOFD,d);return[HC[0]+d[0]*r,HC[1]+d[1]*r,HC[2]+d[2]*r]},KOP=[3,1,0,1];
  schil(...(fijn?[46,40]:grof?[8,6]:[16,13]),!grof,d=>{const P=hoofdP(d),N=helling(HOOFD,...P,fijn?.0022:.005),l=H(...N)||1;return punt(P,N,KOP,[0,0,dicht(HOOFD,P,N.map(v=>v/l),.02),0])});
  const S=fijn?9:grof?5:6;
  pijp([1.4,1.47,1.54,1.6].map((y,i)=>[0,y,[-.02,-.018,-.012,-.006][i]]),[1,0,0],[0,0,1],[[.066,.062],[.056,.057],[.054,.056],[.052,.055]],S+3,i=>[3,[0,.2,.75,1][i],0,1],[0,0,.62,0]);
  // oren
  if(!grof)for(const s of[-1,1]){const A=[s*.35,0,-.94],B=[0,1,.12],N=[s*.94,0,.35],R=fijn?[[0,.3],[.45,.1],[.8,.55],[1,.9],[1.02,.4],[.8,-.5]]:[[0,.6],[1,.8],[.8,-.5]];raster(R.map(([r,h])=>Array.from({length:S+2},(_,j)=>{const a=j/(S+1)*6.2832,x=Math.cos(a)*r*.0175,y=Math.sin(a)*r*.031*(1-.18*(Math.sin(a)<0));return punt([s*.076+A[0]*x+N[0]*h*.0085,1.645+B[1]*y,-.006+A[2]*x+N[2]*h*.0085],[N[0]+A[0]*Math.cos(a)*(r>.7?1.4:-.8),B[1]*Math.sin(a)*(r>.7?1.4:-.8),N[2]+A[2]*Math.cos(a)*(r>.7?1.4:-.8)],KOP,[0,0,r<.6?.5:1,1])})))}
  // haar: 1 kort, 2 lang, 3 knot; hoofddeksels: 4 pet, 5 muts
  const kap=(vorm,nu,nv,stof,id)=>schil(nu,nv,false,(d,a)=>{const P=hoofdP(d),t=vorm(P[1],a),Q=P.map((v,q)=>v+d[q]*t);return punt(Q,[d[0]*.9,d[1]*.9,d[2]],KOP,[stof,id,cl(.6+t*30,.45,1),0])});
  const g1=fijn?[26,17]:grof?[8,6]:[14,10];
  kap((y,a)=>{const h=y-grens(a);return mix(-.012,.009+.011*ss(1.72,1.78,y)+(fijn?.0025*Math.sin(a*9+y*70):0),ss(-.006,.02,h))},...g1,4,1);
  {const Y=fijn?[1.7995,1.798,1.794,1.786,1.775,1.76,1.742,1.728,1.715,1.69,1.66,1.63,1.6,1.57,1.54,1.51,1.48,1.455]:grof?[1.798,1.785,1.755,1.71,1.6,1.46]:[1.7995,1.795,1.775,1.75,1.71,1.66,1.6,1.53,1.46],m=fijn?22:grof?6:11;raster(Y.map((y,i)=>{const open=y>1.743?0:.6*(1-ss(1.724,1.746,y))+.72*(1-ss(1.655,1.732,y));return Array.from({length:m+1},(_,j)=>{const a=open+(6.2832-2*open)*j/m,d=[Math.sin(a),0,Math.cos(a)];let r=.001,b=.14;if(y<1.775&&y>1.56)for(let q=0;q<9;q++){const t=(r+b)/2;HOOFD(d[0]*t,y,d[2]*t-.004)<0?r=t:b=t}else if(y>=1.775)r=.036*Math.sqrt(cl((1.7995-y)/.0255));
      const laag=1-ss(1.6,1.68,y),R2=mix(0,.083+.012*(1-ss(1.47,1.6,y)),laag);r=Math.max(r,R2)+.016*(j===0||j===m?.35:1)+(fijn?.004*Math.sin(a*7+y*22)*laag:0);const z=d[2]*r-.004-.012*laag;return punt([d[0]*r,y,z],[d[0],y>1.76?1.2*(y-1.74)/.05:.1,d[2]],[3,mix(.55,1,ss(1.46,1.6,y)),0,1],[4,2,j<1||j>=m?.6:cl(.55+(y-1.45)*2,.5,1),0])})}))}
  if(!grof)pijp([0,.12,.3,.5,.7,.88,1].map(t=>[0,1.745+.02*t,-.095-.062*t]),[1,0,0],[0,1,0],[0,.6,.9,1,.9,.6,0].map(r=>[r*.036+1e-4,r*.036+1e-4]),S,KOP,[4,3,.9,0]);
  kap((y,a)=>{const l=1.706-.012*Math.cos(a);return mix(-.02,.019+.005*ss(1.73,1.76,y),ss(l-.006,l+.004,y))},...g1,6,4);
  {const m=fijn?12:grof?3:6,k=fijn?4:grof?1:2;raster(Array.from({length:k+1},(_,i)=>Array.from({length:m+1},(_,j)=>{const a=(j/m*2-1)*1.12,q=i/k,P=hoofdP([Math.sin(a)*.94,.3,Math.cos(a)*.94].map((v,_,A)=>v/H(...A))),u=Math.cos(a/1.12*1.5708);return punt([P[0]*1.06,1.7-.02*q*q-.016*(a/1.12)**2,P[2]*1.03+q*.078*Math.sqrt(u+.001)],[Math.sin(a)*.3,1,.2],KOP,[6,4,.9,1])})))}
  kap((y,a)=>{const l=1.692+.014*Math.cos(a);return mix(-.02,.016+.02*ss(1.745,1.79,y)+(y<l+.04?.006:0),ss(l-.006,l+.004,y))},...g1,6,5);
  if(fijn)for(const s of[-1,1]){// 6: bril
    const M=[s*.0325,1.6585,.0985];raster(Array.from({length:21},(_,i)=>{const h=i/20*6.2832,q=[Math.cos(h),Math.sin(h)];return Array.from({length:5},(_,j)=>{const g=j/4*6.2832,r=1+.075*Math.cos(g);return punt([M[0]+q[0]*r*.0215,M[1]+q[1]*r*.0175,M[2]+.0016*Math.sin(g)-Math.abs(M[0]+q[0]*.0215)*.18],[q[0]*Math.cos(g),q[1]*Math.cos(g),Math.sin(g)],KOP,[7,6,1,0])})}));pijp([[s*.054,1.664,.09],[s*.0775,1.664,.05],[s*.081,1.66,-.005]],[0,1,0],[1,0,0],[[.002,.0014],[.002,.0014],[.002,.0014]],4,KOP,[7,6,1,0]);if(s>0)pijp([[-.012,1.662,.0985],[0,1.665,.102],[.012,1.662,.0985]],[0,1,0],[0,0,1],[[.0014,.0014],[.0014,.0014],[.0014,.0014]],4,KOP,[7,6,1,0])}
  // 7 sjaal, 8 capuchon op de rug, 9 kraag
  const ring=(m,k,st,id,F,ao)=>raster(Array.from({length:m+1},(_,i)=>{const a=i/m*6.2832;return Array.from({length:k+1},(_,j)=>{const b=j/k*6.2832,[R,Z,y,r,h,z0]=F(a),q=R+Math.cos(b)*r,w=Z+Math.cos(b)*r;return punt([Math.sin(a)*q,y+Math.sin(b)*h,z0+Math.cos(a)*w],[Math.sin(a)*Math.cos(b)/r,Math.sin(b)/h,Math.cos(a)*Math.cos(b)/r].map(v=>v*.01),[3,.2,0,1],[st,id,ao,b/6.2832])})}));
  const rk=fijn?[22,8]:grof?[6,3]:[11,5];
  ring(...rk,9,7,a=>[.068,.068,1.485+.012*Math.sin(a*2+.6)-.016*Math.cos(a),.027+.005*Math.sin(a*3),.034,-.012],.85);
  if(!grof)ring(...rk,8,8,a=>{const t=.5-.5*Math.cos(a);return[.082+.018*t,.074+.036*t,1.452+.012*t,.02+.026*t,.018+.03*t,-.018-.012*t]},.8);
  if(!grof)ring(...rk,1,9,a=>[.063,.063,1.5-.012*Math.cos(a),.011,.03,-.014],.8);
  // handen: palm en losse vingers in armassen (langs de arm, dwars en naar voren)
  for(const s of[-1,1]){const Q=(a,m,z)=>{const P=opArm(a,m,z);return[P[0]*s,P[1],P[2]]},Z=[0,0,1],Nn=[s*CO,SI,0],hb=f=>[s,1,1+f,1];
    if(grof){pijp([.52,.59,.67,.72].map(a=>Q(a,0,0)),Z,Nn,[[.024,.02],[.04,.018],[.036,.016],[.01,.008]],5,hb(0),[5,0,.9,0]);continue}
    pijp([.5,.545,.58,.615,.638].map(a=>Q(a,0,.002)),Z,Nn,[[.026,.021],[.027,.019],[.039,.017],[.041,.0145],[.034,.009]],S,hb(0),[5,0,.9,0]);
    const F=[[.029,.072,.0088],[.0105,.08,.0092],[-.0085,.075,.0088],[-.0265,.058,.0078]];for(const[z,l,r]of F){const m=fijn?[0,.3,.5,.75,.94,1]:[0,.5,1];pijp(m.map(t=>Q(.625+l*t,-.004*t,z*(1+.12*t)+.002)),Z,Nn,m.map((t,i)=>{const q=i===m.length-1?.35:1-.18*t+(t===.5?.05:0);return[r*q,r*q*.95]}),fijn?6:4,i=>hb(ss(-.05,.75,m[i])),[5,0,.92,.5])}
    {const m=fijn?[0,.3,.6,.9,1]:[0,.6,1];pijp(m.map(t=>Q(.56+.075*t,-.008-.012*t,.03+.034*Math.sqrt(t))),[-SI*.5*s,CO*.5,.8],Nn,m.map((t,i)=>{const q=i===m.length-1?.4:1.1-.2*t;return[.0115*q,.0115*q]}),fijn?6:4,i=>hb(.25*m[i]),[5,0,.92,.5])}}
  // buitenkant naar buiten draaien
  for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3],u=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],v=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]];if((u[1]*v[2]-u[2]*v[1])*(n[a]+n[b]+n[c])+(u[2]*v[0]-u[0]*v[2])*(n[a+1]+n[b+1]+n[c+1])+(u[0]*v[1]-u[1]*v[0])*(n[a+2]+n[b+2]+n[c+2])<0){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}}
  // stof, onderdeel, schaduw en extra in een getal: ANGLE staat maar 15 eigen attributen toe
  for(let i=0;i<bo.length;i+=4){const c=Math.abs(bo[i])+10*ma[i]+100*ma[i+1]+1000*(Math.round(ma[i+2]*63)+64*Math.round(ma[i+3]*63));bo[i]=bo[i]<0?-c:c}
  const g=new T.InstancedBufferGeometry;for(const[k,a,m]of[['position',p,3],['normal',n,3],['aBot',bo,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,m));g.setIndex(ix);return g}
// per persoon: 20 getallen houding (iA0 iA1 iB iC iD) en 12 getallen uiterlijk (iK iU iL)
const NAMEN=['iA0','iA1','iB','iC','iD','iK','iU','iL'];export const HOU=20,STAP=32;
const VERT=`attribute vec4 aBot,iA0,iA1,iB,iC,iD,iK,iU,iL;
vec4 mBot,mMat;void mlees(){float c=abs(aBot.x);mBot=vec4(mod(c,10.)*(aBot.x<0.?-1.:1.),aBot.yzw);c=floor(c/10.+.01);mMat.x=mod(c,10.);c=floor(c/10.+.01);mMat.y=mod(c,10.);c=floor(c/10.+.01);mMat.z=mod(c,64.)/63.;mMat.w=floor(c/64.+.001)/63.;}
vec3 mrx(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}vec3 mry(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}vec3 mrz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
vec3 mas(vec3 v,vec3 k,float a){float c=cos(a);return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);}
bool mbit(float id){return mod(floor(iU.z/exp2(id)+.001),2.)>.5;}
void mens(inout vec3 p,inout vec3 n){mlees();float s=mBot.x<0.?-1.:1.,ch=abs(mBot.x),w1=mBot.y,w2=mBot.z,wt=mBot.w,m=mMat.x,vr=iL.y;
 if(mMat.y>.5&&!mbit(mMat.y)){p=vec3(0.,1.62,0.);return;}
 float sh=-.017*vr+.008*(iL.x-.3);
 if(ch>2.5){// gezicht per persoon
  float ja=smoothstep(1.64,1.56,p.y)*step(1.51,p.y),q=fract(iU.x*7.3);p.x*=(.955+.09*q-.045*vr*ja)*(1.+.07*(iL.x-.3)*ja);p.x*=1.+(fract(iU.x*17.)-.6)*.1*ja*(1.-vr);
  if(m<.5){float ne=exp(-dot((p.xy-vec2(0.,1.632))*vec2(60.,38.),(p.xy-vec2(0.,1.632))*vec2(60.,38.)))*step(.07,p.z);p.z+=ne*(-.006+.009*fract(iU.x*11.7)-.003*vr);p.y-=ne*.004*iL.z;p.y-=iD.w*.017*smoothstep(1.589,1.578,p.y)*smoothstep(1.52,1.55,p.y)*smoothstep(-.02,.06,p.z);}
  if(m>3.5&&m<4.5&&p.y<1.6)p.y=1.6+(p.y-1.6)*(.3+.7*fract(iU.x*5.3));
 }else if(m<2.5){// buik, taille, heupen, borst, jaslengte
  float ro=1.-(ch>.5&&ch<1.5?w1:0.),g=exp(-pow((p.y-1.07)/.12,2.)),bu=iL.x*g*ro*step(.8,p.y);p.z+=bu*(p.z>0.?.085:.02)*smoothstep(-.1,.1,p.z);p.x*=1.+bu*.17;
  p.x*=1.+ro*step(.75,p.y)*vr*(-.085*exp(-pow((p.y-1.1)/.09,2.))+.05*exp(-pow((p.y-.9)/.09,2.)))+ro*(sh/.185)*smoothstep(1.15,1.36,p.y);
  p.z+=vr*ro*step(.03,p.z)*.026*exp(-pow((abs(p.x)-.075)/.062,2.)-pow((p.y-1.262)/.062,2.));
  if(m<1.5){if(iU.y>.5&&iU.y<1.5)p+=n*.011*ro;if(p.y<.97&&(ch<.5||ch>1.5)){p.y-=iU.w*(.97-p.y)*2.6;p.xz*=1.+iU.w*.25;w1*=1.-.3*iU.w*2.;}}
  if(m>1.5&&p.y<.36&&iL.w>.5&&iL.w<1.5)p+=n*.008;
 }
 if(ch>.5&&ch<1.5){vec4 A=s<0.?iA0:iA1;vec3 pv=vec3(s*.185,1.4,-.01),d=vec3(s*.76604,-.64279,0.),nn=vec3(s*.64279,.76604,0.);
  if(w2>1.){vec3 kn=pv+d*.632;float f=-(w2-1.)*iD.z*s;vec3 ka=vec3(0.,0.,1.);p=kn+mas(p-kn,ka,f)*(1.-.24*abs(f));n=mas(n,ka,f);}
  vec3 q=p-pv-d*.29,ta=vec3(0.,0.,1.)*cos(A.w)+nn*sin(A.w),ax=normalize(cross(d,ta));float el=A.z*min(w2,1.);q=mas(q,ax,el)+d*.29;n=mas(n,ax,el);
  float up=s*(A.y-.8727)*w1;q=mrx(mrz(q,up),-A.x*w1);n=mrx(mrz(n,up),-A.x*w1);p=pv+q+vec3(s*sh*w1,0.,0.);}
 else if(ch>1.5&&ch<2.5){vec2 L=s<0.?iB.xy:iB.zw;vec3 hp=vec3(s*.09,.9,0.),kn=vec3(s*.1,.49,.01),en=vec3(s*.105,.08,-.01);
  if(w2>1.){float f=clamp((L.x-L.y)*.75,-.75,.6);p=en+mrx(p-en,f);n=mrx(n,f);}
  float k=L.y*min(w2,1.);p=kn+mrx(p-kn,k);n=mrx(n,k);p=hp+mrx(mrz(p-hp,s*iC.x*w1),-L.x*w1);n=mrx(mrz(n,s*iC.x*w1),-L.x*w1);}
 else if(ch>2.5){vec3 nk=vec3(0.,1.49,-.015);p=nk+mry(mrx(p-nk,iD.y*w1),iD.x*w1);n=mry(mrx(n,iD.y*w1),iD.x*w1);}
 vec3 tp=vec3(0.,.98,0.);p=tp+mry(mrx(mrz(p-tp,iC.z*wt),iC.y*wt),iC.w*wt);n=mry(mrx(mrz(n,iC.z*wt),iC.y*wt),iC.w*wt);}
`;
const FRAG=`varying vec3 vPlek,vK1,vK2;varying vec4 vInfo,vWie;
float mh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float mn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float mHoogte,mRuw,mGlans,px;float ml(float d,float w){float v=max(w,px*.8);return smoothstep(v,v*.3,abs(d))*w/v;}`;
const VERF=`vec3 p=vPlek;px=length(fwidth(p));float gf=1.,m=vInfo.x,zd=vInfo.w,ty=vInfo.z,ao=vInfo.y,h=0.,ruw=.88,detail=clamp(1.3-px*160.,0.,1.);vec3 k=vK1;
 vec2 ar=vec2(abs(p.x)-.185,p.y-1.4);float al=ar.x*.76604-ar.y*.64279,dw=ar.x*.64279+ar.y*.76604;bool mouw=al>.05&&dw>-.085;
 if(m<.5||(m>4.5&&m<5.5)){// huid
  ruw=.52;float n1=mn(p*70.+zd);k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,.8);k*=.95+.1*n1;k=mix(k,k*vec3(1.08,.86,.82),.3*mn(p*22.+zd*3.));h=.0001*mn(p*700.)*clamp(1.4-px*700.,0.,1.);
  if(m<.5){float x=abs(p.x),oud=vWie.x,vr=vWie.y;vec3 rood=k*vec3(1.08,.74,.7),haar=vK2;
   if(p.z>.03){k=mix(k,rood,.55*smoothstep(.028,.006,length(vec2(x-.043,(p.y-1.625)*.9)))+.45*smoothstep(.02,.006,length(vec2(x*.8,p.y-1.622)))*step(.095,p.z));
    // wenkbrauw
    float wx=(x-.033)/.021,wy=p.y-1.6805-.0035*(1.-wx*wx)+.001*vr;k=mix(k,haar*.75,(1.-smoothstep(.0022,.0052-.0018*vr,abs(wy)))*(1.-smoothstep(.75,1.05,abs(wx)))*(.72+.28*mn(p*vec3(900.,300.,300.)))*(p.y>1.66?1.:0.));
    // oog
    vec2 e=vec2(x-.0325,p.y-1.6605);float bo=.0051*(1.-pow(abs(e.x)/.0142,2.2)),on=-.0046*(1.-pow(abs(e.x)/.0142,2.)),in_=smoothstep(-.0007,.0004,min(bo-e.y,e.y-on))*step(abs(e.x),.0142);
    k=mix(k,k*.62,.7*smoothstep(.012,.0,abs(e.y-.001))*smoothstep(.022,.012,abs(e.x))*(1.-in_));k*=1.-.25*oud*smoothstep(.006,.0,abs(e.y+.0125))*smoothstep(.018,.006,abs(e.x));
    float ir=length(vec2(p.x-sign(p.x)*.0325,e.y-.0006));vec3 iris=dot(vK1,vec3(.3,.6,.1))<.25?vec3(.045,.02,.01):fract(zd*3.7)<.45?vec3(.09,.17,.24):fract(zd*3.7)<.6?vec3(.1,.15,.07):vec3(.07,.032,.014);vec3 oog=mix(vec3(.62,.57,.53),iris*(.6+60.*ir),smoothstep(.0067,.006,ir));oog=mix(oog,vec3(.004),smoothstep(.0029,.0023,ir));oog*=.45+.55*smoothstep(.0,.004,bo-e.y);oog+=.5*smoothstep(.0013,.0006,length(vec2(p.x-sign(p.x)*.0325+.0018,e.y-.0026)));k=mix(k,oog,in_);
    k=mix(k,vec3(.02,.013,.01),.9*ml(e.y-bo-.0003,.0013+.0007*vr)*step(abs(e.x),.0148)*step(-.002,e.y));ruw=mix(ruw,.12,in_);
    // mond
    float mw=.0245-.001*vr,mx=x/mw,boog=1.-mx*mx,ym=p.y-1.5865-.0016*mx*mx+.003*vWie.w*mx*mx;if(mx<1.){float lip=smoothstep(.0085*boog+.0006,.0065*boog,abs(ym+.0008));k=mix(k,k*mix(vec3(.82,.5,.48),vec3(.85,.34,.34),vr),lip*.75);float op=vWie.w*.0062*sqrt(boog);k=mix(k,k*.22,ml(ym,.0014));if(op>.0006){float g=smoothstep(op,op*.8,abs(ym));k=mix(k,mix(vec3(.05,.008,.008),vec3(.6,.55,.46),smoothstep(.1,.3,ym/op)*step(mx,.78)),g);}}
    k*=1.-.75*smoothstep(.0045,.002,length(vec2(x-.0072,(p.y-1.6145)*1.1)))*step(.09,p.z);// neusgat
    // rimpels en neusplooi
    float rp=ml(x-.026-(1.622-p.y)*.35,.0022)*smoothstep(1.592,1.6,p.y)*smoothstep(1.63,1.615,p.y);k*=1.-rp*(.08+.25*oud);h+=oud*.0009*detail*(sin(p.y*620.+4.*mn(p*60.))*smoothstep(1.695,1.705,p.y)*smoothstep(.05,.03,x)+sin((p.y-1.66)*900.+x*240.)*smoothstep(.05,.056,x)*smoothstep(.02,.008,abs(p.y-1.66)));}
   // baard of stoppels
   float ba=vWie.z;if(ba>.02){float ge=smoothstep(1.618,1.603,p.y+.02*smoothstep(.03,.0,x)-.32*max(0.,.045-p.z)+.008*(mn(p*150.)-.5))*smoothstep(-.012,.004,p.z)*smoothstep(1.525,1.545,p.y);ge=max(ge,smoothstep(.0075,.005,abs(p.y-1.602))*smoothstep(.03,.022,x)*step(.06,p.z));ge*=1.-smoothstep(.0045,.003,abs(p.y-1.5835))*step(x,.021);float st=mn(vec3(p.x*700.,p.y*230.,p.z*500.));k=mix(k,haar*(.6+.7*st),ge*(ba>.5?.93:.38+.25*st));h+=ge*step(.5,ba)*.0016*st*detail;ruw=mix(ruw,.8,ge*ba);}
   // kort geschoren haar onder de haargrens
   float hoek=abs(atan(p.x,p.z)),gr=mix(1.728,1.708,smoothstep(.55,.95,hoek));gr=mix(gr,1.655,smoothstep(.95,1.12,hoek));gr=mix(gr,1.688,smoothstep(1.4,1.55,hoek));gr=mix(gr,1.585,smoothstep(1.95,2.5,hoek));float sc=smoothstep(-.004,.008,p.y-gr+.006*(mn(p*110.)-.5));if(vWie.x>.8&&vInfo.z<-.5)sc*=smoothstep(1.76,1.72,p.y);k=mix(k,haar*.8+k*.12,sc*(.62+.2*mn(p*600.)));k=mix(k,k*vec3(.9,.75,.7),step(.5,vInfo.y-9.));
  }else{float na=vPlek.y;k=mix(k,k*vec3(1.1,.78,.72),.35*mn(p*45.));}}
 else if(m<1.5||(m>7.5&&m<8.5)){// jas, trui, hemd
  float x=p.x,voor=smoothstep(.0,.03,p.z),el=mouw?exp(-pow((al-.29)/.085,2.)):0.;vec3 q=mouw?vec3(al*46.,dw*13.,p.z*13.):vec3(p.y*24.,p.x*7.+p.y*3.,p.z*8.+abs(p.x)*9.);
  float pl=mn(q+zd*9.)+.5*mn(q*2.1+zd*5.);h=pl*(mouw?.0035+.0065*el+.0045*smoothstep(.42,.53,al):.0045+.006*exp(-pow((p.y-1.04)/.1,2.))+.005*smoothstep(.09,.15,abs(p.x))*smoothstep(1.2,1.33,p.y));k*=.86+.2*pl;
  {float gr=dw>-.1&&al>.04?min(abs(al-.05),abs(dw+.085)):al>.04?abs(dw+.085):dw>-.1?abs(al-.05):1.;gf=smoothstep(.0,.025,gr);h*=gf;}
  float zoom=mouw?al-.515:.885-p.y,rand=smoothstep(-.002,.002,zoom);
  if(ty<.5){ruw=.62;float r=ml(x,.0045)*voor*(1.-float(mouw));k=mix(k,vec3(.03),r*step(p.y,1.52));h-=.002*ml(abs(x)-.012,.003)*voor;float zk=ml(abs(x)-.105-(p.y-.98)*.35,.0035)*step(abs(p.y-.985),.07)*voor;k*=1.-.75*zk;float jk=(mouw?0.:1.)*smoothstep(.15,.12,abs(p.x))*ml(p.y-1.335,.0035);k*=1.-.35*jk;h-=.002*jk;}
  else if(ty<1.5){ruw=.45;float b=fract((mouw?al:p.y)*(mouw?13.5:12.)),bb=sin(b*3.1416);h=h*.7+.02*sqrt(bb)+.004*mn(p*42.+zd)*bb;k*=.6+.4*smoothstep(0.,.3,bb);float r=ml(x,.005)*voor*(1.-float(mouw));k=mix(k,k*.25,r);}
  else if(ty<2.5){ruw=.96;float a=mouw?atan(dw,p.z)*9.:atan(p.x,p.z)*26.,rij=(mouw?al:p.y)*165.;vec2 c=vec2(a*2.4,rij);float st=abs(sin(c.x+(fract(rij*.5)>.5?.6:-.6)))*(.55+.45*abs(sin(rij*3.1416))),kf=clamp(1.3-px*560.,0.,1.);h+=mix(.5,st,kf)*.0028;k*=mix(.86,.62+.42*st,kf);float kb=mouw?0.:smoothstep(.25,.75,.5+.5*sin(p.x*92.))*voor*step(fract(zd*9.),.5);h+=kb*.004;
   if(fract(zd*9.)>.62){float b=mouw?smoothstep(.004,.0,abs(al-.13)-.03):smoothstep(.004,.0,abs(p.y-1.27)-.04);k=mix(k,vK2*(.62+.42*mix(.5,st,kf)),b);}if(rand>.5){float rb=.5+.5*sin(a*4.);h+=rb*.003*kf;k*=.8+.2*rb;}}
  else if(ty<3.5){ruw=.92;vec2 c=mouw?vec2(al,atan(dw,p.z)*.055):vec2(p.y,p.x+.3*p.z*sign(p.x));vec2 b=smoothstep(.42,.5,abs(fract(c*13.)-.5)*1.6);float kl=dot(b,vec2(.5));k=mix(k,vK2,kl*.85);k=mix(k,vec3(.5,.47,.4),.7*max(ml(fract(c.x*13.)-.5,.05),ml(fract(c.y*13.)-.5,.05)));k*=.9+.2*mix(.5,step(.5,fract((p.x+p.y)*420.)),detail);float r=ml(x-.012,.0015)*voor*(1.-float(mouw));k*=1.-.6*r;k=mix(k,vec3(.6,.57,.5),voor*(1.-float(mouw))*smoothstep(.0052,.004,length(vec2(x,(fract(p.y*11.)-.5)/11.))));}
  else if(ty<4.5){ruw=.95;k*=.8+.35*mn(p*420.)*detail+.1;float op=.018+.075*smoothstep(1.1,1.47,p.y)-abs(x);float o2=smoothstep(-.001,.001,op)*voor*(1.-float(mouw))*step(.86,p.y);vec3 on=vK2*(.8+.2*pl);on*=1.-.45*smoothstep(.03,.0,op);k=mix(k,on,o2);h-=o2*.007;float rv=ml(op+.045*smoothstep(1.12,1.3,p.y)*smoothstep(1.47,1.35,p.y),.003)*voor*step(1.12,p.y)*(1.-float(mouw));k*=1.-.55*rv;h-=.003*rv;k=mix(k,vec3(.02),voor*(1.-float(mouw))*smoothstep(.0095,.008,length(vec2(x+.05,(fract(p.y*7.5)-.5)/7.5)))*step(p.y,1.14));}
  else{ruw=.94;float fl=mix(.5,mn(p*260.),detail);h+=.0014*fl;k*=.88+.22*fl;if(!mouw&&p.y>1.29||mouw&&al<.13)k=mix(k,vK2,.9);float r=ml(x,.004)*voor*(1.-float(mouw))*step(1.22,p.y);k=mix(k,vec3(.05),r);float bz=voor*(1.-float(mouw))*ml(p.y-.93-.35*max(0.,abs(x)-.09),.003)*step(abs(x),.12)+0.;k*=1.-.4*bz;}
  if(rand>.5&&ty!=2.){k*=.86;}float nd=ml(zoom+.018,.0022);h-=.0012*nd;k*=1.-.2*nd;if(!mouw&&p.y<.862)k*=.35;if(mouw&&al>.538)k*=.25;}
 else if(m<2.5){// broek
  float s=sign(p.x),x=abs(p.x)-.095;vec3 q=vec3(p.y*21.+abs(x)*14.*sin(p.y*9.+zd),p.x*15.+p.y*5.,p.z*13.-p.y*6.);float kn=exp(-pow((p.y-.49)/.075,2.)),en=smoothstep(.24,.07,p.y),li=exp(-pow((p.y-.82)/.07,2.));float pl=mn(q+zd*7.+vec3(x*26.*li,0.,0.))+.45*mn(q*2.3+zd);h=pl*(.0035+.0065*kn*(p.z<0.?1.3:.5)+.0085*en+.0055*li);k*=.84+.2*pl;
  if(ty<.5){ruw=.9;float sl=smoothstep(.075,.02,abs(x))*smoothstep(.0,.05,p.z)*exp(-pow((p.y-.62)/.2,2.));k=mix(k,k*1.9+.02,.5*sl+.12*pl);float kp=sin((p.x+p.z)*2600.+p.y*2600.);k*=1.+.14*kp*clamp(1.-px*2400.,0.,1.);k*=.82+.3*mn(p*300.)*detail+.02;float nd=ml(p.z+.002,.0022)*step(.02,x);h-=.0025*nd;k*=1.-.3*nd;float zk=(ml(p.y-.9,.0016)*step(abs(x+.005),.05)+ml(abs(x+.005)-.05,.0016)*step(abs(p.y-.845),.055))*step(p.z,-.04);k=mix(k,vec3(.3,.17,.06),.7*zk*detail);}
  else{ruw=.86;k*=.94+.1*mn(p*200.);float vo=ml(x,.004)*smoothstep(.0,.04,p.z);h+=.0025*vo;float cz=(ml(abs(x-.03)-.0,.0025)+0.)*step(.02,x)*0.;k*=1.-cz;}
  if(p.y>.99)k*=.6;if(vWie.w>.5&&vWie.w<1.5&&p.y<.36){k=vK2*(.9+.2*mn(p*40.));ruw=.28;h=.003*mn(vec3(p.y*40.,p.x*9.,p.z*9.))*exp(-pow((p.y-.13)/.05,2.));k*=1.-.4*ml(p.y-.35,.004);}
  float vuil=smoothstep(.22,.04,p.y)*smoothstep(.35,.75,mn(p*26.+zd));k=mix(k,vec3(.12,.085,.05),.5*vuil);}
 else if(m<3.5){ruw=.55;float zo=step(p.y,.021);k*=.85+.25*mn(p*60.+zd);if(vWie.w<.5){float vt=ml(fract(p.z*62.)-.5,.24)*step(.0,p.z)*step(p.z,.085)*smoothstep(.022,.018,abs(abs(p.x)-.111))*step(.06,p.y);k=mix(k,vec3(.5),vt*detail);h+=.0015*vt;k=mix(k,k*.6,ml(p.z-.105+.4*abs(abs(p.x)-.116),.002));}else ruw=vWie.w>1.5?.45:.28;k=mix(k,vWie.w<.5&&fract(zd*13.)>.5?vec3(.42,.4,.36):vec3(.018),zo);k=mix(k,vec3(.13,.09,.05),.5*smoothstep(.05,.01,p.y)*smoothstep(.3,.7,mn(p*50.+zd)));}
 else if(m<4.5){ruw=.5;float hk=atan(p.x,p.z+.03);float st=mn(vec3(hk*46.+3.*mn(p*16.),p.y*14.,zd*9.)),s2=mn(vec3(hk*130.,p.y*22.,p.z*22.));st=mix(.5,st*.6+s2*.4,clamp(1.4-px*330.,0.,1.));k*=.55+.9*st;h=.0022*st;}
 else if(m<6.5){if(vWie.w>9.5){ruw=.96;float a=atan(p.x,p.z),kf=clamp(1.3-px*260.,0.,1.),st=.5+.5*sin(a*62.);float o=smoothstep(1.742,1.738,p.y-.012*cos(a));h=mix(.5,st,kf)*(.0025+.002*o)-.004*ml(p.y-1.74-.012*cos(a),.004);k*=.72+.36*mix(.5,st,kf);k=mix(k,k*.72,o);}else{ruw=.85;float a=atan(p.x,p.z),nd=ml(sin(a*3.),.05)*step(1.72,p.y);h=-.0015*nd;k*=.88+.2*mn(p*240.)*detail;k*=1.-.3*nd;if(p.z>.105)k*=.8;}}
 else if(m<7.5){k=vec3(.02,.017,.015);ruw=.25;}
 else{ruw=.96;float st=.5+.5*sin(vInfo.z*6.2832*7.),st2=mn(p*180.);h=.003*st+.002*st2+.004*mn(p*38.);k=mix(vK2,vK1,step(.6,fract((atan(p.x,p.z)+3.14)*2.2))*.6);k*=.66+.3*st+.2*st2;}
 mHoogte=h;mRuw=ruw;diffuseColor.rgb=k*mix(1.,ao,.6);mGlans=ao;`;
// het materiaal staat los, zodat de (zware) shader al tijdens het laden gemaakt kan worden
let MAT=null;export function mensMat(T){if(MAT)return MAT;
  const V=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VERT)};
  const mat=new T.MeshStandardMaterial({roughness:.88,envMapIntensity:.9,side:T.DoubleSide});mat.onBeforeCompile=s=>{V(s);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vPlek,vK1,vK2;varying vec4 vInfo,vWie;vec3 mkl(float c){vec3 v=vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.;return pow(v,vec3(2.2));}`).replace('#include <beginnormal_vertex>',`vec3 mp=position,objectNormal=normal;mens(mp,objectNormal);
 vPlek=position;float mm=mMat.x,mz=iU.x;vec3 jas=mkl(iK.x),huid=mkl(iK.y),haar=mkl(iK.z),bro=mkl(iK.w);
 vec3 twee=fract(mz*23.)<.3?vec3(.45,.42,.36):fract(mz*23.)<.55?vec3(.02,.03,.06):fract(mz*23.)<.8?vec3(.25,.05,.03):vec3(.06,.1,.05),leer=fract(mz*31.)<.4?vec3(.03,.025,.022):fract(mz*31.)<.7?vec3(.13,.065,.03):vec3(.32,.31,.29),laars=fract(mz*41.)<.7?vec3(.025,.045,.022):vec3(.02,.025,.04);
 vK1=mm<.5?huid:mm<1.5?jas:mm<2.5?bro:mm<3.5?(iL.w>.5&&iL.w<1.5?laars:leer):mm<4.5?haar:mm<5.5?huid:mm<6.5?mix(twee,jas,step(.5,fract(mz*53.))*.7):mm<8.5?jas:twee;vK2=mm<.5?haar:mm<1.5?twee:mm<2.5?laars:jas;
 vInfo=vec4(mm,mMat.z,mm<.5?(mbit(1.)||mbit(2.)?0.:-1.):mm<1.5?iU.y:mm<2.5?step(.68,fract(mz*19.)):mm>7.5&&mm<8.5?(iU.y>2.5&&iU.y<4.5?5.:iU.y):mMat.w,mz);vWie=vec4(iL.z,iL.y,fract(iL.w)*1.02,mm<.5?iD.w:mm>5.5&&mm<6.5?(mMat.y>4.5?10.:0.):floor(iL.w));`).replace('#include <begin_vertex>','vec3 transformed=mp;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FRAG).replace('#include <map_fragment>','{'+VERF+'}').replace('#include <roughnessmap_fragment>','float roughnessFactor=mRuw;')
     .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(mHoogte),hy=dFdy(mHoogte);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);float gl=length(gr),mx=abs(dt)*1.1;if(gl>mx)gr*=mx/gl;normal=normalize(abs(dt)*normal-gr);}`)
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mGlans;reflectedLight.indirectSpecular*=mGlans*.6;')};mat.customProgramCacheKey=()=>'mens';
  const diepte=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});diepte.onBeforeCompile=s=>{V(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 mp=position,mq=vec3(0.,1.,0.);mens(mp,mq);vec3 transformed=mp;')};diepte.customProgramCacheKey=()=>'mensdiepte';return MAT={mat,diepte}}
// In de schaduw volstaat het grove model zonder haar, das en pet: dat staat achteraan in dezelfde vorm en wordt alleen voor de schaduwkaarten gekozen.
function metSchaduw(T,g,S){const n=g.index.count,A=g.index.array,pn=g.attributes.position.count,K=[],kern=[];for(let i=0;i<S.index.count;i+=3){const c=Math.floor(Math.abs(S.attributes.aBot.array[S.index.array[i]*4])/10+.01)%10;if(c<=3||c===5)for(let k=0;k<3;k++)kern.push(S.index.array[i+k])}
  if(S!==g){for(const k of['position','normal','aBot']){const a=g.attributes[k],b=S.attributes[k],o=new Float32Array(a.array.length+b.array.length);o.set(a.array);o.set(b.array,a.array.length);g.setAttribute(k,new T.BufferAttribute(o,a.itemSize))}for(const i of kern)K.push(i+pn)}else K.push(...kern);
  g.setIndex([...A,...K]);g.setDrawRange(0,n);return[n,K.length]}
export function maakMensen(T,max=[24,90,600]){const{mat,diepte}=mensMat(T),G=[0,1,2].map(i=>bouw(T,i)),grof=G[2].clone();
  return[0,1,2].map(i=>{const g=G[i],[vol,sch]=metSchaduw(T,g,i<2?grof:g),b=new T.InstancedInterleavedBuffer(new Float32Array(max[i]*STAP),STAP,1);b.setUsage(T.DynamicDrawUsage);NAMEN.forEach((k,j)=>g.setAttribute(k,new T.InterleavedBufferAttribute(b,4,j*4)));const m=new T.InstancedMesh(g,mat,max[i]);m.customDepthMaterial=diepte;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;m.name='mensen'+i;m.onBeforeShadow=(r,o,c,sc)=>{const w=sc.right-sc.left;i===0&&w>120||i===2&&w<30?g.setDrawRange(vol,0):g.setDrawRange(vol,sch)};m.onAfterShadow=()=>g.setDrawRange(0,vol);
    m.userData.zet=(k,M,hou,uit)=>{m.setMatrixAt(k,M);b.array.set(hou,k*STAP);b.array.set(uit,k*STAP+HOU)};
    m.userData.klaar=n=>{m.count=n;m.visible=n>0;m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true;b.clearUpdateRanges();b.addUpdateRange(0,n*STAP);b.needsUpdate=true};return m})}
// uiterlijk uit de vaste kenmerken van een toeschouwer; trekt geen nieuwe toevalsgetallen
const HAAR=[0x2a1d14,0x5b3c22,0x8c6a3c,0x15130f,0x9a9488,0x3a2616,0xa9844e,0x74401f],SPIJKER=[0x2f4263,0x3a5273,0x1d2536,0x4a453b,0x22262b,0x6b604c];
export function uiterlijk(o){const g=i=>{const s=Math.sin(o.ph*127.1+o.lui*311.7+i*74.7)*43758.5453;return s-Math.floor(s)},vr=o.toon>.5?1:0,oud=g(1)**1.5,kaal=!vr&&g(2)<.1+.25*oud;
  const pet=g(3)<(vr?.06:.2),muts=!pet&&g(3)>.84,bril=g(4)<.14+.3*oud,type=[0,0,1,2,2,3,4,4,5,5][g(5)*10|0],lang=vr&&g(6)<.7,knot=vr&&!lang&&g(6)<.88&&!muts&&!pet;let b=0;
  if(pet){b|=1<<4;if(!kaal)b|=lang?4:2}else if(muts){b|=1<<5;if(lang)b|=4}else if(lang)b|=4;else if(!kaal)b|=2;if(knot)b|=1<<3;if(pet&&lang)b=b;if(bril)b|=1<<6;const sj=type!==2&&g(7)<.2;if(sj)b|=1<<7;if(!sj&&(type===5||type===0&&g(8)<.55))b|=1<<8;else if(!sj&&type!==4)b|=1<<9;
  const haar=oud>.62&&g(9)<.8?[0x9a9488,0xb9b4aa,0x6f6a62][g(10)*3|0]:HAAR.includes(o.haar)&&g(10)<.5?o.haar:HAAR[[0,1,2,3,5,6,7][g(11)*7|0]],donker=o.huid===0x7c4c32;
  const baard=vr?0:g(12)<.3?.9:g(12)<.72?.3:0,schoen=g(13)<.24?1:0,hem=type===4?.12+.3*g(14):type===0&&g(14)<.3?.12:0,buik=Math.min(1,(vr?.05:.12)+g(15)**2*(vr?.6:1.05));
  return new Float32Array([o.jas,o.huid,donker&&oud<.62?0x15110e:haar,g(16)<.6?SPIJKER[g(17)*6|0]:o.broek,g(18),type,b,hem,buik,vr,oud,schoen+baard])}
// houding: [armL voor,op,elleboog,draai, armR ..., beenL zwaai,knie, beenR ..., spreiding, buiging, opzij, draai, hoofd draai, knik, vingers, mond]. Kant -1 staat eerst.
export function houding(o,tt,s,W){const g=i=>{const q=Math.sin(o.ph*91.7+o.toon*57.3+i*33.1)*24634.6345;return q-Math.floor(q)},{run,flap,juich:j,boos,kijk}=s,adem=Math.sin(tt*1.5+o.ph*3),stand=g(1)*5|0,wieg=Math.sin(tt*.45+o.ph),vr=o.toon>.5?1:0;
  const zet=(k,...v)=>{for(let i=0;i<v.length;i++)W[k+i]=v[i]};
  // rustig staan: los, handen in de zakken, armen over elkaar, een hand in de zij, handen voor het lijf
  const los=[.05+.05*wieg,.17,.28,.15],zak=[-.1,.3,.8,-1.0],A=[[los,los],[zak,zak],[[.66,.2,1.62,-1.22],[.5,.14,1.5,-1.25]],[los,[-.28,.78,1.5,-.95]],[[.32,.2,.95,-.75],[.36,.18,.98,-.72]]][stand];zet(0,...A[g(2)<.5?0:1],...A[g(2)<.5?1:0]);
  const been=g(3)<.5?0:1;W[8+been*2]=.1;W[9+been*2]=.16;W[10-been*2]=0;W[11-been*2]=.03;zet(12,.015+.045*g(4),.015*adem,.03*wieg*(been?1:-1),.06*wieg,kijk*.8,-.03+.05*Math.sin(tt*.7+o.ph*2),stand===1?.9:.4,0);
  if(j>.01){const klap=o.lui<.42,z=Math.sin(tt*(klap?15:8)+o.ph),hoog=o.lui>.72||g(5)<.35,m=(i,v)=>W[i]+=(v-W[i])*j;for(const k of[0,1]){const q=k*4,zz=Math.sin(tt*8+o.ph+k*2);if(klap){m(q,.95);m(q+1,.16);m(q+2,1.15+.1*z);m(q+3,-.5-.2*z)}else if(hoog||k===been){m(q,.25+.18*zz);m(q+1,2.45+.25*zz);m(q+2,.55+.4*zz);m(q+3,1.1)}else{m(q,.5+.3*zz);m(q+1,.45);m(q+2,1.7+.25*zz);m(q+3,-.1)}}
    m(18,klap?.12:g(6)<.6?2.6:.25);m(19,.45+.35*Math.sin(tt*3.1+o.ph));m(13,-.05+.03*z);m(15,.12*Math.sin(tt*4+o.ph));m(17,-.1);const v=o.lui>.5?(1-Math.abs(Math.sin(tt*6.5+o.ph)))*.55:.12+.08*z;for(const k of[8,10]){m(k,v*.5);m(k+1,v)}}
  if(boos){const f=tt*11+o.ph;ren(1);zet(4,.3+.35*Math.sin(tt*17+o.ph),2.35+.25*Math.sin(tt*21+o.ph),.75+.45*Math.sin(tt*17+o.ph),.9);W[18]=2.7;W[19]=.55+.4*Math.sin(tt*9+o.ph);W[17]=-.12}
  else if(s.mee){// gehurkt meerijden: een hand houdt vast, de andere vuist slaat
    const f=Math.sin(tt*9+o.ph),sl=Math.max(0,f);zet(0,.75,.35+.05*f,.35,.2);zet(4,.5+1.1*sl,1.9-1.5*sl,1.1-.5*sl,.6);W[8]=1.25;W[9]=1.75;W[10]=.75;W[11]=1.5;zet(12,.24,.3+.12*sl,.05*Math.sin(tt*2.3+o.ph),.1*f,kijk*.8,-.2,2.2,.5+.4*Math.sin(tt*8+o.ph))}
  else if(flap){// schrik, zweven, over de auto rollen: armen en benen maaien los door elkaar
    const w=(i,f)=>Math.sin(tt*f+o.ph+i*2.1)*flap;for(const k of[0,1]){const q=k*4;zet(q,.35+.8*w(k,13),1.5+.85*w(k+2,15),.6+.45*w(k+4,17),.7*w(k+1,7));W[8+k*2]=.3+.75*w(k*1.5,12);W[9+k*2]=.75+.6*w(k+3,11)}zet(12,.1+.16*Math.abs(w(1,8)),.1+.22*w(2,9),.16*w(5,8),.25*w(4,7),.3*w(1,6),-.15+.25*w(3,9),.1,.95)}
  else if(s.dief&&s.dief!==.5){// aan de deur rukken, in de auto grijpen, wegrennen met de fles omhoog, opdrinken
    if(s.dief===1){const k=s.ruk||0;for(const q of[0,4])zet(q,1.32-.1*k,.12,.25+.75*k,.1);W[8]=.55;W[9]=.5;W[10]=-.25;W[11]=.25;zet(12,.12,-.05-.28*k,0,0,0,.1,2.4,.5)}
    else if(s.dief===2){const k=s.grijp||0;zet(0,.9,.5,.4,0);zet(4,1.0+.45*k,.1,.35-.25*k,0);W[8]=.5*k;W[9]=.4*k;W[10]=-.2*k;W[11]=.1;zet(12,.1,.62*k,0,0,0,-.3*k,k>.8?2.4:.4,.1)}
    else if(s.dief===3){ren(1.1);if(s.fles){zet(4,.25,2.5,.15,0);W[18]=2.4}W[19]=.6}
    else if(s.fles){const dr=Math.sin(o.t*1.7)>.1;if(dr){zet(4,.95,.35,1.95,-.5);W[17]=-.4}else zet(4,.25,2.5+.15*Math.sin(tt*9),.15,0);W[18]=2.4;W[19]=dr?.1:.6}}
  else if(run)ren(run);
  function ren(r){const f=tt*(boos?13:9)+o.ph;for(const k of[0,1]){const q=f+k*Math.PI,sw=Math.sin(q),op=Math.max(0,Math.cos(q));W[8+k*2]=(.16+.72*sw)*r;W[9+k*2]=(.22+1.35*op*op)*r;zet(k*4,-.75*sw*r+.1,.2,1.0+.5*r-.2*sw,-.25)}zet(12,.02,.1+.13*r,.03*Math.sin(f),.2*Math.sin(f)*r,0,-.08,1.4,.2)}
  if(s.lig){const k=s.lig;for(let i=0;i<20;i++)W[i]*=.6;for(const a of[0,1]){W[a*4]=.05;W[a*4+1]=.8+.7*g(7+a);W[a*4+2]=.45+.8*g(9+a);W[a*4+3]=.8;W[8+a*2]=.1+.4*g(11+a)*(o.rx<0?1:0);W[9+a*2]=.15+.8*g(13+a)}W[12]=.2;W[18]=.6;W[19]=.6}
  if(s.op){const b=Math.sin(s.op*Math.PI);for(const a of[0,1]){W[8+a*2]=(a===been?1.5:.7)*b;W[9+a*2]=(a===been?1.7:1.2)*b;zet(a*4,-.2*b,.5,.4,.2)}W[13]=.6*b;W[17]=-.2*b}
  return W}
// hoeveel het bekken zakt door gebogen benen, zodat de laagste voet op de grond blijft
export const zak=W=>{let m=0;for(const k of[8,10])m=Math.max(m,.41*Math.cos(W[k])+.41*Math.cos(W[k]-W[k+1]));return .82-m};
