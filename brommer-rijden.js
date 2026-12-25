// Rijgedrag van de brommer: een tweewieler die moet overhellen om te sturen. Zelfde toestand en aanroep als physics.js, dat hier los van staat.
// phi = rijrichting, yaw = neus (links positief), slip = yaw - phi, lean = helling (+ = naar rechts), los = hoe ver het achterwiel is losgebroken.
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), G = 9.81;
// per ondergrond: grip, vaste rolweerstand, weerstand per m/s, hobbels
export const GROND = { asphalt: [.98, .12, 0, .1], brick: [.86, .18, 0, .55], yard: [.8, .25, .01, .45], dirt: [.66, .4, .02, .8], grass: [.56, 1, .055, 1] };
const NAT = { asphalt: .68, brick: .58, yard: .62, dirt: .7, grass: .66 };
const V5 = [0, 6.4, 11, 16.5, 22, 27.6], KMAX = 1 / 2.5, R = .42;
export const nieuw = c => Object.assign(c, { lean: 0, leanV: 0, slipV: 0, los: 0, wh: 0, whV: 0, val: 0, kant: 1, naar: c.yaw, wegX: 0, wegZ: 0, dmg: 0, boost: 0, gasN: 0, remN: 0, slot: 0 });
const grip = c => GROND[c.surf][0] * (c.nat ? NAT[c.surf] : 1);
const maxZij = (c, v, mu) => mu * G * .9 * (1 - .3 * cl((v - 12) / 16, 0, 1));
export function val(c, kant, nx = 0, nz = 0) {
  if (c.val > 0) return; c.val = .001; c.kant = kant || 1; c.viel = 1; c.naar = c.phi;
  if (nx || nz) { c.wegX = nx * 1.1; c.wegZ = nz * 1.1; const tx = -nz, tz = nx, s = Math.sin(c.phi) * tx + Math.cos(c.phi) * tz < 0 ? -1 : 1; c.naar = Math.atan2(tx * s + nx * .35, tz * s + nz * .35); } else c.wegX = c.wegZ = 0;
}
export function step(c, k, dt, track, hit) {
  const q = track.nearest(c.x, c.z, c.i); if (q) { c.i = q.i; c.lat = q.lat; c.surf = Math.abs(q.lat) < q.W + .15 ? q.p.kind : q.p.yd > .5 && Math.abs(q.lat) < 20 ? 'yard' : q.p.nb > .5 && Math.abs(q.lat) > 7.6 && Math.abs(q.lat) < 10.6 ? 'asphalt' : 'grass'; } else c.surf = 'grass'; if (c.surf === 'grass') c.surf = track.weg(c.x, c.z, .1) || 'grass';
  const ligt = c.val > 0, gas = ligt ? 0 : +k.gas, rem = ligt ? 0 : +k.brake, hb = !ligt && !!k.hand, sg = GROND[c.surf] || GROND.grass; let mu = grip(c); if (track.haak) mu *= track.haak(c, dt);
  c.dmg = 0; c.boost = 0; c.psst = 0; c.aqua = 0; c.gasN = gas; c.remN = rem; c.hit *= Math.exp(-dt * 9); c.schuur *= Math.exp(-dt * 12); c.land *= Math.exp(-dt * 8); c.shift = Math.max(0, c.shift - dt);
  c.stV += (((ligt ? 0 : k.steer) - c.st) * 144 - 24 * c.stV) * dt; c.st = cl(c.st + c.stV * dt, -1, 1); let v = c.v; const sp = Math.abs(v), gt = V5[c.gear < 1 ? 1 : c.gear];
  let a = 0; c.slot = 0;
  if (ligt) { c.val += dt; const w = 7.5 * dt; c.v = v = sp < w ? 0 : v - Math.sign(v) * w; c.lean *= 1 - Math.min(1, dt * 6); c.leanV = c.slipV = c.wh = c.whV = c.los = c.spin = 0;
    if (c.val > .95) { const f = Math.min(1, dt * 7); c.yaw += wrap(c.naar - c.yaw) * f; c.phi = c.yaw; c.x += c.wegX * dt / .55; c.z += c.wegZ * dt / .55; if (c.val > 1.0) c.v = v = 0; }
    c.slip = wrap(c.yaw - c.phi); if (c.val >= 1.5) { c.val = 0; c.yaw = c.phi = c.naar; c.slip = c.v = v = c.lean = 0; c.gear = 1; } }
  else if (c.ground) {
    // motor: tweetakt, onderin tam en vanaf de helft van het toerental ineens wakker
    const rn = Math.max(sp / gt, c.gear === 1 ? .55 * gas : 0), kr = (.42 + .78 * sm(.3, .64, rn)) * (1 - sm(.97, 1.06, rn)), achteruit = rem > .05 && !gas && v < .35;
    let F = achteruit ? 0 : gas * Math.min(5.2, 68 / gt) * kr * (c.shift > 0 ? .05 : 1); const kan = mu * G * .6, over = cl((F - kan) / 2.2, 0, 1); c.spin += (over - c.spin) * Math.min(1, dt * 9); F = Math.min(F, kan * (1 - .15 * over));
    const remA = achteruit ? 0 : Math.min(rem * 8.4, mu * G * .84), slot = hb && sp > .5 ? mu * G * .28 : 0; c.slot = slot && sp > 1 ? 1 : 0;
    const hel = -(c.gx * Math.sin(c.phi) + c.gz * Math.cos(c.phi)) * G * .9, wr = sg[1] + sg[2] * sp + .0036 * sp * sp + (gas ? 0 : .35 + .5 * Math.min(1, sp / gt)) + Math.sin(Math.min(1.5, Math.abs(c.slip))) * mu * G * .55;
    if (achteruit) a = (-1.3 * rem - v) * 4; else { const w = remA + slot + wr; a = F + hel; if (sp > .05) a -= Math.sign(v) * w; else if (Math.abs(a) < w) { a = 0; v = 0; } }
    const nv = v + a * dt; if (!achteruit && v > 0 && nv < 0 && !gas) v = 0; else if (!achteruit && v < 0 && nv > 0 && !gas) v = 0; else v = nv;
    // overhellen: het stuur vraagt een helling, de bocht volgt uit de echte helling
    const M = maxZij(c, sp, mu) * Math.sqrt(Math.max(.2, 1 - (rem * .7) ** 2)) * (1 - Math.min(.6, c.wh * 2.4)), wil = c.st * Math.min(M, v * v * KMAX), tl = Math.atan(wil / G), w = 7.6 - 1.6 * cl((sp - 10) / 16, 0, 1);
    c.leanV += ((tl - c.lean) * w * w - 1.75 * w * c.leanV) * dt; c.lean = cl(c.lean + c.leanV * dt, -.95, .95);
    let zij = G * Math.tan(c.lean); const houdt = mu * G * 1.02; let glad = 0; if (Math.abs(zij) > houdt) { glad = cl((Math.abs(zij) - houdt) / 3, 0, 1); zij = Math.sign(zij) * houdt; }
    const traag = 1 - sm(1.5, 4.5, sp), kr2 = cl(zij / Math.max(v * v, 1), -KMAX, KMAX) * (1 - traag) + c.st * KMAX * traag;
    // achterwiel los: handrem, te veel gas op zand of gras, of te plat op een gladde plek
    const op = (hb && sp > 2.5 ? 2.6 : 0) + (sp > 1.5 ? c.spin * 2.4 * Math.min(1, Math.abs(c.st) * 1.6 + .1) : 0) + glad * 3; c.los = cl(c.los + (op ? op * dt : -c.los * (1 - Math.exp(-dt * 3.6))), 0, hb ? 1 : .62);
    const ri = Math.abs(c.st) > .08 ? c.st : cl(c.lean * 1.5, -1, 1), sT = -cl(ri * 1.35, -1, 1) * c.los * (.55 + .5 * cl((sp - 9) / 12, 0, 1)) * Math.min(1, sp / 4); c.slipV += ((sT - c.slip) * 34 - c.slipV * 8.6) * dt;
    const s2 = c.slip + c.slipV * dt; c.phi += -kr2 * v * dt + s2 * c.los * 1.5 * dt; c.yaw = c.phi + s2; c.slip = wrap(s2); c.w = kr2 * v; c.v = v;
    if (Math.abs(c.slip) > (sp > 15 ? .8 : .95) && sp > 7) val(c, Math.sign(c.lean) || 1);
    // wheelietje bij vol gas in de eerste versnelling
    const whT = c.gear === 1 && gas > .85 && v > .8 && c.spin < .3 ? cl((F - 3.6) * .13, 0, .24) : 0; c.whV += ((whT - c.wh) * 80 - c.whV * 10) * dt; c.wh = Math.max(0, c.wh + c.whV * dt); if (!c.wh) c.whV = Math.max(0, c.whV);
  } else { c.spin += (gas * .8 - c.spin) * Math.min(1, dt * 5); c.lean += (cl(c.st * .3, -.4, .4) - c.lean) * Math.min(1, dt * 2.5); c.slip += (0 - c.slip) * Math.min(1, dt * 2); c.yaw = c.phi + c.slip; c.whV += (-c.wh * 40 - c.whV * 8) * dt; c.wh = Math.max(0, c.wh + c.whV * dt); }
  c.phi = wrap(c.phi); c.yaw = wrap(c.yaw); c.acc = a; c.ax = a * .5; c.ay = 0; c.latA = 0;
  c.vy -= G * 1.15 * dt; c.x += Math.sin(c.phi) * c.v * dt; c.z += Math.cos(c.phi) * c.v * dt; c.y += c.vy * dt;
  const o = hit && hit(c.x, c.z, R);
  if (o) { let nx = c.x - o.x, nz = c.z - o.z; const d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d; const duw = R + o.r - d; if (duw > 0) { c.x += nx * duw; c.z += nz * duw; }
    let X = Math.sin(c.phi) * c.v, Z = Math.cos(c.phi) * c.v; const vn = X * nx + Z * nz; if (vn < 0) { X -= nx * vn * 1.25; Z -= nz * vn * 1.25; const s = c.v < 0 ? -1 : 1, ph = Math.atan2(X * s, Z * s), hard = vn < -4.4 && !ligt, oud = c.phi; c.hit = Math.max(c.hit, cl(-vn / 14, 0, 1)); c.schuur = Math.min(1, Math.hypot(X, Z) / 25);
      if (vn < -1.1) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), kr = cl((-vn - 1.1) / 17, 0, 1); c.klap = { k: kr, r: o.r, lx: -(nx * fz - nz * fx) * .35, lz: -(nx * fx + nz * fz) * .85 }; }
      if (hard) { val(c, (nx * Math.cos(c.yaw) - nz * Math.sin(c.yaw)) > 0 ? -1 : 1, nx, nz); c.phi = Math.hypot(X, Z) > .5 ? ph : oud; c.v = Math.hypot(X, Z) * .6 * s; } else if (Math.hypot(X, Z) > .3) { const dr = cl(wrap(ph - c.phi), -.9, .9); c.phi = wrap(c.phi + dr); c.yaw = wrap(c.phi); c.slip = 0; c.slipV = 0; c.lean *= .4; c.v = Math.hypot(X, Z) * .92 * s; } else c.v = 0; } }
  const g = track.ground(c.x, c.z, c.i), e = .6, fx = Math.sin(c.phi), fz = Math.cos(c.phi);
  c.gx = (track.ground(c.x + e, c.z, c.i) - track.ground(c.x - e, c.z, c.i)) / (2 * e); c.gz = (track.ground(c.x, c.z + e, c.i) - track.ground(c.x, c.z - e, c.i)) / (2 * e);
  const gv = cl((c.gx * fx + c.gz * fz) * c.v, -14, 14), dy = c.y - g;
  if (dy <= 0 || c.ground && dy < .06 && c.vy - gv < .8) { if (!c.ground && c.air > .12) c.land = cl((gv - c.vy) / 7, 0, 1); c.y = g; c.vy = gv; c.ground = true; c.air = 0; } else { c.ground = false; c.air += dt; }
  const s = Math.abs(c.v); if (c.gear < 1) c.gear = 1; if (c.shift <= 0 && !ligt) { if (c.gear < 5 && s > V5[c.gear] * .95 && gas) { c.gear++; c.shift = .15; } else if (c.gear > 1 && s < V5[c.gear - 1] * .7) { c.gear--; c.shift = .1; } }
  const wil = ligt ? .16 : cl(Math.max(s * (1 + c.spin * .5) / V5[c.gear], s < 4 ? gas * .62 : 0) * (c.shift > 0 ? .8 : 1), .13, 1.02); c.rpm += (wil - c.rpm) * Math.min(1, dt * 13);
  c.om.fill(c.v); c.dl = c.st * .3; c.roll = c.lean; c.pitch = c.wh; c.t += dt;
}
const r3 = x => Math.round(x * 1000) / 1000;
// eerste 17 waarden als snap() van de auto (6 = helling, 7 = voorwiel omhoog); 17 val, 18 kant, 19 glijden, 20 gas, 21 rem, 22 hobbels, 23 achterwiel op slot
export const snap = c => [r3(c.x), r3(c.y), r3(c.z), r3(c.yaw), r3(c.v), r3(c.st), r3(c.lean), r3(c.wh), r3(c.gx), r3(c.gz), r3(c.rpm), c.gear, c.ground ? 4 : 0, c.i, 0, r3(c.spin), r3(c.dl / .5), r3(c.val), c.kant, r3(c.val > 0 ? 0 : cl((Math.abs(c.slip) / .5 + c.slot * .55 + c.spin * .4) * sm(1, 4, Math.abs(c.v)), 0, 1)), r3(c.gasN), r3(c.remN), (GROND[c.surf] || GROND.grass)[3], c.slot];
export function pilot(c, track, skill = 1) {
  const v = Math.max(0, c.v), mu = grip(c), P = track.P, at = i => P[Math.min(track.N - 1, i)], p = at(c.i + 1), L = 5 + v * .75, eh = -wrap(c.phi - p.h) + (c.w || 0) * .32, lat = c.lat + v * Math.sin(-wrap(c.phi - p.h)) * .3, ff = at(c.i + 1 + Math.round(v * .42 / 2)); let brake = 0;
  for (let j = 1; j < 60; j++) { const q = at(c.i + j), g = GROND[q.kind][0] * (c.nat ? NAT[q.kind] : 1) * G, vm = Math.sqrt(g * .72 * skill / Math.max(Math.abs(q.c), .002)), x = c.v - Math.sqrt(vm * vm + 2 * g * .42 * Math.max(0, j - 2) * 2); if (x > 0) brake = Math.max(brake, cl(.2 + x * .45, 0, 1)); }
  const M = maxZij(c, v, mu), kr = ff.c - 2.1 * eh / L - cl(lat, -4, 4) * 1.15 / (L * L), st = cl(kr / Math.max(.01, Math.min(M / Math.max(v * v, 1), KMAX)), -1, 1); return { gas: brake ? 0 : 1 - .25 * Math.abs(st), brake, hand: false, steer: st };
}
export function simulate(c, track, eind, skill) { nieuw(c); const rec = []; let f = 0, ml = 0; while (c.i < eind && c.t < 900) { step(c, pilot(c, track, skill), 1 / 120, track, null); ml = Math.max(ml, Math.abs(c.lat)); if (f++ % 6 === 0) rec.push(snap(c)); } return { time: c.t, rec, maxLat: ml, end: c.i }; }
