// Walking, talking and the camera. Each place (museum.js, yard.js) builds its own scenery and residents.
// Anyone in data/minds.js with `talk` lines lives somewhere: in their `home`, or else in the museum.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { M, box, mat, mesh, rbox } from "./kit.js";
import { museum } from "./museum.js";
import { yard } from "./yard.js";
import { makeSound } from "./sound.js";

const $ = id => document.getElementById(id), { clamp, lerp } = THREE.MathUtils;
const PLACES = { museum, yard }, NAMES = { museum: "Night museum", yard: "Scrapyard" }, homeOf = m => m.home || "museum", asked = window.MINDS.find(m => m.talk && "#" + m.id === location.hash), param = new URLSearchParams(location.search).get("at");
const here = asked ? homeOf(asked) : PLACES[param] ? param : "museum", cast = window.MINDS.filter(m => m.talk && homeOf(m) === here), groups = window.CLUSTERS, still = matchMedia("(prefers-reduced-motion: reduce)");
const ASK = ["What would you do in our world?", "Should we build you?", "What do you want?"];

/* ---- renderer ---- */
const canvas = $("gl"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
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

/* ---- where we are ---- */
await document.fonts.load("800 40px Archivo").catch(() => {}); // the signs are painted with it
const place = PLACES[here](scene, cast), { exhibits, hw } = place; document.title = "Made Minds: " + (here === "yard" ? "the scrapyard" : "the night museum");
const torch = new THREE.SpotLight("#ffe3b0", 60 * place.torch, 11, .48, .6, 1.5); scene.add(torch, torch.target);
let store = {}; try { store = JSON.parse(sessionStorage.getItem("met") || "{}"); } catch {}
exhibits.forEach((e, i) => { Object.assign(e, { i, awake: place.asleep, met: !!store[e.m.id], gx: 0, gy: 0, hot: 0, asked: new Set() }); e.root.traverse(o => { o.userData.e = e; }); });
place.doors.forEach(d => d.root.traverse(o => { o.userData.door = d; }));

/* ---- you, the night guard ---- */
const you = { x: place.start[0], z: place.start[1], dir: Math.PI, walk: 0, goal: null, root: new THREE.Group() }; scene.add(you.root);
{ const coat = mat("#31507a"), skin = mat("#b98563"), g = you.root; you.legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .11, .46, 0); g.add(l); mesh(new THREE.CapsuleGeometry(.085, .26, 4, 10), M.dark, 0, -.22, 0, l); mesh(rbox(.17, .1, .27, .05), M.dark, 0, -.41, .04, l); return l; });
  mesh(rbox(.5, .58, .33, .15), coat, 0, .74, 0, g); mesh(box(.51, .06, .34), M.brass, 0, .56, 0, g); mesh(new THREE.SphereGeometry(.2, 18, 14), skin, 0, 1.2, 0, g); mesh(new THREE.CylinderGeometry(.24, .2, .14, 20), coat, 0, 1.35, 0, g); mesh(rbox(.3, .03, .18, .015), M.dark, 0, 1.29, .2, g);
  const a = mesh(new THREE.CapsuleGeometry(.07, .28, 4, 10), coat, .29, .8, .16, g); a.rotation.x = -1.2; const b = mesh(new THREE.CylinderGeometry(.07, .05, .26, 12), M.steel, .29, .86, .42, g); b.rotation.x = Math.PI / 2; const lens = new THREE.Mesh(new THREE.CircleGeometry(.065, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.7) })); lens.position.set(.29, .86, .56); g.add(lens);
  mesh(new THREE.CapsuleGeometry(.07, .3, 4, 10), coat, -.3, .7, 0, g); }

/* ---- talking ---- */
let talking = null, ended = exhibits.every(e => e.met), morning = ended ? 1 : 0;
const button = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = fn; return b; };
const count = () => exhibits.filter(e => e.met).length, showMet = () => { $("met").textContent = `${count()} of ${exhibits.length} met`; };
const sound = makeSound({ tune: place.tune, major: ended }), side = x => clamp((x - you.x) / 7, -.8, .8);
function say(line) { $("t-line").textContent = line; if (talking) sound.say(talking.m, line, side(talking.x)); }
function talk(e) {
  talking = e; you.goal = null; you.then = null; e.met = true; store[e.m.id] = 1; try { sessionStorage.setItem("met", JSON.stringify(store)); } catch {} showMet(); $("talk").hidden = false; $("tip").hidden = true; $("hint").style.opacity = 0;
  $("talk").style.setProperty("--c", `var(--k${groups.of[e.m.id]})`); $("t-name").textContent = e.m.name; $("t-from").textContent = `${e.m.from}, ${e.m.year}`; say(e.m.talk[0]);
  const list = $("t-ask"); list.replaceChildren(...ASK.map((q, i) => { const b = button(q, () => { sound.click(.5); say(e.m.talk[i + 1]); e.asked.add(i); b.className = "done"; }); if (e.asked.has(i)) b.className = "done"; return b; }));
  const full = document.createElement("a"); full.href = "../#" + e.m.id; full.textContent = "Read their entry"; list.append(full, button("Goodbye", bye)); $("t-name").focus({ preventScroll: true }); you.dir = Math.atan2(e.x - you.x, e.z - you.z);
}
function bye() {
  if (!talking) return; talking = null; sound.bye(); $("talk").hidden = true; document.activeElement?.blur();
  if (!ended && count() === exhibits.length) { ended = true; sound.morning(); $("hint").textContent = place.done; $("hint").style.opacity = 1; setTimeout(() => { $("hint").style.opacity = 0; }, 9000); }
}
const spotOf = e => e.spot || (() => { // beside them, towards the front where there is room
  const d = e.r + .75; for (const a of [.75, -.75, .2, -.2, 1.4, -1.4, 2.4, -2.4, 3.1]) { const s = [e.x - Math.sin(a) * d, e.z + Math.cos(a) * d]; if (free(...s)) return s; } return [e.x, e.z + d]; })();
const travel = d => { sound.door(); document.body.classList.add("leaving"); setTimeout(() => { location.href = "?at=" + d.to; }, 450); };
const visit = e => { bye(); [you.x, you.z] = spotOf(e); you.goal = null; look.set(you.x, .8, you.z); talk(e); };
const approach = e => { if (Math.hypot(e.x - you.x, e.z - you.z) < e.reach) return talk(e); you.goal = [...spotOf(e)]; you.then = e; you.stuck = 0; };
$("l-items").append(...exhibits.map(e => { const b = button("", () => { $("list").close(); visit(e); }), n = document.createElement("b"), s = document.createElement("span"); n.textContent = e.m.name; s.textContent = e.m.from; b.append(n, s); return b; }));
for (const k in PLACES) if (k !== here) $("l-items").append((() => { const b = button("", () => travel({ to: k })), n = document.createElement("b"); n.textContent = "Go to the " + NAMES[k].toLowerCase(); b.append(n); b.dataset.place = k; return b; })());
$("listBtn").onclick = () => { bye(); [...$("l-items").children].slice(0, exhibits.length).forEach((b, i) => { b.lastChild.textContent = exhibits[i].m.from + (exhibits[i].met ? ", met" : ""); }); $("list").showModal(); }; $("listX").onclick = () => $("list").close();
const use = n => n.to ? travel(n) : talk(n); $("tip").onclick = () => near && use(near);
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
  if ((k === " " || k === "enter") && near && !["BUTTON", "A", "INPUT"].includes(e.target.tagName)) { e.preventDefault(); use(near); } });
addEventListener("keyup", e => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3(); let held = false;
const aim = e => ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
const walkTo = () => { if (ray.ray.intersectPlane(plane, v)) { you.goal = place.nearest ? place.nearest(v.x, v.z) : [clamp(v.x, -hw + .5, hw - .5), clamp(v.z, -5.8, 6.5)]; you.then = null; you.stuck = 0; } };
canvas.addEventListener("pointerdown", e => { if (e.button) return; if (talking) bye(); aim(e); const hit = ray.intersectObjects([...exhibits, ...place.doors].map(x => x.root), true).find(h => h.object.visible), door = hit?.object.userData.door; $("hint").style.opacity = 0; if (door) { you.goal = [door.x, door.z]; you.then = door; you.stuck = 0; } else if (hit) approach(hit.object.userData.e); else { held = true; canvas.setPointerCapture(e.pointerId); walkTo(); } });
canvas.addEventListener("pointermove", e => { if (held) { aim(e); walkTo(); } }); for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { held = false; });

/* ---- each frame ---- */
const look = new THREE.Vector3(0, .8, 4); let time = 0, near = null, tick = 0;
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function free(x, z) { return place.free(x, z) && !exhibits.some(e => !e.wall && Math.hypot(e.x - x, e.z - z) < e.r + .25); }
function move(dx, dz) { let d = 0; if (!free(you.x, you.z) && place.free(you.x + dx, you.z + dz)) { you.x += dx; you.z += dz; return Math.hypot(dx, dz); } // standing in someone: step out
  if (free(you.x + dx, you.z)) { you.x += dx; d += Math.abs(dx); } if (free(you.x, you.z + dz)) { you.z += dz; d += Math.abs(dz); } return d; }
function sees(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .1); for (let i = 1; i <= n; i++) if (!free(lerp(ax, bx, i / n), lerp(az, bz, i / n))) return false; return true; }
function route(gx, gz) { // flood outwards over a coarse grid, then cut the corners
  const C = .35, first = [you.x, you.z, null], seen = new Set(["0,0"]), queue = [[0, 0, first]]; let best = first, bd = Math.hypot(gx - you.x, gz - you.z);
  for (let q = 0; q < queue.length && q < 6000; q++) { const [i, k, from] = queue[q];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const id = (i + a) + "," + (k + b), x = you.x + (i + a) * C, z = you.z + (k + b) * C; if (seen.has(id) || !sees(from[0], from[1], x, z)) continue; seen.add(id); const n = [x, z, from], d = Math.hypot(gx - x, gz - z); if (d < bd) { bd = d; best = n; } queue.push([i + a, k + b, n]); }
    if (bd < C * .8) break; }
  const all = []; for (let n = best; n[2]; n = n[2]) all.unshift([n[0], n[1]]); const out = []; let at = first;
  while (all.length) { let k = all.length - 1; while (k > 0 && !sees(at[0], at[1], ...all[k])) k--; at = all[k]; out.push(at); all.splice(0, k + 1); } return out;
}
function update(dt) {
  time += dt; const ease = k => 1 - Math.exp(-dt * k);
  let ix = 0, iz = 0; if (!talking) { for (const k of keys) { ix += MOVE[k][0]; iz += MOVE[k][1]; } }
  if (!talking && you.goal && !ix && !iz) { if (you.pathFor !== you.goal) you.path = null; while (you.path?.length && Math.hypot(you.path[0][0] - you.x, you.path[0][1] - you.z) < .12) you.path.shift(); const to = you.path?.length ? you.path[0] : you.goal; ix = to[0] - you.x; iz = to[1] - you.z; if (you.then && !you.then.to && Math.hypot(you.then.x - you.x, you.then.z - you.z) < you.then.r + 1) { ix = iz = 0; you.path = null; } if (Math.hypot(ix, iz) < .12 && !you.path?.length) { const n = you.then; you.goal = you.then = null; ix = iz = 0; if (n) use(n); } }
  const l = Math.hypot(ix, iz); let moved = 0;
  if (l > .01) { const s = Math.min(4.1 * dt, you.goal ? l : 9), ux = ix / l, uz = iz / l; moved = move(ux * s, uz * s); you.dir = turnTo(you.dir, Math.atan2(ux, uz), ease(12));
    if (you.goal && moved < s * .6) { // something is in the way: find a route round it, and look again if it moves
      you.stuck = (you.stuck || 0) + dt; if (!you.path || (you.retry -= dt) < 0) { you.path = route(...you.goal); you.pathFor = you.goal; you.retry = .4; }
      if (you.stuck > 4) { const t = you.then; you.goal = you.then = you.path = null; if (t && Math.hypot(t.x - you.x, t.z - you.z) < (t.reach || 1.6)) use(t); } } }
  if (Math.floor((you.walk + moved * 7) / Math.PI) > Math.floor(you.walk / Math.PI)) sound.step(); you.walk += moved * 7; const on = moved > .001 ? 1 : 0; you.sw = lerp(you.sw || 0, on, ease(12)); you.legs[0].rotation.x = Math.sin(you.walk) * .6 * you.sw; you.legs[1].rotation.x = -you.legs[0].rotation.x;
  you.root.position.set(you.x, Math.abs(Math.sin(you.walk)) * .04 * you.sw, you.z); you.root.rotation.y = you.dir;
  const fx = Math.sin(you.dir), fz = Math.cos(you.dir); torch.position.set(you.x + fx * .5, 1.1, you.z + fz * .5); torch.target.position.set(you.x + fx * 4.5, .9, you.z + fz * 4.5); const gapTo = Math.min(...exhibits.map(e => Math.hypot(e.x - you.x, e.z - you.z))); torch.intensity = lerp(torch.intensity, (talking ? 7 : clamp(gapTo * 13 - 12, 9, 60)) * (1 - morning * .8) * place.torch, ease(5));
  morning = lerp(morning, ended ? 1 : 0, ease(.5)); place.update(dt, { time, morning, ended, you, talking, then: you.then, still: still.matches, free, sound, side });
  near = null; let best = 9; tick++; for (const d of place.doors) { const q = Math.hypot(d.x - you.x, d.z - you.z); if (!talking && q < 1.7) { near = d; best = q; } }
  for (const e of exhibits) {
    const dx = you.x - e.x, dz = you.z - e.z, d = Math.hypot(dx, dz), lit = d < 7 && (fx * -dx + fz * -dz) / (d || 1) > .9; if (!talking && d < e.reach && d < best) { best = d; near = e; }
    e.awake = lerp(e.awake, ended || d < 4.2 || lit ? 1 : e.met ? Math.max(.55, place.asleep) : place.asleep, ease(3)); if (e.awake > .7 && !e.up) { e.up = true; if (time > 1 && !ended) sound.wake(e.m, side(e.x)); } else if (e.awake < .6) e.up = false; e.hot = lerp(e.hot, talking === e ? 1 : 0, ease(5));
    let face = 0; if (!e.wall) { face = e.heading != null ? e.heading : clamp(Math.atan2(dx, dz), -1, 1); if (e.heading == null && d > 6 && !ended) face = 0; e.turn = turnTo(e.turn, face, ease(e.heading != null ? 5 : 2.5)); const split = e.heading != null ? 1 : .55; e.split = lerp(e.split ?? split, split, ease(4)); e.body.rotation.y = e.turn * e.split; e.head.rotation.y = e.turn * (1 - e.split); e.head.rotation.x = lerp(.16, -.14, e.awake); const b = still.matches ? 0 : Math.sin(time * 1.6 + e.i * 2); e.arms.forEach((a, n) => { a.rotation.x = b * .05 - (talking === e && n ? .9 + Math.sin(time * 5) * .12 : 0) * e.hot; }); if (e.p) e.p.material.opacity = .05 + .2 * e.awake; if (e.heading != null || e.stride) { e.legs.forEach((l, n) => { l.rotation.x = Math.sin((e.stride || 0) + n * Math.PI) * .45 * (e.pace || 0); }); } }
    if (!e.wall) e.root.visible = !(talking && talking !== e && e.z > talking.z + .8 && Math.abs(e.x - talking.x) < (talking.wall ? 3.4 : 2.6)); // clear the view of whoever is talking
    const seen = e.awake > .2; let tx = clamp(dx / 3.5 - (e.wall ? 0 : Math.sin(e.turn)), -1, 1), ty = e.wall ? clamp(.25 + (4 - d) * .2, 0, .9) : .2; e.gx = lerp(e.gx, seen ? tx : 0, ease(6)); e.gy = lerp(e.gy, seen ? ty : .5, ease(6));
    if (e.l) e.l.intensity = e.awake * 9 + e.hot * 5;
    if ((tick + e.i) % 2 === 0 || !e.drawn) { e.drawn = true; const p = (time + e.i * 1.7) % (4 + e.i % 3), blinks = EYE_BLINKS.has(e.m.eye[0]), blink = blinks && !still.matches && p < .22 ? Math.abs(p - .11) / .11 : 1; drawEye(e.s.cv, e.m.eye, { t: still.matches ? 1 : time, gx: e.gx, gy: e.gy, open: blink * (blinks ? clamp(e.awake * 1.5 - .15, .04, 1) : 1), hot: e.hot }); e.s.tex.needsUpdate = true; e.s.ms.color.setScalar(.16 + .72 * e.awake); }
  }
  const wall = exhibits.filter(e => e.wall).map(e => [Math.hypot(e.x - you.x, e.z - you.z), e.x]).sort((a, b) => a[0] - b[0])[0]; if (wall && tick % 6 === 0) sound.near(clamp(1.2 - wall[0] / 5, 0, 1), side(wall[1]));
  // the camera stays above and behind, and leans in while you talk
  const t = talking, narrow = camera.aspect < .8, tall = t && !t.wall ? Math.max(0, t.top - 3) : 0, far = (narrow ? 13 : 14) + (t ? 0 : place.far || 0) - (t ? 4.5 : 0) + tall * 2.2, pitch = t ? .36 : place.pitch; cam.d = lerp(cam.d, far, ease(3)); cam.p = lerp(cam.p, pitch, ease(3)); const edge = Math.max(0, hw - cam.d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * .9);
  v.set(clamp(t ? (you.x + t.x * 2) / 3 : you.x, -edge, edge), t ? (t.wall ? 1.75 : .75 + tall * .45) - (narrow ? 1.1 : 0) : 1.75, t ? (you.z + t.z * 2) / 3 + (t.wall ? .8 : .3) : clamp(you.z - 1.3, ...place.camZ)); look.lerp(v, still.matches ? 1 : ease(4));
  camera.position.set(look.x, look.y + Math.sin(cam.p) * cam.d, look.z + Math.cos(cam.p) * cam.d); camera.lookAt(look);
  const tip = $("tip"); if (near && !talking && !$("list").open) { v.set(near.x, near.wall ? 1.1 : Math.min(near.top, 4), near.z + (near.wall ? .3 : 0)).project(camera); const label = near.label || "Talk to " + near.m.name.replace(/ \(.*/, ""); if (tip.textContent !== label) tip.textContent = label; tip.hidden = false; const w = tip.offsetWidth; tip.style.transform = `translate(${clamp((v.x * .5 + .5) * innerWidth - w / 2, 8, innerWidth - w - 8)}px,${clamp((-v.y * .5 + .5) * innerHeight - 46, 64, innerHeight - 60)}px)`; } else tip.hidden = true;
}
const cam = { d: 14, p: place.pitch }; let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); composer.render(); requestAnimationFrame(frame); }
if (matchMedia("(pointer: coarse)").matches || innerWidth < 560) $("hint").textContent = "Tap the floor to walk. Tap someone to talk.";
resize(); showMet(); const start = exhibits.find(e => "#" + e.m.id === location.hash); if (start) visit(start);
window.WORLD = { route, here, place, free, sound, you, exhibits, visit, bye, approach, get talking() { return talking; }, get near() { return near; }, step(s) { for (let i = 0; i < s * 30; i++) update(1 / 30); composer.render(); } }; $("fail").hidden = true;
requestAnimationFrame(frame);
