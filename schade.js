// Zichtbare schade: deuken op de plek van de klap, kapotte lampen, vuil langs de krassen en barsten in de voorruit.
import * as T from 'three';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export function makeSchade(car){
  const M=[];car.group.traverse(m=>{if(!m.isMesh||!m.name.startsWith('vast:'))return;const k=m.name.slice(5);if(['flock','carbon','cloth','cage','panel','imetal','dust','shiny','plaat','spiegel'].includes(k))return;const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;if(k==='paint'){m.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3));m.material.vertexColors=true;m.material.needsUpdate=true}
    M.push({k,m,p,n,p0:p.array.slice(),n0:n.array.slice(),c:k==='paint'?m.geometry.attributes.color:null})});
  // barsten op een doorzichtig vlak net binnen de voorruit
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
  const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute([.6,.945,.9,-.6,.945,.9,-.52,1.285,.27,.52,1.285,.27],3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3]);
  const ruit=new T.Mesh(q,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:T.DoubleSide}));ruit.name='barsten';ruit.renderOrder=6;ruit.visible=false;car.eye.parent.add(ruit);
  const licht=M.filter(o=>o.k==='beam').map(o=>[o.m.material,o.m.material.emissiveIntensity]);let sterren=0,vuil=false,lamp=1;
  const ruis=(x,y,z)=>Math.sin(x*21+y*33)*Math.sin(z*25-y*17)*.6+Math.sin(x*47-z*39+y*29)*.4;
  function ster(x,y,R){sterren++;ruit.visible=true;const n=9+Math.random()*6|0;g.lineCap='round';const pt=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d*.9],str=[];
    for(let i=0;i<n;i++){let a=i/n*6.283+Math.random()*.4,d=4,L=R*(.45+Math.random()*.75),P=[pt(a,d)];while(d<L){d+=10+Math.random()*22;a+=(Math.random()-.5)*.16;P.push(pt(a,d))}str.push(P);for(const[w,c]of[[3.4,'rgba(20,28,26,.35)'],[1.5,'rgba(236,244,240,.8)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();P.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}}
    g.strokeStyle='rgba(230,240,236,.6)';g.lineWidth=1.2;for(let j=1;j<4;j++)for(let i=0;i<n;i++){const A=str[i][j],B=str[(i+1)%n][j];if(A&&B&&Math.random()<.8){g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}}
    const v=g.createRadialGradient(x,y,1,x,y,16);v.addColorStop(0,'rgba(240,246,244,.85)');v.addColorStop(1,'rgba(230,240,236,0)');g.fillStyle=v;g.beginPath();g.arc(x,y,16,0,7);g.fill();tx.needsUpdate=true}
  // (lx,lz) = plek van de klap op de auto, k = kracht 0..1
  function deuk(lx,lz,k){vuil=true;const l=Math.hypot(lx,lz)||1,X=cl(lx,-.86,.86),Z=cl(lz,-2.25,2.25),front=Math.abs(lz)>Math.abs(lx)*1.7,nx=front?-lx/l*.35:-Math.sign(lx),nz=front?-Math.sign(lz):-lz/l*.3,R=.42+k*.55,D=.035+k*.2,py=.62;
    for(const o of M){const a=o.p.array,b=o.p0,n=o.n.array,c=o.c?.array;let raak=false;for(let i=0;i<a.length;i+=3){const x=b[i],y=b[i+1],z=b[i+2],dx=x-X,dz=z-Z,dy=(y-py)*.85,d2=(dx*dx+dy*dy+dz*dz)/(R*R);if(d2>=1)continue;
        const cab=Math.abs(x)<.66&&z>-1.3&&z<1.0&&y>.3;if(cab)continue;// binnenruimte blijft heel
        const w=(1-d2)**2,f=ruis(x,y,z),D2=D*w*(1+f*.55),ox=a[i]-x,oy=a[i+1]-y,oz=a[i+2]-z,rem=Math.max(0,1-Math.hypot(ox,oy,oz)/.3);a[i]+=nx*D2*rem;a[i+1]+=(f*.35-.12)*D2*rem;a[i+2]+=nz*D2*rem;
        const j=w*Math.min(1,.35+k),jx=n[i]+ruis(y,z,x)*j*.9,jy=n[i+1]+ruis(z,x,y)*j*.9,jz=n[i+2]+f*j*.9,h=Math.hypot(jx,jy,jz)||1;n[i]=jx/h;n[i+1]=jy/h;n[i+2]=jz/h;
        if(c){const s=1-w*(.35+k*.45)*(.55+.45*Math.sin(y*90+f*4));c[i]=Math.max(.16,c[i]*s);c[i+1]=Math.max(.15,c[i+1]*s);c[i+2]=Math.max(.14,c[i+2]*s)}raak=true}
      if(raak){o.p.needsUpdate=o.n.needsUpdate=true;if(o.c)o.c.needsUpdate=true}}
    if(front&&lz>0&&k>.3){lamp=Math.max(0,lamp-k*.8);for(const[m,e]of licht)m.emissiveIntensity=e*lamp*lamp}
    if(k>.42&&lz>0&&sterren<6)ster(512-lx*620+(Math.random()-.5)*160,150+Math.random()*230,120+k*330)}
  function heel(){if(vuil)for(const o of M){o.p.array.set(o.p0);o.n.array.set(o.n0);o.p.needsUpdate=o.n.needsUpdate=true;if(o.c){o.c.array.fill(1);o.c.needsUpdate=true}}vuil=false;lamp=1;for(const[m,e]of licht)m.emissiveIntensity=e;if(sterren){g.clearRect(0,0,1024,512);tx.needsUpdate=true}sterren=0;ruit.visible=false}
  return{deuk,heel,ster:lx=>{if(sterren<6)ster(cl(512-lx*700,120,900),140+Math.random()*200,130+Math.random()*120)},get sterren(){return sterren}}}
