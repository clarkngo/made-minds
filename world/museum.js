// The night museum: a dark hall. Bodiless minds hang on the wall, everyone else gets a pedestal.
import * as THREE from "three";
import { M, TINT, box, makeBody, mat, mesh as put, paint, pool, rbox, screen, sign } from "./kit.js";

export function museum(scene, cast) {
const groups = window.CLUSTERS, mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent);
scene.background = new THREE.Color("#0c1513"); scene.fog = new THREE.Fog("#0c1513", 19, 36);
/* ---- the hall: it widens with the number of exhibits ---- */
const wallCast = cast.filter(m => m.kind === "Bodiless system"), floorCast = cast.filter(m => m.kind !== "Bodiless system"), perRow = Math.ceil(floorCast.length / 2);
const W = Math.max(wallCast.length * 4.7 + 2, perRow * 6.2 + 3, 16), D = 13, H = 5.4, back = -D / 2, hw = W / 2;
const floorTex = paint(256, 256, c => { const a = ["#8d9a92", "#5d6e66"]; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = a[(x + y) % 2]; c.fillRect(x * 128, y * 128, 128, 128); c.strokeStyle = "rgba(255,255,255,.045)"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x * 128 + i * 37, y * 128); c.bezierCurveTo(x * 128 + 20 + i * 30, y * 128 + 40, x * 128 + i * 20, y * 128 + 80, x * 128 + 50 + i * 21, y * 128 + 128); c.stroke(); } c.strokeStyle = "rgba(0,0,0,.35)"; c.strokeRect(x * 128, y * 128, 128, 128); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / 2.6, (D + 4) / 2.6);
const floor = mesh(new THREE.PlaneGeometry(W, D + 4), mat("#ffffff", { map: floorTex, roughness: .5 }), 0, 0, 2); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
mesh(box(W, H, .4), M.wall, 0, H / 2, back - .2); mesh(box(W, .9, .5), M.low, 0, .45, back - .17); mesh(box(W, .09, .56), M.brass, 0, .92, back - .16); mesh(box(W, .16, .6), M.wood, 0, H - .5, back - .1);
for (const s of [-1, 1]) {
  mesh(box(.4, H, D + 4), M.wall, s * (hw + .2), H / 2, 2); mesh(box(.5, .9, D + 4), M.low, s * (hw + .17), .45, 2); mesh(box(.56, .09, D + 4), M.brass, s * (hw + .16), .92, 2);
  const dx = s * (hw - .03); mesh(box(.16, 3.3, 2.5), M.wood, dx, 1.65, 1.2); for (const k of [-.56, .56]) { mesh(box(.2, 2.9, 1.02), M.low, dx, 1.5, 1.2 + k); mesh(new THREE.SphereGeometry(.07, 10, 8), M.brass, dx - s * .14, 1.4, 1.2 + k * .25); }
}
const bays = Math.max(1, wallCast.length), step = (W - 2) / bays;
for (let i = 0; i <= bays; i++) { const x = -W / 2 + 1 + i * step; mesh(box(.5, H - .5, .34), M.low, x, H / 2 - .25, back + .1); mesh(box(.66, .2, .46), M.brass, x, H - .85, back + .12); }
for (const x of [-step, step]) { mesh(rbox(2.2, .16, .62), M.wood, x, .5, 7.3); for (const k of [-.85, .85]) mesh(box(.12, .46, .5), M.brass, x + k, .23, 7.3); }

/* ---- light: moon through tall windows, your lamp, and the exhibits themselves ---- */
const hemi = new THREE.HemisphereLight("#a9c6d6", "#22352e", .95); scene.add(hemi);
const moon = new THREE.DirectionalLight("#b9d4ff", 1.5); moon.position.set(-7, 13, 9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -hw - 2, right: hw + 2, top: 12, bottom: -12, near: 1, far: 36 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; scene.add(moon, moon.target);
const windowTex = paint(128, 256, (c, w, h) => { c.filter = "blur(3px)"; c.fillStyle = "#fff"; for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) c.fillRect(12 + x * 54, 10 + y * 61, 46, 52); });
for (let i = 0; i < bays - 1; i++) { const g = new THREE.PlaneGeometry(1.7, 4.6), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: windowTex, color: "#7fa6d8", transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, -.5); m.position.set(-W / 2 + 1 + (i + 1) * step, .008, .6); scene.add(m); }

/* ---- exhibits ---- */
const exhibits = [];
function buildWall(m, i) {
  const x = -W / 2 + 1 + (i + .5) * step, root = new THREE.Group(); root.position.set(x, 2.75, back + .08); scene.add(root);
  mesh(rbox(3.3, 2.16, .22, .1), M.brass, 0, 0, 0, root); mesh(rbox(3.06, 1.94, .24, .08), M.dark, 0, 0, .02, root); mesh(rbox(1.1, .26, .06, .03), M.brass, 0, -1.36, .02, root);
  const s = screen(m, 2.84, root, .15), l = new THREE.PointLight(m.eye[1].c || "#fff", 0, 7, 1.6); l.position.set(x, 2.2, back + 1.7); scene.add(l);
  return { m, root, s, l, x, z: back + .2, wall: true, r: .5, reach: 2.9, top: 1.5, spot: [x, back + 2] };
}
function buildFloor(m, i) {
  const row = i % 2, n = Math.floor(i / 2), count = row ? Math.floor(floorCast.length / 2) : perRow, gap = (W - 3) / perRow, x = (n - (count - 1) / 2) * gap + (row ? gap * .22 : -gap * .22), z = row ? 2.5 : -1.7;
  const root = new THREE.Group(); root.position.set(x, .22, z); scene.add(root);
  mesh(new THREE.CylinderGeometry(1.12, 1.2, .22, 40), M.low, x, .11, z); const trim = mesh(new THREE.TorusGeometry(1.13, .03, 8, 48), M.brass, x, .22, z); trim.rotation.x = Math.PI / 2;
  const b = makeBody(m, root), p = pool(scene, x, z, 2.3, TINT[groups.of[m.id]], .1);
  return { m, root, ...b, p, x, z, r: 1.2, reach: 2.5, top: b.top + .22, turn: 0 };
}
wallCast.forEach((m, i) => exhibits.push(buildWall(m, i))); floorCast.forEach((m, i) => exhibits.push(buildFloor(m, i)));


/* ---- the way out to the scrapyard ---- */
const door = new THREE.Group(); scene.add(door); mesh(box(.1, 3, 2.2), new THREE.MeshBasicMaterial({ color: "#c97a3a" }), hw - .12, 1.5, 1.2, door); // evening light through the door
mesh(new THREE.BoxGeometry(.5, .06, .06), M.brass, hw - .3, 4.35, 1.2, door); sign("Scrapyard", 2, door, hw - 1.15, 4.05, 1.2); pool(scene, hw - 1.6, 1.2, 2.4, "#ff9a4a", .5);

const exit = new THREE.Group(); scene.add(exit); mesh(box(.1, 3, 2.2), new THREE.MeshBasicMaterial({ color: "#a8326f" }), -hw + .12, 1.5, 1.2, exit); // neon through the other door
mesh(box(.5, .06, .06), M.brass, -hw + .3, 4.35, 1.2, exit); sign("Neon street", 2.2, exit, -hw + 1.25, 4.05, 1.2); pool(scene, -hw + 1.6, 1.2, 2.4, "#ff4fa8", .5);

const night = new THREE.Color("#b9d4ff"), dawn = new THREE.Color("#ffd9a6");
return {
  exhibits, hw, torch: 1, start: [0, 5.3], tune: "night", camZ: [-3.4, 3.2], asleep: .12, pitch: .47,
  doors: [{ to: "yard", label: "Go out to the scrapyard", x: hw - .9, z: 1.2, root: door, top: 3.2 }, { to: "street", label: "Go out to the neon street", x: -hw + .9, z: 1.2, root: exit, top: 3.2 }],
  done: "You have met everyone in here. The sun is coming up, and they are all watching you.",
  free: (x, z) => Math.abs(x) < hw - .45 && z > back + .6 && z < 6.6,
  update(dt, w) { hemi.intensity = .95 + w.morning * 1.3; moon.intensity = 1.5 + w.morning * 1.4; moon.color.copy(night).lerp(dawn, w.morning); },
};
}
