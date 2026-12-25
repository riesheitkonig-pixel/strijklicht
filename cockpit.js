// Onderdelen voor het beeld vanuit de auto: slijtage op materialen, handschoenen, mouwen, helm, spiegel en opschriften.
// Alles is eigen tekenwerk uit code; geen foto's, merken of modellen van anderen.
import { LICHT } from './licht.js';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const doek = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- slijtage: een gedeelde kaart en een klein stukje shader ----------
   kaart: r = krassen, g = grote vlekken, b = korrel, a = middelgrote bulten */
export function maakSlijt(THREE) {
  const N = LICHT ? 256 : 512, R = rng(4711), c = doek(N, N), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  for (let i = 0; i < 230; i++) {
    const x = R() * N, y = R() * N, a = R() < .6 ? (R() - .5) * .7 : R() * TAU, l = N * (.02 + R() ** 3 * .42), b = (R() - .5) * l * .16; g.strokeStyle = `rgba(255,255,255,${.12 + R() ** 2 * .8})`; g.lineWidth = .5 + R() ** 4 * 1.8;
    for (const ox of [0, x < N / 2 ? N : -N]) for (const oy of [0, y < N / 2 ? N : -N]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l / 2 - Math.sin(a) * b, y + oy + Math.sin(a) * l / 2 + Math.cos(a) * b, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
  }
  const K = g.getImageData(0, 0, N, N).data, d = new Uint8Array(N * N * 4);
  const laag = m => { const v = new Float32Array(m * m).map(() => R()), q = N / m, o = new Float32Array(N * N), s = t => t * t * (3 - 2 * t); for (let y = 0; y < N; y++) { const fy = y / q, iy = fy | 0, b = s(fy - iy), r0 = iy * m, r1 = (iy + 1) % m * m; for (let x = 0; x < N; x++) { const fx = x / q, ix = fx | 0, a = s(fx - ix), j = (ix + 1) % m; o[y * N + x] = lerp(lerp(v[r0 + ix], v[r0 + j], a), lerp(v[r1 + ix], v[r1 + j], a), b); } } return o; };
  const A = laag(4), B = laag(8), C = laag(16), D = laag(32), E = laag(64);
  for (let i = 0; i < N * N; i++) { d[i * 4] = K[i * 4]; d[i * 4 + 1] = 255 * cl((A[i] * .42 + B[i] * .28 + C[i] * .18 + D[i] * .12 - .5) * 1.7 + .5); d[i * 4 + 2] = 255 * cl(R() * .75 + E[i] * .25); d[i * 4 + 3] = 255 * cl((D[i] * .5 + E[i] * .5 - .5) * 1.5 + .5); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  const tSlijt = { value: t }, uAuto = { value: new THREE.Matrix4() };
  // kras, stof, rand, vuil: 0..1; ruw = verschil in ruwheid; bult = relief in m; occ = deel van het hemellicht dat binnenkomt; sch = kaarten per meter
  function slijt(m, { kras = .3, stof = .4, rand = 0, vuil = .3, ruw = .25, bult = .0004, occ = .75, sch = 3, randK = '#8d8c86', stofK = '#8f8470', randM = 0 } = {}) {
    const U = { tSlijt, uAuto, uS1: { value: new THREE.Vector4(kras, stof, rand, vuil) }, uS2: { value: new THREE.Vector4(ruw, bult, occ, sch) }, uRandK: { value: new THREE.Color(randK) }, uStofK: { value: new THREE.Color(stofK) }, uRandM: { value: randM } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uAuto;varying vec3 vLP,vLN,vAP,vAN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLP=position;vLN=normal;{mat4 q=uAuto*modelMatrix;vAP=(q*vec4(transformed,1.)).xyz;vAN=mat3(q)*normal;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tSlijt;uniform vec4 uS1,uS2;uniform vec3 uRandK,uStofK;uniform float uRandM;varying vec3 vLP,vLN,vAP,vAN;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
vec4 sA,sB;float sStof,sRand,sKras;{vec3 n=abs(vLN),p=vLP*uS2.w,a=dFdx(p),b=dFdy(p);bool X=n.x>n.y&&n.x>n.z,Y=!X&&n.y>n.z;vec2 q=X?p.zy:Y?p.xz:p.xy,qa=X?a.zy:Y?a.xz:a.xy,qb=X?b.zy:Y?b.xz:b.xy;
 sA=textureGrad(tSlijt,q,qa,qb);sB=textureGrad(tSlijt,q.yx*.21+.37,qa.yx*.21,qb.yx*.21);
 vec3 ap=normalize(vAN)*(gl_FrontFacing?1.:-1.);float dp=length(fwidth(vLP)),kr=length(fwidth(normalize(vLN)))/max(dp,1e-5);
 sRand=uS1.z*smoothstep(70.,230.,kr)*smoothstep(.005,.0015,dp)*smoothstep(.36,.62,sB.a*.55+sA.g*.45+sA.b*.12);
 sKras=uS1.x*sA.r*smoothstep(.3,.7,sB.g+.15);
 sStof=uS1.y*(smoothstep(.1,.95,ap.y)*(.25+.75*smoothstep(.3,.72,sB.g))*(.7+.3*sA.b)+.18*smoothstep(.55,.8,sB.g));
 diffuseColor.rgb*=1.+uS1.w*((sB.g-.5)*1.1+(sA.g-.5)*.7+(sA.b-.5)*.22);
 diffuseColor.rgb=mix(diffuseColor.rgb,uRandK,clamp(sRand+sKras*.42,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,uStofK,sStof*.5);}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+uS2.x*((sB.g-.5)*1.3+(sA.a-.5)*.6)+sStof*.35-sKras*.12,.06,1.);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,uRandM,sRand);metalnessFactor*=1.-sStof*.6;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float h=uS2.y*(sA.a*1.2+sA.b*.35-sA.r*uS1.x*.9);vec3 e=dFdx(-vViewPosition),f=dFdy(-vViewPosition),r1=cross(f,normal),r2=cross(normal,e);float de=dot(e,r1);normal=normalize(abs(de)*normal-sign(de)*(dFdx(h)*r1+dFdy(h)*r2));}`)
        // hoeveel daglicht komt hier? ramen boven, donker in de voetenruimte en onder het dashboard
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
{float y=vAP.y,z=vAP.z,L=mix(.15,1.,smoothstep(.36,.98,y));L*=mix(1.,.38,smoothstep(.40,.56,z)*smoothstep(.85,.76,y));L*=.8+.2*dot(normalize(vAN)*(gl_FrontFacing?1.:-1.),vec3(0.,.6,.8));
 L=mix(L*uS2.z,1.,smoothstep(.785,.81,abs(vAP.x)));vec3 w=L*vec3(1.09,1.,.88);reflectedLight.indirectDiffuse*=w;reflectedLight.indirectSpecular*=w;
#ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=L;
#endif
}`);
    };
    m.customProgramCacheKey = () => 'slijt'; return m;
  }
  return { slijt, uAuto };
}

/* ---------- vorm uit een afstandsfunctie (surface nets) ---------- */
function kern(f, lo, hi, st) {
  const n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / st) + 1), [X, Y, Z] = n, D = new Float32Array(X * Y * Z).fill(1), I = (i, j, k) => (k * Y + j) * X + i, W = (k, i) => lo[k] + i * st, B = 4, bs = st * B * .9;
  for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B) for (let i = 0; i < X; i += B) {
    const m = f(W(0, i + 1.5), W(1, j + 1.5), W(2, k + 1.5)); const ver = Math.abs(m) > bs * 1.25;
    for (let c = k; c < Math.min(Z, k + B); c++) for (let b = j; b < Math.min(Y, j + B); b++) for (let a = i; a < Math.min(X, i + B); a++) D[I(a, b, c)] = ver ? m : f(W(0, a), W(1, b), W(2, c));
  }
  const id = new Int32Array(X * Y * Z).fill(-1), pos = [], idx = [];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let s = [0, 0, 0], c = 0; const v = (a, b, e) => D[I(i + a, j + b, k + e)], z0 = v(0, 0, 0) < 0; let al = true; for (let q = 1; q < 8 && al; q++) al = v(q & 1, q >> 1 & 1, q >> 2) < 0 === z0; if (al) continue;
    for (let ax = 0; ax < 3; ax++) for (let q = 0; q < 4; q++) { const p = [0, 0, 0], u = (ax + 1) % 3, w = (ax + 2) % 3; p[u] = q & 1; p[w] = q >> 1; const a = v(...p); p[ax] = 1; const b = v(...p); if (a < 0 === b < 0) continue; const t = a / (a - b); p[ax] = t; for (let r = 0; r < 3; r++) s[r] += p[r]; c++; }
    id[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + s[0] / c) * st, lo[1] + (j + s[1] / c) * st, lo[2] + (k + s[2] / c) * st);
  }
  const stap = [1, X, X * Y];
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = I(i, j, k), a = D[o] < 0; for (let ax = 0; ax < 3; ax++) if (D[o + stap[ax]] < 0 !== a) { const u = stap[(ax + 1) % 3], w = stap[(ax + 2) % 3], q = [id[o - u - w], id[o - w], id[o], id[o - u]]; if (q.includes(-1)) continue; a ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  const nor = new Array(pos.length), e = st * .6; for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = c / l; }
  return { pos, nor, idx };
}

/* ---------- racehandschoen ----------
   linkerhand om een buis langs +y (duim boven), vingers vooruit (+z). Geeft {pos,nor,idx,kleur}. */
const kap = (px, py, pz, a, b, ra, rb) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], ex = px - a[0], ey = py - a[1], ez = pz - a[2], t = cl((ex * dx + ey * dy + ez * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(ex - dx * t, ey - dy * t, ez - dz * t) - lerp(ra, rb, t); };
const mn = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export function handschoen(gr = .0165, kleuren, grof = false) {
  const pol = (f, r, y) => [Math.cos(f) * r, y, Math.sin(f) * r];
  const V = [[.0315, .0099, 1], [.0106, .0103, 1.04], [-.0104, .0100, 1], [-.0302, .0088, .9]].map(([y, r, l]) => { const R = gr + r - .0012; return { y, r, p: [[.0335, y, -.013], pol(.55, R + .0075, y), pol(1.55 * l, R + .001, y), pol(2.55 * l, R, y * .97)] }; });
  const duim = [[.013, .013, -.078], [.009, .036, -.047], [-.002, .054, -.0350], [-.0075, .0745, -.0285]], dr = [.0172, .0148, .0128, .0114];
  const f = (x, y, z) => {
    let v = 1; for (const F of V) { let d = 1; for (let i = 0; i < 3; i++) d = Math.min(d, kap(x, y, z, F.p[i], F.p[i + 1], F.r * (i ? 1 - .04 * i : 1.1), F.r * (1 - .04 * (i + 1)))); // gewrichten iets dikker, met plooien ertussen
      for (const i of [1, 2]) { const q = F.p[i], h = Math.hypot(x - q[0], y - q[1], z - q[2]); d += .0011 * Math.exp(-(((h - F.r * 1.12) / .0016) ** 2)) * (i === 1 ? .7 : 1); } v = v === 1 ? d : mn(v, d, .0022); }
    let h = 1; for (const F of V) h = mn(h, kap(x, y, z, [.0195, F.y * .62, -.092], F.p[0], .0150, .0125), .012);
    h = mn(h, kap(x, y, z, [.017, 0, -.112], [.019, 0, -.080], .0225, .022), .016);
    let d = 1; for (let i = 0; i < 3; i++) d = Math.min(d, kap(x, y, z, duim[i], duim[i + 1], dr[i], dr[i + 1])); { const q = duim[2], r = Math.hypot(x - q[0], y - q[1], z - q[2]); d += .0010 * Math.exp(-(((r - .0125) / .0016) ** 2)); }
    h = mn(h, d, .010); h = mn(h, v, .0055);
    // plooien boven de pols en een dik kussen over de knokkels
    h -= .0009 * ss(-.050, -.082, z) * Math.sin(z * 560 + Math.sin(y * 120) * 1.4 + x * 90);
    const kx = x - .0445, kz = z + .010; const kn = Math.max(Math.hypot(kx * .9, kz * .52) - .0062, Math.abs(y - .0006) - .0375) + .0016 * Math.abs(Math.sin((y - .0006) * 151)); return mn(h, kn, .0016);
  };
  const k = kern(f, [-.046, -.052, -.128], [.060, .094, .050], (LICHT ? .0050 : .0030) * (grof ? 1.6 : 1)), [licht, donker, kus, naad] = kleuren, C = new Float32Array(k.pos.length);
  for (let i = 0; i < k.pos.length; i += 3) {
    const x = k.pos[i], y = k.pos[i + 1], z = k.pos[i + 2], nx = k.nor[i], nz = k.nor[i + 2], hoek = Math.atan2(z, x), r = Math.hypot(x, z);
    let v = 1; for (const F of V) for (let q = 0; q < 3; q++) v = Math.min(v, kap(x, y, z, F.p[q], F.p[q + 1], F.r, F.r)); const vinger = v < .002 && z > -.012, dm = kap(x, y, z, duim[1], duim[3], .0146, .0114) < .0024 && y > .040;
    const binnen = vinger ? (r < gr + .0095 || hoek > 2.05 ? 1 : 0) : dm ? (y - (z + .028) * .5 > .073 || nx * .35 + nz > .62 ? 1 : 0) : (x - y * .30 < .0085 && z > -.088 && y < .038 ? 1 : 0), kn = Math.hypot((x - .0445) * .9, (z + .010) * .52) < .0088 && Math.abs(y) < .040 && nx > .1;
    const lijn = !kn && (vinger ? Math.abs(hoek - 2.05) < .05 || Math.abs(hoek - .42) < .04 : dm ? Math.abs(y - (z + .028) * .5 - .073) < .0013 || Math.abs(y - .050) < .0011 : Math.abs(z + .052 + x * .3) < .0013 && nx > .1 || Math.abs(x - y * .30 - .0092) < .0011 && z > -.088);
    const c = kn ? kus : lijn ? naad : binnen ? donker : licht, vuil = vinger ? 1 - .22 * ss(.8, 2, hoek) : dm ? .92 : 1, n = Math.sin(x * 310 + y * 170) * Math.sin(y * 260 - z * 190) * .05; for (let q = 0; q < 3; q++) C[i + q] = c[q] * (vuil + n);
  }
  k.kleur = C; return k;
}
export function spiegelX(k) { const pos = k.pos.slice(), nor = k.nor.slice(), idx = k.idx.slice(); for (let i = 0; i < pos.length; i += 3) { pos[i] *= -1; nor[i] *= -1; } for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } return { pos, nor, idx, kleur: k.kleur }; }

/* ---------- mouw: losse stof met plooien, naden en een bies ---------- */
// richel: scherpe plooi. deel 0 = bovenarm (elleboog bij t=1), 1 = onderarm (elleboog bij t=0, pols bij 1)
const richel = s => { const a = 1 - Math.abs(s); return a * a * a; };
const druk = (t, deel) => .30 + Math.exp(-(((t - (deel ? .02 : .98)) / .24) ** 2)) + (deel ? .55 * Math.exp(-(((t - .97) / .16) ** 2)) : .35 * Math.exp(-(((t - .05) / .2) ** 2)));
const plooi = (t, f, deel) => druk(t, deel) * (richel(Math.sin(t * 13 + 1.5 * Math.sin(f + .7 + deel) + .8 * Math.sin(2 * f + 2))) * .6 + richel(Math.sin(t * 21 - 1.7 * Math.sin(f - 1.1) + 1.1 * Math.cos(2 * f + deel))) * .4);
export function mouw(len, r0, r1, deel) {
  const nt = LICHT ? 26 : 44, nf = LICHT ? 18 : 30, pos = [], uvs = [], idx = [];
  for (let i = -3; i <= nt + 3; i++) {
    const t = cl(i / nt), e = i < 0 ? i / 3 : i > nt ? (i - nt) / 3 : 0, k = Math.sqrt(Math.max(.0004, 1 - (Math.abs(e) * .98) ** 2)), r = lerp(r0, r1, t);
    for (let j = 0; j <= nf; j++) { const f = j / nf * TAU, w = r * k + (0.0105 * plooi(t, f, deel) - .0035) * k; pos.push(Math.cos(f) * w, Math.sin(f) * w * (deel ? 1 : 1.04), t * len + e * r * .9); const u = j / nf; uvs.push(u, 1 - (deel * .5 + (t * .96 + .02) * .5)); if (i < nt + 3 && j < nf) { const a = (i + 3) * (nf + 1) + j, b = a + nf + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  }
  return { pos, uvs, idx };
}
export function mouwBeeld(THREE, K) {
  const s = LICHT ? .5 : 1, W = 512 * s, H = 1024 * s, c = doek(W, H), g = c.getContext('2d'), R = rng(88); g.scale(s, s); g.fillStyle = K.stof; g.fillRect(0, 0, 512, 1024);
  // u loopt rond de arm: 128 = bovenop. Bies over de lengte, naden, gestikte vakken
  for (const [y0, h] of [[0, 512], [512, 512]]) {
    g.fillStyle = K.donker; g.fillRect(330, y0, 110, h);                       // rekpaneel aan de onderkant
    g.fillStyle = K.licht; g.fillRect(101, y0, 54, h); g.fillStyle = K.bies; g.fillRect(109, y0, 38, h);
    g.setLineDash([7, 4]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(214,206,184,.55)'; for (const x of [97, 159, 326, 444]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); } g.setLineDash([]);
    g.strokeStyle = 'rgba(0,0,0,.38)'; g.lineWidth = 2.5; for (const x of [100, 156, 329, 441]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); } for (let x = 334; x < 440; x += 9) { g.strokeStyle = 'rgba(0,0,0,.30)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); }
  }
  // opgenaaid lapje op de onderarm en een op de bovenarm
  const lap = (x, y, w, h, t, a, b) => { g.save(); g.translate(x, y); g.scale(1, -1); g.rotate(-Math.PI / 2); g.fillStyle = a; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(20,20,16,.7)'; g.lineWidth = 2; g.setLineDash([5, 3]); g.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8); g.setLineDash([]); g.fillStyle = b; g.font = `800 ${h * .5}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 2); g.restore(); };
  lap(206, 720, 168, 58, 'TOLDIJK', K.licht, K.donker); lap(214, 250, 120, 74, '71', K.bies, K.donker);
  for (let i = 0; i < 90; i++) { const x = R() * 512, y = R() * 1024, r = 10 + R() * 70, q = g.createRadialGradient(x, y, 1, x, y, r), a = R() < .5; q.addColorStop(0, a ? `rgba(15,14,11,${.05 + R() * .16})` : `rgba(168,150,118,${.03 + R() * .10})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(255,250,230,.07)' : 'rgba(0,0,0,.11)'; g.fillRect(R() * 512, R() * 1024, 1 + R() * 2, 1 + R() * 5); }
  const naarKaart = () => { const kaart = new THREE.CanvasTexture(c); kaart.colorSpace = THREE.SRGBColorSpace; kaart.wrapS = THREE.RepeatWrapping; kaart.anisotropy = 8; return kaart; };
  const w = 256 * s, h = 512 * s, v = new Float32Array(w * h), d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) { const deel = y < h / 2 ? 0 : 1, t = (y / h * 2 - deel - .02) / .96; for (let x = 0; x < w; x++) { const u = x / w, f = u * TAU, D = druk(t, deel); let q = .0042 * D * (richel(Math.sin(t * 31 + 2.1 * Math.sin(f * 1 + 2 + deel) + 1.3 * Math.sin(3 * f))) * .6 + richel(Math.sin(t * 47 - 2.4 * Math.cos(f + .4) + 1.6 * Math.sin(2 * f + 1))) * .4) * (.5 + .5 * Math.sin(f * 2 + t * 9)); const px = u * 512; for (const n of [100, 156, 329, 441]) q -= .0011 * Math.exp(-(((px - n) / 5) ** 2)); if (px > 334 && px < 440) q += .0006 * Math.sin((px - 334) / 9 * TAU); v[y * w + x] = q; } }
  const kx = 1 / (2 * .34 / w), ky = 1 / (2 * .58 / h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w, dx = (v[o + (x + 1) % w] - v[o + (x + w - 1) % w]) * kx, dy = (v[Math.min(h - 1, y + 1) * w + x] - v[Math.max(0, y - 1) * w + x]) * ky, l = Math.hypot(dx, dy, 1), i = ((h - 1 - y) * w + x) * 4; d[i] = 127.5 - dx / l * 127.5; d[i + 1] = 127.5 + dy / l * 127.5; d[i + 2] = 127.5 + 127.5 / l; d[i + 3] = 255; }
  const rel = new THREE.DataTexture(d, w, h); rel.wrapS = THREE.RepeatWrapping; rel.magFilter = THREE.LinearFilter; rel.minFilter = THREE.LinearMipmapLinearFilter; rel.generateMipmaps = true; rel.anisotropy = 4; rel.needsUpdate = true;
  // donker in de plooien, licht op de ruggen
  { const p = doek(w, h), q = p.getContext('2d'), I = q.createImageData(w, h); for (let i = 0; i < w * h; i++) { const a = v[i] * 230 - .16; I.data[i * 4] = I.data[i * 4 + 1] = I.data[i * 4 + 2] = a > 0 ? 235 : 0; I.data[i * 4 + 3] = 255 * cl(a > 0 ? a * .14 : -a * 1.5, 0, .42); } q.putImageData(I, 0, 0); g.drawImage(p, 0, 0, 512, 1024); }
  return { kaart: naarKaart(), rel };
}

/* ---------- helm: strijklicht als lage stralen over donkergroen ---------- */
export function helmBeeld(THREE, K) {
  const s = LICHT ? .5 : 1, c = doek(1024 * s, 512 * s), g = c.getContext('2d'), R = rng(31); g.scale(s, s); g.fillStyle = K.groen; g.fillRect(0, 0, 1024, 512);
  const vlak = (k, p) => { g.fillStyle = k; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  // u: 512 = voorkant, 256 en 768 = zijkanten, 0 = achterkant. Stralen komen laag van achteren en lopen naar het vizier
  for (const m of [0, 1]) { const X = x => m ? 1024 - x : x; for (let i = 0; i < 6; i++) { const a = i / 5; vlak(i % 2 ? K.oker : K.creme, [[X(0), 396 - i * 15], [X(0), 404 - i * 15 + 3], [X(405), 236 - a * 214 + 22 - a * 6], [X(405), 236 - a * 214]]); }
    vlak(K.donker, [[X(0), 430], [X(430), 372], [X(430), 512], [X(0), 512]]); vlak(K.creme, [[X(0), 420], [X(430), 362], [X(430), 370], [X(0), 430]]);
    g.save(); g.translate(X(272), 300); g.rotate((m ? 1 : -1) * .13); g.fillStyle = K.creme; g.textAlign = 'center'; g.font = 'italic 900 54px "Arial Black", Arial'; g.fillText('71', m ? 92 : -92, 24); g.font = '800 23px Arial'; g.fillText('TOLDIJK', 0, 92); g.restore(); }
  // steenslag, vegen en vliegen
  for (let i = 0; i < 260; i++) { const x = 512 + (R() + R() + R() - 1.5) * 420, y = R() * 512; g.fillStyle = R() < .5 ? `rgba(20,19,15,${.2 + R() * .5})` : `rgba(226,220,200,${.15 + R() * .45})`; g.beginPath(); g.ellipse(x, y, .5 + R() ** 3 * 2.6, .5 + R() ** 3 * 2, R() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(225,220,205,${.05 + R() * .16})`; g.lineWidth = .4 + R(); const x = R() * 1024, y = R() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 70, y + (R() - .5) * 26); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- binnenspiegel: waar de achterruit in het glas staat spiegelt hij de lucht en het land, de rest is donker interieur ---------- */
export function spiegelBeeld(THREE) {
  const c = doek(256, 64), g = c.getContext('2d'); g.fillStyle = '#0b0b0a'; g.fillRect(0, 0, 256, 64); g.filter = 'blur(1.6px)';
  g.fillStyle = '#7d817c'; g.beginPath(); g.moveTo(74, 13); g.lineTo(196, 13); g.lineTo(210, 45); g.lineTo(60, 45); g.closePath(); g.fill(); g.fillStyle = '#484c48'; g.beginPath(); g.moveTo(8, 14); g.lineTo(44, 14); g.lineTo(34, 40); g.lineTo(4, 40); g.fill(); g.beginPath(); g.moveTo(226, 14); g.lineTo(254, 14); g.lineTo(254, 40); g.lineTo(238, 40); g.fill();
  g.strokeStyle = '#2f312e'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 8); g.lineTo(204, 50); g.moveTo(200, 8); g.lineTo(66, 50); g.stroke(); g.fillStyle = '#121311'; for (const x of [92, 178]) { g.beginPath(); g.ellipse(x, 60, 26, 24, 0, 0, TAU); g.fill(); }
  g.filter = 'none'; g.fillStyle = 'rgba(150,140,118,.10)'; g.fillRect(0, 0, 256, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- opschriften: een vel, met de plek (px) van elk stuk ---------- */
export const VEL = { paneel: [0, 0, 768, 420], teller: [0, 430, 512, 230], band: [0, 670, 420, 64], olie: [0, 744, 420, 64], zeker: [530, 430, 240, 300], deur: [790, 0, 220, 120], plaatje: [790, 130, 220, 110], wijs: [430, 744, 330, 64] };
export function opschriften(g) {
  const T = (t, x, y, f, c, a = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(t, x, y); }, R = rng(12);
  const strook = ([x, y, w, h], t, bg = '#d9d2bd') => { g.fillStyle = bg; g.beginPath(); g.moveTo(x + 3, y + 5); for (let i = 0; i <= 8; i++) g.lineTo(x + w - 5 + R() * 5, y + 4 + i * (h - 8) / 8); for (let i = 8; i >= 0; i--) g.lineTo(x + 1 + R() * 5, y + 4 + i * (h - 8) / 8); g.fill(); T(t, x + w / 2, y + h / 2 + 2, `700 ${h * .56}px "Comic Sans MS", "Segoe Print", Arial`, '#24231f'); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(90,75,50,${R() * .22})`; g.fillRect(x + R() * w, y + 5 + R() * (h - 10), 3 + R() * 28, 1 + R() * 2); } };
  strook(VEL.band, 'BAND 1,9 BAR'); strook(VEL.olie, 'EERST OLIE WARM'); strook(VEL.wijs, 'POMP = 2 TIKKEN', '#c9a24a');
  { const [x, y, w, h] = VEL.teller; g.fillStyle = '#0c0d0c'; g.fillRect(x, y, w, h); T('AFSTAND', x + w / 2, y + 26, '700 24px Arial', '#cfc8b2'); for (const [ox, n, t] of [[26, '03147', 'TOTAAL KM'], [286, '0571', 'ETAPPE KM']]) { [...n].forEach((q, i) => { const X = x + ox + i * 41; g.fillStyle = i === n.length - 1 ? '#d9d2bd' : '#1d1e1c'; g.fillRect(X, y + 62, 37, 82); const s = g.createLinearGradient(0, y + 62, 0, y + 144); s.addColorStop(0, 'rgba(0,0,0,.6)'); s.addColorStop(.3, 'rgba(0,0,0,0)'); s.addColorStop(.75, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.6)'); T(q, X + 18, y + 105, '700 58px Arial', i === n.length - 1 ? '#1a1a18' : '#ece5cf'); g.fillStyle = s; g.fillRect(X, y + 62, 37, 82); }); T(t, x + ox + n.length * 20.5, y + 176, '700 20px Arial', '#c98a1e'); } g.strokeStyle = '#55564f'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, w - 12, h - 12); }
  { const [x, y, w, h] = VEL.zeker; g.fillStyle = '#cfc9b6'; g.fillRect(x, y, w, h); T('ZEKERINGEN', x + w / 2, y + 26, '800 26px Arial', '#22221e'); ['1 POMP 15', '2 KOELING 25', '3 LAMPEN 30', '4 WISSER 10', '5 METERS 5', '6 START 30', '7 VRIJ'].forEach((t, i) => { T(t, x + 16, y + 66 + i * 33, '600 23px Arial', '#2b2a25', 'left'); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 12, y + 82 + i * 33, w - 24, 1.5); }); }
  { const [x, y, w, h] = VEL.deur; g.fillStyle = '#b98a22'; g.fillRect(x, y, w, h); g.strokeStyle = '#1c1b16'; g.lineWidth = 5; g.strokeRect(x + 7, y + 7, w - 14, h - 14); T('TREK', x + w / 2 - 26, y + h / 2 + 2, '900 44px Arial', '#1c1b16'); g.beginPath(); g.moveTo(x + 170, y + 34); g.lineTo(x + 196, y + 60); g.lineTo(x + 170, y + 86); g.fillStyle = '#1c1b16'; g.fill(); }
  { const [x, y, w, h] = VEL.plaatje; g.fillStyle = '#8f918c'; g.fillRect(x, y, w, h); T('RALLYAUTO DAS', x + w / 2, y + 26, '800 21px Arial', '#1d1e1b'); T('KOOI 38 x 2,5', x + w / 2, y + 56, '600 19px Arial', '#1d1e1b'); T('NR 071', x + w / 2, y + 84, '700 22px Arial', '#1d1e1b'); }
}
