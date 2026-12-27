// De zeemuis (Aphrodita aculeata): een brede stekelige worm met een vilten rug en borstels die groen, goud en blauw glanzen. Eigen model, alles berekend.
// Assen: kop +z, omhoog +y, lengte 2, onderkant op y = 0.
import*as T from'three';
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),toeval=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const breed=t=>.5*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.5)),.5)*(1-.1*t),hoog=t=>.44*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.8)),.55);
// goud, groen, blauw en terug
const KL=[[1,.6,.07],[.25,.8,.1],[.03,.62,.5],[.06,.25,.95]],glans=f=>{f=((f%1)+1)%1*4;const a=KL[f|0],b=KL[((f|0)+1)%4],q=f%1;return a.map((v,i)=>v+(b[i]-v)*q)};
export function zeemuisVorm({ringen=26,rond=20,rijen=6,stappen=52,vilt=420}={}){
  const r=toeval(4711),p=[],n=[],c=[],g=[],ix=[],pt=(P,N,K,G)=>{p.push(...P);n.push(...N);c.push(...K);g.push(...G);return p.length/3-1};
  // lijf: bol van boven, plat van onder, met ringen
  const huid=(t,a)=>{const w=breed(t),h=hoog(t),s=Math.sin(a);return[Math.cos(a)*w,s>0?.1+s*h:.1+s*.1*(h/.44),t]};
  for(let i=0;i<=ringen;i++)for(let j=0;j<=rond;j++){const t=-1+2*i/ringen,a=j/rond*2*PI,q=huid(t,a),e=.01,u=huid(cl(t+e,-1,1),a),v=huid(cl(t-e,-1,1),a),N=[Math.cos(a),Math.sin(a)*1.1,-((u[0]-v[0])*Math.cos(a)+(u[1]-v[1])*Math.sin(a))/(2*e)*.5],l=Math.hypot(...N)||1,k=(.75+.3*r())*(i&1?1:.72)*(Math.sin(a)<0?.6:1);
    pt(q,N.map(v=>v/l),[.3*k,.225*k,.145*k],[0,0])}
  for(let i=0;i<ringen;i++)for(let j=0;j<rond;j++){const a=i*(rond+1)+j,b=a+rond+1;ix.push(a,a+1,b,a+1,b+1,b)}
  // een borstel: smal blad van voet via knie naar punt; glans loopt op naar de punt
  const haar=(A,B,C,w,k,f,gl)=>{const d=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],s=[-d[2],0,d[0]],l=Math.hypot(...s)||1,u=s.map(v=>v/l*w),N=[A[0]*.9,.8,A[2]*.15],m=Math.hypot(...N),M=N.map(v=>v/m),K=(q,o)=>glans(f+q).map((v,i)=>v*k*o);
    const a=pt([A[0]-u[0],A[1],A[2]-u[2]],M,K(0,.35),[gl*.4,0]),b=pt([A[0]+u[0],A[1],A[2]+u[2]],M,K(0,.35),[gl*.4,0]),e=pt([B[0]-u[0]*.8,B[1],B[2]-u[2]*.8],M,K(.12,.85),[gl,.35]),h=pt([B[0]+u[0]*.8,B[1],B[2]+u[2]*.8],M,K(.12,.85),[gl,.35]),z=pt(C,M,K(.25,1.15),[gl,1]);ix.push(a,b,e,b,h,e,e,h,z)};
  for(const m of[-1,1])for(let i=0;i<stappen;i++)for(let j=0;j<rijen;j++){const t=-.93+1.86*(i+r()*.9)/stappen,a=(.02+.62*j/Math.max(1,rijen-1)+r()*.1),q=huid(t,a);q[0]*=m;const L=(.5-.05*j+r()*.24)*(.55+.45*Math.sqrt(1-t*t)),ui=[m*Math.cos(a*1.1),.42*Math.sin(a)+.32,-.55-.3*r()-.35*Math.max(0,-t)+.5*Math.max(0,t-.5)],l=Math.hypot(...ui),D=ui.map(v=>v/l*L);
    haar(q,[q[0]+D[0]*.55,q[1]+D[1]*.62,q[2]+D[2]*.45],[q[0]+D[0],Math.max(.02,q[1]+D[1]*(.25-.1*j/rijen)),q[2]+D[2]],.0075+r()*.0065,.8+r()*.4,.62*(t*.5+.5)+j*.085+r()*.16,1)}
  // vilt op de rug: korte grijsbruine haren
  for(let i=0;i<vilt;i++){const t=-.95+1.9*r(),a=.75+r()*(PI-1.5),q=huid(t,a),L=.09+r()*.1,k=.7+r()*.6,s=.014;const A=[q[0],q[1]-.01,q[2]],N=[Math.cos(a)*.5,.9,-.2],K=[.4*k,.31*k,.2*k];const x=pt([A[0]-s,A[1],A[2]],N,K,[0,0]),y=pt([A[0]+s,A[1],A[2]],N,K,[0,0]),z=pt([q[0]+Math.cos(a)*L*.5,q[1]+L*.55,q[2]-L],N,K.map(v=>v*1.3),[.12,.6]);ix.push(x,y,z)}
  // kop: twee tasters en oogjes op steeltjes
  for(const m of[-1,1]){const A=[m*.07,.13,.96],B=[m*.15,.2,1.12],C=[m*.2,.1,1.3];for(const s of[.016,-.016]){const a=pt([A[0],A[1]+s,A[2]],[m,.4,0],[.45,.3,.2],[0,0]),b=pt([B[0],B[1]+s,B[2]],[m,.4,0],[.45,.3,.2],[0,.2]),d=pt([A[0]+s,A[1],A[2]],[0,1,0],[.45,.3,.2],[0,0]),e=pt([B[0]+s,B[1],B[2]],[0,1,0],[.45,.3,.2],[0,.2]),z=pt(C,[0,1,0],[.6,.42,.28],[0,.5]);ix.push(a,b,d,b,e,d,b,z,e)}
    const o=[m*.085,.27,.93],R=.042,s0=p.length/3;for(let j=0;j<=5;j++)for(let k=0;k<=8;k++){const b=j/5*PI,a=k/8*2*PI,N=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],wit=N[1]>.45&&N[2]>.2;pt([o[0]+N[0]*R,o[1]+N[1]*R,o[2]+N[2]*R],N,wit?[.9,.9,.85]:[.015,.012,.01],[0,0])}for(let j=0;j<5;j++)for(let k=0;k<8;k++){const a=s0+j*9+k;ix.push(a,a+1,a+9,a+1,a+10,a+9)}}
  const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setAttribute('aGlans',new T.Float32BufferAttribute(g,2));G.setIndex(ix);G.computeBoundingSphere();return G}
// materiaal: de kleur van de borstels verschuift met de kijkhoek, en ze golven zachtjes
export function zeemuisMat(uTijd){const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:0,envMapIntensity:1.1});m.customProgramCacheKey=()=>'zeemuis';
  m.onBeforeCompile=s=>{s.uniforms.uTijd=uTijd;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aGlans;uniform float uTijd;varying float vGl,vFa;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vGl=aGlans.x;vFa=position.z*.35+position.y*.5;{float f=0.;
#ifdef USE_INSTANCING
 f=instanceMatrix[3].x+instanceMatrix[3].z;
#endif
 transformed+=vec3(.035*sin(uTijd*2.1+position.z*5.+f),.03*sin(uTijd*1.7+position.z*7.+f*1.3),.03*sin(uTijd*2.6+position.x*6.+f))*aGlans.y;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGl,vFa;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.85,.3,vGl);').replace('#include <metalnessmap_fragment>','float metalnessFactor=.45*vGl;')
     .replace('#include <emissivemap_fragment>',`{float k=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),f=fract(vFa+k*.9)*3.;vec3 a=vec3(1.,.58,.06),b=vec3(.16,.85,.16),c=vec3(.05,.34,1.);vec3 q=f<1.?mix(a,b,f):f<2.?mix(b,c,f-1.):mix(c,a,f-2.);
 diffuseColor.rgb=mix(diffuseColor.rgb,q*(.35+.65*dot(diffuseColor.rgb,vec3(.4))),vGl*.6);totalEmissiveRadiance+=q*vGl*(.05+.16*k*k);}`)};return m}
