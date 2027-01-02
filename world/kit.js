// Shared building blocks: shapes, materials, screens and bodies. Used by every place.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
export const mesh = (geo, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
export const rbox = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function paint(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const M = { brass: mat("#c49a4a", { metalness: .7, roughness: .35 }), wood: mat("#4b3526"), dark: mat("#171c1b"), steel: mat("#7d878a", { metalness: .5, roughness: .45 }), low: mat("#1b302a"), wall: mat("#29453d") };
export const TINT = ["#ff5a3c", "#e8a33a", "#3fc9bf", "#5b93ff", "#a77bff"];
export const glowTex = paint(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.55, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
export const pool = (parent, x, z, r, color, opacity) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); parent.add(m); return m; };
export const sign = (text, w, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); mesh(rbox(w, .52, .12, .05), M.wood, 0, 0, 0, g); const t = paint(512, Math.round(512 * .42 / (w - .1)), (c, W, H) => { c.fillStyle = "#e9d9a8"; c.fillRect(0, 0, W, H); c.fillStyle = "#2b2014"; c.font = `800 ${H * .58}px Archivo, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, W / 2, H * .54, W * .92); }); const f = new THREE.Mesh(new THREE.PlaneGeometry(w - .1, .42), new THREE.MeshBasicMaterial({ map: t, color: "#d8d0bc" })); f.position.z = .065; g.add(f); return g; };
function face(w, h, r) { // a flat rounded screen with 0..1 texture coordinates
  const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g;
}
export function screen(m, w, parent, z) {
  const cv = document.createElement("canvas"); cv.width = 320; cv.height = 200; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ms = new THREE.MeshBasicMaterial({ map: tex }), f = new THREE.Mesh(face(w, w * .625, w * .07), ms); f.position.z = z; parent.add(f); return { cv, tex, ms };
}
// Optional size and build. Anyone not listed is size 1, built to suit their kind of body.
const SIZE = { baymax: 1.3, "wall-e": .82, "t-800": 1.12, chi: .88, "iron-giant": 2.1, "r2-d2": .72, "johnny-5": .95, roz: 1.1, "c-3po": .88, marvin: .78, rosey: .9, tars: .95, ultron: 1.3, mother: 1.15, gort: 1.75, m3gan: .76, sentinel: 1.8, brainiac: 1.15, eve: .84, bender: 1.02, gerty: 1.05, cortana: .86, viki: 1.1, matsumoto: .78, entity: .95, pal: .92, doraemon: .86, chappie: 1.05, "atom-real-steel": 1.4, "david-ai": .72, "atom-pluto": .8, pluto: 2.1, robocop: 1.12, "astro-boy": .84, arale: .8, "mega-man": .92, "cut-man": .86, kikaider: 1.08, "proto-man": .96, zero: 1.06, sigma: 1.5, "alpha-5": .9, "optimus-prime": 1.85, megatron: 1.75, servbots: .6, "data-monkey": .82, volnutt: .94, juno: 1.24, "megaman-exe": .88, "roll-exe": .86, "bass-exe": 1.04, bass: 1, vile: 1.12, colonel: 1.28, iris: .92, "bee-blader": 1.25, "rt-55j": 1.55, "dum-e": 1.28 };
const BUILD = { "iron-giant": "walker", roz: "walker", "r2-d2": "barrel", "c-3po": "walker", marvin: "walker", ultron: "walker", mother: "walker", gort: "walker", sentinel: "walker", bender: "walker", eve: "float", cortana: "person", andrew: "walker", sonny: "person", chappie: "walker", "atom-real-steel": "walker", cleo: "walker", pluto: "walker", robocop: "walker", doraemon: "round", viki: "cube", matsumoto: "cube", entity: "orb", pal: "phone", tars: "slab", kitt: "car", "cut-man": "walker", "alpha-5": "walker", "optimus-prime": "walker", megatron: "walker", servbots: "walker", "data-monkey": "person", vile: "walker", "rt-55j": "walker", "bee-blader": "bee", "dum-e": "arm" };
// Optional coat and hair colours for people. Without a coat they wear their group's colour. long = hair down the back.
const COAT = { "roy-batty": "#2c2f38", data: "#b5862a", motoko: "#8a6fc4", connor: "#5b6b78", vivy: "#3a68b8", chi: "#e39ab2", ava: "#9aa3a8", "t-800": "#2a2d33", m3gan: "#b98f62", ash: "#8fa6b4", maria: "#b88f38", boomers: "#3d5f9e", brainiac: "#5a3a86", "david-8": "#4d5f63", bishop: "#7f8f76", andy: "#b5683a", murderbot: "#3d444c", morrow: "#4a4f42", "agent-smith": "#232a26", stem: "#4a4038", kara: "#5f7f9a", markus: "#7a6a4f", sonny: "#aab3ba", vision: "#2f6f5a", "2b": "#222128", dolores: "#5f8fc4", "david-ai": "#e6dcc4", gesicht: "#6b6250", "atom-pluto": "#4f86b0", "number-six": "#b3202c", wendy: "#8a9a6a", kirsh: "#d3d6d2", "astro-boy": "#f0c8a4", kikaider: "#2f62b8", arale: "#e58ab0", "mega-man": "#4f9fe8", "proto-man": "#8d939c", "x-mega-man": "#2a5fc4", zero: "#c0302c", sigma: "#46523c", "megaman-exe": "#2f62c8", "roll-exe": "#ee86b0", "bass-exe": "#3a2c22", volnutt: "#2f63c4", "data-monkey": "#8a5a34", juno: "#6a4a94", bass: "#26242e", colonel: "#2c3148", iris: "#31508f" };
const HAIR = { "roy-batty": ["#efe8d2"], data: ["#33261b"], motoko: ["#6a55b8", 1], connor: ["#4a3122"], vivy: ["#4d8ae0", 1], chi: ["#ecd7a4", 1], m3gan: ["#8a6242", 1], ash: ["#5b4938"], "david-8": ["#dcc680"], bishop: ["#75604c"], andy: ["#1d1613"], murderbot: ["#3b2b22"], morrow: ["#16110f"], cortana: ["#16356e", 1], "agent-smith": ["#3a2b20"], stem: ["#2a1d17"], kara: ["#5a3d2b"], markus: ["#241a15"], "2b": ["#efece4"], dolores: ["#e0b96a", 1], "david-ai": ["#8a6038"], gesicht: ["#8f7d5c"], "atom-pluto": ["#1c1714"], "number-six": ["#f0e2b8", 1], wendy: ["#3f2c20", 1], kirsh: ["#f1ecdc"], "astro-boy": ["#17151a"], arale: ["#7a4fa8", 1], "mega-man": ["#2a66cf"], "proto-man": ["#b83a34"], "x-mega-man": ["#2149a8"], zero: ["#c0302c"], "megaman-exe": ["#2456b8"], "roll-exe": ["#ee86b0"], "bass-exe": ["#1d1a1e"], volnutt: ["#4f3220"], "data-monkey": ["#8a5a34"], juno: ["#e9e2d0", 1], bass: ["#1f1d27"], colonel: ["#232842"], iris: ["#5f3a24", 1] };
const SHELL = { eve: "#eef3f6", pluto: "#3d4450", doraemon: "#1e8fd6", "cut-man": "#dd6238", "alpha-5": "#b5342c", "optimus-prime": "#c0322a", megatron: "#aeb5bb", servbots: "#2f6fd0", "dum-e": "#c2cace" }; // body colour, when it differs from the face
export function makeBody(m, root) {
  const k = SIZE[m.id] || 1, build = BUILD[m.id] || { Robot: "tracks", Vehicle: "legs" }[m.kind] || "person", base = SHELL[m.id] || m.eye[1].bg || m.eye[1].skin || "#2a3138";
  const body = new THREE.Group(), head = new THREE.Group(), spin = new THREE.Group(), arms = [], legs = []; body.scale.setScalar(k); root.add(body); body.add(head);
  const col = mat(base, { roughness: .6 }), two = mat(new THREE.Color(base).multiplyScalar(.45), { roughness: .6 }), suit = mat(COAT[m.id] || new THREE.Color(TINT[window.CLUSTERS.of[m.id]]).multiplyScalar(.42), { roughness: .85 }), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 14), ball = r => new THREE.SphereGeometry(r, 14, 10);
  const arm = (x, y, z, draw) => { const a = new THREE.Group(); a.position.set(x, y, z); body.add(a); draw(a); arms.push(a); };
  if (build === "tracks") { // rounded torso on tracks
    for (const s of [-1, 1]) { mesh(rbox(.3, .36, .86, .16), M.dark, s * .44, .19, 0, body); arm(s * .62, 1.02, .05, a => { mesh(cap(.09, .42), two, 0, -.26, .08, a).rotation.x = -.35; mesh(ball(.13), col, 0, -.54, .2, a); }); }
    mesh(rbox(1.04, .86, .76, .26), col, 0, .78, 0, body); mesh(rbox(.56, .3, .06, .05), two, 0, .78, .37, body); mesh(new THREE.CylinderGeometry(.11, .14, .22, 14), M.steel, 0, 1.3, 0, body); head.position.y = 1.7;
  } else if (build === "walker") { // broad torso on two sturdy legs
    for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * .25, .62, 0); body.add(l); mesh(cap(.12, .3), two, 0, -.24, 0, l); mesh(rbox(.3, .16, .44, .07), col, 0, -.54, .06, l); legs.push(l); arm(s * .64, 1.24, 0, a => { mesh(ball(.17), col, 0, 0, 0, a); mesh(cap(.09, .5), two, 0, -.38, .02, a); mesh(rbox(.24, .24, .24, .09), col, 0, -.76, .05, a); }); }
    mesh(rbox(1.06, .8, .62, .24), col, 0, 1.02, 0, body); mesh(new THREE.CylinderGeometry(.17, .17, .05, 20), two, 0, 1.06, .31, body).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(.12, .16, .2, 14), M.steel, 0, 1.5, 0, body); head.position.y = 1.9;
  } else if (build === "barrel") { // a drum on two rolling feet
    mesh(new THREE.CylinderGeometry(.46, .46, .9, 24), mat("#d9dee2", { roughness: .5 }), 0, .82, 0, body); mesh(new THREE.CylinderGeometry(.47, .47, .12, 24), col, 0, 1.08, 0, body); mesh(rbox(.4, .3, .06, .03), col, 0, .72, .45, body);
    for (const s of [-1, 1]) { mesh(rbox(.16, .82, .26, .06), col, s * .55, .72, 0, body); mesh(rbox(.24, .22, .52, .08), M.steel, s * .55, .14, 0, body); } head.position.y = 1.62;
  } else if (build === "slab") { // four metal planks. The outer two swing when it walks
    for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * .76, 1.9, 0); body.add(l); mesh(rbox(.3, 1.9, .42, .04), M.steel, 0, -.94, 0, l); legs.push(l); mesh(rbox(.56, 1.1, .4, .04), M.steel, s * .29, .56, 0, body); mesh(rbox(.56, .34, .4, .04), M.steel, s * .29, 2.02, 0, body); } head.position.set(0, 1.46, .02);
  } else if (build === "car") { // the face is the front of the car
    const gloss = mat("#15171c", { roughness: .22, metalness: .4 }); mesh(rbox(1.9, .62, 3.9, .22), gloss, 0, .62, -1.2, body); mesh(rbox(1.5, .52, 1.9, .24), mat("#2c3a4a", { roughness: .15 }), 0, 1.1, -1.5, body); mesh(rbox(1.35, .1, 1.4, .05), gloss, 0, 1.36, -1.5, body); for (const s of [-1, 1]) { for (const z of [0, -2.4]) mesh(new THREE.CylinderGeometry(.36, .36, .26, 22), M.dark, s * .86, .36, z, body).rotation.z = Math.PI / 2; mesh(rbox(.26, .16, .06, .03), new THREE.MeshBasicMaterial({ color: "#fff3d0" }), s * .76, .62, .76, body); } head.position.set(0, .7, .64); head.scale.setScalar(.8);
  } else if (build === "float") { // a smooth egg that never touches the ground
    mesh(ball(.5), col, 0, .98, 0, body).scale.set(1, 1.35, .9); for (const s of [-1, 1]) arm(s * .55, 1.3, 0, a => { mesh(rbox(.1, .78, .3, .05), col, s * .04, -.34, 0, a).rotation.z = s * .12; }); head.position.y = 2.02;
  } else if (build === "round") { // round all over, with very short legs
    mesh(ball(.56), col, 0, .78, 0, body); mesh(ball(.44), mat("#f4f4f0"), 0, .76, .17, body); mesh(rbox(.5, .22, .08, .04), mat("#e9e9e4"), 0, .7, .6, body); mesh(new THREE.TorusGeometry(.34, .05, 8, 28), mat("#d8402f"), 0, 1.26, 0, body).rotation.x = Math.PI / 2; mesh(ball(.09), mat("#f2c33a", { metalness: .3 }), 0, 1.2, .36, body);
    for (const s of [-1, 1]) { mesh(rbox(.34, .18, .48, .08), mat("#f4f4f0"), s * .24, .1, .06, body); arm(s * .56, 1.02, 0, a => { mesh(cap(.1, .24), col, s * .06, -.16, .05, a).rotation.z = s * .5; mesh(ball(.13), mat("#f4f4f0"), s * .17, -.34, .08, a); }); } head.position.y = 1.68;
  } else if (build === "cube" || build === "orb") { // a face on a shape that floats
    head.position.y = 1.35; head.add(spin); spin.position.z = -.3; if (build === "cube") { mesh(rbox(1.24, 1.16, 1.1, .12), col, 0, 0, -.3, head); for (let i = 0; i < 6; i++) { const a = i * 1.047; mesh(rbox(.2, .2, .2, .03), i % 2 ? col : two, Math.cos(a) * 1.1, Math.sin(a * 2) * .5, Math.sin(a) * 1.1, spin); } }
    else { mesh(ball(.8), mat("#0d1a2c", { roughness: .25, metalness: .4 }), 0, 0, -.5, head); for (const q of [0, 1, 2]) { const t = mesh(new THREE.TorusGeometry(1.05 + q * .1, .018, 6, 56), new THREE.MeshBasicMaterial({ color: m.eye[1].c }), 0, 0, 0, spin); t.rotation.set(q * 1.05, q * .8, 0); t.castShadow = false; } }
  } else if (build === "phone") { // somebody's old phone, standing up for herself
    mesh(rbox(1.3, 2.2, .2, .18), mat("#e8e6ee", { roughness: .3 }), 0, 1.25, -.02, body); mesh(rbox(1.18, 2.02, .08, .12), mat(base, { roughness: .2 }), 0, 1.25, .09, body); mesh(new THREE.CylinderGeometry(.12, .12, .05, 20), M.steel, 0, .42, .14, body).rotation.x = Math.PI / 2; head.position.set(0, 1.5, -.1);
  } else if (build === "bee") { // a striped helicopter with room for passengers. Its rotor is the spin group
    const y = mat("#e8b52e", { roughness: .5 }), slate = mat("#3b3648", { roughness: .5 }), pane = new THREE.MeshStandardMaterial({ color: "#d8ecf2", transparent: true, opacity: .45, roughness: .2, depthWrite: false }); mesh(ball(.56), slate, 0, 1.2, -.5, body).scale.set(1, .9, 1);
    for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry([.5, .56, .52, .42, .28][i], [.56, .6, .58, .5, .4][i], .3, 24), i % 2 ? slate : y, 0, 1.16 - i * i * .035, -.95 - i * .28, body).rotation.x = -Math.PI / 2 + i * .07; const sting = mesh(new THREE.ConeGeometry(.12, .5, 12), M.steel, 0, .5, -2.45, body); sting.rotation.x = -Math.PI / 2 - .4;
    mesh(rbox(.7, .3, .9, .1), slate, 0, .66, -.7, body); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.1, .1, .6, 14), M.steel, s * .5, .72, -.15, body).rotation.x = Math.PI / 2; for (const z of [-.3, -.8]) { const l = mesh(cap(.05, .4), slate, s * .55, .42, z, body); l.rotation.z = s * .5; } const w = mesh(rbox(1.3, .03, .5, .015), pane, s * 1, 1.5, -.9, body); w.rotation.set(0, s * .3, s * .22); w.castShadow = false; const a = mesh(cap(.03, .36), slate, s * .26, .56, .05, head); a.rotation.set(.4, 0, -s * .4); mesh(ball(.07), y, s * .38, .76, .14, head); }
    mesh(new THREE.CylinderGeometry(.08, .1, .4, 12), M.steel, 0, 1.85, -.7, body); body.add(spin); spin.position.set(0, 2.06, -.7); for (let i = 0; i < 4; i++) { const b = new THREE.Group(); b.rotation.y = i * Math.PI / 2; spin.add(b); mesh(rbox(1.5, .03, .16, .015), pane, .78, 0, 0, b); } head.position.set(0, 1.25, .14);
  } else if (build === "arm") { // one workshop arm on wheels. The head is the claw, so it has no face
    const joint = (r, w, y, z, p = body) => { mesh(new THREE.CylinderGeometry(r, r, w, 20), M.dark, 0, y, z, p).rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(r * .55, r * .55, w + .05, 16), M.brass, 0, y, z, p).rotation.z = Math.PI / 2; }, bar = (y, z, y2, z2, w) => { const b = mesh(rbox(w, Math.hypot(y2 - y, z2 - z), w * 1.1, .05), col, 0, (y + y2) / 2, (z + z2) / 2, body); b.rotation.x = Math.atan2(z2 - z, y2 - y); };
    mesh(rbox(1.1, .26, 1.2, .08), two, 0, .34, 0, body); for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(new THREE.CylinderGeometry(.17, .17, .14, 18), M.dark, s * .5, .17, f * .42, body).rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.34, .42, .3, 24), M.steel, 0, .6, -.12, body); bar(.82, -.12, 1.85, -.56, .26); bar(1.85, -.56, 2.02, .42, .2); joint(.2, .42, .84, -.12); joint(.17, .36, 1.85, -.56); const hose = new THREE.CatmullRomCurve3([[.2, .6, -.3], [.3, 1.3, -.66], [.2, 2.1, -.5], [.14, 2.14, .1], [.06, 2.04, .4]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(hose, 24, .028, 6), M.dark, 0, 0, 0, body);
    head.position.set(0, 1.98, .5); joint(.13, .32, 0, 0, head); mesh(rbox(.46, .24, .26, .06), col, 0, -.06, .18, head); mesh(ball(.06), new THREE.MeshBasicMaterial({ color: "#ff5a3c" }), 0, .03, .32, head);
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * .18, -.16, .2); head.add(f); mesh(rbox(.1, .34, .14, .04), col, 0, -.13, 0, f); const t = mesh(rbox(.09, .3, .13, .03), M.steel, -s * .05, -.38, 0, f); t.rotation.z = -s * .42; legs.push(f); } // two fingers
  } else if (build === "legs") { // low body on four legs
    for (const s of [-1, 1]) for (const f of [-1, 1]) { const l = new THREE.Group(); body.add(l); mesh(cap(.1, .5), two, s * .68, .52, f * .46, l).rotation.z = s * .75; mesh(cap(.09, .42), M.steel, s * .92, .3, f * .56, l).rotation.z = -s * .12; legs.push(l); }
    mesh(rbox(1.2, .62, 1.16, .3), col, 0, .82, -.06, body); mesh(ball(.4), two, 0, 1.02, -.62, body); head.position.set(0, 1.36, .22);
  } else { // standing figure
    for (const s of [-1, 1]) { mesh(cap(.11, .56), two, s * .16, .42, 0, body); mesh(rbox(.22, .12, .36, .06), M.dark, s * .16, .06, .05, body); arm(s * .39, 1.34, 0, a => { mesh(cap(.085, .5), suit, s * .03, -.3, 0, a); mesh(ball(.095), col, s * .03, -.66, .02, a); }); }
    mesh(rbox(.72, .78, .42, .2), suit, 0, 1.06, 0, body); mesh(new THREE.CylinderGeometry(.1, .12, .2, 12), col, 0, 1.52, 0, body); head.position.y = 1.9;
  }
  const front = build === "arm" ? new THREE.Group() : head; if (front === head) mesh(rbox(1.2, .8, .5, .2), col, 0, 0, 0, head);
  if (HAIR[m.id]) { const [c, long] = HAIR[m.id], h = mat(c, { roughness: .9 }); mesh(rbox(1.28, .3, .6, .14), h, 0, .34, -.02, head); mesh(rbox(1.28, .74, .22, .1), h, 0, .08, -.22, head); if (long) { mesh(rbox(1.1, 1.3, .2, .1), h, 0, -.5, -.3, head); for (const s of [-1, 1]) mesh(rbox(.16, .95, .3, .07), h, s * .63, -.1, .02, head); } }
  return { body, head, spin, arms, legs, build, k, s: screen(m, 1.06, front, .262), top: (head.position.y + .65) * k };
}
// Armour and clothes for standing figures. e = { body, head, arms } from makeBody
const glows = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }), pipe = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), flat = o => { o.castShadow = o.receiveShadow = false; return o; }, orb = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
export const wear = {
  helm: (e, c) => mesh(rbox(1.27, .84, .42, .16), c, 0, .01, -.07, e.head), // a helmet that covers the sides of the head
  boots: (e, c) => { for (const s of [-1, 1]) { mesh(pipe(.15, .19, .4, 16), c, s * .16, .24, 0, e.body); mesh(rbox(.28, .17, .44, .08), c, s * .16, .085, .06, e.body); } },
  trunks: (e, c) => mesh(rbox(.75, .26, .45, .1), c, 0, .76, 0, e.body),
  gloves: (e, c) => e.arms.forEach((a, i) => mesh(pipe(.13, .11, .3, 14), c, (i ? .03 : -.03), -.52, 0, a)),
  ears: (e, c, r = .2) => { for (const s of [-1, 1]) mesh(pipe(r, r, .1, 20), c, s * .66, -.02, 0, e.head).rotation.z = Math.PI / 2; },
  gem: (e, c) => flat(mesh(orb(.1, 12), glows(c, 1.3), 0, .36, .27, e.head)).scale.set(1, 1.2, .6),
  cannon: (e, c) => { mesh(pipe(.17, .14, .46), c, -.03, -.62, .02, e.arms[0]); flat(mesh(pipe(.1, .1, .03, 16), glows("#ffe08a", 1.2), -.03, -.86, .02, e.arms[0])); },
  badge: (e, c, ring, y = 1.2) => { mesh(pipe(.13, .13, .04, 20), ring, 0, y, .21, e.body).rotation.x = Math.PI / 2; flat(mesh(pipe(.085, .085, .05, 20), glows(c, .95), 0, y, .215, e.body)).rotation.x = Math.PI / 2; },
  fins: (e, c, tip, lean = .5) => { for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * .5, .34, -.06); f.rotation.z = -s * lean; e.head.add(f); mesh(rbox(.2, .62, .34, .07), c, 0, .2, 0, f); const k = mesh(new THREE.ConeGeometry(.16, .5, 4), tip, 0, .7, 0, f); k.scale.z = .7; } },
};
// turns somebody into coloured light
export function ghost(e, color, opacity) { const light = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }); e.root.traverse(o => { if (o.material?.isMeshStandardMaterial) { o.material = light; o.castShadow = o.receiveShadow = false; } }); return light; }
// many small things, drawn in one go
export function scatter(scene, geo, material, list) {
  const m = new THREE.InstancedMesh(geo, material, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.scale.set(p.sx || 1, p.sy || 1, p.sz || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p.c)); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
}
/* ---- rooms and ways out ---- */
export function room(scene, { hw, H = 5.4, back = -6.5, wall, low, trim }) {
  const w = mat(wall), l = mat(low), t = mat(trim); mesh(box(hw * 2 + .8, H, .4), w, 0, H / 2, back - .2, scene); mesh(box(hw * 2, 1, .5), l, 0, .5, back - .17, scene); mesh(box(hw * 2, .09, .56), t, 0, 1.02, back - .16, scene);
  for (const s of [-1, 1]) { mesh(box(.4, H, 17), w, s * (hw + .2), H / 2, back + 8.5, scene); mesh(box(.5, 1, 17), l, s * (hw + .17), .5, back + 8.5, scene); mesh(box(.56, .09, 17), t, s * (hw + .16), 1.02, back + 8.5, scene); }
}
// A glowing doorway in a side wall. side is -1 for left, 1 for right.
export function sideDoor(scene, side, hw, z, to, name, text, color) {
  const g = new THREE.Group(), x = side * hw; scene.add(g); mesh(box(.2, 3.3, 2.5), M.wood, x, 1.65, z, g); mesh(box(.26, 3, 2.2), new THREE.MeshBasicMaterial({ color }), x, 1.5, z, g).castShadow = false; for (const k of [-.1, .1]) mesh(new THREE.SphereGeometry(.07, 10, 8), M.brass, x - side * .18, 1.35, z + k, g);
  mesh(box(.5, .06, .06), M.brass, x - side * .3, 4.05, z, g); sign(text, 2.3, g, x - side * 1.25, 3.75, z); pool(scene, x - side * 1.6, z, 2.4, color, .5); return { to, label: "Go to the " + name, x: x - side * .9, z, root: g, top: 3 };
}
// A signpost at the edge of an outdoor place.
export function post(scene, x, z, to, name, text, color) {
  const g = new THREE.Group(); scene.add(g); mesh(box(.14, 2.3, .14), M.wood, x, 1.15, z, g); sign(text, 2.1, g, x - Math.sign(x) * .5, 2.1, z + .1); const arrow = mesh(new THREE.ConeGeometry(.3, .5, 3), new THREE.MeshBasicMaterial({ color }), x + Math.sign(x) * .2, 1.45, z + .1, g); arrow.rotation.z = -Math.sign(x) * Math.PI / 2; arrow.castShadow = false;
  pool(scene, x, z + .2, 2, color, .55); return { to, label: "Go to the " + name, x: x - Math.sign(x) * .5, z: z + .7, root: g, top: 2.5 };
}
