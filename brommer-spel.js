// Alles van de brommer bij elkaar: model, rijgedrag, geluid, rook en sporen. main.js haalt dit pas op als de brommer gekozen wordt.
import * as T from 'three'; import { bouwBrommer, sm, cl } from './brommer.js'; import * as rij from './brommer-rijden.js'; import { motor, klink } from './brommer-geluid.js';
export async function maakBrommer({ puff, streep }) {
  const model = await bouwBrommer(), w = new T.Vector3, w0 = new T.Vector3, e = new T.Euler, M = new T.Matrix4; let peukT = 0, eerste = true, spoor = null, uitT = 0;
  const R = (a = 1) => (Math.random() - .5) * a;
  // s = toestand uit snap(); o: {mode, tt, nat, surf, cockpit, vrij}
  function pose(s, dt, o) {
    const v = s[4], av = Math.abs(v), sy = Math.sin(s[3]), cy = Math.cos(s[3]), op = s[12] & 4, h = s[8] * sy + s[9] * cy, g = model.group, rijdt = o.mode === 'race' || o.mode === 'replay' || o.mode === 'card', ligt = s[17] > 0;
    g.position.set(s[0], s[1], s[2]); g.quaternion.setFromEuler(e.set(-Math.atan(h), s[3], 0, 'YXZ')); g.updateMatrix();
    model.update({ steer: s[5], speed: v, lean: s[6], wheel: s[7], spin: s[15], val: s[17], valkant: Math.round(s[18]) || 1, throttle: s[20], brake: s[21], rough: s[22] * (op ? 1 : 0), slot: s[23] > .5, time: o.tt, cockpit: o.cockpit, lucht: 0 }, dt); g.updateMatrixWorld(true);
    if (!dt) return;
    // sigarettenrook: een dun sliertje dat achterblijft waar hij gereden heeft
    model.peuk.getWorldPosition(w); if (eerste || w.distanceToSquared(w0) > 25) w0.copy(w); eerste = false; peukT += dt * (13 + Math.min(22, av * 1.6)); while (peukT > 1) { peukT--; const k = Math.random(); if (!ligt) puff(w.x + (w0.x - w.x) * k, w.y + (w0.y - w.y) * k + .01, w.z + (w0.z - w.z) * k, sy * v * .22 + R(.12), .22 + Math.random() * .16, cy * v * .22 + R(.12), av > 5 ? .75 : 1.5, .05 + Math.random() * .03, [.8, .81, .84, av > 5 ? .16 : .13]); } w0.copy(w);
    // blauwe tweetaktwalm, dikker als hij het gas net opendraait
    uitT += dt * (o.mode === 'menu' ? 5 : 9 + s[20] * 26); model.pijp.getWorldPosition(w); while (uitT > 1) { uitT--; if (ligt) continue; const k = Math.random(); puff(w.x - sy * v * dt * k, w.y, w.z - cy * v * dt * k, sy * v * .3 - sy * (.8 + s[20] * 1.8) + R(.4), .12 + Math.random() * .3, cy * v * .3 - cy * (.8 + s[20] * 1.8) + R(.4), 1.1 + Math.random() * .7, .13 + s[20] * .1 + av * .008, [.5, .57, .72, .05 + s[20] * .075]); }
    if (!rijdt || !op) { spoor = null; return; }
    const los = /dirt|grass/.test(o.surf), gl = s[19], sp = s[15]; w.set(0, .03, -.6).applyMatrix4(g.matrixWorld); const ax = sy, az = cy;
    if (o.nat && av > 5) for (const z of [-.6, .6]) if (Math.random() < dt * (6 + av * .9)) { w0.set(R(.06), .06, z).applyMatrix4(g.matrixWorld); puff(w0.x, w0.y, w0.z, ax * v * .35 + R(1.3), .8 + Math.random() * 1.2, az * v * .35 + R(1.3), .55, .25 + av * .012, [.6, .66, .7, .07]); w0.copy(model.peuk.getWorldPosition(w0)); }
    if (ligt) { if (av > 2 && Math.random() < dt * 40) { const d = los || o.surf === 'brick'; puff(s[0] + R(1), s[1] + .15, s[2] + R(1), R(2), .8 + Math.random(), R(2), 1.1, .7, d ? [.6, .48, .32, .16] : [.75, .73, .7, .1]); if (!los) puff(s[0] + R(.8), s[1] + .08, s[2] + R(.8), ax * v * .5 + R(3), 1 + Math.random() * 2, az * v * .5 + R(3), .35, .025, [6, 3, .8, 1], 9); } spoor = null; return; }
    if (!o.nat && los && av > 6 && Math.random() < dt * 16) puff(w.x, w.y + .12, w.z, R(1.4), .5 + Math.random(), R(1.4), 1.2, .8, [.6, .47, .31, .11]);
    if (gl > .1 || sp > .15) { if (!o.nat && Math.random() < dt * (gl * 34 + sp * 30)) puff(w.x, w.y + .12, w.z, -ax * 2 * sp + R(1.6), .6 + Math.random(), -az * 2 * sp + R(1.6), 1.2, los ? .85 : .6, los ? [.6, .46, .3, .19] : [.8, .79, .77, .1 + gl * .08]);
      if (los && Math.random() < dt * (gl + sp) * 70) puff(w.x, w.y + .06, w.z, -ax * (2 + sp * 6) + R(2.4), 1.4 + Math.random() * 2.8, -az * (2 + sp * 6) + R(2.4), .7, .03 + Math.random() * .035, o.surf === 'grass' && Math.random() < .4 ? [.13, .2, .07, 1] : [.2, .15, .1, 1], 11);
      if (gl > .2 && !o.nat) { const b = .028 + .02 * gl, ox = Math.cos(s[3]) * b, oz = -Math.sin(s[3]) * b, a = [w.x - ox, w.y, w.z - oz], c = [w.x + ox, w.y, w.z + oz]; if (!spoor) spoor = [a, c]; else { const m = Math.hypot(spoor[0][0] - a[0], spoor[0][2] - a[2]); if (m > .28) { if (m < 4) streep([...spoor[0], ...spoor[1], ...a, ...c]); spoor = [a, c]; } } } else spoor = null; } else spoor = null;
  }
  return { model, pose, ...rij, motor, klink };
}
