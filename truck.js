// Monstertruck 'Boerenschrik' (eigen ontwerp, geen bestaand merk of bestaande truck): hoekige pick-up op manshoge banden.
// Zelfde assen als car.js: neus +z, links +x, omhoog +y, oorsprong op de grond midden tussen de assen. Wordt pas geladen als iemand hem kiest.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LICHT } from './licht.js';
import { maakCabine } from './truck-cabine.js';
const PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = n => LICHT ? Math.max(8, n * .55 | 0) : n;
export const NAAM = 'BOERENSCHRIK', MAAT = { R: .84, W: .62, SB: 1.17, VA: 1.55, AA: 1.5 };
export const LAKKEN = [{ id: 'rood', name: 'tractorrood', k: '#a3140c', b: '#ffc21a' }, { id: 'groen', name: 'gifgroen', k: '#2f7d12', b: '#f4f1e4' }, { id: 'blauw', name: 'diepblauw', k: '#0c2f86', b: '#ff8a1c' }, { id: 'zwart', name: 'nachtzwart', k: '#101114', b: '#e33a1c' }];
const ONDER = 1.56, BELT = 2.3, DAK = 2.86;

export function bouwTruck() {
  const group = new T.Group(); group.name = 'truck';
  const M = {
    lak: new T.MeshPhysicalMaterial({ color: LAKKEN[0].k, vertexColors: true, roughness: .34, metalness: .1, clearcoat: 1, clearcoatRoughness: .06 }),
    mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .1 }),
    staal: new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .75 }),
    chroom: new T.MeshStandardMaterial({ vertexColors: true, roughness: .13, metalness: 1, envMapIntensity: 1.25 }),
    rubber: new T.MeshStandardMaterial({ vertexColors: true, roughness: .93 }),
    glas: new T.MeshPhysicalMaterial({ color: '#1a2322', roughness: .04, metalness: 0, transparent: true, opacity: .42, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false }),
    lamp: new T.MeshStandardMaterial({ color: '#fff7e2', emissive: '#ffe2a8', emissiveIntensity: 1.6, roughness: .2 }),
    achter: new T.MeshStandardMaterial({ color: '#5a0705', emissive: '#ff1a08', emissiveIntensity: .7, roughness: .25 }),
  };
  // verzamelaar per materiaal
  const bak = () => {
    const per = {}, kl = new T.Color, o = {};
    o.zet = (m, g, c = '#fff', smal = 0) => {
      g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); kl.set(c);
      const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3);
      if (smal) { for (let i = 0; i < n; i++) p.setX(i, p.getX(i) * (1 - .2 * cl((p.getY(i) - BELT) / (DAK - BELT)))); }// cabine loopt naar boven toe smaller uit
      for (let i = 0; i < n; i++) { const v = m === 'mat' || m === 'lak' ? 1 - .16 * cl((1.9 - p.getY(i)) / .5) : 1; a.set([kl.r * v, kl.g * v, kl.b * v], i * 3); }
      g.setAttribute('color', new T.BufferAttribute(a, 3)); (per[m] ||= []).push(g);
    };
    o.prof = (m, P, w, x, c, b = .02, smal = 0, dicht) => { const s = new T.Shape(P.map(p => new T.Vector2(...p))), d = Math.max(.002, w - 2 * b); let g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: LICHT ? 1 : 4, curveSegments: 10 }); g.rotateY(-PI / 2).translate(x + d / 2, 0, 0); if (dicht) { const u = g.attributes, h = []; for (let i = 0; i < u.position.count; i += 3) if (dicht([0, 1, 2].map(k => [u.position.getX(i + k), u.position.getY(i + k), u.position.getZ(i + k)]))) h.push(i, i + 1, i + 2); g = g.clone(); g.setIndex(h); } o.zet(m, g, c, smal); };
    o.doos = (m, x, y, z, a, b, d, c, rx = 0, ry = 0, rz = 0, smal = 0) => o.zet(m, new T.BoxGeometry(a, b, d).applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1))), c, smal);
    o.buis = (m, a, b, r, c, r2 = r, n = 14) => { const A = V(...a), D = V(...b).sub(A), l = D.length(); o.zet(m, new T.CylinderGeometry(r2, r, l, seg(n)).applyMatrix4(new T.Matrix4().compose(A.addScaledVector(D, .5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), D.normalize()), V(1, 1, 1))), c); };
    o.pijp = (m, P, r, c, n = 28) => o.zet(m, new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'), seg(n), r, LICHT ? 6 : 10), c);
    o.klaar = (ouder = new T.Group) => { for (const k in per) { const q = new T.Mesh(mergeGeometries(per[k]), M[k]); q.name = 'truck-' + k; q.castShadow = k !== 'glas'; q.receiveShadow = k !== 'glas'; ouder.add(q); } return ouder; };
    return o;
  };
  const { R, W, SB, VA, AA } = MAAT, DK = '#141516', GR = '#2a2c2e', ZI = '#b9bcbf', FRAME = '#d8d3c4';
  const boog = (z, y, r, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [z + Math.cos(t) * r, y + Math.sin(t) * r]; });

  /* ---- wiel: band met diep visgraatprofiel, dieplepelvelg met ring ---- */
  const wielG = (() => {
    const o = bak(), la = (m, P, c, n = 56) => o.zet(m, new T.LatheGeometry(P.map(p => new T.Vector2(...p)), seg(n)).rotateZ(-PI / 2), c), h = W / 2;// +x = buitenkant
    la('rubber', [[.40, -h + .05], [.44, -h + .01], [.56, -h - .02], [.68, -h - .005], [.755, -h + .05], [.775, -h + .12], [.785, 0], [.775, h - .12], [.755, h - .05], [.68, h + .005], [.56, h + .02], [.44, h - .01], [.40, h - .05]], '#1d1d1e', 64);
    for (const r of [.5, .63]) o.zet('rubber', new T.TorusGeometry(r, .008, 6, seg(64)).rotateY(PI / 2).translate(h + (r < .55 ? .012 : .008), 0, 0), '#262627');
    const N = LICHT ? 16 : 22; for (let k = 0; k < N; k++) for (const e of [-1, 1]) {
      const t = (k + (e > 0 ? .5 : 0)) / N * TAU, mt = new T.Matrix4().makeRotationX(t), q = (g, x, y, z, ry, c) => o.zet('rubber', g.applyMatrix4(mt.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)).multiply(new T.Matrix4().makeRotationY(ry))), c);
      q(new T.BoxGeometry(W * .52, .075, .085), e * W * .245, .803, 0, e * .52, '#232324'); q(new T.BoxGeometry(.05, .15, .085), e * (h - .012), .735, -.075, 0, '#202021');
    }
    la('chroom', [[.405, h - .06], [.425, h - .02], [.41, h + .012], [.385, h], [.37, h - .06], [.34, h - .2], [.2, h - .25], [.13, h - .22], [.13, h - .12], [0, h - .1]], '#d9dcdf', 56);
    la('mat', [[0, -h + .12], [.38, -h + .1], [.405, -h + .05]], DK, 32);
    for (let k = 0; k < 8; k++) { const t = k / 8 * TAU, c = Math.cos(t), s = Math.sin(t); o.zet('mat', new T.CylinderGeometry(.052, .052, .02, seg(16)).rotateZ(PI / 2).translate(h - .216, c * .272, s * .272), '#0a0a0b'); }
    for (let k = 0; k < 16; k++) { const t = k / 16 * TAU; o.zet('chroom', new T.CylinderGeometry(.011, .011, .02, 6).rotateZ(PI / 2).translate(h + .004, Math.cos(t) * .4, Math.sin(t) * .4), '#8f9396'); }
    return o;
  })();
  const wielBron = wielG.klaar(), wielen = [0, 1, 2, 3].map(i => { const st = new T.Group, sp = new T.Group, w = wielBron.clone(); if (i & 1) w.rotation.y = PI; sp.add(w); st.add(sp); group.add(st); return { st, sp }; });// lv, rv, la, ra

  /* ---- assen met planeetnaven, stuurstang en differentieel ---- */
  const assen = [VA, -AA].map(z => { const o = bak(); o.buis('staal', [-SB + .1, 0, 0], [SB - .1, 0, 0], .095, GR); o.zet('staal', new T.SphereGeometry(.21, seg(22), seg(16)), '#33363a'); o.buis('staal', [0, 0, 0], [0, .03, z > 0 ? -.34 : .34], .1, GR, .06); for (const s of [1, -1]) { o.buis('staal', [s * (SB - .34), 0, 0], [s * (SB - .2), 0, 0], .19, '#3a3d40'); o.doos('staal', s * .55, .11, 0, .1, .1, .2, '#5b5e60'); } o.buis('chroom', [-SB + .3, .05, z > 0 ? .24 : -.24], [SB - .3, .05, z > 0 ? .24 : -.24], .026, ZI); const g = o.klaar(); group.add(g); return g; });

  /* ---- schokdempers en bandlussen: eenheidslengte langs y, elk beeld opgespannen ---- */
  const veerG = (() => { const o = bak(); o.buis('chroom', [0, 0, 0], [0, .55, 0], .024, ZI); o.buis('mat', [0, .45, 0], [0, 1, 0], .045, '#c9a21a'); const P = []; for (let k = 0; k <= 90; k++) { const t = k / 90; P.push([Math.cos(t * TAU * 7) * .068, .1 + t * .8, Math.sin(t * TAU * 7) * .068]); } o.pijp('lak', P, .0125, '#fff', LICHT ? 90 : 170); return o.klaar(); })(), veren = [];
  for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const g = veerG.clone(), s = i & 1 ? -1 : 1, z = i < 2 ? VA : -AA; g.userData = { i, boven: V(s * .52, 1.62, z + e * .42), as: s * .6, e: e * .13, z }; group.add(g); veren.push(g); }

  /* ---- frame, aandrijving, carrosserie ---- */
  const B = bak(), { zet, prof, doos, buis, pijp } = B;
  for (const s of [1, -1]) {
    pijp('staal', [[s * .5, 1.5, 2.3], [s * .5, 1.36, 1.2], [s * .5, 1.12, .5], [s * .5, 1.1, -.4], [s * .5, 1.36, -1.2], [s * .5, 1.5, -2.35]], .048, FRAME, 40);
    pijp('staal', [[s * .5, 1.62, 2.2], [s * .5, 1.62, 0], [s * .5, 1.62, -2.3]], .042, FRAME, 20);
    for (const [a, b] of [[1.55, .5], [.5, .05], [-.4, .05], [-1.5, -.4], [2.25, 1.55], [-2.3, -1.5]]) { const lo = z => Math.abs(z) > 1.4 ? 1.44 : Math.abs(z) > .6 ? 1.2 : 1.1; buis('staal', [s * .5, lo(a), a], [s * .5, 1.62, b], .028, FRAME); }
    for (const [z, d] of [[VA, -1], [-AA, 1]]) for (const h of [.02, .12]) buis('staal', [s * .5, 1.14 + h, z + d * 1.15], [s * .5, 1.02 + h, z + d * .95], .04, FRAME);
  }
  for (const z of [2.25, .5, -.4, -2.3]) { const y = Math.abs(z) > 1 ? 1.5 : 1.1; buis('staal', [-.5, y, z], [.5, y, z], .042, FRAME); }
  doos('staal', 0, 1.2, .05, .4, .32, .62, GR); buis('staal', [0, 1.12, .3], [0, .95, VA - .35], .055, ZI); buis('staal', [0, 1.12, -.2], [0, .95, -AA + .35], .055, ZI);// tussenbak en aandrijfassen
  // onderkant en binnenwerk, zodat je niet door de wielkasten heen kijkt
  doos('mat', 0, 1.88, 1.69, 1.16, .62, 1.42, '#0d0e0f'); doos('mat', 0, 1.88, -1.67, 1.16, .55, 1.66, '#0d0e0f'); doos('mat', 0, 1.6, 0, 1.7, .06, 1.4, '#0d0e0f');
  const RK = 1.0, YK = .98, hoek = Math.asin((ONDER - YK) / RK), kast = z => boog(z, YK, RK, PI - hoek, hoek);
  // zijaanzicht, van voorbumper over de motorkap naar de laadbak en onderlangs met de wielkasten terug
  const lijf = [[2.5, ONDER], [2.55, 1.66], [2.55, 2.1], [2.47, 2.2], [2.3, 2.235], [.95, BELT], [-.86, BELT], [-.9, 2.25], [-2.56, 2.25], [-2.6, 2.2], [-2.6, ONDER], ...kast(-AA), ...kast(VA)];
  // het vlak tussen kap en laadbak blijft open: daar zit de kuip van de cabine
  prof('lak', lijf, 1.94, 0, '#fff', .055, 0, p => !(p.every(q => q[1] > BELT - .002) && Math.max(...p.map(q => q[2])) - Math.min(...p.map(q => q[2])) > 1));
  // kaplijnen, laadbak, naden
  prof('lak', [[2.36, 2.2], [2.36, 2.255], [.98, 2.335], [.98, 2.27]], 1.18, 0, '#fff', .02);
  doos('mat', 0, 2.262, -1.74, 1.62, .02, 1.54, '#101112'); for (const s of [1, -1]) doos('mat', s * .905, 2.268, -1.74, .1, .03, 1.66, DK); for (let k = 0; k < 9; k++) doos('mat', 0, 2.275, -1.05 - k * .172, 1.58, .012, .05, '#1c1d1f');
  for (const s of [1, -1]) {
    for (const z of [.86, -.2 - .62]) doos('mat', s * .971, 1.95, z, .004, .66, .012, '#070707'); doos('mat', s * .971, 1.64, .02, .004, .012, 1.68, '#070707'); doos('chroom', s * .984, 2.14, -.62, .03, .035, .16, ZI);
    // verbrede spatborden
    for (const z of [VA, -AA]) prof('mat', [...boog(z, YK, RK + .075, PI - hoek + .02, hoek - .02), ...boog(z, YK, RK - .012, hoek, PI - hoek)], .16, s * 1.0, DK, .015);
    // spiegel
    buis('mat', [s * .93, 2.36, .66], [s * 1.12, 2.46, .7], .014, DK); doos('mat', s * 1.16, 2.5, .7, .16, .2, .06, DK); doos('chroom', s * 1.16, 2.5, .668, .13, .17, .004, ZI);
  }
  // neus: grille, koplampen, bumper, sleepogen
  doos('mat', 0, 1.99, 2.548, 1.2, .3, .03, '#08090a'); for (let k = 0; k < 6; k++) doos('chroom', 0, 1.875 + k * .046, 2.566, 1.18, .013, .016, ZI); for (const x of [-.6, .6]) doos('chroom', x, 1.99, 2.56, .02, .32, .03, ZI);
  for (const s of [1, -1]) { doos('chroom', s * .77, 1.99, 2.548, .3, .3, .03, ZI); zet('lamp', new T.CylinderGeometry(.105, .105, .03, seg(28)).rotateX(PI / 2).translate(s * .77, 1.99, 2.57), '#fff'); zet('chroom', new T.TorusGeometry(.112, .014, 8, seg(28)).translate(s * .77, 1.99, 2.58), ZI); doos('achter', s * .84, 1.98, -2.6, .14, .34, .03); }
  prof('chroom', [[2.5, 1.5], [2.68, 1.52], [2.74, 1.6], [2.74, 1.72], [2.66, 1.78], [2.5, 1.78]], 2.02, 0, '#c7cacc', .03); prof('chroom', [[-2.74, 1.52], [-2.55, 1.5], [-2.55, 1.72], [-2.74, 1.7]], 1.98, 0, '#c7cacc', .025); for (const s of [1, -1]) zet('mat', new T.TorusGeometry(.05, .017, 8, 16).rotateY(PI / 2).translate(s * .4, 1.56, 2.78), '#c22');
  doos('lak', 0, 1.97, -2.612, 1.44, .42, .02, '#fff');
  // cabine: dak, stijlen, achterwand
  prof('lak', [[.34, 2.80], [.30, DAK], [.12, 2.89], [-.62, 2.89], [-.74, DAK], [-.76, 2.80]], 1.84, 0, '#fff', .03, 1);
  for (const s of [1, -1]) { const st = (a, b, w) => { const A = V(s * .9, BELT - .02, a), D = V(s * .9, 2.83, b), l = D.distanceTo(A); doos('lak', s * .9, (A.y + D.y) / 2, (a + b) / 2, .07, l, w, '#fff', Math.atan2(b - a, D.y - A.y), 0, 0, 1); }; st(.93, .33, .075); st(-.12, -.14, .045); st(-.82, -.72, .11); }
  doos('lak', 0, 2.36, -.82, 1.8, .14, .06, '#fff');
  // motor door de kap: blok, blower met riem, luchthapper met drie kleppen, spruitstukken
  { const o = bak(), { zet, prof, doos, buis, pijp } = o;
  doos('staal', 0, 2.38, 1.62, .46, .16, .74, '#3c3f42'); doos('chroom', 0, 2.52, 1.6, .34, .17, .62, '#cfd2d4'); for (let k = 0; k < 8; k++) doos('chroom', 0, 2.44 + k * .021, 1.6, .37, .007, .63, '#b8bbbe'); doos('mat', 0, 2.44, 1.97, .1, .3, .03, '#0b0b0b'); for (const y of [2.33, 2.54]) buis('chroom', [0, y, 1.93], [0, y, 2.0], .075, ZI);
  prof('lak', [[1.36, 2.61], [1.84, 2.61], [1.9, 2.66], [1.88, 2.79], [1.5, 2.77], [1.34, 2.68]], .44, 0, '#fff', .025); for (const x of [-.13, 0, .13]) zet('mat', new T.CylinderGeometry(.055, .055, .02, seg(20)).rotateX(PI / 2).translate(x, 2.71, 1.895), '#070707');
  for (const s of [1, -1]) for (let k = 0; k < 4; k++) { const z = 1.28 + k * .2; pijp('chroom', [[s * .22, 2.36, z], [s * .4, 2.42, z], [s * .56, 2.5, z - .05], [s * .66, 2.68, z - .12]], .031, '#cfc6b8', 14); }
  const mo = o.klaar(); mo.position.y = -.13; group.add(mo); }
  // rolbeugel met lampenrij, twee hoge uitlaten, reservewiel
  for (const s of [1, -1]) { pijp('staal', [[s * .74, 2.25, -1.02], [s * .72, 2.85, -1.0], [s * .62, 3.03, -1.0], [0, 3.05, -1.0]], .042, DK, 26); buis('staal', [s * .7, 2.9, -1.0], [s * .74, 2.27, -2.2], .036, DK); pijp('chroom', [[s * .84, 2.2, -.98], [s * .86, 2.7, -.98], [s * .86, 3.05, -.98], [s * .9, 3.2, -1.05]], .06, ZI, 20); zet('mat', new T.CylinderGeometry(.05, .05, .01, 14).rotateX(-.5).rotateZ(-s * .3).translate(s * .902, 3.2, -1.055), '#050505'); }
  for (let k = -2; k <= 2; k++) { zet('mat', new T.CylinderGeometry(.095, .07, .09, seg(22)).rotateX(PI / 2).translate(k * .235, 3.17, -.98), DK); zet('lamp', new T.CylinderGeometry(.08, .08, .012, seg(22)).rotateX(PI / 2).translate(k * .235, 3.17, -.932), '#fff'); }
  const DX = .47, cabine = maakCabine(T, { B, BELT, DX, LICHT }); group.add(cabine.groep);
  B.klaar(group);

  /* ---- ruiten: los, want van binnenuit laten we ze weg ---- */
  const G = bak(); { const vl = (P) => { const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); G.zet('glas', g, '#fff', 1); };
    vl([[-.88, BELT, .92], [.88, BELT, .92], [.88, 2.82, .34], [-.88, 2.82, .34]]); vl([[.88, 2.42, -.84], [-.88, 2.42, -.84], [-.88, 2.82, -.74], [.88, 2.82, -.74]]); for (const s of [1, -1]) vl([[s * .915, BELT, -.8], [s * .915, BELT, .88], [s * .915, 2.82, .32], [s * .915, 2.82, -.72]]); }
  const ruit = G.klaar(); group.add(ruit); for (const o of ruit.children) o.renderOrder = 3;

  /* ---- bestuurder en stuur ---- */
  const D = bak(), E = bak(); D.zet('mat', new T.SphereGeometry(.15, seg(28), seg(20)).scale(.92, 1.03, 1.08).translate(DX, 2.6, -.22), '#e9e4d4'); D.zet('chroom', new T.SphereGeometry(.153, 24, 14, PI * .16, PI * .68, PI * .36, PI * .24).scale(.93, 1.03, 1.09).translate(DX, 2.6, -.22), '#30343a'); D.doos('mat', DX, 2.6, -.22, .05, .322, .335, '#b01d12');
  D.zet('mat', new T.CapsuleGeometry(.19, .3, 6, seg(20)).scale(1.12, 1, .72).translate(DX, 2.2, -.26), '#1f3b63'); for (const s of [1, -1]) {
    // armen aan het stuur, benen in de voetenbak; die blijven ook vanuit de cockpit zichtbaar
    E.pijp('mat', [[DX + s * .2, 2.35, -.24], [DX + s * .25, 2.14, -.03], [DX + s * .175, 2.29, .31]], .05, '#1f3b63', 18); E.zet('mat', new T.SphereGeometry(.05, 14, 12).scale(.8, 1.05, 1).translate(DX + s * .17, 2.305, .345), '#161616'); D.pijp('mat', [[DX + s * .09, 2.40, -.17], [DX + s * .1, 2.28, -.105], [DX + s * .07, 2.05, -.11]], .02, '#c9701c', 14);
    E.pijp('mat', [[DX + s * .09, 1.965, -.24], [DX + s * .125, 2.0, .06], [DX + s * .135, 2.03, .30], [DX + s * .12, 1.93, .47], [DX + s * .1, 1.79, .62]], .068, '#1f3b63', 26); E.zet('mat', new T.CapsuleGeometry(.046, .15, 5, 14).rotateX(1.25).translate(DX + s * .1, 1.765, .70), '#17181a');
  }
  const man = D.klaar(), lijfje = E.klaar(); group.add(man, lijfje);
  const st = bak(); st.zet('mat', new T.TorusGeometry(.17, .016, 10, seg(36)), '#121212'); for (const a of [0, 2.1, 4.2]) st.buis('staal', [0, 0, 0], [Math.sin(a) * .165, -Math.cos(a) * .165, 0], .012, GR); st.zet('mat', new T.CylinderGeometry(.04, .04, .02, 16).rotateX(PI / 2), '#c22'); const stuurAs = new T.Group, stuur = st.klaar(); stuurAs.position.set(DX, 2.3, .36); stuurAs.rotation.x = .62; stuurAs.add(stuur); group.add(stuurAs);
  const eye = new T.Object3D; eye.position.set(DX, 2.715, -.2); group.add(eye); const bij = new T.Object3D; group.add(bij);

  /* ---- opdruk: vlammen en naam, per kant leesbaar ---- */
  const doek = document.createElement('canvas'); doek.width = 2048; doek.height = 320; const q = doek.getContext('2d'), tx = new T.CanvasTexture(doek); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const naamD = document.createElement('canvas'); naamD.width = 1024; naamD.height = 128; const nq = naamD.getContext('2d'), nt = new T.CanvasTexture(naamD); nt.colorSpace = T.SRGBColorSpace; nt.anisotropy = 8;
  const teken = L => {
    // hoogte 0..320 = 2.28..1.58 m; links = neus
    q.clearRect(0, 0, 2048, 320); const vlam = (k, s, a) => { q.fillStyle = k; q.globalAlpha = a; q.beginPath(); q.moveTo(-10, 0); const P = [[620, 40], [330, 84], [900, 120], [420, 160], [760, 205], [300, 240], [480, 290]]; let y0 = 0, x0 = 300 * s; q.lineTo(x0, 0); for (const [x, y] of P) { q.bezierCurveTo(x0 + 60 * s, y0 + 6, x * s - 160 * s, y - 8, x * s, y); q.bezierCurveTo(x * s - 200 * s, y + 6, x * s * .55, y + 8, x * s * .42, y + 18); x0 = x * s * .42; y0 = y + 18; } q.lineTo(-10, 330); q.closePath(); q.fill(); q.globalAlpha = 1; };
    vlam(L.b, 1.12, .95); vlam('#fff3c9', .74, .8);
    nq.clearRect(0, 0, 1024, 128); nq.font = 'italic 900 104px "Arial Black",Arial'; nq.textBaseline = 'middle'; nq.textAlign = 'center'; nq.lineWidth = 16; nq.lineJoin = 'round'; nq.strokeStyle = '#0b0b0c'; nq.strokeText(NAAM, 512, 68, 990); nq.fillStyle = L.b; nq.fillText(NAAM, 512, 68, 990);
    tx.needsUpdate = nt.needsUpdate = true;
  };
  const stick = (t, r) => new T.MeshPhysicalMaterial({ map: t, transparent: true, roughness: .34, clearcoat: 1, clearcoatRoughness: .06, polygonOffset: true, polygonOffsetFactor: -2, alphaTest: .02, ...r });
  // vlammen in de vorm van het zijpaneel, zodat ze netjes langs de wielkasten lopen
  const krimp = lijf.map(([z, y]) => new T.Vector2(cl(z, -2.55, 2.49), cl(y, ONDER + .06, BELT - .06))), sh = new T.ShapeGeometry(new T.Shape(krimp)), mV = stick(tx), mN = stick(nt);
  for (const s of [1, -1]) {
    const g = sh.clone(), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i); uv.setXY(i, (2.5 - z) / 5.05, (y - ONDER) / (BELT - ONDER)); p.setXYZ(i, s * .9725, y, z); } if (s > 0) { const I = g.index.array; for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; } g.computeVertexNormals(); const n0 = g.attributes.normal.getX(0); if (n0 * s < 0) { const I = g.index.array; for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.computeVertexNormals(); }
    const m = new T.Mesh(g, mV); m.receiveShadow = true; group.add(m); const n = new T.Mesh(new T.PlaneGeometry(1.5, .21), mN); n.position.set(s * .977, 1.98, .02); n.rotation.y = s * PI / 2; n.renderOrder = 1; group.add(n);
  }
  { const n = new T.Mesh(new T.PlaneGeometry(1.36, .19), mN); n.position.set(0, 1.97, -2.625); n.rotation.y = PI; group.add(n); }

  let rol = 0, rolE = 0; const a = V(0, 0, 0), b = V(0, 0, 0), op = V(0, 1, 0);
  // st: {speed, steer, achter, spin, cp:[4], blok}
  function update(s, dt) {
    rol += (s.speed + Math.sign(s.speed || 1) * (s.spin || 0) * 9) * dt / R; rolE += (s.blok ? 0 : s.speed + (s.spin || 0) * 9) * dt / R; rol %= TAU; rolE %= TAU;
    for (let i = 0; i < 4; i++) { const w = wielen[i], v = i < 2; w.st.position.set((i & 1 ? -1 : 1) * SB, R + s.cp[i], v ? VA : -AA); w.st.rotation.set(0, -(v ? s.steer : s.achter), 0); w.sp.rotation.x = v ? rol : rolE; }
    for (let k = 0; k < 2; k++) { const l = s.cp[k * 2], r = s.cp[k * 2 + 1], g = assen[k]; g.position.set(0, R + (l + r) / 2, k ? -AA : VA); g.rotation.z = Math.atan2(l - r, 2 * SB); }
    for (const g of veren) { const u = g.userData, k = u.i >> 1, t = u.as / SB, m = (s.cp[k * 2] + s.cp[k * 2 + 1]) / 2 + (s.cp[k * 2] - s.cp[k * 2 + 1]) / 2 * t; a.set(u.as, R + m + .1, u.z + u.e); b.copy(u.boven).sub(a); const L = b.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(op, b.normalize()); g.scale.set(1, L, 1); }
    stuur.rotation.z = -s.steer * 3.2; cabine.update(s.speed, s.spin, dt);
  }
  let look = LAKKEN[0]; const setLook = id => { look = LAKKEN.find(l => l.id === id) || LAKKEN[0]; M.lak.color.set(look.k); teken(look); }; setLook('rood'); update({ speed: 0, steer: 0, achter: 0, cp: [0, 0, 0, 0] }, 0);
  return { group, eye, eyeBij: eye, bij, hideInCockpit: [ruit, man], rijder: [man, lijfje], update, setLook, looks: LAKKEN.map(({ id, name }) => ({ id, name })), pijpen: [V(.9, 3.22, -1.06), V(-.9, 3.22, -1.06)] };
}
