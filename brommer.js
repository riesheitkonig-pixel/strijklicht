// Brommer 'Donderkop 50' (eigen ontwerp, geen bestaand merk) met rijder. Zelfde assen als car.js: neus +z, links +x, omhoog +y,
// oorsprong op de grond midden tussen de wielen. Wordt pas geladen als iemand de brommer kiest.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LICHT } from './licht.js';
import { maakRijder } from './brommer-rijder.js';

const PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z);
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = k => () => (k = k * 16807 % 2147483647) / 2147483647;
export const WIEL = { r: .29, voor: .6, achter: -.6 };
const RAKE = -.4538, PIV = V(0, .81, .31);// balhoofd: 26 graden achterover

// ---------- vormen ----------
// Doek van nu x nv punten uit f(u,v) -> Vector3; uv mag door g(u,v,p) worden gezet
export function doek(nu, nv, f, uv) {
  const P = [], U = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const p = f(i / nu, j / nv); P.push(p.x, p.y, p.z); const q = uv ? uv(i / nu, j / nv, p) : [i / nu, j / nv]; U.push(q[0], q[1]);
    if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// vloeiende tabel: rijen [sleutel, a, b, ...]
export function tab(R, x) {
  if (x <= R[0][0]) return R[0]; const n = R.length; if (x >= R[n - 1][0]) return R[n - 1];
  let i = 1; while (R[i][0] < x) i++;
  const p = R[i - 1], q = R[i], o = R[Math.max(0, i - 2)], s = R[Math.min(n - 1, i + 1)], d = q[0] - p[0], t = (x - p[0]) / d;
  return p.map((a, k) => { if (!k) return x; const b = q[k], m0 = (b - o[k]) / (q[0] - o[0]) * d, m1 = (s[k] - a) / (s[0] - p[0]) * d, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b + (t3 - t2) * m1; });
}
// romp langs z: rijen [z, onder, boven, halve breedte, hoekigheid]; dichte uiteinden. Links en rechts apart, zodat opdruk aan beide kanten leesbaar is.
export function romp(R, uv, nz = 40, na = 28) {
  const z0 = R[0][0], z1 = R[R.length - 1][0], uit = [];
  for (const s of [1, -1]) uit.push(doek(nz, na, (u, v) => {
    if (s < 0) v = 1 - v; const e = .5 - .5 * Math.cos(u * PI), z = z0 + (z1 - z0) * (u * .4 + e * .6), [, lo, hi, w, n = 2.4] = tab(R, z), a = v * PI, c = Math.sin(a), d = -Math.cos(a), m = 2 / n;
    const dicht = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 14)));
    return V(s * w * c ** m * dicht, (lo + hi) / 2 + (hi - lo) / 2 * Math.sign(d) * Math.abs(d) ** m * dicht, z);
  }, uv && ((u, v, p) => uv(p, s))));
  return mergeGeometries(uit);
}
export const buis = (pts, r, n = 40, m = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'), n, r, m);
const staaf = (a, b, r0, r1 = r0, m = 14) => { const p = V(...a), q = V(...b), d = q.clone().sub(p), g = new T.CylinderGeometry(r1, r0, d.length(), m, 1); g.applyMatrix4(new T.Matrix4().compose(p.add(q).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return g; };
// omwentelingsvorm; de buitenkant wijst altijd naar buiten, hoe de punten ook lopen
export const draai = (pts, m = 40) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), m), p = g.attributes.position, i = g.index.array, a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0); let vol = 0; for (let k = 0; k < i.length; k += 3) vol += a.fromBufferAttribute(p, i[k]).dot(b.fromBufferAttribute(p, i[k + 1]).cross(c.fromBufferAttribute(p, i[k + 2]))); if (vol < 0) { for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 2]; i[k + 2] = t; } const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); } return g; };
const plaatje = (pts, dik, bev = .004) => { const s = new T.Shape(); s.setFromPoints(pts.map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: dik, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }); };
const rond = (pts, n = 48) => new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), true, 'centripetal').getPoints(n).slice(0, -1).map(p => [p.x, p.y]);
const blok = (w, h, d) => new T.BoxGeometry(w, h, d);
const op = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
// zijaanzicht (z, y) naar de ruimte: uitgetrokken langs x
const zij = (g, x) => { g.applyMatrix4(new T.Matrix4().set(0, 0, 1, x, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); return g; };

// ---------- texturen ----------
const doekje = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function tex(c, kleur = false, herhaal = false) { const t = new T.CanvasTexture(c); if (kleur) t.colorSpace = T.SRGBColorSpace; if (herhaal) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
export { doekje };
export const LAKKEN = [{ id: 'blauw', name: 'staalblauw', a: '#0b45b8', b: '#1565e6' }, { id: 'oranje', name: 'oranje', a: '#b93b06', b: '#e85a10' }, { id: 'groen', name: 'gifgroen', a: '#2c7a12', b: '#4da51e' }];
export const NAAM = 'DONDERKOP';
// lakvel 1024 x 1024: 0-448 tank (zij-aanzicht), 448-704 zijdeksel, onder 720 effen
function lakVel(g, r, L) {
  const q = g.createLinearGradient(0, 0, 0, 448); q.addColorStop(0, L.b); q.addColorStop(1, L.a); g.fillStyle = L.b; g.fillRect(0, 0, 1024, 1024); g.fillStyle = q; g.fillRect(0, 0, 1024, 448);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = `rgba(${v > .5 ? 255 : 0},${v > .5 ? 255 : 0},${v > .5 ? 255 : 30},${r() * .07})`; g.fillRect(r() * 1024, r() * 1024, 1.5, 1.5); }// vlokken in de metallic lak
  // tank: witte bies met zwarte baan, naar voren iets breder
  const baan = (y0, y1, d, k) => { g.fillStyle = k; g.beginPath(); g.moveTo(96, y0 + d); g.lineTo(930, y0); g.quadraticCurveTo(962, (y0 + y1) / 2, 930, y1); g.lineTo(96, y1 - d); g.quadraticCurveTo(76, (y0 + y1) / 2, 96, y0 + d); g.fill(); };
  baan(196, 330, 12, '#f1efe8'); baan(207, 319, 12, '#0c0d0f'); baan(214, 224, 0, '#f1efe8');
  g.fillStyle = '#f4f2ea'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = 'italic 900 84px "Arial Black",Arial,sans-serif'; g.save(); g.translate(512, 274); g.scale(1.1, 1); g.fillText(NAAM, 0, 0, 700); g.restore();
  // rond embleem: een bliksemschicht
  g.beginPath(); g.arc(790, 112, 44, 0, TAU); g.fillStyle = '#d9dadb'; g.fill(); g.beginPath(); g.arc(790, 112, 37, 0, TAU); g.fillStyle = '#0c0d0f'; g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); [[800, 82], [768, 118], [786, 118], [776, 144], [812, 106], [793, 106]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill();
  // zijdeksel
  g.fillStyle = L.a; g.fillRect(0, 448, 1024, 264); g.fillStyle = '#f1efe8'; g.beginPath(); g.moveTo(60, 548); g.lineTo(985, 520); g.lineTo(985, 618); g.lineTo(80, 634); g.fill(); g.fillStyle = '#101113'; g.beginPath(); g.moveTo(64, 560); g.lineTo(985, 533); g.lineTo(985, 541); g.lineTo(66, 568); g.fill(); g.save(); g.translate(622, 588); g.rotate(-.022); g.scale(1.1, 1); g.font = 'italic 900 52px "Arial Black",Arial,sans-serif'; g.fillText(NAAM + ' 50', 0, 0, 720); g.restore();
  // krasjes, steenslag en een waas van stof
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(230,235,245,${.05 + r() * .16})`; g.lineWidth = .6 + r(); const x = r() * 1024, y = r() * 720, a = (r() - .5) * .9, l = 8 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = r() ** .4 * 1024, y = 60 + r() * 640; g.fillStyle = r() < .5 ? '#b9b4aa' : '#3a2c22'; g.beginPath(); g.ellipse(x, y, 1 + r() * 2, 1 + r() * 1.6, r() * 3, 0, TAU); g.fill(); }
  const s = g.createLinearGradient(0, 330, 0, 448); s.addColorStop(0, 'rgba(120,98,66,0)'); s.addColorStop(1, 'rgba(120,98,66,.42)'); g.fillStyle = s; g.fillRect(0, 330, 1024, 118); const s2 = g.createLinearGradient(0, 600, 0, 712); s2.addColorStop(0, 'rgba(120,98,66,0)'); s2.addColorStop(1, 'rgba(120,98,66,.5)'); g.fillStyle = s2; g.fillRect(0, 600, 1024, 112);
}
// ruwheid: vegen, vingers, putjes. Groen = ruwheid, blauw = metaal
function ruwVel(basis, metaal, k = 5, vlek = .5) {
  const [c, g] = doekje(256, 256), r = rng(k); const kl = (v, a = 1) => `rgba(0,${Math.round(cl(v) * 255)},${Math.round(metaal * 255)},${a})`; g.fillStyle = kl(basis); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = kl(basis + (r() - .3) * vlek, .1); g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 30, 3 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = kl(basis + .2 + r() * .3, .3); g.lineWidth = .7; const x = r() * 256, y = r() * 256, a = r() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); }
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(0,220,${Math.round(metaal * 110)},.8)`; g.fillRect(r() * 256, r() * 256, 1 + r() * 1.6, 1 + r() * 1.6); }
  return tex(c, false, true);
}

export async function bouwBrommer() {
  const NB = new Map(), knopen = [], G = LICHT ? .6 : 1;
  const knoop = (ouder, naam) => { const o = new T.Group(); o.name = naam; ouder?.add(o); knopen.push(o); NB.set(o, new Map()); return o; };
  const group = new T.Group(); group.name = 'brommer';
  const lich = knoop(group, 'lichaam');// helt over om de grondlijn
  const wip = knoop(lich, 'wip');// draait om het achterwiel bij een wheelie
  const vorkVoet = new T.Group(); vorkVoet.position.copy(PIV); vorkVoet.rotation.x = RAKE; wip.add(vorkVoet);
  const stuur = knoop(vorkVoet, 'stuur'), vork = knoop(stuur, 'vork'), poot = knoop(vork, 'vorkpoten'), voor = knoop(poot, 'voorwiel'), achter = knoop(wip, 'achterwiel');
  // achterbrug draait om zijn as in het frame, de schokdempers worden korter: samen de zichtbare vering
  const BRUG = [0, .325, -.15], DEMP = [0, .655, -.515], brug = knoop(wip, 'achterbrug'), demp = knoop(wip, 'schokdempers'); brug.position.set(...BRUG); demp.position.set(...DEMP);
  const inB = g => g.translate(0, -BRUG[1], -BRUG[2]);
  const Y0 = .594, Z0 = .033; voor.position.set(0, -Y0, Z0); achter.position.set(0, WIEL.r, WIEL.achter);

  // ---------- materialen ----------
  const [lc, lg] = doekje(1024, 1024), lakT = tex(lc, true), Fys = LICHT ? T.MeshStandardMaterial : T.MeshPhysicalMaterial;
  const [bc, bg] = doekje(64, 512); {// loopvlak van de banden
    bg.fillStyle = '#888'; bg.fillRect(0, 0, 64, 512); bg.fillStyle = '#111'; for (const x of [20, 31, 42]) bg.fillRect(x, 0, 2, 512); for (let y = 0; y < 512; y += 32) { bg.lineWidth = 3; bg.strokeStyle = '#151515'; for (const s of [0, 1]) { bg.beginPath(); bg.moveTo(s ? 44 : 19, y + s * 16); bg.lineTo(s ? 60 : 4, y + 13 + s * 16); bg.stroke(); } } }
  const bandT = tex(bc, false, true); bandT.repeat.set(1, 6);
  const [kc, kg] = doekje(64, 32); kg.fillStyle = '#3c3a36'; for (const x of [0, 32]) { kg.beginPath(); kg.ellipse(x + 8, 16, 8, 12, 0, 0, TAU); kg.ellipse(x + 24, 16, 8, 12, 0, 0, TAU); kg.fill(); kg.fillRect(x + 6, 9, 20, 14); } kg.fillStyle = '#9a958a'; for (const x of [8, 24, 40, 56]) { kg.beginPath(); kg.arc(x, 16, 4, 0, TAU); kg.fill(); }
  const ketT = tex(kc, true, true);
  const [zc, zg] = doekje(128, 128); { const r = rng(8); zg.fillStyle = '#808080'; zg.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { zg.fillStyle = `rgba(${r() < .5 ? 0 : 255},0,0,.12)`; zg.beginPath(); zg.arc(r() * 128, r() * 128, 1 + r() * 2, 0, TAU); zg.fill(); } }
  const nerfT = tex(zc, false, true); nerfT.repeat.set(9, 3);
  const M = {
    lak: new Fys({ map: lakT, roughness: .34, metalness: .42, envMapIntensity: 1.15, ...(LICHT ? {} : { clearcoat: 1, clearcoatRoughness: .07 }) }),
    chroom: new T.MeshStandardMaterial({ color: '#e9ecef', roughness: 1, metalness: 1, roughnessMap: ruwVel(.13, 1, 5, .35), metalnessMap: null, vertexColors: true, envMapIntensity: 1.25 }),
    alu: new T.MeshStandardMaterial({ color: '#c3c6c8', roughness: 1, metalness: .82, roughnessMap: ruwVel(.42, 1, 9), vertexColors: true }),
    zwart: new T.MeshStandardMaterial({ color: '#ffffff', roughness: .62, metalness: .1, vertexColors: true }),
    band: new T.MeshStandardMaterial({ color: '#1a1a1b', roughness: .92, bumpMap: bandT, bumpScale: 3 }),
    zadel: new T.MeshStandardMaterial({ color: '#131314', roughness: .52, bumpMap: nerfT, bumpScale: .6, vertexColors: true }),
    ketting: new T.MeshStandardMaterial({ map: ketT, alphaTest: .5, roughness: .5, metalness: .6, side: T.DoubleSide }),
    kop: new T.MeshStandardMaterial({ color: '#fff4dc', roughness: .08, metalness: .1, emissive: '#ffe9bd', emissiveIntensity: 2.2 }),
    rood: new Fys({ color: '#8d0a08', roughness: .14, emissive: '#ff1a0c', emissiveIntensity: .12 }),
    oranje: new Fys({ color: '#d8660a', roughness: .16, emissive: '#ff7a10', emissiveIntensity: .12 }),
    glas: new T.MeshStandardMaterial({ color: '#dfe6ea', roughness: .03, metalness: 1, envMapIntensity: 1.2 }),
  };
  M.chroom.metalnessMap = M.chroom.roughnessMap; M.alu.metalnessMap = M.alu.roughnessMap;
  // onderdeel erbij; kleur = vermenigvuldiging, stof: hoe dichter bij de grond hoe bruiner
  const wK = new T.Color(), stof = new T.Color('#6d5a40'), ruis = (x, y, z) => .5 + .25 * Math.sin(x * 61 + y * 37) + .25 * Math.sin(z * 53 - y * 71 + x * 23);
  function zet(kn, m, geo, kleur = '#ffffff', vuil = .35, kleurF) {
    const K = NB.get(kn); if (!K.has(m)) K.set(m, []); if (!geo.index) { const n = geo.attributes.position.count; geo.setIndex([...Array(n).keys()]); }
    if (M[m].vertexColors) { const p = geo.attributes.position, c = new Float32Array(p.count * 3), b = new T.Color(kleur); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); wK.copy(b); if (kleurF) kleurF(wK, x, y, z); const h = kn === wip || kn === brug || kn === demp ? sm(.52, .16, y + kn.position.y) : kn === vork || kn === poot ? sm(-.3, -.6, y) : kn === stuur ? 0 : .5; wK.lerp(stof, h * vuil * ruis(x, y, z)); c.set([wK.r, wK.g, wK.b], i * 3); } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
    for (const k in geo.attributes) if (!['position', 'normal', 'uv', ...(M[m].vertexColors ? ['color'] : [])].includes(k)) geo.deleteAttribute(k); geo.morphAttributes = {}; K.get(m).push(geo); return geo;
  }

  // lakdeel zonder opdruk: in het effen stuk van het lakvel
  const effen = g => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .1 + (Math.abs(u.getX(i)) * .37 % 1) * .8, .06 + (Math.abs(u.getY(i)) * .21 % 1) * .2); return g; };
  // ---------- wielen ----------
  const opAs = g => g.rotateZ(PI / 2);
  for (const [w, vz] of [[voor, 1], [achter, 0]]) {
    const br = vz ? .034 : .038, R = WIEL.r, P = []; for (let i = 0; i <= 22; i++) { const a = -PI * .5 - 2.35 + i / 22 * 4.7; P.push([R - .05 + Math.cos(a + PI / 2) * .05, Math.sin(a + PI / 2) * br]); }
    const bg = draai(P, 72); { const u = bg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i)); } zet(w, 'band', opAs(bg));
    zet(w, 'alu', opAs(draai([[.196, -.02], [.205, -.027], [.224, -.029], [.226, -.024], [.212, -.018], [.206, 0], [.212, .018], [.226, .024], [.224, .029], [.205, .027], [.196, .02], [.193, 0], [.196, -.02]], 72)), '#d5d8da', .5);
    zet(w, 'alu', opAs(draai([[.0, -.058], [.03, -.058], [.034, -.05], [.036, -.034], [vz ? .062 : .07, -.03], [vz ? .066 : .076, -.022], [vz ? .066 : .076, .02], [.06, .03], [.036, .034], [.034, .05], [.03, .058], [0, .058]], 36)), '#c9cccd', .6);
    // zeven gegoten spaken: breed bij de naaf, smaller naar de velg, met een verdiepte gleuf
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, s = plaatje([[-.026, .05], [.026, .05], [.017, .12], [.022, .2], [-.022, .2], [-.017, .12]], .012, .005); op(s, 0, 0, -.006); op(s, 0, 0, 0, 0, PI / 2); s.rotateX(a); zet(w, 'alu', s, '#ced1d3', .55); for (const q of [-1, 1]) { const f = plaatje([[-.008, .075], [.008, .075], [.006, .185], [-.006, .185]], .0015, .0005); op(f, 0, 0, -.0007); op(f, 0, 0, 0, 0, PI / 2); f.translate(q * .0115, 0, 0); f.rotateX(a); zet(w, 'zwart', f, '#6b6e70', .3); } }
    zet(w, 'chroom', staaf([-.088, 0, 0], [.088, 0, 0], .008)); for (const s of [-1, 1]) zet(w, 'chroom', opAs(new T.CylinderGeometry(.014, .014, .01, 6)).translate(s * .086, 0, 0));
    zet(w, 'zwart', staaf([.012, .21, 0], [.016, .178, .002], .003), '#222');// ventiel
    if (!vz) { zet(w, 'alu', opAs(draai([[.03, -.002], [.078, -.002], [.082, 0], [.078, .002], [.03, .002]], 40)).translate(.066, 0, 0), '#8d8a84', .6); }
  }

  // ---------- voorvork en stuur (in stuurruimte: y langs de vork) ----------
  for (const s of [-1, 1]) {
    zet(vork, 'chroom', staaf([s * .078, -.36, 0], [s * .078, .05, 0], .0145)); zet(poot, 'zwart', staaf([s * .078, -.62, 0], [s * .078, -.31, 0], .021, .02, 18), '#26272a');
    zet(vork, 'zwart', draai([...Array(15)].map((_, i) => [i % 2 ? .0225 : .027, -.33 + i * .0085]), 18).translate(s * .078, 0, 0), '#121213', .5);// stofhoes
    zet(vork, 'lak', effen(op(draai([[.021, -.2], [.024, -.19], [.024, -.03], [.021, -.02]], 20), s * .078, 0, 0))); zet(vork, 'chroom', draai([[.0, .062], [.012, .062], [.017, .056], [.017, .046]], 16).translate(s * .078, 0, 0));
    zet(poot, 'zwart', blok(.022, .05, .05).translate(s * .078, -Y0, Z0 * .6), '#26272a');
  }
  zet(vork, 'lak', effen(op(blok(.19, .022, .055), 0, .035, 0))); zet(vork, 'lak', effen(op(blok(.19, .026, .055), 0, -.115, 0)));
  // spatbord: gebogen strook om het wiel
  const spat = (cy, cz, R, a0, a1, b, m = 'chroom') => doek(48, 14, (u, v) => { const a = a0 + (a1 - a0) * u, k = v * 2 - 1, e = Math.min(1, Math.sin(Math.min(u, 1 - u) * 22 > PI / 2 ? PI / 2 : Math.min(u, 1 - u) * 22) * .25 + .75), r = R - .024 * Math.abs(k) ** 2.6 + .003 * Math.max(0, 1 - Math.abs(k) * 6); return V(k * b * e, cy + Math.sin(a) * r, cz + Math.cos(a) * r); });
  const dubbel = g => { const h = g.clone(), i = h.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 2]; i[k + 2] = t; } const n = h.attributes.normal, p = h.attributes.position; for (let k = 0; k < n.count; k++) { p.setXYZ(k, p.getX(k) - n.getX(k) * .002, p.getY(k) - n.getY(k) * .002, p.getZ(k) - n.getZ(k) * .002); n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); } return mergeGeometries([g, h]); };
  const vr = spat(-Y0, Z0, .32, .5, 3.1, .05); zet(poot, 'chroom', dubbel(vr), '#fff', .35);
  for (const s of [-1, 1]) for (const a of [1.35, 2.9]) zet(poot, 'chroom', staaf([s * .052, -Y0 + Math.sin(a) * .302, Z0 + Math.cos(a) * .302], [s * .08, -Y0 + .02, Z0], .0045));
  // koplamp met chromen rand; staat recht naar voren, dus terugkantelen
  const recht = (g, x, y, z) => { g.rotateX(-RAKE); return g.translate(x, y, z); }, KZ = .115, KY = -.045;
  { const kom = draai([[0, -.085], [.03, -.082], [.056, -.066], [.07, -.035], [.074, 0], [.074, .012]], 40).rotateX(PI / 2); zet(vork, 'lak', effen(recht(kom, 0, KY, KZ)));
    zet(vork, 'chroom', recht(new T.TorusGeometry(.0745, .0065, 12, 48).translate(0, 0, .013), 0, KY, KZ)); const lens = draai([[0, .032], [.03, .029], [.055, .021], [.071, .011]], 40).rotateX(PI / 2); { const i = lens.index.array; } zet(vork, 'kop', recht(lens, 0, KY, KZ));
    for (let i = -3; i < 4; i++) zet(vork, 'chroom', recht(blok(.0012, Math.sqrt(.068 ** 2 - (i * .018) ** 2) * 2, .002).translate(i * .018, 0, .0275 - Math.abs(i) * .0025), 0, KY, KZ)); }
  for (const s of [-1, 1]) { zet(vork, 'lak', effen(op(plaatje([[-.03, -.045], [.075, -.02], [.075, .02], [-.03, .045]], .004, .001), s * .083, KY, .03, 0, PI / 2 - PI, 0)));
    zet(vork, 'chroom', staaf([s * .08, KY, KZ - .02], [s * .15, KY, KZ - .02], .006)); zet(vork, 'zwart', recht(new T.SphereGeometry(.026, 18, 12, 0, TAU, 0, PI / 2).rotateX(-PI / 2), s * .165, KY, KZ - .02), '#161617'); zet(vork, 'oranje', recht(new T.SphereGeometry(.0265, 18, 12, 0, TAU, 0, PI / 2).scale(1, .75, 1).rotateX(PI / 2), s * .165, KY, KZ - .02)); }
  // stuur: hoog en breed, in wereldrichting uitgetekend en dan teruggedraaid
  const W2S = p => V(...p).sub(PIV).applyAxisAngle(V(1, 0, 0), -RAKE), GR = { x: .335, y: 1.0, z: .285 };
  const bar = [[-.355, .996, .272], [-GR.x + .06, 1.004, .298], [-.215, 1.0, .318], [-.15, .955, .33], [-.085, .89, .33], [-.03, .882, .328], [.03, .882, .328], [.085, .89, .33], [.15, .955, .33], [.215, 1.0, .318], [GR.x - .06, 1.004, .298], [.355, .996, .272]].map(W2S);
  zet(stuur, 'chroom', buis(bar, .011, 90, 12)); for (const s of [-1, 1]) zet(stuur, 'alu', blok(.03, .06, .036).translate(s * .035, .062, .006));
  const langs = (s, a, b, r, m, kl, ribs) => { const p = W2S([s * a, .9995, .2905 + (.31 - a) * .3]), q = W2S([s * b, .996, .272 + (.355 - b) * .3]); if (!ribs) return zet(stuur, m, staaf(p.toArray(), q.toArray(), r, r, 18), kl); const n = 15; for (let i = 0; i < n; i++) zet(stuur, m, staaf(p.clone().lerp(q, i / n).toArray(), p.clone().lerp(q, (i + .6) / n).toArray(), r + .0018, r + .0018, 14), kl); };
  for (const s of [-1, 1]) {
    langs(s, .255, .372, .0165, 'zwart', '#101011'); langs(s, .262, .366, .0165, 'zwart', '#161617', 1); langs(s, .372, .378, .02, 'zwart', '#101011'); langs(s, .222, .252, .02, 'zwart', '#1b1b1d');
    const L0 = W2S([s * .23, .996, .335]), L1 = W2S([s * .27, .99, .362]), L2 = W2S([s * .36, .985, .352]); zet(stuur, 'chroom', buis([W2S([s * .222, .998, .31]), L0, L1, L2], .0055, 26, 8)); zet(stuur, 'chroom', new T.SphereGeometry(.009, 10, 8).translate(L2.x, L2.y, L2.z));
    zet(stuur, 'zwart', buis([W2S([s * .225, .997, .33]), W2S([s * .17, 1.02, .4]), W2S([s * .07, .92, .43]), W2S([s * .03, .77, .36])], .0034, 34, 6), '#0f0f10');
  }
  // spiegel links
  zet(stuur, 'chroom', buis([W2S([.23, 1.01, .31]), W2S([.27, 1.09, .33]), W2S([.33, 1.16, .335])], .0045, 22, 8)); { const m = W2S([.345, 1.185, .338]), k = draai([[0, .02], [.03, .017], [.048, .006], [.05, 0], [.047, -.002]], 32).rotateX(PI / 2); k.rotateX(-RAKE); zet(stuur, 'chroom', k.translate(m.x, m.y, m.z)); const s = new T.CircleGeometry(.047, 32).rotateY(PI).rotateX(-RAKE).translate(m.x, m.y - .001, m.z - .003); zet(stuur, 'glas', s); }
  // teller
  const [tc, tg] = doekje(256, 256); { const g = tg; g.fillStyle = '#0c0d0e'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = '#eceadf'; for (let i = 0; i <= 24; i++) { const a = (-.75 + i / 24 * 1.5) * PI; g.lineWidth = i % 4 ? 2.5 : 6; g.beginPath(); g.moveTo(Math.sin(a) * 118, -Math.cos(a) * 118); g.lineTo(Math.sin(a) * (i % 4 ? 106 : 98), -Math.cos(a) * (i % 4 ? 106 : 98)); g.stroke(); if (i % 4 === 0) { g.font = '700 27px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i * 10, Math.sin(a) * 78, -Math.cos(a) * 78); } } g.font = '700 18px Arial'; g.fillText('km/h', 0, 44); g.fillStyle = '#e8b33a'; g.font = '700 13px Arial'; g.fillText(NAAM, 0, -36); }
  const telT = tex(tc, true), teller = new T.Group(), TP = W2S([0, .945, .355]); teller.position.copy(TP); teller.rotation.x = -RAKE - 2.25; stuur.add(teller);// wijzerplaat naar de rijder
  const wijs = (() => { const w = new T.Mesh(new T.CircleGeometry(.046, 40), new T.MeshStandardMaterial({ map: telT, roughness: .5, emissive: '#ffffff', emissiveMap: telT, emissiveIntensity: .12 })); w.position.z = .001; w.rotation.z = PI; w.rotation.y = 0; teller.add(w); const n = new T.Mesh(new T.PlaneGeometry(.0032, .038).translate(0, .013, 0), new T.MeshStandardMaterial({ color: '#ff4a22', emissive: '#ff3a12', emissiveIntensity: .5 })); n.position.z = .004; const h = new T.Group(); h.rotation.z = PI; h.add(n); teller.add(h); return n; })();
  { const g = [draai([[.0, -.05], [.03, -.048], [.045, -.03], [.049, 0], [.049, .006]], 36).rotateX(PI / 2)]; for (const q of g) { q.rotateX(teller.rotation.x).translate(TP.x, TP.y, TP.z); zet(stuur, 'zwart', q, '#141415'); } const r = new T.TorusGeometry(.0485, .0035, 10, 40).translate(0, 0, .005).rotateX(teller.rotation.x).translate(TP.x, TP.y, TP.z); zet(stuur, 'chroom', r); }

  // ---------- frame, tank, zadel ----------
  const tankUV = (p, s) => { const u = cl((p.z + .15) / .54), v = cl((p.y - .6) / .27); return [s > 0 ? 1 - u * .96 - .02 : u * .96 + .02, 1 - (1 - v) * 448 / 1024 * .985 - .003]; };
  zet(wip, 'lak', romp([[-.155, .7, .765, .062, 2.2], [-.13, .665, .795, .088, 2.4], [-.06, .625, .825, .112, 2.7], [.06, .61, .85, .13, 2.8], [.2, .612, .862, .137, 2.8], [.3, .63, .852, .13, 2.6], [.355, .66, .825, .106, 2.3], [.385, .7, .785, .06, 2.1]], tankUV, 56, 36));
  zet(wip, 'chroom', op(draai([[0, .016], [.02, .016], [.028, .012], [.03, .004], [.03, 0]], 32), 0, .862, .17)); zet(wip, 'zwart', buis([[.03, .625, .02], [.035, .58, .0], [.03, .5, -.03]], .004, 16, 6), '#1a1512');
  zet(wip, 'lak', effen(buis([[0, .735, .3], [0, .65, .1], [0, .585, -.06], [0, .47, -.16], [0, .35, -.16]], .027, 40, 14)));// ruggengraat
  zet(wip, 'lak', effen(staaf([0, .70, .365], [0, .845, .295], .03)));// balhoofd
  for (const s of [-1, 1]) { zet(wip, 'lak', effen(buis([[s * .03, .62, 0], [s * .075, .655, -.2], [s * .09, .67, -.45], [s * .08, .67, -.7]], .012, 36, 10))); zet(brug, 'lak', inB(effen(buis([[s * .05, .33, -.13], [s * .078, .325, -.22], [s * .078, .3, -.45], [s * .078, .29, -.6]], .015, 30, 10)))); zet(brug, 'lak', inB(effen(blok(.012, .045, .07).translate(s * .078, .29, -.6))));
    // schokbreker: donkere poot, chromen veer en kap
    const a = V(s * .112, 0, 0), b = V(s * .108, -.34, -.06), d = b.clone().sub(a), o = d.clone().normalize(); zet(demp, 'zwart', staaf(a.toArray(), b.toArray(), .008), '#2a2a2c'); zet(demp, 'chroom', staaf(a.clone().addScaledVector(d, .04).toArray(), a.clone().addScaledVector(d, .4).toArray(), .023, .023, 20)); zet(demp, 'zwart', staaf(a.clone().addScaledVector(d, .72).toArray(), a.clone().addScaledVector(d, .96).toArray(), .019, .019, 18), '#1b1b1d');
    const nx = V(1, 0, 0), ny = o.clone().cross(nx).normalize(), H = []; for (let i = 0; i <= 90 * G; i++) { const t = i / (90 * G), h = t * TAU * 8; H.push(a.clone().addScaledVector(d, .36 + t * .44).addScaledVector(nx, Math.cos(h) * .0205).addScaledVector(ny, Math.sin(h) * .0205)); } zet(demp, 'chroom', new T.TubeGeometry(new T.CatmullRomCurve3(H), Math.round(180 * G), .0032, 6));
    for (const p of [a, b]) zet(demp, 'chroom', opAs(new T.CylinderGeometry(.012, .012, .03, 14)).translate(p.x, p.y, p.z)); }
  // zijdeksel met opdruk, loopt door in het achterframe
  { const R = [[-.70, .665], [-.66, .60], [-.56, .548], [-.45, .5], [-.36, .43], [-.27, .372], [-.17, .35], [-.12, .4], [-.12, .5], [-.10, .60], [-.12, .672], [-.3, .69], [-.52, .69]], P = rond(R, 70);
    for (const s of [-1, 1]) { const g = zij(plaatje(P, .016, .008), s > 0 ? .082 : -.098), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), bol = .016 * (1 - ((z + .36) / .34) ** 2) * (1 - ((y - .56) / .2) ** 2); if (Math.abs(p.getX(i)) > .09) p.setX(i, p.getX(i) + s * Math.max(0, bol)); const f = cl((z + .7) / .6); u.setXY(i, s > 0 ? 1 - f * .98 - .01 : f * .98 + .01, 1 - (448 + cl((.695 - y) / .345) * 256 + 2) / 1024); } g.computeVertexNormals(); zet(wip, 'lak', g); } }
  // zadel: lang buddyseat met kontje, dwarsribbels en bies
  zet(wip, 'zadel', romp([[-.75, .72, .78, .05, 2.2], [-.735, .69, .815, .085, 2.4], [-.68, .682, .842, .112, 2.8], [-.6, .68, .832, .124, 3], [-.48, .678, .79, .13, 3.2], [-.3, .674, .775, .128, 3.2], [-.17, .676, .782, .112, 3], [-.1, .69, .79, .085, 2.6], [-.075, .715, .775, .05, 2.2]], p => [p.z * 1.4, p.x + p.y * 2], 90, 30), '#ffffff', 0, (k, x, y, z) => { const g = Math.sin((z + .7) * 118); if (y > .74 && z < -.16 && z > -.62) k.multiplyScalar(g > .8 ? .35 : 1); if (y > .73) k.lerp(wK2, .16 * ruis(x, 0, z)); });
  for (const s of [-1, 1]) zet(wip, 'chroom', buis([[s * .1, .69, -.09], [s * .127, .688, -.2], [s * .134, .688, -.42], [s * .127, .69, -.62], [s * .09, .695, -.735]], .0045, 40, 6));
  // achterspatbord, achterlicht, knipperlichten
  zet(wip, 'chroom', dubbel(spat(WIEL.r, WIEL.achter, .335, .85, 3.0, .062)), '#fff', .4);
  { const B = [0, .548, -.85], a = -.12; zet(wip, 'zwart', op(draai([[0, -.05], [.028, -.048], [.036, -.02], [.038, 0]], 28), ...B, -PI / 2 + a), '#1a1a1b'); zet(wip, 'chroom', op(new T.TorusGeometry(.038, .0045, 10, 32), ...B, a)); zet(wip, 'rood', op(draai([[0, .024], [.018, .022], [.031, .013], [.037, 0]], 28), ...B, -PI / 2 + a)); zet(wip, 'chroom', op(blok(.03, .012, .09), 0, .575, -.82, .2));
    for (const s of [-1, 1]) { zet(wip, 'chroom', staaf([s * .02, .6, -.81], [s * .115, .6, -.81], .0055)); zet(wip, 'zwart', op(new T.SphereGeometry(.025, 18, 10, 0, TAU, 0, PI / 2), s * .125, .6, -.81, PI / 2), '#171718'); zet(wip, 'oranje', op(new T.SphereGeometry(.0255, 18, 10, 0, TAU, 0, PI / 2).scale(1, .8, 1), s * .125, .6, -.812, -PI / 2)); } }

  // ---------- motorblok ----------
  const deksel = (pts, x, dik, m, kl, bev = .007) => zet(wip, m, zij(plaatje(rond(pts, 60), dik, bev), x), kl, .7);
  const huis = [[-.13, .36], [-.12, .27], [-.05, .215], [.07, .205], [.17, .225], [.215, .29], [.2, .37], [.14, .415], [.02, .425], [-.08, .42]];
  deksel(huis, -.07, .14, 'alu', '#a9acad', .004);
  deksel([[-.1, .31], [-.07, .24], [.0, .222], [.06, .25], [.12, .245], [.19, .28], [.185, .35], [.12, .385], [.03, .395], [-.06, .385]], -.105, .032, 'alu', '#d2d5d6', .01);
  deksel([[-.02, .31], [.02, .235], [.1, .215], [.18, .245], [.2, .31], [.17, .375], [.1, .4], [.02, .385]], .074, .03, 'alu', '#d2d5d6', .01);
  zet(wip, 'alu', opAs(draai([[.0, .012], [.04, .012], [.058, .006], [.064, -.006]], 40)).scale(1, 1, 1).translate(-.118, .31, .02), '#d9dbdc', .5); zet(wip, 'alu', opAs(draai([[0, -.01], [.052, -.009], [.066, -.002], [.07, .008]], 40)).translate(.118, .31, .1), '#d9dbdc', .5);
  for (const [x, y, z] of [[-.118, .25, -.06], [-.118, .37, -.05], [-.118, .26, .16], [-.118, .36, .15], [.116, .24, .04], [.116, .24, .165], [.116, .375, .16], [.116, .385, .04]]) zet(wip, 'zwart', opAs(new T.CylinderGeometry(.0055, .0055, .012, 6)).translate(x, y, z), '#8c8d8e');
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) zet(wip, 'alu', op(blok(.006, .005, .14), s * .072, .235 + i * .013, .03 + i * .004), '#9a9d9e', .8);
  // cilinder met koelribben, iets naar voren gekanteld
  { const K = new T.Matrix4().makeRotationX(.5).setPosition(0, .395, .115), rib = (w, d, h, y, m, kl) => zet(wip, m, new T.ExtrudeGeometry((() => { const s = new T.Shape(), r = .02, a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; })(), { depth: h, bevelEnabled: false, curveSegments: 5 }).rotateX(-PI / 2).translate(0, y, 0).applyMatrix4(K), kl, .5);
    zet(wip, 'alu', new T.CylinderGeometry(.045, .045, .2, 24).translate(0, .09, 0).applyMatrix4(K), '#6d6f70', .5); for (let i = 0; i < 8; i++) rib(.148 - (i < 2 ? .02 : 0), .136, .0035, .012 + i * .0135, 'alu', i % 2 ? '#8e9091' : '#9b9d9e'); for (let i = 0; i < 6; i++) rib(.158 - i * .009, .148 - i * .008, .004, .126 + i * .0125, 'alu', '#c0c3c4');
    zet(wip, 'zwart', new T.CylinderGeometry(.009, .011, .045, 12).translate(0, .215, 0).applyMatrix4(K), '#e2ddd0'); const b = V(0, .235, 0).applyMatrix4(K); zet(wip, 'zwart', buis([b, V(.03, b.y + .02, b.z - .03), V(.05, .56, .05), V(.05, .42, .02)], .0042, 24, 6), '#101010');
    // carburateur en luchtfilter
    zet(wip, 'alu', staaf([0, .47, .06], [0, .485, -.02], .024), '#b5b7b8'); zet(wip, 'alu', staaf([0, .44, .01], [0, .52, .012], .019), '#a8aaab'); zet(wip, 'zwart', staaf([0, .485, -.02], [0, .5, -.12], .036, .042, 20), '#161617'); }
  // blauw rooster voor de cilinder
  for (let i = 0; i < 13; i++) { const t = i / 12, y = .385 + t * .235, z = .247 + t * .062; zet(wip, 'lak', effen(op(blok(.14, .0065, .05), 0, y, z, -.45))); } zet(wip, 'zwart', op(blok(.128, .245, .03), 0, .502, .277, .258), '#17181a');
  zet(wip, 'zwart', draai([[0, -.02], [.028, -.018], [.032, 0], [.03, .012], [0, .014]], 24).rotateX(PI / 2).translate(-.04, .665, .395), '#1a1a1b');// claxon
  // uitlaat rechts: bocht met aanloopkleuren, lange demper
  { const pts = [[-.02, .475, .19], [-.045, .47, .25], [-.075, .40, .285], [-.1, .30, .27], [-.108, .22, .2], [-.112, .18, .08], [-.115, .172, -.06], [-.118, .172, -.16]].map(p => V(...p)); zet(wip, 'chroom', buis(pts, .0155, 70, 16), '#ffffff', .4, (k, x, y, z) => { const h = sm(.33, .47, y); k.lerp(wK3, h * .75); const b = Math.exp(-(((y - .35) / .045) ** 2)); k.lerp(wK4, b * .5); });
    const a = V(-.118, .172, -.15), b = V(-.126, .19, -.68), d = b.clone().sub(a), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), L = d.length(); const dem = draai([[.0155, 0], [.019, .01], [.031, .075], [.034, .1], [.034, L * .72], [.036, L * .73], [.036, L * .75], [.034, L * .76], [.034, L * .93], [.026, L * .985], [.012, L], [0, L]], 32); dem.applyMatrix4(new T.Matrix4().compose(a, q, V(1, 1, 1))); zet(wip, 'chroom', dem, '#fff', .55); zet(wip, 'zwart', staaf(b.toArray(), b.clone().addScaledVector(d, .06).toArray(), .009), '#2b2927'); zet(wip, 'zwart', blok(.008, .06, .03).translate(-.1, .225, -.55), '#1b1b1c'); }
  // ketting links: tandwielen, twee parten en een smalle kap
  { const strook = (a, b, h) => { const l = Math.hypot(b[1] - a[1], b[0] - a[0]), g = doek(1, 1, (u, v) => { const z = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; return V(.092, y + (v - .5) * h, z); }); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * l / .025); return g; }; zet(brug, 'ketting', inB(strook([-.12, .345], [-.6, .372], .011))); zet(brug, 'ketting', inB(strook([-.12, .277], [-.6, .208], .011))); zet(brug, 'zwart', inB(zij(plaatje([[-.12, .335], [-.62, .362], [-.68, .375], [-.68, .387], [-.6, .388], [-.12, .362]], .02, .002), .084)), '#17181a'); }
  // voetsteunen, kickstarter, schakelpook, jiffy
  for (const s of [-1, 1]) { zet(wip, 'zwart', staaf([s * .06, .262, -.03], [s * .125, .262, -.03], .009), '#222'); zet(wip, 'zwart', staaf([s * .125, .262, -.03], [s * .205, .266, -.03], .015, .015, 16), '#101011'); }
  zet(wip, 'chroom', buis([[-.122, .33, -.07], [-.14, .36, -.1], [-.142, .44, -.14], [-.142, .475, -.15]], .0075, 24, 10)); zet(wip, 'zwart', staaf([-.14, .478, -.15], [-.19, .478, -.15], .011), '#121213');
  zet(wip, 'chroom', buis([[.12, .28, .06], [.135, .28, .09], [.137, .272, .13]], .006, 16, 8)); zet(wip, 'zwart', staaf([.135, .272, .13], [.175, .272, .13], .008), '#121213'); zet(wip, 'zwart', buis([[.06, .23, -.13], [.1, .2, -.2], [.115, .195, -.33]], .008, 20, 8), '#2a2a2b');
  zet(wip, 'chroom', buis([[-.118, .27, .1], [-.13, .265, .13], [-.135, .27, .15]], .005, 14, 8));

  for (const k of knopen) for (const [m, L] of NB.get(k)) { const g = mergeGeometries(L); if (!g) { console.warn('brommer: samenvoegen mislukt', m, L); continue; } const o = new T.Mesh(g, M[m]); o.name = 'brom:' + m; o.castShadow = m !== 'glas'; o.receiveShadow = true; k.add(o); for (const x of L) x.dispose(); }
  // contactschaduw: twee zachte vlekken onder de banden
  { const [c, g] = doekje(64, 64), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(.5, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const m = new T.Mesh(mergeGeometries([[.24, .34, .6], [.24, .34, -.6], [.5, 1.7, 0]].map(([w, l, z]) => new T.PlaneGeometry(w, l).rotateX(-PI / 2).translate(0, .012 - (l > 1 ? .004 : 0), z))), new T.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, opacity: .8, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -4 })); m.name = 'brom:contact'; m.renderOrder = 1; group.add(m); group.userData.contact = m; }

  const rijder = await maakRijder({ T, GR: { ...GR }, stuur, W2S, licht: LICHT });
  group.add(rijder.group);

  function setLook(id) { const L = LAKKEN.find(l => l.id === id) || LAKKEN[0]; lakVel(lg, rng(21), L); lakT.needsUpdate = true; return L.id; }
  setLook('blauw');

  // ---------- stand en beweging ----------
  const eye = new T.Object3D(); eye.position.set(0, 1.45, -.17); eye.rotation.x = .3; wip.add(eye);
  const S = { voor: 0, achter: 0, st: 0, sp: 0, hop: 0, vv: 0, va: 0, hopV: 0, n: 0 };
  const pijp = new T.Object3D(); pijp.position.set(-.126, .192, -.72); wip.add(pijp);
  // s: {steer, speed, lean (+ = naar rechts), wheel, val, valkant, throttle, brake, rough, spin, time, cockpit}
  function update(s, dt) {
    dt = cl(dt || 0, 0, .05); const v = s.speed || 0, val = s.val || 0, om = 1 / WIEL.r, k = s.lean || 0;
    S.voor = (S.voor + v * om * dt) % TAU; S.achter = (S.achter + (s.slot ? 0 : v + (s.spin || 0) * 12) * om * dt) % TAU; voor.rotation.x = S.voor; achter.rotation.x = S.achter;
    S.st += ((s.steer || 0) - S.st) * (dt ? 1 - Math.exp(-dt * 16) : 1); const hoek = -S.st * (.5 - .4 * cl(Math.abs(v) / 14)) + k * .1 * cl(Math.abs(v) / 8);
    // hobbels: korte klapjes op klinkers en zand, gedempt door de vering
    S.n -= dt; if (S.n < 0 && Math.abs(v) > 1.5) { S.n = cl(.5 / Math.abs(v), .035, .2); S.hopV += (Math.random() - .35) * (s.rough || 0) * .3 * Math.min(1, Math.abs(v) / 9); } S.hopV += (-S.hop * 900 - S.hopV * 26) * dt; S.hop = cl(S.hop + S.hopV * dt, -.02, .03);
    // vallen: 0 .. .28 s omklappen, tot 1.15 s schuiven, daarna overeind
    const om_ = val > 0 ? sm(0, .28, val) * (1 - sm(1.12, 1.42, val)) : 0, kant = s.valkant || 1;
    const stil = (1 - sm(.4, 2.2, Math.abs(v))) * (1 - om_); lich.rotation.z = k * (1 - om_) - .075 * stil + kant * 1.36 * om_; lich.position.y = .1 * om_ + S.hop * .5; stuur.rotation.y = hoek * (1 - om_) - kant * .5 * om_;
    const wh = (s.wheel || 0) * (1 - om_); wip.rotation.x = -wh - S.hop * .6; { const y = WIEL.r, z = wh >= 0 ? WIEL.achter : WIEL.voor, q = wip.rotation.x; wip.position.y = y - (y * Math.cos(q) - z * Math.sin(q)); wip.position.z = z - (y * Math.sin(q) + z * Math.cos(q)); }
    // vering: vorkpoten schuiven in, achterbrug komt omhoog, dempers worden korter
    const vk = dt ? 1 - Math.exp(-dt * 45) : 1; S.vv += ((s.vv || 0) - S.vv) * vk; S.va += ((s.va || 0) - S.va) * vk; const va = cl(S.va, -.045, .05); poot.position.y = cl(S.vv, -.045, .07); achter.position.y = WIEL.r + va; brug.rotation.x = va / .45; demp.scale.y = 1 - va * 1.05 / .34;
    M.rood.emissiveIntensity = .12 + (s.brake || 0) * 1.6; ketT.offset.x -= v * dt / .05 % 1;
    S.sp += (Math.abs(v) * 3.6 - S.sp) * (dt ? 1 - Math.exp(-dt * 8) : 1); wijs.rotation.z = -(-.75 + cl(S.sp / 240, 0, 1.02) * 1.5) * PI;
    group.userData.contact.scale.setScalar(1); group.userData.contact.material.opacity = .8 * (1 - cl((s.lucht || 0) * 3)); group.updateMatrixWorld(true);
    rijder.update({ ...s, om: om_, kant, stil }, dt, lich, wip);
    // blik blijft vlakker dan de brommer
    eye.rotation.z = -lich.rotation.z * .58; eye.rotation.x = .3 + wh * (wh > 0 ? .5 : .75); eye.position.set(0, 1.45 + rijder.S.hx * .5, -.17 + (s.gew || 0) * .07);
  }
  group.userData.lampen = [0, .8, .47];
  const r = { group, eye, eyeBij: eye, bij: new T.Group(), hideInCockpit: rijder.weg, rijder: [rijder.group], update, setLook, looks: LAKKEN.map(({ id, name }) => ({ id, name })), pijp, peuk: rijder.peuk, lich, wip, ruiter: rijder };
  update({ time: 0 }, 0); return r;
}
const wK2 = new T.Color('#5c5850'), wK3 = new T.Color('#8a6a3a'), wK4 = new T.Color('#5a6fae');
