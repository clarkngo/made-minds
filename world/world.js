// The night museum. Anyone in data/minds.js with `talk` lines gets a place here:
// minds without a body hang on the back wall as screens, everyone else stands on the floor.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeSound } from "./sound.js";

const $ = id => document.getElementById(id), { clamp, lerp } = THREE.MathUtils;
const cast = window.MINDS.filter(m => m.talk), groups = window.CLUSTERS, still = matchMedia("(prefers-reduced-motion: reduce)");
const ASK = ["What would you do in our world?", "Should we build you?", "What do you want?"];
const SIZE = { baymax: 1.3, "wall-e": .82, "t-800": 1.12, chi: .88 }; // optional, 1 if not listed
const TINT = ["#ff5a3c", "#e8a33a", "#3fc9bf", "#5b93ff", "#a77bff"];

/* ---- renderer ---- */
const canvas = $("gl"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#0c1513"); scene.fog = new THREE.Fog("#0c1513", 19, 36);
const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), .38, .5, .82)); composer.addPass(new OutputPass());
let pixel = false;
function resize() {
  const w = innerWidth, h = innerHeight, pr = pixel ? 1 / Math.max(2, Math.round(Math.min(w, h * 1.4) / 300)) : Math.min(devicePixelRatio || 1, 1.6);
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setSize(w, h);
  canvas.style.imageRendering = pixel ? "pixelated" : ""; camera.aspect = w / h; camera.fov = w / h < .8 ? 50 : 36; camera.updateProjectionMatrix();
}
addEventListener("resize", resize);

/* ---- small building kit ---- */
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const rbox = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function face(w, h, r) { // a flat rounded screen with 0..1 texture coordinates
  const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g;
}
function paint(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const glowTex = paint(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.55, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
const pool = (x, z, r, color, opacity) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); scene.add(m); return m; };

/* ---- the hall: it widens with the number of exhibits ---- */
const wallCast = cast.filter(m => m.kind === "Bodiless system"), floorCast = cast.filter(m => m.kind !== "Bodiless system"), perRow = Math.ceil(floorCast.length / 2);
const W = Math.max(wallCast.length * 4.7 + 2, perRow * 6.2 + 3, 16), D = 13, H = 5.4, back = -D / 2, hw = W / 2;
const M = { wall: mat("#29453d"), low: mat("#1b302a"), brass: mat("#c49a4a", { metalness: .7, roughness: .35 }), wood: mat("#4b3526"), dark: mat("#171c1b"), steel: mat("#7d878a", { metalness: .5, roughness: .45 }) };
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

/* ---- light: moon through tall windows, a torch, and the exhibits themselves ---- */
const hemi = new THREE.HemisphereLight("#a9c6d6", "#22352e", .95); scene.add(hemi);
const moon = new THREE.DirectionalLight("#b9d4ff", 1.5); moon.position.set(-7, 13, 9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -hw - 2, right: hw + 2, top: 12, bottom: -12, near: 1, far: 36 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .03; scene.add(moon, moon.target);
const windowTex = paint(128, 256, (c, w, h) => { c.filter = "blur(3px)"; c.fillStyle = "#fff"; for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) c.fillRect(12 + x * 54, 10 + y * 61, 46, 52); });
for (let i = 0; i < bays - 1; i++) { const g = new THREE.PlaneGeometry(1.7, 4.6), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: windowTex, color: "#7fa6d8", transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, -.5); m.position.set(-W / 2 + 1 + (i + 1) * step, .008, .6); scene.add(m); }
const torch = new THREE.SpotLight("#ffe3b0", 60, 11, .48, .6, 1.5); scene.add(torch, torch.target);

/* ---- exhibits ---- */
const baseColor = m => m.eye[1].bg || m.eye[1].skin || "#2a3138";
const exhibits = [];
function screen(m, w, parent, z) {
  const cv = document.createElement("canvas"); cv.width = 320; cv.height = 200; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ms = new THREE.MeshBasicMaterial({ map: tex }), f = new THREE.Mesh(face(w, w * .625, w * .07), ms); f.position.z = z; parent.add(f); return { cv, tex, ms };
}
function buildWall(m, i) {
  const x = -W / 2 + 1 + (i + .5) * step, root = new THREE.Group(); root.position.set(x, 2.75, back + .08); scene.add(root);
  mesh(rbox(3.3, 2.16, .22, .1), M.brass, 0, 0, 0, root); mesh(rbox(3.06, 1.94, .24, .08), M.dark, 0, 0, .02, root); mesh(rbox(1.1, .26, .06, .03), M.brass, 0, -1.36, .02, root);
  const s = screen(m, 2.84, root, .15), l = new THREE.PointLight(m.eye[1].c || "#fff", 0, 7, 1.6); l.position.set(x, 2.2, back + 1.7); scene.add(l);
  return { m, root, s, l, x, z: back + .2, wall: true, r: .5, reach: 2.9, top: 1.5, spot: [x, back + 2] };
}
function buildFloor(m, i) {
  const row = i % 2, n = Math.floor(i / 2), count = row ? Math.floor(floorCast.length / 2) : perRow, gap = (W - 3) / perRow, x = (n - (count - 1) / 2) * gap + (row ? gap * .22 : -gap * .22), z = row ? 2.5 : -1.7, k = SIZE[m.id] || 1;
  const root = new THREE.Group(); root.position.set(x, .22, z); scene.add(root);
  mesh(new THREE.CylinderGeometry(1.12, 1.2, .22, 40), M.low, x, .11, z); const trim = mesh(new THREE.TorusGeometry(1.13, .03, 8, 48), M.brass, x, .22, z); trim.rotation.x = Math.PI / 2;
  const body = new THREE.Group(); body.scale.setScalar(k); root.add(body); const col = mat(baseColor(m), { roughness: .6 }), two = mat(new THREE.Color(baseColor(m)).multiplyScalar(.45), { roughness: .6 }), suit = mat(new THREE.Color(TINT[groups.of[m.id]]).multiplyScalar(.42), { roughness: .85 }), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 14), head = new THREE.Group(), arms = []; body.add(head);
  if (m.kind === "Robot") { // rounded torso on tracks
    for (const s of [-1, 1]) { mesh(rbox(.3, .36, .86, .16), M.dark, s * .44, .19, 0, body); const a = new THREE.Group(); a.position.set(s * .62, 1.02, .05); body.add(a); mesh(cap(.09, .42), two, 0, -.26, .08, a).rotation.x = -.35; mesh(new THREE.SphereGeometry(.13, 14, 10), col, 0, -.54, .2, a); arms.push(a); }
    mesh(rbox(1.04, .86, .76, .26), col, 0, .78, 0, body); mesh(rbox(.56, .3, .06, .05), two, 0, .78, .37, body); mesh(new THREE.CylinderGeometry(.11, .14, .22, 14), M.steel, 0, 1.3, 0, body); head.position.y = 1.7;
  } else if (m.kind === "Vehicle") { // low body on four legs
    for (const s of [-1, 1]) for (const f of [-1, 1]) { const a = mesh(cap(.1, .5), two, s * .68, .52, f * .46, body); a.rotation.z = s * .75; mesh(cap(.09, .42), M.steel, s * .92, .3, f * .56, body).rotation.z = -s * .12; }
    mesh(rbox(1.2, .62, 1.16, .3), col, 0, .82, -.06, body); mesh(new THREE.SphereGeometry(.4, 20, 14), two, 0, 1.02, -.62, body); head.position.set(0, 1.36, .22);
  } else { // standing figure
    for (const s of [-1, 1]) { mesh(cap(.11, .56), two, s * .16, .42, 0, body); mesh(rbox(.22, .12, .36, .06), M.dark, s * .16, .06, .05, body); const a = new THREE.Group(); a.position.set(s * .39, 1.34, 0); body.add(a); mesh(cap(.085, .5), suit, s * .03, -.3, 0, a); mesh(new THREE.SphereGeometry(.095, 12, 10), col, s * .03, -.66, .02, a); arms.push(a); }
    mesh(rbox(.72, .78, .42, .2), suit, 0, 1.06, 0, body); mesh(new THREE.CylinderGeometry(.1, .12, .2, 12), col, 0, 1.52, 0, body); head.position.y = 1.9;
  }
  mesh(rbox(1.2, .8, .5, .2), col, 0, 0, 0, head); const s = screen(m, 1.06, head, .262), p = pool(x, z, 2.3, TINT[groups.of[m.id]], .1);
  return { m, root, body, head, arms, s, p, x, z, r: 1.2, reach: 2.5, top: 2.5 * k + .25, spot: [x - 1.25, z + 1.35], turn: 0 };
}
wallCast.forEach((m, i) => exhibits.push(buildWall(m, i))); floorCast.forEach((m, i) => exhibits.push(buildFloor(m, i)));
exhibits.forEach((e, i) => { Object.assign(e, { i, awake: 0, met: false, gx: 0, gy: 0, hot: 0, asked: new Set() }); e.root.traverse(o => { o.userData.e = e; }); });

/* ---- you, the night guard ---- */
const you = { x: 0, z: 5.3, dir: Math.PI, walk: 0, goal: null, root: new THREE.Group() }; scene.add(you.root);
{ const coat = mat("#31507a"), skin = mat("#b98563"), g = you.root; you.legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .11, .46, 0); g.add(l); mesh(new THREE.CapsuleGeometry(.085, .26, 4, 10), M.dark, 0, -.22, 0, l); mesh(rbox(.17, .1, .27, .05), M.dark, 0, -.41, .04, l); return l; });
  mesh(rbox(.5, .58, .33, .15), coat, 0, .74, 0, g); mesh(box(.51, .06, .34), M.brass, 0, .56, 0, g); mesh(new THREE.SphereGeometry(.2, 18, 14), skin, 0, 1.2, 0, g); mesh(new THREE.CylinderGeometry(.24, .2, .14, 20), coat, 0, 1.35, 0, g); mesh(rbox(.3, .03, .18, .015), M.dark, 0, 1.29, .2, g);
  const a = mesh(new THREE.CapsuleGeometry(.07, .28, 4, 10), coat, .29, .8, .16, g); a.rotation.x = -1.2; const b = mesh(new THREE.CylinderGeometry(.07, .05, .26, 12), M.steel, .29, .86, .42, g); b.rotation.x = Math.PI / 2; const lens = new THREE.Mesh(new THREE.CircleGeometry(.065, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.7) })); lens.position.set(.29, .86, .56); g.add(lens);
  mesh(new THREE.CapsuleGeometry(.07, .3, 4, 10), coat, -.3, .7, 0, g); }

/* ---- talking ---- */
let talking = null, ended = false, morning = 0;
const button = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = fn; return b; };
const count = () => exhibits.filter(e => e.met).length, showMet = () => { $("met").textContent = `${count()} of ${exhibits.length} met`; };
const sound = makeSound(), side = x => clamp((x - you.x) / 7, -.8, .8);
function say(line) { $("t-line").textContent = line; if (talking) sound.say(talking.m, line, side(talking.x)); }
function talk(e) {
  talking = e; you.goal = null; you.then = null; e.met = true; showMet(); $("talk").hidden = false; $("tip").hidden = true; $("hint").style.opacity = 0;
  $("talk").style.setProperty("--c", `var(--k${groups.of[e.m.id]})`); $("t-name").textContent = e.m.name; $("t-from").textContent = `${e.m.from}, ${e.m.year}`; say(e.m.talk[0]);
  const list = $("t-ask"); list.replaceChildren(...ASK.map((q, i) => { const b = button(q, () => { sound.click(.5); say(e.m.talk[i + 1]); e.asked.add(i); b.className = "done"; }); if (e.asked.has(i)) b.className = "done"; return b; }));
  const full = document.createElement("a"); full.href = "../#" + e.m.id; full.textContent = "Read their entry"; list.append(full, button("Goodbye", bye)); $("t-name").focus({ preventScroll: true }); you.dir = Math.atan2(e.x - you.x, e.z - you.z);
}
function bye() {
  if (!talking) return; talking = null; sound.bye(); $("talk").hidden = true; document.activeElement?.blur();
  if (!ended && count() === exhibits.length) { ended = true; sound.morning(); $("hint").textContent = "You have met everyone. The sun is coming up, and they are all watching you."; $("hint").style.opacity = 1; setTimeout(() => { $("hint").style.opacity = 0; }, 9000); }
}
const visit = e => { bye(); [you.x, you.z] = e.spot; you.goal = null; look.set(you.x, .8, you.z); talk(e); };
const approach = e => { if (Math.hypot(e.x - you.x, e.z - you.z) < e.reach) return talk(e); you.goal = [...e.spot]; you.then = e; you.stuck = 0; };
$("l-items").append(...exhibits.map(e => { const b = button("", () => { $("list").close(); visit(e); }), n = document.createElement("b"), s = document.createElement("span"); n.textContent = e.m.name; s.textContent = e.m.from; b.append(n, s); return b; }));
$("listBtn").onclick = () => { bye(); [...$("l-items").children].forEach((b, i) => { b.lastChild.textContent = exhibits[i].m.from + (exhibits[i].met ? ", met" : ""); }); $("list").showModal(); }; $("listX").onclick = () => $("list").close();
$("tip").onclick = () => near && talk(near);
const savedSound = (() => { try { return localStorage.getItem("museum-sound"); } catch { return null; } })();
$("sound").checked = savedSound !== "off"; sound.toggle($("sound").checked);
$("sound").onchange = e => { sound.start(); sound.toggle(e.target.checked); try { localStorage.setItem("museum-sound", e.target.checked ? "on" : "off"); } catch {} };
for (const n of ["pointerup", "keydown"]) addEventListener(n, () => { if (sound.on) sound.start(); }, { capture: true });
document.addEventListener("visibilitychange", () => sound.pause(document.hidden));
$("pixel").onchange = e => { pixel = e.target.checked; resize(); };

/* ---- input: keys, or point at where to go ---- */
const keys = new Set(), MOVE = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
addEventListener("keydown", e => { if ($("list").open || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === "escape") return bye(); if (talking) return;
  if (MOVE[k]) { e.preventDefault(); keys.add(k); you.goal = null; $("hint").style.opacity = 0; }
  if ((k === " " || k === "enter") && near && !["BUTTON", "A", "INPUT"].includes(e.target.tagName)) { e.preventDefault(); talk(near); } });
addEventListener("keyup", e => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3(); let held = false;
const aim = e => ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
const walkTo = () => { if (ray.ray.intersectPlane(plane, v)) { you.goal = [clamp(v.x, -hw + .5, hw - .5), clamp(v.z, back + .7, 6.6)]; you.then = null; you.stuck = 0; } };
canvas.addEventListener("pointerdown", e => { if (e.button) return; if (talking) bye(); aim(e); const hit = ray.intersectObjects(exhibits.map(x => x.root), true)[0]; $("hint").style.opacity = 0; if (hit) approach(hit.object.userData.e); else { held = true; canvas.setPointerCapture(e.pointerId); walkTo(); } });
canvas.addEventListener("pointermove", e => { if (held) { aim(e); walkTo(); } }); for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { held = false; });

/* ---- each frame ---- */
const look = new THREE.Vector3(0, .8, 4); let time = 0, near = null, tick = 0;
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function free(x, z) { return Math.abs(x) < hw - .45 && z > back + .6 && z < 6.6 && !exhibits.some(e => !e.wall && Math.hypot(e.x - x, e.z - z) < e.r + .25); }
function move(dx, dz) { let d = 0; if (free(you.x + dx, you.z)) { you.x += dx; d += Math.abs(dx); } if (free(you.x, you.z + dz)) { you.z += dz; d += Math.abs(dz); } return d; }
function update(dt) {
  time += dt; const ease = k => 1 - Math.exp(-dt * k);
  let ix = 0, iz = 0; if (!talking) { for (const k of keys) { ix += MOVE[k][0]; iz += MOVE[k][1]; } }
  if (!talking && you.goal && !ix && !iz) { ix = you.goal[0] - you.x; iz = you.goal[1] - you.z; if (Math.hypot(ix, iz) < .12) { you.goal = null; ix = iz = 0; if (you.then) talk(you.then); } }
  const l = Math.hypot(ix, iz); let moved = 0;
  if (l > .01) { const s = Math.min(4.1 * dt, you.goal ? l : 9), ux = ix / l, uz = iz / l; moved = move(ux * s, uz * s); you.dir = turnTo(you.dir, Math.atan2(ux, uz), ease(12));
    if (you.goal && moved < s * .6) { // slide around whatever is in the way
      const e = exhibits.reduce((a, b) => Math.hypot(b.x - you.x, b.z - you.z) < Math.hypot(a.x - you.x, a.z - you.z) ? b : a), cross = ux * (e.z - you.z) - uz * (e.x - you.x) > 0 ? 1 : -1; moved += move(uz * cross * s, -ux * cross * s); you.stuck = (you.stuck || 0) + dt;
      if (you.stuck > 3) { const t = you.then; you.goal = you.then = null; if (t && Math.hypot(t.x - you.x, t.z - you.z) < t.reach) talk(t); } } }
  if (Math.floor((you.walk + moved * 7) / Math.PI) > Math.floor(you.walk / Math.PI)) sound.step(); you.walk += moved * 7; const on = moved > .001 ? 1 : 0; you.sw = lerp(you.sw || 0, on, ease(12)); you.legs[0].rotation.x = Math.sin(you.walk) * .6 * you.sw; you.legs[1].rotation.x = -you.legs[0].rotation.x;
  you.root.position.set(you.x, Math.abs(Math.sin(you.walk)) * .04 * you.sw, you.z); you.root.rotation.y = you.dir;
  const fx = Math.sin(you.dir), fz = Math.cos(you.dir); torch.position.set(you.x + fx * .5, 1.1, you.z + fz * .5); torch.target.position.set(you.x + fx * 4.5, .9, you.z + fz * 4.5); const gapTo = Math.min(...exhibits.map(e => Math.hypot(e.x - you.x, e.z - you.z))); torch.intensity = lerp(torch.intensity, (talking ? 7 : clamp(gapTo * 13 - 12, 9, 60)) * (1 - morning * .8), ease(5));
  morning = lerp(morning, ended ? 1 : 0, ease(.5)); hemi.intensity = .95 + morning * 1.3; moon.intensity = 1.5 + morning * 1.4; moon.color.set("#b9d4ff").lerp(v3.set("#ffd9a6"), morning);
  near = null; let best = 9; tick++;
  for (const e of exhibits) {
    const dx = you.x - e.x, dz = you.z - e.z, d = Math.hypot(dx, dz), lit = d < 7 && (fx * -dx + fz * -dz) / (d || 1) > .9; if (!talking && d < e.reach && d < best) { best = d; near = e; }
    e.awake = lerp(e.awake, ended || d < 4.2 || lit ? 1 : e.met ? .55 : .12, ease(3)); if (e.awake > .7 && !e.up) { e.up = true; if (time > 1 && !ended) sound.wake(e.m, side(e.x)); } else if (e.awake < .6) e.up = false; e.hot = lerp(e.hot, talking === e ? 1 : 0, ease(5));
    let face = 0; if (!e.wall) { face = clamp(Math.atan2(dx, dz), -1, 1); if (d > 6 && !ended) face = 0; e.turn = turnTo(e.turn, face, ease(2.5)); e.body.rotation.y = e.turn * .55; e.head.rotation.y = e.turn * .45; e.head.rotation.x = lerp(.16, -.14, e.awake); const b = still.matches ? 0 : Math.sin(time * 1.6 + e.i * 2); e.head.position.x = 0; e.arms.forEach((a, n) => { a.rotation.x = b * .05 - (talking === e && n ? .9 + Math.sin(time * 5) * .12 : 0) * e.hot; }); e.p.material.opacity = .05 + .2 * e.awake; }
    if (!e.wall) e.root.visible = !(talking?.wall && e.z > talking.z && Math.abs(e.x - talking.x) < 3.4); // clear the view of a portrait
    const seen = e.awake > .2; let tx = clamp(dx / 3.5 - (e.wall ? 0 : Math.sin(e.turn)), -1, 1), ty = e.wall ? clamp(.25 + (4 - d) * .2, 0, .9) : .2; e.gx = lerp(e.gx, seen ? tx : 0, ease(6)); e.gy = lerp(e.gy, seen ? ty : .5, ease(6));
    if (e.l) e.l.intensity = e.awake * 9 + e.hot * 5;
    if ((tick + e.i) % 2 === 0 || !e.drawn) { e.drawn = true; const p = (time + e.i * 1.7) % (4 + e.i % 3), blinks = EYE_BLINKS.has(e.m.eye[0]), blink = blinks && !still.matches && p < .22 ? Math.abs(p - .11) / .11 : 1; drawEye(e.s.cv, e.m.eye, { t: still.matches ? 1 : time, gx: e.gx, gy: e.gy, open: blink * (blinks ? clamp(e.awake * 1.5 - .15, .04, 1) : 1), hot: e.hot }); e.s.tex.needsUpdate = true; e.s.ms.color.setScalar(.16 + .72 * e.awake); }
  }
  const wall = exhibits.filter(e => e.wall).map(e => [Math.hypot(e.x - you.x, e.z - you.z), e.x]).sort((a, b) => a[0] - b[0])[0]; if (wall && tick % 6 === 0) sound.near(clamp(1.2 - wall[0] / 5, 0, 1), side(wall[1]));
  // the camera stays above and behind, and leans in while you talk
  const t = talking, narrow = camera.aspect < .8, far = (narrow ? 13 : 14) - (t ? 4.5 : 0), pitch = t ? .36 : .47; cam.d = lerp(cam.d, far, ease(3)); cam.p = lerp(cam.p, pitch, ease(3)); const edge = Math.max(0, hw - cam.d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * .9);
  v.set(clamp(t ? (you.x + t.x * 2) / 3 : you.x, -edge, edge), t ? (t.wall ? 1.75 : .75) - (narrow ? 1.1 : 0) : 1.75, t ? (you.z + t.z * 2) / 3 + (t.wall ? .8 : .3) : clamp(you.z - 1.3, -3.4, 3.2)); look.lerp(v, still.matches ? 1 : ease(4));
  camera.position.set(look.x, look.y + Math.sin(cam.p) * cam.d, look.z + Math.cos(cam.p) * cam.d); camera.lookAt(look);
  const tip = $("tip"); if (near && !talking && !$("list").open) { v.set(near.x, near.wall ? 1.1 : near.top, near.z + (near.wall ? .3 : 0)).project(camera); const label = "Talk to " + near.m.name.replace(/ \(.*/, ""); if (tip.textContent !== label) tip.textContent = label; tip.hidden = false; const w = tip.offsetWidth; tip.style.transform = `translate(${clamp((v.x * .5 + .5) * innerWidth - w / 2, 8, innerWidth - w - 8)}px,${clamp((-v.y * .5 + .5) * innerHeight - 46, 64, innerHeight - 60)}px)`; } else tip.hidden = true;
}
const v3 = new THREE.Color(), cam = { d: 14, p: .47 }; let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); composer.render(); requestAnimationFrame(frame); }
if (matchMedia("(pointer: coarse)").matches || innerWidth < 560) $("hint").textContent = "Tap the floor to walk. Tap someone to talk.";
resize(); showMet(); const start = exhibits.find(e => "#" + e.m.id === location.hash); if (start) visit(start);
window.WORLD = { sound, you, exhibits, visit, bye, approach, get talking() { return talking; }, get near() { return near; }, step(s) { for (let i = 0; i < s * 30; i++) update(1 / 30); composer.render(); } }; $("fail").hidden = true;
requestAnimationFrame(frame);
