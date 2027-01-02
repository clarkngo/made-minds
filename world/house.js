// The cosy house: a warm evening indoors for loyal help. It ends with the lamps going down.
import * as THREE from "three";
import { makeGround, makeLife, moveIn } from "./life.js";
import { M, box, makeBody, mat, mesh as put, paint, pool, rbox, room, scatter, screen, sideDoor } from "./kit.js";

export function house(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), hw = 12, BACK = -6.5, { lerp } = THREE.MathUtils, glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
let seed = 5; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const { solids, solid, open, nearest } = makeGround(hw, 6.6, BACK + 1); scene.background = new THREE.Color("#1d2440"); scene.fog = new THREE.Fog("#1d2440", 24, 50);

/* ---- shell: floorboards, walls, and a garage at one end ---- */
room(scene, { hw, wall: "#d9b98c", low: "#8fa08a", trim: "#f0e2c4" });
const boards = paint(512, 512, (c, w) => { for (let y = 0; y < 8; y++) { const off = (y % 2) * 170 + 40; for (let x = -1; x < 3; x++) { c.fillStyle = pick(["#a8713f", "#b57c47", "#9c6738", "#ae7643"]); c.fillRect(off + x * 256, y * 64, 254, 62); } c.globalAlpha = .12; c.fillStyle = "#4a2a12"; for (let i = 0; i < 9; i++) c.fillRect(0, y * 64 + rnd(4, 58), w, 1.5); c.globalAlpha = 1; } }); boards.wrapS = boards.wrapT = THREE.RepeatWrapping; boards.repeat.set(6, 4);
const floor = mesh(new THREE.PlaneGeometry(hw * 2, 17), mat("#ffffff", { map: boards, roughness: .55 }), 0, 0, 2); floor.rotation.x = -Math.PI / 2; const slab = mesh(box(6.4, .03, 6.4), mat("#8d9297", { roughness: .7 }), 8.8, .012, -3.3); slab.castShadow = false; mesh(box(.3, 5.4, 2.4), mat("#d9b98c"), 5.5, 2.7, BACK + 1); solid(5.5, BACK + 1.3, .6);
mesh(box(5, 3.5, .12), mat("#c9ccc6"), 8.8, 1.75, BACK + .1); for (let i = 1; i < 6; i++) mesh(box(5, .05, .16), mat("#9ea39d"), 8.8, i * .58, BACK + .12);
const rug = mesh(new THREE.CylinderGeometry(2.9, 2.9, .03, 48), mat("#a8473d", { roughness: 1 }), 0, .016, -1.6); rug.castShadow = false; for (const [r, c] of [[2.5, "#e2c48c"], [1.5, "#3f6f72"]]) { const o = mesh(new THREE.TorusGeometry(r, .07, 4, 56), mat(c, { roughness: 1 }), 0, .02, -1.6); o.rotation.x = Math.PI / 2; o.scale.z = .2; o.castShadow = false; }

/* ---- the fire, with a screen above it ---- */
const brick = mat("#9c5a45"); for (const s of [-1, 1]) mesh(box(.7, 2, .9), brick, s * 1.35, 1, BACK + .45); mesh(box(3.4, .5, .9), brick, 0, 1.95, BACK + .45); mesh(box(3.8, .16, 1.15), M.wood, 0, 2.26, BACK + .5); mesh(box(2, 1.7, .1), mat("#1f1512"), 0, .85, BACK + .1); mesh(box(3.2, .1, 1.5), mat("#6b5a52"), 0, .05, BACK + .8);
for (const [x, r] of [[-.3, .3], [.3, -.3], [0, 1.5]]) { const l = mesh(new THREE.CylinderGeometry(.1, .1, 1, 10), M.wood, x, .2, BACK + .5); l.rotation.z = Math.PI / 2; l.rotation.y = r; } const flames = Array.from({ length: 7 }, (_, i) => { const f = mesh(new THREE.ConeGeometry(.16, .7, 7), glow(pick(["#ff8a2a", "#ffb03a", "#ff6a1f"]), 1.5), (i - 3) * .17, .5, BACK + .5 + (i % 2) * .12); f.castShadow = false; return f; });
const fire = new THREE.PointLight("#ff9a50", 20, 13, 1.5); fire.position.set(0, 1.1, BACK + 2); scene.add(fire); const warmth = pool(scene, 0, BACK + 2.4, 3.4, "#ff8a3c", .35); solid(-1, BACK + .7, .7); solid(1, BACK + .7, .7); solid(0, BACK + .6, .7);
mesh(rbox(1, .24, .2, .04), mat("#e9dfc6"), -1.35, 2.46, BACK + .5); for (const x of [1.2, 1.5]) mesh(new THREE.CylinderGeometry(.06, .08, .3, 10), M.brass, x, 2.48, BACK + .5);

/* ---- kitchen ---- */
const cup = mat("#5f8f86"), top = mat("#e9dcc3"); for (let i = 0; i < 5; i++) { const x = -10.9 + i * 1.25; mesh(rbox(1.2, 1.05, .9, .04), cup, x, .53, BACK + .55); mesh(box(.4, .05, .05), M.brass, x, .82, BACK + 1.02); mesh(rbox(1.2, 1, .5, .04), cup, x, 3.3, BACK + .3); solid(x, BACK + .6, .65); } mesh(box(6.4, .1, 1), top, -8.4, 1.1, BACK + .58); mesh(rbox(1.15, .5, .05, .03), glow("#ffb765", .9), -8.4, .5, BACK + 1.03).castShadow = false;
for (const [x, c] of [[-10.9, "#c9553f"], [-10.5, "#e0a93f"], [-10.15, "#4f7ea8"]]) mesh(new THREE.CylinderGeometry(.13, .13, .32, 14), mat(c), x, 1.31, BACK + .5); mesh(new THREE.SphereGeometry(.24, 18, 12), M.steel, -8.5, 1.34, BACK + .6); mesh(rbox(.7, .42, .4, .06), M.steel, -6.9, 1.36, BACK + .5);
mesh(rbox(1.25, 2.5, .95, .1), mat("#efe7d6"), -4.55, 1.25, BACK + .55); mesh(box(.05, .6, .06), M.steel, -4.1, 1.7, BACK + 1.06); solid(-4.55, BACK + .6, .8); for (let i = 0; i < 6; i++) mesh(box(.2, .16, .02), mat(pick(["#f2d45c", "#e88a7a", "#9fd0e8", "#ffffff"])), -4.9 + (i % 3) * .28, 1.5 + Math.floor(i / 3) * .36, BACK + 1.04);
mesh(new THREE.CylinderGeometry(1, 1, .09, 32), M.wood, -9.3, .86, .2); mesh(new THREE.CylinderGeometry(.09, .3, .84, 14), M.wood, -9.3, .42, .2); solid(-9.3, .2, 1); mesh(new THREE.CylinderGeometry(.12, .09, .24, 14), mat("#e8f0ee"), -9.3, 1.02, .2); for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(.07, 8, 6), mat(pick(["#f2d45c", "#e88a7a", "#f4f0e2"])), -9.3 + Math.cos(i * 1.3) * .12, 1.24 + (i % 2) * .08, .2 + Math.sin(i * 1.3) * .12);

/* ---- windows, books, sofa, lamps, plants ---- */
const sky = paint(128, 128, (c, w) => { const g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "#1b2a5a"); g.addColorStop(1, "#7a5a8a"); c.fillStyle = g; c.fillRect(0, 0, w, w); c.fillStyle = "#fff"; for (let i = 0; i < 22; i++) c.fillRect(rnd(0, w), rnd(0, 80), 1.6, 1.6); c.beginPath(); c.arc(92, 32, 10, 0, 7); c.fill(); }); for (const x of [-9.6, -7.2]) { mesh(box(1.9, 1.7, .1), M.wood, x, 2.1, BACK + .03); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ map: sky })); p.position.set(x, 2.1, BACK + .1); scene.add(p); mesh(box(.05, 1.4, .06), M.wood, x, 2.1, BACK + .12); }
const books = []; mesh(box(2, 3.4, .5), M.wood, 3.6, 1.7, BACK + .3); for (let y = 0; y < 4; y++) { let x = 2.75; while (x < 4.4) { const w = rnd(.08, .17), h = rnd(.4, .6); books.push({ x, y: .28 + y * .8 + h / 2, z: BACK + .5, sx: w, sy: h, sz: .32, c: pick(["#a8433a", "#3f6f9a", "#d2a23f", "#4d7a50", "#7d5a96", "#e0d6bf"]) }); x += w + .02; } } scatter(scene, box(1, 1, 1), mat("#ffffff"), books); for (const x of [3.1, 4.1]) solid(x, BACK + .5, .6);
const cloth = mat("#4a7a80", { roughness: 1 }); mesh(rbox(3.3, .5, 1.1, .16), cloth, 0, .36, 1.5); mesh(rbox(3.3, .75, .34, .14), cloth, 0, .72, 2); for (const s of [-1, 1]) { mesh(rbox(.34, .74, 1.2, .14), cloth, s * 1.6, .5, 1.55); mesh(rbox(.6, .5, .2, .09), mat(s < 0 ? "#e0a93f" : "#c9654f"), s * 1.05, .82, 1.6); } for (const x of [-1.2, 0, 1.2]) solid(x, 1.7, .8);
const shades = []; for (const [x, z] of [[-2.9, 1.5], [10.9, 5.6], [-11, 5.7]]) { mesh(new THREE.CylinderGeometry(.22, .26, .06, 18), M.brass, x, .03, z); mesh(new THREE.CylinderGeometry(.025, .025, 1.9, 8), M.brass, x, .95, z); const s = mesh(new THREE.CylinderGeometry(.22, .4, .46, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd79a", side: THREE.DoubleSide }), x, 2, z); s.castShadow = false; const l = new THREE.PointLight("#ffc27a", 14, 9, 1.6); l.position.set(x, 2, z + .2); scene.add(l); shades.push({ s, l }); solid(x, z, .25); }
const green = mat("#4f7f43", { roughness: 1, flatShading: true }); for (const [x, z, k] of [[5.5, -3.2, 1], [-3.3, BACK + .8, .7], [11.2, .4, .9]]) { mesh(new THREE.CylinderGeometry(.3 * k, .22 * k, .5 * k, 16), mat("#b8674a"), x, .25 * k, z); for (let i = 0; i < 6; i++) { const f = mesh(new THREE.SphereGeometry(.3 * k, 7, 5), green, x + Math.cos(i * 1.05) * .22 * k, (.8 + (i % 3) * .26) * k, z + Math.sin(i * 1.05) * .22 * k); f.scale.y = 1.3; } solid(x, z, .35); }
for (const [x, y, w, h, c] of [[-2.55, 3.1, .8, 1, "#6a8fb0"], [2.1, 3.6, .6, .7, "#c98a5a"], [-2.5, 4.3, .6, .5, "#7fa06a"]]) { mesh(box(w, h, .06), M.brass, x, y, BACK + .04); mesh(box(w - .14, h - .14, .07), mat(c), x, y, BACK + .05); }
// garage shelves and tools, and a red charging case
mesh(box(2.2, .08, .5), M.steel, 10.6, 4, BACK + .35); for (let i = 0; i < 4; i++) mesh(rbox(.36, .32, .34, .04), mat(pick(["#c9553f", "#4f7ea8", "#e0a93f"])), 9.8 + i * .5, 4.2, BACK + .35); const case_ = mesh(rbox(1.5, .24, 1.3, .1), mat("#c8322e"), 4.2, .12, -3.2); case_.receiveShadow = true;

/* ---- light ---- */
const hemi = new THREE.HemisphereLight("#ffe3bd", "#7a5638", 1.35); scene.add(hemi); const key = new THREE.DirectionalLight("#ffdcae", 1.5); key.position.set(-6, 13, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 13, bottom: -13, near: 1, far: 40 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key);

/* ---- who lives here ---- */
const LIFE = { baymax: { at: [4.2, -3.1], r: 1, y: .2 }, rosey: { at: [-6.6, -2.3], r: .85, speed: 1.3, job: "roam", range: 2.3 }, "c-3po": { at: [2.6, 4], r: .75, speed: 1.1, job: "pace" }, marvin: { at: [-5.2, 4.3], r: .7, away: true }, tars: { at: [-9.4, 3.4], r: .9 }, kitt: { at: [8.7, -2.6], r: 1.75, fixed: true }, servbots: { at: [2.5, -.3], r: .6, speed: 1.5, job: "roam", range: 1.6 } };
const exhibits = cast.map((m, i) => {
  if (m.kind !== "Bodiless system") return moveIn(scene, m, i, LIFE[m.id], .1);
  if (m.id === "friday") { const x = 6.6, z = .9, g = new THREE.Group(); g.position.set(x, 1.72, z); scene.add(g); mesh(rbox(1.5, .1, .7, .04), M.steel, 0, -.78, 0, g); for (const s of [-.6, .6]) mesh(box(.07, .9, .5), M.steel, s, -1.25, 0, g); mesh(rbox(1.56, 1.02, .06, .05), new THREE.MeshStandardMaterial({ color: "#9fdcff", transparent: true, opacity: .35, emissive: "#4fb0e8", emissiveIntensity: .7 }), 0, 0, -.03, g); const s = screen(m, 1.45, g, .02); mesh(rbox(.3, .12, .2, .04), mat("#c8322e"), .45, -.67, .15, g); solid(x, z, .75); return { m, root: g, s, x, z: z + .1, wall: true, r: .5, reach: 2.7, top: 1.5, look: 1.6, back: -1, spot: [x - .5, z + 1.9] }; } // a workbench with a screen made of light
  const root = new THREE.Group(); root.position.set(0, 3.55, BACK + .12); scene.add(root); mesh(rbox(3.3, 2.15, .18, .1), M.brass, 0, 0, 0, root); mesh(rbox(3.08, 1.95, .2, .08), M.dark, 0, 0, .02, root); return { m, root, s: screen(m, 2.86, root, .13), x: 0, z: BACK + .9, wall: true, r: .5, reach: 3.3, top: 1.5, look: 2.1, back: 1.6, spot: [.9, BACK + 3.2] };
});
const find = id => exhibits.find(e => e.m.id === id), marvin = find("marvin"), rosey = find("rosey"); solid(8.7, -4.3, 1.2);
if (rosey) { mesh(rbox(.74, .5, .06, .04), mat("#f6f2e8"), 0, .68, .4, rosey.body); mesh(rbox(.7, .16, .4, .07), mat("#f6f2e8"), 0, .46, 0, rosey.head); const d = new THREE.Group(); d.position.set(.72, .62, .4); rosey.body.add(d); mesh(new THREE.CylinderGeometry(.02, .02, .7, 6), M.wood, 0, .2, 0, d); mesh(new THREE.SphereGeometry(.16, 10, 8), mat("#f2c6d2", { roughness: 1 }), 0, .6, 0, d); rosey.duster = d; }
const boss = find("servbots"), crew = []; if (boss) { const gold = mat("#f2c62e", { roughness: .5 }), shape = b => { mesh(new THREE.CylinderGeometry(.68, .68, .98, 30), gold, 0, 0, -.44, b.head); mesh(new THREE.CylinderGeometry(.3, .3, .16, 22), gold, 0, .56, -.44, b.head); b.head.traverse(o => { if (o.material === b.skin) o.material = gold; }); for (const a of b.arms) mesh(new THREE.TorusGeometry(.13, .055, 8, 16, 4.6), gold, 0, -.9, .1, a); };
  const own = b => { b.skin = b.head.children[0].material; shape(b); }; own(boss);
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); scene.add(g); const b = makeBody(boss.m, g); b.s.ms.map = boss.s.tex; own(b); if (i) { mesh(new THREE.CylinderGeometry(.1, .08, .2, 12), mat("#e8f0ee"), .2, .12, 0, tray(b)); } else mesh(new THREE.SphereGeometry(.2, 14, 8, 0, 6.3, 0, Math.PI / 2), M.steel, 0, .03, 0, tray(b)); crew.push({ g, b, walk: 0 }); } } // three of forty. They share one face
function tray(b) { const t = new THREE.Group(); t.position.set(0, .86, .72); b.body.add(t); mesh(new THREE.CylinderGeometry(.42, .38, .05, 24), M.steel, 0, 0, 0, t); b.arms.forEach(a => { a.rotation.x = -1.1; }); return t; }
const path = []; if (boss) for (let i = 0; i < 70; i++) path.push([boss.x - i * .025, boss.z - i * .012]);
const live = makeLife(exhibits, open, { plan: { pace(e) { e.leg = !e.leg; return e.leg ? [5.6, 3.9] : [-1.6, 4.4]; } }, arrive: { pace(e) { e.wait = .7; } } });
return {
  exhibits, hw, solids, torch: .15, start: [-.6, 4.9], tune: "house", camZ: [-3.2, 3.2], asleep: 1, pitch: .45, far: 1.5,
  doors: [sideDoor(scene, -1, hw, 1.8, "cavern", "server cavern", "Cellar", "#2f6f8f"), sideDoor(scene, 1, hw, 2.9, "yard", "scrapyard", "Scrapyard", "#d98a4a")],
  done: "You have met everyone in the house. Somebody has turned the lamps down and left the fire on for you.",
  free: (x, z) => open(x, z), nearest,
  update(dt, w) {
    const n = w.morning, t = w.still ? 0 : w.time, f = w.still ? 1 : 1 + Math.sin(t * 9) * .07 + Math.sin(t * 23) * .06;
    hemi.intensity = lerp(1.35, .55, n); key.intensity = lerp(1.5, .35, n); key.color.set("#ffdcae").lerp(new THREE.Color("#8fa4ff"), n); fire.intensity = lerp(20, 50, n) * f; warmth.material.opacity = lerp(.35, .6, n) * f; shades.forEach(({ s, l }) => { l.intensity = lerp(14, 4, n); s.material.color.set("#ffd79a").multiplyScalar(lerp(1.1, .5, n)); });
    flames.forEach((m, i) => { m.scale.set(1, 1 + Math.sin(t * (7 + i) + i * 2) * .28, 1); m.rotation.z = Math.sin(t * 5 + i) * .12; });
    exhibits.forEach(e => { if (!e.wall) live(e, dt, w); });
    if (marvin) marvin.heading = w.talking === marvin || w.then === marvin || Math.hypot(w.you.x - marvin.x, w.you.z - marvin.z) < 2.6 ? null : 2.5; // facing the wall
    if (boss) { if (Math.hypot(boss.x - path[0][0], boss.z - path[0][1]) > .025) { path.unshift([boss.x, boss.z]); path.length = 70; } crew.forEach((c, i) => { const a = path[32 + i * 32], b = path[28 + i * 32], k = 1 - Math.exp(-dt * 7), x = lerp(c.g.position.x || a[0], a[0], k), z = lerp(c.g.position.z || a[1], a[1], k), d = Math.hypot(x - c.g.position.x, z - c.g.position.z); c.g.position.x = x; c.g.position.z = z; c.walk += d * 9; c.b.legs.forEach((l, j) => { l.rotation.x = Math.sin(c.walk + j * Math.PI) * .5 * Math.min(1, d * 60); }); c.g.position.y = Math.abs(Math.sin(c.walk)) * .03; c.b.body.rotation.y = boss.pace > .2 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : lerp(c.b.body.rotation.y, 0, k); c.b.head.rotation.z = Math.sin(t * 2 + i * 2) * .07; }); }
    if (rosey) rosey.duster.rotation.z = Math.sin(t * 9) * .4 * (w.talking === rosey ? 0 : 1);
  },
};
}
