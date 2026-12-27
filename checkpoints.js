// Checkpoints: afsnijden mag, als je maar door elke poort komt. De poorten zijn van licht, dus er valt niets tegenaan te botsen.
// Bij keuzewegen heeft een checkpoint op elke weg een poort; een ervan is genoeg.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export function maakCheckpoints(T,{track,start,fin,aantal=5}){
  const P=track.P,R=i=>track.rest?track.rest[i]:Math.max(0,fin-i)*2,tot=R(start),group=new T.Group,L=[];group.name='checkpoints';
  const maak=(i,k)=>{const p=P[i],B=p.W+4.5,H=4.2,g=new T.Group,vert=[],kl=[],vlak=(x0,x1,y0,y1,a0,a1)=>{for(const[x,y,a]of[[x0,y0,a0],[x1,y0,a0],[x1,y1,a1],[x0,y0,a0],[x1,y1,a1],[x0,y1,a1]]){vert.push(x,y,0);kl.push(1,1,1,a)}},gr=l=>track.ground(p.x-Math.cos(p.h)*l,p.z+Math.sin(p.h)*l,i)-p.y;
    for(const s of[-1,1]){const y=gr(-s*B);vlak(s*B-.09,s*B+.09,y,H,.95,.95);vlak(s*B,s*(B-1.5),y,H,.3,.02)}vlak(-B,B,H-.09,H+.09,.95,.95);
    const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(vert,3));e.setAttribute('color',new T.Float32BufferAttribute(kl,4));const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,color:'#ffb02e',toneMapped:false,fog:true}),q=new T.Mesh(e,m);q.renderOrder=4;g.add(q);
    const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='800 64px Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(k+1+' / '+aantal,128,50);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const b=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,color:'#ffb02e',toneMapped:false});for(const r of[0,Math.PI]){const n=new T.Mesh(new T.PlaneGeometry(2.6,.98),b);n.material.side=T.FrontSide;n.rotation.y=r;n.position.y=H+.75;n.renderOrder=4;g.add(n)}
    g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;group.add(g);return{i,k,g,m,b,B,x:p.x,z:p.z,s:Math.sin(p.h),c:Math.cos(p.h)}};
  for(let k=0;k<aantal;k++){const d=track.poorten?R(track.poorten[k]):tot*(1-(k+1)/(aantal+1)),S=track.strengen||[[start,fin]],w=[];for(const[a,b]of S)for(let i=Math.max(a,1);i<Math.min(b,fin);i++)if(R(i)>=d&&R(i+1)<d){let j=i;while(j>a&&P[j].gat)j--;w.push(maak(j,k));break}L.push({k,w,ok:false})}
  let vx=null,vz=0,gemeld=-1;const kleur=(q,op)=>{for(const w of q.w){w.m.color.set(op?'#7fe07a':'#ffb02e');w.b.color.set(op?'#7fe07a':'#ffb02e');w.m.opacity=w.b.opacity=op?.35:1}};
  const mis=i=>L.find(q=>!q.ok&&q.w.some(w=>R(i)<R(w.i)-24&&Math.abs(i-w.i)>12)&&R(i)<Math.min(...q.w.map(w=>R(w.i)))-24)||null;
  return{group,L,aantal,get n(){return L.filter(q=>q.ok).length},klaar:()=>L.every(q=>q.ok),open:()=>L.find(q=>!q.ok)||null,mis,
    reset(){vx=null;gemeld=-1;for(const q of L){q.ok=false;kleur(q,false)}},
    // geeft het nummer van een net gehaalde poort (1..), of 0
    stap(x,z){let uit=0;if(vx!==null&&Math.hypot(x-vx,z-vz)<8)for(const q of L){if(q.ok)continue;for(const w of q.w){const a=(vx-w.x)*w.s+(vz-w.z)*w.c,b=(x-w.x)*w.s+(z-w.z)*w.c;if(a*b>0||a===b)continue;const t=a/(a-b),l=(vx+(x-vx)*t-w.x)*w.c-(vz+(z-vz)*t-w.z)*w.s;if(Math.abs(l)<w.B+.6){q.ok=true;kleur(q,true);uit=q.k+1;break}}}vx=x;vz=z;return uit},
    verplaatst(){vx=null},
    // een keer per gemiste poort een melding
    meld(i){const q=mis(i);if(!q){gemeld=-1;return 0}if(gemeld===q.k)return 0;gemeld=q.k;return q.k+1},
    // waar je terugkomt als je een poort gemist hebt: vlak ervoor
    terug(i,x,z){const q=mis(i);if(!q)return i;const w=q.w.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b);return cl(w.i-14,start,fin)}}}
