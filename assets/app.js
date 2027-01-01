(() => {
const M = window.MINDS, CL = window.CLUSTERS, byId = Object.fromEntries(M.map(m => [m.id, m]));
const $ = s => document.querySelector(s), still = matchMedia("(prefers-reduced-motion: reduce)");
const AXES = [
  ["Free will", "Follows orders", "Sets its own goals", "Who decides what it does next."],
  ["Care", "Dangerous to people", "Protects people", "What happens to the people nearby."],
  ["Likeness", "Plainly a machine", "Passes as a person", "Whether you would know."],
  ["Reach", "One body", "Everywhere at once", "How far its actions spread."],
  ["Feeling", "Shows none", "Deep inner life", "How much it seems to feel, as the story presents it."],
  ["Buildable", "Pure fantasy", "Could ship today", "How much of it real technology can already do."],
];
M.forEach((m, i) => { m.i = i; m.k = CL.of[m.id]; });
$("#count").textContent = M.length;

/* ---- eyes: every canvas on screen is drawn from one loop ---- */
const live = new Map(), seen = new Set();
const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); if (e.isIntersecting) paint(e.target, performance.now()); }), { rootMargin: "80px" });
let pixel = false, mx = innerWidth / 2, my = innerHeight / 2, moved = -1e9;
const size = cv => { const w = pixel ? 64 : Math.min(960, Math.max(120, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)))), h = Math.round(w * .625); if (cv.width !== w) { cv.width = w; cv.height = h; } };
function eye(cv, m, host) {
  const s = live.get(cv) || { gx: 0, gy: 0, hot: 0 }; s.m = m; s.host = host || s.host || cv; live.set(cv, s); io.observe(cv); return cv;
}
function sweep() { for (const cv of live.keys()) if (!cv.isConnected) { live.delete(cv); seen.delete(cv); io.unobserve(cv); } }
function paint(cv, now) {
  const s = live.get(cv); if (!s || !cv.clientWidth) return; size(cv);
  const t = now / 1000, i = s.m.i; let tx = 0, ty = 0;
  if (!still.matches) {
    if (now - moved < 4000) { const r = cv.getBoundingClientRect(), dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); tx = dx / d * k; ty = dy / d * k; }
    else { const q = Math.floor(t / 2.6 + i * .37); tx = Math.sin(q * 12.9 + i * 4.1) * .8; ty = Math.cos(q * 7.7 + i * 2.3) * .45; }
  }
  s.gx += (tx - s.gx) * .22; s.gy += (ty - s.gy) * .22;
  const hot = s.host.matches(":hover, :focus-visible") ? 1 : 0; s.hot += (hot - s.hot) * .25;
  const p = (t + i * 1.37) % (4 + i % 4), open = still.matches || !EYE_BLINKS.has(s.m.eye[0]) || p > .22 ? 1 : Math.abs(p - .11) / .11;
  drawEye(cv, s.m.eye, { t: still.matches ? 1 : t, gx: s.gx, gy: s.gy, hot: s.hot, open }, pixel);
}
let last = 0;
function loop(now) { if (!still.matches && now - last > 38) { last = now; seen.forEach(cv => paint(cv, now)); } requestAnimationFrame(loop); }
requestAnimationFrame(loop);
const repaint = () => seen.forEach(cv => paint(cv, performance.now()));
addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; moved = performance.now(); }, { passive: true });
still.addEventListener("change", repaint);

/* ---- tiles ---- */
const canvas = () => { const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); return c; };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
function tile(m) { const a = el("a", "tile"); a.href = "#" + m.id; a.append(eye(canvas(), m, a), el("b", "", m.name), el("span", "", `${m.from}, ${m.year}`)); return a; }

const GROUPS = {
  cluster: () => CL.groups.map((g, k) => ({ name: g.name, note: g.note, k, has: m => m.k === k })),
  decade: () => [...new Set(M.map(m => Math.floor(m.year / 10) * 10))].sort().map(d => ({ name: d + "s", has: m => Math.floor(m.year / 10) * 10 === d })),
  kind: () => ["Robot", "Android", "Cyborg", "Implant", "Vehicle", "Bodiless system"].map(v => ({ name: { Robot: "Robots", Android: "Androids", Cyborg: "Cyborgs", Implant: "Implants", Vehicle: "Vehicles", "Bodiless system": "No body at all" }[v], has: m => m.kind === v })),
  medium: () => ["Film", "Anime", "Series", "Cartoon", "Game"].map(v => ({ name: { Film: "Film", Anime: "Anime", Series: "Live-action series", Cartoon: "Cartoons and animated film", Game: "Games" }[v], has: m => m.medium === v })),
};
let order = M;
function wall() {
  const words = $("#q").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hit = m => { const s = [m.name, m.from, m.year, m.medium, m.kind, m.who, m.build, m.does, m.society, m.today].join(" ").toLowerCase(); return words.every(w => s.includes(w)); };
  const out = $("#groups"); out.replaceChildren(); order = [];
  for (const g of GROUPS[$("#group").value]()) {
    const list = M.filter(m => g.has(m) && hit(m)).sort((a, b) => a.year - b.year); if (!list.length) continue; order.push(...list);
    const s = el("div", "grp"), h = el("header"), grid = el("div", "grid"); if (g.k != null) s.style.setProperty("--c", `var(--k${g.k})`);
    h.append(el("h3", "", g.name), el("p", "", g.note || `${list.length}`)); grid.append(...list.map(tile)); s.append(h, grid); out.append(s);
  }
  if (!order.length) { out.append(el("p", "none", "No minds match that search. Try a title, or a word like “police” or “companion”.")); order = M; }
  else if (words.length) $("#status").textContent = `${order.length} found`;
  sweep();
}
let wait; $("#q").addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(wall, 120); }); $("#group").addEventListener("change", wall);
$("#pixel").addEventListener("change", e => { pixel = e.target.checked; document.body.classList.toggle("pixelated", pixel);
  // A canvas keeps its first context, so swap each one for a fresh copy.
  for (const [cv, s] of [...live]) { const n = canvas(); cv.replaceWith(n); live.delete(cv); seen.delete(cv); io.unobserve(cv); eye(n, s.m, s.host === cv ? n : s.host); } });
const random = () => { location.hash = M[Math.floor(Math.random() * M.length)].id; };
$("#lucky").addEventListener("click", random);

/* ---- hero: a different mind every few seconds ---- */
const STAR = ["hal-9000", "wall-e", "baymax", "t-800", "samantha", "chi", "sibyl", "tachikoma", "agent-smith"]; let star = 0;
function showStar() { const m = byId[STAR[star % STAR.length]], b = $("#star"); eye(b.querySelector("canvas"), m, b); b.querySelector("b").textContent = m.name; b.querySelector("i").textContent = `${m.from}, ${m.year}`; b.onclick = () => { location.hash = m.id; }; }
showStar(); setInterval(() => { if (!still.matches && !document.hidden && !$("#star").matches(":hover, :focus-visible") && !$("#entry").open) { star++; showStar(); } }, 5000);

/* ---- map ---- */
const ax = $("#ax"), ay = $("#ay"), plot = $("#plot"); let lit = null;
AXES.forEach((a, i) => { ax.add(new Option(a[0], i)); ay.add(new Option(a[0], i)); const d = $("#axes"); d.append(el("dt", "", a[0]), el("dd", "", `${a[3]} 0 is “${a[1].toLowerCase()}”, 100 is “${a[2].toLowerCase()}”.`)); });
ax.value = 0; ay.value = 1;
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); plot.append(svg);
const pins = M.map(m => { const a = el("a", "pin"); a.href = "#" + m.id; a.setAttribute("aria-label", m.name); a.style.setProperty("--c", `var(--k${m.k})`); a.append(eye(canvas(), m, a), el("span", "", m.name.replace(/^(The|Judge) /, "").replace(/ \(.*| the .*|, the.*| System$/, "").replace("AIs beyond", "Blackwall"))); plot.append(a); return a; });
CL.groups.forEach((g, k) => { const b = el("button", "", g.name); b.type = "button"; b.style.setProperty("--c", `var(--k${k})`); b.setAttribute("aria-pressed", false); b.onclick = () => { lit = lit === k ? null : k; light(); }; $("#legend").append(b); });
let P = [];
function hull(p) { p = [...p].sort((a, b) => a.x - b.x || a.y - b.y); const half = q => { const h = []; for (const v of q) { while (h.length > 1 && (h.at(-1).x - h.at(-2).x) * (v.y - h.at(-2).y) - (h.at(-1).y - h.at(-2).y) * (v.x - h.at(-2).x) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; }
function light() {
  [...$("#legend").children].forEach((b, k) => b.setAttribute("aria-pressed", lit === k)); pins.forEach((p, i) => p.classList.toggle("dim", lit != null && M[i].k !== lit));
  svg.replaceChildren(); if (lit != null) { const g = document.createElementNS(svg.namespaceURI, "polygon"); g.setAttribute("points", hull(P.filter((_, i) => M[i].k === lit)).map(p => `${p.x},${p.y}`).join(" ")); g.setAttribute("style", `fill:var(--k${lit});stroke:var(--k${lit});opacity:.16;stroke-width:60;stroke-linejoin:round`); svg.append(g); }
  $("#mapnote").textContent = (lit != null ? `${CL.groups[lit].name}: ${CL.groups[lit].note} ` : "") + "Crowded minds are nudged apart so you can see them all, so read positions as approximate.";
}
function place() {
  const W = plot.clientWidth, H = plot.clientHeight, small = W < 700, bw = small ? 39 : 69, bh = small ? 27 : 63, x = +ax.value, y = +ay.value;
  P = M.map(m => ({ x: bw / 2 + m.s[x] / 100 * (W - bw), y: bh / 2 + (1 - m.s[y] / 100) * (H - bh) })); const home = P.map(p => ({ ...p }));
  for (let n = 0; n < 500; n++) { let hit = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, ox = bw - Math.abs(dx), oy = bh - Math.abs(dy); if (ox > .5 && oy > .5) { hit = true; if (ox / bw < oy / bh) { const s = (dx || (i % 2 ? 1 : -1)) > 0 ? ox / 2 : -ox / 2; a.x -= s; b.x += s; } else { const s = (dy || (j % 2 ? 1 : -1)) > 0 ? oy / 2 : -oy / 2; a.y -= s; b.y += s; } } }
    P.forEach((p, i) => { if (n < 300) { p.x += (home[i].x - p.x) * .015; p.y += (home[i].y - p.y) * .015; } p.x = Math.min(W - bw / 2, Math.max(bw / 2, p.x)); p.y = Math.min(H - bh / 2, Math.max(bh / 2, p.y)); });
    if (!hit && n >= 300) break; }
  P.forEach((p, i) => { pins[i].style.left = p.x + "px"; pins[i].style.top = p.y + "px"; });
  $(".end.l").textContent = "← " + AXES[x][1]; $(".end.r").textContent = AXES[x][2] + " →"; $(".end.t").textContent = "↑ " + AXES[y][2]; $(".end.b").textContent = "↓ " + AXES[y][1]; light();
}
ax.onchange = ay.onchange = place; let rw; new ResizeObserver(() => { clearTimeout(rw); rw = setTimeout(() => { place(); repaint(); }, 80); }).observe(plot);

/* ---- entry ---- */
const dlg = $("#entry"), TITLE = document.title; let cur = null, from = null;
function open(m) {
  if (!dlg.open) from = document.activeElement; cur = m; const s = $("#sheet"); s.replaceChildren(); s.style.setProperty("--c", `var(--k${m.k})`);
  const L = el("div"), R = el("div"), big = canvas(); L.append(eye(big, m, big));
  const bars = el("div", "bars"); AXES.forEach((a, i) => { const d = el("div"), e = el("div", "ends"), t = el("div", "track"), dot = el("i"); d.setAttribute("role", "img"); d.setAttribute("aria-label", `${a[0]}: ${m.s[i]} out of 100, from ${a[1]} to ${a[2]}`); dot.style.left = m.s[i] + "%"; e.append(el("span", "", a[1]), el("span", "", a[2])); t.append(dot); d.append(e, t); bars.append(d); }); L.append(bars);
  const h = el("h2", "", m.name); h.id = "e-name"; h.tabIndex = -1; const src = el("p", "src", `${m.from}, ${m.year}. ${m.medium}. ${m.kind}. `); src.append(el("span", "tag", CL.groups[m.k].name + "."));
  R.append(h, src, el("p", "who", m.who));
  const look = el("a", "look", m.wiki ? "See the original look on Wikipedia" : "See the original look (image search)"); look.target = "_blank"; look.rel = "noopener noreferrer";
  look.href = m.wiki ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(m.wiki.replace(/ /g, "_")) : "https://duckduckgo.com/?iax=images&ia=images&q=" + encodeURIComponent(`${m.name.replace(/ \(.*/, "")} ${m.from} ${m.medium}`);
  look.append(el("span", "sr", ", opens in a new tab")); L.append(look); if (m.talk) { const v = el("a", "visit", m.home === "yard" ? "Visit them in the scrapyard" : "Talk to them in the museum"); v.href = "world/#" + m.id; R.append(v); } [["How you would build it", m.build], ["What it does", m.does], ["What it does to the rest of us", m.society], ["Closest thing today", m.today]].forEach(([a, b]) => R.append(el("h3", "", a), el("p", "", b)));
  R.append(el("h3", "", "Most like")); const near = el("div", "near"), d = n => n.s.reduce((t, v, i) => t + (v - m.s[i]) ** 2, 0); near.append(...M.filter(n => n !== m).sort((a, b) => d(a) - d(b)).slice(0, 3).map(tile)); R.append(near);
  s.append(L, R); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; h.focus({ preventScroll: true }); document.title = `${m.name} | Made Minds`; sweep();
}
function route() { const m = byId[decodeURIComponent(location.hash.slice(1))]; if (m) open(m); else if (dlg.open) dlg.close(); }
addEventListener("hashchange", route);
dlg.addEventListener("close", () => { document.title = TITLE; cur = null; if (byId[location.hash.slice(1)]) history.replaceState(null, "", location.pathname + location.search); $("#sheet").replaceChildren(); sweep(); if (from?.isConnected) from.focus({ preventScroll: true }); });
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); $("#close").onclick = () => dlg.close();
const step = n => { const k = order.indexOf(cur), m = order[((k < 0 ? 0 : k) + n + order.length) % order.length]; history.replaceState(null, "", "#" + m.id); open(m); };
$("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1); dlg.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
wall(); place(); route();
})();
