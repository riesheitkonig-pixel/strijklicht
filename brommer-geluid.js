// Tweetakt van de brommer: twee vooraf uitgerekende lussen (vol gas en gas los), sneller of langzamer afgespeeld met het toerental.
const PPS = 62;// slagen per seconde in de lus
function lus(sr, los) {
  const slagen = 124, N = Math.round(sr * slagen / PPS), d = new Float32Array(N); let z = los ? 77 : 31; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
  // elke slag: harde plof, nagalm van de uitlaatbuis, ruis. Bij gas los slaat hij over en ploetert hij
  for (let k = 0; k < slagen; k++) { const mis = los && r() < .46, knal = los && r() < .16, A = mis ? .1 + r() * .16 : knal ? 1.5 : .82 + r() * (los ? .5 : .22), s0 = Math.round((k + (r() - .5) * (los ? .1 : .02)) * sr / PPS), L = Math.round(sr * .034), f1 = (los ? 300 : 430) * (1 + (r() - .5) * .06), f2 = (los ? 820 : 1330) * (1 + (r() - .5) * .08), f3 = 2650; let ru = 0;
    for (let i = 0; i < L; i++) { const t = i / sr; ru += ((r() * 2 - 1) - ru) * .55; const y = A * (Math.sin(6.2832 * 118 * t) * Math.exp(-t * 120) * .9 + Math.sin(6.2832 * f1 * t) * Math.exp(-t * 170) * .85 + Math.sin(6.2832 * f2 * t + 1) * Math.exp(-t * 260) * (los ? .3 : .62) + Math.sin(6.2832 * f3 * t) * Math.exp(-t * 420) * (los ? .08 : .3) + ru * Math.exp(-t * 200) * (los ? .34 : .42)) * Math.min(1, i / 9); d[((s0 + i) % N + N) % N] += y; } }
  let e = 0; for (const x of d) e += x * x; const g = .27 / Math.sqrt(e / N); for (let i = 0; i < N; i++) d[i] = Math.tanh(d[i] * g * 1.25) / 1.1; return d;
}
let N = null, rook = 0;
function maak({ A, m, n }) {
  const bron = los => { const d = lus(A.sampleRate, los), b = A.createBuffer(1, d.length, A.sampleRate); b.copyToChannel(d, 0); const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; }, G = v => { const g = A.createGain(); g.gain.value = v; return g; }, F = (t, f, q) => { const l = A.createBiquadFilter(); l.type = t; l.frequency.value = f; l.Q.value = q; return l; };
  const a = bron(false), b = bron(true), ga = G(0), gb = G(0), uit = G(0), lp = F('lowpass', 3000, .7), hp = F('highpass', 70, .5), jank = F('bandpass', 1500, 5), gj = G(0), ra = F('bandpass', 3300, 3), gr = G(0);
  a.connect(ga).connect(lp); b.connect(gb).connect(lp); a.connect(jank).connect(gj).connect(hp); lp.connect(hp).connect(uit).connect(m); const s = A.createBufferSource(); s.buffer = n.buf; s.loop = true; s.connect(ra).connect(gr).connect(uit); s.start();// rammelend plaatwerk
  return { A, a, b, ga, gb, uit, lp, jank, gj, gr, gas: 0 };
}
// wordt aan het eind van snd.update aangeroepen; zet de automotor stil en laat de tweetakt klinken
export function motor({ A, m, n, S, s, l, v }) {
  S(n.eg.gain, 0); S(n.air[1].gain, 0); S(n.dak[1].gain, 0); S(n.wind[1].gain, l * Math.min(1, v / 27) ** 2 * .13); if (!N || N.A !== A) { if (!l) return; N = maak({ A, m, n }); }
  const t = A.currentTime, r = s.rpm, klap = Math.min(1, Math.max(0, (r - .5) / .14)), f = 24 + r * 158, g = s.gas; N.gas += (g - N.gas) * .3; for (const x of [N.a, N.b]) S(x.playbackRate, f / PPS * (1 + (Math.random() - .5) * (r < .25 ? .07 : .014)));
  S(N.ga.gain, .12 + N.gas * .88); S(N.gb.gain, (1 - N.gas) * (.75 + .35 * Math.min(1, r * 1.6))); S(N.lp.frequency, 850 + r * 1900 + N.gas * (1500 + 2900 * klap)); S(N.jank.frequency, 620 + r * 2100); S(N.gj.gain, N.gas * (r ** 1.5 * .8 + klap * .8)); S(N.gr.gain, .018 * (1 - r * .6) + .012 * Math.abs(Math.sin(t * f * .13))); S(N.uit.gain, l * (.2 + N.gas * (.1 + .13 * klap) + .05 * r));
}
export function klink(snd) { snd.burst(2400, .05, .5, 'highpass'); snd.tone(2900, .35, .1, 2700); setTimeout(() => { snd.burst(700, .1, .4, 'bandpass'); snd.tone(3700, .22, .07, 3500); }, 160); setTimeout(() => snd.burst(420, .14, .35), 420); }
export const lusVoorTest = lus;
