// Inside the network: an amber landscape of light for minds that were never anywhere else. A firewall runs along one side.
import * as THREE from "three";
import { makeGround, makeLife, moveIn } from "./life.js";
import { M, box, ghost, mat, mesh as put, paint, pool, rbox, scatter, screen, sideDoor, wear } from "./kit.js";

export function net(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), hw = 15, { lerp, clamp } = THREE.MathUtils, glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }), quiet = o => { o.castShadow = o.receiveShadow = false; return o; };
let seed = 61; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const { solids, solid, open, nearest } = makeGround(hw, 6.6, -5), AMBER = "#ffae3a", HOT = "#ff3b4e", night = new THREE.Color("#120b06"), dawn = new THREE.Color("#3a2a20"); scene.background = night.clone(); scene.fog = new THREE.Fog(night.clone(), 20, 52);

/* ---- a floor of squares, and hills drawn in wire ---- */
const tile = paint(256, 256, (c, w) => { c.fillStyle = "#1c120a"; c.fillRect(0, 0, w, w); c.strokeStyle = "#a8641a"; c.lineWidth = 4; c.strokeRect(0, 0, w, w); c.strokeStyle = "#4a2d10"; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, w); c.moveTo(0, w / 2); c.lineTo(w, w / 2); c.stroke(); }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(32, 16);
const floor = mesh(new THREE.PlaneGeometry(64, 32), mat("#ffffff", { map: tile, emissive: "#ffffff", emissiveMap: tile, emissiveIntensity: .55, roughness: .4 }), 0, 0, 2); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
{ const g = new THREE.PlaneGeometry(110, 26, 44, 10).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.max(0, (13 - z) / 26) * (Math.abs(Math.sin(x * .21) + Math.sin(x * .47 + z * .3)) * 4.6 + rnd(0, 1.6))); } quiet(mesh(g, mat("#170e07", { roughness: 1 }), 0, -.1, -26)); quiet(mesh(g, new THREE.MeshBasicMaterial({ color: "#8a4f16", wireframe: true }), 0, -.07, -26)); }

/* ---- falling data, and packets that run along the lines ---- */
const N = 420, rain = new THREE.InstancedMesh(box(.07, 1, .02), new THREE.MeshBasicMaterial(), N), drops = Array.from({ length: N }, () => [rnd(-26, 26), rnd(0, 17), rnd(-15, -8.6), rnd(1, 3.6), rnd(.2, 1)]), o3 = new THREE.Object3D(), col = new THREE.Color(); drops.forEach((d, i) => rain.setColorAt(i, col.set(AMBER).multiplyScalar(rnd(.15, .8)))); rain.frustumCulled = false; scene.add(rain);
const packets = Array.from({ length: 26 }, (_, i) => ({ m: quiet(mesh(box(i % 2 ? .1 : .5, .03, i % 2 ? .5 : .1), glow(pick([AMBER, "#ffe2a8", "#ff7a3a", "#6fe8d0"]), 1.5), 0, .03, 0)), side: i % 2, at: rnd(0, 40), lane: Math.round(rnd(i % 2 ? -7 : -2, i % 2 ? 7 : 3)) * 2, v: rnd(2, 6) * pick([-1, 1]) }));
for (const [x, z, s] of [[-13.4, 3.6, 1], [-6.1, -2.3, .8], [13.3, 4.4, 1.1], [3.5, 5.4, .7], [-9.3, 5.6, .8]]) { quiet(mesh(box(s, s, s), mat("#2a1a0c", { roughness: .5 }), x, s / 2, z)); const e = new THREE.LineSegments(new THREE.EdgesGeometry(box(s, s, s)), new THREE.LineBasicMaterial({ color: new THREE.Color(AMBER).multiplyScalar(1.3) })); e.position.set(x, s / 2, z); scene.add(e); solid(x, z, s * .68); }

/* ---- the firewall: bricks of red light with something behind them ---- */
const bricks = [], W0 = 5.6; for (let y = 0; y < 9; y++) for (let i = 0; i < 10; i++) { const x = W0 + i * 1.12 + (y % 2) * .5, by = .32 + y * .62; if (Math.abs(x - 10.6) < 2.3 && Math.abs(by - 2.7) < 1.55) continue; bricks.push({ m: quiet(mesh(rbox(1.04, .55, .5, .05), new THREE.MeshStandardMaterial({ color: "#4a0f18", emissive: HOT, emissiveIntensity: .3, roughness: .4 }), x, by, -6.2)), x, y: by, o: rnd(0, 20), gap: Math.abs(x - 7.2 - Math.sin(y * 1.3) * .35) < .75 }); }
const beyond = quiet(mesh(new THREE.PlaneGeometry(4, 6), new THREE.MeshBasicMaterial({ color: "#000" }), 7.4, 2.9, -6.6)), leak = new THREE.PointLight("#a8fff0", 0, 15, 1.4); leak.position.set(7.2, 2, -4.6); scene.add(leak); const path = pool(scene, 7.2, -2.8, 3.6, "#a8fff0", 0); pool(scene, 11, -4, 4, HOT, .35);

/* ---- who is here ---- */
function wall(m, x, w, color, y = 2.9) { const g = new THREE.Group(); g.position.set(x, y, -5.9); scene.add(g); mesh(rbox(w + .34, w * .625 + .34, .24, .08), M.dark, 0, 0, 0, g); quiet(mesh(rbox(w + .5, w * .625 + .5, .14, .1), glow(color, 1.2), 0, 0, -.06, g)); const s = screen(m, w, g, .14); pool(scene, x, -3.9, 2.8, color, .35); return { m, root: g, s, x, z: -5.1, wall: true, r: .5, reach: 3.2, top: 1.5, look: 2.1, back: 1.2, spot: [x + .8, -3] }; }
const WALLS = { shodan: [-10.6, 4.8, "#3dff9b", 3.1], ariia: [-1.6, 4.2, "#ffcf5c", 2.9], blackwall: [10.6, 3.9, HOT, 2.7] };
const LIFE = { "puppet-master": { at: [-7.6, 1.6], r: .75, speed: .5, job: "roam", range: 1.4 }, "agent-smith": { at: [1.2, -.6], r: .75, speed: 1.1, job: "patrol" }, entity: { at: [9.3, .2], r: .95, speed: .5, job: "roam", range: 1.5 }, viki: { at: [4.5, -3], r: .95 }, pal: { at: [-3.4, 2.9], r: .8 }, stem: { at: [11.9, 2.9], r: .75 }, matsumoto: { at: [5.8, 2.9], r: .8, speed: 1.5, job: "roam", range: 1.7 }, "megaman-exe": { at: [.9, 2.3], r: .7, speed: 1.2, job: "roam", range: 1.1 }, "roll-exe": { at: [-3.9, -3.1], r: .7 }, "bass-exe": { at: [7.4, -3.2], r: .85 } };
const exhibits = cast.map((m, i) => WALLS[m.id] ? wall(m, ...WALLS[m.id]) : moveIn(scene, m, i, LIFE[m.id], .2)), find = id => exhibits.find(e => e.m.id === id), pm = find("puppet-master"), pal = find("pal"), cube = find("viki"), bot = find("matsumoto"), orb = find("entity"), stem = find("stem"), smith = find("agent-smith");
if (pm) pm.light = ghost(pm, "#3fd6c0", .5); if (pal) { const r = mesh(new THREE.CylinderGeometry(1.05, 1.15, .1, 40), mat("#3a2412"), pal.x, .05, pal.z); r.castShadow = false; const k = quiet(mesh(new THREE.TorusGeometry(1.08, .03, 8, 48), glow("#ff8fd0", 1.3), pal.x, .11, pal.z)); k.rotation.x = Math.PI / 2; } // the stage she was replaced on
if (stem) for (let i = 0; i < 6; i++) quiet(mesh(rbox(.16, .09, .08, .02), glow("#9fe8ff", 1.2), 0, .78 + i * .13, -.24, stem.body)); if (smith) { mesh(box(.1, .42, .03), M.dark, 0, 1.16, .22, smith.body); mesh(box(.26, .3, .02), mat("#e8e8e2"), 0, 1.25, .205, smith.body); }
for (const [id, hat, glove, sign, rim] of [["megaman-exe", "#2456b8", "#2f6fd8", "#ff4a4a", "#f2c33a"], ["roll-exe", "#ee86b0", "#e0558c", "#ff5a7a", "#f6e08a"], ["bass-exe", "#1d1a1e", "#c9973a", "#b06aff", "#c9973a"]]) { const e = find(id); if (!e) continue; const a = mat(hat, { roughness: .5 }), b = mat(glove, { roughness: .5 }), c = mat(rim, { metalness: .2, roughness: .4 }); // three programs in their own colours
  wear.helm(e, a); wear.badge(e, sign, c); wear.boots(e, b); wear.gloves(e, b); wear.trunks(e, a); wear.ears(e, c, .21); wear.ears(e, glow(sign, .9), .13); for (const s of [-1, 1]) quiet(mesh(box(.035, .5, .44), glow(rim, .8), s * .3, 1.06, 0, e.body));
  if (id === "megaman-exe") { mesh(rbox(.34, .14, .5, .05), b, 0, .48, 0, e.head); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.1, .3, 6), mat("#33241c"), s * .12, .02 - .5, -.34, e.head).rotation.x = Math.PI; }
  if (id === "roll-exe") { const y = mat("#f4d873", { roughness: .9 }); e.tail = new THREE.Group(); e.tail.position.set(0, -.1, -.36); e.head.add(e.tail); for (let i = 0; i < 4; i++) mesh(rbox(.4 - i * .06, .46, .14, .07), y, 0, -.2 - i * .36, -i * .07, e.tail); for (const s of [-1, 1]) { const f = mesh(rbox(.1, .72, .24, .05), a, s * .7, -.34, -.06, e.head); f.rotation.z = s * .22; } const k = mesh(rbox(.5, .2, .1, .05), mat("#3fa060"), 0, .2, -.42, e.head); k.rotation.z = .1; }
  if (id === "bass-exe") { wear.fins(e, a, c, .55); const cloak = e.cloak = new THREE.Mesh(new THREE.CylinderGeometry(.44, .72, 1.3, 24, 1, true, .55, 5.18), mat("#4a3626", { side: THREE.DoubleSide, roughness: 1 })); cloak.position.set(0, .82, -.02); cloak.castShadow = true; e.body.add(cloak); mesh(new THREE.TorusGeometry(.42, .1, 8, 26), mat("#3a2a1e", { roughness: 1 }), 0, 1.46, -.02, e.body).rotation.x = Math.PI / 2; } }
const roll = find("roll-exe"), loner = find("bass-exe");
const hemi = new THREE.HemisphereLight("#ffd9a0", "#6a4020", 1.9); scene.add(hemi); const key = new THREE.DirectionalLight("#ffe2b8", 1.5); key.position.set(-5, 13, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -19, right: 19, top: 13, bottom: -13, near: 1, far: 40 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key); const heat = new THREE.PointLight(HOT, 26, 11, 1.5); heat.position.set(11, 2.5, -3.6); scene.add(heat);
const live = makeLife(exhibits, open, { plan: { patrol(e) { e.leg = !e.leg; return e.leg ? [-2.2, -.8] : [2.6, -.5]; } }, arrive: { patrol(e) { e.wait = 2.6; } } }), white = new THREE.Color("#c8fff4");
return {
  exhibits, hw, solids, torch: .3, start: [.6, 4.9], tune: "net", camZ: [-3.2, 3.2], asleep: .5, pitch: .38, far: 2.2,
  doors: [sideDoor(scene, -1, hw, 1, "street", "neon street", "Phone line", "#c23a86"), sideDoor(scene, 1, hw, .6, "bunker", "test bunker", "Test bunker", "#d9a52a")],
  done: "You have met everyone in the network. There is a crack in the firewall. Light is coming through it, and so far nothing else is.",
  free: (x, z) => open(x, z), nearest,
  update(dt, w) {
    const n = w.morning, t = w.still ? 1 : w.time; scene.background.copy(night).lerp(dawn, n); scene.fog.color.copy(scene.background); hemi.intensity = lerp(1.9, 2.4, n);
    drops.forEach((d, i) => { if (!w.still) { d[1] -= d[3] * dt; if (d[1] < -1) d[1] += 18; } o3.position.set(d[0], d[1], d[2]); o3.scale.set(1, d[4], 1); o3.updateMatrix(); rain.setMatrixAt(i, o3.matrix); }); rain.instanceMatrix.needsUpdate = true;
    packets.forEach(p => { const k = ((t * p.v + p.at) % 40 + 40) % 40 - 20; p.side ? p.m.position.set(p.lane, .03, k) : p.m.position.set(k, .03, p.lane); });
    bricks.forEach(b => { const k = b.gap ? clamp(n * 1.3 - b.y * .05, 0, 1) : 0; b.m.position.set(b.x + (b.x < 7.2 ? -1 : 1) * k * .5, b.y, -6.2 + k * .25); b.m.rotation.z = k * .2 * Math.sin(b.o); b.m.scale.setScalar(1 - k * .35); b.m.material.emissiveIntensity = .28 + Math.max(0, Math.sin(t * 1.7 + b.o)) * .45; });
    beyond.material.color.copy(white).multiplyScalar(n * 1.2); leak.intensity = n * 60; path.material.opacity = n * .8;
    exhibits.forEach(e => { if (!e.wall) live(e, dt, w); });
    if (roll) roll.tail.rotation.z = Math.sin(t * 1.6) * .12; if (loner) { const k = 1 + Math.sin(t * 1.2) * .03; loner.cloak.scale.set(k, 1, k); }
    if (pm) pm.light.opacity = .5 + Math.sin(t * 2.1) * .07; for (const [e, y, v] of [[cube, .16, 1.1], [bot, .22, 2.3], [orb, .2, .8]]) if (e) e.body.position.y = y + Math.sin(t * v) * .09;
    for (const e of [cube, bot, orb]) if (e) e.spin.rotation.set(t * .4, t * .7, 0);
  },
};
}
