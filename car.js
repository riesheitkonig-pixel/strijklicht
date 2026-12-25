// Strijklicht: rallyauto 'Das' (eigen ontwerp). Volledig procedureel; zie AFSPRAKEN.md voor de interface.
// Assen: neus +z, links +x, omhoog +y. Oorsprong op de grond midden onder de auto.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LICHT } from './licht.js';
import { maakSlijt, handschoen, spiegelX, mouw, mouwBeeld, helmBeeld, spiegelBeeld, opschriften, VEL } from './cockpit.js';

const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sq = x => x * x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (k, ...v) => { let m = v[0]; for (let i = 1; i < v.length; i++) { const h = clamp(.5 + .5 * (v[i] - m) / k); m = lerp(v[i], m, h) - k * h * (1 - h); } return m; };
// Afgeronde rechthoek, positief aan de binnenkant.
const rbox = (dx, dy, hx, hy, r) => { const x = Math.abs(dx) - hx + r, y = Math.abs(dy) - hy + r; return r - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0); };
// Vloeiende tabel (monotone cubic).
function table(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0]), n = p.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- vorm van de carrosserie ---------- */
const AX = { zf: 1.25, zr: -1.25, y: .315, r: .315, x: .748 };   // wielen
const ARCH = { y: .335, r: .375 };
const PHI = 80 * PI / 180;                                        // omslag van flank naar bovenvlak

const hoodZ = table([[2.05, .735], [1.85, .785], [1.6, .832], [1.2, .882], [.95, .912], [.3, .926], [-1, .95], [-2, .955]]);
const H = (x, z) => hoodZ(z) - .05 * Math.pow(Math.abs(x) / .8, 2.4) + .014 * (1 - sstep(.24, .36, Math.abs(x))) * sstep(1.02, 1.25, z) * (1 - sstep(1.6, 1.85, z));
const roofZ = table([[.45, 1.375], [.2, 1.402], [-.35, 1.43], [-1, 1.415], [-1.7, 1.365]]);
const R = (x, z) => roofZ(z) - .042 * Math.pow(Math.abs(x) / .65, 2.3);

// Onderbouw
const TUB = {
  a: .84, zf: 2.0, zr: -1.98, rf: .36, rr: .28, yb: .2, vw: .78, top: H,
  roll: w => lerp(.055, .085, w),
  dx: y => (y < .42 ? .055 * sq((.42 - y) / .22) : 0) + (y > .42 && y < .69 ? .013 * Math.sin(PI * (y - .42) / .27) : 0) + (y > .69 ? .13 * (y - .69) : 0),
  dzf: y => (y < .38 ? .09 * sq((.38 - y) / .18) : 0) + .035 * sstep(.545, .585, y) + (y > .58 ? .22 * (y - .58) : 0),
  dzr: y => (y < .38 ? .10 * sq((.38 - y) / .18) : 0) + .045 * sstep(.53, .57, y) + (y > .57 ? .10 * (y - .57) : 0),
  bow: [.13, .07], za: 0,
  warp(p) {
    const s = p[0] < 0 ? -1 : 1, ax = Math.abs(p[0]);
    let x = ax * (1 - .05 * sq(Math.max(0, (p[2] - .6) / 1.4)) - .045 * sq(Math.max(0, (-p[2] - .7) / 1.3)));
    const k = sstep(.55, .95, ax / .84);
    for (const zc of [AX.zf, AX.zr]) x += .042 * (1 - sstep(.37, .62, Math.hypot(p[2] - zc, p[1] - ARCH.y))) * k;
    p[0] = s * x; return p;
  },
};
// Kas (ruiten, stijlen, dak)
const CAB = {
  a: .762, zf: 1.0, zr: -1.87, rf: .2, rr: .22, yb: .84, vw: .84, top: R,
  roll: () => .05,
  dx: y => .24 * (y - .9) + .10 * sq(Math.max(0, y - .9)),
  dzf: y => 1.62 * (y - .9) + .25 * sq(Math.max(0, y - .9)),
  dzr: y => .52 * (y - .9) + .75 * sq(Math.max(0, y - .9)),
  bow: [.10, .06], za: -.6, warp: p => p,
};
for (const c of [TUB, CAB]) {
  c.seg = [c.a - c.rf, c.rf * PI / 2, (c.zf - c.rf) - (c.zr + c.rr), c.rr * PI / 2, c.a - c.rr];
  c.L = c.seg.reduce((a, b) => a + b);
  c.cache = new Map();
}
function contour(c, s) {
  const g = c.seg; s = clamp(s, 0, c.L);
  if (s < g[0]) return [s, c.zf, 0, 1]; s -= g[0];
  if (s < g[1]) { const t = s / c.rf; return [c.a - c.rf + c.rf * Math.sin(t), c.zf - c.rf + c.rf * Math.cos(t), Math.sin(t), Math.cos(t)]; } s -= g[1];
  if (s < g[2]) return [c.a, c.zf - c.rf - s, 1, 0]; s -= g[2];
  if (s < g[3]) { const t = s / c.rr; return [c.a - c.rr + c.rr * Math.cos(t), c.zr + c.rr - c.rr * Math.sin(t), Math.cos(t), -Math.sin(t)]; } s -= g[3];
  return [c.a - c.rr - s, c.zr, 0, -1];
}
function place(c, k, y, inw) {
  const [cx, cz, nx, nz] = k;
  const fw = clamp((cz - c.za) / (c.zf - c.rf - c.za)), rw = clamp((cz - c.za) / (c.zr + c.rr - c.za)); // schuif neus en achterkant, vast punt za
  const e = sq(cx / c.a);
  const x = cx * (1 - c.dx(y) / c.a) - nx * inw;
  const z = cz - fw * c.dzf(y) + rw * c.dzr(y) - nz * inw - fw * fw * c.bow[0] * e + rw * rw * c.bow[1] * e;
  return [x, y, z];
}
// Wand: s langs de omtrek (neus -> links -> achter), v van onder naar de rand van het bovenvlak.
function wall(c, s, v) {
  const k = contour(c, s), key = Math.round(s * 1e5);
  let e = c.cache.get(key);
  if (!e) {
    const w = Math.max(k[3], 0) ** 2 * 1, r = c.roll(w); let y = c.top(k[0], k[1]);
    for (let i = 0; i < 5; i++) { const p = place(c, k, y, r * (1 - Math.cos(PHI))); y = c.top(p[0], p[2]); }
    e = { r, yw: y - r * Math.sin(PHI) }; c.cache.set(key, e);
  }
  if (v <= c.vw) return c.warp(place(c, k, lerp(c.yb, e.yw, v / c.vw), 0));
  const f = (v - c.vw) / (1 - c.vw) * PHI;
  return c.warp(place(c, k, e.yw + e.r * Math.sin(f), e.r * (1 - Math.cos(f))));
}
// Bovenvlak: q=0 aan de rand, q=1 op de hartlijn.
function lid(c, s, q) {
  const E = wall(c, s, 1), t = q, zt = c === TUB ? clamp(E[2], -1.5, 1.35) : clamp(E[2], -1.2, -.1);
  const x = E[0] * (1 - t), z = lerp(E[2], zt, t * t * .4 + t * .6);
  return [x, c.top(x, z) + (E[1] - c.top(E[0], E[2])) * sq(1 - q), z];
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function wallN(c, s, v) {
  const e = .004, ev = .006;
  const s0 = clamp(s - e, 0, c.L), s1 = clamp(s + e, 0, c.L), v0 = clamp(v - ev), v1 = clamp(v + ev);
  let du = sub(wall(c, s1, v), wall(c, s0, v));
  if (s < e || s > c.L - e) du = [s < e ? 1 : -1, 0, 0];           // symmetrisch op de hartlijn
  return norm(cross(du, sub(wall(c, s, v1), wall(c, s, v0))));
}
function lidN(c, s, q) {
  const p = lid(c, s, q), e = .006;
  const n = norm([-(c.top(p[0] + e, p[2]) - c.top(p[0] - e, p[2])) / (2 * e), 1, -(c.top(p[0], p[2] + e) - c.top(p[0], p[2] - e)) / (2 * e)]);
  const k = sstep(0, .16, q); if (k >= 1) return n;
  const m = wallN(c, s, 1); return norm([lerp(m[0], n[0], k), lerp(m[1], n[1], k), lerp(m[2], n[2], k)]);
}
const SURF = {
  tub: { P: (s, v) => wall(TUB, s, v), N: (s, v) => wallN(TUB, s, v), L: TUB.L },
  tubTop: { P: (s, v) => lid(TUB, s, v), N: (s, v) => lidN(TUB, s, v), L: TUB.L },
  cab: { P: (s, v) => wall(CAB, s, v), N: (s, v) => wallN(CAB, s, v), L: CAB.L },
  cabTop: { P: (s, v) => lid(CAB, s, v), N: (s, v) => lidN(CAB, s, v), L: CAB.L },
};

/* ---------- uitsparingen (positief = binnen) ---------- */
const archF = p => Math.min(Math.hypot(p[2] - AX.zf, p[1] - ARCH.y), Math.hypot(p[2] - AX.zr, p[1] - ARCH.y)) - ARCH.r;
const zA = y => .815 - 1.63 * (y - .93) - .25 * sq(y - .93);         // achterrand A-stijl
const wsF = p => p[2] < .05 ? -1 : smin(.03, .664 - .25 * (p[1] - .92) - Math.abs(p[0]), p[1] - .925, 1.358 - p[1]);
const sideA = p => Math.abs(p[0]) < .45 ? -1 : smin(.035, p[1] - .945, 1.325 - p[1], (zA(p[1]) - p[2]) * .55, p[2] + .37);
const sideB = p => Math.abs(p[0]) < .45 ? -1 : smin(.04, p[1] - .955, 1.318 - p[1], -.475 - p[2], (p[2] + 1.33 - .45 * (p[1] - .95)) * .9);
const rearF = p => p[2] > -1.2 ? -1 : smin(.04, .545 - .22 * (p[1] - .95) - Math.abs(p[0]), p[1] - .985, 1.315 - p[1]);
const LAMP = { x: .585, y: .628, hx: .125, hy: .056, r: .045 };
const lampF = p => p[2] < 1 ? -1 : rbox(Math.abs(p[0]) - LAMP.x, p[1] - LAMP.y - (Math.abs(p[0]) - LAMP.x) * .12, LAMP.hx, LAMP.hy, LAMP.r);
const grilF = p => p[2] < 1 ? -1 : rbox(p[0], p[1] - .632, .40, .038, .03);
const intakeF = p => p[2] < 1 ? -1 : rbox(p[0], p[1] - .372, .43, .078, .045);
const ductF = p => p[2] < 1 ? -1 : rbox(Math.abs(p[0]) - .62, p[1] - .385, .07, .052, .035);
const TAIL = { x: .645, y: .745, hx: .10, hy: .085, r: .04 };
const tailF = p => p[2] > -1 ? -1 : rbox(Math.abs(p[0]) - TAIL.x, p[1] - TAIL.y, TAIL.hx, TAIL.hy, TAIL.r);
const VENT = { x: .26, z: 1.36, hx: .125, hz: .058, r: .03 };
const ventF = p => rbox(Math.abs(p[0]) - VENT.x, p[2] - VENT.z - (Math.abs(p[0]) - VENT.x) * .25, VENT.hx, VENT.hz, VENT.r);
const doorF = p => smin(.05, .785 - p[2], zA(Math.max(p[1], .9)) + .052 - p[2], p[2] + .425, p[1] - .30, 1.352 - p[1]);
const cabIn = p => { // binnen de voet van de kas
  const y = .9, x = Math.abs(p[0]), e = sq(x / .762); const zf = 1.0 - .10 * e, zr = -1.87 + .06 * e;
  return rbox(x, p[2] - (zf + zr) / 2, .762, (zf - zr) / 2, .2) - .012;
};
const hoodF = p => smin(.05, .665 - Math.abs(p[0]) + .03 * (1.3 - p[2]), 1.755 - .10 * sq(p[0] / .7) - p[2], p[2] - 1.045 + .10 * sq(p[0] / .762));
const bumpF = p => smin(.03, .575 - p[1], p[2] - 1.56);
const bumpR = p => smin(.03, .56 - p[1], -1.60 - p[2]);
const gateF = p => smin(.05, .615 - Math.abs(p[0]), p[1] - .60);
const fuelF = p => .058 - Math.hypot(p[2] + .98, p[1] - .80);

/* ---------- patch: raster met exact afgesneden randen ---------- */
function patch(surf, o) {
  const { u0 = 0, u1 = surf.L, v0 = 0, v1 = 1, nu, nv, keep = [], seams = [], off = 0, uv, mirror = false, gap = .0024 } = o;
  const make = (u, v) => ({ u, v, p: surf.P(u, v) });
  const pos = [], nor = [], uvs = [], idx = [], ids = new Map();
  const id = w => {
    const key = Math.round(w.u * 2e5) + '_' + Math.round(w.v * 2e5); let i = ids.get(key);
    if (i === undefined) {
      const n = surf.N(w.u, w.v), p = add3(w.p, n, off); i = pos.length / 3; ids.set(key, i);
      pos.push(mirror ? -p[0] : p[0], p[1], p[2]); nor.push(mirror ? -n[0] : n[0], n[1], n[2]);
      const t = uv ? uv(w.u, p, mirror) : [0, 0]; uvs.push(t[0], t[1]);
    }
    return i;
  };
  const clip = (poly, f) => {
    const d = poly.map(w => f(w.p)), out = [];
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length, a = poly[i], b = poly[j];
      if (d[i] >= 0) out.push(a);
      if ((d[i] >= 0) !== (d[j] >= 0)) {
        let lo = d[i] >= 0 ? a : b, hi = d[i] >= 0 ? b : a, m;
        for (let k = 0; k < 9; k++) { m = make((lo.u + hi.u) / 2, (lo.v + hi.v) / 2); if (f(m.p) >= 0) lo = m; else hi = m; }
        out.push(lo);
      }
    }
    return out;
  };
  const grid = [];
  const uu = o.us || Array.from({ length: nu + 1 }, (_, i) => lerp(u0, u1, i / nu)), vv = o.vs || Array.from({ length: nv + 1 }, (_, i) => lerp(v0, v1, i / nv));
  for (const u of uu) grid.push(vv.map(v => make(u, v)));
  for (let i = 0; i < uu.length - 1; i++) for (let j = 0; j < vv.length - 1; j++) {
    const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
    for (const tri of [[a, b, c], [a, c, d]]) {
      let polys = [tri];
      for (const f of keep) polys = polys.map(p => clip(p, f)).filter(p => p.length > 2);
      for (const f of seams) polys = polys.flatMap(p => {
        const ds = p.map(w => f(w.p)); if (Math.min(...ds) > .02 || Math.max(...ds) < -.02) return [p];
        return [clip(p, q => f(q) - gap), clip(p, q => -f(q) - gap)];
      }).filter(p => p.length > 2);
      for (const p of polys) { const q = p.map(id); for (let k = 1; k < q.length - 1; k++) { const t = [q[0], q[k], q[k + 1]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; mirror ? idx.push(t[0], t[2], t[1]) : idx.push(...t); } }
    }
  }
  return { pos, nor, uvs, idx };
}

/* ================================================================== */
export async function buildCar({ THREE }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const group = new THREE.Group(); group.name = 'Das';
  const body = new THREE.Group(); group.add(body);

  /* ---------- texturen ---------- */
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tex = (c, srgb = true, rep = false) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  // Normaalkaart uit een herhalende hoogtefunctie
  function normalTex(n, hf, k) {
    const h = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = hf(x, y);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * k, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * k, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
      d[i] = 127.5 - dx / l * 127.5; d[i + 1] = 127.5 - dy / l * 127.5; d[i + 2] = 127.5 + 127.5 / l; d[i + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  const rnd = rng(71);
  const cells = (n, m) => { const g = Array.from({ length: m * m }, () => rnd()); return (x, y) => { const fx = x / n * m, fy = y / n * m, ix = Math.floor(fx), iy = Math.floor(fy), a = fx - ix, b = fy - iy, s = t => t * t * (3 - 2 * t), G = (i, j) => g[((j + m) % m) * m + (i + m) % m]; return lerp(lerp(G(ix, iy), G(ix + 1, iy), s(a)), lerp(G(ix, iy + 1), G(ix + 1, iy + 1), s(a)), s(b)); }; };
  const n1 = cells(256, 64), n2 = cells(256, 128), n3 = cells(256, 12);
  const grainN = normalTex(256, (x, y) => n1(x, y) * .7 + n2(x, y) * .5, 1.6);
  const clothN = normalTex(256, (x, y) => (Math.sin(x / 256 * TAU * 64) * Math.sin(y / 256 * TAU * 64)) * .22 + n1(x, y) * .25 + n3(x, y) * 1.6, 1.5);
  const carbonC = mkCanvas(64, 64); {
    const g = carbonC.getContext('2d'); g.fillStyle = '#17181a'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const o = (i + j) % 4 < 2, gr = o ? g.createLinearGradient(i * 16, 0, i * 16 + 16, 0) : g.createLinearGradient(0, j * 16, 0, j * 16 + 16); gr.addColorStop(0, '#0d0e0f'); gr.addColorStop(.5, o ? '#3a3c40' : '#25272a'); gr.addColorStop(1, '#0d0e0f'); g.fillStyle = gr; g.fillRect(i * 16, j * 16, 16, 16); }
  }

  /* ---------- materialen ---------- */
  // Binnen valt veel minder hemellicht: demp het indirecte licht, het directe zonlicht blijft echt.
  const occl = (m, k) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ${k.toFixed(3)}; reflectedLight.indirectSpecular *= ${k.toFixed(3)};\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= ${k.toFixed(3)};\n#endif`); }; m.customProgramCacheKey = () => 'occ' + k; return m; };
  const { slijt, uAuto } = maakSlijt(THREE);
  const DS = THREE.DoubleSide;
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const PS = LICHT ? .5 : 1, paintC = mkCanvas(4096 * PS, 2048 * PS), ormC = mkCanvas(2048 * PS, 1024 * PS); // telefoon: half vel, dat scheelt 30 MB
  const paintT = tex(paintC), ormT = tex(ormC, false);
  const MOUW = mouwBeeld(THREE, { stof: '#4b4e49', donker: '#23251f', licht: '#cfc7b1', bies: '#c4841a' });
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ map: paintT, roughnessMap: ormT, roughness: 1, clearcoatMap: ormT, clearcoat: 1, clearcoatRoughness: .06, metalness: 0, envMapIntensity: 1 }),
    black: std({ roughness: .62, side: DS, color: '#fff' }),
    gloss: std({ roughness: .18, side: DS }),
    metal: std({ roughness: .3, metalness: 1, side: DS }),
    dark: new THREE.MeshStandardMaterial({ color: '#050505', roughness: 1, side: DS, envMapIntensity: .2 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#1c2a24', roughness: .03, transparent: true, opacity: .30, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    lens: null,
    tail: new THREE.MeshPhysicalMaterial({ color: '#5a0606', roughness: .12, clearcoat: 1, emissive: '#ff1408', emissiveIntensity: .1 }),
    beam: new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe9bd', emissiveIntensity: 2.2 }),
    mesh: new THREE.MeshStandardMaterial({ color: '#2a2b2a', roughness: .5, metalness: .6, side: DS, alphaTest: .5 }),
    trim: slijt(std({ roughness: .8, side: DS, normalMap: grainN, normalScale: new THREE.Vector2(.3, .3) }), { kras: .35, stof: .45, rand: .25, vuil: .35, bult: .0005, occ: .75, randK: '#5a5a55' }),
    cage: slijt(std({ roughness: .42, side: DS }), { kras: .75, stof: .35, vuil: .45, ruw: .4, bult: .0002, occ: .8, sch: 4, randK: '#8f908a' }),
    plaat: slijt(std({ roughness: .5, side: DS }), { kras: .7, stof: .5, rand: .9, vuil: .5, ruw: .4, bult: .0002, occ: .8, sch: 3.4, randK: '#a3a39c', randM: .7 }),
    flock: slijt(std({ roughness: .78, side: DS, normalMap: grainN, normalScale: new THREE.Vector2(.45, .45) }), { kras: .5, stof: .55, vuil: .5, ruw: .45, bult: .0006, occ: .85, sch: 2.6, randK: '#6d6c65' }),
    cloth: slijt(std({ roughness: .92, side: DS, normalMap: clothN, normalScale: new THREE.Vector2(.75, .75) }), { kras: .1, stof: .4, vuil: .5, ruw: .1, bult: .0008, occ: .75, randK: '#8f8a7c' }),
    leer: slijt(std({ roughness: .82, side: DS }), { kras: .22, stof: .12, vuil: .6, ruw: .3, bult: .00028, occ: .85, sch: 7, randK: '#7d776a' }),
    mouw: slijt(new THREE.MeshStandardMaterial({ map: MOUW.kaart, normalMap: MOUW.rel, normalScale: new THREE.Vector2(1.7, 1.7), roughness: .9, side: DS }), { kras: .06, stof: .22, vuil: .3, ruw: .1, bult: .0005, occ: .85, sch: 6 }),
    helm: slijt(new THREE.MeshPhysicalMaterial({ map: helmBeeld(THREE, { groen: '#26331f', oker: '#c4841a', creme: '#ddd5c0', donker: '#141612' }), roughness: .34, clearcoat: .7, clearcoatRoughness: .16, side: DS }), { kras: .25, stof: .3, vuil: .18, ruw: .2, bult: 0, occ: .8, sch: 4, randK: '#c9c4b4' }),
    shiny: slijt(std({ roughness: .3, side: DS }), { kras: .4, stof: .3, rand: .3, vuil: .3, ruw: .3, bult: 0, occ: .65, sch: 5 }),
    imetal: slijt(std({ roughness: .36, metalness: 1, side: DS }), { kras: .4, stof: .3, vuil: .4, ruw: .35, bult: .0001, occ: .75, sch: 5 }),
    spiegel: slijt(new THREE.MeshStandardMaterial({ map: spiegelBeeld(THREE), metalness: 1, roughness: .07 }), { kras: .15, stof: .15, vuil: 0, ruw: .05, bult: 0, occ: 1.25, sch: 5 }),
    carbon: slijt(new THREE.MeshPhysicalMaterial({ map: tex(carbonC, true, true), roughness: .5, clearcoat: .5, clearcoatRoughness: .25, side: DS }), { kras: .4, stof: .4, vuil: .3, ruw: .3, bult: 0, occ: .7 }),
    dust: null, face: null, digits: null, duck: null,
    panel: slijt(new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .65, polygonOffset: true, polygonOffsetFactor: -2 }), { kras: .3, stof: .3, vuil: .35, bult: 0, occ: .8, sch: 5, randK: '#4a463c' }),
  };
  // Glas: spiegeling los van de doorzichtigheid optellen.
  const glassy = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = totalDiffuse * opacity + totalSpecular;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'glas'; return m; };
  glassy(M.glass);
  M.lens = glassy(M.glass.clone()); M.lens.color.set('#dfe8ea'); M.lens.opacity = .10;
  M.lens.customProgramCacheKey = () => 'glas';
  const meshC = mkCanvas(64, 64); { const g = meshC.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); }
  M.mesh.alphaMap = tex(meshC, false, true);
  { const g = meshC.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); }

  /* ---------- verzamelbak: alles per materiaal samengevoegd ---------- */
  const NOSHADOW = new Set(['spiegel', 'glass', 'lens', 'dust', 'beam', 'face', 'digits', 'panel', 'mesh']);
  const UVSCALE = { trim: 9, flock: 11, cloth: 15, carbon: 28, mesh: 55 };
  const col = c => new THREE.Color(c);
  function bin(parent, name) {
    const lists = {};
    return {
      add(mat, g, color = '#ffffff', m4) {
        if (Array.isArray(g)) { g.forEach(x => this.add(mat, x, color, m4)); return; }
        if (m4) g.applyMatrix4(m4);
        const n = g.attributes.position.count;
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
        if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
        g.morphAttributes = {}; g.clearGroups?.();
        if (g.userData.kleur) { g.setAttribute('color', new THREE.BufferAttribute(g.userData.kleur, 3)); } else if (M[mat].vertexColors) { const c = col(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
        if (UVSCALE[mat]) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, k = UVSCALE[mat]; for (let i = 0; i < n; i++) { const x = Math.abs(N.getX(i)), y = Math.abs(N.getY(i)), z = Math.abs(N.getZ(i)); if (y > x && y > z) U.setXY(i, P.getX(i) * k, P.getZ(i) * k); else if (x > z) U.setXY(i, P.getZ(i) * k, P.getY(i) * k); else U.setXY(i, P.getX(i) * k, P.getY(i) * k); } }
        (lists[mat] ||= []).push(g);
      },
      flush(cast = true) {
        const out = {};
        for (const [k, l] of Object.entries(lists)) {
          const m = new THREE.Mesh(mergeGeometries(l.map(g => { const a = g.index.array; return a instanceof Uint32Array ? g : g.setIndex(new THREE.BufferAttribute(new Uint32Array(a), 1)); })), M[k]);
          m.name = name + ':' + k; m.castShadow = cast && !NOSHADOW.has(k); m.receiveShadow = !['glass', 'lens'].includes(k); parent.add(m); out[k] = m;
        }
        return out;
      },
    };
  }
  const geo = d => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3)); if (d.nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(d.nor, 3)); if (d.uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uvs, 2)); g.setIndex(d.idx); if (!d.nor) g.computeVertexNormals(); return g; };
  const both = (surf, o) => [geo(patch(surf, o)), geo(patch(surf, { ...o, mirror: true }))];

  /* ---------- basisvormen ---------- */
  const T4 = (p, e = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)), V(...s));
  const QF = LICHT ? .7 : 1; let Q = .5 * QF, bijH = false; // detailfactor: lager voor vaste delen, hoger voor wat vlak voor de camera zit
  const box = (w, h, d, p, e, r = .004, seg = 1) => { const g = Math.min(w, h, d) < .0045 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, Math.max(1, Math.round(seg * Q)), Math.min(r, w / 2.01, h / 2.01, d / 2.01)); return g.applyMatrix4(T4(p, e)); };
  const ball = (r, p, s = [1, 1, 1], e = [0, 0, 0], n = 20) => new THREE.SphereGeometry(r, Math.max(8, Math.round(n * Q * 1.2)), Math.max(6, Math.round(n * Q * .85))).applyMatrix4(T4(p, e, s));
  const alongZ = (g, a, b) => { const d = V(...b).sub(V(...a)); return g.applyMatrix4(new THREE.Matrix4().compose(V(...a).addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1))); };
  const rod = (a, b, r, r2 = r, n = 10) => alongZ(new THREE.CylinderGeometry(r2, r, V(...a).distanceTo(V(...b)), n), a, b);
  const pipe = (pts, r, seg = 40, n = 12, closed = false, tension = .5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'catmullrom', tension), Math.ceil(seg * Q), r, Math.max(6, Math.round(n * .8)), closed);
  const lathe = (pts, n = 32, p = [0, 0, 0], e = [0, 0, 0], a0 = 0, a1 = TAU) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), Math.max(8, Math.round(n * Math.min(1, Q * 1.2))), a0, a1).applyMatrix4(T4(p, e));
  // Buis met verlopende, ovale doorsnede en bolle uiteinden. rad(t) -> [zijwaarts, hoog]
  function limb(pts, rad, { seg = 24, n = 14, up = [0, 1, 0], capA = true, capB = true, bump } = {}) {
    seg = Math.max(2, Math.round(seg * Q)); n = Math.max(6, Math.round(n * Math.min(1, Q * 1.25)));
    const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), pos = [], idx = [], U = V(...up); const rings = [];
    const T = t => c.getTangentAt(clamp(t, .0005, .9995));
    const cap = (t, sg) => (Q > .7 ? [.3, .6, .85, 1] : [.6, 1]).map(k => ({ t, e: sg * k }));
    if (capA) rings.push(...cap(0, -1).reverse()); for (let i = 0; i <= seg; i++) rings.push({ t: i / seg, e: 0 }); if (capB) rings.push(...cap(1, 1));
    rings.forEach((r, i) => {
      const p = c.getPointAt(r.t), t = T(r.t), s = U.clone().cross(t).normalize(), h = t.clone().cross(s), [a, b] = rad(r.t), m = Math.min(a, b), k = Math.sqrt(Math.max(1e-5, 1 - r.e * r.e));
      p.addScaledVector(t, r.e * m);
      for (let j = 0; j < n; j++) { const f = j / n * TAU, w = 1 + (bump ? bump(r.t, f) : 0); const q = p.clone().addScaledVector(s, Math.cos(f) * a * k * w).addScaledVector(h, Math.sin(f) * b * k * w); pos.push(q.x, q.y, q.z); if (i) { const A = (i - 1) * n + j, B = (i - 1) * n + (j + 1) % n; idx.push(A, B, A + n, B, B + n, A + n); } }
    });
    return geo({ pos, idx });
  }
  // Profiel langs een lijn van {p,n}; a = weg van het midden, b = langs de normaal
  function sweep(line, prof, { closed = true, center } = {}) {
    const n = line.length, m = prof.length, pos = [], idx = []; const C = center || line.reduce((a, l) => add3(a, l.p, 1 / n), [0, 0, 0]);
    line.forEach((l, i) => {
      const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)].p, b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)].p; let s = norm(cross(norm(sub(b, a)), l.n)); if (dot(s, sub(l.p, C)) < 0) s = s.map(x => -x);
      for (const [u, v] of prof) pos.push(...add3(add3(l.p, s, u), l.n, v));
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < m - 1; j++) { const A = i * m + j, B = ((i + 1) % n) * m + j; idx.push(A, B, A + 1, B, B + 1, A + 1); }
    return geo({ pos, idx });
  }
  // Zoek op het oppervlak het punt met gegeven coordinaten (assen i,j)
  const samples = {};
  function onSurf(name, i, j, a, b, ok) {
    const S = SURF[name]; const smp = samples[name] ||= (() => { const l = []; for (let u = 0; u <= 140; u++) for (let v = 0; v <= 24; v++) { const s = u / 140 * S.L; l.push([s, v / 24, S.P(s, v / 24)]); } return l; })();
    let best = 1e9, u, v; for (const q of smp) { if (ok && !ok(q[2])) continue; const d = sq(q[2][i] - a) + sq(q[2][j] - b); if (d < best) { best = d; u = q[0]; v = q[1]; } }
    for (let k = 0; k < 8; k++) {
      const p = S.P(u, v), e = 1e-4, pu = S.P(u + e, v), pv = S.P(u, v + e), A = (pu[i] - p[i]) / e, B = (pv[i] - p[i]) / e, C = (pu[j] - p[j]) / e, D = (pv[j] - p[j]) / e, det = A * D - B * C; if (Math.abs(det) < 1e-7) break;
      const f = a - p[i], g = b - p[j]; u = clamp(u + clamp((f * D - B * g) / det, -.1, .1), 0, S.L); v = clamp(v + clamp((A * g - C * f) / det, -.1, .1), 0, 1);
    }
    return { p: S.P(u, v), n: S.N(u, v), u, v };
  }
  // Omtrek van een afsnijfunctie: straalsgewijs in de (s,v)-ruimte van het oppervlak, daarna gelijkmatig verdeeld
  function trace(name, o, f, n, a0, a1, closed) {
    const S = SURF[name], kv = name === 'cab' ? 1.7 : name === 'tub' ? 1.35 : 1.25, pts = [], N = 240, G = (r, a) => [clamp(o.u + Math.cos(a) * r, 0, S.L), clamp(o.v + Math.sin(a) * r * kv)];
    for (let k = 0; k <= N; k++) { const a = lerp(a0, a1, k / N); let lo = 0, hi = 1.5; for (let m = 1; m <= 90; m++) if (f(S.P(...G(m / 60, a))) < 0) { lo = (m - 1) / 60; hi = m / 60; break; } for (let m = 0; m < 13; m++) { const r = (lo + hi) / 2; f(S.P(...G(r, a))) > 0 ? lo = r : hi = r; } const q = G(lo, a); pts.push({ q, p: S.P(...q) }); }
    const d = [0]; for (let k = 1; k <= N; k++) d.push(d[k - 1] + Math.hypot(...sub(pts[k].p, pts[k - 1].p)));
    const out = [], cnt = closed ? n : n + 1; let i = 0; for (let k = 0; k < cnt; k++) { const t = d[N] * k / n; while (i < N - 1 && d[i + 1] < t) i++; const w = clamp((t - d[i]) / (d[i + 1] - d[i] || 1)), q = [lerp(pts[i].q[0], pts[i + 1].q[0], w), lerp(pts[i].q[1], pts[i + 1].q[1], w)]; out.push({ p: S.P(...q), n: S.N(...q) }); }
    return out;
  }
  const outline = (name, i, j, c, f, ok, n = 48) => trace(name, onSurf(name, i, j, c[0], c[1], ok), f, n, 0, TAU, true);
  const flip = l => l.map(q => ({ p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] }));
  const region = (fix, fn) => { const f = p => fn(p); f.fix = fix; return f; };
  const FR = region(1.9, p => p[2] > 1.2 && p[0] >= 0), RE = region(-1.9, p => p[2] < -1.2), SD = region(.7, p => p[0] > .5 && p[2] < 1.7 && p[2] > -1.75);

  const B = bin(body, 'vast');           // carrosserie en vast interieur
  const wallUV = (u, p, mir) => { const x = u / TUB.L; return [mir ? 1 - x : x, 1 - ((mir ? 620 : 0) + (.93 - p[1]) * 731 + 8) / 2048]; };
  const topUV = (u, p) => [(p[2] + 2) * 460 / 4096, 1 - (1244 + (p[0] + .875) * 460) / 2048];
  const SW = { groen: [2100, 1300], creme: [2300, 1300], oker: [2500, 1300], accent: [2700, 1300] };
  const swatch = (g, k) => { const n = g.attributes.position.count, a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = (SW[k][0] + 60) / 4096; a[i * 2 + 1] = 1 - (SW[k][1] + 60) / 2048; } g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return g; };

  /* ---------- plaatwerk ---------- */
  const neg = f => p => -f(p);
  const tubHoles = [archF, neg(lampF), neg(grilF), neg(intakeF), neg(ductF), neg(tailF)];
  const uTub = Array.from({ length: 111 }, (_, i) => i / 110 * TUB.L);
  const vTub = [...Array.from({ length: 19 }, (_, i) => i / 18 * TUB.vw), ...Array.from({ length: 5 }, (_, i) => TUB.vw + (i + 1) / 5 * (1 - TUB.vw))];
  const outsideCab = p => -cabIn(p), topHoles = [outsideCab, neg(ventF)];
  B.add('paint', both(SURF.tub, { us: uTub, vs: vTub, keep: tubHoles, seams: [doorF, bumpF, bumpR, fuelF, p => p[2] < -1.4 ? gateF(p) : -1], uv: wallUV }));
  B.add('paint', both(SURF.tubTop, { nu: 80, nv: 12, keep: topHoles, seams: [hoodF, p => p[2] < .97 ? doorF(p) : -1], uv: topUV }));
  B.add('dark', both(SURF.tub, { nu: 44, nv: 18, keep: tubHoles, off: -.016 }));
  B.add('dark', both(SURF.tubTop, { nu: 50, nv: 6, keep: topHoles, off: -.012 }));
  const winHoles = [neg(wsF), neg(sideA), neg(sideB), neg(rearF)];
  const uCab = Array.from({ length: 91 }, (_, i) => i / 90 * CAB.L), vCab = [...Array.from({ length: 13 }, (_, i) => i / 12 * CAB.vw), ...Array.from({ length: 4 }, (_, i) => CAB.vw + (i + 1) / 4 * (1 - CAB.vw))];
  B.add('paint', both(SURF.cab, { us: uCab, vs: vCab, keep: winHoles, seams: [doorF, p => p[2] < -1.3 ? smin(.05, .60 - Math.abs(p[0]), 1.36 - p[1]) : -1], uv: topUV }));
  B.add('paint', both(SURF.cabTop, { nu: 44, nv: 7, uv: topUV }));
  // binnenzijde van kas, dak en flanken
  B.add('trim', both(SURF.cab, { nu: 70, nv: 11, keep: winHoles, off: -.024 }), '#4a4c47');
  B.add('trim', both(SURF.cabTop, { nu: 36, nv: 6, off: -.026 }), '#55564f');
  B.add('trim', both(SURF.tub, { nu: 60, nv: 8, keep: [archF, p => .97 - p[2], neg(tailF)], off: -.04 }), '#6b6e66');
  B.add('trim', both(SURF.tubTop, { nu: 60, nv: 5, keep: [outsideCab, p => 1.0 - p[2]], off: -.03 }), '#2b2c2a');
  // ruiten + zwarte zeefdrukrand
  const strip = f => p => .017 - f(p);
  for (const [f, u0, u1, nu] of [[wsF, 0, 1.15, 18], [sideA, .4, 2.6, 28], [sideB, 1.7, 3.6, 24], [rearF, 3.0, CAB.L, 18]]) {
    B.add('glass', both(SURF.cab, { u0, u1, nu, nv: 10, keep: [f], off: -.004 }));
    B.add('gloss', both(SURF.cab, { u0, u1, nu, nv: 10, keep: [f, strip(f)], off: -.003 }), '#060707');
  }
  const seal = [[.007, .001], [.003, .0035], [-.004, .002], [-.005, -.012], [.004, -.028]];
  // Symmetrische openingen: linkerhelft oplossen en spiegelen
  const halfLoop = (name, c, f, ok, n) => { const o = onSurf(name, 0, 1, 0, c, ok), back = o.u > 1; o.u = back ? SURF[name].L : 0; const l = trace(name, o, f, n, back ? PI * 1.5 : -PI / 2, PI / 2, false); return [...l, ...flip(l).reverse().slice(1, -1)]; };
  B.add('black', sweep(halfLoop('cab', 1.13, wsF, region(.6, p => p[2] > .1), 40), seal), '#0b0c0c');
  B.add('black', sweep(halfLoop('cab', 1.15, rearF, region(-1.7, p => p[2] < -1.35), 34), seal), '#0b0c0c');
  for (const [f, c, m] of [[sideA, [-.02, 1.12], .95], [sideB, [-.8, 1.14], .7]]) { const l = outline('cab', 2, 1, c, f, region(.7, p => p[0] > .5), 64, m); B.add('black', sweep(l, seal), '#0b0c0c'); B.add('black', sweep(flip(l), seal), '#0b0c0c'); }

  /* ---------- wielkasten en spatbordranden ---------- */
  const lip = [[-.004, -.10], [-.003, .016], [.008, .030], [.024, .029], [.040, .015], [.050, -.004]];
  for (const zc of [AX.zf, AX.zr]) {
    const l = []; for (let k = 0; k <= 40; k++) { const t = lerp(-.34, PI + .34, k / 40); l.push(onSurf('tub', 2, 1, zc + Math.cos(t) * ARCH.r, ARCH.y + Math.sin(t) * ARCH.r, SD)); }
    const o = { closed: false, center: [.84, ARCH.y, zc] }; B.add('black', sweep(l, lip, o), '#141514'); B.add('black', sweep(flip(l), lip, { closed: false, center: [-.84, ARCH.y, zc] }), '#141514');
    for (const s of [1, -1]) {
      B.add('dark', new THREE.CylinderGeometry(ARCH.r - .002, ARCH.r - .002, .37, 30, 1, true, -.35, PI + .7).applyMatrix4(new THREE.Matrix4().makeRotationZ(PI / 2)).applyMatrix4(T4([s * .655, ARCH.y, zc])));
      B.add('dark', new THREE.CircleGeometry(ARCH.r, 24, -.35, PI + .7).applyMatrix4(T4([s * .47, ARCH.y, zc], [0, PI / 2, 0])));
      // spatlap
      B.add('black', box(.24, .30, .008, [s * .765, .235, zc - .385], [.10, 0, 0], .003), '#a8741f');
      B.add('metal', box(.24, .018, .012, [s * .765, .375, zc - .366], [.1, 0, 0], .003), '#77797a');
    }
  }

  /* ---------- voorkant ---------- */
  const rimIn = (d, f = 0) => [[.010, .001], [.004, .004], [-.002, .002], [-.003, -.01], [-.003 - f, -d]];
  const cav = (f, d, u0, u1, name = 'tub') => both(SURF[name], { u0, u1, nu: 22, nv: 24, keep: [f], off: -d });
  B.add('dark', cav(grilF, .07, 0, .6)); B.add('mesh', cav(grilF, .02, 0, .6)); B.add('dark', cav(intakeF, .09, 0, .7)); B.add('mesh', cav(intakeF, .025, 0, .7)); B.add('dark', cav(ductF, .06, .4, 1.1));
  const loops = { gr: halfLoop('tub', .632, grilF, FR, 30), in: halfLoop('tub', .372, intakeF, FR, 30) };
  B.add('black', sweep(loops.gr, rimIn(.07)), '#101110'); B.add('black', sweep(loops.in, rimIn(.09)), '#101110');
  const lampL = outline('tub', 0, 1, [LAMP.x, LAMP.y], lampF, FR, 72, .3), ductL = outline('tub', 0, 1, [.62, .385], ductF, FR, 48, .2);
  const tailL = outline('tub', 0, 1, [TAIL.x, TAIL.y], tailF, region(-1.9, p => p[2] < -1.2 && p[0] >= 0), 64, .3);
  for (const s of [1, -1]) {
    const mm = l => s > 0 ? l : flip(l);
    B.add('black', sweep(mm(lampL), rimIn(.09, .012)), '#0a0b0b'); B.add('black', sweep(mm(ductL), rimIn(.06)), '#101110'); B.add('black', sweep(mm(tailL), [[.007, .001], [.003, .003], [-.003, 0], [-.003, -.03]]), '#0a0b0b');
    for (const y of [.362, .385, .408]) B.add('black', box(.13, .006, .03, [s * .62, y, 1.80], [.25, s * .35, 0], .002), '#1b1c1b');
    // koplamp: twee reflectorkommen met ring, bol lensje en lamp
    for (const [dx, r, dz] of [[-.052, .047, 0], [.053, .040, -.045]]) {
      const c = [s * (LAMP.x + dx), LAMP.y + dx * .12, 1.862 + dz], e = [PI / 2, s * .0, 0];
      B.add('metal', lathe([[.007, -.045], [.018, -.040], [.032 * r / .047, -.024], [.042 * r / .047, -.006], [r, .012], [r + .003, .014], [r + .004, .008]], 28, c, e), '#eef0f0');
      B.add('gloss', lathe([[0, -.012], [.011, -.016], [.013, -.028], [.012, -.045]], 16, c, e), '#e9efee');
      B.add('beam', new THREE.TorusGeometry(r + .001, .0016, 6, 36).applyMatrix4(T4([c[0], c[1], c[2] + .013])));
    }
  }
  B.add('black', cav(lampF, .085, .3, 1.1), '#0c0d0d'); B.add('lens', cav(lampF, .002, .3, 1.1));
  // vierkoppige lampenbalk
  B.add('black', pipe([[-.42, .70, 1.96], [-.36, .705, 1.99], [0, .71, 2.01], [.36, .705, 1.99], [.42, .70, 1.96]], .011, 40), '#141514');
  for (const x of [-.30, .30, -.06, .06]) B.add('black', rod([x, .705, 2.0], [x, .69, 1.90], .009), '#141514');
  for (const x of [-.315, -.105, .105, .315]) {
    const c = [x, .765, 2.03 - .25 * x * x], e = [PI / 2, 0, 0];
    B.add('black', lathe([[0, -.075], [.028, -.073], [.056, -.052], [.078, -.018], [.088, .008], [.090, .020], [.087, .025], [.081, .024]], 36, c, e), '#121312');
    B.add('metal', lathe([[.012, -.050], [.030, -.042], [.055, -.022], [.072, .002], [.082, .022]], 36, c, e), '#f2f3f2');
    B.add('gloss', lathe([[0, -.008], [.012, -.011], [.014, -.03], [.013, -.05]], 18, c, e), '#e2b246');
    B.add('lens', lathe([[0, .031], [.03, .030], [.06, .026], [.083, .019]], 32, c, e));
    for (let k = -3; k <= 3; k++) B.add('gloss', box(.0016, 2 * Math.sqrt(sq(.078) - sq(k * .02)), .002, [x + k * .02, .765, c[2] + .021], undefined, .0005, 1), '#b9c0bf');
    B.add('black', box(.022, .05, .03, [x, .695, 2.0 - .25 * x * x]), '#1a1b1a');
  }
  // sleepogen
  const eyeHook = (p, e) => B.add('gloss', new THREE.TorusGeometry(.03, .0085, 10, 26).applyMatrix4(T4(p, e)), '#cf8d1c');
  eyeHook([-.29, .375, 1.99], [0, PI / 2, 0]); B.add('gloss', rod([-.29, .375, 1.965], [-.29, .375, 1.85], .009), '#cf8d1c');
  eyeHook([.33, .36, -2.03], [0, PI / 2, 0]); B.add('gloss', rod([.33, .36, -2.0], [.33, .36, -1.88], .009), '#cf8d1c');
  // skidplaat, bodem
  B.add('metal', box(.78, .012, .50, [0, .195, 1.60], [-.10, 0, 0]), '#8d8f8e');
  B.add('dark', box(1.48, .02, 3.5, [0, .205, -.12])); B.add('dark', box(1.0, .03, .6, [0, .23, 1.6])); B.add('dark', box(1.0, .03, .5, [0, .23, -1.6]));
  // motorkapsleuven met lamellen
  B.add('dark', both(SURF.tubTop, { nu: 90, nv: 24, keep: [ventF], off: -.05 }));
  const ventL = outline('tubTop', 0, 2, [VENT.x, VENT.z], ventF, region(.85, p => p[2] > 1), 60, .3);
  for (const s of [1, -1]) { B.add('black', sweep(s > 0 ? ventL : flip(ventL), [[.012, .001], [.006, .005], [-.002, .004], [-.003, -.05]]), '#121312'); for (let k = 0; k < 4; k++) B.add('black', box(.235, .003, .030, [s * VENT.x, H(.26, 1.33 + k * .027) - .010, 1.322 + k * .027], [-.45, s * -.22, 0], .001, 1), '#1c1d1c'); }
  // motorkappennen
  for (const x of [-.52, .52]) for (const z of [1.62]) { const y = H(x, z); B.add('metal', lathe([[0, .010], [.012, .009], [.016, .003], [.028, .001], [.028, -.002]], 20, [x, y, z], [.12, 0, 0]), '#c9cbca'); }

  /* ---------- zijkant, dak en achterkant ---------- */
  for (const s of [1, -1]) {
    // spiegel
    B.add('paint', swatch(ball(1, [s * .885, 1.005, .60], [.092, .058, .062], [0, s * -.12, 0], 28), 'groen')); B.add('black', new THREE.CylinderGeometry(1, .93, 1, 30, 1, true).applyMatrix4(T4([s * .885, 1.005, .556], [PI / 2, 0, 0], [.0885, .052, .0545])), '#121312'); { const sp = new THREE.CircleGeometry(1, 30), U = sp.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, .36, .48); B.add('spiegel', sp.applyMatrix4(T4([s * .885, 1.005, .5345], [0, PI + s * .06, 0], [.0835, .0485, 1]))); }
    B.add('black', limb([[s * .735, .935, .60], [s * .79, .955, .60], [s * .84, .985, .60]], () => [.022, .011], { seg: 8, n: 12 }), '#121312');
    // deurgreep
    const h = onSurf('tub', 2, 1, -.28, .775, SD).p; B.add('gloss', box(.016, .022, .13, [s * (h[0] + .008), .777, -.28], undefined, .007, 3), '#141514'); B.add('black', box(.004, .042, .15, [s * (h[0] - .001), .775, -.28], undefined, .002), '#090a0a');
    // dorpelbescherming
    B.add('black', box(.03, .07, 1.62, [s * .80, .225, .0], [0, 0, s * .25], .012, 3), '#141514');
  }
  // achterlichten
  B.add('tail', cav(tailF, .003, 3.4, TUB.L));
  for (const [x, y] of [[.60, .782], [.69, .782], [.60, .708], [.69, .708]]) { const l = Array.from({ length: 20 }, (_, k) => onSurf('tub', 0, 1, x + Math.cos(k / 20 * TAU) * .027, y + Math.sin(k / 20 * TAU) * .027, region(-1.9, p => p[2] < -1.2 && p[0] >= 0))); for (const m of [l, flip(l)]) B.add('gloss', sweep(m, [[-.003, -.004], [-.002, .003], [.002, .003], [.003, -.004]]), '#c9b7b2'); }
  // diffusor, uitlaat
  B.add('black', box(.98, .06, .12, [0, .215, -1.76], [.12, 0, 0], .015, 3), '#121312'); for (const x of [-.24, -.08, .08, .24]) B.add('black', box(.008, .06, .20, [x, .185, -1.76], [.12, 0, 0]), '#1b1c1b');
  B.add('metal', lathe([[.030, -.10], [.040, -.09], [.043, .04], [.041, .046], [.036, .044], [.034, -.08]], 28, [-.45, .262, -1.97], [-PI / 2, 0, 0]), '#8e8b86'); B.add('dark', new THREE.CircleGeometry(.036, 24).applyMatrix4(T4([-.45, .262, -1.95], [0, PI, 0])));
  // dakspoiler: vleugelprofiel met opgetrokken achterrand en eindplaten
  const foil = (z0, y0, ch, wd, rot) => { const sh = new THREE.Shape(), N = 18; for (let i = 0; i <= N; i++) { const t = i / N, x = t * ch, y = .11 * ch * (1.48 * Math.sqrt(t) - .63 * t - 1.76 * t * t + 1.42 * t ** 3 - .5 * t ** 4) * 2.4 + .16 * ch * t * t; i ? sh.lineTo(x, y) : sh.moveTo(0, 0); } for (let i = N; i > 0; i--) { const t = i / N; sh.lineTo(t * ch, .16 * ch * t * t - .004); } const g = new THREE.ExtrudeGeometry(sh, { depth: wd, bevelEnabled: false, curveSegments: 8 }); return g.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, -wd / 2)).applyMatrix4(T4([0, y0, z0], [0, PI / 2, 0])).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0)); };
  B.add('paint', swatch(foil(-1.43, 1.405, .30, 1.16, 0), 'oker'));
  for (const s of [1, -1]) { B.add('paint', swatch(box(.012, .11, .36, [s * .585, 1.405, -1.57], [.06, 0, 0], .005, 3), 'groen')); B.add('black', box(.012, .08, .16, [s * .32, 1.375, -1.52], [0, 0, 0], .004), '#141514'); }
  // dakhapper
  { const sec = (z, w, h) => { const l = []; for (let k = 0; k <= 20; k++) { const t = k / 20 * PI, cx = Math.cos(t), sy = Math.sin(t); const x = Math.sign(cx) * Math.abs(cx) ** .45 * w; l.push([x, R(x, z) - .004 + Math.pow(sy, .5) * h, z]); } return l; };
    const secs = [[.10, .13, .068], [.04, .142, .078], [-.08, .145, .074], [-.22, .135, .052], [-.36, .11, .018], [-.42, .08, -.004]].map(a => sec(...a)), pos = secs.flat(2), idx = [], m = 21; for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = geo({ pos, idx }); { const n = g.attributes.normal; if (n.getY(m + 10) < 0) { g.index.array.reverse(); g.computeVertexNormals(); } } B.add('paint', swatch(g, 'groen'));
    { const q = geo({ pos: [[.10, .127, .064], [.0, .14, .072]].flatMap(a => sec(...a)).flat(), idx: idx.slice(0, 120) }); B.add('dark', q); } B.add('dark', box(.25, .06, .01, [0, R(0, .03) + .034, .0])); B.add('black', pipe(sec(.10, .13, .068), .005, 40, 8), '#121312'); }
  // antenne
  B.add('black', lathe([[0, .022], [.008, .02], [.016, 0]], 16, [.25, R(.25, -.95), -.95]), '#111'); B.add('black', rod([.25, R(.25, -.95), -.95], [.25, 1.76, -1.13], .0022, .0012, 6), '#111');
  // ruitenwissers
  const onWs = (x, y, d) => { const q = onSurf('cab', 0, 1, Math.abs(x), y, region(.6, p => p[2] > .1)); const n = [Math.sign(x || 1) * q.n[0], q.n[1], q.n[2]]; return add3([Math.sign(x || 1) * q.p[0], q.p[1], q.p[2]], n, d); };
  for (const [x0, x1] of [[.50, .06], [-.06, -.50]]) {
    const arm = [], blade = []; for (let k = 0; k <= 10; k++) { const t = k / 10; arm.push(onWs(lerp(x0, (x0 + x1) / 2, t), lerp(.908, .926, t), .016)); blade.push(onWs(lerp(x0 - .02, x1 - .05, t), lerp(.922, .938, t), .008)); }
    B.add('black', pipe(arm, .006, 20, 8), '#0c0d0d'); B.add('black', pipe(blade, .0055, 24, 6), '#0c0d0d'); B.add('black', ball(.014, arm[0]), '#0c0d0d');
  }

  /* ---------- interieur: vaste delen ---------- */
  const DX = .36;                                            // hart van de bestuurdersstoel
  const EYE = [DX, 1.14, -.28];
  // schutbord en vloer
  B.add('trim', box(1.6, .66, .015, [0, .555, .845]), '#1c1d1c'); B.add('trim', box(1.55, .015, 2.95, [0, .232, -.42]), '#3a3b38');
  B.add('trim', box(.20, .16, 1.75, [0, .30, .05], undefined, .05, 4), '#30312f');
  let dP; // punt op het dashboard: x en t (0 = bij de ruit, 1 = onderrand)
  // stand op het dashboard: z = van het vlak af, y = omhoog langs het vlak
  const opDash = (x, t, los = .0012, rot = 0) => { const p = V(...dP(x, t)), b = V(...dP(x, t - .01)).sub(V(...dP(x, t + .01))).normalize(), a = V(...dP(x - .01, t)).sub(V(...dP(x + .01, t))).normalize(), n = a.clone().cross(b).normalize(); return new THREE.Matrix4().makeBasis(n.clone().cross(b).negate(), b, n).setPosition(p.addScaledVector(n, los)).multiply(new THREE.Matrix4().makeRotationZ(rot)); };
  const opschrift = (k, w, m4) => { const [x, y, a, b] = VEL[k], g = new THREE.PlaneGeometry(w, w * b / a), U = g.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (x + U.getX(i) * a) / 1024, 1 - (y + (1 - U.getY(i)) * b) / 1024); B.add('panel', g.applyMatrix4(m4)); };
  const schroef = (p, e, r = .0045) => B.add('imetal', lathe([[0, .0012], [r * .35, .0012], [r * .4, .0026], [r * .8, .0024], [r, .0004], [r * 1.5, .0002]], 10, p, e), '#83857f');
  const schroefM = (m4, r = .0045) => B.add('imetal', lathe([[0, .0012], [r * .35, .0012], [r * .4, .0026], [r * .8, .0024], [r, .0004], [r * 1.5, .0002]], 10, [0, 0, 0], [PI / 2, 0, 0]).applyMatrix4(m4), '#83857f');
  // dashboard: doorlopend gebogen vlak met kap boven de meters
  {
    const prof = [[.955, .893], [.85, .888], [.72, .882], [.60, .876], [.52, .868], [.475, .852], [.455, .825], [.455, .78], [.475, .72], [.52, .64], [.60, .56]], nx = 52, c = new THREE.CatmullRomCurve3(prof.map(p => V(0, p[1], p[0]))), np = 26, pos = [], idx = [];
    dP = (x, t) => { const p = c.getPointAt(t), hump = (1 - sstep(.13, .21, Math.abs(x - DX))), k = hump * sstep(.80, .60, p.z) * sstep(.70, .84, p.y); return [x * (1 - .13 * sstep(.62, .95, p.z)), p.y + .062 * k, Math.min(p.z, .955 - .10 * sq(x * .87 / .762) - (Math.abs(x) * .87 > .562 ? .2 - Math.sqrt(Math.max(0, .04 - sq(Math.abs(x) * .87 - .562))) : 0)) - .012 * k - .02 * sq(x / .77) * sstep(.7, .5, p.z)]; };
    for (let i = 0; i <= nx; i++) { const x = lerp(-.77, .77, i / nx); for (let j = 0; j <= np; j++) { pos.push(...dP(x, j / np)); if (i < nx && j < np) { const a = i * (np + 1) + j, b = a + np + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } } }
    B.add('flock', geo({ pos, idx }), '#2b2c2a');
    // ontwaseming
    for (const x of [-.36, .36]) for (let k = 0; k < 3; k++) B.add('trim', box(.30, .003, .006, [x, .891, .84 + k * .018], undefined, .001, 1), '#050505');
  }
  // dubbel stiksel, naden, schroeven, opschriften en wat er onder het dashboard hangt
  for (const t of [.505, .525]) for (let x = -.735; x < .74; x += .0135) B.add('trim', box(.0072, .0011, .0011, [0, 0, 0]).applyMatrix4(opDash(x, t, .0004)), '#8a7f63');
  for (const x of [-.64, -.05, .62]) B.add('gloss', pipe([.06, .2, .35, .47, .56, .62].map(t => add3(dP(x, t), [0, 0, 0])), .0013, 24, 5), '#080908');
  B.add('gloss', pipe(Array.from({ length: 24 }, (_, i) => dP(lerp(-.75, .75, i / 23), .66)), .0018, 60, 5), '#070807');
  for (const [x, t] of [[-.69, .2], [.69, .2], [-.69, .45], [.69, .45], [-.60, .72], [-.20, .72], [.18, .74], [.56, .74]]) schroefM(opDash(x, t, 0), .006);
  opschrift('olie', .10, opDash(-.435, .615, .0008, .03)); opschrift('band', .10, opDash(-.27, .615, .0008, -.02)); opschrift('zeker', .062, opDash(-.545, .80, .013)); opschrift('plaatje', .05, opDash(-.215, .765, .0008)); opschrift('wijs', .075, opDash(.17, .745, .0008, .05));
  B.add('plaat', box(.085, .105, .024, [0, 0, 0], undefined, .004, 3).applyMatrix4(opDash(-.545, .80, 0)), '#2a2c2a');
  { // stekkers en kabelboom
    const K = ['#a03018', '#c9a020', '#26282a', '#3a5a86', '#d2cdbd', '#26282a']; K.forEach((k, i) => { const x = -.335 + i * .0055; B.add('gloss', pipe([[-.18 + i * .004, .755, .452], [-.215 + i * .004, .725 - i * .002, .425], [x + .02, .69, .435 - i * .003], [x, .655, .47], [x - .03, .60, .53], [x - .02, .50, .64]], .0021, 40, 6), k); });
    B.add('gloss', box(.034, .020, .016, [-.300, .688, .436], [.2, 0, .5], .003), '#cfcabb'); B.add('gloss', box(.030, .022, .018, [-.27, .705, .430], [.2, 0, .5], .003), '#191a19'); for (const k of [.2, .5, .8]) B.add('gloss', new THREE.TorusGeometry(.0105, .0016, 5, 16).applyMatrix4(T4([-.325 - k * .03, .665 - k * .10, .46 + k * .09], [.9, 0, 0])), '#0c0d0c');
    B.add('trim', limb([[-.10, .67, .50], [-.12, .58, .56], [-.10, .48, .66], [-.14, .36, .76]], t => { const q = .017 + .0012 * Math.sin(t * 190); return [q, q]; }, { seg: 90, n: 12 }), '#161715');
    for (const [x, k] of [[-.43, '#1f211f'], [-.385, '#2a2c2a']]) { const m = opDash(x, .78, .008); B.add('gloss', box(.030, .034, .024, [0, 0, 0], undefined, .003).applyMatrix4(m), k); }
  }
  // meterkast
  const cl = new THREE.Object3D(); cl.position.set(DX, .893, .420); cl.lookAt(...EYE); cl.updateMatrix(); const CM = cl.matrix.clone(), inC = g => g.applyMatrix4(CM);
  B.add('trim', inC(box(.324, .124, .03, [0, 0, -.022], undefined, .012, 4)), '#101110');
  B.add('trim', inC(sweep(Array.from({ length: 80 }, (_, k) => { const t = k / 80 * TAU, c = Math.cos(t), s = Math.sin(t); return { p: [Math.sign(c) * Math.abs(c) ** .35 * .156, Math.sign(s) * Math.abs(s) ** .35 * .056, -.006], n: [0, 0, 1] }; }), [[0, 0], [0, .012], [.004, .016], [.009, .012], [.010, -.02]])), '#161716');
  // middenpaneel met schakelaars
  const pn = new THREE.Object3D(); pn.position.set(-.01, .775, .435); pn.rotation.set(0, PI, 0); pn.lookAt(.16, 1.14, -.28); pn.updateMatrix(); const PM = pn.matrix.clone(), inP = g => g.applyMatrix4(PM);
  B.add('plaat', inP(box(.30, .165, .012, [0, 0, -.006], undefined, .005, 3)), '#2b2e2c'); B.add('plaat', inP(box(.286, .150, .05, [0, 0, -.036], undefined, .006, 2)), '#161816');
  for (let k = 0; k < 6; k++) { const x = -.115 + k * .046, up = k % 3 !== 1; B.add('imetal', inP(lathe([[.0085, 0], [.0085, .004], [.006, .005], [.005, .010], [.0035, .011]], 14, [x, .036, 0], [PI / 2, 0, 0])), '#b9bcbc'); B.add('imetal', inP(limb([[x, .036, .008], [x, .036 + (up ? .008 : -.008), .026]], t => [lerp(.0024, .0042, t), lerp(.0024, .0042, t)], { seg: 4, n: 10 })), '#d6d8d8'); if (k === 0 || k === 5) for (const d of [-.014, .014]) B.add('shiny', inP(box(.0025, .034, .026, [x + d, .036, .013])), k ? '#b98a22' : '#a51f17'); }
  for (let k = 0; k < 3; k++) { const x = -.10 + k * .052; B.add('trim', inP(lathe([[0, .020], [.012, .020], [.0135, .018], [.015, .002], [.018, 0]], 24, [x, -.022, 0], [PI / 2, 0, 0])), '#0d0e0d'); B.add('shiny', inP(box(.002, .011, .002, [x, -.017, .0205], [0, 0, 0], .0005, 1)), '#efe9d6'); }
  B.add('shiny', inP(lathe([[0, .012], [.013, .011], [.015, .007], [.015, 0]], 24, [.062, -.022, 0], [PI / 2, 0, 0])), '#b3231a'); B.add('imetal', inP(lathe([[.0155, 0], [.0155, .006], [.020, .005], [.020, 0]], 28, [.062, -.022, 0], [PI / 2, 0, 0])), '#8f9292');
  B.add('shiny', inP(lathe([[0, .010], [.010, .009], [.011, 0]], 24, [.11, -.022, 0], [PI / 2, 0, 0])), '#2f6b35');
  for (const [x, y] of [[-.142, .074], [.142, .074], [-.142, -.074], [.142, -.074]]) B.add('imetal', inP(lathe([[0, .003], [.003, .003], [.004, 0]], 8, [x, y, 0], [PI / 2, 0, 0])), '#9a9c9c');
  // routemeter voor de bijrijder
  { const m = T4([-.36, .930, .535], [.22, 0, 0]); B.add('plaat', box(.19, .088, .055, [0, 0, 0], undefined, .005, 3).applyMatrix4(m), '#1b1d1c'); opschrift('teller', .172, m.clone().multiply(T4([0, 0, -.0282], [0, PI, 0]))); for (const s of [1, -1]) { B.add('imetal', lathe([[0, .020], [.009, .020], [.0105, .017], [.0105, .004], [.006, .003], [.006, 0]], 16, [0, 0, 0], [0, 0, 0]).applyMatrix4(m.clone().multiply(T4([s * .095, .004, 0], [0, 0, -s * PI / 2]))), '#8f918c'); B.add('plaat', box(.012, .05, .03, [-.36 + s * .07, .893, .545], [.1, 0, 0], .002), '#2a2c2a'); for (const y of [-.037, .037]) schroefM(m.clone().multiply(T4([s * .087, y, -.0276], [0, PI, 0])), .003); } }
  // stuurkolom en pedalen
  B.add('trim', rod([DX, .85, .30], [DX, .70, .74], .032, .038, 18), '#111211'); B.add('trim', box(.10, .075, .10, [DX, .835, .345], [.33, 0, 0], .02, 3), '#151615');
  for (const [x, w] of [[.46, .05], [.36, .06], [.27, .045]]) { B.add('imetal', box(w, .085, .008, [x, .40, .75], [.5, 0, 0], .004), '#9fa2a2'); B.add('imetal', rod([x, .42, .76], [x, .62, .83], .007), '#77797a'); }

  // rolkooi: volgt de binnenzijde van de kas
  {
    const CG = '#33363a', r = .0195; const cabIn2 = (s, v, d) => add3(wall(CAB, s, v), wallN(CAB, s, v), -d), mir = p => [-p[0], p[1], p[2]];
    const sFront = CAB.seg[0] + CAB.seg[1] * .60; // op de A-stijl
    const apil = [.05, .2, .4, .6, .78, .92].map(v => cabIn2(sFront, v, .047));
    const roofEdge = z => { const x = .51; return [x, R(x, z) - .070, z]; };
    const side = [[.70, .25, .80], [.70, .60, .80], ...apil, roofEdge(.0), roofEdge(-.3), roofEdge(-.70)];
    B.add('cage', pipe(side, r, 90, 14), CG); B.add('cage', pipe(side.map(mir), r, 90, 14), CG);
    const hoop = [[.70, .25, -.74], [.70, .60, -.73], [.69, .90, -.72], [.64, 1.15, -.71], [.585, 1.29, -.70], [.49, R(.5, -.7) - .058, -.70], [.25, R(.25, -.7) - .05, -.70], [0, R(0, -.7) - .05, -.70]];
    B.add('cage', pipe([...hoop, ...hoop.slice(0, -1).reverse().map(mir)], r, 120, 14), CG);
    const hf = [apil[5][0] - .05, R(.5, .17) - .058, apil[5][2] - .01]; B.add('cage', pipe([[.55, hf[1], hf[2]], [.3, R(.3, hf[2]) - .055, hf[2] + .02], [0, R(0, hf[2]) - .055, hf[2] + .03], [-.3, R(.3, hf[2]) - .055, hf[2] + .02], [-.55, hf[1], hf[2]]], r * .9, 50, 12), CG);
    B.add('cage', rod([.70, .72, .80], [-.70, .72, .80], r * .9), CG);
    for (const s of [1, -1]) { B.add('cage', rod([s * .70, .36, .77], [s * .695, .84, -.72], r * .9), CG); B.add('cage', rod([s * .70, .78, .77], [s * .695, .36, -.74], r * .9), CG); B.add('cage', rod([s * .58, 1.28, -.70], [s * .58, .72, -1.45], r * .9), CG); B.add('cage', rod([s * .52, R(.52, -.7) - .06, -.70], [s * -.0, R(0, 0) - .062, .02], r * .8), CG); }
    B.add('cage', rod([.61, 1.22, -.71], [-.68, .45, -.735], r * .9), CG); B.add('cage', rod([-.61, 1.22, -.71], [.68, .45, -.735], r * .9), CG);
    // schuimrubber met tie-wraps om de voorstijl, de dakrand en de beugel
    const schuim = (pts, rr, ties, a = 0, b = 1) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .5), L = 26, l = Array.from({ length: L + 1 }, (_, i) => c.getPointAt(lerp(a, b, i / L)).toArray()); B.add('trim', limb(l, t => { const q = rr * (1 - .16 * Math.exp(-sq(((t * ties) % 1 - .5) / .07))); return [q, q]; }, { seg: 90, n: 16 }), '#191a19'); for (let k = 0; k < ties; k++) { const t = lerp(a, b, (k + .5) / ties), p = c.getPointAt(t), d = c.getTangentAt(t), Mq = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d), V(1, 1, 1)); B.add('gloss', new THREE.TorusGeometry(rr * .885, .0016, 5, 20).scale(1, 1, 2.2).applyMatrix4(Mq), '#0d0e0d'); B.add('gloss', box(.007, .006, .007, [Math.cos(k * 2.1 + 2.4) * rr * .93, Math.sin(k * 2.1 + 2.4) * rr * .93, 0], undefined, .001).applyMatrix4(Mq), '#121312'); } };
    for (const l of [side, side.map(mir)]) { schuim(l.slice(1, 8), .0265, 6, .10, .80); schuim(l.slice(7), .031, 4, .06, .94); }
    // klemmen, kabel langs de stijl en een plaatje
    for (const s of [1, -1]) { B.add('imetal', rod([s * .70, .70, .80], [s * .70, .745, .80], .0245, .0245, 16), '#6f7270'); const kb = apil.map(p => [s * (p[0] - .021), p[1] - .006, p[2] - .018]); B.add('gloss', pipe([[s * .68, .72, .775], ...kb], .0034, 60, 7), '#0c0d0c'); }
    // bescherming bij het hoofd
    const pad = [roofEdge(-.08), roofEdge(-.28), roofEdge(-.50)]; for (const l of [pad, pad.map(mir)]) B.add('trim', pipe(l, .033, 24, 14), '#151615');
  }
  // binnenspiegel
  B.add('trim', rod([0, 1.365, .20], [0, 1.315, .235], .006), '#111'); B.add('trim', box(.215, .058, .020, [0, 1.292, .245], [-.10, .20, 0], .010, 4), '#0e0f0e'); B.add('spiegel', new THREE.PlaneGeometry(.203, .047).applyMatrix4(new THREE.Matrix4().makeRotationY(PI)).applyMatrix4(T4([.0018, 1.2912, .2338], [-.10, .20, 0])));
  // deurpanelen
  for (const s of [1, -1]) {
    B.add('plaat', box(.012, .40, 1.02, [s * .772, .66, .17], [0, 0, s * .03], .006, 2), '#34372f'); for (const z of [-.30, -.02, .28, .63]) for (const y of [.50, .84]) schroef([s * (.7655 - (.66 - y) * .03), y, z], [0, 0, s * PI / 2], .006); for (const z of [-.18, .45]) B.add('plaat', limb([[s * .766, .50, z], [s * .764, .66, z], [s * .761, .83, z]], () => [.010, .004], { seg: 6, n: 8, up: [0, 0, 1] }), '#3b3e36'); opschrift('deur', .085, T4([s * .7625, .765, .47], [0, -s * PI / 2, 0])); B.add('cloth', box(.05, .05, .34, [s * .752, .72, .10], undefined, .022, 4), '#23251f'); B.add('trim', pipe([[s * .755, .79, .30], [s * .725, .80, .27], [s * .725, .80, .17], [s * .755, .79, .14]], .008, 24, 10), '#a87820');
    B.add('imetal', limb([[s * .752, .80, .44], [s * .735, .80, .42], [s * .73, .80, .36]], () => [.006, .010], { seg: 8, n: 10 }), '#b9bcbc');
    // vlakvulling boven het paneel
    B.add('plaat', box(.045, .05, 1.10, [s * .715, .905, .16], undefined, .012, 4), '#62655e'); for (const z of [-.34, -.10, .14, .38, .62]) schroef([s * .700, .9305, z], [0, 0, 0], .005); B.add('gloss', pipe([[s * .698, .885, .68], [s * .690, .878, .40], [s * .691, .882, .05], [s * .698, .884, -.36]], .0045, 40, 7), '#0f100f');
  }
  // brandblusser
  B.add('shiny', lathe([[0, -.16], [.045, -.155], [.055, -.13], [.055, .12], [.035, .155], [.015, .17], [.015, .19], [0, .19]], 26, [-.36, .32, .10], [0, 0, PI / 2]), '#a3211a');
  // reservewiel onder een deken in de achterbak
  B.add('cloth', lathe([[0, .24], [.22, .235], [.29, .20], [.31, .10], [.30, 0]], 40, [0, .30, -1.25]), '#2c2e2a');

  /* ---------- stoelen ---------- */
  function seat(x) {
    const path = new THREE.CatmullRomCurve3([[.14, .475], [.05, .465], [-.14, .425], [-.33, .405], [-.455, .455], [-.515, .60], [-.555, .80], [-.59, .98], [-.61, 1.10], [-.622, 1.22]].map(p => V(0, p[1], p[0])));
    const W = table([[0, .225], [.3, .235], [.45, .215], [.65, .235], [.78, .262], [.86, .20], [.93, .165], [1, .13]]), Bo = table([[0, .035], [.2, .075], [.42, .09], [.65, .115], [.78, .10], [.86, .07], [.94, .11], [1, .05]]);
    const mk = (off, wd, bo) => { const pos = [], idx = [], nu = 32, nv = 18; for (let i = 0; i <= nu; i++) { const t = i / nu, p = path.getPointAt(t), d = path.getTangentAt(t), n = V(0, -d.z, d.y).multiplyScalar(-1); if (n.y < 0 && t < .3) n.negate(); const up = V(0, 0, 0).crossVectors(d, V(1, 0, 0)).normalize(); if (up.y < 0 && t < .3) up.negate(); if (t >= .3 && up.z < 0) up.negate(); for (let j = 0; j <= nv; j++) { const v = j / nv * 2 - 1, e = Math.abs(v); const h = off + bo * Bo(t) * sstep(.45, .92, e) - .012 * sstep(.9, 1, e); pos.push(x + v * W(t) * wd * (1 - .06 * sstep(.6, 1, e)), p.y + up.y * h, p.z + up.z * h); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } } } return geo({ pos, idx }); };
    B.add('cloth', mk(0, 1, 1), '#22251f'); B.add('carbon', mk(-.035, 1.05, 1.0));
    for (const s of [1, -1]) { B.add('black', box(.012, .16, .42, [x + s * .24, .31, -.12]), '#1a1b1a'); B.add('dark', box(.05, .012, .09, [x + s * .085, .985, -.563], [1.3, 0, 0], .005)); }
    B.add('cloth', box(.17, .30, .02, [x, .72, -.528], [-.17, 0, 0], .01), '#33372c');
  }
  seat(DX); seat(-DX);

  /* ---------- mensen ---------- */
  const SUIT = '#4b4e49', OKER = '#b97c1a';
  const wr = (a, f, s) => (t, q) => a * (Math.sin(t * f + Math.sin(q * 2 + s) * 1.3 + s) * .6 + Math.sin(t * f * 2.3 + q * 3 + s * 2) * .4); // stofplooien
  function person(b, x, sd) {
    b.add('cloth', limb([[x, .47, -.40], [x, .58, -.42], [x, .74, -.425], [x, .88, -.42], [x, .95, -.405]], t => [table([[0, .165], [.35, .155], [.7, .185], [.92, .165], [1, .085]])(t), table([[0, .11], [.5, .115], [.8, .115], [1, .07]])(t)], { seg: 30, n: 30, up: [0, 0, 1], bump: wr(.035, 26, sd) }), SUIT);
    b.add('cloth', limb([[x, .94, -.405], [x, 1.03, -.385]], () => [.062, .062], { seg: 6, n: 18, up: [0, 0, 1] }), '#2a2c27');
    for (const s of [1, -1]) {
      b.add('cloth', limb([[x + s * .09, .50, -.38], [x + s * .115, .585, -.12], [x + s * .135, .625, .10]], t => [lerp(.088, .062, t), lerp(.085, .062, t)], { seg: 22, n: 20, bump: wr(.05, 22, s + sd) }), SUIT);
      b.add('cloth', limb([[x + s * .135, .625, .10], [x + s * .125, .48, .33], [x + s * .10, .33, .58]], t => [lerp(.061, .043, t), lerp(.062, .043, t)], { seg: 22, n: 18, bump: wr(.06, 20, s * 2 + sd) }), SUIT);
      b.add('trim', limb([[x + s * .10, .315, .57], [x + s * .10, .30, .64], [x + s * .10, .315, .73]], t => [.038, lerp(.042, .026, t)], { seg: 8, n: 14 }), '#1b1c1a');
      b.add('cloth', limb([[x + s * .06, .945, -.405], [x + s * .13, .932, -.398], [x + s * .195, .893, -.383]], t => [lerp(.070, .069, t), lerp(.052, .069, t)], { seg: 14, n: 18, bump: wr(.04, 18, s + sd) }), SUIT);
      // gordels
      const belt = [[x + s * .085, .985, -.55], [x + s * .088, .968, -.47], [x + s * .088, .955, -.40], [x + s * .085, .915, -.335], [x + s * .075, .84, -.300], [x + s * .055, .72, -.297], [x + s * .02, .60, -.292]];
      b.add('cloth', limb(belt, () => [.024, .0035], { seg: 40, n: 10, up: [0, 0, 1] }), OKER);
      b.add('cloth', limb([[x + s * .20, .47, -.40], [x + s * .16, .56, -.31], [x + s * .03, .60, -.28]], () => [.0035, .024], { seg: 20, n: 10, up: [1, 0, 0] }), OKER);
      b.add('imetal', box(.05, .035, .006, [x + s * .080, .865, -.304], [-.3, 0, 0], .003), '#aeb1b1');
    }
    b.add('imetal', lathe([[0, .014], [.024, .012], [.030, 0]], 24, [x, .60, -.278], [PI / 2 * .9, 0, 0]), '#8d9090');
    // hoofd- en nekbescherming
    b.add('carbon', new THREE.TorusGeometry(.10, .017, 12, 30, PI * 1.5).applyMatrix4(T4([x, .985, -.425], [PI / 2, 0, -PI * .25 - PI / 2 + PI], [1, .9, 1.6])));
  }
  function helmet(b, x, fijn) {
    const c = [x, 1.135, -.365], N = fijn ? 72 : 40, Mh = fijn ? 44 : 26, pos = [], idx = [], uvs = [], EIND = 2.36; // schaal met open vizier
    const open = (th, y) => Math.abs(th) < 1.0 && y > -.32 && y < .42;
    const pt = (th, ph, k = 1) => { const y = Math.cos(ph), r = Math.sin(ph), f = Math.max(0, Math.cos(th)); const kin = y < 0 ? 1 + .20 * f * f * sstep(0, -.45, y) : 1, nek = y < -.35 ? 1 - .10 * sstep(-.35, -.7, y) * Math.max(0, -Math.cos(th)) : 1; return [c[0] + Math.sin(th) * r * .126 * k * (y < 0 ? 1 - .05 * f * y : 1), c[1] + y * .142 * k, c[2] + Math.cos(th) * r * .152 * k * kin * nek]; };
    for (let j = 0; j <= Mh; j++) for (let i = 0; i <= N; i++) { pos.push(...pt(i / N * TAU - PI, EIND * j / Mh)); uvs.push(i / N, 1 - j / Mh); if (i < N && j < Mh) { const th = (i + .5) / N * TAU - PI, y = Math.cos(EIND * (j + .5) / Mh); if (!open(th, y)) { const a = j * (N + 1) + i, d = a + N + 1; idx.push(a, d, a + 1, d, d + 1, a + 1); } } }
    b.add('helm', geo({ pos, idx, uvs }));
    // rubber om de vizieropening en de onderrand
    const ph0 = Math.acos(.42) - .02, ph1 = Math.acos(-.32) + .02, rand = []; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, q = p => Math.sign(p) * Math.abs(p) ** .4; rand.push(pt(q(Math.cos(a)) * 1.0, lerp(ph0, ph1, .5 + .5 * q(Math.sin(a))), 1.004)); }
    b.add('trim', pipe(rand, .0042, 110, 9, true), '#101110'); b.add('trim', pipe(Array.from({ length: 40 }, (_, k) => pt(k / 40 * TAU, EIND, 1)), .0062, 110, 9, true), '#141514');
    { const pp = [], ii = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 24; i++) { const th = lerp(-1.18, 1.18, i / 24), ph = lerp(1.08, 1.93, j / 10); pp.push(...pt(th, ph, 1.018 - .03 * sstep(1, 1.18, Math.abs(th)))); if (i < 24 && j < 10) { const a = j * 25 + i; ii.push(a, a + 25, a + 1, a + 25, a + 26, a + 1); } } b.add('gloss', geo({ pos: pp, idx: ii }), '#07090a'); }
    b.add('dark', ball(1, [c[0], c[1] - .055, c[2]], [.105, .07, .115]));
    for (const s of [1, -1]) { // vizierscharnier, bandje en ademgaten
      const p = pt(s * 1.24, 1.42, 1.0), e = [0, s * .33, -s * PI / 2]; b.add('trim', lathe([[0, .011], [.013, .011], [.0165, .009], [.0215, .006], [.023, 0], [.023, -.006]], 26, p, e), '#141514'); b.add('imetal', lathe([[0, .0135], [.0045, .0135], [.0055, .0112]], 6, p, e), '#9a9c9c');
      b.add('trim', limb([pt(s * 1.35, 1.52, 1.006), pt(s * 1.62, 1.75, 1.008), pt(s * 1.72, 2.06, 1.008), pt(s * 1.6, 2.33, .995)], () => [.0075, .0022], { seg: 12, n: 8, up: [s, 0, 0] }), '#171816');
      for (const k of [0, 1]) b.add('dark', box(.022, .004, .009, pt(s * (.16 + k * .22), .62, 1.004), [.62, s * (.16 + k * .22), 0], .0015)); b.add('dark', box(.026, .010, .005, pt(s * .26, 2.06, 1.004), [.35, s * .26, 0], .002));
      b.add('trim', rod([x + s * .118, 1.045, -.405], [x + s * .108, .99, -.44], .0045), '#1a1b19'); // riempje naar de nekbescherming
    }
    // klep, streep, microfoon
    { const pp = [], ii = []; for (let i = 0; i <= 24; i++) { const th = lerp(-1.05, 1.05, i / 24); for (let k = 0; k < 2; k++) { const r = k ? .215 : .142; pp.push(x + Math.sin(th) * (k ? .150 : .121), 1.202 + (k ? .012 : 0) + .012 * Math.cos(th), c[2] + Math.cos(th) * r + (k ? -.015 : 0)); } if (i < 24) { const a = i * 2; ii.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } b.add('trim', geo({ pos: pp, idx: ii }), '#151614'); }
    b.add('trim', limb([[x + .09, 1.085, -.29], [x + .07, 1.075, -.235], [x + .02, 1.08, -.205]], () => [.0045, .0045], { seg: 10, n: 8 }), '#111');
  }
  Q = .4 * QF;
  const bijG = new THREE.Group(), bb = bin(bijG, 'bij'); body.add(bijG); person(bb, -DX, 4); // bijrijder los: vanaf zijn stoel zie je hem zelf niet
  const lijfG = new THREE.Group(); body.add(lijfG); { const h = bin(lijfG, 'lijf'); person(h, DX, 1); h.flush(); } // los, zodat de stoel leeg kan zijn
  Q = .5 * QF;
  helmet(bb, -DX, false);
  const headG = new THREE.Group(); body.add(headG); { const h = bin(headG, 'hoofd'); helmet(h, DX, !LICHT); h.flush(); }

  // handschoen: linkerhand om een buis langs +y (duim boven), vingers vooruit (+z); vorm in cockpit.js
  const lin = k => col(k).toArray(), HK = ['#a89f8a', '#24231f', '#1b1b19', '#5b5444'].map(lin), HL = handschoen(.0165, HK), HR = spiegelX(HL), GL = handschoen(.0165, HK, true), GR = spiegelX(GL); // G = grover, voor de bijrijder
  function hand(b, sx) {
    const k = !bijH ? sx > 0 ? HL : HR : sx > 0 ? GL : GR, g = geo(k), add = (m, g, c) => { if (sx < 0) { g.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } b.add(m, g, c); }; g.userData.kleur = k.kleur.slice(); b.add('leer', g);
    // manchet over de mouw, met klittenband en een treklusje
    add('leer', limb([[.0165, 0, -.084], [.015, 0, -.104], [.013, 0, -.122]], t => [lerp(.0262, .0335, t), lerp(.0305, .0355, t)], { seg: 26, n: 26, up: [0, 1, 0], capA: false, capB: false, bump: (t, f) => .035 * Math.sin(t * 19 + 1.6 * Math.sin(f + 1)) * (1 - t * .5) + (t > .9 ? .03 : 0) }), '#8d8674');
    add('leer', limb([[.0162, 0, -.0915], [.0155, 0, -.1085]], t => [lerp(.0288, .0325, t), lerp(.0330, .0360, t)], { seg: 3, n: 26, up: [0, 1, 0], capA: false, capB: false }), '#1d1d1a');
    add('leer', box(.0035, .030, .021, [.0465, .008, -.100], [0, -.08, .05], .0014, 2), '#b9781a'); add('leer', box(.003, .007, .017, [.0475, .0195, -.100], [0, -.08, .05], .001), '#2a2925');
  }
  const UA = .305, FA = .275;                                  // lengte boven- en onderarm
  function sleeve(b, len, r0, r1, sd, onder) { // elleboogkant en polskant krijgen de meeste plooien
    const g = geo(mouw(len, r0, r1, onder ? 1 : 0)), N = g.attributes.normal, u = g.attributes.uv; let a = 0; for (let i = 0; i < u.count; i++) { if (u.getX(i) === 0) a = i; else if (u.getX(i) === 1) { const n = V(N.getX(a) + N.getX(i), N.getY(a) + N.getY(i), N.getZ(a) + N.getZ(i)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(i, n.x, n.y, n.z); } } b.add('mouw', g);
    if (onder) { b.add('leer', limb([[0, 0, len - .052], [0, 0, len - .02], [0, 0, len + .012]], t => { const q = lerp(.0415, .0345, t); return [q, q]; }, { seg: 24, n: 28, capA: false, capB: true, bump: (t, f) => .03 * Math.sin(t * 15 + 1.7 * Math.sin(f + sd)) * (1 - t * .6) + (t < .10 ? .035 : 0) }), '#7b7565'); for (const [a, w, q, k] of [[-.031, .0165, .0402, '#1d1d1a'], [-.0525, .004, .0432, '#26251f'], [.002, .003, .0368, '#4a4537']]) b.add('leer', limb([[0, 0, len + a], [0, 0, len + a + w]], t => [q - (w > .01 ? .002 * t : 0), q - (w > .01 ? .002 * t : 0)], { seg: 3, n: 28, capA: false, capB: false, bump: (t, f) => .03 * Math.sin(((len + a + w * t) - len + .052) / .064 * 15 + 1.7 * Math.sin(f + sd)) * .7 }), k); b.add('leer', box(.024, .0035, .0135, [.004, .0405, len - .0225], [.06, 0, -.10], .0012, 2), '#b9781a'); b.add('leer', box(.007, .004, .012, [.0165, .0385, len - .0225], [.06, 0, -.40], .001), '#2a2925'); b.add('trim', pipe([[.006, .040, len - .050], [.004, .049, len - .064], [-.008, .049, len - .064], [-.010, .040, len - .050]], .0014, 16, 6), '#191917'); } // kap van de handschoen, over de mouw
  }
  const q4 = () => new THREE.Quaternion();
  function solveArm(S, W, pole) { // twee-bots-IK; geeft de elleboog
    const d = W.clone().sub(S), L = clamp(d.length(), .08, UA + FA - .004), dir = d.normalize(), a = (UA * UA - FA * FA + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UA * UA - a * a));
    const pl = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(); return S.clone().addScaledVector(dir, a).addScaledVector(pl, h);
  }
  // Handstand: T langs de greep (duimkant), pols wijst zoveel mogelijk naar de elleboog.
  const _m = new THREE.Matrix4();
  function handPose(grip, T, hint) { const w = hint.clone().sub(grip).normalize(); w.z -= .12; w.addScaledVector(T, -w.dot(T)); if (w.lengthSq() < 1e-4) w.set(0, 0, -1); w.normalize(); const F = w.negate(), X = T.clone().cross(F); return q4().setFromRotationMatrix(_m.makeBasis(X, T, F)); }
  const WR = s => V(s * .013, 0, -.118);
  function arm(parent, x, s, nm) {
    const S = V(x + s * .185, .895, -.385), up = new THREE.Group(), fo = new THREE.Group(), ha = new THREE.Group(); parent.add(up, fo, ha);
    const a = bin(up, nm + 'boven'), b = bin(fo, nm + 'onder'), c = bin(ha, nm + 'hand'); sleeve(a, UA, .064, .056, s); sleeve(b, FA, .0560, .0300, s + 3, true); hand(c, s); a.flush(); b.flush(); c.flush();
    const Z = V(0, 0, 1);
    return { S, pose(p, T, hint) { let h = hint; for (let i = 0; i < 2; i++) h = solveArm(S, WR(s).applyQuaternion(handPose(p, T, h)).add(p), V(s * .75, -1, -.15)); return handPose(p, T, h); }, set(pos, quat) { ha.position.copy(pos); ha.quaternion.copy(quat); const W = WR(s).applyQuaternion(quat).add(pos), E = solveArm(S, W, V(s * .75, -1, -.15)); up.position.copy(S); up.quaternion.setFromUnitVectors(Z, E.clone().sub(S).normalize()); fo.position.copy(E); fo.quaternion.setFromUnitVectors(Z, W.clone().sub(E).normalize()); } };
  }
  const drv = new THREE.Group(); body.add(drv);
  Q = .64 * QF;
  const armL = arm(drv, DX, 1, 'arm-l-'), armR = arm(drv, DX, -1, 'arm-r-');
  Q = .42 * QF; bijH = true;
  // bijrijder: vaste armen met routeboek, in de vaste bak gebakken
  {
    const g = new THREE.Group(), l = arm(g, -DX, 1, ''), r = arm(g, -DX, -1, ''), ctr = V(-DX, .735, .06);
    for (const [a, s] of [[l, 1], [r, -1]]) { const p = ctr.clone().add(V(s * .125, .0, -.015)), T = V(s * -.15, .75, .55).normalize(); a.set(p, handPose(p, T, V(-DX + s * .34, .62, -.2))); }
    g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) { const k = Object.keys(M).find(n => M[n] === o.material), gg = o.geometry.clone().applyMatrix4(o.matrixWorld); const c = gg.attributes.color; bb.add(k, gg); if (c) gg.setAttribute('color', c); } });
    const bk = T4([-DX, .74, .065], [-.92, 0, 0]);
    for (const s of [1, -1]) { bb.add('shiny', box(.122, .19, .003, [s * .063, 0, .004], [0, s * .16, 0], .001, 1).applyMatrix4(bk), '#ece6d4'); bb.add('trim', box(.128, .198, .003, [s * .066, 0, -.004], [0, s * .16, 0], .001, 1).applyMatrix4(bk), '#44562f'); for (let k = 0; k < 7; k++) bb.add('trim', box(lerp(.06, .095, rnd()), .0035, .0006, [s * .063, .07 - k * .023, .0062 + Math.abs(0)], [0, s * .16, 0], .0002, 1).applyMatrix4(bk), k % 3 ? '#35362f' : '#a86f14'); }
    for (let k = 0; k < 12; k++) bb.add('imetal', new THREE.TorusGeometry(.006, .0009, 6, 14).applyMatrix4(T4([0, -.085 + k * .0155, .001], [PI / 2, 0, 0])).applyMatrix4(bk), '#b9bcbc');
    bb.flush(false); // zit altijd in de schaduw van de eigen auto
  }

  Q = .8 * QF;
  /* ---------- stuur ---------- */
  const HUB = V(DX, .862, .262), TILT = .33, RR = .163;
  const colG = new THREE.Group(); colG.position.copy(HUB); colG.rotation.x = TILT; body.add(colG);
  const stw = new THREE.Group(); colG.add(stw);
  {
    const b = bin(stw, 'stuur');
    b.add('flock', new THREE.TorusGeometry(RR, .0158, 14, 72), '#1b1c1b');
    b.add('cloth', new THREE.TorusGeometry(RR, .0163, 14, 8, .20).applyMatrix4(new THREE.Matrix4().makeRotationZ(PI / 2 - .10)), '#d9951f');
    for (const a of [0, PI, -PI / 2]) { // spaken met uitsparingen
      const sh = new THREE.Shape(); sh.moveTo(.022, -.020); sh.quadraticCurveTo(.08, -.010, RR - .008, -.017); sh.lineTo(RR - .008, .017); sh.quadraticCurveTo(.08, .010, .022, .020); sh.closePath();
      for (const [x, r] of [[.066, .0065], [.092, .0060], [.117, .0065]]) { const h = new THREE.Path(); h.absellipse(x, 0, r * 1.4, r, 0, TAU, true); sh.holes.push(h); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: .003, bevelEnabled: true, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 1, curveSegments: 7 });
      const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, P.getZ(i) + .030 * (1 - sstep(.03, .13, x))); } g.computeVertexNormals();
      b.add('imetal', g.applyMatrix4(new THREE.Matrix4().makeRotationZ(a)), '#2b2d2e');
    }
    // naaf (driver-kant is -z)
    b.add('trim', lathe([[0, -.012], [.020, -.012], [.024, -.009], [.0245, .0], [.034, .004], [.036, .014], [.036, .05], [.03, .09]], 40, [0, 0, .018], [PI / 2, 0, 0]), '#121312');
    b.add('shiny', new THREE.TorusGeometry(.0215, .0016, 8, 40).applyMatrix4(T4([0, 0, .0065])), OKER);
    for (let k = 0; k < 6; k++) { const t = k / 6 * TAU + .5; b.add('imetal', lathe([[0, -.003], [.0032, -.003], [.0036, 0]], 10, [Math.cos(t) * .030, Math.sin(t) * .030, .021], [PI / 2, 0, 0]), '#b4b7b7'); }
    for (const [x, c] of [[.044, '#a51f17'], [-.044, '#2f6b35']]) b.add('shiny', lathe([[0, -.007], [.0065, -.006], [.0075, 0]], 18, [x, 0, .017], [PI / 2, 0, 0]), c);
    // stiksel aan de binnenkant van de krans
    const st = new THREE.BoxGeometry(.0009, .0055, .0014); for (let k = 0; k < 84; k++) { const t = k / 84 * TAU, r = RR - .0159; b.add('trim', st.clone().applyMatrix4(T4([Math.cos(t) * r, Math.sin(t) * r, -.0012], [0, 0, t + .4])), '#8d6a28'); }
    b.flush();
  }

  /* ---------- pook met badeendje, handrem ---------- */
  const lev = new THREE.Group(); lev.position.set(.075, .40, .285); body.add(lev);
  const LT = .435; { const b = bin(lev, 'pook'); b.add('imetal', rod([0, 0, 0], [0, LT, 0], .0085, .0075, 16), '#8f9292'); b.add('flock', rod([0, LT - .115, 0], [0, LT - .012, 0], .0150, .0142, 18), '#1b1c1b'); b.add('imetal', lathe([[.0165, 0], [.0165, .006], [.009, .010]], 20, [0, LT - .012, 0]), '#b9bcbc'); b.add('trim', lathe([[.055, -.06], [.050, -.03], [.036, -.02], [.034, 0], [.022, .012], [.020, .03], [.010, .04]], 24), '#111211'); b.flush(); }
  M.duck = occl(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, clearcoat: .55, clearcoatRoughness: .25, side: DS, sheen: .2 }), .85);
  const duck = new THREE.Group(); duck.position.set(0, LT - .004, 0); lev.add(duck);
  {
    Q = .6 * QF; const b = bin(duck, 'eend'), Y = '#f7c313', k = 1;
    const g = new THREE.SphereGeometry(1, 24, 16), P = g.attributes.position; // lijf: platte onderkant, opgewipt staartje
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const t = sstep(.25, 1, -z); y = y < 0 ? y * .82 : y * (1 - .10 * sstep(.2, .9, z)); y += t * .62 * (1 - .3 * Math.abs(x)); x *= 1 - .45 * t; P.setXYZ(i, x * .0265, y * .0205 + .017, z * .0335); }
    g.computeVertexNormals(); b.add('duck', g, Y);
    b.add('duck', ball(.0205, [0, .0475, .0125], [.98, .98, 1], [0, 0, 0], 32), Y);
    for (const s of [1, -1]) { b.add('duck', ball(1, [s * .0245, .0195, -.004], [.0052, .0115, .0185], [-.25, s * .12, s * -.15], 20), '#efb70e'); b.add('duck', ball(.0034, [s * .0098, .0535, .0285], [.8, 1.2, .7], [0, s * .4, 0], 14), '#14110d'); b.add('duck', ball(.0010, [s * .0096, .0548, .0308], [1, 1, 1], [0, 0, 0], 8), '#ffffff'); }
    b.add('duck', ball(1, [0, .0455, .0335], [.0108, .0032, .0115], [-.12, 0, 0], 20), '#ee6d10'); b.add('duck', ball(1, [0, .0415, .0315], [.0088, .0028, .0088], [.16, 0, 0], 18), '#dc5c0b');
    b.flush();
  }
  const hb = new THREE.Group(); hb.position.set(.115, .40, .06); body.add(hb); { const b = bin(hb, 'handrem'); b.add('imetal', rod([0, 0, 0], [0, .30, .05], .009, .008, 14), '#8f9292'); b.add('flock', rod([0, .20, .033], [0, .31, .052], .0155, .0145, 16), '#1b1c1b'); b.add('shiny', ball(.0165, [0, .315, .053]), '#a51f17'); b.flush(); }

  /* ---------- meters ---------- */
  const faceC = mkCanvas(1024, 392); {
    const g = faceC.getContext('2d'); g.fillStyle = '#0b0c0b'; g.fillRect(0, 0, 1024, 392);
    const dial = (cx, cy, r, n, lab, sub, red, minor) => {
      const gr = g.createRadialGradient(cx, cy, r * .2, cx, cy, r); gr.addColorStop(0, '#1d1e1b'); gr.addColorStop(1, '#0e0f0e'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.strokeStyle = '#6b6a60'; g.lineWidth = 5; g.stroke();
      const A = t => (135 + 270 * t) * PI / 180;
      if (red) { g.strokeStyle = '#c23a1b'; g.lineWidth = 15; g.beginPath(); g.arc(cx, cy, r - 14, A(red), A(1)); g.stroke(); }
      g.strokeStyle = '#f0e9d2'; g.fillStyle = '#f0e9d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * .24}px Arial`;
      for (let i = 0; i <= n * minor; i++) { const t = i / (n * minor), a = A(t), M1 = i % minor === 0; g.lineWidth = M1 ? 7 : 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8)); g.lineTo(cx + Math.cos(a) * (r - (M1 ? 32 : 22)), cy + Math.sin(a) * (r - (M1 ? 32 : 22))); g.stroke(); if (M1) g.fillText(lab(i / minor), cx + Math.cos(a) * (r - 58), cy + Math.sin(a) * (r - 58)); }
      g.font = `600 ${r * .125}px Arial`; g.fillStyle = '#c9a24a'; g.fillText(sub, cx, cy + r * .62);
    };
    dial(196, 196, 178, 9, i => i, 'x1000/min', 7.4 / 9, 4); dial(828, 196, 178, 6, i => i * 40, 'km/h', 0, 4);
    g.fillStyle = '#c9a24a'; g.font = '700 22px Arial'; ;
  }
  const faceT = tex(faceC); M.face = occl(new THREE.MeshStandardMaterial({ map: faceT, roughness: .55, emissive: '#ffffff', emissiveMap: faceT, emissiveIntensity: .28 }), .6);
  const digC = mkCanvas(256, 340), digT = tex(digC); M.digits = occl(new THREE.MeshStandardMaterial({ color: '#111', roughness: .35, emissive: '#ffffff', emissiveMap: digT, emissiveIntensity: .95 }), .6);
  const clG = new THREE.Group(); clG.applyMatrix4(CM); body.add(clG); const CW = .308, CH = CW * 392 / 1024, px = (x, y) => [(x / 1024 - .5) * CW, (.5 - y / 392) * CH];
  const flat = (m, w, h, x, y, z) => { const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); a.position.set(x, y, z); a.receiveShadow = true; clG.add(a); return a; };
  flat(M.face, CW, CH, 0, 0, -.0055); { const [x, y] = px(512, 172); flat(M.digits, .070, .093, x, y, -.0045); }
  const needleM = new THREE.MeshStandardMaterial({ color: '#e06a1c', emissive: '#e0561c', emissiveIntensity: .45, roughness: .5 });
  function needle(cx, cy, r) { const s = new THREE.Shape(); s.moveTo(-.002, -r * .2); s.lineTo(.002, -r * .2); s.lineTo(.0006, r * .84); s.lineTo(-.0006, r * .84); const g = mergeGeometries([new THREE.ExtrudeGeometry(s, { depth: .0008, bevelEnabled: false }), new THREE.CylinderGeometry(r * .12, r * .13, .003, 20).rotateX(PI / 2).toNonIndexed()]); const m = new THREE.Mesh(g, needleM), [x, y] = px(cx, cy); m.position.set(x, y, -.0025); m.castShadow = true; clG.add(m); return m; }
  const k392 = CW / 1024, nTach = needle(196, 196, 178 * k392), nSpd = needle(828, 196, 178 * k392);
  const setNeedle = (m, t) => { m.rotation.z = (135 - 270 * clamp(t)) * PI / 180; };
  let lastDig = '';
  function drawDigits(gear, kmh, leds, boost = 0) {
    const key = gear + '|' + kmh + '|' + leds + '|' + (boost = Math.round(boost * 12)); if (key === lastDig) return; lastDig = key;
    const g = digC.getContext('2d'); g.fillStyle = '#050605'; g.fillRect(0, 0, 256, 340); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 7; i++) { g.fillStyle = i < leds ? (i < 3 ? '#4fae4a' : i < 5 ? '#e5a52a' : '#e33a20') : '#1c1e1b'; g.beginPath(); g.arc(28 + i * 33.3, 28, 12, 0, TAU); g.fill(); }
    for (let i = 0; i < 12; i++) { g.fillStyle = i < boost ? (i < 9 ? '#e5a52a' : '#e33a20') : '#1c1e1b'; g.fillRect(230, 226 - i * 14, 16, 10); } // turbodruk
    g.fillStyle = '#ffd98a'; g.font = '800 190px Arial'; g.fillText(gear < 0 ? 'R' : gear === 0 ? 'N' : gear, 128, 150);
    g.fillStyle = '#f0ead8'; g.font = '700 74px Arial'; g.fillText(kmh, 128, 272); g.fillStyle = '#8f8d80'; g.font = '600 24px Arial'; g.fillText('km/h', 128, 321); digT.needsUpdate = true;
  }
  // tekstjes op het middenpaneel
  const labC = mkCanvas(1024, 1024); { const g = labC.getContext('2d'); opschriften(g); g.fillStyle = '#d9d3bf'; g.textAlign = 'center'; g.font = '600 19px Arial'; ['STROOM', 'POMP', 'KOELING', 'LAMPEN', 'WISSER', 'NOOD'].forEach((t, i) => g.fillText(t, 384 + (-.115 + i * .046) * 2560, 210 - .066 * 2560 + 4)); ['REMBAL.', 'DIFF', 'WARMTE', 'START', 'SPROEI'].forEach((t, i) => g.fillText(t, 384 + [-.10, -.048, .004, .062, .11][i] * 2560, 210 + .056 * 2560)); g.strokeStyle = '#c98a1e'; g.lineWidth = 3; g.strokeRect(22, 14, 724, 392); g.fillStyle = '#c98a1e'; g.font = '800 20px Arial'; g.fillText('DAS  71', 384, 210 + .073 * 2560); }
  M.panel.map = tex(labC);
  opschrift('paneel', .30, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .0006)));

  /* ---------- stof op de voorruit ---------- */
  {
    const c = mkCanvas(1024, 384), g = c.getContext('2d'), rr = rng(9); // x: +.7..-.7 , y: .92..1.35
    const X = x => (.7 - x) / 1.4 * 1024, Y = y => (1.36 - y) / .45 * 384;
    g.fillStyle = 'rgba(216,200,168,.20)'; g.fillRect(0, 0, 1024, 384);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${205 + rr() * 30 | 0},${188 + rr() * 25 | 0},150,${.05 + rr() * .22})`; const r = .4 + rr() * rr() * 1.7; g.beginPath(); g.arc(rr() * 1024, rr() * 384, r, 0, TAU); g.fill(); }
    // geveegde bogen
    g.globalCompositeOperation = 'destination-out';
    for (const cx of [.50, -.06]) { g.save(); g.translate(X(cx), Y(.915)); g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, 330, 345, 0, -PI * .985, -PI * .02); g.closePath(); g.fillStyle = 'rgba(0,0,0,.80)'; g.fill(); g.restore(); }
    g.globalCompositeOperation = 'source-over';
    for (const cx of [.50, -.06]) { g.save(); g.translate(X(cx), Y(.915)); for (let i = 0; i < 26; i++) { const r = 90 + rr() * 245, a = -PI * (.05 + rr() * .8), b = a - .15 - rr() * .9; g.strokeStyle = `rgba(222,206,172,${.03 + rr() * .07})`; g.lineWidth = .6 + rr() * 2.4; g.beginPath(); g.ellipse(0, 0, r, r * 1.045, 0, Math.max(b, -PI * .97), a); g.stroke(); } g.strokeStyle = 'rgba(214,196,160,.26)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 332, 347, 0, -PI * .97, -PI * .03); g.stroke(); g.restore(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,98,66,${.18 + rr() * .35})`; const x = rr() * 1024, y = rr() * 384, r = .5 + rr() * 1.1; g.beginPath(); g.ellipse(x, y, r, r * (1 + rr()), 0, 0, TAU); g.fill(); }
    M.dust = new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, opacity: .8, depthWrite: false, roughness: 1, side: DS, envMapIntensity: .5 });
    B.add('dust', both(SURF.cab, { u0: 0, u1: 1.15, nu: 34, nv: 22, keep: [wsF], off: -.007, uv: (u, p, mir) => { const x = mir ? -p[0] : p[0]; return [(.7 - x) / 1.4, 1 - (1.36 - p[1]) / .45]; } }));
  }

  { const z = new THREE.Mesh(mergeGeometries(both(SURF.cab, { u0: .4, u1: 2.6, nu: 28, nv: 10, keep: [sideA], off: -.007, uv: (u, p) => [2 + p[2] / 1.4, (p[1] - .92) / .45] })), M.dust); z.name = 'zijruit'; z.visible = false; body.add(z); }

  Q = .45 * QF;
  /* ---------- wielen (instanced) ---------- */
  M.rim = std({ roughness: .38 }); M.rubber = std({ roughness: .93, normalMap: grainN, normalScale: new THREE.Vector2(.5, .5) }); UVSCALE.rubber = 8;
  const wh = new THREE.Group(), WB = bin(wh, 'wiel'), CB = bin(wh, 'klauw');
  {
    const ex = [0, 0, -PI / 2]; // lathe-as y -> +x (buitenkant)
    WB.add('rubber', lathe([[.192, -.088], [.200, -.098], [.232, -.107], [.268, -.108], [.292, -.100], [.303, -.082], [.306, -.04], [.306, .04], [.303, .082], [.292, .100], [.268, .108], [.232, .107], [.200, .098], [.192, .088]], 64, [0, 0, 0], ex), '#1c1b19');
    const N = 25; for (let k = 0; k < N; k++) for (const [x, w, l, o, sk] of [[-.082, .038, .036, 0, .2], [-.034, .036, .030, .5, -.35], [.012, .034, .030, 0, .35], [.052, .030, .030, .5, -.3], [.088, .034, .036, .1, .2]]) { const t = (k + o) / N * TAU, r = .308 - (Math.abs(x) > .07 ? .005 : 0); const g = new THREE.BoxGeometry(w, .015, l); g.setIndex([...g.index.array].filter((_, q) => q < 18 || q > 23)); g.applyMatrix4(T4([0, 0, 0], [0, sk, 0])); g.applyMatrix4(T4([x, r, 0], [0, 0, Math.abs(x) > .07 ? -Math.sign(x) * .28 : 0])); g.applyMatrix4(new THREE.Matrix4().makeRotationX(t)); WB.add('rubber', g, k % 3 ? '#211f1c' : '#3a3124'); }
    // velg: bed, rand, spaken
    WB.add('rim', lathe([[.196, .094], [.203, .090], [.203, .082], [.194, .078], [.186, .060], [.180, .02], [.180, -.07], [.196, -.088], [.202, -.092]], 64, [0, 0, 0], ex), '#ffffff'); WB.add('rim', lathe([[.180, .02], [.176, .02], [.176, -.07], [.180, -.07]], 48, [0, 0, 0], ex), '#4a4a48');
    for (let k = 0; k < 7; k++) for (const o of [-1, 1]) { const a = (k / 7) * TAU; const pts = [[.055, Math.cos(o * .10) * .036, Math.sin(o * .30) * .036], [.062, .09, o * .014], [.060, .14, o * .024], [.052, .184, o * .040]]; WB.add('rim', limb(pts, t => [lerp(.0115, .0085, t), lerp(.015, .017, t)], { seg: 12, n: 10, up: [1, 0, 0] }), '#ffffff', new THREE.Matrix4().makeRotationX(a)); }
    WB.add('rim', lathe([[0, .066], [.022, .066], [.026, .062], [.030, .058], [.050, .056], [.058, .046], [.060, .02], [.05, 0]], 36, [0, 0, 0], ex), '#ffffff'); WB.add('metal', lathe([[0, .072], [.014, .072], [.017, .066]], 24, [0, 0, 0], ex), '#c98a1e');
    for (let k = 0; k < 5; k++) { const t = k / 5 * TAU; WB.add('metal', new THREE.CylinderGeometry(.007, .0075, .016, 6).applyMatrix4(T4([.062, Math.cos(t) * .040, Math.sin(t) * .040], ex)), '#6f7172'); }
    // remschijf met sleuven
    WB.add('metal', lathe([[.06, .012], [.085, .012], [.088, .004], [.150, .004], [.152, .002], [.152, -.018], [.150, -.020], [.06, -.020]], 56, [0, 0, 0], ex), '#8c8a86');
    for (let k = 0; k < 12; k++) WB.add('dark', new THREE.BoxGeometry(.001, .05, .0028).applyMatrix4(T4([.0048, .118, 0], [.5, 0, 0])).applyMatrix4(new THREE.Matrix4().makeRotationX(k / 12 * TAU)));
    CB.add('gloss', limb([[-.006, .150 * Math.sin(.45), .150 * Math.cos(.45)], [-.006, .142, .055 + .0], [-.006, .150 * Math.sin(1.55), .150 * Math.cos(1.55)]].map((p, i) => { const a = lerp(.5, 1.3, i / 2) + PI / 2; return [-.006, Math.sin(a) * .135, Math.cos(a) * .135]; }), () => [.032, .030], { seg: 16, n: 14, up: [1, 0, 0] }), '#b87c18');
    CB.add('metal', rod([-.05, 0, 0], [-.30, .03, 0], .02), '#55585a'); CB.add('black', rod([-.09, .02, 0], [-.13, .38, -.02], .028), '#b87c18');
  }
  const wheelMeshes = [], fixedMeshes = [];
  for (const [l, out] of [[WB.flush(), wheelMeshes], [CB.flush(), fixedMeshes]]) for (const m of Object.values(l)) { const im = new THREE.InstancedMesh(m.geometry, m.material, 4); im.name = m.name; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(im); out.push(im); }
  const WHEELS = [[1, AX.zf], [-1, AX.zf], [1, AX.zr], [-1, AX.zr]];

  /* ---------- lak ---------- */
  const looks = [
    { id: 'das', name: 'Das (mosgroen)', groen: '#36471f', creme: '#e9e2cd', oker: '#c98516', rim: '#cfc7b1', num: '#26331a' },
    { id: 'schemer', name: 'Schemer (nachtgroen)', groen: '#14211c', creme: '#c98516', oker: '#e9e2cd', rim: '#c08a2c', num: '#14211c' },
    { id: 'rijp', name: 'Rijp (gebroken wit)', groen: '#e6dfca', creme: '#3f5428', oker: '#c98516', rim: '#3a3c38', num: '#e6dfca' },
    { id: 'klei', name: 'Klei (oker)', groen: '#b87a18', creme: '#ede6d3', oker: '#2f3f1e', rim: '#cfc7b1', num: '#2f3f1e' },
  ];
  function paintLook(L) {
    const g = paintC.getContext('2d'), o = ormC.getContext('2d'), rr = rng(5); g.setTransform(PS, 0, 0, PS, 0, 0); g.fillStyle = L.groen; g.fillRect(0, 0, 4096, 2048);
    o.setTransform(PS, 0, 0, PS, 0, 0); o.fillStyle = 'rgb(255,95,0)'; o.fillRect(0, 0, 2048, 1024);
    const K = 4096 / TUB.L, sOf = z => TUB.seg[0] + TUB.seg[1] + (TUB.zf - TUB.rf - z);
    for (const sd of [0, 1]) {
      const y0 = sd * 620; g.save(); g.beginPath(); g.rect(0, y0, 4096, 616); g.clip();
      const X = s => sd ? 4096 - s * K : s * K, Y = y => y0 + 8 + (.93 - y) * 731; const poly = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fill(); };
      const curve = (c, a, b) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 80; i++) { const z = lerp(2, -1.95, i / 80); g[i ? 'lineTo' : 'moveTo'](X(sOf(z)), Y(a(z))); } for (let i = 80; i >= 0; i--) { const z = lerp(2, -1.95, i / 80); g.lineTo(X(sOf(z)), Y(b(z))); } g.closePath(); g.fill(); };
      // lichte onderzijde die naar achteren oploopt, met okeren bies: een dassenflank
      const top = z => .44 + .30 * sstep(1.0, -1.7, z) + .02 * Math.sin(z * 2.2);
      curve(L.creme, top, () => .1); curve(L.oker, z => top(z) + .040, z => top(z) + .016);
      // neus: lichte snuit tussen de donkere strepen
      poly(L.creme, [[0, .95], [.165, .95], [.20, .1], [0, .1]]); poly(L.creme, [[.44, .95], [1.13, .95], [1.22, .1], [.40, .1]]); poly(L.oker, [[.165, .95], [.185, .95], [.22, .1], [.20, .1]]);
      // startnummer op de deur
      const nx = X(sOf(.20)), ny = Y(.645); g.fillStyle = L.id === 'rijp' ? L.creme : '#ede6d3'; g.strokeStyle = L.oker; g.lineWidth = 9; g.beginPath(); g.roundRect(nx - 172, ny - 138, 344, 262, 26); g.fill(); g.stroke();
      g.fillStyle = L.num; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 212px "Arial Black", Arial'; g.fillText('71', nx, ny - 14); g.font = '800 27px Arial'; g.fillText('RALLY TOLDIJK', nx, ny + 94);
      g.font = 'italic 900 74px "Arial Black", Arial'; g.fillStyle = L.groen; g.fillText('DAS', X(sOf(-.645)), Y(.40)); g.font = '700 25px Arial'; g.fillStyle = L.creme; g.fillText('Strijklicht', X(sOf(-.68)), Y(.80)); 
      // zwarte onderrand
      g.fillStyle = '#141513'; g.fillRect(0, Y(.255), 4096, 200);
      // modder: opspattend achter de wielen, stof onderaan
      const mud = (s, y, r, al) => { const x = X(s), yy = Y(y); g.fillStyle = `rgba(${96 + rr() * 26 | 0},${76 + rr() * 20 | 0},${50 + rr() * 14 | 0},${al})`; g.beginPath(); g.ellipse(x, yy, r, r * (.7 + rr() * .6), rr() * 3, 0, TAU); g.fill(); o.fillStyle = `rgba(0,240,0,${al})`; o.beginPath(); o.arc(x / 2, yy / 2, r / 2 * 1.05, 0, TAU); o.fill(); };
      const gr = g.createLinearGradient(0, Y(.62), 0, Y(.22)); gr.addColorStop(0, 'rgba(128,106,74,0)'); gr.addColorStop(1, 'rgba(118,95,64,.62)'); g.fillStyle = gr; g.fillRect(0, y0, 4096, 616);
      const g2 = o.createLinearGradient(0, Y(.66) / 2, 0, Y(.24) / 2); g2.addColorStop(0, 'rgba(60,200,0,0)'); g2.addColorStop(1, 'rgba(20,225,0,.85)'); o.fillStyle = g2; o.fillRect(0, y0 / 2, 2048, 308);
      for (let i = 0; i < 5200; i++) { const w = rr(), z = w < .42 ? AX.zf - .36 - rr() ** 1.8 * 1.5 : w < .78 ? AX.zr - .33 - rr() ** 1.6 * .8 : lerp(2.1, -2.1, rr()); const y = .21 + rr() ** 2.6 * (w < .78 ? .50 : .28); mud(sOf(z), y, 1 + rr() ** 5 * 8, .25 + rr() * .6); }
      for (let i = 0; i < 240; i++) { const w = rr() < .55, z = w ? AX.zf - .40 - rr() ** 1.4 * 1.2 : AX.zr - .30 - rr() * .5, x = X(sOf(z)), y = Y(.24 + rr() ** 1.8 * .42), r = 16 + rr() * 70, q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(104,86,58,${.10 + rr() * .22})`); q.addColorStop(1, 'rgba(104,86,58,0)'); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(1.7, 1); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); o.fillStyle = 'rgba(30,215,0,.10)'; o.beginPath(); o.ellipse(x / 2, y / 2, r * .7, r * .4, 0, 0, TAU); o.fill(); }
      for (let i = 0; i < 150; i++) { const x = X(sOf(lerp(1.9, -1.9, rr()))), y = Y(lerp(.86, .45, rr())), l = 20 + rr() * 150; const q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(96,82,58,${.06 + rr() * .16})`); q.addColorStop(1, 'rgba(96,82,58,0)'); g.fillStyle = q; g.fillRect(x, y, 1 + rr() * 3, l); }
      for (let i = 0; i < 170; i++) { g.strokeStyle = rr() < .5 ? `rgba(20,20,17,${.10 + rr() * .3})` : `rgba(215,210,190,${.08 + rr() * .22})`; g.lineWidth = .6 + rr() * 1.4; const x = X(sOf(lerp(1.9, -1.9, rr()))), y = Y(lerp(.75, .3, rr())), l = 10 + rr() ** 2 * 150; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (rr() - .5) * 14); g.stroke(); } // krassen van takken
      for (let i = 0; i < 900; i++) mud(rr() * .9, .2 + rr() ** 2 * .45, .8 + rr() ** 6 * 7, .2 + rr() * .5); { const x0 = X(TUB.L), x1 = X(TUB.L - .95), q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgba(112,94,66,.40)'); q.addColorStop(.7, 'rgba(112,94,66,.30)'); q.addColorStop(1, 'rgba(112,94,66,0)'); g.fillStyle = q; for (const [y, h] of [[.92, 1], [.66, .8]]) g.fillRect(Math.min(x0, x1), Y(y), Math.abs(x1 - x0), 731 * h); for (let i = 0; i < 260; i++) { const x = X(TUB.L - rr() * .9), y = Y(.2 + rr() * .62), r = 8 + rr() * 50, v = g.createRadialGradient(x, y, 1, x, y, r); v.addColorStop(0, `rgba(${rr() < .6 ? '96,78,52' : '60,58,44'},${.05 + rr() * .2})`); v.addColorStop(1, 'rgba(96,78,52,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); } o.fillStyle = 'rgba(40,215,0,.45)'; o.fillRect(Math.min(x0, x1) / 2, y0 / 2, Math.abs(x1 - x0) / 2, 308); } for (let i = 0; i < 1300; i++) mud(TUB.L - rr() * 1.0, .2 + rr() ** 1.7 * .6, .8 + rr() ** 5 * 8, .2 + rr() * .5);
      g.restore();
    }
    // bovenaanzicht: dassenkop op de motorkap, nummer op het dak
    const TX = z => (z + 2) * 460, TY = x => 1244 + (x + .875) * 460, quad = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(TX(q[1]), TY(q[0])) : g.moveTo(TX(q[1]), TY(q[0]))); g.closePath(); g.fill(); };
    g.save(); g.beginPath(); g.rect(0, 1240, 1900, 808); g.clip();
    quad(L.creme, [[-.165, 2.1], [.165, 2.1], [.135, .9], [-.135, .9]]); for (const s of [1, -1]) { quad(L.creme, [[s * .44, 2.1], [s * .9, 2.1], [s * .9, 1.55], [s * .56, .9], [s * .50, .9]]); quad(L.oker, [[s * .165, 2.1], [s * .185, 2.1], [s * .155, .9], [s * .135, .9]]); }
    quad('#131412', [[-.62, 1.044], [-.45, 1.05], [0, 1.06], [.45, 1.05], [.62, 1.044], [.64, .90], [-.64, .90]].map(q => [q[0], q[1] - .10 * sq(q[0] / .762) + .0]));
    quad(L.creme, [[-.135, .45], [.135, .45], [.16, -1.9], [-.16, -1.9]]); for (const s of [1, -1]) quad(L.oker, [[s * .135, .45], [s * .155, .45], [s * .18, -1.9], [s * .16, -1.9]]);
    g.fillStyle = '#ede6d3'; g.beginPath(); g.arc(TX(-.92), TY(0), 118, 0, TAU); g.fill(); g.strokeStyle = L.oker; g.lineWidth = 7; g.stroke(); g.save(); g.translate(TX(-.92), TY(0)); g.rotate(-PI / 2); g.fillStyle = L.id === 'rijp' ? '#2f3f1e' : L.num; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 122px "Arial Black", Arial'; g.fillText('71', 0, 4); g.restore();
    for (let i = 0; i < 900; i++) { const x = rr() * 1900, y = 1244 + rr() * 805, r = .5 + rr() ** 4 * 2.6; g.fillStyle = `rgba(110,90,60,${.12 + rr() * .3})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.restore(); o.fillStyle = 'rgba(200,120,0,.5)'; o.fillRect(0, 622, 950, 402); o.fillStyle = 'rgb(60,190,0)'; o.fillRect(TX(.86) / 2, 622, 190 * .23, 402);
    for (const k of ['groen', 'creme', 'oker']) { g.fillStyle = L[k]; g.fillRect(SW[k][0], SW[k][1], 180, 180); }
    M.rim.color.set(L.rim); paintT.needsUpdate = ormT.needsUpdate = true;
  }
  const setLook = id => { const L = looks.find(l => l.id === id) || looks[0]; paintLook(L); return L.id; };
  setLook('das');
  B.flush();

  /* ---------- kijkpunt en beweging ---------- */
  const eye = new THREE.Object3D(); eye.position.set(DX - .005, 1.185, -.30); body.add(eye); // iets hoger dan de meters verwachten: zo zie je meer weg over de motorkap
  const eyeBij = new THREE.Object3D(); eyeBij.position.set(-.14, 1.20, -.61); body.add(eyeBij);
  const S = { spin: [0, 0, 0, 0], steer: 0, gear: null, st: 9, dir: 1, v: 0, ax: 0, d: [0, 0], dv: [0, 0], sq: 0, sqv: 0, rpm: 0 };
  const _q = q4(), _e = new THREE.Euler(), _p = V(0, 0, 0), _s = V(1, 1, 1), mat = new THREE.Matrix4();
  function gripOnWheel(s, rot) { // plek en richting van de hand op de krans, in autoruimte
    const lim = 1.45, a = Math.abs(rot), r = a < lim ? rot : Math.sign(rot) * (lim + .75 * Math.tanh((a - lim) / .9)), t = (s > 0 ? .10 : PI - .10) + r;
    const p = V(Math.cos(t) * RR, Math.sin(t) * RR, 0), T = V(-Math.sin(t), Math.cos(t), 0).multiplyScalar(s), e = _e.set(TILT, 0, 0); return { p: p.applyEuler(e).add(HUB), T: T.applyEuler(e) };
  }
  function update(st, dt) {
    uAuto.value.copy(group.matrixWorld).invert(); dt = clamp(dt || 0, 0, .05); const speed = st.speed || 0, steer = clamp(st.steer || 0, -1, 1), sp = st.susp || [0, 0, 0, 0];
    S.steer += (steer - S.steer) * (dt ? 1 - Math.exp(-dt * 22) : 1);
    body.rotation.set(clamp(st.pitch || 0, -.25, .25), 0, clamp(st.roll || 0, -.25, .25));
    // wielen
    const locked = st.handbrake ? .1 : 1;
    WHEELS.forEach(([s, z], i) => {
      S.spin[i] = (S.spin[i] + (st.wiel ? st.wiel[i] / AX.r * dt : (speed + (i > 1 ? (st.spin || 0) * 9 : 0)) / AX.r * dt * (i > 1 ? locked * (1 + clamp(st.slip || 0, 0, 1) * .5 * (st.throttle || 0)) : 1))) % TAU;
      _p.set(s * AX.x, AX.y + clamp(sp[i] || 0, -.09, .09), z); const yaw = (i < 2 ? -S.steer * .50 : 0) + (s < 0 ? PI : 0);
      _q.setFromEuler(_e.set(0, yaw, 0)); mat.compose(_p, _q, _s); fixedMeshes.forEach(m => m.setMatrixAt(i, mat));
      _q.multiply(q4().setFromAxisAngle(V(1, 0, 0), S.spin[i] * s)); mat.compose(_p, _q, _s); wheelMeshes.forEach(m => m.setMatrixAt(i, mat));
    });
    for (const m of [...wheelMeshes, ...fixedMeshes]) m.instanceMatrix.needsUpdate = true;
    // schakelen
    const gear = st.gear ?? 0; if (S.gear !== null && gear !== S.gear) { S.st = 0; S.dir = gear > S.gear ? -1 : 1; } S.gear = gear; S.st += dt;
    const reach = sstep(0, .13, S.st) * (1 - sstep(.27, .46, S.st)), pull = sstep(.12, .18, S.st) * (1 - sstep(.22, .32, S.st));
    lev.rotation.set(-.06 + S.dir * pull * .20, 0, 0); hb.rotation.x += ((st.handbrake ? -.5 : 0) - hb.rotation.x) * (1 - Math.exp(-dt * 18));
    // eendje: gedempte veer op g-krachten en pookslag
    const ax = dt ? (speed - S.v) / dt : 0; S.v = speed; S.ax += (clamp(ax, -15, 15) - S.ax) * (1 - Math.exp(-dt * 10));
    const lat = clamp(st.lat ?? S.steer * speed * speed * .02, -12, 12) + (st.slip || 0) * 2, bumpY = (sp[0] + sp[1]) * 8;
    if (dt) { for (let k = 0; k < 2; k++) { const f = k ? lat * 6.5 : -S.ax * 7 + S.dir * -pull * 130; S.dv[k] += (f - S.d[k] * 430 - S.dv[k] * 6.5) * dt; S.d[k] = clamp(S.d[k] + S.dv[k] * dt, -.6, .6); } S.sqv += (bumpY * 60 + (pull > .5 ? -30 : 0) - S.sq * 700 - S.sqv * 9) * dt; S.sq = clamp(S.sq + S.sqv * dt, -.18, .18); }
    duck.rotation.set(S.d[0], PI + .55, S.d[1], 'ZXY'); duck.scale.set(1 - S.sq * .5, 1 + S.sq, 1 - S.sq * .5);
    // stuur, handen en armen
    const rot = S.steer * 200 / 180 * PI; stw.rotation.z = rot;
    const l = gripOnWheel(1, rot), r = gripOnWheel(-1, rot); armL.set(l.p, armL.pose(l.p, l.T, V(DX + .31, .68, -.12)));
    const qr = armR.pose(r.p, r.T, V(DX - .31, .68, -.12));
    if (reach > 0) { lev.updateMatrix(); const T = V(0, 1, 0).applyEuler(lev.rotation), p = V(0, LT - .062, 0).applyMatrix4(lev.matrix), q2 = armR.pose(p, T, V(DX - .33, .66, -.22)); r.p.lerp(p, reach); r.p.y += Math.sin(reach * PI) * .015; r.p.z -= Math.sin(reach * PI) * .05; qr.slerp(q2, reach); }
    armR.set(r.p, qr);
    // meters
    S.rpm += (clamp(st.rpm || 0) - S.rpm) * (dt ? 1 - Math.exp(-dt * 25) : 1); setNeedle(nTach, .08 + S.rpm * .82); const kmh = Math.round(Math.abs(speed) * 3.6); setNeedle(nSpd, kmh / 240); drawDigits(gear, kmh, S.rpm < .55 ? 0 : Math.ceil((S.rpm - .55) / .42 * 7), clamp(st.boost || 0));
    M.tail.emissiveIntensity = .10 + clamp(st.brake || 0) * 1.0;
  }
  update({ steer: 0, speed: 0, gear: 1, rpm: .1, susp: [0, 0, 0, 0] }, 0);
  return { group, eye, eyeBij, bij: bijG, hideInCockpit: [headG], rijder: [headG, lijfG, drv], update, setLook, looks: looks.map(({ id, name }) => ({ id, name })) };
}
