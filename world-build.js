// Gebouwen uit de OSM-plattegronden, start- en finishboog, toeschouwers, balen, hekken en palen.
import{BORDEN}from'./omver.js';
import{rng,mix,cl,buildingTextures,bannerTexture}from'./world-tex.js';
export class B{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  poly(P,uv,c){const a=P[0],b=P[1],d=P[2];if(Math.abs(b[0]-a[0])+Math.abs(b[2]-a[2])>1e3||Math.abs(d[0]-a[0])+Math.abs(d[2]-a[2])>1e3)return;/* sprong tussen twee strengen */const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(n[0],n[1],n[2])||1,s=this.p.length/3,per=Array.isArray(c[0]);
    for(let i=0;i<P.length;i++){const q=P[i],w=uv[i],k=per?c[i]:c;this.p.push(q[0],q[1],q[2]);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.u.push(w[0],w[1]);this.c.push(k[0],k[1],k[2])}for(let i=2;i<P.length;i++)this.i.push(s,s+i-1,s+i)}
  // doos met as-richtingen; o = midden, X,Y,Z = halve assen
  box(o,X,Y,Z,c,us=1){const q=(a,b,d)=>[o[0]+X[0]*a+Y[0]*b+Z[0]*d,o[1]+X[1]*a+Y[1]*b+Z[1]*d,o[2]+X[2]*a+Y[2]*b+Z[2]*d],L=v=>Math.hypot(v[0],v[1],v[2])*2*us,lx=L(X),ly=L(Y),lz=L(Z);
    const vlak=(a,b,d,e,u,v)=>this.poly([a,b,d,e],[[0,0],[u,0],[u,v],[0,v]],c),A=q(-1,-1,-1),B=q(1,-1,-1),C=q(1,1,-1),D=q(-1,1,-1),E=q(-1,-1,1),F=q(1,-1,1),G=q(1,1,1),H=q(-1,1,1);
    vlak(E,F,G,H,lx,ly);vlak(B,A,D,C,lx,ly);vlak(F,B,C,G,lz,ly);vlak(A,E,H,D,lz,ly);vlak(H,G,C,D,lx,lz);vlak(A,B,F,E,lx,lz)}
  cyl(a,b,r0,r1,s,c){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),t=d.map(x=>x/l),h=Math.abs(t[1])<.9?[0,1,0]:[1,0,0],x=[h[1]*t[2]-h[2]*t[1],h[2]*t[0]-h[0]*t[2],h[0]*t[1]-h[1]*t[0]],m=Math.hypot(...x),X=x.map(q=>q/m),Y=[t[1]*X[2]-t[2]*X[1],t[2]*X[0]-t[0]*X[2],t[0]*X[1]-t[1]*X[0]],o=this.p.length/3;
    for(let k=0;k<=s;k++){const f=k/s*6.2832,e=Math.cos(f),g=Math.sin(f),n0=X[0]*e+Y[0]*g,n1=X[1]*e+Y[1]*g,n2=X[2]*e+Y[2]*g;this.p.push(a[0]+n0*r0,a[1]+n1*r0,a[2]+n2*r0,b[0]+n0*r1,b[1]+n1*r1,b[2]+n2*r1);this.n.push(n0,n1,n2,n0,n1,n2);this.u.push(k/s,0,k/s,1);this.c.push(c[0],c[1],c[2],c[0],c[1],c[2])}
    for(let k=0;k<s;k++){const q=o+k*2;this.i.push(q,q+2,q+1,q+1,q+2,q+3)}}
  ball(o,rx,ry,rz,c,s=8){const q=this.p.length/3,m=6;for(let j=0;j<=m;j++)for(let k=0;k<=s;k++){const a=k/s*6.2832,b=j/m*Math.PI,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];this.p.push(o[0]+n[0]*rx,o[1]+n[1]*ry,o[2]+n[2]*rz);this.n.push(...n);this.u.push(k/s,j/m);this.c.push(...c)}
    for(let j=0;j<m;j++)for(let k=0;k<s;k++){const a=q+j*(s+1)+k;this.i.push(a,a+1,a+s+1,a+1,a+s+2,a+s+1)}}
  geo(T){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}

// plattegrond -> rechthoeken in het eigen assenstelsel van het gebouw
function rects(poly){let best;for(let i=0;i<poly.length-1;i++){const a=Math.atan2(poly[i+1][1]-poly[i][1],poly[i+1][0]-poly[i][0]),c=Math.cos(a),s=Math.sin(a),Q=poly.map(([x,z])=>[x*c+z*s,-x*s+z*c]),xs=Q.map(q=>q[0]),ys=Q.map(q=>q[1]),A=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys));if(!best||A<best.A-.5)best={A,c,s,Q}}
  const cu=v=>{v=[...v].sort((a,b)=>a-b);const o=[v[0]];for(const x of v)if(x-o.at(-1)>.7)o.push(x);return o},X=cu(best.Q.map(q=>q[0])),Y=cu(best.Q.map(q=>q[1])),Q=best.Q;
  const inP=(x,y)=>{let r=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++)if((Q[i][1]>y)!==(Q[j][1]>y)&&x<(Q[j][0]-Q[i][0])*(y-Q[i][1])/(Q[j][1]-Q[i][1])+Q[i][0])r=!r;return r};
  const nx=X.length-1,ny=Y.length-1,occ=[];let tot=0;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const o=inP((X[i]+X[i+1])/2,(Y[j]+Y[j+1])/2);occ[i*ny+j]=o;if(o)tot+=(X[i+1]-X[i])*(Y[j+1]-Y[j])}
  const out=[];let left=tot;while(out.length<4&&left>Math.max(5,tot*.05)){let b=null;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){let jm=ny;for(let k=i;k<nx&&occ[k*ny+j];k++){let e=j;while(e<jm&&occ[k*ny+e])e++;jm=e;const A=(X[k+1]-X[i])*(Y[jm]-Y[j]);if(!b||A>b[0])b=[A,i,k,j,jm]}}
    if(!b||b[0]<4)break;out.push([X[b[1]],X[b[2]+1],Y[b[3]],Y[b[4]],b[0]]);left-=b[0];for(let i=b[1];i<=b[2];i++)for(let j=b[3];j<b[4];j++)occ[i*ny+j]=false}
  return{out,c:best.c,s:best.s,area:tot}}

export function buildBuildings(T,map,H,near,solid){const W=new B,R=new B,K=new B,D=new B,X=new B,Zon=new B,r=rng(404),r2=rng(919);
  for(const[gi,g]of map.buildings.entries()){const inf=map.buildingInfo?.[gi]||{},jr=inf.jaar||1930;if(near(g[0][0],g[0][1])>650)continue;const{out,c,s,area}=rects(g);if(!out.length)continue;
    const w2=(u,v)=>[u*c-v*s,u*s+v*c],barn=area>420||area>210&&(inf.goot>2.9||r()<.4),shed=area<42;
    const v=.82+r()*.36,br=jr<1945?(r()<.12?[1.3,1.25,1.16]:[v*1.02,v*.88,v*.8]):jr<1985?(r()<.5?[1.02*v,1.0*v,.92*v]:[.86*v,.76*v,.7*v]):r()<.4?[.72*v,.66*v,.64*v]:[1.12*v,v,.9*v],rf=(jr<1945?r()<.72:r()<.4)?[.86,.42,.28].map(x=>x*(.6+r()*.3)):barn&&jr>1955?[.5,.5,.48].map(x=>x*(.8+r()*.3)):[.3,.3,.32].map(x=>x*(.8+r()*.4)),pl=r()<.6?[.2,.24,.18]:[.13,.12,.11];
    out.forEach((q,qi)=>{let[u0,u1,v0,v1]=q;const lu=u1-u0,lv=v1-v0,turn=lv>lu,L=Math.max(lu,lv),w=Math.min(lu,lv),mu=(u0+u1)/2,mv=(v0+v1)/2;
      const P=(a,y,b)=>{const[x,z]=turn?w2(mu-b,mv+a):w2(mu+a,mv+b);return[x,y,z]};// a langs de nok, b dwars
      let base=1e9;for(const a of[-L/2,0,L/2])for(const b of[-w/2,w/2]){const p=P(a,0,b);base=Math.min(base,H(p[0],p[2]))}
      const w0=Math.min(out[0][1]-out[0][0],out[0][3]-out[0][2]),ev=Math.max(1.9,(inf.goot||2.8)*(qi&&!barn?.92:1)),pit=Math.max(.35,Math.min(Math.max(.4,(inf.nok||6)-ev)*(qi?Math.min(1,w/w0):1),w/2*1.35)),top=base+ev,y0=base-.6,wood=shed||barn&&(jr>1960?r()<.6:r()<.2),M=wood?K:W,mc=wood?pl:br,us=wood?1/1.6:1/1.76,uv2=wood?1/2:1/.88,dk=mc.map(x=>x*.62);
      const wall=(A,Bp,up)=>{const l=Math.hypot(Bp[0]-A[0],Bp[2]-A[2]);const a1=[A[0],y0,A[2]],b1=[Bp[0],y0,Bp[2]],m=base+.9;
        M.poly([a1,b1,[Bp[0],m,Bp[2]],[A[0],m,A[2]]],[[0,y0*uv2],[l*us,y0*uv2],[l*us,m*uv2],[0,m*uv2]],[dk,dk,mc,mc]);M.poly([[A[0],m,A[2]],[Bp[0],m,Bp[2]],[Bp[0],up,Bp[2]],[A[0],up,A[2]]],[[0,m*uv2],[l*us,m*uv2],[l*us,up*uv2],[0,up*uv2]],mc)};
      const c1=P(-L/2,0,w/2),c2=P(L/2,0,w/2),c3=P(L/2,0,-w/2),c4=P(-L/2,0,-w/2);wall(c1,c2,top);wall(c2,c3,top);wall(c3,c4,top);wall(c4,c1,top);
      const M2=barn&&!wood&&r()<.6?K:M,gc=M2===K&&!wood?pl:mc;for(const e of[1,-1]){const a=P(e*L/2,top,e*w/2),b=P(e*L/2,top,-e*w/2),t=P(e*L/2,top+pit,0);M2.poly([a,b,t],[[0,top*uv2],[w*us,top*uv2],[w*us/2,(top+pit)*uv2]],gc)}
      const oh=.42,og=.28,sl=pit/(w/2),th=.13,ld=Math.hypot(w/2+oh,(w/2+oh)*sl);for(const e of[1,-1]){const yl=top-oh*sl+th,yh=top+pit+th,g=L/2+og;
        const Q=[P(-e*g,yl,e*(w/2+oh)),P(e*g,yl,e*(w/2+oh)),P(e*g,yh,0),P(-e*g,yh,0)],n=2*g/.9,m=ld/1.3;R.poly(Q,[[0,0],[n,0],[n,m],[0,m]],rf);const Z=Q.map(p=>[p[0],p[1]-th,p[2]]);X.poly([Z[3],Z[2],Z[1],Z[0]],[[0,0],[1,0],[1,1],[0,1]],[.22,.2,.17]);X.poly([Z[0],Z[1],Q[1],Q[0]],[[0,0],[1,0],[1,1],[0,1]],[.5,.5,.48]);
        for(const f of[1,-1]){const i=f>0?[1,2]:[3,0];X.poly([Z[i[0]],Z[i[1]],Q[i[1]],Q[i[0]]],[[0,0],[1,0],[1,1],[0,1]],barn?[.2,.28,.22]:[.82,.8,.74])}}
      // dakgoten met regenpijpen, en op een deel van de daken zonnepanelen of dakramen
      if(near(g[0][0],g[0][1])<170){const o=w/2+oh+.05,yg=top-oh*sl+.03,ZN=[.34,.35,.35];for(const e of[1,-1]){const a=P(-L/2-og,yg,e*o),b=P(L/2+og,yg,e*o),m=P(0,yg,e*o),z=P(0,yg,e*(o+.06));X.box(m,[(b[0]-a[0])/2,0,(b[2]-a[2])/2],[0,.05,0],[z[0]-m[0],0,z[2]-m[2]],ZN);const t=P(L/2-.12,yg,e*o),u=P(L/2-.12,yg-.35,e*(w/2+.06)),v=P(L/2-.12,base,e*(w/2+.06));X.cyl(t,u,.035,.035,6,ZN);X.cyl(u,v,.035,.035,6,ZN)}
        const e=r2()<.5?1:-1,op=(a,k,h=.05)=>{const b=e*(w/2+oh)*(1-k);return P(a,mix(top-oh*sl+th,top+pit+th,k)+h,b)},q=r2();if(!shed&&L>6&&q<.45){const n=Math.min(barn?16:7,Math.floor((L-1.6)/1.06)),rij=ld>4.4?2:1,k0=.16,kh=1.68/ld;for(let j=0;j<rij;j++)for(let i=0;i<n;i++){const a0=(i-n/2)*1.06,k1=k0+j*(kh+.012),L4=[op(a0,k1,.1),op(a0+1.02,k1,.1),op(a0+1.02,k1+kh,.1),op(a0,k1+kh,.1)],F4=[op(a0+.03,k1+.006,.106),op(a0+.99,k1+.006,.106),op(a0+.99,k1+kh-.006,.106),op(a0+.03,k1+kh-.006,.106)];const W4=e>0?v=>v:v=>[...v].reverse();X.poly(W4(L4),[[0,0],[1,0],[1,1],[0,1]],[.3,.31,.32]);Zon.poly(W4(F4),[[0,0],[1,0],[1,1],[0,1]],[.012,.016,.035])}}
        else if(!shed&&!barn&&q<.75)for(const a of L>9?[-L*.2,L*.12]:[0]){const k=.45,kh=1.1/ld,V=[op(a,k,.08),op(a+.78,k,.08),op(a+.78,k+kh,.08),op(a,k+kh,.08)],I=[op(a+.07,k+.02,.09),op(a+.71,k+.02,.09),op(a+.71,k+kh-.02,.09),op(a+.07,k+kh-.02,.09)],W4=e>0?v=>v:v=>[...v].reverse();X.poly(W4(V),[[0,0],[1,0],[1,1],[0,1]],[.1,.1,.105]);Zon.poly(W4(I),[[0,0],[1,0],[1,1],[0,1]],[.05,.065,.075])}}
      const cen=P(0,0,0),dir=P(1,0,0),ax=[dir[0]-cen[0],0,dir[2]-cen[2]],cr=P(0,0,1),az=[cr[0]-cen[0],0,cr[2]-cen[2]],sc=(v,k)=>v.map(x=>x*k);
      R.box(P(0,top+pit+.14,0),sc(ax,L/2+og),[0,.07,0],sc(az,.13),rf.map(x=>x*.8),0);
      if(!barn&&!shed&&!qi){const p=P(L*.32,top+pit+.25,0);W.box(p,sc(ax,.42),[0,.75,0],sc(az,.32),br,.6)}
      // ramen en deuren: cel 0 raam, 1 roederaam, 2 deur, 3 schuurdeur
      const open=(side,a,y,W2,H2,cell)=>{const o=.035,q=side<2?(x,yy)=>P((side?-1:1)*x,yy,(side?-1:1)*(w/2+o)):(x,yy)=>P((side===2?1:-1)*(L/2+o),yy,(side===2?-1:1)*x),u=cell*.25+.002,U=u+.246;D.poly([q(a-W2/2,y),q(a+W2/2,y),q(a+W2/2,y+H2),q(a-W2/2,y+H2)],[[u,0],[U,0],[U,1],[u,1]],[1,1,1]);
        if(cell<2){const p=q(a,y-.04),t=side<2?ax:az,n=side<2?az:ax;X.box(p,sc(t,W2/2+.08),[0,.04,0],sc(n,.09),[.55,.53,.5])}};
      const cell=jr<1955?1:0;if(!shed)for(const e of[0,1]){const n=Math.floor((L-1.2)/(barn?5:2.9)),door=!barn&&qi===0&&e===0?n>>1:-1;for(let k=0;k<n;k++){const a=(k-(n-1)/2)*L/(n+.35);if(k===door)open(e,a,base+.02,1.08,Math.min(2.2,ev-.1),2);else if(barn)open(e,a,base+Math.min(1.5,ev-1.1),1.5,.8,1);else if(r()<.85)open(e,a,base+.85,1.35,Math.min(1.45,ev-1.05),cell)}}
      for(const e of[2,3]){if(barn){open(e,0,base+.02,Math.min(4,w*.4),Math.min(3.4,ev+pit*.15),3)}else if(shed)open(e,0,base,1.0,Math.min(2,ev-.05),2);else if(w>5){open(e,-w*.24,base+.85,1.25,1.45,cell);open(e,w*.24,base+.85,1.25,1.45,cell);if(pit>3)open(e,0,top+.35,1.15,1.25,cell)}}
      for(const[A,Bp]of[[c1,c2],[c2,c3],[c3,c4],[c4,c1]]){const l=Math.hypot(Bp[0]-A[0],Bp[2]-A[2]),n=Math.ceil(l/.9);for(let k=0;k<n;k++)solid(mix(A[0],Bp[0],k/n),mix(A[2],Bp[2],k/n),.6)}})}
  const t=buildingTextures(T),S=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.75,side:T.DoubleSide,...o});
  return[[W,S({map:t.brick,normalMap:t.brickN})],[R,S({map:t.roof,normalMap:t.roofN,roughness:.8})],[K,S({map:t.plank})],[D,S({map:t.detail,roughness:.22,envMapIntensity:1.1})],[X,S({side:T.DoubleSide})],[Zon,S({roughness:.12,metalness:.2,envMapIntensity:1.5,side:T.DoubleSide})]].filter(q=>q[0].i.length).map(([b,m])=>{const q=new T.Mesh(b.geo(T),m);q.castShadow=b!==D&&b!==X;q.receiveShadow=true;return q})}

export function buildEvent(T,track,H,start,fin,solid,gasten){const out=[],X=new B,S=new B,r=rng(77),std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide,...o});
  const strawC=()=>{const v=.8+r()*.3;return[.62*v,.47*v,.2*v]};
  for(const[i,word]of[[start,'START'],[fin,'FINISH']]){const p=track.P[i],f=[Math.sin(p.h),0,Math.cos(p.h)],q=[-f[2],0,f[0]],at=(l,a,y)=>[p.x+q[0]*l+f[0]*a,y,p.z+q[2]*l+f[2]*a],W=p.W+1.15,g=track.ground(p.x,p.z,i),top=g+5.3;
    // vakwerkpoten van houten balken met een doek ertussen
    for(const s of[-1,1]){const y0=Math.min(H(...[at(s*W,0,0)].map(v=>v[0]),at(s*W,0,0)[2]),g)-.3;for(const[a,b]of[[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])X.cyl(at(s*W+a,b,y0),at(s*W+a,b,top+.55),.035,.035,6,[.42,.43,.44]);
      for(let k=0;k<11;k++){const y=g+k*.52,z=k&1?1:-1;for(const e of[-.2,.2]){X.cyl(at(s*W-.2*z,e,y),at(s*W+.2*z,e,y+.52),.018,.018,4,[.42,.43,.44]);X.cyl(at(s*W+e,-.2*z,y),at(s*W+e,.2*z,y+.52),.018,.018,4,[.42,.43,.44])}}
      solid(at(s*W,0,0)[0],at(s*W,0,0)[2],.34)}
    for(const e of[-.2,.2])for(const y of[top-.55,top+.55])X.cyl(at(-W,e,y),at(W,e,y),.035,.035,6,[.42,.43,.44]);
    const bt=bannerTexture(T,word,word==='FINISH'),bm=new T.MeshStandardMaterial({map:bt,roughness:.85,side:T.DoubleSide,envMapIntensity:.8});for(const e of[1,-1]){const b=new B;const a=-e*(W-.05),z=e*(W-.05),d=e>0?-.25:.25;b.poly([at(a,d,top-.6),at(z,d,top-.6),at(z,d,top+.62),at(a,d,top+.62)],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);const m=new T.Mesh(b.geo(T),bm);m.castShadow=m.receiveShadow=true;out.push(m)}
    // streep op de weg
    const n=16;for(let k=0;k<n;k++)for(let j=0;j<2;j++){if(word==='FINISH'&&(k+j)%2)continue;if(word==='START'&&j)continue;const a=mix(-p.W+.25,p.W-.25,k/n),b=mix(-p.W+.25,p.W-.25,(k+1)/n),z=(j-.5)*.4,y=l=>track.ground(...((v)=>[v[0],v[2]])(at(l,0,0)),i)+.028;X.poly([at(a,z,y(a)),at(b,z,y(b)),at(b,z+.4,y(b)),at(a,z+.4,y(a))],[[0,0],[1,0],[1,1],[0,1]],[.72,.71,.67])}
    // strobalen; bij de finish op het erf alleen twee stapeltjes naast de boog
    const erf=word==='FINISH'&&gasten;for(const s of[-1,1])for(let k=-4;k<9;k++){if(k===0||erf&&(k<-1||k>1))continue;const l=s*(p.W+.95+r()*.12),a=k*1.32+(r()-.5)*.1,c=at(l,a,0),y=H(c[0],c[2]);const ro=(r()-.5)*.14,F=[f[0]+q[0]*ro,0,f[2]+q[2]*ro],Q=[q[0]-f[0]*ro,0,q[2]-f[2]*ro];const st=k%4===1?2:1;for(let j=0;j<st;j++)S.box([c[0],y+.2+j*.44,c[2]],F.map(v=>v*.55),[0,.23,0],Q.map(v=>v*.25),strawC(),1.2);solid(c[0]-F[0]*.3,c[2]-F[2]*.3,.36);solid(c[0]+F[0]*.3,c[2]+F[2]*.3,.36)}
    // lint en toeschouwers achter de greppel
    const JC=[[.5,.12,.1],[.1,.2,.36],[.62,.42,.1],[.16,.28,.17],[.5,.5,.48],[.09,.09,.1],[.32,.2,.13],[.2,.36,.42]],SK=[[.62,.42,.32],[.5,.32,.23],[.3,.18,.12]];
    if(erf){for(const[x,z]of gasten)person(X,[x,H(x,z),z],Math.atan2(p.x-x,p.z-z)+(r()-.5)*.7,r,JC[r()*8|0],SK[r()*3|0]);continue}
    for(const s of[-1,1]){for(let k=-8;k<=12;k+=2){const c=at(s*(p.W+4.4),k*1.6,0),y=H(c[0],c[2]);X.cyl([c[0],y-.2,c[2]],[c[0],y+1.05,c[2]],.03,.03,6,[.5,.4,.27]);if(k<12){const e=at(s*(p.W+4.4),(k+2)*1.6,0),z=H(e[0],e[2]);for(let m=0;m<8;m++){const u=t=>[mix(c[0],e[0],t),mix(y,z,t)+.98-Math.sin(t*3.14)*.08,mix(c[2],e[2],t)],a=u(m/8),b=u((m+1)/8);X.poly([a,b,[b[0],b[1]+.07,b[2]],[a[0],a[1]+.07,a[2]]],[[0,0],[1,0],[1,1],[0,1]],m&1?[.7,.68,.62]:[.6,.07,.05])}}}
      for(let k=0;k<17;k++){const c=at(s*(p.W+5+r()*1.7),-13+k*1.95+r()*1.1,0),y=H(c[0],c[2]);person(X,[c[0],y,c[2]],Math.atan2(-s*q[0],-s*q[2])+(r()-.5)*.9,r,JC[r()*8|0],SK[r()*3|0])}}}
  const a=new T.Mesh(X.geo(T),std({})),b=new T.Mesh(S.geo(T),std({roughness:1,map:straw(T)}));a.castShadow=a.receiveShadow=b.castShadow=b.receiveShadow=true;out.push(a,b);return out}
function straw(T){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(3);g.fillStyle='#a08a5a';g.fillRect(0,0,256,256);for(let i=0;i<3400;i++){const v=120+r()*135;g.strokeStyle=`rgba(${v},${v*.9},${v*.62},.8)`;g.lineWidth=1+r()*1.5;const x=r()*256,y=r()*256,a=(r()-.5)*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*26,y+Math.sin(a)*26);g.stroke()}g.fillStyle='rgba(50,60,40,.8)';g.fillRect(0,70,256,3);g.fillRect(0,180,256,3);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// mens van ongeveer 150 vlakken per lichaamsdeel, met wisselende houding
function person(X,o,h,r,jas,huid){const s=.92+r()*.14,c=Math.cos(h),n=Math.sin(h),P=(x,y,z)=>[o[0]+(x*c+z*n)*s,o[1]+y*s,o[2]+(-x*n+z*c)*s],broek=r()<.6?[.06,.08,.13]:[.16,.13,.1],st=(r()-.5)*.12;
  for(const e of[-1,1]){const k=P(e*.1,.48,.02+e*st*.5),v=P(e*.115,.07,e*st);X.cyl(P(e*.095,.92,0),k,.092,.066,7,broek);X.cyl(k,v,.066,.05,7,broek);X.ball(P(e*.12,.05,e*st+.06),.055,.055,.135,[.06,.05,.045],6)}
  X.cyl(P(0,.82,0),P(0,1.12,0),.165,.16,9,jas);X.cyl(P(0,1.12,0),P(0,1.4,-.01),.16,.185,9,jas);X.ball(P(0,1.4,-.01),.19*s,.085,.13,jas,9);X.cyl(P(0,1.42,0),P(0,1.56,.01),.052,.05,7,huid);X.ball(P(0,1.645,.02),.082*s,.115*s,.095*s,huid,9);
  const cap=r();X.ball(P(0,1.69,-.005),.092*s,.09*s,.1*s,cap<.4?jas.map(x=>x*.6):cap<.7?[.1,.065,.04]:[.3,.2,.1],9);
  const po=r();for(const e of[-1,1]){const S=P(e*.205,1.38,0);let E,Hn;if(po<.3){E=P(e*.33,1.5,.12);Hn=P(e*.24,1.78+r()*.1,.14)}else if(po<.6){E=P(e*.27,1.13,.1);Hn=P(e*.06,1.24,.27)}else{E=P(e*.27,1.12,-.03);Hn=P(e*.25,.87,.07)}X.cyl(S,E,.058,.047,6,jas);X.cyl(E,Hn,.047,.036,6,jas);X.ball(Hn,.042,.05,.042,huid,6)}}

export function buildPosts(T,list,lamps,hm,H,dr){const out=[],m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,s=new T.Vector3(1,1,1),r=rng(6);
  const inst=(g,a,mat,breek)=>{if(!a.length)return;const I=new T.InstancedMesh(g,mat,a.length);a.forEach(([x,z,h=0,t=0],i)=>{e.set((r()-.5)*t,h,(r()-.5)*t);q.setFromEuler(e);s.y=1+(r()-.5)*t;m.compose(new T.Vector3(x,H(x,z),z),q,s);I.setMatrixAt(i,m);if(breek){const M=m.clone();BORDEN.push({palen:[[x,z]],inst:[[I,i,M]],mat:M,soort:'hek',lijn:a[i].lijn,lijnM:breek})}});I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();out.push(I)};
  const mt=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide,envMapIntensity:.75,...o});
  const a=new B;a.cyl([0,-.4,0],[0,1.18,0],.062,.055,7,[.3,.25,.19]);a.cyl([0,1.18,0],[0,1.2,0],.055,.001,7,[.42,.36,.28]);inst(a.geo(T),list,mt(),dr);
  const b=new B;b.cyl([0,-.3,0],[0,.92,0],.055,.055,10,[.78,.77,.72]);b.cyl([0,.92,0],[0,.94,0],.055,.001,10,[.78,.77,.72]);b.cyl([0,.7,0],[0,.8,0],.057,.057,10,[.6,.05,.03]);b.box([0,1.02,0],[.12,0,0],[0,.09,0],[0,0,.008],[.03,.2,.1]);inst(b.geo(T),hm,mt({roughness:.5}));
  const c=new B;c.cyl([0,-.3,0],[0,1.1,0],.085,.075,8,[.24,.27,.25]);c.cyl([0,1.1,0],[0,5.6,0],.055,.04,8,[.24,.27,.25]);for(let k=0;k<6;k++){const f=t=>[0,5.6+Math.sin(t*1.57)*.42,(1-Math.cos(t*1.57))*1.05];c.cyl(f(k/6),f((k+1)/6),.035,.032,6,[.24,.27,.25])}c.box([0,5.98,1.25],[.13,0,0],[0,.06,0],[0,0,.32],[.3,.32,.3]);c.box([0,5.91,1.27],[.1,0,0],[0,.02,0],[0,0,.24],[.85,.83,.75]);inst(c.geo(T),lamps,mt({roughness:.5}));return out}
