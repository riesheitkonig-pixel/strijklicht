// Gemeten uiterlijk van de weg en de berm langs de Toldijk- en de Dollemansstraat-route. Bron: PDOK-luchtfoto (8 cm), BGT en NDW-verkeersborden; gemaakt met gereedschap/berm-*.mjs.
// *-berm.jpg: rechtgetrokken luchtfoto zonder schaduw, auto's en verf. berm.json / dollemansstraat-berm.json: borden, hekken, palen, inritten en verf als [punt, zijwaarts (+ = rechts), ...].
// per baan: bestanden, aantal rijen van 248 m in de foto, waar de foto ophoudt (m), het zandpad en het begin van de oprijlaan
const NIET=[1e6,1e6+1],BANEN={'':{n:2868,foto:'toldijk-berm.jpg',data:'berm.json',rijen:24,eind:[5630,5650],zand:[3034,3050,3682,3694],oprit:[5520,5532]},Dollemansstraat:{n:2500,foto:'dollemansstraat-berm.jpg',data:'dollemansstraat-berm.json',rijen:21,eind:[4896,4914],zand:[...NIET,...NIET],oprit:[4780,4790]}};
export async function laadBerm(T,map){const V=BANEN[map.naam||''];if(!V||map.route?.length!==V.n)return null;const u=p=>new URL(p,import.meta.url).href;
  try{const[foto,data]=await Promise.all([new T.TextureLoader().loadAsync(u('./assets/'+V.foto)),fetch(u('./assets/'+V.data)).then(r=>r.json())]);foto.userData=V;foto.flipY=false;foto.colorSpace=T.SRGBColorSpace;foto.anisotropy=8;foto.minFilter=T.LinearMipmapLinearFilter;
    const k=Uint8Array.from(atob(data.kaal),c=>c.charCodeAt(0));
    // kale of verharde plek naast de weg (i = wegpunt, l = zijwaarts, W = halve breedte): daar groeit geen gras
    const kaalOp=(i,l,W)=>{const q=Math.floor((Math.abs(l)-W-.1)/.75);return q>=0&&q<8&&!!(k[i*2+(l>0?1:0)]>>q&1)};
    return map.berm={...data,foto,kaalOp}}catch(e){console.warn('Bermgegevens ontbreken',e);return null}}
