// Daily life outdoors: residents wander, follow a routine, and stop when you come close.
import * as THREE from "three";
const { lerp } = THREE.MathUtils;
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
