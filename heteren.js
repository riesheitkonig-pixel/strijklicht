// Baan Dodewaard-Heteren (Betuwe): van de Kerkstraat over het viaduct, langs de Gesperdensestraat en de Hemmensestraat naar de Rijndijk en Heteren in.
// Kaart uit OpenStreetMap en PDOK (BGT, BAG, AHN, BRP, luchtfoto), gemaakt met gereedschap/heteren-haal.mjs en heteren-bouw.mjs.
const EIGEN={px:2.25,rand:1250,land:'heteren-land.json',lucht:'heteren-lucht.jpg',bodem:'heteren-bodem.webp',dorp:'heteren-dorp.json',straten:['Boelenhamsestraat','Gesperdensestraat','Hemmensestraat','Randwijkse Rijndijk','Onze Lieve Vrouwestraat','Zesmorgen','Kamperfoeliestraat','Kerklaan']};
const mix=(a,b,t)=>a+(b-a)*t;
// hoogtes: verschil met de buurman in stappen van 2 cm, als ingepakte 16-bits getallen
async function hoogtes(z,n){const r=Uint8Array.from(atob(z),c=>c.charCodeAt(0)),b=new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),nx=n.nx,cm=new Array(nx*n.nz);for(let i=0;i<cm.length;i++){const d=((b[i]|b[cm.length+i]<<8)<<16>>16)*2;cm[i]=d+(i%nx?cm[i-1]:i?cm[i-nx]:0)}return cm}
export const HETEREN={id:'heteren',naam:'Dodewaard-Heteren',sleutel:'@heteren',klaar:'Kaart van de Betuwe geladen',
  tekst:nat=>'Elf kilometer dwars door de Betuwe: over het viaduct bij Dodewaard, smalle landwegen langs de boomgaarden, de Rijndijk op en Heteren in, '+(nat?'in de stromende regen. Rem vroeg, stuur rustig en geef pas gas als de auto recht staat.':'met de lage zon in je ogen.'),
  async laad(){const{makeTrack}=await import('./track.js'),map=await(await fetch('./assets/heteren.json')).json();map.height.cm=await hoogtes(map.hoogte,map.height);delete map.hoogte;map.eigen=EIGEN;const track=makeTrack(map),{a,b,y}=map.brug;
    // het dek van het viaduct; de uiteinden lopen vloeiend over in de weg
    for(let i=a;i<=b;i++){const p=track.P[i],t=Math.min(1,Math.min(i-a,b-i)/8);p.brug=mix(track.base(p.x,p.z),y[i-a],t*t*(3-2*t))}return{map,track}},
  async wereld(o){const{track,map,THREE:T}=o,P=track.P,w=await(await import('./world.js')).buildWorld(o),{B}=await import('./world-build.js'),{a,b,pijler}=map.brug;
    // rijden op het dek: vanaf hier geeft de baan daar de hoogte van het viaduct
    const grond=track.ground,basis=track.base,dek=(x,z,h=-1)=>{const q=track.nearest(x,z,h);if(!q||!P[q.i].brug||Math.abs(q.lat)>q.W+1.15)return null;const n=q.al>0?1:-1,m=P[q.i+n];return m?.brug?mix(P[q.i].brug,m.brug,Math.min(1,Math.abs(q.al)/2)):P[q.i].brug};
    // beton, leuningen en spoor
    const X=new B,BET=[.43,.42,.39],STAAL=[.4,.43,.44],laag=(x,z)=>w.hoogte(x,z),pt=(i,l,u)=>[P[i].x-Math.cos(P[i].h)*l,P[i].brug+u,P[i].z+Math.sin(P[i].h)*l];
    for(let i=a;i<b;i++){const vrij=P[i].brug-laag(P[i].x,P[i].z)>1.1,W0=P[i].W+1.1,W1=P[i+1].W+1.1;if(!vrij)continue;const q=(A,c)=>X.poly(A,[[0,0],[1,0],[1,1],[0,1]],c);
      for(const s of[-1,1]){const u=[pt(i,s*W0,.2),pt(i+1,s*W1,.2),pt(i+1,s*W1,-1),pt(i,s*W0,-1)];q(s>0?u:u.reverse(),BET);const r=[pt(i,s*(W0-.32),.2),pt(i+1,s*(W1-.32),.2),pt(i+1,s*W1,.2),pt(i,s*W0,.2)];q(r,BET);const k=[pt(i,s*(W0-.32),.2),pt(i+1,s*(W1-.32),.2),pt(i+1,s*(W1-.32),-.1),pt(i,s*(W0-.32),-.1)];q(k,BET);
        for(const h of[.55,.85,1.15])X.cyl(pt(i,s*(W0-.12),h),pt(i+1,s*(W1-.12),h),.025,.025,5,STAAL);X.cyl(pt(i,s*(W0-.12),.1),pt(i,s*(W0-.12),1.17),.035,.035,6,STAAL);for(const t of[0,.5]){const e=pt(i,s*W0,0),f=pt(i+1,s*W1,0);w.solid(mix(e[0],f[0],t),mix(e[2],f[2],t),.2)}}
      q([pt(i,-W0,-1),pt(i+1,-W1,-1),pt(i+1,W1,-1),pt(i,W0,-1)],BET.map(v=>v*.6))}
    for(const g of pijler){const c=g.reduce((s,p)=>[s[0]+p[0]/g.length,s[1]+p[1]/g.length],[0,0]),q=track.nearest(...c);if(!q||!P[q.i].brug)continue;const h=P[q.i].h,t=P[q.i].brug-1,o=laag(...c)-.6;X.box([P[q.i].x,(t+o)/2,P[q.i].z],[-Math.cos(h)*(q.W+.5),0,Math.sin(h)*(q.W+.5)],[0,(t-o)/2,0],[Math.sin(h)*.45,0,Math.cos(h)*.45],BET)}
    const S=new B;for(const L of map.spoor)for(let i=1;i<L.length;i++){const[e,f]=[L[i-1],L[i]],l=Math.hypot(f[0]-e[0],f[1]-e[1]),n=Math.max(1,Math.round(l/12)),ux=(f[0]-e[0])/l,uz=(f[1]-e[1])/l;for(let k=0;k<n;k++){const A=[mix(e[0],f[0],k/n),mix(e[1],f[1],k/n)],Z=[mix(e[0],f[0],(k+1)/n),mix(e[1],f[1],(k+1)/n)],v=(p,s,u)=>[p[0]-uz*s,laag(p[0],p[1])+u,p[1]+ux*s];S.poly([v(A,1.9,.16),v(Z,1.9,.16),v(Z,-1.9,.16),v(A,-1.9,.16)],[[0,0],[1,0],[1,1],[0,1]],[.2,.18,.16]);for(const s of[-.72,.72])S.poly([v(A,s+.05,.3),v(Z,s+.05,.3),v(Z,s-.05,.3),v(A,s-.05,.3)],[[0,0],[1,0],[1,1],[0,1]],[.36,.33,.31])}}
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85,envMapIntensity:.8});for(const[g,s]of[[X,1],[S,0]]){const q=new T.Mesh(g.geo(T),m);q.castShadow=!!s;q.receiveShadow=true;o.scene.add(q)}
    track.ground=(x,z,h=-1)=>dek(x,z,h)??grond(x,z,h);track.base=(x,z)=>dek(x,z)??basis(x,z);for(let i=a;i<=b;i++)P[i].y=P[i].brug;return w}};
