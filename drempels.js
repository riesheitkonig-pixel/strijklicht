// De drie echte verkeersdrempels op de Beekstraat (plek uit de open wegenkaart), hoger gemaakt dan in het echt: met vaart kom je los.
// De wereld wordt op de vlakke weg gebouwd; pas daarna krijgt de rijgrond de bulten (zetDrempels), en ligt er een fijn drempelvlak overheen (bouwDrempels).
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PLEK=[[-41,633],[426,867],[765,1109]],HOOG=.34,TOP=.9,OP=2.8;// hoogte, halve lengte van het platte stuk, lengte van de helling
export function drempelsOp(track){return PLEK.map(([x,z])=>{const q=track.nearest(x,z);if(!q||Math.abs(q.lat)>4)return null;const p=q.p;return{x:p.x,z:p.z,fx:Math.sin(p.h),fz:Math.cos(p.h),W:p.W,i:q.i}}).filter(Boolean)}
const bult=(d,x,z)=>{const u=x-d.x,v=z-d.z,a=Math.abs(u*d.fx+v*d.fz);if(a>TOP+OP)return 0;const l=Math.abs(-u*d.fz+v*d.fx);return HOOG*(1-sm(TOP,TOP+OP,a))*(1-sm(d.W-.3,d.W+.12,l))};
export function zetDrempels(track){const D=drempelsOp(track);if(!D.length)return;const g=track.ground;track.ground=(x,z,h)=>{let y=g(x,z,h);for(const d of D)if(Math.abs(x-d.x)<6&&Math.abs(z-d.z)<6)y+=bult(d,x,z);return y};
  // op een drempel plakt de auto niet aan de weg: valt de weg sneller weg dan de auto, dan ben je los
  track.schans=(x,z)=>D.some(d=>Math.abs(x-d.x)<6&&Math.abs(z-d.z)<6&&bult(d,x,z)>.01)}
export function bouwDrempels(T,track){const out=[],D=drempelsOp(track);if(!D.length)return out;
  // asfalt met witte blokken op beide hellingen
  const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S);let s=77;const r=()=>(s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296),L=(TOP+OP)*2;
  for(let i=0;i<S*S;i++){const v=66+(r()-.5)*44+(r()>.985?46:0);im.data[i*4]=v*1.02;im.data[i*4+1]=v;im.data[i*4+2]=v*.96;im.data[i*4+3]=255}g.putImageData(im,0,0);
  const Y=m=>(m+TOP+OP)/L*S;for(const k of[-1,1])for(let q=0;q<5;q++){const w=S/5,a=Y(k*(TOP+OP-.25)),b=Y(k*(TOP+.35));g.fillStyle='rgba(222,220,208,.9)';g.fillRect(q*w+w*.24,Math.min(a,b),w*.52,Math.abs(b-a))}
  for(let i=0;i<5200;i++){g.fillStyle=`rgba(58,56,52,${.2+r()*.55})`;g.fillRect(r()*S,r()*S,1+r()*5,1+r()*9)}
  for(const x of[.27,.73]){const G=g.createLinearGradient((x-.13)*S,0,(x+.13)*S,0);G.addColorStop(0,'rgba(20,19,18,0)');G.addColorStop(.5,'rgba(20,19,18,.42)');G.addColorStop(1,'rgba(20,19,18,0)');g.fillStyle=G;g.fillRect((x-.13)*S,0,.26*S,S)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const mat=new T.MeshStandardMaterial({map:t,roughness:.92,envMapIntensity:.8,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  for(const d of D){const p=[],u=[],ix=[],nl=16,na=44,W=d.W+.1;for(let j=0;j<=na;j++)for(let i=0;i<=nl;i++){const a=(j/na-.5)*L,f=i/nl*2-1,l=Math.sign(f)*(1-(1-Math.abs(f))**1.6)*W,x=d.x+d.fx*a-d.fz*l,z=d.z+d.fz*a+d.fx*l,rand=j===0||j===na||i===0||i===nl;p.push(x,track.ground(x,z,d.i)+bult(d,x,z)+(rand?-.03:.02),z);u.push((l/W+1)/2,j/na)}
    for(let j=0;j<na;j++)for(let i=0;i<nl;i++){const a=j*(nl+1)+i;ix.push(a,a+nl+1,a+1,a+1,a+nl+1,a+nl+2)}
    const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);G.computeVertexNormals();if(G.attributes.normal.getY(0)<0){const n=G.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1;for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];G.setIndex(ix)}
    const m=new T.Mesh(G,mat);m.receiveShadow=true;m.renderOrder=4;m.name='drempel';out.push(m)}
  return out}
