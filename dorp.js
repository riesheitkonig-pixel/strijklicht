// Huizen verder van de route (BAG en AHN): blokken met zadeldak uit de meting, met dezelfde steen, pannen, ramen en verwering als de panden langs de route. Een vorm en een tekenopdracht per tegel.
// Gevelindeling en kleur zijn niet gemeten: gewone indeling naar grootte en bouwjaar.
import{Huid}from'./panden.js';import{rng,mix}from'./world-tex.js';import{LAAG,MAAT,CEL,celUV,pandTexturen,lagenMateriaal}from'./panden-tex.js';import{LICHT}from'./licht.js';
const VAK=400;
// Dollemansstraat: buiten de luchtfoto zijn de akkers verzonnen, daar laten we de losse huizen weg (Toldijk ongewijzigd)
const FOTO={2:[-670,-1545,1685,1908]};
// route = 1 (Toldijk) of 2 (Dollemansstraat): panden die daar al uitgebreid getekend zijn, slaan we over
export async function laadDorp(route,eigen){try{const r=await fetch(new URL('./assets/'+(eigen||'dorp.json'),import.meta.url).href);if(!r.ok)return[];const{h}=await r.json(),o=[];for(let i=0;i<h.length;i+=8){if(h[i+7]&3&route)continue;const f=!eigen&&FOTO[route],hx=h[i]/10,hz=h[i+1]/10;if(f&&(hx<f[0]+12||hz<f[1]+12||hx>f[2]-12||hz>f[3]-12))continue;o.push({x:h[i]/10,z:h[i+1]/10,a:h[i+2]/100,L:h[i+3]/10,w:h[i+4]/10,goot:h[i+5]/10,nok:h[i+6]/10,rij:h[i+7]&2,jaar:1900+(h[i+7]>>2)*10})}return o}catch{return[]}}
export const inBlok=(b,x,z,m=0)=>{const c=Math.cos(b.a),s=Math.sin(b.a),u=(x-b.x)*c+(z-b.z)*s,v=-(x-b.x)*s+(z-b.z)*c;return Math.abs(u)<b.L/2+m&&Math.abs(v)<b.w/2+m};
export async function buildDorp(T,huizen,H,rand,delen,etages){const bak=new Map,r=rng(606),out=[],sch={p:[],a:[],i:[]};if(!huizen.length)return out;
  const[wa,wb,wc,wd]=celUV(CEL.wit),WU=[(wa+wc)/2,mix(wb,wd,.75)],DET=8,UV=(c,sp)=>{let[a,b,d,e]=celUV(c);if(sp)[a,d]=[d,a];return[[a,b],[d,b],[d,e],[a,e]]};
  for(const h of huizen){if(h.x<rand[0]+30||h.z<rand[1]+30||h.x>rand[2]-30||h.z>rand[3]-30)continue;
    const k=Math.floor(h.x/VAK)+','+Math.floor(h.z/VAK);let m=bak.get(k);if(!m){m={b:new Huid,x:(Math.floor(h.x/VAK)+.5)*VAK,z:(Math.floor(h.z/VAK)+.5)*VAK};bak.set(k,m)}
    const{b}=m,c=Math.cos(h.a),s=Math.sin(h.a),L=h.L/2,w=h.w/2,P=(u,y,v)=>[h.x+u*c-v*s,y,h.z+u*s+v*c],N=(u,y,v)=>[u*c-v*s,y,u*s+v*c];let y=1e9;for(const[u,v]of[[0,0],[L,w],[L,-w],[-L,w],[-L,-w]]){const p=P(u,0,v);y=Math.min(y,H(p[0],p[2]))}b.y0=y;
    const schuur=h.L*h.w>300&&!(etages&&(h.rij||h.goot>4&&h.w<17)),klein=h.L*h.w<45,q=.82+r()*.34,oud=h.jaar<1945,jong=h.jaar>=1985,plaat=schuur&&h.jaar>1955,hout=klein&&r()<.6,
      [lg,kl]=plaat?[LAAG.staal,[[.2,.25,.21],[.33,.35,.35],[.16,.17,.18]][r()*3|0].map(v=>v*q)]:hout?[LAAG.hout,[[.06,.07,.055],[.07,.062,.055],[.17,.125,.085]][r()*3|0]]:oud?[LAAG.oud,[.27*q,.13*q,.095*q]]:[LAAG.steen,h.jaar<1985?r()<.5?[.3*q,.155*q,.11*q]:[.35*q,.265*q,.19*q]:r()<.55?[.26*q,.135*q,.1*q]:[.38*q,.3*q,.22*q]],Mw=lg===LAAG.oud?MAAT.oud:lg===LAAG.hout?MAAT.hout:lg===LAAG.staal?MAAT.staal:MAAT.steen,
      dl=plaat||klein&&r()<.4?LAAG.golf:LAAG.pan,dk=dl===LAAG.golf?[.27*q,.27*q,.26*q]:r()<(h.jaar<1960?.65:.4)?[.27*q,.115*q,.075*q]:[.085*q,.087*q,.094*q],Md=dl===LAAG.pan?MAAT.pan:MAAT.golf,
      t=y+h.goot,n=y+Math.min(h.nok,h.goot+w*1.35),o=.35,hel=(n-t)/w,z=hel*o,KZ=[.62,.6,.54],ver=LICHT;
    const vl=(Q,nn,k,uv)=>b.vlak(Q,uv||Q.map(()=>WU),nn,k,DET),kist=(o0,X,Y,Z,k)=>{for(const[A,B,C]of[[X,Y,Z],[Y,Z,X],[Z,X,Y]])for(const e of[1,-1]){const l=Math.hypot(...A)||1,p=(f,g)=>[0,1,2].map(i=>o0[i]+A[i]*e+B[i]*f+C[i]*g);vl([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],A.map(v=>v/l*e),k)}};
    // vier gevels; elk met eigen gaten, neggen, dorpel en kozijn
    const gv=[[L,u=>[u,w],[0,1],0],[w,u=>[L,-u],[1,0],1],[L,u=>[-u,-w],[0,-1],0],[w,u=>[-L,u],[-1,0],1]],raam=oud?CEL.roede:jong?CEL.modern:CEL.breed,dz=r()*4|0;
    gv.forEach(([l,pl,no,kop],gi)=>{const G=[],D=(u,yy,d=0)=>{const[a,e]=pl(u);return P(a+no[0]*d,y+yy,e+no[1]*d)},nn=N(no[0],0,no[1]),q0=pl(0),q1=pl(1),lt=N(q1[0]-q0[0],0,q1[1]-q0[1]),nk=n-y,gt=h.goot,rand=u=>kop?gt+(nk-gt)*(1-Math.abs(u)/w):gt;
      const zet=(u,yy,W,hh,cel,o={})=>{if(hh<.4||Math.abs(u)+W/2>l-.25||yy+hh>Math.min(rand(u-W/2),rand(u+W/2))-.15)return;G.push({u,y:yy,w:W,h:hh,cel,...o})};
      if(klein){if(gi===dz)zet(0,.02,.95,Math.min(2.02,gt-.2),CEL.plank,{deur:1})}
      else if(schuur){if(kop)zet(0,.02,Math.min(4,w*.7),Math.min(3.6,gt-.3),plaat?CEL.sectie:CEL.deel,{deur:1});else{const k=Math.floor(h.L/5);for(let i=0;i<k;i++)zet((i-(k-1)/2)*h.L/k,Math.min(1.4,gt-1),1,.7,CEL.stalraam)}}
      else if(kop){if(w>2.4)for(const u of[-w*.45,w*.45])zet(u,.78,1.25,Math.min(1.4,rand(Math.abs(u)+.63)-.95),raam);if(nk-gt>2.6)zet(0,gt+.2,1.1,1.25,raam)}
      else{const k=Math.max(1,Math.floor(h.L/4.5)),deur=gi===0&&k>1?k>>1:-1;for(let i=0;i<k;i++){const u=(i-(k-1)/2)*h.L/k;if(i===deur)zet(u,.02,1.02,Math.min(2.2,gt-.2),oud?CEL.deurOud:CEL.deurNieuw,{deur:1});else zet(u,.78,oud?1.1:1.7,Math.min(1.4,gt-.95),raam)}if(etages)for(let f=2.9;f+2.3<gt;f+=2.9)for(let i=0;i<k;i++)zet((i-(k-1)/2)*h.L/k,f+.78,oud?1.1:1.7,1.4,raam)}
      const om=[[-l,-.6],[l,-.6],[l,gt],...(kop?[[0,nk]]:[]),[-l,gt]].map(v=>new T.Vector2(...v)),gat=ver?[]:G.map(g=>[[g.u-g.w/2,g.y],[g.u-g.w/2,g.y+g.h],[g.u+g.w/2,g.y+g.h],[g.u+g.w/2,g.y]].map(v=>new T.Vector2(...v))),al=[...om,...gat.flat()],tri=T.ShapeUtils.triangulateShape(om,gat);
      b.vlak(al.map(v=>D(v.x,v.y)),al.map(v=>[(v.x+l+gi*.7)/Mw[0],v.y/Mw[1]]),nn,kl,lg,tri,null,al.map(v=>Math.max(0,rand(v.x)-v.y)));
      for(const g of G){const a=g.u-g.w/2,e=g.u+g.w/2,lo=g.y,hi=g.y+g.h,d=ver?.03:-.13,v=.85+r()*.2,ti=[v,v,v],tb=ti.map(q=>q*.55);vl([D(a,lo,d),D(e,lo,d),D(e,hi,d),D(a,hi,d)],nn,ver?ti:[ti,ti,tb,tb],UV(g.cel,!g.deur&&r()<.5));if(ver)continue;
        const ng=kl.map(v=>v*.5);vl([D(a,hi),D(e,hi),D(e,hi,d),D(a,hi,d)],[0,-1,0],ng.map(v=>v*.5));vl([D(a,lo,d),D(a,hi,d),D(a,hi),D(a,lo)],lt,ng);vl([D(e,lo,d),D(e,hi,d),D(e,hi),D(e,lo)],lt.map(v=>-v),ng);
        if(g.deur)vl([D(a,lo),D(e,lo),D(e,lo,d),D(a,lo,d)],[0,1,0],[.25,.25,.23]);else kist(D(g.u,lo-.035,-.02),lt.map(v=>v*(g.w/2+.05)),[0,.035,0],nn.map(v=>v*.1),oud?[.2,.12,.09]:[.36,.35,.32])}
      // donkere rand waar de muur de grond raakt
      if(!ver){const m=Math.max(1,Math.ceil(l*2/4)),s0=sch.p.length/3;for(let i=0;i<=m;i++){const u=-l+i/m*l*2,A=D(u,0,-.05),Z=D(u,0,.9),ya=H(A[0],A[2])+.035,yz=H(Z[0],Z[2])+.035;for(const[f,al]of[[0,.72],[.3,.34],[1,0]]){sch.p.push(mix(A[0],Z[0],f),mix(ya,yz,f),mix(A[2],Z[2],f));sch.a.push(al)}}for(let i=0;i<m;i++)for(let j=0;j<2;j++){const a=s0+i*3+j;sch.i.push(a,a+1,a+3,a+1,a+4,a+3)}}});
    // dak: plaat met dikte, windveren, bakgoot, regenpijp en nok
    const R=L+.25,dik=.16,hl=Math.hypot(1,hel),so=[.13,.12,.1],top=dik*.6;b.y0=y+1e3;// hoogte ver onder nul betekent dak
    for(const e of[1,-1]){const nd=N(0,1/hl,e*hel/hl),A=P(-e*R,t-z+top,e*(w+o)),B=P(e*R,t-z+top,e*(w+o)),C=P(e*R,n+top,0),E=P(-e*R,n+top,0),sl=(w+o)*hl,zak=p=>[p[0],p[1]-dik,p[2]];
      b.vlak([A,B,C,E],[[0,0],[2*R/Md[0],0],[2*R/Md[0],sl/Md[1]],[0,sl/Md[1]]],nd,dk,dl);vl([A,B,C,E].map(zak),nd.map(v=>-v),so);vl([A,B,zak(B),zak(A)],N(0,0,e),[.4,.39,.36]);
      for(const f of[1,-1]){const G1=f===e?B:A,G2=f===e?C:E;vl([G1,G2,[G2[0],G2[1]-dik*1.25,G2[2]],[G1[0],G1[1]-dik*1.25,G1[2]]],N(f,0,0),klein||schuur?[.2,.2,.18]:KZ)}
      if(!klein&&!ver){const g=[.3,.31,.31],yg=t-z,v0=e*(w+o+.01),v1=e*(w+o+.12),v2=e*(w+o+.09);vl([P(-R,yg+.06,v1),P(R,yg+.06,v1),P(R,yg-.05,v2),P(-R,yg-.05,v2)],N(0,0,e),g);vl([P(-R,yg-.05,v0),P(R,yg-.05,v0),P(R,yg-.05,v2),P(-R,yg-.05,v2)],[0,-1,0],g.map(v=>v*.6));vl([P(-R,yg+.02,v0),P(R,yg+.02,v0),P(R,yg+.03,v1),P(-R,yg+.03,v1)],[0,1,0],[.05,.05,.045]);
        const pt=P(e*(L-.18),0,e*(w+.05)),gy=H(pt[0],pt[2]);kist([pt[0],(gy+yg-.1)/2,pt[2]],N(.035,0,0),[0,(yg-.1-gy)/2,0],N(0,0,.035),g)}}
    if(dl===LAAG.pan)for(const e of[1,-1])b.vlak([P(-R,n+top-.07,e*.13),P(R,n+top-.07,e*.13),P(R,n+top+.07,0),P(-R,n+top+.07,0)],[[0,0],[2*R/Md[0],0],[2*R/Md[0],.05],[0,.05]],N(0,.7,e*.7),dk.map(v=>v*.85),dl);
    if(!klein&&!schuur){b.y0=y;const a=L*.55,f=.33;for(const[u0,v0,u1,v1,nu,nv]of[[a-f,f,a+f,f,0,1],[a+f,f,a+f,-f,1,0],[a+f,-f,a-f,-f,0,-1],[a-f,-f,a-f,f,-1,0]])b.vlak([P(u0,n-.5,v0),P(u1,n-.5,v1),P(u1,n+.8,v1),P(u0,n+.8,v0)],[[0,0],[2*f/Mw[0],0],[2*f/Mw[0],1.3/Mw[1]],[0,1.3/Mw[1]]],N(nu,0,nv),kl.map(v=>v*.8),lg);
      kist(P(a,n+.84,0),N(f+.05,0,0),[0,.04,0],N(0,0,f+.05),[.3,.29,.27])}}
  const mat=lagenMateriaal(T,await pandTexturen(T,delen||['gedeeld','toldijk']),false,true);for(const m of bak.values()){const q=new T.Mesh(m.b.geo(T),mat);q.userData={dorp:1,x:m.x,z:m.z};q.castShadow=q.receiveShadow=true;out.push(q)}
  if(sch.i.length){const g=new T.BufferGeometry,c=[];for(const a of sch.a)c.push(0,0,0,a);g.setAttribute('position',new T.Float32BufferAttribute(sch.p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(sch.i);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.renderOrder=3.5;m.frustumCulled=false;m.userData={dorp:1,schaduw:1};out.push(m)}
  return out}
