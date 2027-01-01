// The server cavern: deep underground, where the deciders think. Each one has its own tower.
import * as THREE from "three";
import { makeGround, makeLife, moveIn } from "./life.js";
import { M, box, glowTex, mat, mesh as put, paint, pool, rbox, scatter, screen, sign } from "./kit.js";

export function cavern(scene, cast) {
const mesh = (g, m, x, y, z, parent = scene) => put(g, m, x, y, z, parent), hw = 14, { lerp } = THREE.MathUtils, glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
let seed = 23; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }, pick = a => a[Math.floor(rnd(0, a.length))];
const { solids, solid, open, nearest } = makeGround(hw, 6.6, -5.2), dark = new THREE.Color("#07131a"), calm = new THREE.Color("#12313a"); scene.background = dark.clone(); scene.fog = new THREE.Fog(dark.clone(), 19, 42);

/* ---- rock ---- */
const stone = paint(512, 512, (c, w) => { c.fillStyle = "#2c3d44"; c.fillRect(0, 0, w, w); c.filter = "blur(10px)"; for (let i = 0; i < 60; i++) { c.fillStyle = pick(["#243339", "#344a52", "#1f2d33", "#3a525a"]); c.beginPath(); c.arc(rnd(50, 460), rnd(50, 460), rnd(12, 46), 0, 7); c.fill(); } c.filter = "none"; c.strokeStyle = "rgba(10,20,24,.5)"; for (let i = 0; i < 14; i++) { c.beginPath(); let x = rnd(0, w), y = rnd(0, w); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo(x += rnd(-50, 50), y += rnd(-50, 50)); c.stroke(); } }); stone.wrapS = stone.wrapT = THREE.RepeatWrapping; stone.repeat.set(6, 4);
const ground = mesh(new THREE.PlaneGeometry(64, 34), mat("#ffffff", { map: stone, roughness: .55 }), 0, 0, 2); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
const rocks = [], spikes = [], rock = (x, y, z, s) => rocks.push({ x, y, z, rx: rnd(0, 3), ry: rnd(0, 3), sx: s * rnd(.8, 1.3), sy: s * rnd(.7, 1.3), sz: s, c: pick(["#2f444c", "#263940", "#3a525b", "#213238"]) });
for (let i = 0; i < 60; i++) rock(rnd(-24, 24), rnd(0, 6), rnd(-15, -11), rnd(1.6, 3.4)); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const z = rnd(-9, 10); if (Math.abs(z - 1.4) < 1.9) continue; rock(s * rnd(15.4, 19), rnd(0, 4), z, rnd(1.1, 2.3)); } for (let i = 0; i < 44; i++) rock(rnd(-15, 15), .05, rnd(-6, 8), rnd(.06, .2));
for (let i = 0; i < 34; i++) { const h = rnd(.8, 2.8); spikes.push({ x: rnd(-16, 16), y: 8.6 - h / 2, z: rnd(-9, -6.5), rx: Math.PI, sx: h * .2, sy: h, sz: h * .2, c: pick(["#2f444c", "#263940"]) }); } for (const [x, z] of [[-13.2, -4.6], [13.3, -4.2], [-13.4, 5.6], [13.3, 5.9]]) { spikes.push({ x, y: .8, z, sx: .5, sy: 1.6, sz: .5, c: "#344a52" }, { x: x + .6, y: .45, z: z + .3, sx: .35, sy: .9, sz: .35, c: "#2f444c" }); solid(x, z, .7); }
scatter(scene, new THREE.IcosahedronGeometry(1, 1), mat("#ffffff", { roughness: 1, flatShading: true }), rocks); scatter(scene, new THREE.ConeGeometry(.5, 1, 7), mat("#ffffff", { roughness: 1, flatShading: true }), spikes);
const glass = mat("#14505e", { roughness: .15, metalness: .3 }); for (const [x, z, a, b] of [[-9.8, 3.9, 1.7, .9], [9.9, 4.4, 1.5, .8]]) { const p = mesh(new THREE.CircleGeometry(1, 40), glass, x, .014, z); p.rotation.x = -Math.PI / 2; p.scale.set(a, b, 1); p.castShadow = false; } // still water
const shrooms = []; for (let i = 0; i < 46; i++) { const s = rnd() < .5 ? -1 : 1; shrooms.push({ x: s * rnd(11.4, 14.6), y: rnd(.05, .2), z: rnd(-5, 7), sx: rnd(.5, 1.4), sy: .7, sz: rnd(.5, 1.4), c: pick(["#3fe0c0", "#5fb8ff", "#8affc8"]) }); } scatter(scene, new THREE.SphereGeometry(.09, 10, 6), glow("#ffffff", 1.1), shrooms).castShadow = false;

/* ---- server racks: rows of small lights that never stop ---- */
const racks = [], LEDS = []; for (let i = 0; i < 17; i++) { const x = -15.2 + i * 1.9, h = rnd(4.6, 6.6), z = -8.6 - Math.abs(x) * .03; racks.push({ x, y: h / 2, z, sx: 1.7, sy: h, sz: 1.3, c: pick(["#18242b", "#1d2b33", "#141f26"]) }); for (let y = .5; y < h - .3; y += .3) for (let k = 0; k < 5; k++) if (rnd() < .5) LEDS.push({ x: x - .6 + k * .3, y, z: z + .67, o: rnd(0, 9), v: rnd(.6, 3) }); }
scatter(scene, rbox(1, 1, 1, .02), mat("#ffffff", { roughness: .5, metalness: .3 }), racks); const leds = new THREE.InstancedMesh(box(.13, .05, .02), new THREE.MeshBasicMaterial(), LEDS.length), o3 = new THREE.Object3D(), col = new THREE.Color(); LEDS.forEach((l, i) => { o3.position.set(l.x, l.y, l.z); o3.updateMatrix(); leds.setMatrixAt(i, o3.matrix); leds.setColorAt(i, col.set("#ff3b24")); }); leds.frustumCulled = false; scene.add(leds);

/* ---- one tower for each bodiless mind ---- */
const ink = m => { const o = m.eye[1]; return o.c || "#9fd8ff"; }, pulses = [], SLOTS = [-11, -6.7, -2.3, 2.3, 6.7, 11], minds = cast.filter(m => m.kind === "Bodiless system"), step = minds.length > 6 ? 25 / minds.length : 0;
function tower(m, i) {
  const k_ = step ? Math.min(1, step / 3.45) : 1, x = step ? -12.5 + step * (i + .5) : SLOTS[i + Math.floor((6 - minds.length) / 2)], z = -5.6 + Math.abs(x) * .05, c = ink(m), root = new THREE.Group(); root.position.set(x, 2.75 * k_, z); root.scale.setScalar(k_); scene.add(root);
  mesh(rbox(3.3, 5.4, 1.2, .08), mat("#1b272e", { metalness: .35, roughness: .45 }), 0, -.05, -.62, root); for (const s of [-1, 1]) { mesh(box(.07, 5, .05), glow(c, 1.3), s * 1.58, -.1, .0, root).castShadow = false; for (let k = 0; k < 4; k++) mesh(box(.9, .05, .04), M.steel, s * .8, -1.5 - k * .2, .0, root); } mesh(rbox(3, 1.94, .12, .06), M.dark, 0, .5, .02, root); const s = screen(m, 2.8, root, .1); s.cv.style; root.children.at(-1).position.y = .5;
  for (const k of [-.9, 0, .9]) solid(x + k, z - .2, .75);
  const end = [x * .22, 1.6], path = new THREE.CatmullRomCurve3([[x, z + .3], [x, z + 1.3], [x * .7, -1.9], [end[0], end[1]]].map(p => new THREE.Vector3(p[0], .03, p[1]))); mesh(new THREE.TubeGeometry(path, 30, .035, 5), glow(c, .75), 0, 0, 0).castShadow = false; const dot = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); dot.rotation.x = -Math.PI / 2; scene.add(dot); pulses.push({ dot, path, o: i * .37 });
  const l = new THREE.PointLight(c, 0, 8, 1.5); l.position.set(x, 2.6, z + 2); scene.add(l); pool(scene, x, z + 1.5, 2.3, c, .28);
  return { m, root, s, l, x, z: z + .1, wall: true, r: .5, reach: 3, top: 1.5, look: 2.1, back: 1.2, spot: [x + .7, z + 2.3] };
}
// where every cable meets
mesh(new THREE.CylinderGeometry(2.5, 2.6, .07, 48), mat("#23343b", { metalness: .4, roughness: .5 }), 0, .03, 1.6).castShadow = false; const hub = mesh(new THREE.TorusGeometry(2.5, .04, 8, 64), glow("#9fe8ff", 1.2), 0, .08, 1.6); hub.rotation.x = Math.PI / 2; hub.castShadow = false; for (const r of [.8, 1.6]) { const t = mesh(new THREE.TorusGeometry(r, .02, 6, 48), glow("#4fa8c0", .8), 0, .075, 1.6); t.rotation.x = Math.PI / 2; t.castShadow = false; }

/* ---- a small nursery, for Mother ---- */
const pods = []; for (const [x, z] of [[-7.9, .2], [-7.2, 1.5], [-8.4, -1.2]]) { mesh(rbox(1, .5, .7, .16), mat("#dfe6e4"), x, .32, z); const lid = mesh(new THREE.SphereGeometry(.42, 20, 10, 0, 6.3, 0, 1.5), mat("#ffe2b0", { transparent: true, opacity: .5, emissive: "#ffb765", emissiveIntensity: .7 }), x, .5, z); lid.scale.set(1.05, .7, .75); lid.castShadow = false; pods.push(lid); solid(x, z, .6); } const nursery = new THREE.PointLight("#ffb765", 10, 6, 1.6); nursery.position.set(-6.8, 1.5, .8); scene.add(nursery);

/* ---- Brainiac's shelf: three cities in bottles ---- */
const jar = new THREE.MeshStandardMaterial({ color: "#bfefff", transparent: true, opacity: .22, roughness: .05, depthWrite: false }); mesh(rbox(1.9, .8, .7, .06), mat("#3a2f52", { metalness: .4, roughness: .5 }), 11, .4, -.5); for (const x of [10.5, 11.5]) solid(x, -.5, .55);
[[-.58, .24, "#ffcf7a"], [0, .3, "#8fe3ff"], [.58, .22, "#ff9fe0"]].forEach(([dx, s, c]) => { mesh(new THREE.CapsuleGeometry(s, s * .9, 6, 20), jar, 11 + dx, .8 + s * 1.3, -.5).castShadow = false; mesh(new THREE.CylinderGeometry(s * .4, s * .4, .08, 14), M.brass, 11 + dx, .84 + s * 2.75, -.5); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = s * .22 * Math.sqrt(i), h = s * rnd(.5, 1.3); mesh(box(s * .16, h, s * .16), glow(c, .9), 11 + dx + Math.cos(a) * q, .84 + h / 2, -.5 + Math.sin(a) * q).castShadow = false; } });

/* ---- ways out: two tunnels ---- */
function tunnel(side, to, name, text, color) { const g = new THREE.Group(), x = side * (hw + .6); scene.add(g); const a = mesh(new THREE.CircleGeometry(1.7, 32), glow(color), x - side * .1, 1.5, 1.4, g); a.rotation.y = -side * Math.PI / 2; a.castShadow = false; for (let i = 0; i < 11; i++) { const t = i / 10 * Math.PI * 1.15 - .24; const b = mesh(new THREE.IcosahedronGeometry(rnd(.45, .7), 1), mat("#3a525b", { roughness: 1, flatShading: true }), x - side * .15, 1.5 + Math.sin(t) * 2, 1.4 + Math.cos(t) * 2, g); b.castShadow = false; } sign(text, 2.2, g, x - side * 1.5, 3.9, 1.4); pool(scene, x - side * 2, 1.4, 2.4, color, .55); return { to, label: "Go to the " + name, x: side * (hw - .9), z: 1.4, root: g, top: 3 }; }

const hemi = new THREE.HemisphereLight("#8fc4d6", "#1c3038", 1.15); scene.add(hemi); const shaft = new THREE.DirectionalLight("#b5e4f2", 1.3); shaft.position.set(5, 14, 8); shaft.castShadow = true; shaft.shadow.mapSize.set(2048, 2048); Object.assign(shaft.shadow.camera, { left: -18, right: 18, top: 13, bottom: -13, near: 1, far: 40 }); shaft.shadow.bias = -.0006; shaft.shadow.normalBias = .03; scene.add(shaft);
const LIFE = { brainiac: { at: [9.4, .5], r: .8 }, ultron: { at: [5.6, .8], r: 1.05, speed: .8, job: "roam", range: 2.1 }, mother: { at: [-5.5, .9], r: .95 } }; let t_ = 0; const exhibits = cast.map((m, i) => m.kind === "Bodiless system" ? tower(m, t_++) : moveIn(scene, m, i, LIFE[m.id], .14)), live = makeLife(exhibits, open), red = new THREE.Color("#ff3b24"), amber = new THREE.Color("#ffb13d"), cool = new THREE.Color("#5ff0d0"); let beat = 0;
return {
  exhibits, hw, solids, torch: .6, start: [.4, 4.9], tune: "cavern", camZ: [-3.2, 3.2], asleep: .3, pitch: .42, far: 1.8,
  doors: [tunnel(-1, "ship", "spaceship", "Launch tube", "#6f9cff"), tunnel(1, "house", "cosy house", "Stairs up", "#e8a25a")],
  done: "You have met everyone down here. The red lights have all turned green. They would like you to find that reassuring.",
  free: (x, z) => open(x, z), nearest,
  update(dt, w) {
    const n = w.morning, t = w.still ? 1 : w.time; scene.background.copy(dark).lerp(calm, n); scene.fog.color.copy(scene.background); hemi.intensity = lerp(1.15, 1.9, n); hub.material.color.set("#9fe8ff").multiplyScalar(1.1 + Math.sin(t * 1.6) * .25);
    if ((beat += dt) > .12) { beat = 0; LEDS.forEach((l, i) => { const on = Math.sin(t * l.v + l.o) > -.2; col.copy(i % 7 ? red : amber).lerp(cool, n).multiplyScalar(on ? 1.15 : .14); leds.setColorAt(i, col); }); leds.instanceColor.needsUpdate = true; }
    pulses.forEach(p => { const k = (t * .22 + p.o) % 1, v = p.path.getPointAt(k); p.dot.position.set(v.x, .06, v.z); p.dot.material.opacity = Math.sin(k * Math.PI); });
    pods.forEach((p, i) => { p.material.emissiveIntensity = .6 + Math.sin(t * 1.1 + i) * .2; }); exhibits.forEach(e => { if (!e.wall) live(e, dt, w); });
  },
};
}
