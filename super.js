// Supercar 'Grasduvel' (eigen ontwerp, geen bestaand merk of bestaande auto): lage open middenmotor met brede heupen en een grote spoiler.
// Zelfde assen als car.js: neus +z, links +x, omhoog +y, oorsprong op de grond midden tussen de assen. Wordt pas geladen als iemand hem kiest.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LICHT } from './licht.js';
const PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, sq = x => x * x, seg = n => LICHT ? Math.max(8, n * .55 | 0) : n;
export const NAAM = 'GRASDUVEL', LAKKEN = [{ id: 'oranje', name: 'vlamoranje', k: '#e2470a', b: '#141516' }, { id: 'geel', name: 'koolzaadgeel', k: '#e8b400', b: '#141516' }, { id: 'groen', name: 'gifgroen', k: '#4fa60e', b: '#141516' }, { id: 'paars', name: 'nachtpaars', k: '#3c1370', b: '#e8b400' }, { id: 'wit', name: 'parelwit', k: '#e4e3dc', b: '#e2470a' }];
const AZ = 1.25, SB = .80, YA = .35, RA = .395, DX = .36, ZV = 2.2, ZA = -2.16, OP = { a: .62, b: -.68, x: .67 };
const tab = P => x => { if (x >= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x >= P[i][0]) { const a = P[Math.max(0, i - 2)], b = P[i - 1], c = P[i], d = P[Math.min(P.length - 1, i + 1)], h = c[0] - b[0], t = (x - b[0]) / h, m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * b[1] + (w - 2 * u + t) * m0 + (3 * u - 2 * w) * c[1] + (w - u) * m1; } return P[P.length - 1][1]; };
const breed = tab([[2.2, .84], [1.9, .93], [1.25, .975], [.7, .94], [0, .925], [-.6, .955], [-1.25, 1.02], [-1.8, .995], [-2.16, .95]]), schouder = tab([[2.2, .43], [2.0, .53], [1.7, .665], [1.25, .765], [.8, .755], [.3, .765], [-.3, .81], [-.8, .875], [-1.25, .915], [-1.7, .905], [-2.16, .865]]), midden = tab([[2.2, .43], [2.0, .485], [1.7, .56], [1.25, .665], [.9, .755], [.62, .80], [0, .83], [-.68, .87], [-1.2, .885], [-1.8, .875], [-2.16, .87]]);
const bult = z => .235 * ss(-1.85, -.7, z), rond = .075;
const zijX = (y, z) => { const h = schouder(z); return breed(z) - .20 * sq(Math.max(0, (y - .5) / .45)) - .10 * sq(Math.max(0, (.34 - y) / .22)) - (z > -.74 ? .115 * ss(.75, -.70, z) : .115 * ss(-.80, -.74, z)) * ss(.27, .37, y) * (1 - ss(h - .2, h - .09, y)); };
const dekY = (x, z) => { const w = breed(z) - .12, t = cl(Math.abs(x) / w), c = midden(z); return c + (schouder(z) - c) * ss(.25, .92, t) + .016 * (1 - t * t) + (z < 0 ? bult(z) * Math.exp(-sq((Math.abs(x) - DX) / .185)) : 0); };
const warp = (x, z) => z - .33 * sq(x / .95) * ss(1.45, 2.2, z) + .13 * sq(x / .95) * ss(-1.7, -2.16, z);
export function bouwSuper() {
  const group = new T.Group(), body = new T.Group(); group.name = 'super'; group.add(body);
  const M = {
    lak: new T.MeshPhysicalMaterial({ color: LAKKEN[0].k, roughness: .27, metalness: .25, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.2 }),
    accent: new T.MeshPhysicalMaterial({ color: '#141516', roughness: .3, clearcoat: 1, clearcoatRoughness: .05 }),
    mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .15 }),
    staal: new T.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .9 }),
    glas: new T.MeshPhysicalMaterial({ color: '#1a2322', roughness: .03, transparent: true, opacity: .22, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false }),
    kap: new T.MeshPhysicalMaterial({ color: '#08090b', roughness: .06, clearcoat: 1 }),
    lamp: new T.MeshStandardMaterial({ color: '#fff', emissive: '#e8f1ff', emissiveIntensity: 2.2 }),
    achter: new T.MeshStandardMaterial({ color: '#5a0705', emissive: '#ff1a08', emissiveIntensity: 1.1, roughness: .25 }),
  };
  for (const k of ['lak', 'accent', 'mat', 'kap', 'lamp', 'achter']) M[k].side = T.DoubleSide;
  const bak = () => { const per = {}, kl = new T.Color, o = {};
    o.zet = (m, g, c = '#fff') => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); kl.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([kl.r, kl.g, kl.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); (per[m] ||= []).push(g); };
    o.doos = (m, x, y, z, a, b, d, c, rx = 0, ry = 0, rz = 0) => o.zet(m, new T.BoxGeometry(a, b, d).applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1))), c);
    o.buis = (m, a, b, r, c, r2 = r, n = 16) => { const A = V(...a), D = V(...b).sub(A), l = D.length(); o.zet(m, new T.CylinderGeometry(r2, r, l, seg(n)).applyMatrix4(new T.Matrix4().compose(A.addScaledVector(D, .5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), D.normalize()), V(1, 1, 1))), c); };
    o.pijp = (m, P, r, c, n = 28, dicht = false) => o.zet(m, new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => V(...p)), dicht, 'centripetal'), seg(n), r, LICHT ? 6 : 10, dicht), c);
    // zijaanzicht [z,y] uitgerekt over de breedte
    o.prof = (m, P, w, x, c, b = .02) => { const d = Math.max(.002, w - 2 * b); o.zet(m, new T.ExtrudeGeometry(new T.Shape(P.map(p => new T.Vector2(...p))), { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: LICHT ? 1 : 4, curveSegments: 10 }).rotateY(-PI / 2).translate(x + d / 2, 0, 0), c); };
    // raster van punten f(u,v) met u,v in 0..1
    o.vel = (m, nu, nv, f, c, om) => { const P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...f(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; om ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); o.zet(m, g, c); };
    o.klaar = (ouder = new T.Group) => { for (const k in per) { const q = new T.Mesh(mergeGeometries(per[k]), M[k]); q.name = 'super-' + k; q.castShadow = q.receiveShadow = k !== 'glas'; if (k === 'glas') q.renderOrder = 3; ouder.add(q); } return ouder; };
    return o; };
  const ZW = '#0d0e10', KO = '#17191c', ZI = '#c2c6ca', B = bak(), { zet, doos, buis, pijp, prof, vel } = B;

  /* ---- carrosserie: een vel van dwarsdoorsneden, met de wielkasten en de kuip er precies uit gesneden ---- */
  const kol = []; { const Z = new Set, r5 = z => Math.round(z * 1e5) / 1e5, st = LICHT ? .09 : .045; for (let z = ZA; z < ZV; z += st) Z.add(r5(z)); Z.add(ZV); for (const z of [-.70, -.74, -.76, -.78, -.80]) Z.add(z);
    for (const c of [AZ, -AZ]) { for (const z of [...Z]) if (Math.abs(z - c) < RA + .012) Z.delete(z); const n = LICHT ? 14 : 28; for (let k = 0; k <= n; k++) Z.add(r5(c - Math.cos(k / n * PI) * RA)); }
    for (const [z0, d] of [[OP.a, -1], [OP.b, 1]]) for (let k = 0; k <= 9; k++) Z.add(r5(z0 + d * .16 * sq(k / 9)));
    for (const z of [...Z].sort((a, b) => a - b)) { const q = Math.min(Math.abs(z - AZ), Math.abs(z + AZ)), y0 = .135 + .045 * ss(1.7, 2.2, z) + .05 * ss(-1.7, -2.16, z); if (Math.abs(q - RA) < 1e-4) { const a = [z, y0], b = [z, YA]; (z > 0 ? z < AZ : z < -AZ) ? kol.push(a, b) : kol.push(b, a); } else kol.push([z, q < RA ? YA + Math.sqrt(RA * RA - q * q) : y0]); } }
  const NZ = LICHT ? 10 : 18, NR = 5, ND = LICHT ? 10 : 20, rij = (z, yb) => { const h = schouder(z) - rond, L = []; for (let k = 0; k <= NZ; k++) { const y = yb + (h - yb) * k / NZ; L.push([zijX(y, z), y]); } const xe = zijX(h, z), top = dekY(xe - rond, z); for (let k = 1; k <= NR; k++) { const t = k / NR * PI / 2; L.push([xe - rond * (1 - Math.cos(t)), h + (top - h) * Math.sin(t)]); }
    const u = (z - (OP.a + OP.b) / 2) / ((OP.a - OP.b) / 2), xi = Math.abs(u) < 1 ? OP.x * (1 - Math.abs(u) ** 5) ** .2 : 0; for (let k = 1; k <= ND; k++) { const x = xe - rond + (xi - xe + rond) * k / ND; L.push([x, dekY(x, z)]); } return L.map(([x, y]) => [x, y, warp(x, z)]); };
  { const P = [], I = [], R = kol.map(k => rij(...k)), m = R[0].length; for (const s of [1, -1]) { const b0 = P.length / 3; for (const r of R) for (const p of r) P.push(s * p[0], p[1], p[2]); for (let i = 0; i < R.length - 1; i++) { if (kol[i + 1][0] - kol[i][0] < 1e-6) continue; for (let j = 0; j < m - 1; j++) { const a = b0 + i * m + j, b = a + m; s > 0 ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } } }
    let g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); zet('lak', g);
    // neus en kont dicht
    for (const [r, v] of [[R[R.length - 1], 1], [R[0], 0]]) for (const s of [1, -1]) vel('lak', r.length - 1, 3, (a, b) => { const p = r[Math.round(a * (r.length - 1))], y0 = r[0][1]; return [s * p[0], y0 + (p[1] - y0) * b, p[2]]; }, '#fff', !(v ^ (s > 0 ? 1 : 0)));
    // rubberen rand om de kuip
    const rand = []; for (let k = 0; k < 48; k++) { const t = k / 48 * TAU, c = Math.cos(t), n = Math.sin(t), x = Math.sign(c) * Math.abs(c) ** .4 * OP.x, z = (OP.a + OP.b) / 2 + Math.sign(n) * Math.abs(n) ** .4 * (OP.a - OP.b) / 2; rand.push([x, dekY(x, z) + .002, z]); } pijp('mat', rand, .012, ZW, 120, true); }
  // vlakje dat de motorkap of het achterdek volgt, en een vlakje op de neus of de kont
  const dek = (m, f, c, lift = .004, nu = 10, nv = 8) => { for (const s of [1, -1]) vel(m, nu, nv, (a, b) => { const [x, z] = f(a, b); return [s * x, dekY(x, z) + lift, warp(x, z)]; }, c, s < 0); };
  const voor = (m, x0, x1, y0, y1, c, uit = .005) => vel(m, 12, 2, (a, b) => { const x = x0 + (x1 - x0) * a; return [x, y0 + (y1 - y0) * b, warp(x, ZV) + uit]; }, c, true), acht = (m, x0, x1, y0, y1, c, uit = .005) => vel(m, 16, 2, (a, b) => { const x = x0 + (x1 - x0) * a; return [x, y0 + (y1 - y0) * b, warp(x, ZA) - uit]; }, c);
  // koplampen: donker glas met twee smalle strepen licht
  dek('kap', (a, b) => [.50 + .27 * a, 1.99 - .10 * a - (.12 + .22 * a) * b], ZW, .005); dek('lamp', (a, b) => [.53 + .22 * a, 1.965 - .105 * a - .022 * b], '#fff', .009); dek('lamp', (a, b) => [.60 + .15 * a, 1.90 - .15 * a - .022 * b], '#fff', .009);
  // luchtgaten op de neus en baan over de kap
  dek('mat', (a, b) => [.16 + .2 * a, 1.62 - .16 * a - .10 * b], ZW, .004); for (let k = 0; k < 3; k++) dek('accent', (a, b) => [.17 + .18 * a, 1.60 - .15 * a - .032 * k - .012 * b], '#fff', .012, 6, 1); dek('accent', (a, b) => [.055 * a, 2.17 - 1.4 * b], '#fff', .003, 2, 20);
  // voorbumper: grote inlaten, lip en vleugeltjes
  for (const s of [1, -1]) { voor('mat', s > 0 ? .36 : -.74, s > 0 ? .74 : -.36, .19, .325, ZW); for (const y of [.235, .28]) voor('accent', s > 0 ? .36 : -.74, s > 0 ? .74 : -.36, y, y + .01, '#fff', .012); doos('accent', s * .92, .25, 1.80, .012, .13, .22, '#fff', 0, s * .28); }
  voor('mat', -.28, .28, .19, .25, ZW); vel('mat', 24, 1, (a, b) => { const x = -.93 + 1.86 * a; return [x, .135, warp(x, ZV) + .07 - .5 * b]; }, KO, true); vel('mat', 24, 1, (a, b) => { const x = -.93 + 1.86 * a; return [x, .115 + .02 * b, warp(x, ZV) + .07]; }, KO, true);
  // flanken: dorpel, inlaat voor de motor, greep, spiegels
  for (const s of [1, -1]) { prof('accent', [[-.86, .11], [.84, .11], [.84, .16], [-.80, .19]], .10, s * .90, '#fff', .008); doos('mat', s * .885, .53, -.765, .10, .24, .05, ZW); for (const y of [.46, .53, .60]) doos('accent', s * .90, y, -.735, .09, .008, .03, '#fff'); doos('mat', s * (zijX(.70, .1) + .001), .70, .1, .008, .012, .17, ZW);
    for (const z of [.70, -.52]) pijp('mat', [.17, .3, .45, .6, .7].map(y => [s * (zijX(y, z) - .001), y, z]), .004, '#050505', 12);
    buis('accent', [s * .80, .80, .55], [s * .99, .93, .52], .011, '#fff'); zet('lak', new T.SphereGeometry(.09, seg(20), seg(14)).scale(1.15, .62, .55).translate(s * 1.03, .95, .53)); doos('staal', s * 1.03, .95, .484, .15, .08, .004, '#e6eaec'); }
  // motordek: lamellen tussen de bulten, dop en luchtgaten
  vel('mat', 6, 14, (a, b) => { const x = -.17 + .34 * a, z = -.84 - .92 * b; return [x, dekY(x, z) + .004, z]; }, ZW, true); for (let k = 0; k < 8; k++) { const z = -.90 - k * .115; doos('accent', 0, dekY(0, z) + .022, z, .36 , .009, .085, '#fff', .28); } dek('mat', (a, b) => [.60 + .17 * a, -1.62 - .26 * b], ZW, .004);
  // kont: donker vlak, lichtbalk over de volle breedte, uitlaten, diffuser
  acht('mat', -.86, .86, .43, .76, ZW); acht('achter', -.88, .88, .725, .752, '#fff', .014); for (const s of [1, -1]) { acht('achter', s > 0 ? .56 : -.88, s > 0 ? .88 : -.56, .665, .68, '#fff', .014); buis('staal', [s * .105, .555, ZA + .05], [s * .105, .555, ZA - .09], .078, ZI, .083, 28); zet('mat', new T.CircleGeometry(.068, 24).rotateY(PI).translate(s * .105, .555, ZA - .0915), '#020202'); acht('accent', s > 0 ? .30 : -.80, s > 0 ? .80 : -.30, .50, .51, '#fff', .012); acht('accent', s > 0 ? .30 : -.80, s > 0 ? .80 : -.30, .57, .58, '#fff', .012); }
  prof('mat', [[ZA + .5, .13], [ZA - .05, .30], [ZA - .05, .36], [ZA + .1, .40]], 1.62, 0, KO, .006); for (let k = -3; k <= 3; k++) prof('accent', [[ZA + .42, .12], [ZA - .11, .15], [ZA - .11, .31], [ZA + .3, .19]], .014, k * .235, '#fff', .002);
  { const n = document.createElement('canvas'); n.width = 512; n.height = 64; const q = n.getContext('2d'); q.font = 'italic 900 50px "Arial Black",Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#d6d9dc'; q.fillText(NAAM, 256, 34, 500); const t = new T.CanvasTexture(n); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(.56, .07), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .3, metalness: .6, alphaTest: .05 })); m.position.set(0, .69, ZA - .012); m.rotation.y = PI; body.add(m); }
  // spoiler
  for (const s of [1, -1]) { prof('accent', [[-1.98, .86], [-1.80, .86], [-1.94, 1.17], [-2.06, 1.17]], .022, s * .50, '#fff', .004); prof('accent', [[-1.80, 1.13], [-1.80, 1.20], [-2.22, 1.29], [-2.24, 1.12]], .016, s * .955, '#fff', .003); }
  prof('lak', [[-1.83, 1.165], [-1.86, 1.188], [-1.98, 1.198], [-2.12, 1.222], [-2.20, 1.25], [-2.20, 1.24], [-2.08, 1.195], [-1.95, 1.166]], 1.90, 0, '#fff', .002);
  // wielkasten en bodem
  for (const s of [1, -1]) for (const z of [AZ, -AZ]) { zet('mat', new T.CylinderGeometry(RA - .002, RA - .002, .36, seg(40), 1, true, -PI / 2 - .5, PI + 1).rotateZ(PI / 2).applyMatrix4(new T.Matrix4().makeScale(-1, 1, 1)).translate(s * .75, YA, z), '#08090a'); doos('mat', s * .585, .47, z, .02, .56, .82, '#08090a'); }
  doos('mat', 0, .135, .1, 1.16, .03, 3.9, '#08090a'); doos('mat', 0, .135, 0, 1.72, .03, 1.7, '#08090a');

  /* ---- kuip ---- */
  const LE = '#2a2523', BI = '#8a2f10';
  doos('mat', 0, .175, 0, 1.36, .03, 1.7, '#131416'); doos('mat', 0, .50, -.70, 1.36, .70, .03, LE); for (const s of [1, -1]) { doos('mat', s * .675, .49, 0, .03, .62, 1.38, LE); doos('mat', s * .655, .62, -.02, .02, .13, .9, BI); doos('mat', s * .635, .55, .02, .05, .04, .36, ZW); }
  prof('mat', [[.70, .35], [.70, .765], [.60, .785], [.42, .785], [.355, .75], [.38, .66], [.50, .56], [.56, .35]], 1.24, 0, '#1b1c1f', .015); doos('mat', 0, .715, .362, 1.30, .012, .02, BI); doos('staal', -DX, .69, .372, .34, .008, .012, ZI);
  prof('mat', [[.55, .17], [.55, .60], [.36, .60], [.0, .46], [-.62, .44], [-.62, .17]], .20, 0, '#1b1c1f', .02); for (let k = 0; k < 4; k++) buis('staal', [0, .575 - k * .034, .30 - k * .085], [0, .60 - k * .034, .29 - k * .085], .013, k ? ZI : '#c5260e');
  for (const x of [-.42, .42, -.13, .13]) { zet('mat', new T.TorusGeometry(.034, .008, 8, 20).translate(x * 1.35, .725, .352), ZI); }
  for (const x of [DX, -DX]) { const L = [[.16, .36], [.04, .34], [-.16, .28], [-.30, .29], [-.40, .44], [-.47, .66], [-.53, .86], [-.555, .98], [-.62, .98], [-.62, .22], [.12, .22]]; prof('mat', L, .40, x, LE, .02); prof('mat', L.slice(0, 8).map(([z, y]) => [z + .008, y + .008]).concat([[-.58, .9], [-.42, .3], [-.2, .25], [.14, .32]]), .18, x, BI, .004); for (const s of [1, -1]) { pijp('mat', [[x + s * .205, .37, .14], [x + s * .21, .35, -.1], [x + s * .205, .36, -.28], [x + s * .20, .52, -.36], [x + s * .195, .74, -.44], [x + s * .15, .88, -.50]], .042, LE, 24); } }
  // voorruit met lijst
  const ruitP = (a, b) => { const k = a * 2 - 1, x = k * (.735 - .115 * b); return [x, .785 + .325 * b - .035 * k * k * b, .80 - .54 * b - .23 * k * k * (1 - .3 * b)]; }, G = bak(); G.vel('glas', 20, 8, ruitP, '#fff'); G.klaar(body);
  pijp('accent', Array.from({ length: 9 }, (_, i) => ruitP(0, i / 8)).concat(Array.from({ length: 11 }, (_, i) => ruitP((i + 1) / 12, 1)), Array.from({ length: 9 }, (_, i) => ruitP(1, 1 - i / 8))), .014, '#fff', 90); pijp('mat', Array.from({ length: 13 }, (_, i) => ruitP(i / 12, 0)), .012, ZW, 40); doos('mat', 0, 1.075, .27, .17, .045, .02, ZW, .1); doos('staal', 0, 1.075, .258, .155, .035, .002, '#aeb6ba', .1);
  B.klaar(body);

  /* ---- bestuurder ---- */
  const D = bak(), E = bak(), PK = '#26282c'; D.zet('mat', new T.SphereGeometry(.142, seg(30), seg(22)).scale(.92, 1.04, 1.08).translate(DX, 1.02, -.33), '#e9e4d4'); D.zet('staal', new T.SphereGeometry(.145, 24, 14, PI * .16, PI * .68, PI * .36, PI * .24).scale(.93, 1.04, 1.09).translate(DX, 1.02, -.33), '#30343a'); D.doos('mat', DX, 1.025, -.33, .05, .302, .315, '#e2470a');
  E.zet('mat', new T.CapsuleGeometry(.165, .26, 6, seg(20)).scale(1.12, 1, .74).rotateX(-.24).translate(DX, .66, -.345), PK); for (const s of [1, -1]) { E.pijp('mat', [[DX + s * .19, .80, -.36], [DX + s * .245, .60, -.17], [DX + s * .155, .675, .125]], .046, PK, 18); E.zet('mat', new T.SphereGeometry(.043, 14, 12).scale(.8, 1.1, 1).translate(DX + s * .15, .695, .155), '#c5260e'); E.pijp('mat', [[DX + s * .09, .40, -.24], [DX + s * .12, .50, .06], [DX + s * .10, .40, .32], [DX + s * .09, .25, .52]], .062, PK, 24); D.pijp('mat', [[DX + s * .09, .86, -.33], [DX + s * .09, .72, -.215], [DX + s * .05, .50, -.18]], .017, '#e2470a', 14); }
  const man = D.klaar(), lijfje = E.klaar(); body.add(man, lijfje);
  const st = bak(); { const P = []; for (let k = 0; k < 40; k++) { const t = k / 40 * TAU, y = Math.sin(t) * .165; P.push([Math.cos(t) * .175, Math.max(-.125, y), 0]); } st.pijp('mat', P, .0155, ZW, 80, true); } for (const [x, y] of [[.165, .01], [-.165, .01], [0, -.12]]) st.buis('mat', [0, 0, .012], [x, y, 0], .013, '#2b2d31'); st.zet('mat', new T.CylinderGeometry(.046, .046, .025, 22).rotateX(PI / 2), '#1b1c1f'); st.zet('mat', new T.CylinderGeometry(.014, .014, .006, 14).rotateX(PI / 2).translate(.045, -.035, -.016), '#c5260e');
  const as = new T.Group, stuur = st.klaar(); as.position.set(DX, .70, .165); as.rotation.x = .36; as.add(stuur); body.add(as); const eye = new T.Object3D; eye.position.set(DX, 1.06, -.31); body.add(eye);
  // scherm met snelheid en toeren
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 192; const q = sc.getContext('2d'), tx = new T.CanvasTexture(sc); tx.colorSpace = T.SRGBColorSpace; const sm = new T.Mesh(new T.PlaneGeometry(.30, .1125), new T.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tx, emissiveIntensity: .85, roughness: .4 })); sm.position.set(DX, .865, .37); sm.rotation.set(.28, PI, 0, 'YXZ'); body.add(sm); { const h = new T.Mesh(new T.BoxGeometry(.325, .135, .03), M.accent); h.position.set(DX, .865, .389); h.rotation.x = -.28; body.add(h); }
  let oudS = '', wT = 0; const scherm = (v, r, g) => { const n = Math.round(r * 24), k = v + '|' + n + '|' + g; if (k === oudS) return; oudS = k; q.fillStyle = '#07090b'; q.fillRect(0, 0, 512, 192); for (let i = 0; i < 24; i++) { q.fillStyle = i < n ? i > 20 ? '#ff3316' : i > 15 ? '#f3b04c' : '#e8ecee' : '#1d2226'; q.fillRect(18 + i * 20, 16, 15, 34); } q.fillStyle = '#fff'; q.textBaseline = 'alphabetic'; q.textAlign = 'right'; q.font = '800 118px Arial'; q.fillText(v, 268, 168); q.textAlign = 'left'; q.font = '700 30px Arial'; q.fillStyle = '#9aa3a8'; q.fillText('km/u', 280, 166); q.font = '800 96px Arial'; q.fillStyle = '#f3b04c'; q.fillText(g < 0 ? 'R' : g, 410, 162); tx.needsUpdate = true; };

  /* ---- wielen ---- */
  const wiel = (R, W) => { const o = bak(), h = W / 2, la = (m, P, c, n = 56) => o.zet(m, new T.LatheGeometry(P.map(p => new T.Vector2(...p)), seg(n)).rotateZ(-PI / 2), c), F = R - .075;
    la('mat', [[F, -h + .01], [F + .03, -h], [R - .018, -h + .008], [R, -h + .035], [R, h - .035], [R - .018, h - .008], [F + .03, h], [F, h - .01]], '#151516', 64); for (const x of [-.06, 0, .06]) o.zet('mat', new T.TorusGeometry(R + .0005, .004, 5, seg(64)).rotateY(PI / 2).translate(x, 0, 0), '#050505');
    la('staal', [[F + .004, h - .012], [F - .004, h - .004], [F - .018, h - .008], [F - .024, h - .05], [F - .03, -h + .02]], '#8d7142'); la('mat', [[0, -h + .04], [F - .03, -h + .03]], ZW, 32); la('staal', [[.06, -.01], [.165, -.01], [.165, .012], [.06, .012]], '#8f9498', 40);
    for (let k = 0; k < 10; k++) { const t = (Math.floor(k / 2) + (k % 2 ? .13 : -.13)) / 5 * TAU, t2 = (Math.floor(k / 2) + (k % 2 ? .19 : -.19)) / 5 * TAU, r = F - .016; o.buis('staal', [h - .035, Math.cos(t) * .05, Math.sin(t) * .05], [h - .012, Math.cos(t2) * r, Math.sin(t2) * r], .0165, '#8d7142', .0125, 8); }
    o.zet('staal', new T.CylinderGeometry(.048, .055, .03, 24).rotateZ(-PI / 2).translate(h - .03, 0, 0), '#6d5630'); o.zet('mat', new T.CylinderGeometry(.022, .022, .02, 6).rotateZ(PI / 2).translate(h - .012, 0, 0), '#c5260e'); return o.klaar(); };
  const RV = .34, RB = .355, bron = [wiel(RV, .26), wiel(RB, .33)], wielen = [0, 1, 2, 3].map(i => { const v = i < 2, s = i & 1 ? -1 : 1, st = new T.Group, sp = new T.Group, w = bron[v ? 0 : 1].clone(); if (s < 0) w.rotation.y = PI; sp.add(w); st.add(sp); const k = bak(); k.doos('accent', s * .02, .02, v ? -.145 : .145, .07, .15, .07, '#fff'); const kg = k.klaar(); for (const m of kg.children) m.material = M.rem ||= new T.MeshStandardMaterial({ color: '#e8b400', roughness: .4 }); st.add(kg); st.position.set(s * (v ? .815 : .825), v ? RV : RB, v ? AZ : -AZ); group.add(st); return { st, sp, y: v ? RV : RB, s, rol: 0 }; });
  // zelfde aanroep als de rallyauto
  function update(s, dt) {
    for (let i = 0; i < 4; i++) { const w = wielen[i]; w.rol = (w.rol + (s.wiel ? s.wiel[i] : s.speed + (i > 1 ? (s.spin || 0) * 12 : 0)) * dt / w.y) % TAU; w.sp.rotation.x = w.rol; if (i < 2) w.st.rotation.y = -s.steer * .5; w.st.position.y = w.y + cl(s.susp?.[i] || 0, -.03, .03); }
    body.rotation.z = -(s.roll || 0) * .55; body.rotation.x = -(s.pitch || 0) * .55; stuur.rotation.z = -s.steer * 2.1; M.achter.emissiveIntensity = s.brake > .05 ? 3.4 : 1.1; if ((wT -= dt) < 0) { wT = .08; scherm(Math.round(Math.abs(s.speed) * 3.6), cl(s.rpm || 0), s.gear || 1); }
  }
  const setLook = id => { const l = LAKKEN.find(l => l.id === id) || LAKKEN[0]; M.lak.color.set(l.k); }; setLook('oranje'); update({ speed: 0, steer: 0, rpm: .2, gear: 1 }, 0);
  return { group, body, eye, eyeBij: eye, bij: new T.Object3D, hideInCockpit: [man], rijder: [man, lijfje], update, setLook, looks: LAKKEN.map(({ id, name }) => ({ id, name })) };
}
