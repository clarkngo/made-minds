// The scrapyard: an overgrown habitat for machines with heart. Dusk first, then fireflies.
// Residents potter about on their own and stop when you come close.
import * as THREE from "three";
import { M, TINT, box, makeBody, mat, mesh as put, paint, pool, rbox, sign } from "./kit.js";

export function yard(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), groups = window.CLUSTERS, hw = 13, { lerp, clamp } = THREE.MathUtils;
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const solids = [], solid = (x, z, r) => solids.push({ x, z, r }); // round things nobody can walk through
const dusk = new THREE.Color("#d9a98a"), dark = new THREE.Color("#121b30"); scene.background = dusk.clone(); scene.fog = new THREE.Fog(dusk.clone(), 20, 44);

/* ---- many small things, drawn in one go ---- */
function scatter(geo, material, list) {
  const m = new THREE.InstancedMesh(geo, material, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.scale.set(p.sx || 1, p.sy || 1, p.sz || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p.c)); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
}

/* ---- ground ---- */
const dirt = paint(512, 512, (c, w) => { c.fillStyle = "#75803f"; c.fillRect(0, 0, w, w); c.filter = "blur(9px)"; const blot = (x, y, r) => { for (const i of [-w, 0, w]) for (const j of [-w, 0, w]) { c.beginPath(); c.arc(x + i, y + j, r, 0, 7); c.fill(); } }; for (let i = 0; i < 70; i++) { c.fillStyle = pick(["#6a8040", "#7d8f4a", "#94845c", "#83744f", "#5f7a3c", "#8a9a52"]); blot(rnd(0, w), rnd(0, w), rnd(14, 52)); } c.filter = "none"; for (let i = 0; i < 260; i++) { c.fillStyle = pick(["#9a8662", "#54472f", "#87935a"]); blot(rnd(0, w), rnd(0, w), rnd(.8, 2.2)); } });
dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(7, 5); const ground = mesh(new THREE.PlaneGeometry(70, 50), mat("#ffffff", { map: dirt, roughness: 1 }), 0, 0, -4); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;

/* ---- heaps of scrap with plants growing over them ---- */
const RUST = ["#8a4b2c", "#a5623a", "#6b4a3a", "#7f8a8c", "#5d6b70", "#b08a3e", "#4f6f78", "#934036"], LEAF = ["#5c7a35", "#6f8f3f", "#4a6a34", "#86a04a"], blocks = [], tyres = [], leaves = [];
function heap(x, z, r, h, n, walkable = false) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), d = Math.sqrt(rnd()) * r, y = h * (1 - d / r) * rnd(.55, 1), p = { x: x + Math.cos(a) * d, y: y + .12, z: z + Math.sin(a) * d * .7, rx: rnd(-.6, .6), ry: rnd(0, 3), rz: rnd(-.6, .6), c: pick(RUST) }; if (rnd() < .13) tyres.push({ ...p, rx: 1.3 + rnd(-.4, .4), c: "#23272a" }); else { const s = rnd(.5, 1.25) * (r > 2 ? 1.25 : .55); blocks.push({ ...p, sx: s, sy: s * rnd(.35, .9), sz: s * rnd(.5, 1) }); } }
  for (let i = 0; i < n * .35; i++) { const a = rnd(0, 6.28), d = Math.sqrt(rnd()) * r, s = rnd(.25, .6) * (r > 2 ? 1.2 : .5); leaves.push({ x: x + Math.cos(a) * d, y: h * (1 - d / r) + .15, z: z + Math.sin(a) * d * .7, ry: rnd(0, 3), sx: s, sy: s * .6, sz: s, c: pick(LEAF) }); }
  if (!walkable) solid(x, z, r * .85);
}
for (const [x, z, r, h, n] of [[-4.5, -9.4, 3.6, 3.6, 70], [5.4, -9.6, 3.8, 4.2, 74], [13, -10, 4, 3.4, 66], [17, -2, 3.4, 3.2, 56], [-17, 2, 3.5, 3.4, 56], [0, -13.5, 4.5, 6, 70], [17.5, 6, 3, 2.2, 40], [-9, -13, 4, 5, 60], [-17, -8, 4, 4, 50]]) heap(x, z, r, h, n, true);
const SOURCE = [-7.6, 3.9], TOWER = [-5.2, -4.2]; heap(...SOURCE, 1.25, .9, 34);

/* ---- grass, flowers, a pond and a tree ---- */
const POND = { x: 8, z: 2.1, r: 1.9 }, wet = (x, z) => Math.hypot(x - POND.x, z - POND.z) < POND.r + .15, grass = [], buds = [];
for (let i = 0; i < 5200; i++) { const x = rnd(-17, 17), z = rnd(-8, 9.5), patch = Math.sin(x * .7 + 1) * Math.cos(z * .9) + Math.sin(x * .23 - z * .5); if (wet(x, z) || patch < rnd(-1.1, .8)) continue; const s = rnd(.6, 1.5); grass.push({ x, y: .11 * s, z, ry: rnd(0, 3), rz: rnd(-.3, .3), sx: 1, sy: s, sz: 1, c: pick(LEAF) }); if (rnd() < .08) buds.push({ x: x + .05, y: .28 * s, z, c: pick(["#f2d45c", "#f4f0e2", "#e88a7a", "#b7a1e8"]) }); }
for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, d = POND.r + rnd(.02, .25); grass.push({ x: POND.x + Math.cos(a) * d, y: .2, z: POND.z + Math.sin(a) * d, rz: rnd(-.2, .2), sy: rnd(1.4, 2.6), c: pick(LEAF) }); }
scatter(new THREE.ConeGeometry(.045, .24, 3), mat("#ffffff", { roughness: 1 }), grass).castShadow = false; scatter(new THREE.IcosahedronGeometry(.05, 0), mat("#ffffff"), buds);
const water = mesh(new THREE.CircleGeometry(POND.r, 40), mat("#3f6f78", { roughness: .38, metalness: .2 }), POND.x, .02, POND.z); water.rotation.x = -Math.PI / 2; water.castShadow = false; solid(POND.x, POND.z, POND.r - .1);
{ const t = mesh(new THREE.CylinderGeometry(.2, .36, 3.4, 9), M.wood, 11.9, 1.7, -4.6); t.rotation.z = .08; solid(11.9, -4.6, .6); for (let i = 0; i < 16; i++) { const s = rnd(.9, 1.6); leaves.push({ x: 11.7 + rnd(-1.5, 1.5), y: 3.9 + rnd(-.7, 1.1), z: -4.7 + rnd(-1, 1), ry: rnd(0, 3), sx: s, sy: s * .8, sz: s, c: pick(LEAF) }); } }

/* ---- an old van, now a library ---- */
const van = new THREE.Group(); van.position.set(8.2, 0, -6.1); van.rotation.y = -.12; scene.add(van); const teal = mat("#4f8580", { roughness: .6 }), cream = mat("#d9cdb0"), glass = new THREE.MeshBasicMaterial({ color: "#ffcf86" });
mesh(rbox(3.9, 1.1, 1.7, .2), teal, 0, .85, 0, van); mesh(rbox(3.5, .95, 1.6, .25), cream, .1, 1.75, 0, van); for (const x of [-1.2, -.1, 1]) mesh(rbox(.85, .5, .05, .02), glass, x + .1, 1.78, .8, van).castShadow = false; for (const x of [-1.25, 1.25]) mesh(new THREE.CylinderGeometry(.38, .38, .24, 20), M.dark, x, .36, .8, van).rotation.x = Math.PI / 2;
solid(7.2, -6, 1.3); solid(9.3, -6.2, 1.3); leaves.push(...[-1.5, -.6, .9].map(x => ({ x: 8.2 + x, y: 2.3, z: -6.2, sx: .7, sy: .35, sz: .7, c: pick(LEAF) })));
const BOOK = ["#a8433a", "#3f6f9a", "#d2a23f", "#4d7a50", "#7d5a96", "#d8cfb8"], books = []; for (const [x, z, n] of [[5.3, -3.9, 9], [5.75, -4.6, 5], [8.6, -3.7, 12], [8.9, -4.4, 6]]) { for (let i = 0; i < n; i++) books.push({ x: x + rnd(-.05, .05), y: .05 + i * .1, z: z + rnd(-.05, .05), ry: rnd(-.4, .4), c: pick(BOOK) }); solid(x, z, .3); } scatter(rbox(.52, .09, .38, .02), mat("#ffffff"), books);
scatter(rbox(1, 1, 1, .07), mat("#ffffff", { roughness: .65, metalness: .2 }), blocks); scatter(new THREE.TorusGeometry(.38, .15, 8, 18), mat("#ffffff"), tyres); scatter(new THREE.IcosahedronGeometry(.62, 1), mat("#ffffff", { roughness: 1, flatShading: true }), leaves);

/* ---- the museum's back door ---- */
const house = new THREE.Group(); scene.add(house); mesh(box(6.4, 5, 4), M.wall, -11.2, 2.5, -6.1, house); mesh(box(6.7, .3, 4.3), M.low, -11.2, 5.05, -6.1, house); mesh(box(6.5, .8, 4.1), M.low, -11.2, .4, -6.1, house);
const door = new THREE.Group(); scene.add(door); mesh(box(1.9, 2.9, .16), M.wood, -10.4, 1.45, -4.02, door); for (const k of [-.43, .43]) mesh(box(.8, 2.6, .16), M.low, -10.4 + k, 1.35, -3.98, door); for (const k of [-.1, .1]) mesh(new THREE.SphereGeometry(.06, 10, 8), M.brass, -10.4 + k, 1.3, -3.86, door); sign("Night museum", 2.5, door, -10.4, 3.4, -3.95);

/* ---- light: a low sun, then bulbs and fireflies ---- */
const hemi = new THREE.HemisphereLight("#ffe6d2", "#7d8560", 2); scene.add(hemi); const sun = new THREE.DirectionalLight("#ffca96", 2.6); sun.position.set(-12, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
const posts = [[-7.8, 4.2, -3.9], [-2.2, 4.1, -6.4], [4.6, 4.1, -6.6], [11.6, 3.9, -6]], bulbs = [], bulbMat = new THREE.MeshBasicMaterial({ color: "#ffffff" }); for (const [x, h, z] of posts.slice(1)) mesh(new THREE.CylinderGeometry(.05, .07, h, 8), M.wood, x, h / 2, z);
for (let i = 0; i < 3; i++) { const a = posts[i], b = posts[i + 1], pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, p = new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * .7, lerp(a[2], b[2], t)); pts.push(p); if (k % 2) bulbs.push({ x: p.x, y: p.y - .1, z: p.z, c: "#ffffff" }); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .012, 4), M.dark, 0, 0, 0).castShadow = false; }
scatter(new THREE.SphereGeometry(.08, 10, 8), bulbMat, bulbs).castShadow = false; const lamps = [[-5, 3.2, -4.4], [1.2, 3.4, -5], [8, 3, -4]].map(p => { const l = new THREE.PointLight("#ffc070", 0, 11, 1.5); l.position.set(...p); scene.add(l); return l; });
const N = 70, flies = Array.from({ length: N }, () => [rnd(-13, 13), rnd(.4, 2.2), rnd(-6, 7), rnd(0, 6.28)]), fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const fm = new THREE.PointsMaterial({ color: "#eaff8a", size: .22, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }) }), swarm = new THREE.Points(fg, fm); swarm.frustumCulled = false; scene.add(swarm);

/* ---- residents. r is how much room they take, the rest is what they do all day ---- */
const LIFE = {
  "iron-giant": { at: [1.4, -4.5], r: 1.8 }, "johnny-5": { at: [7, -3.5], r: .9 },
  "wall-e": { at: [-6.4, 1], r: .75, speed: 1.1, job: "stack" }, tachikoma: { at: [-2, .4], r: 1.15, speed: 2, job: "roam", range: 3.6 },
  "r2-d2": { at: [2.6, 2.4], r: .65, speed: 1.3, job: "roam", range: 2.6 }, roz: { at: [POND.x, POND.z + 2.9], r: .75, speed: .8, job: "lead" },
};
const exhibits = cast.map((m, i) => { const L = LIFE[m.id] || { at: [-9 + i * 3 % 18, 4.6], r: .9, speed: .9, job: "roam", range: 2 }, root = new THREE.Group(); root.position.set(L.at[0], 0, L.at[1]); scene.add(root); const b = makeBody(m, root); return { m, root, ...b, halo: pool(root, 0, 0, L.r * 1.9, TINT[groups.of[m.id]], 0), x: L.at[0], z: L.at[1], r: L.r, reach: L.r + 1.65, turn: 0, life: L, heading: null, stride: 0, pace: 0, wait: i * .7 }; });
const find = id => exhibits.find(e => e.m.id === id), walle = find("wall-e"), roz = find("roz");

const cubeGeo = rbox(.5, .5, .5, .05), cubeMats = RUST.slice(0, 6).map(c => mat(c, { metalness: .25, roughness: .6 })), SLOTS = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) SLOTS.push([TOWER[0] + (x - 1) * .56, .26 + y * .51, TOWER[1]]);
const cubes = SLOTS.map((s, i) => { const c = mesh(cubeGeo, cubeMats[i % 6], ...s); c.rotation.y = rnd(-.08, .08); c.visible = i < 4; return c; }), carried = walle && mesh(cubeGeo, cubeMats[2], 0, .78, .68, walle.body); let stacked = 4, taking = false; if (carried) carried.visible = false; for (const k of [-.55, .55]) solid(TOWER[0] + k, TOWER[1], .5);
const down = mat("#e6c34c"), beak = mat("#d9792b"), goslings = Array.from({ length: 5 }, () => { const g = new THREE.Group(); scene.add(g); const b = mesh(new THREE.SphereGeometry(.13, 12, 9), down, 0, .17, 0, g); b.scale.z = 1.25; mesh(new THREE.SphereGeometry(.085, 12, 9), down, 0, .36, .1, g); const k = mesh(new THREE.ConeGeometry(.03, .08, 6), beak, 0, .35, .2, g); k.rotation.x = Math.PI / 2; return g; }), trail = []; if (roz) for (let i = 0; i < 90; i++) trail.push([roz.x + i * .04 + .2, roz.z - i * i * .0004]); else goslings.forEach(g => { g.visible = false; });

const open = (x, z, pad = .3) => Math.abs(x) < hw - .5 && z > -6 && z < 6.6 && !(x < -7.6 && z < -3.6) && !solids.some(s => Math.hypot(s.x - x, s.z - z) < s.r + pad);
const clear = (e, x, z) => open(x, z, e.r * .6) && !exhibits.some(o => o !== e && Math.hypot(o.x - x, o.z - z) < o.r + e.r);
function arrive(e, w) { // what to do on reaching a goal
  if (e.life.job !== "stack") { e.wait = 1 + Math.random() * 3; return; }
  const atTower = e.leg === "tower"; e.wait = .8;
  if (atTower) { if (taking) { cubes[--stacked].visible = false; } else cubes[stacked++].visible = true; } carried.visible = atTower === taking; // he picks up at one end and puts down at the other
  if (atTower && (stacked === cubes.length || stacked === 0)) { taking = stacked > 0; carried.visible = false; } // full: carry it all back. Empty: start again
  if (Math.hypot(e.x - w.you.x, e.z - w.you.z) < 9) w.sound.clank(w.side(e.x)); e.leg = atTower ? "source" : "tower";
}
function plan(e) {
  const L = e.life;
  if (L.job === "stack") { e.leg ||= "source"; return e.leg === "tower" ? [TOWER[0] - .2, TOWER[1] + 1.25] : [SOURCE[0] + 1.1, SOURCE[1] - 1.3]; }
  if (L.job === "lead") { const a = Math.atan2(e.z - POND.z, e.x - POND.x) + .5; return [POND.x + Math.cos(a) * 2.9, POND.z + Math.sin(a) * 2.9]; }
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, d = Math.random() * L.range, p = [L.at[0] + Math.cos(a) * d, L.at[1] + Math.sin(a) * d]; if (clear(e, ...p)) return p; } return null;
}
function live(e, dt, w) {
  const L = e.life; if (!L.job) return; const away = Math.hypot(e.x - w.you.x, e.z - w.you.z), stop = w.still || w.talking === e || w.then === e || away < e.r + 1.5; let going = false;
  if (!stop && (e.wait -= dt) < 0) {
    e.goal ||= plan(e);
    if (e.goal) { const dx = e.goal[0] - e.x, dz = e.goal[1] - e.z, l = Math.hypot(dx, dz), s = Math.min(l, L.speed * dt);
      if (l < .08) { e.goal = null; if (L.job !== "lead") arrive(e, w); going = L.job === "lead"; }
      else { const a = Math.atan2(dx, dz); for (const off of [0, .6, -.6, 1.2, -1.2]) { const x = e.x + Math.sin(a + off) * s, z = e.z + Math.cos(a + off) * s; if (clear(e, x, z)) { e.x = x; e.z = z; e.heading = a + off; going = true; break; } }
        if (!going) { e.jam = (e.jam || 0) + dt; if (e.jam > 1.5) { e.jam = 0; e.goal = null; e.wait = 1; } } else e.jam = 0; } }
  }
  if (!going && (stop || e.wait > .5)) e.heading = null; e.pace = lerp(e.pace, going ? 1 : 0, 1 - Math.exp(-dt * 8)); e.stride += dt * L.speed * 6 * e.pace; e.root.position.set(e.x, Math.abs(Math.sin(e.stride)) * .035 * e.pace, e.z);
}
const warm = new THREE.Color("#ffca96"), moonlit = new THREE.Color("#8fabff"), skyDay = new THREE.Color("#ffe6d2"), skyNight = new THREE.Color("#5f7cc0");
return {
  exhibits, hw, solids, torch: .35, start: [-2.6, 4.4], tune: "yard", camZ: [-3.2, 3.2], asleep: 1, pitch: .4, far: 2.5,
  doors: [{ to: "museum", label: "Go in to the night museum", x: -10.4, z: -3, root: door, top: 3 }],
  done: "You have met everyone out here. The fireflies came out to see who was talking.",
  free: (x, z) => open(x, z),
  nearest(x, z) { x = clamp(x, -hw + .6, hw - .6); z = clamp(z, -5.9, 6.5); if (x < -7.5 && z < -3.5) z = -3.5; for (const s of solids) { const d = Math.hypot(x - s.x, z - s.z) || .01, n = s.r + .35; if (d < n) { x = s.x + (x - s.x) / d * n; z = s.z + (z - s.z) / d * n; } } return [x, z]; },
  update(dt, w) {
    const n = w.morning; scene.background.copy(dusk).lerp(dark, n); scene.fog.color.copy(scene.background); hemi.color.copy(skyDay).lerp(skyNight, n); hemi.intensity = lerp(2, .95, n); sun.color.copy(warm).lerp(moonlit, n); sun.intensity = lerp(2.6, .8, n); bulbMat.color.setRGB(1, .78, .45).multiplyScalar(lerp(.9, 2.6, n)); lamps.forEach(l => { l.intensity = lerp(3, 24, n); });
    exhibits.forEach(e => { live(e, dt, w); e.halo.material.opacity = n * .28; });
    if (roz) { const h = trail[0]; if (Math.hypot(roz.x - h[0], roz.z - h[1]) > .04) { trail.unshift([roz.x, roz.z]); trail.length = 90; } goslings.forEach((g, i) => { const a = trail[20 + i * 11], b = trail[17 + i * 11], k = 1 - Math.exp(-dt * 7); g.position.x = lerp(g.position.x || a[0], a[0], k); g.position.z = lerp(g.position.z || a[1], a[1], k); g.position.y = w.still ? 0 : Math.abs(Math.sin(w.time * 9 + i)) * .05 * roz.pace; if (roz.pace > .2) g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); }); }
    fm.opacity = clamp(n * 1.4 - .3, 0, 1); swarm.visible = n > .2; if (swarm.visible) { const p = fg.attributes.position; flies.forEach(([x, y, z, o], i) => { const t = w.still ? 0 : w.time * .5; p.setXYZ(i, x + Math.sin(t + o) * .8, y + Math.sin(t * 1.7 + o * 2) * .35, z + Math.cos(t * .8 + o) * .8); }); p.needsUpdate = true; }
  },
};
}
