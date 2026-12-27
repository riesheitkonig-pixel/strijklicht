import{curb,gasTrek}from'./physics.js';import{onderwater}from'./onderwater.js';
// Rijgedrag van de brommer: een echte tweewieler, los van physics.js (zelfde toestand en aanroep).
// Romp met eigen hoogte (cy) en stampen (st, neus omhoog +), voor- en achterwiel elk met veer, demper en eigen grondcontact, 240 keer per seconde.
// phi = rijrichting, yaw = neus (links positief), slip = yaw - phi, lean = helling (+ = rechts), los = hoe ver het achterwiel is losgebroken, gew = gewicht van de rijder (-1 achter, 1 voor).
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), G = 9.81;
// per ondergrond: grip, vaste rolweerstand, weerstand per m/s, hobbels
export const GROND = { asphalt: [.98, .12, 0, .1], brick: [.88, .18, 0, .55], yard: [.8, .25, .01, .45], dirt: [.68, .4, .02, .8], grass: [.58, .9, .05, 1] };
const NAT = { asphalt: .7, brick: .6, yard: .64, dirt: .72, grass: .68 };
// echte hobbels in meters: [golflengte, hoogte] kort en lang
const BULT = { asphalt: [1.9, .0012, 7, .004], brick: [.62, .0035, 3.1, .007], yard: [.9, .005, 3.4, .01], dirt: [1.25, .007, 4.6, .022], grass: [1.55, .010, 5.2, .034] };
// zwaar opgevoerd: acht versnellingen. Optrekken en top zijn gelijk aan elke auto (gasTrek in physics.js); TREK = trekkracht per versnelling, die bepaalt alleen nog het steigeren
const V5 = [0, 6.4, 11, 16.5, 26, 38, 52, 68, 88.5], TREK = [0, 5.15, 5.15, 4.2, 3.6, 3.9, 4.5, 4.9, 5.2], KMAX = 1 / 2.5, R = .42;
// wielbasis, wielstraal, zwaartepunt voor het achterwiel en boven de grond, traagheid van het stampen, veer, demper
const L = 1.2, WR = .29, B0 = .56, H0 = .78, HH = H0 - WR, IP = .23, KV = 125, DV = 9.5, N0R = G * (L - B0) / L, N0F = G * B0 / L, KANTEL = .86;
export const nieuw = c => Object.assign(c, { lean: 0, leanV: 0, slipV: 0, los: 0, wh: 0, val: 0, kant: 1, naar: c.yaw, wegX: 0, wegZ: 0, dmg: 0, boost: 0, gasN: 0, remN: 0, slot: 0,
  cy: null, st2: 0, sq: 0, sig: 0, gew: 0, nr: N0R, nf: N0F, cr: 0, cf: 0, gR: null, gF: 0, hulp: 1, pop: 0, popW: 0, knop: false, kr: 0, glad: 0, schraap: 0, hbT: 0, omhoog: 0, hobbel: 0, trek: 0, trucs: [], tw: 0, tm: 0, ta: 0, tl: 0, tlm: 0, ts: 0, thoek: 0, gladM: 1 });
const grip = c => GROND[c.surf][0] * (c.nat ? NAT[c.surf] : 1);
const maxZij = (c, v, mu) => mu * G * .9 * (1 - .1 * cl((v - 14) / 14, 0, 1) - .1 * cl((v - 27) / 14, 0, 1));
export function val(c, kant, nx = 0, nz = 0) {
  if (c.val > 0) return; c.val = .001; c.kant = kant || 1; c.viel = 1; c.naar = c.phi; klaar(c, 1);
  if (nx || nz) { c.wegX = nx * 1.1; c.wegZ = nz * 1.1; const tx = -nz, tz = nx, s = Math.sin(c.phi) * tx + Math.cos(c.phi) * tz < 0 ? -1 : 1; c.naar = Math.atan2(tx * s + nx * .35, tz * s + nz * .35); } else c.wegX = c.wegZ = 0;
}
// trucjes die net klaar zijn: [soort, seconden, meters]
function klaar(c, mis) {
  if (c.tw > .7 && !mis) c.trucs.push(['wheelie', c.tw, c.tm]); if (c.ts > .5 && !mis) c.trucs.push(['stoppie', c.ts, 0]); if (c.tl > .9 && !mis) c.trucs.push(['slide', c.tl, c.tlm]); c.tw = c.tm = c.ts = c.tl = c.tlm = 0; if (c.trucs.length > 6) c.trucs.length = 6;
}
const hobbel = (k, x, z) => { const b = BULT[k] || BULT.grass, p = 6.2832 / b[0], q = 6.2832 / b[2]; return b[1] * (Math.sin(x * p + Math.sin(z * p * .31)) * .6 + Math.sin(z * p * 1.07 + x * p * .23) * .6) + b[3] * (Math.sin(x * q + z * q * .37) * .5 + Math.sin(z * q * .93 - x * q * .29) * .5); };
export function step(c, k, dt, track, hit) {
  if(track.onderWater)k=onderwater(c,k,dt,track);
  const q = track.nearest(c.x, c.z, c.i); if (q) { c.i = q.i; c.lat = q.lat; c.surf = Math.abs(q.lat) < q.W + curb(q) ? q.p.kind : q.p.yd > .5 && Math.abs(q.lat) < 20 ? 'yard' : q.p.nb > .5 && Math.abs(q.lat) > 7.6 && Math.abs(q.lat) < 10.6 ? 'asphalt' : 'grass'; } else c.surf = 'grass'; if (c.surf === 'grass') c.surf = track.weg(c.x, c.z, .1) || 'grass'; if (!GROND[c.surf]) c.surf = 'grass';
  const y0 = c.y, vy0 = c.vy; let mu = grip(c); if (track.haak) mu *= track.haak(c, dt); if (c.cy !== null) { if (c.y !== y0 || Math.abs(c.y - c.oy) > .02) c.cy += c.y - c.oy; if (c.vy !== vy0) c.sq *= .3; }
  const ligt = c.val > 0, sg = GROND[c.surf], gas0 = ligt ? 0 : cl(+k.gas || 0, 0, 1), rem0 = ligt ? 0 : cl(+k.brake || 0, 0, 1), hb0 = !ligt && !!k.hand, stuur = ligt ? 0 : cl(+k.steer || 0, -1, 1);
  // bugslide, net als de auto's: gas en stuur vol en de rem vasthouden; rem los en de neus klapt terug
  { const wil = !ligt && (rem0 > .3 || hb0) && gas0 > .3 && c.v > (c.bugs ? 9 : 11) && Math.abs(c.st) > (c.bugs ? .15 : .5) && !k.wheelie; c.bugIn = wil && c.ground ? (c.bugIn || 0) + dt : 0; if (!c.bugs && c.bugIn > .3) { c.bugs = -Math.sign(c.st); c.bugD = 0; } else if (c.bugs && (!wil || c.st * c.bugs > 0)) { c.bugs = 0; if (!ligt) c.uitT = .4; } c.bug = c.bugs || 0; }
  const glijdt = !ligt && (c.bugs || c.uitT > 0), gas = c.bugs ? .3 : gas0, rem = glijdt ? 0 : rem0, hb = !glijdt && hb0;
  c.dmg = 0; c.boost = 0; c.psst = 0; c.aqua = 0; c.gasN = gas; c.remN = rem; c.hit *= Math.exp(-dt * 9); c.schuur *= Math.exp(-dt * 12); c.land *= Math.exp(-dt * 8); c.shift = Math.max(0, c.shift - dt); c.trek *= Math.exp(-dt * 7); c.popW = Math.max(0, c.popW - dt); c.pop = Math.max(0, c.pop - dt);
  c.stV += ((stuur - c.st) * 196 - 26 * c.stV) * dt; c.st = cl(c.st + c.stV * dt, -1, 1); if (c.gear < 1) c.gear = 1;
  // de wielen: hoogte van de grond onder voor- en achterwiel, met de hobbels van de ondergrond erin
  const sx = Math.sin(c.yaw), sz = Math.cos(c.yaw), v0 = c.v, i = c.i, pg = (x, z) => track.ground(x, z, i);
  const kaalR = pg(c.x - sx * .6, c.z - sz * .6), kaalF = pg(c.x + sx * .6, c.z + sz * .6), hz1 = .55 / (1 + (c.v / 9) ** 2), gr1 = kaalR + hz1 * hobbel(c.surf, c.x - sx * .6, c.z - sz * .6), gf1 = kaalF + hz1 * hobbel(c.surf, c.x + sx * .6, c.z + sz * .6);/* hobbels voel je bij lage snelheid; op vaart strijkt de vering ze glad, anders stuitert hij */
  if (c.cy === null || Math.abs(c.y - (kaalR + kaalF) / 2) > 40) { c.sig = c.st2 = Math.atan((kaalF - kaalR) / L); c.cy = Math.max((kaalR + kaalF) / 2, c.y - .3) + H0; c.sq = 0; c.vy = 0; c.gR = gr1; c.gF = gf1; c.nr = N0R; c.nf = N0F; }
  const kl = Math.min(1, 27 / Math.max(1, Math.abs(c.v))) ** 1.5, grR = cl((gr1 - c.gR) / dt * kl, -14, 14), grF = cl((gf1 - c.gF) / dt * kl, -14, 14), gr0 = gr1 - grR * dt, gf0 = gf1 - grF * dt; c.gR = gr1; c.gF = gf1;
  const sigD = Math.atan((kaalF - kaalR) / L); c.sig += (sigD - c.sig) * (1 - Math.exp(-dt * (c.ground ? 30 : 4)));
  { const a = pg(c.x + sz * .6, c.z - sx * .6), b = pg(c.x - sz * .6, c.z + sx * .6), dl = (a - b) / 1.2, df = (kaalF - kaalR) / L; c.gx = df * sx + dl * sz; c.gz = df * sz - dl * sx; }
  let v = c.v, sp = Math.abs(v), a = 0; c.slot = 0; c.schraap = 0;
  if (ligt) { c.val += dt; const w = 7.5 * dt; c.v = v = sp < w ? 0 : v - Math.sign(v) * w; c.lean *= 1 - Math.min(1, dt * 6); c.leanV = c.slipV = c.los = c.spin = c.glad = c.gew = 0; c.hulp = 1;
    if (c.val > .95) { const f = Math.min(1, dt * 7); c.yaw += wrap(c.naar - c.yaw) * f; c.phi = c.yaw; c.x += c.wegX * dt / .55; c.z += c.wegZ * dt / .55; if (c.val > 1.0) c.v = v = 0; }
    c.slip = wrap(c.yaw - c.phi); if (c.val >= 1.5) { c.val = 0; c.yaw = c.phi = c.naar; c.slip = c.v = v = c.lean = 0; c.gear = 1; } }
  // gewicht van de rijder. De wheelieknop (of de stick naar achteren) hangt naar achteren en laat de koppeling opkomen; met alleen rem erbij gaat hij juist over het stuur
  const op1 = c.nf <= .02 && c.nr > .02, stick = cl(+k.gew || 0, -1, 1); c.omhoog = op1 && c.st2 - c.sig > .05 ? .4 : Math.max(0, c.omhoog - dt); const voorover = !!k.wheelie && rem > .3 && !gas && !c.omhoog, achter = !!k.wheelie && !voorover || stick < -.35;
  const gd = ligt ? 0 : voorover ? 1 : k.wheelie ? -1 : Math.abs(stick) > .15 ? stick : -.6 * rem * Math.min(1, sp / 4); c.gew += (gd - c.gew) * (1 - Math.exp(-dt * 11));
  if (achter && !c.knop && gas > .3 && c.gear > 3 && c.ground && !ligt) { if (sp < 16) { c.gear = 3; c.shift = .05; c.trek = 1; } else if (sp > 20.5) c.tehard = 1; }
  if (achter && !c.knop && gas > .3 && sp < 20.5 && c.popW <= 0 && c.ground && !ligt && sp > .6 && !c.los) { c.pop = .34; c.popW = .9; c.sq += [0, .85, 1.0, 1.15, 1.75, 1.75][Math.min(5, c.gear)] * cl(c.nf / 4, 0, 1); } c.knop = achter;
  // motor: tweetakt. Onderin niks, bij 60% toeren komt hij met een klap op de uitlaat
  const gt = V5[c.gear], hang = c.gear < 3 && (achter || c.gear === 1) ? (c.gear === 1 ? .60 : .57) * gas : 0, rn = Math.max(sp * (1 + c.spin * .25) / gt, hang, c.pop ? .62 : 0), pijp = sm(.5, .64, rn), kr = (.36 + .86 * pijp) * (1 - sm(.985, 1.05, rn)); if (pijp > .5 && c.kr <= .5 && gas > .6 && c.shift <= 0) c.trek = 1; c.kr = pijp;
  let Fm = gas * TREK[c.gear] * kr * (c.shift > 0 ? .06 : 1) * (c.pop ? c.gear > 3 ? 1.5 : 1.28 : 1);
  const achteruit = !ligt && rem > .05 && !gas && v < .35 && !k.wheelie && c.ground, donut = !ligt && c.ground && gas > .55 && (rem > .35 || hb) && sp < 4.5;
  // stand van de rijder verschuift het zwaartepunt
  const b = B0 + (c.gew < 0 ? .115 : .10) * c.gew, hh = HH + .02 + .02 * Math.abs(c.gew), hd = .5 * dt; let Fx = 0, landing = 0, air = 0;
  const muNat = mu, lz = c.latF || 0;
  for (let n = 0; n < 2; n++) {
    const P = c.st2, cs = Math.cos(P), sn = Math.sin(P), gR = gr0 + grR * hd * (n + 1), gF = gf0 + grF * hd * (n + 1);
    // veren: indrukking ten opzichte van de ruststand
    const hR = c.cy - B0 * sn - HH * cs - WR, hF = c.cy + (L - B0) * sn - HH * cs - WR, vR = c.vy + c.sq * (-B0 * cs + HH * sn), vF = c.vy + c.sq * ((L - B0) * cs + HH * sn), cR = gR - hR, cF = gF - hF;
    const veer = (c, cv, N0) => { let F = N0 + KV * c + (cv > 0 ? DV : DV * 1.15) * cv; if (N0 + KV * c <= 0) return 0; if (c > .06) F += 1300 * (c - .06) + 22 * Math.max(0, cv); return cl(F, 0, 75); };
    const Nr = veer(cR, grR - vR, N0R), Nf = veer(cF, grF - vF, N0F); if (c.nr + c.nf < .02 && Nr + Nf > .02) landing = Math.max(landing, grR - vR, grF - vF); c.cr = cl(cR, -.045, .075); c.cf = cl(cF, -.045, .075);
    c.nr = Nr; c.nf = Nf; if (Nr + Nf < .02) air++;
    if (ligt) { Fx = 0; }
    else if (achteruit) { Fx = 0; v += ((-1.3 * rem - v) * 4) * hd; a = 0; }
    else {
      const rel = P - c.sig, cap = muNat * Nr * Math.sqrt(Math.max(.12, 1 - Math.min(1, (lz / (muNat * Math.max(2, Nr + Nf))) ** 2)));
      // hulp van de rijder: rond het balanspunt doseert hij zelf een beetje mee, maar niet eeuwig
      const wiel = Nf <= .02 && Nr > .02 && rel > .04, neus = Nr <= .02 && Nf > .02 && rel < -.02; let F = Fm, hulpM = 0; if (sp > 23 && !achter) { const t = sm(23, 28, sp); F = Math.min(F, cap * (1 - .2 * t)) * (1 - .97 * t * sm(.03, .16, rel)); if (rel > .02) hulpM -= t * (rel * 9 + Math.max(0, c.sq) * 3); }/* op hoge snelheid houdt de wind het voorwiel laag, behalve als je zelf naar achteren hangt */
      if (wiel) { F *= 1 - c.hulp * .95 * sm(.40, .70, rel); hulpM += achter ? cl((.68 - rel) * 9, -8, gas > .1 ? 1.1 : 0) * c.hulp - c.sq * (1.0 + 5 * c.hulp) : -(1.5 + 4 * rel) * c.hulp - c.sq * 1.2; }
      const over = cl((F - cap) / 2.4, 0, 1); c.spin += ((Nr > .02 ? over : gas) - c.spin) * Math.min(1, hd * (Nr > .02 ? 9 : 5)); F = Nr > .02 ? Math.min(F, cap * (1 - .12 * c.spin)) : 0;
      // remmen: voorrem doet het meeste werk, los van de grond doet hij niets
      let vr = rem * 6.6; if (neus || c.nr < 1.2) vr *= 1 - (voorover || stick > .3 ? c.hulp : 1) * .95 * sm(voorover || stick > .3 ? .32 : .07, voorover || stick > .3 ? .62 : .2, -rel); if (neus) hulpM = (voorover || stick > .3 ? cl((-.42 - rel) * 6, -.6, 5) * c.hulp : 0) - c.sq * 2;
      const Fv = Math.min(vr, muNat * Nf * .96), Fa = hb ? muNat * Nr * .34 : Math.min(rem * (wiel ? 2.9 : 2.3), muNat * Nr * .8); c.slot = hb && sp > 1 && Nr > .02 ? 1 : 0;
      const wr = (sg[1] + sg[2] * sp) * Math.min(1.3, (Nr + Nf) / G) + (Nr > .02 && !gas ? .3 + .5 * Math.min(1, sp / gt) : 0) + Math.sin(Math.min(1.5, Math.abs(c.slip))) * muNat * Math.min(G, Nr + Nf) * .42, lucht = sp < 22 ? .0036 * sp * sp : 1.74 + .05 * (sp - 22), w = Fv + Fa + wr; let r = 0;
      const hel = air < 2 && Nr + Nf > .02 ? -G * Math.sin(c.sig) * .9 : 0; if (donut) { F = 0; v += (((hb ? 1.6 : .7) * gas) - v) * 4 * hd; r = 0; a = 0; }
      else { if (sp > .06) r = -Math.sign(v) * w; else if (Math.abs(F + hel) < w) { v = 0; r = -(F + hel); } else r = -Math.sign(F + hel) * w; const nv = v + (F + r + hel - Math.sign(v) * lucht) * hd; v = v !== 0 && nv * v < 0 && !gas ? 0 : nv; a = F + r - Math.sign(v) * lucht; } sp = Math.abs(v);
      Fx = donut ? .4 : F - (sp > .06 ? Math.sign(v) * (Fv + Fa + wr * .5) : 0);
      // stampen: aandrijving en rem trekken aan het zwaartepunt, elk wiel duwt zijn eigen kant omhoog
      const B = b * cs - hh * sn, H = b * sn + hh * cs + WR, op = Nr + Nf < .02; let M = Fx * H - Nr * B + Nf * (L * cs - B);
      if (op) M = IP * (gas * 1.0 - (rem || hb ? 4 : 0) - c.gew * 2.2 - (rel) * 2.2 - c.sq * .9); else M += hulpM * .5; c.sq += M / IP * hd * (op ? 1 : wiel || neus ? IP / (IP + .55) * 1.35 : 1);
    }
    c.vy += (c.nr + c.nf - G) * hd; if (ligt) { c.st2 += (c.sig - c.st2) * Math.min(1, hd * 8); c.sq = 0; } c.sq = cl(c.sq, -7, 7); c.cy += c.vy * hd; c.st2 += c.sq * hd;
  }
  // niet stuiteren: na een landing veert hij niet terug, vlak boven de weg trekt hij zich weer vast, en in de lucht volgt de neus de vliegbaan
  if (!ligt) { const op = c.nr + c.nf < .02, gem = (gr1 + gf1) / 2, gat = c.cy - H0 - gem, gv = cl((grR + grF) / 2, -30, 30), eigen = k.wheelie || Math.abs(stick) > .3; if (!op) { if (c.air > .05) c.plak = .35; } c.plak = Math.max(0, (c.plak || 0) - dt);
    if (c.plak > 0 && c.vy > gv + .25) c.vy = gv + .25; if (op && gat > 0 && gat < .3 && c.vy - gv < 1.6) c.vy -= 32 * dt;
    if (!eigen) { if (op) { const doel = cl(Math.atan2(c.vy, Math.max(8, Math.abs(v))), -.6, .6); c.sq += ((doel - c.st2) * 60 - c.sq * 14) * dt; } else if (c.plak > 0) c.sq += ((c.sig - c.st2) * 120 - c.sq * 20) * dt; } }
  // optrekken, top en hard remmen zoals de auto's; het steigeren hierboven blijft van de brommer zelf
  if (!ligt && !glijdt && c.nr + c.nf > .02 && c.v > -.1) { if (gas > .05 && rem < .05 && !hb && !donut && c.los < .6) { a = gasTrek(c.v, gas, c.surf, !!c.nat, 0, c.shift > 0) - G * .8 * Math.sin(c.sig); v = Math.max(0, c.v + a * dt); sp = v; } else if (rem > .05 && v > 0) { v = Math.max(0, v - rem * 7 * sm(14, 34, v) * dt); sp = v; } }
  const rel = c.st2 - c.sig; c.wh = rel;
  // hulp raakt langzaam op als je alleen maar vol gas vasthoudt, doseren houdt hem op peil; met het wiel op de grond is hij zo terug
  if (c.nf <= .02 && c.nr > .02 && rel > .2 || c.nr <= .02 && c.nf > .02) { c.opT = Math.max(0, (c.opT || 0) + (gas < .55 && rel > 0 ? -3 : 1) * dt); c.hulp = 1 - .75 * sm(2.4, 4.6, c.opT); } else { c.opT = Math.max(0, (c.opT || 0) - dt * 4); c.hulp = Math.min(1, c.hulp + dt * 2); }
  if (!ligt && !k.wheelie && Math.abs(rel) > .8) { c.st2 = c.sig + Math.sign(rel) * .8; c.sq *= .2; } else if (!ligt && (rel > 1.2 || rel < -1.05)) { c.over = rel > 0 ? 1 : -1; val(c, c.lean < 0 ? -1 : 1); }
  const grond = c.nr + c.nf > .02;
  // hoe hoog je komt hangt af van hoe ver je omhoog reed: een drempel is een hupje, een oplegger een sprong
  if (grond) { const g = (grR + grF) / 2; c.rijs = g > .5 ? (c.rijs || 0) + g * dt : (c.rijs || 0) * Math.exp(-dt * 10); } if (!track.haak && (!grond || c.air > 0 || c.vy > 3)) { const top = 2 + 6.5 * (c.rijs || 0); if (c.vy > top) { c.vy = top; c.sq *= .6; } }
  if (grond && c.air > .1) { c.land = cl(landing / 6, 0, 1); if (c.air > .28) c.trucs.push(['sprong', c.air, c.av * c.air]); c.leanV += c.lean * landing * .4; if (!ligt && !glijdt) { c.lean = cl(c.lean, -.8, .8); c.slip = cl(c.slip, -.6, .6); c.yaw = c.phi + c.slip; } }
  c.ground = grond || c.air < .03 && !grond && c.vy < .6; if (grond) { c.air = 0; c.av = sp; } else c.air += dt;
  // ---- dwars: overhellen, sturen en glijden ----
  const n = (c.nr + c.nf) / G; c.gladM += (cl(n, .1, 1.3) - c.gladM) * Math.min(1, dt * 22); const muN = mu * c.gladM, wiel = c.nf <= .02 && c.nr > .02;
  if (glijdt && c.ground) {
    if (c.bugs) { const d = c.bugD += dt, s1 = Math.abs(c.st), kr1 = (26 + Math.min(24, d * 24)) * s1, dn = wrap(c.yaw - c.phi); v = Math.max(0, c.v + (.68 * kr1 * Math.max(0, Math.cos(dn)) * (1 - Math.min(1, c.v / 111) ** 3) - G * .8 * Math.sin(c.sig)) * dt);
      c.phi += c.bugs * Math.min(2.6, 1.75 * kr1 * Math.max(0, Math.sin(dn) * c.bugs) / Math.max(c.v, 8)) * dt; const yd = cl(wrap(c.phi + c.bugs * 1.2 - c.yaw), -9 * dt, 9 * dt); c.yaw += yd; c.w = yd / dt; }
    else { c.uitT -= dt; const d = wrap(c.yaw - c.phi); v = c.v; c.yaw -= d * Math.min(1, dt * 13); if (Math.abs(d) < .06) c.uitT = 0; }
    sp = v; c.slip = wrap(c.yaw - c.phi); c.slipV = 0; c.los = c.bugs ? .3 : 0; c.glad = 0; c.latF = 0; c.lean += ((c.bugs ? c.st * .75 : 0) - c.lean) * Math.min(1, dt * 9); c.leanV = 0; c.spin += ((c.bugs ? .8 : 0) - c.spin) * Math.min(1, dt * 8);
  } else if (!ligt && c.ground) {
    const vol = mu < .72 ? 1.2 : mu < .84 ? 1.04 : 1, rm = Math.max(rem * (1 - c.wh * 2), hb ? .25 : 0), M = maxZij(c, sp, mu) * vol * Math.sqrt(Math.max(.25, 1 - (rm * .72) ** 2)) * (wiel ? .42 : 1), traag = 1 - sm(1.5, 4.5, sp), glij = Math.sign(c.slip) * c.los * sm(.06, .3, Math.abs(c.slip));
    const wil = cl(c.st * Math.min(M, v * v * KMAX) * (1 - .45 * sm(.38, .8, c.los)) - glij * mu * G * .45 * Math.min(1, sp / 8), -M, M), tl = Math.atan(wil / G) / KANTEL, w = 8.6 - 2.6 * cl((sp - 8) / 18, 0, 1), la = (tl - c.lean) * w * w - 1.36 * w * c.leanV;
    // stapvoets wiebelt hij, en de uitlaatklap en hobbels trekken aan het stuur
    const wieb = (1 - sm(.8, 3.4, sp)) * sm(.05, .6, sp) * .9 + (wiel ? .35 : 0), ruk = (grF - grR) * sg[3] * .35;
    c.leanV += (la + wieb * (Math.sin(c.t * 3.1) + Math.sin(c.t * 5.3 + 1)) * 1.6 + c.trek * Math.sin(c.t * 41) * 5 + ruk * Math.sin(c.t * 17)) * dt; c.lean = cl(c.lean + c.leanV * dt, -1.02, 1.02);
    // tegensturen zit erin: het wiel stuurt eerst onder de brommer uit voor hij omvalt naar de goede kant
    let zij = G * Math.tan(c.lean * KANTEL) - la * .16; const houdt = muN * G * 1.02, te = Math.abs(zij) / Math.max(.5, houdt), vast = Math.abs(G * Math.tan(c.lean * KANTEL)) / Math.max(.5, mu * G * Math.sqrt(1 - Math.min(.5, (rm * .72) ** 2)));
    if (te > 1) zij = Math.sign(zij) * houdt; c.latF = zij; c.glad = cl(c.glad + (vast > 1.01 && sp > 5 && c.los < .5 ? (vast - .9) * 5 : -1.1) * dt, 0, 1.2); c.glad = Math.min(c.glad, .9);
    if (Math.abs(c.lean) > .78 && sp > 4 && mu > .6) c.schraap = Math.sign(c.lean) * sm(.77, .85, Math.abs(c.lean));
    const kb = cl(zij * (1 + 1.1 * sm(18, 45, sp)) / Math.max(v * v, 1), -KMAX, KMAX) * (1 - traag) + c.st * KMAX * traag * (wiel ? .25 : 1);
    // achterwiel los: handrem of te veel gas breekt hem uit, met gas en tegenstuur houd je hem dwars
    c.hbT = hb && sp > 3 ? c.hbT + dt : 0; const as = Math.abs(c.slip), hou = as > .14 && gas > .3 && sp > 3 && !wiel ? .5 + .4 * gas : 0, uit = Math.max(hb && sp > 2.5 ? 1 : 0, hou, sm(.3, .95, c.spin) * .75 * cl(Math.abs(c.lean) * 2.2 + Math.abs(c.st) * .4, 0, 1) * Math.min(1, sp / 3), c.glad * .5), oud = c.los; c.los += (uit - c.los) * (1 - Math.exp(-dt * (uit > c.los ? 9 : 4.2)));
    const kant = as > .1 ? Math.sign(c.slip) : -Math.sign(Math.abs(c.st) > .08 ? c.st : c.lean) || 0, lz2 = sm(0, .85, c.los), K = 95 + (11 - 95) * lz2, D = 14 + (5.4 - 14) * lz2, st4 = Math.min(1, sp / 4);
    const duw = c.los * st4 * (-c.st * (hb ? 10 : 4.8) + kant * ((hb ? 1.2 : 0) + gas * sm(.3, .8, c.los) * 5 + Math.max(0, c.hbT - 1.1) * 7)) - Math.sign(c.slip) * (c.hbT > 1.1 ? 0 : 46) * Math.max(0, as - .66); c.slipV += (duw - K * c.slip - D * c.slipV) * dt;
    // hij hapt ineens weer grip terwijl je nog flink dwars staat: highside, alleen als je het gas dichtgooit
    if (oud > .42 && c.los <= .42 && as > .3 && sp > 9 && mu > .75) { c.leanV += Math.sign(c.slip) * as * 7; c.sq += .5; c.trek = 1; }
    const s2 = c.slip + c.slipV * dt, dr = s2 * c.los * Math.min(1.7, muN * G * 1.15 / Math.max(sp, 3)); if (donut) { const w = -c.st * gas * 3.4, x = Math.sin(c.yaw), z = Math.cos(c.yaw); c.w += (w - c.w) * Math.min(1, dt * 5); c.phi = c.yaw = c.yaw + c.w * dt; c.x += .6 * (x - Math.sin(c.yaw)); c.z += .6 * (z - Math.cos(c.yaw)); c.spin += (.95 - c.spin) * Math.min(1, dt * 8); c.slip = c.slipV = 0; }
    else { c.phi += -kb * v * dt + dr * dt; c.yaw = c.phi + s2; c.slip = wrap(s2); c.w = kb * v - dr; } if (Math.abs(c.slip) > 1 && sp > 6 && !donut) { c.slip = Math.sign(c.slip); c.slipV = 0; c.yaw = c.phi + c.slip; }
  } else if (!ligt) { c.leanV += ((c.st * .45 - c.lean) * 14 - c.leanV * 4) * dt; c.lean += c.leanV * dt; c.slip += c.slipV * dt; c.slipV *= 1 - dt * .8; c.yaw = c.phi + c.slip; c.latF = 0; }
  c.phi = wrap(c.phi); c.yaw = wrap(c.yaw); if (!ligt) c.v = v; c.acc = a; c.ax = a * .5; c.ay = 0; c.latA = 0; c.x += Math.sin(c.phi) * c.v * dt; c.z += Math.cos(c.phi) * c.v * dt;
  // ---- trucjes bijhouden ----
  if (!ligt) { const wl = c.nf <= .02 && c.nr > .02 && rel > .12 && sp > 1, st = c.nr <= .02 && c.nf > .02 && rel < -.06; if (wl) { c.tw += dt; c.tm += sp * dt; c.thoek = rel; } else if (c.tw && (c.nf > 1 || rel < .05)) { klaar(c); } if (st) c.ts += dt; else if (c.ts && c.nr > 1) klaar(c); if (Math.abs(c.slip) > .17 && sp > 4 && c.ground) { c.tl += dt; c.tlm += sp * dt; } else if (c.tl && Math.abs(c.slip) < .08) klaar(c); }
  const o = hit && hit(c.x, c.z, R);
  if (o) { let nx = c.x - o.x, nz = c.z - o.z; const d = Math.hypot(nx, nz) || 1; nx /= d; nz /= d; const duw = R + o.r - d; if (duw > 0) { c.x += nx * duw; c.z += nz * duw; }
    let X = Math.sin(c.phi) * c.v, Z = Math.cos(c.phi) * c.v; const vn = X * nx + Z * nz; if (vn < 0) { X -= nx * vn * 1.25; Z -= nz * vn * 1.25; const s = c.v < 0 ? -1 : 1, ph = Math.atan2(X * s, Z * s), hard = vn < -4.4 && !ligt, oud = c.phi; c.hit = Math.max(c.hit, cl(-vn / 14, 0, 1)); c.schuur = Math.min(1, Math.hypot(X, Z) / 25);
      if (vn < -1.1) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), kr = cl((-vn - 1.1) / 17, 0, 1); c.klap = { k: kr, r: o.r, lx: -(nx * fz - nz * fx) * .35, lz: -(nx * fx + nz * fz) * .85 }; }
      if (hard) { val(c, (nx * Math.cos(c.yaw) - nz * Math.sin(c.yaw)) > 0 ? -1 : 1, nx, nz); c.phi = Math.hypot(X, Z) > .5 ? ph : oud; c.v = Math.hypot(X, Z) * .6 * s; } else if (Math.hypot(X, Z) > .3) { const dr = cl(wrap(ph - c.phi), -.9, .9); c.phi = wrap(c.phi + dr); c.yaw = wrap(c.phi); c.slip = 0; c.slipV = 0; c.lean *= .4; c.v = Math.hypot(X, Z) * .92 * s; } else c.v = 0; } }
  // ---- schakelen en toeren ----
  const s = Math.abs(c.v); if (c.shift <= 0 && !ligt && grond) { if (c.gear < 8 && s > V5[c.gear] * (wiel ? 1.0 : .965) && gas > .2 && c.spin < .5) { c.gear++; c.shift = wiel ? .07 : .14; } else if (c.gear > 1 && s < V5[c.gear - 1] * (gas > .8 ? .8 : .7)) { c.gear--; c.shift = .1; if (!gas) c.trek = .5; } }
  const wilT = ligt ? .16 : cl(Math.max(s * (1 + c.spin * .55) / V5[c.gear], hang + (donut ? .4 : 0), s < 3 ? gas * .62 : 0, c.pop ? .85 : 0, grond ? 0 : .35 + c.spin * .75) * (c.shift > 0 && c.shift > .04 ? .82 : 1), .13, 1.06); c.rpm += (wilT - c.rpm) * Math.min(1, dt * (grond ? 15 : 9));
  // hoogte voor het beeld: het wiel dat op de grond blijft is het draaipunt (achter bij een wheelie, voor bij een stoppie)
  { const P = c.st2, cs = Math.cos(P), sn = Math.sin(P), S = Math.sin(c.sig), C = Math.cos(c.sig); c.y = (c.wh >= 0 ? c.cy - B0 * sn - HH * cs + .6 * S : c.cy + (L - B0) * sn - HH * cs - .6 * S) - WR * C; c.oy = c.y; }
  c.hobbel += (cl((c.cr + c.cf) * 6 + c.vy * .02, -1, 1) - c.hobbel) * Math.min(1, dt * 30); c.om.fill(c.v); c.dl = c.st * .3; c.roll = c.lean; c.pitch = c.wh; c.t += dt;
}
const r3 = x => Math.round(x * 1000) / 1000, r4 = x => Math.round(x * 1e4) / 1e4;
// eerste 17 waarden als snap() van de auto (6 = helling, 7 = neus omhoog); 17 val, 18 kant, 19 glijden, 20 gas, 21 rem, 22 hobbels, 23 achterwiel op slot,
// 24 en 25 indrukking voor- en achtervering (m), 26 gewicht (-1 achter, 1 voor), 27 los van de grond, 28 voetsteun schraapt, 29 langshelling van de grond, 30 stuurruk
export const snap = c => [r3(c.x), r4(c.y), r3(c.z), r3(c.yaw), r3(c.v), r3(c.st), r3(c.lean), r3(c.wh || 0), r3(c.gx), r3(c.gz), r3(c.rpm), c.gear, c.ground ? 4 : 0, c.i, 0, r3(c.spin), r3(c.dl / .5), r3(c.val), c.kant, r3(c.val > 0 ? 0 : cl((Math.abs(c.slip) / .5 + c.slot * .55 + c.spin * .4 + c.glad * .7) * sm(1, 4, Math.abs(c.v)), 0, 1) * (c.ground ? 1 : 0)), r3(c.gasN), r3(c.remN), GROND[c.surf][3], c.slot, r4(c.cf), r4(c.cr), r3(c.gew), c.ground ? 0 : 1, r3(c.schraap), r4(c.sig), r3(c.trek * Math.sin(c.t * 41))];
export function pilot(c, track, skill = 1) {
  const v = Math.max(0, c.v), mu = grip(c), P = track.P, at = i => P[Math.min(track.N - 1, i)], p = at(c.i + 1), Lk = 5 + v * .8, eh = -wrap(c.phi - p.h) + (c.w || 0) * .32, lat = c.lat + v * Math.sin(-wrap(c.phi - p.h)) * .3, ff = at(c.i + 1 + Math.round(v * .42 / 2)); let brake = 0;
  for (let j = 1; j < 60; j++) { const q = at(c.i + j), g = GROND[q.kind][0] * (c.nat ? NAT[q.kind] : 1) * G, vm = Math.sqrt(g * .72 * skill / Math.max(Math.abs(q.c), .002)), x = c.v - Math.sqrt(vm * vm + 2 * g * .42 * Math.max(0, j - 2) * 2); if (x > 0) brake = Math.max(brake, cl(.2 + x * .45, 0, 1)); }
  const M = maxZij(c, v, mu), kr = ff.c - 2.1 * eh / Lk - cl(lat, -4, 4) * 1.15 / (Lk * Lk), st = cl(kr / Math.max(.01, Math.min(M / Math.max(v * v, 1), KMAX)), -.9, .9); return { gas: brake || v > 27.5 ? 0 : 1 - .35 * Math.abs(st), brake, hand: false, steer: st };
}
export function simulate(c, track, eind, skill) { nieuw(c); const rec = []; let f = 0, ml = 0; while (c.i < eind && c.t < 900) { step(c, pilot(c, track, skill), 1 / 120, track, null); ml = Math.max(ml, Math.abs(c.lat)); if (f++ % 6 === 0) rec.push(snap(c)); } return { time: c.t, rec, maxLat: ml, end: c.i }; }
