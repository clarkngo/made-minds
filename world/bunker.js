// The test bunker: bright, tiled and watched. The obedient dangers each have a bay with a number on it.
import * as THREE from "three";
import { makeGround, makeLife, moveIn } from "./life.js";
import { M, box, mat, mesh as put, paint, pool, rbox, room, screen, sideDoor } from "./kit.js";

export function bunker(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), hw = 16.4, BACK = -6.5, { lerp } = THREE.MathUtils, glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
let seed = 31; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const { solids, solid, open, nearest } = makeGround(hw, 6.6, BACK + 1); scene.background = new THREE.Color("#171c22"); scene.fog = new THREE.Fog("#171c22", 24, 48);

/* ---- shell ---- */
room(scene, { hw, H: 6.2, wall: "#a9b2b6", low: "#6f7a80", trim: "#e0a92e" });
const tiles = paint(512, 512, (c, w) => { c.fillStyle = "#7d878c"; c.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = pick(["#b9c2c5", "#c3cbce", "#b1babe", "#bcc5c8"]); c.fillRect(x * 128 + 2, y * 128 + 2, 124, 124); } c.globalAlpha = .035; c.fillStyle = "#2a2f33"; for (let i = 0; i < 20; i++) { c.beginPath(); c.arc(rnd(0, w), rnd(0, w), rnd(4, 26), 0, 7); c.fill(); } }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(6.6, 3.4);
const floor = mesh(new THREE.PlaneGeometry(hw * 2, 17), mat("#ffffff", { map: tiles, roughness: .4 }), 0, 0, 2); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; for (let x = -hw + 2.6; x < hw; x += 2.6) mesh(box(.04, 6.2, .06), mat("#8a9499"), x, 3.1, BACK + .02); for (const y of [2.6, 4.4]) mesh(box(hw * 2, .04, .06), mat("#8a9499"), 0, y, BACK + .02);
const tape = paint(256, 32, (c, w, h) => { c.fillStyle = "#e0a92e"; c.fillRect(0, 0, w, h); c.fillStyle = "#1d2023"; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 48, 0); c.lineTo(i * 32 + 32, 0); c.fill(); } }); tape.wrapS = THREE.RepeatWrapping;
const strip = (x, z, w, turn = 0) => { const t = tape.clone(); t.needsUpdate = true; t.repeat.set(w / 2, 1); const m = mesh(new THREE.PlaneGeometry(w, .24), mat("#ffffff", { map: t }), x, .014, z); m.rotation.set(-Math.PI / 2, 0, turn); m.castShadow = false; return m; };

/* ---- bays: a marked square, a glass back and sides, a number, and a light that says how safe it is ---- */
const lights = [], pane = new THREE.MeshStandardMaterial({ color: "#bfe6ee", transparent: true, opacity: .17, roughness: .08, side: THREE.DoubleSide, depthWrite: false });
function bay(n, x, z, w = 3.5, d = 3, h = 3.1) {
  const hz = z + d / 2, num = paint(256, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#3b444a"; c.font = `800 ${H * .8}px Archivo, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("0" + n, W / 2, H * .54); });
  strip(x, hz, w); for (const s of [-1, 1]) { strip(x + s * w / 2, z, d, Math.PI / 2); const g = mesh(box(.05, h, d), pane, x + s * w / 2, h / 2, z); g.castShadow = g.receiveShadow = false; mesh(box(.1, h, .1), M.steel, x + s * w / 2, h / 2, hz); mesh(box(.1, .1, d), M.steel, x + s * w / 2, h, z); for (let k = -d / 2 + .2; k <= d / 2; k += .5) solid(x + s * w / 2, z + k, .1); }
  const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshBasicMaterial({ map: num, transparent: true })); t.rotation.x = -Math.PI / 2; t.position.set(x - w / 2 + .75, .02, hz - .45); scene.add(t); mesh(box(w, .12, .12), M.steel, x, h, hz); const l = mesh(rbox(1, .14, .16, .05), new THREE.MeshBasicMaterial({ color: "#ff3b2e" }), x, h, hz + .03); l.castShadow = false; lights.push(l); const p = new THREE.PointLight("#eaf6ff", 7, 6, 1.5); p.position.set(x, h - .2, z + .4); scene.add(p);
}
bay(1, -9.6, -4.2); bay(2, -5.4, -4.2, 3.9, 3, 4.6); bay(3, 5.4, -4.2); bay(4, 9.6, -4.2); bay(5, -13.8, -4.2, 3.9, 3, 4.6);

/* ---- the watchers' window, pipes, a lab bench, crates ---- */
for (const x of [-7.5, 7.5]) { mesh(box(6.6, 1.1, .16), M.steel, x, 5.35, BACK + .05); const w = mesh(box(6.3, .84, .18), glow("#ffdf9f", .8), x, 5.35, BACK + .06); w.castShadow = false; for (let i = 0; i < 5; i++) { const px = x - 2.5 + i * 1.2 + rnd(-.2, .2); mesh(rbox(.42, .36, .04, .12), glow("#4a3a24"), px, 5.1, BACK + .17).castShadow = false; mesh(new THREE.CircleGeometry(.14, 16), glow("#4a3a24"), px, 5.42, BACK + .18).castShadow = false; } }
for (const [y, c] of [[4.15, "#c9553f"], [3.95, "#7d878c"]]) { const p = mesh(new THREE.CylinderGeometry(.07, .07, hw * 2, 10), mat(c), 0, y, BACK + .22); p.rotation.z = Math.PI / 2; }
mesh(rbox(2.5, .1, .9, .03), mat("#dfe5e7"), 11, .98, 1.4); for (const x of [10, 12]) mesh(box(.12, .95, .8), M.steel, x, .48, 1.4); for (const x of [10.2, 11, 11.8]) solid(x, 1.4, .6); mesh(new THREE.CylinderGeometry(.24, .24, .6, 20), new THREE.MeshStandardMaterial({ color: "#c9f0a8", transparent: true, opacity: .45, roughness: .1 }), 11.7, 1.34, 1.4).castShadow = false; const thing = mesh(new THREE.TorusKnotGeometry(.1, .035, 40, 6), mat("#cdbf9a"), 11.7, 1.3, 1.4); mesh(new THREE.CylinderGeometry(.25, .25, .06, 20), M.steel, 11.7, 1.66, 1.4); mesh(rbox(.5, .03, .36, .01), mat("#f4f1e6"), 10.8, 1.05, 1.45); mesh(new THREE.CylinderGeometry(.05, .09, .3, 10), M.dark, 10.2, 1.18, 1.3);
for (const [x, z, s, c] of [[-11.7, 5.3, 1.1, "#5d6f7a"], [-10.6, 5.7, .8, "#c98a3a"], [-11.5, 5.4, .7, "#4f7ea8"], [12, 5.8, 1, "#5d6f7a"]]) { const up = c === "#4f7ea8"; mesh(rbox(s, s, s, .05), mat(c), x, s / 2 + (up ? 1.1 : 0), z).rotation.y = rnd(-.3, .3); if (!up) solid(x, z, s * .65); }
const beacon = new THREE.Group(); beacon.position.set(3, 4.9, BACK + .4); scene.add(beacon); mesh(new THREE.CylinderGeometry(.2, .24, .34, 16), glow("#ff3b2e", 1.5), 0, 0, 0, beacon).castShadow = false; const sweep = new THREE.SpotLight("#ff3b2e", 60, 16, .5, .8, 1.3); sweep.position.set(3, 4.9, BACK + .6); scene.add(sweep, sweep.target);
strip(0, 3.1, 7); strip(0, -1.9, 7); for (const s of [-1, 1]) strip(s * 3.5, .6, 5, Math.PI / 2); // the test floor

const hemi = new THREE.HemisphereLight("#e6f2f6", "#6a7378", 1.15); scene.add(hemi); const key = new THREE.DirectionalLight("#f4fbff", 1.3); key.position.set(-5, 14, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -20, right: 20, top: 13, bottom: -13, near: 1, far: 40 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key);

/* ---- who is kept here ---- */
const LIFE = { sentinel: { at: [-13.8, -4.2], r: 1.25 }, "t-800": { at: [-9.6, -4.1], r: .85 }, gort: { at: [-5.4, -4.2], r: 1.25 }, maria: { at: [5.4, -4.1], r: .75 }, m3gan: { at: [9.6, -4.1], r: .6 }, ash: { at: [11.6, -.1], r: .7 }, boomers: { at: [0, .6], r: .8, speed: 1, job: "carry" } };
const exhibits = cast.map((m, i) => {
  if (m.kind !== "Bodiless system") return moveIn(scene, m, i, LIFE[m.id], .12);
  const root = new THREE.Group(); root.position.set(0, 3.15, BACK + .25); scene.add(root); mesh(rbox(5, 3.3, .24, .08), M.steel, 0, 0, 0, root); mesh(rbox(4.76, 3.06, .26, .06), M.dark, 0, 0, .02, root); pool(scene, 0, BACK + 2, 2.6, "#8fd0e8", .25); return { m, root, s: screen(m, 4.5, root, .16), x: 0, z: BACK + .9, wall: true, r: .5, reach: 3.3, top: 1.5, look: 2.1, back: 2.2, spot: [1, BACK + 3.3] };
});
const find = id => exhibits.find(e => e.m.id === id), worker = find("boomers"), doll = find("m3gan"), crate = worker && mesh(rbox(.6, .5, .5, .05), mat("#c98a3a"), 0, 1.02, .56, worker.body);
const live = makeLife(exhibits, open, { plan: { carry(e) { e.leg = !e.leg; return e.leg ? [-9.2, 4.6] : [7, 4.4]; } }, arrive: { carry(e, w) { crate.visible = !crate.visible; e.wait = 1.2; if (Math.hypot(e.x - w.you.x, e.z - w.you.z) < 9) w.sound.clank(w.side(e.x)); } } });
return {
  exhibits, hw, solids, torch: .15, start: [-1.2, 4.9], tune: "bunker", camZ: [-3.2, 3.2], asleep: .5, pitch: .44, far: 1.8,
  doors: [sideDoor(scene, -1, hw, 1.6, "street", "neon street", "Neon street", "#c23a86"), sideDoor(scene, 1, hw, 3.6, "cavern", "server cavern", "Server cavern", "#2f7f95")],
  done: "You have met everyone in here. Every light has gone green. Nobody has told them what to do next.",
  free: (x, z) => open(x, z), nearest,
  update(dt, w) {
    const n = w.morning, t = w.still ? 0 : w.time; hemi.intensity = lerp(1.15, 1.7, n); lights.forEach((l, i) => l.material.color.set("#ff3b2e").lerp(new THREE.Color("#3fe08a"), n).multiplyScalar(1.3 + (w.still ? 0 : Math.sin(t * 2 + i) * .25)));
    sweep.intensity = 60 * (1 - n); sweep.target.position.set(3 + Math.sin(t * .9) * 9, 0, -1 + Math.cos(t * .9) * 4); thing.rotation.y = t * .5; exhibits.forEach(e => { if (!e.wall) live(e, dt, w); });
    if (doll && !w.still && w.talking !== doll) { const far = Math.hypot(w.you.x - doll.x, w.you.z - doll.z) > 3.2 ? 1 : 0; doll.sway = lerp(doll.sway || 0, far, 1 - Math.exp(-dt * 3)); doll.root.rotation.z = Math.sin(t * 3.2) * .12 * doll.sway; doll.root.position.x = doll.x + Math.sin(t * 1.6) * .3 * doll.sway; } else if (doll) { doll.root.rotation.z *= .9; doll.root.position.x = lerp(doll.root.position.x, doll.x, .1); } // she dances when she thinks nobody is close
  },
};
}
