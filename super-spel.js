// Rijgedrag en geluid van de supercar. Hij rijdt op physics.js (strak model) met meer vermogen, grip en topsnelheid (c.sup). main.js haalt dit pas op als hij gekozen wordt.
import { bouwSuper } from './super.js'; import { step, pilot, snap, newCar } from './physics.js';
const nieuw = c => Object.assign(c, { sup: 1, strak: true });
function simulate(c, track, eind, skill) { nieuw(c); const rec = []; let f = 0, ml = 0; while (c.i < eind && c.t < 900) { step(c, pilot(c, track, skill), 1 / 120, track, null); ml = Math.max(ml, Math.abs(c.lat)); if (f++ % 6 === 0) rec.push(snap(c)); } return { time: c.t, rec, maxLat: ml, end: c.i }; }
// hoge, huilende tienpitter: geen turbofluit, wel veel boventonen
function motor({ n, S, s, l, v, A }) { const t = A.currentTime, r = s.rpm, f = 52 + r * 330; n.osc.forEach(([o, k]) => S(o.frequency, f * k * (1 + Math.random() * .004 + (r < .25 ? .02 * Math.sin(t * 31) : 0)))); S(n.lp.frequency, 420 + r * 2300 + s.gas * 1500); S(n.eg.gain, l * (.075 + s.gas * .125)); for (const k of [n.tur, n.tur2, n.zuig]) S(k[1].gain, 0); S(n.air[1].gain, l * s.gas * .1); S(n.wind[1].gain, l * Math.min(1, v / 55) ** 2 * .24); }
export const maakSuper = () => ({ model: bouwSuper(), step, pilot, snap, nieuw, simulate, motor, pace: {} });
