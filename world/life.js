// Daily life outdoors: residents wander, follow a routine, and stop when you come close.
import * as THREE from "three";
import { TINT, makeBody, pool } from "./kit.js";
const { lerp, clamp } = THREE.MathUtils;
// open(x, z, pad) says whether a spot is free of scenery. plan[job](e) gives the next place to go (or null),
// arrive[job](e, w) runs on getting there and may return true to keep walking. Anyone without a plan roams.
export function makeLife(exhibits, open, { plan = {}, arrive = {} } = {}) {
  const clear = (e, x, z) => open(x, z, e.r * .6) && !exhibits.some(o => o !== e && !o.wall && Math.hypot(o.x - x, o.z - z) < o.r + e.r);
  const roam = e => { const L = e.life; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, d = Math.random() * L.range, p = [L.at[0] + Math.cos(a) * d, L.at[1] + Math.sin(a) * d]; if (clear(e, ...p)) return p; } return null; };
  return (e, dt, w) => {
    const L = e.life; if (!L?.job) return; const away = Math.hypot(e.x - w.you.x, e.z - w.you.z), stop = w.still || w.talking === e || w.then === e || away < e.r + 1.5; let going = false;
    if (!stop && (e.wait -= dt) < 0) {
      e.goal ||= (plan[L.job] || roam)(e);
      if (e.goal) { const dx = e.goal[0] - e.x, dz = e.goal[1] - e.z, l = Math.hypot(dx, dz), s = Math.min(l, L.speed * dt);
        if (l < .08) { e.goal = null; if (arrive[L.job]) going = arrive[L.job](e, w) === true; else e.wait = 1 + Math.random() * 3; }
        else { const a = Math.atan2(dx, dz); for (const off of [0, .6, -.6, 1.2, -1.2]) { const x = e.x + Math.sin(a + off) * s, z = e.z + Math.cos(a + off) * s; if (clear(e, x, z)) { e.x = x; e.z = z; e.heading = a + off; going = true; break; } }
          if (!going) { e.jam = (e.jam || 0) + dt; if (e.jam > 1.5) { e.jam = 0; e.goal = null; e.wait = 1; } } else e.jam = 0; } }
    }
    if (!going && (stop || e.wait > .5)) e.heading = null; e.pace = lerp(e.pace, going ? 1 : 0, 1 - Math.exp(-dt * 8)); e.stride += dt * L.speed * 6 * e.pace; e.root.position.set(e.x, Math.abs(Math.sin(e.stride)) * .035 * e.pace, e.z);
  };
}
// Where anyone can walk: a rectangle with round obstacles in it.
export function makeGround(hw, near, far) {
  const solids = [], open = (x, z, pad = .3) => Math.abs(x) < hw - .5 && z > far && z < near && !solids.some(s => Math.hypot(s.x - x, s.z - z) < s.r + pad);
  const nearest = (x, z) => { x = clamp(x, -hw + .6, hw - .6); z = clamp(z, far + .1, near - .1); for (const s of solids) { const d = Math.hypot(x - s.x, z - s.z) || .01, n = s.r + .35; if (d < n) { x = s.x + (x - s.x) / d * n; z = s.z + (z - s.z) / d * n; } } return [x, z]; };
  return { solids, solid: (x, z, r) => solids.push({ x, z, r }), open, nearest };
}
// Gives one person a body and a spot. L = { at, r, y height, job, speed, range, fixed }
export function moveIn(scene, m, i, L = { at: [-9 + i * 3 % 18, 4.4], r: .9, speed: .8, job: "roam", range: 1.8 }, glow = .14) {
  const root = new THREE.Group(); root.position.set(L.at[0], L.y || 0, L.at[1]); scene.add(root); const b = makeBody(m, root);
  return { m, root, ...b, halo: pool(root, 0, 0, L.r * 1.9, TINT[window.CLUSTERS.of[m.id]], glow), x: L.at[0], z: L.at[1], r: L.r, reach: L.r + 1.65, turn: 0, life: L, fixed: L.fixed, heading: null, stride: 0, pace: 0, wait: i * .6 };
}
