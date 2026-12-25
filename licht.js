// Telefoonstand. Een telefoon heeft voor een webpagina maar een deel van het geheugen van een pc; het volle spel vraagt bijna 2 GB en dan sluit de browser de pagina.
// Hier dus: kleinere texturen, geen dubbele kopieen, en minder tegelijk. ?licht=1 zet hem aan op een pc, ?licht=0 uit op een telefoon.
const keus=self.document&&new URLSearchParams(location.search).get('licht');
export const LICHT=!!self.document&&(keus!==null?keus!=='0':matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=900);
export const MAX=1280;
// halve maat van ruwe beeldpunten (RGBA, een of meer lagen)
export function halveer(d,W,H,L=1){const w=W>>1,h=H>>1,o=new Uint8Array(w*h*4*L);for(let l=0,p=0;l<L;l++){const b=l*W*H*4;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=b+(y*2*W+x*2)*4,j=i+W*4;for(let k=0;k<4;k++)o[p++]=(d[i+k]+d[i+4+k]+d[j+k]+d[j+4+k]+2)>>2}}return{data:o,width:w,height:h}}
// Na het laden: alles staat op de videokaart, dus de grote tekenvellen en foto's in het gewone geheugen kunnen weg.
export function ruimOp(ren,scene,niet){const T=new Set,over=new Set;niet.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k in m)if(m[k]?.isTexture)over.add(m[k].image)});
  scene.traverse(o=>{for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]?.isTexture)T.add(m[k]);for(const k in m.uniforms||{}){const t=m.uniforms[k]?.value;if(t?.isTexture)T.add(t)}}});
  const B=new Set;for(const t of T){const i=t.image;if(t.isRenderTargetTexture||!i||!(i.width*i.height>=2**18)||over.has(i))continue;ren.initTexture(t);B.add(i)}
  for(const i of B){if(i.close)i.close();else if(i.getContext){i.width=i.height=1}}return B.size}
// vaste vormen van de wereld: zodra ze op de videokaart staan, hoeft de kopie in het gewone geheugen niet te blijven
export function vormenLos(root){const S=new Set;root.traverse(o=>{if(o.isInstancedMesh&&o.geometry)S.add(o.geometry)});const leeg=function(){this.array=null};root.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isInstancedMesh||!g||S.has(g)||!(g.attributes.position?.count>1500))return;S.add(g);g.boundingSphere||g.computeBoundingSphere();for(const a of[...Object.values(g.attributes),g.index])if(a&&a.isBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===35044)a.onUpload(leeg)})}
