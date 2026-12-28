// Veerboot De Slikhapper: eigen ontwerp. Drooggevallen in de geul; de baan loopt via de klep over het autodek en er aan de andere kant weer af.
import{SCHIP,KLEP}from'./wad-baan.js';import{naambord}from'./steenoven-mat.js';
const CR=[.8,.77,.67],GR=[.035,.17,.17],RO=[.33,.075,.045],OR=[.9,.24,.03],DK=[.05,.055,.06],DEK=[.075,.12,.105],WIT=[.85,.84,.8],GL=[.05,.085,.1],ST=[.42,.44,.44],PI=Math.PI;
export function bouwSchip({T,U,track,mesh,F,B,recht,cirkel,ML}){
  const{P,kruin}=track,mid=(SCHIP[0]+SCHIP[1])/2,p0=P[mid/2],L=(SCHIP[1]-SCHIP[0])/2,D=2.4,f=F(p0.x,p0.z,p0.h,0),b=new B,licht=new B,bb=12.2;// a vooruit, b links, u omhoog
  const doos=(a,z,u,la,lz,lu,c)=>b.box(f.p(a,z,u+lu/2),f.r(la/2,0,0),[0,lu/2,0],f.r(0,lz/2,0),c),vl=(V,c)=>b.poly(V.map(q=>f.p(...q)),V.map((_,i)=>[i&1,i>>1]),c),st=(A,Z,r,c,n=6,r1=r)=>b.cyl(f.p(...A),f.p(...Z),r,r1,n,c);
  // romp en zijwanden, met open ramen langs het autodek
  for(const m of[-1,1]){const z=m*(bb-.4);doos(0,z,-1.4,2*L,.8,1.9,RO);doos(0,z,.5,2*L,.82,.16,WIT);doos(0,z,.66,2*L,.8,3.64,GR);doos(0,z,7.4,2*L,.8,1.6,CR);doos(0,m*(bb+.06),4.12,2*L,.12,.22,OR);
    for(let k=0;k<=10;k++)doos(-L+.7+k*(2*L-1.4)/10,z,4.3,1.4,.78,3.1,CR);
    for(let k=0;k<14;k++)doos(-L+4+k*5.55,m*(bb+.12),1.1,.9,.3,.5,DK);// stootblokken
    const w=f.p(0,z,0),o=recht(w[0],w[2],p0.h,L,.42,11.5);o.y=-2;
    // naam op de zijkant
    const g=new B,q=[[-9,2],[9,2],[9,3.6],[-9,3.6]].map(([a,u])=>f.p(m>0?-a:a,m*(bb+.09),u));g.poly(q,[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);mesh(g.geo(T),naambord('DE SLIKHAPPER','#123f40','#efe6cf',2048,190),{cast:false,naam:'scheepsnaam'})}
  // autodek: volgt precies de rijhoogte
  const i0=SCHIP[0]/2-1,i1=SCHIP[1]/2+1,at=(i,l,h=0)=>{const p=P[i];return[p.x-Math.cos(p.h)*l,kruin(p,Math.sign(l)*Math.min(Math.abs(l),p.W),p.y)+h,p.z+Math.sin(p.h)*l]};
  for(let i=i0;i<i1;i++){const r=[-11.8,-7.95,-7.75,-.08,.08,7.75,7.95,11.8];for(let k=0;k<7;k++){const lijn=k===1||k===5||k===3&&i%4<2,v=.9+.2*((i*7+k*3)%5)/5;b.poly([at(i,r[k]),at(i+1,r[k]),at(i+1,r[k+1]),at(i,r[k+1])].reverse(),[[0,0],[1,0],[1,1],[0,1]],lijn?[.72,.66,.4]:DEK.map(q=>q*v))}}
  for(const[a,i]of[[-L,i0+1],[L,i1-1]])vl([[a,-bb+.4,-1.4],[a,bb-.4,-1.4],[a,bb-.4,D-.05],[a,-bb+.4,D-.05]],GR);
  // zijkanten van de uitrijklep
  for(const m of[-1,1])for(let i=SCHIP[1]/2;i<KLEP/2;i++){const A=at(i,m*8.6),Z=at(i+1,m*8.6);b.poly([A,Z,[Z[0],Z[1]-.5,Z[2]],[A[0],A[1]-.5,A[2]]],[[0,0],[1,0],[1,1],[0,1]],OR)}
  // dak boven het autodek, dwarsbalken en lampen
  const R=9;doos(0,0,R,64,2*bb,.22,DEK);for(let a=-32;a<=32;a+=6.4){doos(a,0,R-.55,.35,2*bb-1.6,.55,ST);if(a<32)for(const z of[-5,5]){const c=f.p(a+3.2,z,R-.1);licht.box(c,f.r(1.1,0,0),[0,.05,0],f.r(0,.14,0),[3,2.7,2])}}
  // omhoog geklapte boegdeuren met strepen
  for(const e of[-1,1]){doos(e*(L-.2),0,R-1,.7,2*bb,1.2,CR);for(let k=0;k<12;k++){const z0=-10+k*20/12,z1=z0+20/12,A=[[e*(L+.1),z0,R+.2],[e*(L+.1),z1,R+.2],[e*(L+3.6),z1,R+4.6],[e*(L+3.6),z0,R+4.6]];vl(A,k&1?OR:WIT)}for(const z of[-9.4,9.4])st([e*(L-5),z,R],[e*(L+2.4),z,R+3.1],.14,ST)}
  // opbouw
  const ramen=(a0,a1,z,u,h,n)=>{for(let k=0;k<n;k++){const a=a0+(k+.5)*(a1-a0)/n,w=(a1-a0)/n*.66;for(const m of[-1,1])doos(a,m*z,u,w,.08,h,GL)}},kops=(a,z,u,h,n)=>{for(let k=0;k<n;k++)doos(a,-z+(k+.5)*2*z/n,u,.08,2*z/n*.66,h,GL)};
  doos(-1,0,R+.2,34,16.4,2.9,CR);doos(-1,0,R+3.1,36,18,.18,GR);ramen(-17,15,8.22,R+1.1,1.1,13);kops(-18.03,8,R+1.1,1.1,6);kops(16.03,8,R+1.1,1.1,6);
  doos(-2,0,R+3.28,24,13,2.7,CR);doos(-2,0,R+5.98,26,14.4,.18,GR);ramen(-13,9,6.52,R+4.2,1,9);
  doos(6,0,R+6.16,7,22.6,2.6,CR);doos(6,0,R+8.76,8,23.8,.2,GR);ramen(2.9,9.1,11.32,R+7.2,1.1,3);kops(9.53,11.2,R+7.2,1.1,13);kops(2.47,11.2,R+7.2,1.1,13);
  // schoorsteen met zeemuis, mast en radar
  {const u=R+6.16,a=-8;for(const[u0,u1,c]of[[0,2.6,GR],[2.6,3.6,CR],[3.6,4.4,OR],[4.4,5.6,DK]])b.cyl(f.p(a-u0*.12,0,u+u0),f.p(a-u1*.12,0,u+u1),2.1-u0*.05,2.1-u1*.05,20,c);for(const m of[-1,1])b.ball(f.p(a-.35,m*2.02,u+2.95),.62,.3,.62,[.75,.55,.1],8);
    st([4,0,R+8.9],[3.2,0,R+15],.16,WIT,8,.08);st([3.5,-2,R+12.6],[3.5,2,R+12.6],.06,WIT);doos(4.6,0,R+10.4,.3,3,.35,WIT);doos(3.3,0,R+15,.5,.5,.4,OR)}
  // reddingsboten in hun davits
  for(const m of[-1,1])for(const a of[-24,22]){const z=m*10.2;b.ball(f.p(a,z,R+2.2),1.1,1,1.1,OR,10);for(const e of[-1.5,1.5])b.ball(f.p(a+e,z,R+2.15),1.35,.95,1.05,OR,10);doos(a,z,R+2.7,2.4,1,.5,WIT);for(const e of[-2.1,2.1]){st([a+e,m*8.6,R+.2],[a+e,m*8.9,R+3.7],.12,WIT);st([a+e,m*8.9,R+3.7],[a+e,m*10.4,R+3.9],.1,WIT);st([a+e,m*10.3,R+3.9],[a+e,m*10.3,R+2.8],.03,DK,4)}}
  // relingen op het bovendek en reddingsboeien
  for(const m of[-1,1]){for(let a=-32;a<=32;a+=2)st([a,m*12,R+.2],[a,m*12,R+1.4],.035,WIT,4);for(const u of[.6,1,1.4])st([-32,m*12,R+u],[32,m*12,R+u],.03,WIT,4);for(const a of[-30,-9,10,30])for(let k=0;k<10;k++){const q=k/10*2*PI,w=(k+1)/10*2*PI;b.cyl(f.p(a+Math.cos(q)*.36,m*12.08,R+.9+Math.sin(q)*.36),f.p(a+Math.cos(w)*.36,m*12.08,R+.9+Math.sin(w)*.36),.08,.08,5,k%5<2?WIT:OR)}}
  for(const e of[-1,1]){for(let z=-12;z<=12;z+=2)st([e*32,z,R+.2],[e*32,z,R+1.4],.035,WIT,4);for(const u of[.6,1,1.4])st([e*32,-12,R+u],[e*32,12,R+u],.03,WIT,4)}
  // deinen: alleen wat boven het autodek uitsteekt beweegt, het rijdek en de romp blijven precies staan
  const dein=m=>{m.customProgramCacheKey=()=>'wadschip'+m.type;m.onBeforeCompile=s=>{s.uniforms.uTijd=U.uTijd;s.uniforms.uPeil=U.uPeil;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTijd,uPeil;').replace('#include <begin_vertex>',`#include <begin_vertex>\n{float k=smoothstep(3.4,7.5,transformed.y)*smoothstep(-.15,.2,uPeil),a=k*(.014+.012*max(0.,uPeil))*sin(uTijd*.75),h=transformed.y-2.4;vec2 z=vec2(${Math.cos(p0.h).toFixed(5)},${(-Math.sin(p0.h)).toFixed(5)});float d=dot(transformed.xz-vec2(${p0.x.toFixed(2)},${p0.z.toFixed(2)}),z);transformed.xz+=z*a*h;transformed.y+=-a*d+k*(.11+.1*max(0.,uPeil))*sin(uTijd*.95+1.);}`)};return m};
  mesh(b.geo(T),dein(ML.clone()),{naam:'veerboot'});mesh(licht.geo(T),dein(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),{cast:false,recv:false,naam:'deklampen'});
  // geparkeerde auto's langs de wanden
  const autos=[];for(const[a,m,s]of[[-31,1,0],[-25,1,2],[-19.5,1,1],[-6,1,3],[6,1,0],[12,1,1],[-28,-1,1],[-15,-1,3],[-9.5,-1,0],[9,-1,2],[20,-1,1]]){const q=f.p(a,m*10.2,D-.26);autos.push({x:q[0],y:q[1],z:q[2],h:p0.h+(m>0?0:PI),soort:s});for(const e of[-1.35,0,1.35]){const w=f.p(a+e,m*10.2,0);cirkel(w[0],w[2],.93,1.4)}}
  return{autos,bezet:[-34,-17,0,17,34].map(a=>{const q=f.p(a,0,0);return[q[0],q[2],17]})}}
