// Cockpit van de Boerenschrik: een echte kuip onder de gordellijn met vloer, voetenbak, stoelen, dashboard, deurpanelen en hemel, zodat inzittenden nergens doorheen steken.
export const KUIP = { vloer: 1.70, voor: .95, achter: -.79, zij: .80 };
export function maakCabine(T, { B, BELT, DX, LICHT }) {
  const { zet, prof, doos, buis, pijp } = B, PI = Math.PI, Z = KUIP, DO = '#232528', MI = '#33363a', TAN = '#7a5532', ZI = '#b9bcbf', ZW = '#101113', H = BELT - Z.vloer, my = Z.vloer + H / 2;
  // kuip: vloer, schuine voetplaat, schot, achterwand, zijwanden en de randen eromheen
  doos('mat', 0, Z.vloer - .015, .04, 1.64, .03, 1.66, MI); doos('mat', 0, 1.755, .915, 1.64, .02, .14, MI, -.78); doos('mat', 0, 2.05, .945, 1.64, .52, .02, DO); doos('mat', 0, 2.06, Z.achter, 1.64, .76, .03, DO);
  doos('lak', 0, BELT - .012, .915, 1.83, .024, .09, '#fff'); doos('lak', 0, BELT - .012, -.835, 1.83, .024, .07, '#fff');
  for (const s of [1, -1]) {
    doos('mat', s * .81, my, .08, .03, H, 1.74, DO); doos('mat', s * .865, BELT, .04, .13, .022, 1.72, '#1b1c1e');
    // deurpaneel: bekleding, armsteun, hendel, raamslinger, luidspreker en kaartenvak
    doos('mat', s * .791, 2.11, .02, .012, .22, 1.0, TAN); for (let k = 0; k < 9; k++) doos('mat', s * .784, 2.11, -.42 + k * .11, .006, .21, .008, '#4d3520'); doos('mat', s * .768, 2.225, -.08, .06, .05, .46, ZW); doos('chroom', s * .775, 2.265, .30, .02, .022, .12, ZI);
    buis('chroom', [s * .79, 1.95, .16], [s * .765, 1.95, .16], .02, ZI); buis('chroom', [s * .767, 1.95, .16], [s * .767, 2.01, .22], .008, ZI); zet('mat', new T.SphereGeometry(.016, 10, 8).translate(s * .757, 2.01, .22), ZW);
    zet('mat', new T.CylinderGeometry(.085, .085, .014, 24).rotateZ(PI / 2).translate(s * .79, 1.87, .52), ZW); zet('chroom', new T.TorusGeometry(.086, .006, 6, 24).rotateY(PI / 2).translate(s * .782, 1.87, .52), ZI); doos('mat', s * .782, 1.80, -.12, .03, .13, .5, '#1a1b1d');
    // binnenkooi langs het achterschot
    pijp('staal', [[s * .73, Z.vloer, -.725], [s * .73, 2.3, -.725], [s * .63, 2.70, -.70], [s * .5, 2.765, -.69], [0, 2.77, -.69]], .021, '#d8d3c4', 26); doos('staal', s * .73, Z.vloer + .006, -.725, .1, .012, .08, '#5b5e60');
    // rubbermat met ribbels
    doos('mat', s * DX, Z.vloer + .005, .42, .52, .01, .62, ZW); for (let k = 0; k < 9; k++) doos('mat', s * DX, Z.vloer + .012, .16 + k * .065, .48, .006, .02, '#1d1e20');
  }
  // stoelen: kuip met zijsteunen, geruite baan en bies
  const P = [[.19, 1.915], [.10, 1.905], [-.09, 1.865], [-.28, 1.845], [-.405, 1.895], [-.465, 2.04], [-.505, 2.24], [-.54, 2.42], [-.56, 2.54], [-.572, 2.66]], rug = d => [...P, ...P.map(([z, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], q = b[1] - a[1], l = Math.hypot(x, q); return [z + q / l * -d, y + x / l * d]; }).reverse()];
  for (const [x, dz] of [[DX, .075], [-DX, 0]]) {
    const v = L => L.map(([z, y]) => [z + dz, y]), laag = L => L.map(([z, y]) => [z, y]);
    prof('mat', v(rug(.06)), .40, x, ZW, .012); prof('mat', v(laag(rug(.012)).map(([z, y], i) => i < P.length ? [z + .006, y + .004] : [z, y])), .22, x, TAN, .003);
    // zijsteunen: opstaande wangen langs zitting en rug
    for (const s of [1, -1]) { pijp('mat', P.slice(0, 5).map(([z, y]) => [x + s * .215, y + .025, z + dz]), .036, DO, 16); pijp('mat', P.slice(4, 8).map(([z, y]) => [x + s * .215, y, z + dz + .03]), .038, DO, 16); doos('staal', x + s * .17, 1.765, -.1 + dz, .03, .13, .44, '#45484b'); }
    doos('mat', x, 2.62, -.535 + dz, .25, .13, .05, ZW, .1);
  }
  // middenconsole met pook en handrem; het voetstuk erachter draagt de koelkast
  doos('mat', 0, 1.775, .26, .22, .15, .62, DO); doos('mat', 0, 1.853, .26, .19, .008, .58, ZW); buis('chroom', [0, 1.85, .30], [.03, 2.12, .24], .011, ZI); zet('mat', new T.SphereGeometry(.032, 16, 12).translate(.03, 2.135, .237), '#b01d12'); zet('mat', new T.CylinderGeometry(.02, .055, .05, 16).translate(0, 1.875, .30), ZW);
  buis('staal', [.07, 1.86, .06], [.07, 1.98, .2], .012, '#7d8083'); buis('mat', [.07, 1.95, .165], [.07, 2.01, .235], .018, ZW);
  doos('mat', 0, (Z.vloer + 2.035) / 2, -.585, .40, 2.035 - Z.vloer, .33, DO); doos('staal', 0, 2.037, -.585, .42, .01, .35, '#5b5e60');
  // dashboard: kap, bekleding, handgreep, radio, schakelaars, roosters, handschoenvak
  prof('mat', [[.95, 2.10], [.95, 2.325], [.84, 2.345], [.60, 2.36], [.52, 2.33], [.50, 2.26], [.56, 2.12]], 1.62, 0, '#191a1c', .012);
  doos('mat', 0, 2.225, .512, 1.58, .055, .012, TAN, -.25); doos('mat', -DX, 2.17, .525, .40, .008, .012, ZW); buis('chroom', [-DX - .15, 2.30, .482], [-DX + .15, 2.30, .482], .011, ZI); for (const s of [1, -1]) buis('chroom', [-DX + s * .15, 2.30, .482], [-DX + s * .15, 2.30, .54], .011, ZI);
  doos('mat', 0, 2.285, .498, .20, .06, .02, ZW); doos('lamp', 0, 2.292, .4875, .09, .02, .002); for (const s of [1, -1]) buis('chroom', [s * .078, 2.285, .492], [s * .078, 2.285, .474], .014, ZI);
  for (let k = 0; k < 5; k++) { const x = -.08 + k * .04; buis('chroom', [x, 2.225, .51], [x, 2.235, .478], .005, ZI); } for (const x of [.17, -.17, .74, -.74]) { zet('mat', new T.CylinderGeometry(.036, .036, .02, 20).rotateX(PI / 2).translate(x, 2.285, .502), ZW); zet('chroom', new T.TorusGeometry(.037, .005, 6, 20).translate(x, 2.285, .49), ZI); }
  // pedalen en stuurkolom
  for (const [x, b] of [[-.1, .06], [0, .06], [.11, .045]]) { buis('staal', [DX - x, 2.1, .84], [DX - x, 1.86, .80], .009, '#7d8083'); doos('staal', DX - x, 1.84, .79, b, .085, .014, ZI, .5); }
  buis('mat', [DX, 2.29, .37], [DX, 2.15, .60], .028, ZW);
  // hemel, zonnekleppen en blusser
  doos('mat', 0, 2.788, -.20, 1.42, .012, .98, '#4a4640'); for (const x of [DX, -DX]) doos('mat', x, 2.768, .20, .42, .014, .13, '#2a2825', .12); doos('mat', 0, 2.75, .25, .19, .05, .02, ZW); doos('chroom', 0, 2.75, .239, .175, .038, .002, ZI);
  zet('lak', new T.CapsuleGeometry(.042, .2, 4, 14).rotateX(PI / 2).translate(-.17, 1.76, .78), '#fff');

  /* ---- klokken: getekende wijzerplaten, echte wijzers ---- */
  const k = document.createElement('canvas'); k.width = 1024; k.height = 384; const q = k.getContext('2d'); q.fillStyle = '#0c0d0e'; q.fillRect(0, 0, 1024, 384);
  const klok = (x, y, r, n, st, rood, t, f) => { q.fillStyle = '#efe9d8'; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.lineWidth = 10; q.strokeStyle = '#9a9c9e'; q.stroke(); for (let i = 0; i <= n * st; i++) { const h = PI * .75 + i / (n * st) * PI * 1.5, g = i % st === 0, c = Math.cos(h), s = Math.sin(h); q.strokeStyle = i / st >= rood ? '#c3190f' : '#141414'; q.lineWidth = g ? 6 : 2.5; q.beginPath(); q.moveTo(x + c * r * .92, y + s * r * .92); q.lineTo(x + c * r * (g ? .76 : .84), y + s * r * (g ? .76 : .84)); q.stroke(); if (g) { q.fillStyle = '#141414'; q.font = `bold ${r * .19 | 0}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(f(i / st), x + c * r * .6, y + s * r * .6); } } q.fillStyle = '#444'; q.font = `${r * .15 | 0}px Arial`; q.fillText(t, x, y + r * .42); };
  klok(300, 192, 168, 7, 2, 9, 'km/u', i => i * 20); klok(700, 192, 168, 8, 2, 6.5, 'x1000', i => i); klok(930, 96, 78, 4, 2, 3, 'temp', i => ['K', '', '', '', 'H'][i]); klok(930, 288, 78, 4, 2, 9, 'olie', i => i * 2); klok(75, 192, 66, 4, 2, 9, 'peut', i => ['L', '', '½', '', 'V'][i]);
  const tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const bord = new T.Group; bord.position.set(DX, 2.425, .575); bord.rotation.set(.42, PI, 0, 'YXZ');
  const W = .44, HH = .165, vlak = new T.Mesh(new T.PlaneGeometry(W, HH), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#fff', emissiveIntensity: .22, roughness: .5 })); bord.add(vlak);
  const huis = new T.Mesh(new T.BoxGeometry(W + .03, HH + .03, .05).translate(0, 0, -.027), new T.MeshStandardMaterial({ color: ZW, roughness: .7 })); huis.castShadow = true; bord.add(huis);
  const nm = new T.MeshStandardMaterial({ color: '#d8230f', emissive: '#d8230f', emissiveIntensity: .35 }), naald = (x, y, r) => { const n = new T.Mesh(new T.BoxGeometry(r, .0035, .002).translate(r * .38, 0, 0), nm); n.position.set((x / 1024 - .5) * W, (.5 - y / 384) * HH, .004); bord.add(n); return n; }, S = W / 1024, zetN = (n, f) => { n.rotation.z = -(PI * .75 + Math.min(1.02, Math.max(0, f)) * PI * 1.5); };
  const nV = naald(300, 192, 150 * S), nT = naald(700, 192, 150 * S); zetN(naald(930, 96, 70 * S), .5); zetN(naald(930, 288, 70 * S), .6); zetN(naald(75, 192, 60 * S), .7); let toer = .1;
  return { groep: bord, update(v, spin, dt) { const a = Math.abs(v) * 3.6; zetN(nV, a / 140); const w = .1 + (a % 38) / 38 * .5 * Math.min(1, a / 12) + Math.min(.3, (spin || 0) * .4); toer += (w - toer) * Math.min(1, dt * 7); zetN(nT, toer); } };
}
