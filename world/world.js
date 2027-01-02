// Walking, talking and the camera. Each place (house, yard, street and so on) has its own file and builds its own scenery and residents.
// Anyone in data/minds.js with `talk` lines lives in their `home`, or else in the house.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { M, TINT, mat, mesh, rbox, screen } from "./kit.js";
import { house } from "./house.js";
import { bunker } from "./bunker.js";
import { cavern } from "./cavern.js";
import { ship } from "./ship.js";
import { net } from "./net.js";
import { square } from "./square.js";
import { island } from "./island.js";
import { lab } from "./lab.js";
import { yard } from "./yard.js";
import { street } from "./street.js";
import { makeSound } from "./sound.js";

const $ = id => document.getElementById(id), { clamp, lerp } = THREE.MathUtils;
const PLACES = { house, yard, street, bunker, cavern, ship, net, square, island, lab }, NAMES = { house: "cosy house", yard: "scrapyard", street: "neon street", bunker: "test bunker", cavern: "server cavern", ship: "spaceship", net: "network", square: "town square", island: "overgrown island", lab: "robot lab" }, homeOf = m => m.home || "house", asked = window.MINDS.find(m => m.talk && "#" + m.id === location.hash), query = new URLSearchParams(location.search), param = query.get("at");
const here = asked ? homeOf(asked) : Object.hasOwn(PLACES, param) ? param : "house", cast = window.MINDS.filter(m => m.talk && homeOf(m) === here), groups = window.CLUSTERS, still = matchMedia("(prefers-reduced-motion: reduce)");
const ASK = ["What would you do in the real world?", "Should people build you?", "What do you want?"];

/* ---- renderer ---- */
const canvas = $("gl"), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 })); // edges are smoothed here, so the canvas itself does not need to
composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .38, .5, .82), bloomSize = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => bloomSize(Math.ceil(w / 2), Math.ceil(h / 2)); composer.addPass(bloom); // glow is soft, so half the detail looks the same
 composer.addPass(new OutputPass());
let sharp = 1.6; try { sharp = clamp(+sessionStorage.getItem("sharp") || 1.6, 1, 1.6); } catch {} // pixels drawn per screen pixel. It steps down if this computer cannot keep up
function resize() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, sharp);
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < .8 ? 50 : 36; camera.updateProjectionMatrix();
}
addEventListener("resize", resize);

/* ---- where we are ---- */
await document.fonts.load("800 40px Archivo").catch(() => {}); // the signs are painted with it
const place = PLACES[here](scene, cast), { exhibits, hw } = place; document.title = "Made Minds: " + "the " + NAMES[here];
const torch = new THREE.SpotLight("#ffe3b0", 60 * place.torch, 11, .48, .6, 1.5); scene.add(torch, torch.target);
let store = {}; try { store = JSON.parse(sessionStorage.getItem("met") || "{}"); } catch {}
exhibits.forEach((e, i) => { Object.assign(e, { i, awake: place.asleep, met: !!store[e.m.id], gx: 0, gy: 0, hot: 0, asked: new Set() }); e.root.traverse(o => { o.userData.e = e; }); });
place.doors.forEach(d => d.root.traverse(o => { o.userData.door = d; }));

/* ---- you: a small robot who wants to meet everyone ---- */
const EYES = ["twin", { c: "#ffe2a0", r: 17, gap: 34, bg: "#1c2529" }];
const you = { x: place.start[0], z: place.start[1], dir: .25, idle: 0, walk: 0, goal: null, gx: 0, root: new THREE.Group(), head: new THREE.Group(), bob: new THREE.Group() }; scene.add(you.root);
{ const g = you.root, coral = mat("#e9684a", { roughness: .5 }), pale = mat("#f1e4cf", { roughness: .6 }), h = you.head, ball = r => new THREE.SphereGeometry(r, 18, 14);
  you.legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .14, .34, 0); g.add(l); mesh(new THREE.CapsuleGeometry(.055, .14, 4, 10), M.steel, 0, -.12, 0, l); mesh(rbox(.2, .13, .3, .06), coral, 0, -.27, .04, l); return l; });
  mesh(rbox(.56, .46, .44, .19), coral, 0, .55, 0, g); mesh(rbox(.3, .2, .05, .02), pale, 0, .55, .21, g); mesh(rbox(.3, .28, .14, .06), pale, 0, .57, -.26, g); // a little backpack
  for (const s of [-1, 1]) { const a = mesh(new THREE.CapsuleGeometry(.05, .2, 4, 10), M.steel, s * .33, .5, .03, g); a.rotation.z = s * .22; mesh(ball(.075), coral, s * .36, .36, .05, g); }
  h.position.y = .84; g.add(h); mesh(rbox(.86, .6, .5, .2), coral, 0, .28, 0, h); you.face = screen(null, .74, h, .257); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.11, .11, .08, 18), pale, s * .45, .28, 0, h).rotation.z = Math.PI / 2;
  you.bob.position.y = .57; h.add(you.bob); mesh(new THREE.CylinderGeometry(.014, .02, .28, 6), M.steel, 0, .14, 0, you.bob); you.tip = new THREE.MeshBasicMaterial(); mesh(ball(.065), you.tip, 0, .31, 0, you.bob).castShadow = false; }

/* ---- what they mutter when nobody is talking to them ---- */
const bubbles = [], words = s => 2.6 + s.length * .055; let nextLine = 1.5;
const topOf = e => e.wall ? 1.95 : Math.min(e.top, 4.6) + .1, onScreen = e => { v.set(e.x, topOf(e), e.z).project(camera); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; };
function mutter(e) {
  if (!e.lines?.length) { const a = [...(e.m.idle || [])]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } if (a.length > 1 && a.at(-1) === e.last) a.unshift(a.pop()); e.lines = a; }
  const line = e.last = e.lines.pop(); if (!line) return; const el = document.createElement("p"); el.textContent = line; el.className = e.wall ? "below" : ""; el.style.setProperty("--c", `var(--k${groups.of[e.m.id]})`); $("chat").append(el); e.saying = true; bubbles.push({ e, el, left: words(line), w: el.offsetWidth, h: el.offsetHeight });
}
function chatter(dt) {
  const quiet = talking || $("list").open || $("keys").open, tip = $("tip").hidden ? null : $("tip").getBoundingClientRect();
  for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.left -= dt; if (quiet || b.e === near || b.left < 0) { bubbles.splice(i, 1); b.e.saying = false; b.el.className += " gone"; setTimeout(() => b.el.remove(), 300); continue; }
    const [x, y] = onScreen(b.e), l = clamp(x - b.w / 2, 8, innerWidth - b.w - 8), t = clamp(b.e.wall ? y + 10 : y - b.h - 10, 60, innerHeight - b.h - 60), hit = tip && l < tip.right + 6 && l + b.w > tip.left - 6 && t < tip.bottom + 6 && t + b.h > tip.top - 6;
    b.x = l; b.y = t; b.el.style.transform = `translate(${l}px,${t}px)`; b.el.style.setProperty("--tail", clamp(x - l, 16, b.w - 16) + "px"); const over = bubbles.some((o, n) => n > i && o.shown && l < o.x + o.w + 4 && o.x < l + b.w + 4 && t < o.y + o.h + 4 && o.y < t + b.h + 4); b.shown = !(hit || over || x < -20 || x > innerWidth + 20); b.el.style.opacity = b.shown ? 1 : 0; }
  if (quiet) { nextLine = 1.2; return; } if ((nextLine -= dt) > 0) return; nextLine = .8 + Math.random() * 1.8;
  const room = innerWidth < 700 ? 1 : 3; if (bubbles.length >= room) return;
  const able = exhibits.filter(e => { if (e === near || e.saying || e.root.visible === false || e === exhibits.lastTalk) return false; const [x, y] = onScreen(e); return x > 40 && x < innerWidth - 40 && y > 30 && y < innerHeight - 80 && bubbles.every(b => Math.abs(b.x + b.w / 2 - x) > 290 || Math.abs(b.y + b.h - y) > 120); });
  const e = able[Math.floor(Math.random() * able.length)]; if (e) { exhibits.lastTalk = exhibits.length > 2 ? e : null; mutter(e); }
}

/* ---- talking ---- */
let talking = null, ended = exhibits.every(e => e.met), morning = ended ? 1 : 0;
{ const d = place.doors.find(d => d.to === query.get("from")); if (d) for (const a of [0, .5, -.5, 1, -1]) { const t = Math.atan2(-d.x, 3 - d.z) + a, x = d.x + Math.sin(t) * 2, z = d.z + Math.cos(t) * 2; if (place.free(x, z)) { you.x = x; you.z = z; break; } } } // come in by the door you used
const button = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = fn; return b; };
const count = () => exhibits.filter(e => e.met).length, showMet = () => { $("met").textContent = `${count()} of ${exhibits.length} met`; };
const sound = makeSound({ tune: place.tune, major: ended }), side = x => clamp((x - you.x) / 7, -.8, .8);
function say(line) { $("t-line").textContent = line; if (talking) sound.say(talking.m, line, side(talking.x)); }
function talk(e) {
  talking = e; you.goal = null; you.then = null; e.met = true; store[e.m.id] = 1; try { sessionStorage.setItem("met", JSON.stringify(store)); } catch {} showMet(); $("talk").hidden = false; $("tip").hidden = true; $("hint").style.opacity = 0;
  $("talk").style.setProperty("--c", `var(--k${groups.of[e.m.id]})`); $("t-name").textContent = e.m.name; $("t-from").textContent = `${e.m.from}, ${e.m.year}`; say(e.m.talk[0]);
  $("t-intro").hidden = false; $("t-real").hidden = !!e.m.mute; $("t-who").textContent = e.m.who; $("t-quote").hidden = !e.m.quote; $("t-quote").textContent = e.m.quote ? `\u201c${e.m.quote}\u201d` : ""; $("t-famous").textContent = e.m.famous ? "Best known for: " + e.m.famous.replace(/^[A-Z](?![A-Z])/, c => c.toLowerCase()) : ""; $("t-real").href = "https://en.wikiquote.org/wiki/Special:Search?search=" + encodeURIComponent(e.m.from); $("talk").scrollTop = 0;
  const list = $("t-ask"); list.replaceChildren(...ASK.map((q, i) => { const b = button(q, () => { sound.click(.5); $("t-intro").hidden = true; say(e.m.talk[i + 1]); e.asked.add(i); b.className = "done"; }); if (e.asked.has(i)) b.className = "done"; return b; }));
  const full = document.createElement("a"); full.href = "../#" + e.m.id; full.textContent = "Read their entry"; list.append(full, button("Goodbye", bye)); [...list.children].forEach((b, i) => { const k = document.createElement("kbd"); k.textContent = i + 1; b.prepend(k); }); $("t-name").focus({ preventScroll: true }); you.dir = Math.atan2(e.x - you.x, e.z - you.z);
}
function bye() {
  if (!talking) return; talking = null; sound.bye(); $("talk").hidden = true; document.activeElement?.blur();
  if (!ended && count() === exhibits.length) { ended = true; sound.morning(); $("hint").textContent = place.done; $("hint").style.opacity = 1; setTimeout(() => { $("hint").style.opacity = 0; }, 9000); }
}
const spotOf = e => e.spot || (() => { // beside them, towards the front where there is room
  const d = e.r + .75; for (const a of [.75, -.75, .2, -.2, 1.4, -1.4, 2.4, -2.4, 3.1]) { const s = [e.x - Math.sin(a) * d, e.z + Math.cos(a) * d]; if (free(...s)) return s; } return [e.x, e.z + d]; })();
const travel = d => { sound.door(); document.body.classList.add("leaving"); setTimeout(() => { location.href = "?at=" + d.to + "&from=" + here; }, 450); };
const visit = e => { bye(); [you.x, you.z] = spotOf(e); you.goal = null; look.set(you.x, .8, you.z); talk(e); };
const approach = e => { if (Math.hypot(e.x - you.x, e.z - you.z) < e.reach) return talk(e); you.goal = [...spotOf(e)]; you.then = e; you.stuck = 0; };
$("l-items").append(...exhibits.map(e => { const b = button("", () => { $("list").close(); visit(e); }), n = document.createElement("b"), s = document.createElement("span"); n.textContent = e.m.name; s.textContent = e.m.from; b.append(n, s); return b; }));
for (const k in PLACES) if (k !== here) $("l-items").append((() => { const b = button("", () => travel({ to: k })), n = document.createElement("b"); const all = window.MINDS.filter(m => m.talk && homeOf(m) === k), s = document.createElement("span"); n.textContent = "Go to the " + NAMES[k]; s.textContent = `${all.filter(m => store[m.id]).length} of ${all.length} met`; const key = document.createElement("kbd"); key.textContent = (Object.keys(PLACES).indexOf(k) + 1) % 10; n.prepend(key); b.append(n, s); b.dataset.place = k; return b; })());
$("listBtn").onclick = () => { bye(); [...$("l-items").children].slice(0, exhibits.length).forEach((b, i) => { b.lastChild.textContent = exhibits[i].m.from + (exhibits[i].met ? ", met" : ""); }); $("list").showModal(); }; $("listX").onclick = () => $("list").close();
$("keysBtn").onclick = () => $("keys").showModal(); $("keysX").onclick = () => $("keys").close();
const jump = k => { if (k !== here) return travel({ to: k }); [you.x, you.z] = place.start; you.goal = you.then = you.path = null; look.set(you.x, .8, you.z); };
addEventListener("pageshow", () => document.body.classList.remove("leaving")); // the Back button can bring the page back mid-fade
const use = n => n.to ? travel(n) : talk(n); $("tip").onclick = () => near && use(near);
const savedSound = (() => { try { return localStorage.getItem("museum-sound"); } catch { return null; } })();
$("sound").checked = savedSound !== "off"; sound.toggle($("sound").checked);
$("sound").onchange = e => { sound.start(); sound.toggle(e.target.checked); try { localStorage.setItem("museum-sound", e.target.checked ? "on" : "off"); } catch {} };
for (const n of ["pointerup", "keydown"]) addEventListener(n, () => { if (sound.on) sound.start(); }, { capture: true });
document.addEventListener("visibilitychange", () => sound.pause(document.hidden));

/* ---- input: keys, or point at where to go ---- */
const keys = new Set(), MOVE = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
addEventListener("keydown", e => { if (e.key === "?" && !$("list").open && !$("keys").open) return $("keys").showModal(); if ($("list").open || $("keys").open || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === "escape") return bye(); if (/^\d$/.test(k) && !e.repeat) { if (talking) $("t-ask").children[k - 1]?.click(); else { const to = Object.keys(PLACES)[(+k || 10) - 1]; if (to) jump(to); } return; } if (talking) return;
  if (MOVE[k]) { e.preventDefault(); keys.add(k); you.goal = null; $("hint").style.opacity = 0; }
  if ((k === " " || k === "enter") && near && !["BUTTON", "A", "INPUT"].includes(e.target.tagName)) { e.preventDefault(); use(near); } });
addEventListener("keyup", e => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3(); let held = false;
const aim = e => ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
const walkTo = () => { if (ray.ray.intersectPlane(plane, v)) { you.goal = place.nearest ? place.nearest(v.x, v.z) : [clamp(v.x, -hw + .5, hw - .5), clamp(v.z, -5.8, 6.5)]; you.then = null; you.stuck = 0; } };
canvas.addEventListener("pointerdown", e => { if (e.button) return; if (talking) bye(); aim(e); const hit = ray.intersectObjects([...exhibits, ...place.doors].map(x => x.root), true).find(h => h.object.visible), door = hit?.object.userData.door; $("hint").style.opacity = 0; if (door) { you.goal = [door.x, door.z]; you.then = door; you.stuck = 0; } else if (hit) approach(hit.object.userData.e); else { held = true; canvas.setPointerCapture(e.pointerId); walkTo(); } });
canvas.addEventListener("pointermove", e => { if (held) { aim(e); walkTo(); } }); for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { held = false; });

/* ---- each frame ---- */
const look = new THREE.Vector3(you.x, .8, you.z); let time = 0, near = null, tick = 0;
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function free(x, z) { return place.free(x, z) && !exhibits.some(e => !e.wall && Math.hypot(e.x - x, e.z - z) < e.r + .25); }
function move(dx, dz) { let d = 0; if (!free(you.x, you.z) && place.free(you.x + dx, you.z + dz)) { you.x += dx; you.z += dz; return Math.hypot(dx, dz); } // standing in someone: step out
  if (free(you.x + dx, you.z)) { you.x += dx; d += Math.abs(dx); } if (free(you.x, you.z + dz)) { you.z += dz; d += Math.abs(dz); }
  if (!d) for (const a of [.5, -.5, 1, -1, 1.4, -1.4]) { const c = Math.cos(a), n = Math.sin(a), x = you.x + dx * c - dz * n, z = you.z + dx * n + dz * c; if (free(x, z)) { you.x = x; you.z = z; return Math.hypot(dx, dz); } } // caught on a corner: slide round it
  return d; }
function sees(ax, az, bx, bz, step = .1) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / step); for (let i = 1; i <= n; i++) if (!free(lerp(ax, bx, i / n), lerp(az, bz, i / n))) return false; return true; }
function route(gx, gz) { // flood outwards over a coarse grid, then cut the corners
  const C = .35, first = [you.x, you.z, null], seen = new Set(["0,0"]), queue = [[0, 0, first]]; let best = first, bd = Math.hypot(gx - you.x, gz - you.z);
  for (let q = 0; q < queue.length && q < 6000; q++) { const [i, k, from] = queue[q];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const id = (i + a) + "," + (k + b), x = you.x + (i + a) * C, z = you.z + (k + b) * C; if (seen.has(id)) continue; if (!free(x, z)) { seen.add(id); continue; } if (!sees(from[0], from[1], x, z, .18)) continue; seen.add(id); const n = [x, z, from], d = Math.hypot(gx - x, gz - z); if (d < bd) { bd = d; best = n; } queue.push([i + a, k + b, n]); }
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
  you.walk += moved * 7; const on = moved > .001 ? 1 : 0; you.sw = lerp(you.sw || 0, on, ease(12)); you.legs[0].rotation.x = Math.sin(you.walk) * .6 * you.sw; you.legs[1].rotation.x = -you.legs[0].rotation.x;
  you.root.position.set(you.x, Math.abs(Math.sin(you.walk)) * .04 * you.sw, you.z); you.root.rotation.y = you.dir;
  you.idle = moved > .001 || talking || near ? 0 : you.idle + dt; if (you.idle > 2.5) you.dir = turnTo(you.dir, .25, ease(3)); // left alone, you turn round and look out at the player
  { const n = talking || near, a = n ? Math.atan2(n.x - you.x, n.z - you.z) - you.dir : 0, p = time % 4.3, k = ease(6); you.gx = lerp(you.gx, n ? clamp(Math.sin(a) * 1.4, -1, 1) : 0, k); you.head.rotation.y = lerp(you.head.rotation.y, n ? clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.7, .7) : 0, k); you.head.rotation.z = lerp(you.head.rotation.z, talking ? .14 : 0, k); // a curious tilt
    you.tip.color.set(n?.m ? TINT[groups.of[n.m.id]] : "#ffd98a").multiplyScalar(n ? 2.2 : 1.3); you.bob.rotation.x = -.12 * you.sw + (still.matches ? 0 : Math.sin(time * 7) * .1 * you.sw);
    if (tick % 2 === 0) { drawEye(you.face.cv, EYES, { t: still.matches ? 1 : time, gx: you.gx, gy: -.15, open: !still.matches && p < .2 ? Math.abs(p - .1) / .1 : 1, hot: 0 }); you.face.tex.needsUpdate = true; } }
  const fx = Math.sin(you.dir), fz = Math.cos(you.dir); torch.position.set(you.x + fx * .5, 1.1, you.z + fz * .5); torch.target.position.set(you.x + fx * 4.5, .9, you.z + fz * 4.5); const gapTo = Math.min(...exhibits.map(e => Math.hypot(e.x - you.x, e.z - you.z))); torch.intensity = lerp(torch.intensity, (talking ? 7 : clamp(gapTo * 13 - 12, 9, 60)) * (1 - morning * .8) * place.torch, ease(5));
  morning = lerp(morning, ended ? 1 : 0, ease(.5)); place.update(dt, { time, morning, ended, you, talking, then: you.then, still: still.matches, free, sound, side });
  near = null; let best = 9; tick++; for (const d of place.doors) { const q = Math.hypot(d.x - you.x, d.z - you.z); if (!talking && q < 1.7) { near = d; best = q; } }
  for (const e of exhibits) {
    const dx = you.x - e.x, dz = you.z - e.z, d = Math.hypot(dx, dz), lit = d < 7 && (fx * -dx + fz * -dz) / (d || 1) > .9; if (!talking && d < e.reach && d < best) { best = d; near = e; }
    e.awake = lerp(e.awake, ended || d < 4.2 || lit || e.saying ? 1 : e.met ? Math.max(.55, place.asleep) : place.asleep, ease(3)); if (e.awake > .7 && !e.up) { e.up = true; if (time > 1 && !ended && !e.saying) sound.wake(e.m, side(e.x)); } else if (e.awake < .6) e.up = false; e.hot = lerp(e.hot, talking === e ? 1 : 0, ease(5));
    let face = 0; if (!e.wall) { face = e.fixed ? 0 : e.heading != null ? e.heading : clamp(Math.atan2(dx, dz), -1, 1); if (e.heading == null && d > 6 && !ended) face = 0; e.turn = turnTo(e.turn, face, ease(e.heading != null ? 5 : 2.5)); const split = e.heading != null ? 1 : .55; e.split = lerp(e.split ?? split, split, ease(4)); e.body.rotation.y = e.turn * e.split; e.head.rotation.y = e.turn * (1 - e.split); e.nod = lerp(e.nod || 0, e.saying && !still.matches ? 1 : 0, ease(6)); e.head.rotation.x = lerp(.16, -.14, e.awake) + Math.sin(time * 9) * .05 * e.nod; const b = still.matches ? 0 : Math.sin(time * 1.6 + e.i * 2); e.arms.forEach((a, n) => { a.rotation.x = b * .05 - (talking === e && n ? .9 + Math.sin(time * 5) * .12 : 0) * e.hot; }); if (e.p) e.p.material.opacity = .05 + .2 * e.awake; if (e.heading != null || e.stride) { e.legs.forEach((l, n) => { l.rotation.x = Math.sin((e.stride || 0) + n * Math.PI) * .45 * (e.pace || 0); }); } }
    if (!e.wall) e.root.visible = !(talking && talking !== e && e.z > talking.z + .8 && Math.abs(e.x - talking.x) < (talking.wall ? 3.4 : 2.6)); // clear the view of whoever is talking
    const seen = e.awake > .2; let tx = clamp(dx / 3.5 - (e.wall ? 0 : Math.sin(e.turn)), -1, 1), ty = e.wall ? clamp(.25 + (4 - d) * .2, 0, .9) : .2; e.gx = lerp(e.gx, seen ? tx : 0, ease(6)); e.gy = lerp(e.gy, seen ? ty : .5, ease(6));
    if (e.l) e.l.intensity = e.awake * 9 + e.hot * 5;
    if ((tick + e.i) % 2 === 0 || !e.drawn) { e.drawn = true; const p = (time + e.i * 1.7) % (4 + e.i % 3), blinks = EYE_BLINKS.has(e.m.eye[0]), blink = blinks && !still.matches && p < .22 ? Math.abs(p - .11) / .11 : 1; drawEye(e.s.cv, e.m.eye, { t: still.matches ? 1 : time, gx: e.gx, gy: e.gy, open: blink * (blinks ? clamp(e.awake * 1.5 - .15, .04, 1) : 1), hot: e.hot }); e.s.tex.needsUpdate = true; e.s.ms.color.setScalar(.16 + .72 * e.awake); }
  }
  const wall = exhibits.filter(e => e.wall).map(e => [Math.hypot(e.x - you.x, e.z - you.z), e.x]).sort((a, b) => a[0] - b[0])[0]; if (wall && tick % 6 === 0) sound.near(clamp(1.2 - wall[0] / 5, 0, 1), side(wall[1]));
  // the camera stays above and behind, and leans in while you talk
  const t = talking, narrow = camera.aspect < .8, tall = t && !t.wall ? Math.max(0, t.top - 3) : 0, far = (narrow ? 13 : 14) + (t ? 0 : place.far || 0) - (t ? 4.5 : 0) + tall * 2.2 + (t?.back || 0), pitch = t ? .36 : place.pitch; cam.d = lerp(cam.d, far, ease(3)); cam.p = lerp(cam.p, pitch, ease(3)); const edge = Math.max(0, hw - cam.d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * .9);
  v.set(clamp(t ? (you.x + t.x * 2) / 3 : you.x, -edge, edge), t ? (t.wall ? t.look || 1.75 : .75 + tall * .45) - (narrow ? t.wall ? 1.1 : 1.65 + Math.max(0, 2.55 - t.top) * .7 : 0) : 1.75, t ? (you.z + t.z * 2) / 3 + (t.wall ? .8 : .3) : clamp(you.z - 1.3, ...place.camZ)); look.lerp(v, still.matches ? 1 : ease(t ? 4 : 9)); // close behind while walking, gentle while talking
  camera.position.set(look.x, look.y + Math.sin(cam.p) * cam.d, look.z + Math.cos(cam.p) * cam.d); camera.lookAt(look);
  const tip = $("tip"); if (near && !talking && !$("list").open) { v.set(near.x, near.wall ? 1.1 : Math.min(near.top, 4), near.z + (near.wall ? .3 : 0)).project(camera); if (tip.of !== near) { tip.of = near; tip.className = near.m ? "card" : ""; if (near.m) { tip.style.setProperty("--c", `var(--k${groups.of[near.m.id]})`); tip.replaceChildren(...[["b", near.m.name], ["small", `${near.m.from}, ${near.m.year}`], ["span", near.m.who], ["i", "Talk"]].map(([t, x]) => { const n = document.createElement(t); n.textContent = x; return n; })); } else tip.textContent = near.label; } tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${clamp((v.x * .5 + .5) * innerWidth - w / 2, 8, innerWidth - w - 8)}px,${clamp((-v.y * .5 + .5) * innerHeight - h - 6, 64, innerHeight - h - 20)}px)`; } else tip.hidden = true;
  chatter(dt);
}
const cam = { d: 14, p: place.pitch }; let last = performance.now();
let slow = 0, seenFrames = 0;
function pace(ms) { // a steady run of late frames means the picture is too big for this computer
  if (++seenFrames < 90 || ms > 120) return; slow = lerp(slow || ms, ms, .04); if (slow < 17.8 || sharp <= 1) return;
  sharp = Math.max(1, Math.min(sharp, devicePixelRatio || 1) - .2); slow = seenFrames = 0; resize(); try { sessionStorage.setItem("sharp", sharp); } catch {}
}
function frame(now) { requestAnimationFrame(frame); pace(now - last); const dt = clamp((now - last) / 1000, 0, .05); last = now; update(dt); composer.render(); } // the first frame can be stamped before `last`, so never let time run backwards
if (matchMedia("(pointer: coarse)").matches || innerWidth < 560) $("hint").textContent = "Tap the floor to walk. Tap someone to talk.";
resize(); showMet(); const start = exhibits.find(e => "#" + e.m.id === location.hash); if (start) visit(start);
addEventListener("hashchange", () => location.reload());
window.WORLD = { renderer, composer, scene, camera, bubbles, route, here, place, free, sound, you, exhibits, visit, bye, approach, get talking() { return talking; }, get near() { return near; }, step(s) { for (let i = 0; i < s * 30; i++) update(1 / 30); composer.render(); } }; $("fail").hidden = true;
requestAnimationFrame(frame);
