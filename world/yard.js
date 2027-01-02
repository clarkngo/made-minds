// The scrapyard: an overgrown habitat for machines with heart. Dusk first, then fireflies.
// Residents potter about on their own and stop when you come close.
import * as THREE from "three";
import { makeLife } from "./life.js";
import { M, TINT, box, makeBody, mat, mesh as put, paint, pool, post, rbox, scatter as spread, sign } from "./kit.js";

export function yard(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), groups = window.CLUSTERS, hw = 13, { lerp, clamp } = THREE.MathUtils;
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const scatter = (...a) => spread(scene, ...a);
const solids = [], solid = (x, z, r) => solids.push({ x, z, r }); // round things nobody can walk through
const dusk = new THREE.Color("#d9a98a"), dark = new THREE.Color("#121b30"); scene.background = dusk.clone(); scene.fog = new THREE.Fog(dusk.clone(), 20, 44);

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

/* ---- the cosy house from outside, and the way to the street ---- */
const home = new THREE.Group(), plank = mat("#e3cfa6"), roof = mat("#9a4a35"), sill = mat("#6f4a30"); scene.add(home); mesh(box(6.4, 4.2, 4), plank, -11.2, 2.1, -6.1, home); mesh(box(6.5, .6, 4.1), mat("#8d7a68"), -11.2, .3, -6.1, home); { const t = mesh(box(7.2, .3, 3.1), roof, -11.2, 5, -5.05, home); t.rotation.x = .62; const u = mesh(box(7.2, .3, 3.1), roof, -11.2, 5, -7.3, home); u.rotation.x = -.62; } mesh(box(.7, 1.6, .7), mat("#8a5a48"), -9.3, 5.9, -6.6, home);
mesh(box(1.5, 1.3, .1), sill, -12.6, 2.1, -4.07, home); const pane = mesh(box(1.3, 1.1, .12), new THREE.MeshBasicMaterial({ color: "#ffd48a" }), -12.6, 2.1, -4.05, home); pane.castShadow = false; mesh(box(.06, 1.1, .14), sill, -12.6, 2.1, -4.03, home);
const door = new THREE.Group(); scene.add(door); mesh(box(1.7, 2.8, .16), sill, -10.4, 1.4, -4.02, door); mesh(box(1.4, 2.6, .2), mat("#3f7f78"), -10.4, 1.3, -4, door); mesh(new THREE.SphereGeometry(.07, 10, 8), M.brass, -9.9, 1.25, -3.86, door); sign("Cosy house", 2.1, door, -10.4, 3.25, -3.95);
const way = post(scene, 12.1, 5.2, "island", "overgrown island", "Ferry", "#3fa08f");

/* ---- light: a low sun, then bulbs and fireflies ---- */
const hemi = new THREE.HemisphereLight("#ffe6d2", "#7d8560", 2); scene.add(hemi); const sun = new THREE.DirectionalLight("#ffca96", 2.6); sun.position.set(-12, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
const posts = [[-7.8, 4.2, -3.9], [-2.2, 4.1, -6.4], [4.6, 4.1, -6.6], [11.6, 3.9, -6]], bulbs = [], bulbMat = new THREE.MeshBasicMaterial({ color: "#ffffff" }); for (const [x, h, z] of posts.slice(1)) mesh(new THREE.CylinderGeometry(.05, .07, h, 8), M.wood, x, h / 2, z);
for (let i = 0; i < 3; i++) { const a = posts[i], b = posts[i + 1], pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, p = new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * .7, lerp(a[2], b[2], t)); pts.push(p); if (k % 2) bulbs.push({ x: p.x, y: p.y - .1, z: p.z, c: "#ffffff" }); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .012, 4), M.dark, 0, 0, 0).castShadow = false; }
scatter(new THREE.SphereGeometry(.08, 10, 8), bulbMat, bulbs).castShadow = false; const lamps = [[-5, 3.2, -4.4], [1.2, 3.4, -5], [8, 3, -4]].map(p => { const l = new THREE.PointLight("#ffc070", 0, 11, 1.5); l.position.set(...p); scene.add(l); return l; });
const N = 70, flies = Array.from({ length: N }, () => [rnd(-13, 13), rnd(.4, 2.2), rnd(-6, 7), rnd(0, 6.28)]), fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const fm = new THREE.PointsMaterial({ color: "#eaff8a", size: .22, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }) }), swarm = new THREE.Points(fg, fm); swarm.frustumCulled = false; scene.add(swarm);

/* ---- residents. r is how much room they take, the rest is what they do all day ---- */
const LIFE = {
  "optimus-prime": { at: [-11.1, .8], r: 1.35 }, megatron: { at: [11.3, -1.8], r: 1.25 },
  "bee-blader": { at: [4.6, -1.5], r: 1.1 }, "rt-55j": { at: [-2.3, -4.7], r: 1.2 },
  "iron-giant": { at: [1.4, -4.5], r: 1.8 }, "johnny-5": { at: [7, -3.5], r: .9 },
  "wall-e": { at: [-6.4, 1], r: .75, speed: 1.1, job: "stack" }, tachikoma: { at: [-2, .4], r: 1.15, speed: 2, job: "roam", range: 3.6 },
  "r2-d2": { at: [2.6, 2.4], r: .65, speed: 1.3, job: "roam", range: 2.6 }, roz: { at: [POND.x, POND.z + 2.9], r: .75, speed: .8, job: "lead" },
};
const exhibits = cast.map((m, i) => { const L = LIFE[m.id] || { at: [-9 + i * 3 % 18, 4.6], r: .9, speed: .9, job: "roam", range: 2 }, root = new THREE.Group(); root.position.set(L.at[0], 0, L.at[1]); scene.add(root); const b = makeBody(m, root); return { m, root, ...b, halo: pool(root, 0, 0, L.r * 1.9, TINT[groups.of[m.id]], 0), x: L.at[0], z: L.at[1], r: L.r, reach: L.r + 1.65, turn: 0, life: L, heading: null, stride: 0, pace: 0, wait: i * .7 }; });
const find = id => exhibits.find(e => e.m.id === id), walle = find("wall-e"), roz = find("roz");
/* ---- two old enemies, parked as far apart as the yard allows ---- */
const navy = mat("#2b50a8", { roughness: .45 }), chrome = mat("#cdd5da", { metalness: .6, roughness: .3 }), gun = mat("#67717a", { metalness: .4, roughness: .45 }), coal = mat("#1d2023"), cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 20), bright = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }), prime = find("optimus-prime"), mega = find("megatron");
if (prime) { const { body, head, arms, legs } = prime; // most of a red truck
  mesh(rbox(1.3, .36, .6, .1), navy, 0, .34, -.03, head); mesh(rbox(1.3, .8, .24, .1), navy, 0, .03, -.2, head); mesh(rbox(.2, .42, .2, .05), navy, 0, .46, .24, head); mesh(rbox(.78, .32, .14, .06), chrome, 0, -.3, .28, head); for (const s of [-1, 1]) { mesh(cyl(.16, .16, .14), navy, s * .66, 0, 0, head).rotation.z = Math.PI / 2; mesh(box(.09, .5, .12), navy, s * .68, .36, 0, head); }
  for (const s of [-1, 1]) { const w = mesh(rbox(.42, .32, .06, .04), bright("#9fdcf0", .75), s * .25, 1.2, .32, body); w.castShadow = false; mesh(cyl(.055, .055, 1), chrome, s * .6, 1.72, -.22, body); } mesh(rbox(.6, .3, .08, .03), chrome, 0, .84, .3, body); for (const y of [.76, .84, .92]) mesh(box(.54, .025, .02), coal, 0, y, .35, body); mesh(rbox(1, .16, .6, .05), chrome, 0, .64, 0, body);
  legs.forEach((l, i) => { mesh(rbox(.33, .4, .42, .07), navy, 0, -.36, .04, l); for (const z of [-.12, .16]) mesh(cyl(.13, .13, .1), coal, (i ? 1 : -1) * .2, -.4, z, l).rotation.z = Math.PI / 2; }); arms.forEach(a => mesh(rbox(.27, .24, .27, .08), navy, 0, -.77, .05, a)); }
if (mega) { const { body, head, arms, legs } = mega; // and a tyrant with a very large cannon
  mesh(rbox(1.34, .3, .66, .12), gun, 0, .36, -.02, head); mesh(rbox(1.34, .84, .26, .1), gun, 0, .02, -.2, head); for (const s of [-1, 1]) mesh(rbox(.14, .6, .56, .05), gun, s * .63, .02, .01, head); mesh(rbox(.34, .12, .1, .03), chrome, 0, .34, .3, head);
  mesh(rbox(.8, .3, .1, .04), gun, 0, .78, .3, body); const core = mesh(new THREE.OctahedronGeometry(.13), bright("#b06aff", 1.3), 0, 1.14, .36, body); core.castShadow = false; legs.forEach(l => mesh(rbox(.34, .26, .46, .06), gun, 0, -.46, .05, l));
  const c = new THREE.Group(); c.position.set(-.2, -.52, .12); arms[0].add(c); for (const [r, h, z, m] of [[.17, 1.15, .2, coal], [.21, .28, -.24, gun], [.2, .14, .72, gun]]) mesh(cyl(r, r, h), m, 0, 0, z, c).rotation.x = Math.PI / 2; const glow = mesh(cyl(.11, .11, .02), bright("#ff6ad0", 1.4), 0, 0, .8, c); glow.rotation.x = Math.PI / 2; glow.castShadow = false; }
/* ---- a retired wrestler, and a helicopter that carries flowers now ---- */
const bee = find("bee-blader"), champ = find("rt-55j");
if (champ) { const { body, head, arms, legs } = champ, moss = mat("#3f7a46", { roughness: .5 }), lime = mat("#8fb84a", { roughness: .5 }), rope = mat("#efe6d2", { roughness: .9 }); mesh(new THREE.SphereGeometry(.68, 24, 16), moss, 0, .98, .06, body).scale.set(1.08, .86, .9); mesh(cyl(.3, .3, .06), lime, 0, 1.06, .64, body).rotation.x = Math.PI / 2; mesh(cyl(.62, .6, .22), rope, 0, .6, .02, body); mesh(rbox(.34, .42, .08, .03), rope, 0, .44, .56, body); for (let i = 0; i < 5; i++) mesh(box(.03, .3, .03), rope, (i - 2) * .14, .36, .62, body);
  mesh(rbox(1.22, .12, .5, .05), coal, 0, .4, -.03, head); mesh(rbox(.22, .24, .34, .09), coal, 0, .54, -.1, head); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.3, 16, 12), lime, s * .66, 1.34, 0, body); legs.forEach(l => mesh(cyl(.2, .24, .42), lime, 0, -.3, .02, l));
  arms.forEach((a, i) => { mesh(cyl(.19, .22, .4), moss, 0, -.56, .03, a); for (let k = 0; k < 2; k++) { const r = mesh(new THREE.TorusGeometry(.06, .022, 6, 12), chrome, 0, -.8 - k * .08, .05, a); r.rotation.y = k * 1.57; } for (const q of [-1, 0, 1]) { const c = mesh(new THREE.ConeGeometry(.075, .36, 8), chrome, q * .12, -1.02, .05 + (q ? 0 : .12), a); c.rotation.set(Math.PI, 0, -q * .25); } a.rotation.z = (i ? 1 : -1) * .22; }); }
if (bee) { bee.top += .9; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .08 + i * .022; mesh(cyl(.012, .012, .3), mat("#5c7a35"), Math.cos(a) * r, .5, -.7 + Math.sin(a) * r, bee.body); mesh(new THREE.SphereGeometry(.07, 8, 6), mat(pick(["#f2d45c", "#f4f0e2", "#e88a7a", "#b7a1e8"])), Math.cos(a) * r * 1.4, .32, -.7 + Math.sin(a) * r * 1.4, bee.body); } } // hanging out of the cargo bay

const cubeGeo = rbox(.5, .5, .5, .05), cubeMats = RUST.slice(0, 6).map(c => mat(c, { metalness: .25, roughness: .6 })), SLOTS = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) SLOTS.push([TOWER[0] + (x - 1) * .56, .26 + y * .51, TOWER[1]]);
const cubes = SLOTS.map((s, i) => { const c = mesh(cubeGeo, cubeMats[i % 6], ...s); c.rotation.y = rnd(-.08, .08); c.visible = i < 4; return c; }), carried = walle && mesh(cubeGeo, cubeMats[2], 0, .78, .68, walle.body); let stacked = 4, taking = false; if (carried) carried.visible = false; for (const k of [-.55, .55]) solid(TOWER[0] + k, TOWER[1], .5);
const down = mat("#e6c34c"), beak = mat("#d9792b"), goslings = Array.from({ length: 5 }, () => { const g = new THREE.Group(); scene.add(g); const b = mesh(new THREE.SphereGeometry(.13, 12, 9), down, 0, .17, 0, g); b.scale.z = 1.25; mesh(new THREE.SphereGeometry(.085, 12, 9), down, 0, .36, .1, g); const k = mesh(new THREE.ConeGeometry(.03, .08, 6), beak, 0, .35, .2, g); k.rotation.x = Math.PI / 2; return g; }), trail = []; if (roz) for (let i = 0; i < 90; i++) trail.push([roz.x + i * .04 + .2, roz.z - i * i * .0004]); else goslings.forEach(g => { g.visible = false; });

const open = (x, z, pad = .3) => Math.abs(x) < hw - .5 && z > -6 && z < 6.6 && !(x < -7.6 && z < -3.6) && !solids.some(s => Math.hypot(s.x - x, s.z - z) < s.r + pad);
const live = makeLife(exhibits, open, { plan: {
  stack(e) { e.leg ||= "source"; return e.leg === "tower" ? [TOWER[0] - .2, TOWER[1] + 1.25] : [SOURCE[0] + 1.1, SOURCE[1] - 1.3]; },
  lead(e) { const a = Math.atan2(e.z - POND.z, e.x - POND.x) + .5; return [POND.x + Math.cos(a) * 2.9, POND.z + Math.sin(a) * 2.9]; },
}, arrive: { lead: () => true, stack(e, w) {
  const atTower = e.leg === "tower"; e.wait = .8;
  if (atTower) { if (taking) { cubes[--stacked].visible = false; } else cubes[stacked++].visible = true; } carried.visible = atTower === taking; // he picks up at one end and puts down at the other
  if (atTower && (stacked === cubes.length || stacked === 0)) { taking = stacked > 0; carried.visible = false; } // full: carry it all back. Empty: start again
  if (Math.hypot(e.x - w.you.x, e.z - w.you.z) < 9) w.sound.clank(w.side(e.x)); e.leg = atTower ? "source" : "tower";
} } });
const warm = new THREE.Color("#ffca96"), moonlit = new THREE.Color("#8fabff"), skyDay = new THREE.Color("#ffe6d2"), skyNight = new THREE.Color("#5f7cc0");
return {
  exhibits, hw, solids, torch: .35, start: [-2.6, 4.4], tune: "yard", camZ: [-3.2, 3.2], asleep: 1, pitch: .4, far: 2.5,
  doors: [{ to: "house", label: "Go in to the cosy house", x: -10.4, z: -3, root: door, top: 3 }, way],
  done: "You have met everyone out here. The fireflies came out to see who was talking.",
  free: (x, z) => open(x, z),
  nearest(x, z) { x = clamp(x, -hw + .6, hw - .6); z = clamp(z, -5.9, 6.5); if (x < -7.5 && z < -3.5) z = -3.5; for (const s of solids) { const d = Math.hypot(x - s.x, z - s.z) || .01, n = s.r + .35; if (d < n) { x = s.x + (x - s.x) / d * n; z = s.z + (z - s.z) / d * n; } } return [x, z]; },
  update(dt, w) {
    const n = w.morning; scene.background.copy(dusk).lerp(dark, n); scene.fog.color.copy(scene.background); hemi.color.copy(skyDay).lerp(skyNight, n); hemi.intensity = lerp(2, .95, n); sun.color.copy(warm).lerp(moonlit, n); sun.intensity = lerp(2.6, .8, n); bulbMat.color.setRGB(1, .78, .45).multiplyScalar(lerp(.9, 2.6, n)); lamps.forEach(l => { l.intensity = lerp(3, 24, n); });
    exhibits.forEach(e => { live(e, dt, w); e.halo.material.opacity = n * .28; });
    if (bee) { bee.heading = w.talking === bee || w.then === bee || Math.hypot(w.you.x - bee.x, w.you.z - bee.z) < 3.4 ? null : .75; const t = w.still ? 1 : w.time; bee.body.position.y = .75 + Math.sin(t * 1.5) * .12; bee.body.rotation.z = Math.sin(t * 1.1) * .05; bee.spin.rotation.y = t * 16; } if (champ && !w.still) { const k = Math.max(0, Math.sin(w.time * .7) - .8) * 5; champ.body.rotation.z = k * .13; champ.legs[1].rotation.z = k * .5; } // squat, stamp
    if (roz) { const h = trail[0]; if (Math.hypot(roz.x - h[0], roz.z - h[1]) > .04) { trail.unshift([roz.x, roz.z]); trail.length = 90; } goslings.forEach((g, i) => { const a = trail[20 + i * 11], b = trail[17 + i * 11], k = 1 - Math.exp(-dt * 7); g.position.x = lerp(g.position.x || a[0], a[0], k); g.position.z = lerp(g.position.z || a[1], a[1], k); g.position.y = w.still ? 0 : Math.abs(Math.sin(w.time * 9 + i)) * .05 * roz.pace; if (roz.pace > .2) g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); }); }
    fm.opacity = clamp(n * 1.4 - .3, 0, 1); swarm.visible = n > .2; if (swarm.visible) { const p = fg.attributes.position; flies.forEach(([x, y, z, o], i) => { const t = w.still ? 0 : w.time * .5; p.setXYZ(i, x + Math.sin(t + o) * .8, y + Math.sin(t * 1.7 + o * 2) * .35, z + Math.cos(t * .8 + o) * .8); }); p.needsUpdate = true; }
  },
};
}
