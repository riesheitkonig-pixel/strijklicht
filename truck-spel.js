import{curb}from'./physics.js';import{onderwater}from'./onderwater.js';
// Rijgedrag, geluid, stof en rook van de monstertruck. main.js haalt dit pas op als hij gekozen wordt.
// De bak hangt op vier losse veren boven vier wielen die elk hun eigen stukje grond voelen: steigeren, duiken, overhellen, springen en nastuiteren volgen daaruit.
import * as T from 'three'; import { bouwTruck, MAAT } from './truck.js'; import { plas, gasTrek } from './physics.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), G = 9.81, r3 = x => Math.round(x * 1000) / 1000;
const { SB, VA, AA, R: WR } = MAAT, LW = VA + AA, HZ = .8, SAG = .2, KV = G / 4 / SAG, DV = 2.5, IP = 2.5, IR = 1.25, IZ = 2.5, TOP = 88, GEARS = [0, 17, 29, 43, 57, 71, 93], X = [VA, VA, -AA, -AA], Y = [-SB, SB, -SB, SB];// Y: rechts positief
// per ondergrond: grip, rolweerstand, hobbels
const GR = { asphalt: [1.15, .05, .1], brick: [1.12, .1, .4], yard: [1.08, .15, .35], dirt: [1.05, .22, .7], grass: [1.02, .35, 1] };
const muVan = c => GR[c.surf][0] * (c.nat ? .74 : 1) * (1 - .55 * (c.aqua || 0)), stuurMax = v => Math.min(.55, LW * .9 * G / Math.max(v * v, 1) + .15);
export const nieuw = c => Object.assign(c, { th: 0, thV: 0, ro: 0, roV: 0, cp: [0, 0, 0, 0], g4: null, slip: 0, w: 0, gp: 0, boost: 0, drift: 0, bug: 0, om: [c.v, c.v, c.v, c.v], wh: 0, gl: 0, ax: 0, ay: 0, taai: 1 });
export function step(c, k, dt, track, hit) { if(track.onderWater)k=onderwater(c,k,dt,track);
  if (!c.cp) nieuw(c); const q = track.nearest(c.x, c.z, c.i); if (q) { c.i = q.i; c.lat = q.lat; c.surf = Math.abs(q.lat) < q.W + curb(q) ? q.p.kind : q.p.yd > .5 && Math.abs(q.lat) < 20 ? 'yard' : q.p.nb > .5 && Math.abs(q.lat) > 7.6 && Math.abs(q.lat) < 10.6 ? 'asphalt' : 'grass'; } else c.surf = 'grass'; if (c.surf === 'grass') c.surf = track.weg(c.x, c.z, .3) || 'grass';
  const gas = +k.gas, brake = +k.brake, hb = !!k.hand, spd = Math.abs(c.v), S = GR[c.surf], stuk = Math.max(0, c.dmg - .3) / .7;
  c.stV += ((k.steer - c.st) * 90 - 19 * c.stV) * dt; c.st = cl(c.st + c.stV * dt, -1, 1); c.hit *= Math.exp(-dt * 9); c.schuur *= Math.exp(-dt * 12); c.land *= Math.exp(-dt * 6); c.shift = Math.max(0, c.shift - dt); c.gp += (gas - c.gp) * Math.min(1, dt * (gas > c.gp ? 6 : 12)); c.rem += (brake - c.rem) * Math.min(1, dt * 9); c.gasN = gas;
  if (c.nat) { const op = c.ground && spd > 22 && plas(c.i) && Math.abs(c.lat) < 3.2 ? .5 : 0; c.aqua += (op - c.aqua) * Math.min(1, dt * 6); }
  const mu = muVan(c), dl = c.dl += (c.st * stuurMax(spd) - c.dl) * Math.min(1, dt * 14), da = c.da = -dl * .55 * cl(1.15 - spd / 26);// bij lage snelheid sturen de achterwielen tegengesteld mee
  let sy = Math.sin(c.yaw), cy = Math.cos(c.yaw); const d0 = c.yaw - c.phi; let U = c.v * Math.cos(d0), R = c.v * Math.sin(d0), r = -c.w;
  // hoogte van de grond onder elk wiel, en hoe snel die verandert
  const g = X.map((x, i) => [-.45, 0, .45].reduce((t, e) => t + track.ground(c.x + sy * (x + e) - cy * Y[i], c.z + cy * (x + e) + sy * Y[i], c.i), 0) / 3), oud = c.g4 || g, gd = g.map((h, i) => cl((h - oud[i]) / dt, -3.5, 3.5)); c.g4 = g;
  const v0 = c.v, n = 4, h = dt / n, achteruit = brake > .05 && !gas && U < .6, sprong = !c.ground, vyIn = c.vy; let spin = 0, AX = 0, AY = 0, raak = 0, gl = 0;
  for (let z = 0; z < n; z++) {
    const st = Math.sin(c.th), sr = Math.sin(c.ro), F = [0, 0, 0, 0]; let sF = 0, tp = 0, tr = 0; raak = 0;
    for (let i = 0; i < 4; i++) { const hc = c.y + X[i] * st - Y[i] * sr, u = g[i] - hc, ud = gd[i] - (c.vy + X[i] * c.thV - Y[i] * c.roV); c.cp[i] = u; if (u + SAG > 0) { const f = Math.max(0, KV * (u + SAG) + (u > .24 ? (u - .24) * 95 : 0) + DV * ud * (ud > 0 ? .8 : 1.15)); F[i] = Math.min(f, 24); raak++; } sF += F[i]; tp += F[i] * X[i]; tr -= F[i] * Y[i]; }
    // vraag van motor en rem, verdeeld naar gewicht; wat de banden niet kwijt kunnen wordt wielspin
    const gem = Math.abs(U); let vraag = achteruit ? -4.6 * brake * cl((7 + U) / 2) : c.gp * (1 - .3 * stuk) * Math.min(11.5, 215 / Math.max(gem, 5)) * (c.shift > 0 ? .15 : 1) * cl((TOP * (c.surf === 'grass' ? .37 : 1) - U) / 3); if (!gas && !achteruit) vraag -= cl(U, -1, 1) * 1.1; const rem = achteruit ? 0 : c.rem * 9.2;
    let FX = 0, FY = 0, TZ = 0; spin = 0;
    for (let i = 0; i < 4; i++) { const N = Math.min(F[i], 14), v = i < 2, a = v ? dl : da, cd = Math.cos(a), sd = Math.sin(a), wx = U - r * Y[i], wy = R + r * X[i], L = wx * cd + wy * sd, D = wy * cd - wx * sd, P = mu * N; if (P <= 0) continue;
      let fl = vraag * N / G - cl(L * 2, -1, 1) * rem * N / G, blok = 0; if (hb && !v) { fl = -cl(L * 2, -1, 1) * P * .75; blok = 1; }
      const s = D / Math.max(Math.abs(L), 2.6) / .17, fd = -P * s / Math.sqrt(1 + s * s) * (blok ? .5 : 1) * (v ? 1 : 1.04), t = Math.hypot(fl, fd), m = t > P ? P / t : 1; if (Math.abs(fl) > P * .92 && vraag > 0 && !blok) spin = Math.max(spin, cl((Math.abs(fl) / P - .92) * 2.4)); gl = Math.max(gl, cl((Math.abs(D) / Math.max(Math.abs(L), 4) - .13) / .3), blok * cl(gem / 6));
      const l = fl * m, d = fd * m; FX += l * cd - d * sd; FY += l * sd + d * cd; TZ += X[i] * (l * sd + d * cd) - Y[i] * (l * cd - d * sd); }
    const sp = Math.hypot(U, R), wr = ((raak ? S[1] : 0) * Math.min(1, sp / 6) + sp * sp * .0021) * Math.min(1, sp / 2), helF = raak ? -G * ((g[0] + g[1]) - (g[2] + g[3])) / 2 / LW : 0, helR = raak ? -G * ((g[1] + g[3]) - (g[0] + g[2])) / 2 / (2 * SB) : 0; const bx = FX - (sp > .01 ? wr * U / sp : 0), by = FY - (sp > .01 ? wr * R / sp : 0); AX = bx; AY = by;
    const u0 = U; U += (bx + helF * .85 + R * r) * h; R += (by + helR * .85 - u0 * r) * h; r += (TZ / IZ - r * (raak ? .9 : .1)) * h; if (raak > 1 && !hb) { const w = Math.abs(U), doel = Math.sign(U) * c.st * Math.min(w / 6.5, mu * G * .8 / Math.max(w, 3)); r += (doel - r) * 7 * h; R -= R * 2.2 * h; } c.yaw -= r * h;
    // bak: op en neer, neus en overhellen. Vol gas uit stand trekt de voorwielen los
    const trek = FX > 0 ? 1 + 1.5 * c.gp * cl((7 - gem) / 3) * cl(1 - c.th / .22) : 1; let kP = (tp + FX * HZ * trek) / IP - c.thV * .35, kR = (tr - FY * HZ * .82) / IR - c.roV * .5;
    if (!raak) { kP = (gas - brake) * 1.1 - c.thV * .8; kR = -c.roV * .8 - c.ro * 2; } if (c.th > .24) kP -= (c.th - .24) * 55 + Math.max(0, c.thV) * 6; if (c.th < -.4) kP -= (c.th + .4) * 90; if (Math.abs(c.ro) > .26) kR -= (c.ro - Math.sign(c.ro) * .26) * 130;
    c.vy += (sF * Math.cos(c.th) - G * (raak ? 1 : 1.45)) * h; if (raak && c.vy > 6) c.vy = 6; c.thV = cl(c.thV + kP * h, -4, 4); c.roV = cl(c.roV + kR * h, -4, 4); c.th += c.thV * h; c.ro += c.roV * h; c.y += c.vy * h;
  }
  if (!gas && !achteruit && Math.hypot(U, R) < .25) U = R = r = 0; const diep = Math.max(...g) - .55 - c.y; if (diep > 0) { c.y += diep; c.vy = Math.max(c.vy, 0); }
  c.ground = raak > 0; if (sprong && c.ground) { if (c.air > .18) c.land = cl(-vyIn / 7); c.air = 0; } else if (!c.ground) c.air += dt; c.ax += (AX - c.ax) * Math.min(1, dt * 9); c.ay += (AY - c.ay) * Math.min(1, dt * 8); c.acc = AX; c.latA = c.ay; c.w = -r; c.spin += ((c.ground ? spin : gas * .8) - c.spin) * Math.min(1, dt * 8); c.gl += ((c.ground ? gl : 0) - c.gl) * Math.min(1, dt * 10); c.wh = g[0] - (c.y + VA * Math.sin(c.th)) < -SAG - .03 && c.cp[2] > -SAG ? c.wh + dt : 0;
  { const sp = Math.hypot(U, R); sy = Math.sin(c.yaw); cy = Math.cos(c.yaw); if (sp > .02) { const vx = sy * U - cy * R, vz = cy * U + sy * R, om = c.v < 0 ? U < .1 : U < -.45 * sp; c.v = om ? -sp : sp; c.phi = om ? Math.atan2(-vx, -vz) : Math.atan2(vx, vz); c.slip = wrap(c.yaw - c.phi); } else { c.v = 0; c.phi = c.yaw; c.slip = 0; } }
  // gas op de weg: even hard als elke andere auto; de banden regelen de rest
  if (c.ground && gas > .05 && brake < .05 && !hb && c.v > -.1 && c.surf !== 'grass' && Math.abs(c.slip) < .5) c.v = Math.max(0, v0) + (gasTrek(v0, gas, c.surf, !!c.nat, stuk, c.shift > 0) - G * .8 * ((g[0] + g[1]) - (g[2] + g[3])) / 2 / LW) * dt;
  c.x += Math.sin(c.phi) * c.v * dt; c.z += Math.cos(c.phi) * c.v * dt;
  const BR = 1.25; for (const e of [0, 1.45, -1.45]) { const hx = c.x + Math.sin(c.yaw) * e, hz = c.z + Math.cos(c.yaw) * e, o = hit && hit(hx, hz, BR);
  if (o) { let nx = hx - o.x, nz = hz - o.z; const d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d; const push = BR + o.r - d; if (push > 0) { c.x += nx * push; c.z += nz * push; } let Vx = Math.sin(c.phi) * c.v, Vz = Math.cos(c.phi) * c.v; const vn = Vx * nx + Vz * nz;
    if (vn < 0) { const ve = 1 + .3 * cl((-vn - 1.5) / 3), dr = cl((Math.abs(c.v) - 1.5) / 5) * cl((-vn - .4) / 1.5); Vx -= nx * vn * ve; Vz -= nz * vn * ve; const sg = c.v < 0 ? -1 : 1, ph = Math.atan2(Vx * sg, Vz * sg), a = wrap(ph - c.phi); const ka = Math.abs(a) > 1.2 ? 0 : dr; c.yaw += cl(a, -.5, .5) * .25 * ka; c.w = c.w * (1 - .4 * dr) + cl(a, -.6, .6) * ka; c.phi = Math.hypot(Vx, Vz) > .4 ? ph : c.yaw; c.v = Math.max(0, Math.hypot(Vx, Vz) + vn * .2) * sg; c.hit = Math.max(c.hit, cl(-vn / 16)); c.schuur = Math.min(1, Math.hypot(Vx, Vz) / 25); c.thV += vn * .05;
      if (vn < -1.3) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), K = cl((-vn - 1.3) / 19); c.klap = { k: K, r: o.r, lx: -(nx * fz - nz * fx) * 1.1, lz: -(nx * fx + nz * fz) * 2.5 }; c.dmg = Math.min(1, c.dmg + .004 + .08 * K ** 1.25); } } } }
  const sp = Math.abs(c.v); if (c.v < -.5 && !gas) c.gear = -1; else { if (c.gear < 1) c.gear = 1; if (c.shift <= 0) { if (c.gear < 6 && sp > GEARS[c.gear] * .97 && gas) { c.gear++; c.shift = .13; } else if (c.gear > 1 && sp < GEARS[c.gear - 1] * .62) { c.gear--; c.shift = .1; } } }
  const want = cl(sp / GEARS[Math.max(1, c.gear)] + (sp < 4 ? gas * .4 : 0) + c.spin * .25 + (c.ground ? 0 : gas * .4), .13, 1); c.rpm += (want - c.rpm) * Math.min(1, dt * 11); c.om.fill(c.v); c.roll = c.ro; c.pitch = c.th; c.t += dt;
}
// eerste 17 waarden als snap() van de auto; 17 glijden, 18-21 stand van de wielen, 22 gas, 23 achterwielen
export const snap = c => [r3(c.x), r3(c.y), r3(c.z), r3(c.yaw), r3(c.v), r3(c.st), r3(c.ro || 0), r3(c.th || 0), 0, 0, r3(c.rpm), c.gear, c.ground ? 4 : 0, c.i, 0, r3(c.spin), r3((c.dl || 0) / .5), r3(c.gl || 0), ...(c.cp || [0, 0, 0, 0]).map(u => r3(cl(u, -.3, .4))), r3(c.gasN || 0), r3(c.da || 0)];
export function pilot(c, track, skill = 1) {
  const v = Math.max(0, c.v), g = muVan(c) * G * .8, P = track.P, at = i => P[Math.min(track.N - 1, i)], p = at(c.i + 1), L = 6 + v * 1.1, eh = -wrap(c.phi - p.h) + (c.w || 0) * .2, ff = at(c.i + 1 + Math.round(v * .36 / 2)); let brake = 0;
  for (let j = 1; j < 60; j++) { const q = at(c.i + j), gq = GR[q.kind][0] * (c.nat ? .74 : 1) * G * .8, vm = Math.sqrt(gq * .72 * skill / Math.max(Math.abs(q.c), .002)), x = v - Math.sqrt(vm * vm + 2 * gq * .45 * Math.max(0, j - 2) * 2); if (x > 0) brake = Math.max(brake, cl(.25 + x * .4)); }
  const kr = ff.c - 2 * eh / L - cl(c.lat, -4, 4) * .6 / (L * L), st = cl(kr * LW * (1 + v * v * .0012) / (1 + .55 * cl(1.15 - v / 26)) / stuurMax(v), -1, 1); return { gas: brake ? 0 : (1 - .4 * Math.abs(st)) * cl((62 - v) / 3), brake, hand: false, steer: st };
}
export function simulate(c, track, eind, skill) { nieuw(c); const rec = []; let f = 0, ml = 0; while (c.i < eind && c.t < 900) { step(c, pilot(c, track, skill), 1 / 120, track, null); ml = Math.max(ml, Math.abs(c.lat)); if (f++ % 6 === 0) rec.push(snap(c)); } return { time: c.t, rec, maxLat: ml, end: c.i }; }

/* ---- geluid: dikke V8 met ongelijke slagen en een gierende blower, bovenop de klankbronnen van de auto ---- */
export function motor({ n, S, s, l, v, A }) {
  const t = A.currentTime, r = s.rpm, f = 17 + r * 74, hik = r < .3 ? .72 + .28 * Math.sin(t * 41) * Math.sin(t * 17.3) : 1; n.osc.forEach(([o, k]) => S(o.frequency, f * k * 2 * (1 + (Math.random() - .5) * (r < .3 ? .05 : .012)))); S(n.lp.frequency, 210 + r * 720 + s.gas * 1250); S(n.eg.gain, l * (.15 + s.gas * .2) * hik); S(n.air[1].gain, l * s.gas * .16);
  S(n.tur[0].frequency, 700 + r * 2300); S(n.tur2[0].frequency, 1400 + r * 4600); S(n.tur[1].gain, l * (.02 + s.gas * .11) * r); S(n.tur2[1].gain, l * (.008 + s.gas * .045) * r); S(n.road[1].gain, l * Math.min(.6, v * .02)); S(n.road[0].frequency, 130 + 60 * Math.abs(Math.sin(t * v * .9)));
}

export function maakTruck({ puff, streep }) {
  const model = bouwTruck(), g = model.group, w = new T.Vector3, e = new T.Euler, spoor = [null, null, null, null], R = (a = 1) => (Math.random() - .5) * a; let uitT = 0;
  function pose(s, dt, o) {
    const v = s[4], av = Math.abs(v), op = s[12] & 4, sy = Math.sin(s[3]), cy = Math.cos(s[3]), sp = s[15] || 0, gl = s[17] || 0, los = /dirt|grass/.test(o.surf), rijdt = o.mode === 'race' || o.mode === 'replay' || o.mode === 'card';
    const bev = o.mode === 'race' || o.mode === 'menu' ? Math.sin(o.tt * 47) * .0022 * (1 - Math.min(1, av / 12)) : 0;// stationair schudt de hele bak
    g.position.set(s[0], s[1], s[2]); g.quaternion.setFromEuler(e.set(-s[7], s[3], s[6] + bev, 'YXZ')); g.updateMatrixWorld(true);
    model.update({ speed: v, steer: (s[16] || 0) * .5, achter: s[23] || 0, spin: sp, cp: [s[18] || 0, s[19] || 0, s[20] || 0, s[21] || 0], blok: o.hand && av > 1 }, dt); if (!dt) return;
    uitT += dt * (o.mode === 'menu' ? 6 : 8 + (s[22] || 0) * 34); while (uitT > 1) { uitT--; const p = w.copy(model.pijpen[Math.random() < .5 ? 0 : 1]).applyMatrix4(g.matrixWorld), k = s[22] || 0; puff(p.x, p.y, p.z, sy * v * .35 + R(.5), 1.2 + k * 2.4 + Math.random(), cy * v * .35 + R(.5), 1 + Math.random() * .5, .2 + k * .22, [.16, .15, .15, .07 + k * .16]); }
    if (!rijdt || !op) { spoor.fill(null); return; }
    for (let i = 0; i < 4; i++) { if ((s[18 + i] || 0) < -.19) { spoor[i] = null; continue; } const sd = i & 1 ? -1 : 1, ac = i > 1; w.set(sd * SB, .04 + (s[18 + i] || 0), ac ? -AA : VA).applyMatrix4(g.matrixWorld);
      if (o.nat && av > 5 && Math.random() < dt * (12 + av)) puff(w.x, w.y + .1, w.z, sy * v * .35 + R(3), 1.2 + Math.random() * 2.4, cy * v * .35 + R(3), .7, .7 + av * .02, [.6, .66, .7, .09]);
      if (!o.nat && los && av > 4 && Math.random() < dt * (10 + av * 1.2)) puff(w.x, w.y + .3, w.z, R(2.6), .8 + Math.random() * 1.6, R(2.6), 1.8, 1.7, o.surf === 'grass' ? [.42, .4, .24, .1] : [.6, .47, .31, .16]);
      if (los && (sp > .1 || gl > .2 || av > 7) && Math.random() < dt * (14 + (sp + gl) * 60)) puff(w.x, w.y + .15, w.z, -sy * (2 + sp * 9) + R(3), 2 + Math.random() * 4.5, -cy * (2 + sp * 9) + R(3), .95, .06 + Math.random() * .08, o.surf === 'grass' && Math.random() < .4 ? [.13, .2, .07, 1] : [.17, .12, .08, 1], 11);
      if (!los && !o.nat && (gl > .25 || sp > .3) && Math.random() < dt * 40) puff(w.x, w.y + .25, w.z, R(1.6), .7 + Math.random(), R(1.6), 1.4, 1.2, [.82, .8, .78, .1 + gl * .12]);
      if (!o.nat && (gl > .25 || sp > .35 || los && av > 1)) { const b = .2, ox = cy * b, oz = -sy * b, a = [w.x - ox, w.y - .01, w.z - oz], d = [w.x + ox, w.y - .01, w.z + oz], l = spoor[i]; if (!l) spoor[i] = [a, d]; else { const m = Math.hypot(l[0][0] - a[0], l[0][2] - a[2]); if (m > .45) { if (m < 5) streep([...l[0], ...l[1], ...a, ...d]); spoor[i] = [a, d]; } } } else spoor[i] = null; }
  }
  return { model, pose, step, pilot, snap, nieuw, simulate, motor, pace: {} };
}
