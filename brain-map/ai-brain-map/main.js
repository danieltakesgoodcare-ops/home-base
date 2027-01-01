/* AI Brain Map: one map of every AI chat and note in a vault. This file is the Obsidian plugin, and the page beside it uses it too.
   It only reads. Words out of a note are always shown as text, never as HTML. */
(function (root) {
  "use strict";
  /* three colors that stay apart for color-blind eyes too, and gray for every other tool. The shape tells two tools of one company apart. */
  const TOOLS = { "ChatGPT": ["open", 0], "Codex": ["open", 1], "Claude": ["anth", 0], "Claude Code": ["anth", 1], "Gemini": ["goog", 0], "NotebookLM": ["goog", 1] };
  const MINE = "My notes", NONE = "Not sorted yet", kindOf = (t) => t === MINE ? ["mine", 2] : TOOLS[t] || ["home", 3];
  const base = (p) => p.replace(/^.*\//, "").replace(/\.(md|markdown)$/i, ""), list = (v) => Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];

  const OLD = /^Chats\/Topics\//, SORTING = "AI Brain/Sorting.md";   /* a page in Chats/Topics is a project too */
  /** Notes -> dots. notes: [{ path, fm, links: [note names], at }], sorting: the text of the note SORTING */
  function model(notes, sorting = "") {
    const topics = new Set(notes.filter((n) => n.fm.brain === "topic" || OLD.test(n.path)).map((n) => base(n.path))), low = new Map([...topics].map((t) => [t.toLowerCase(), t])), extra = new Map();
    for (const l of sorting.split("\n")) { const m = /^- \[\[([^\]|]+)[^\]]*\]\] goes to (.+)$/.exec(l.trim()); if (m) extra.set(m[1].toLowerCase(), [...m[2].matchAll(/\[\[([^\]|]+)/g)].map((x) => low.get(x[1].toLowerCase())).filter(Boolean)); }
    const dots = [];
    for (const n of notes) {
      const name = base(n.path), b = n.fm.brain || (n.fm.chat_id && n.fm.source ? "chat" : ""); if (n.path === SORTING || ["tool", "topic", "log", "sorting"].includes(b) || OLD.test(n.path)) continue;
      const own = b !== "chat", to = new Set([...list(n.fm.topics), ...n.links].map((l) => low.get(l.toLowerCase())).filter(Boolean)); for (const t of extra.get(name.toLowerCase()) || []) to.add(t);
      if (own) { const k = name.toLowerCase().replace(/^project\s*[-:]\s*/, ""), t = low.get(k) || low.get(k + " (topic)"); if (t) to.add(t); }
      const day = /^\d{4}-\d{2}-\d{2}/.exec(String(n.fm.date || "")), at = day && !own ? Date.parse(day[0] + "T12:00") : n.at || 0;
      dots.push({ path: n.path, name, title: own ? name : name.replace(/^\d{4}-\d{2}-\d{2} /, ""), tool: own ? MINE : String(n.fm.tool || n.fm.source || "Other"), topics: [...to], at, own, links: n.links, account: String(n.fm.account || ""), messages: Number(n.fm.messages) || 0 });
    }
    const by = new Map(dots.map((d, i) => [d.name.toLowerCase(), i])), links = new Set();
    dots.forEach((d, i) => { for (const l of d.links) { const j = by.get(base(l).toLowerCase()); if (j !== undefined && j !== i) links.add(Math.min(i, j) + "," + Math.max(i, j)); } });
    const tools = new Map(); for (const d of dots) tools.set(d.tool, (tools.get(d.tool) || 0) + 1);
    return { dots, links: [...links].map((s) => s.split(",").map(Number)), topics: [...topics], tools: [...tools].sort((a, b) => (a[0] === MINE) - (b[0] === MINE) || b[1] - a[1]) };
  }
  const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" });
  /** A note of your own without a project goes to its top folder, so the map works for any folder of notes. */
  function groupOf(d, by) { return by === "tool" ? d.tool : by === "month" ? (d.at ? MONTH.format(d.at) : "No date") : d.topics[0] || (!d.own ? NONE : d.path.includes("/") ? d.path.split("/")[0] : MINE); }
  /** Dots -> places. The same notes always give the same picture, so it doesn't jump. */
  function layout(M, by, wide = 1.5) {
    const G = new Map(); M.dots.forEach((d, i) => { const g = groupOf(d, by); (G.get(g) || G.set(g, []).get(g)).push(i); }); const pos = [], groups = [];
    const order = [...G].sort((a, b) => by === "month" ? M.dots[a[1][0]].at - M.dots[b[1][0]].at : b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
    let row = 0, x0 = 0, high = 0; const all = order.reduce((s, [, m]) => s + (13 * Math.sqrt(m.length) + 60) ** 2, 0) * 4, W = Math.max(700, Math.sqrt(all * wide));
    for (const [name, m] of order) {
      m.sort((a, b) => M.dots[b].at - M.dots[a].at || a - b); const r = 11 * Math.sqrt(m.length) + 8, need = Math.max(r, name.length * 3.6); let x = 0, y = 0;
      if (by === "month") { if (x0 + need * 2 > W && x0) { x0 = 0; row += high + 44; high = 0; } x = x0 + need; y = row + r; x0 += need * 2 + 34; high = Math.max(high, r * 2); }   /* months read like a text: left to right, then the next row */
      else for (let k = 0; k < 6000; k++) { const a = k * .35, d = k * 1.1; x = Math.cos(a) * d * wide; y = Math.sin(a) * d; if (groups.every((g) => Math.abs(g.x - x) > g.need + need + 16 || Math.hypot(g.x - x, g.y - y) > g.r + r + 40)) break; }
      groups.push({ name, x, y, r, need, members: m }); m.forEach((i, k) => { const a = k * 2.39996, d = 11 * Math.sqrt(k + .4); pos[i] = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; });
    }
    const at = new Map(groups.map((g, i) => [g.name, i])), weight = new Map(), tie = (a, b) => { if (a === undefined || b === undefined || a === b) return; const k = Math.min(a, b) + "," + Math.max(a, b); weight.set(k, (weight.get(k) || 0) + 1); };
    if (by === "topic") for (const d of M.dots) for (let i = 1; i < d.topics.length; i++) tie(at.get(d.topics[0]), at.get(d.topics[i]));
    for (const [i, j] of M.links) tie(at.get(groupOf(M.dots[i], by)), at.get(groupOf(M.dots[j], by)));
    return { pos, groups, ties: [...weight].map(([k, n]) => [...k.split(",").map(Number), n]) };
  }
  /** What needs a look */
  function todo(M) {
    const out = [], none = M.dots.filter((d) => !d.own && !d.topics.length);
    if (none.length) out.push({ text: `${none.length} chat${none.length > 1 ? "s" : ""} without a topic`, show: none });
    return out;
  }

  /** The screen. source: { load() -> { notes, sorting }, text(path) -> string, open(path) or null } */
  function mount(el, source) {
    const doc = el.ownerDocument, win = doc.defaultView, make = (tag, props = {}, ...kids) => { const e = Object.assign(doc.createElement(tag), props); e.append(...kids); return e; };
    let M = null, L = null, by = "topic", off = new Set(), words = "", found = null, sel = null, hover = -1, look = { x: 0, y: 0, z: 1 }, from = null, t0 = 0, frame = 0, gone = false, hunt = 0; const cache = new Map();
    const cv = make("canvas", { className: "aib-map" }), c = cv.getContext("2d"), tip = make("div", { className: "aib-tip", hidden: true }), side = make("aside", { className: "aib-side", tabIndex: -1 }), q = make("input", { type: "search", placeholder: "Search every chat and note", autocomplete: "off" }), chips = make("div", { className: "aib-chips" }), views = make("div", { className: "aib-views" }), hits = make("span", { className: "aib-hits" });
    q.setAttribute("aria-label", "Search every chat and note"); hits.setAttribute("role", "status"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Map of all chats and notes. The list beside it holds the same groups."); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Show or hide a tool"); views.setAttribute("role", "group"); views.setAttribute("aria-label", "Group by");
    const fit = make("button", { type: "button", textContent: "Show all", onclick: () => all() }), back = make("button", { type: "button", textContent: "Refresh", onclick: () => load() });
    el.classList.add("aib"); el.replaceChildren(make("div", { className: "aib-bar" }, views, q, hits, fit, back), chips, make("div", { className: "aib-main" }, make("div", { className: "aib-stage" }, cv, tip), side));
    for (const [k, t] of [["topic", "Projects"], ["tool", "AI tools"], ["month", "Months"]]) { const b = make("button", { type: "button", textContent: t, onclick: () => { by = k; for (const x of views.children) x.setAttribute("aria-pressed", x === b); sel = null; place(true); overview(); } }); b.setAttribute("aria-pressed", k === by); views.append(b); }
    const called = (g) => g.replace(/ \(topic\)$/, ""), color = (k) => win.getComputedStyle(el).getPropertyValue("--aib-" + k).trim() || "#888";
    const mark = (tool) => { const [k, s] = kindOf(tool), m = make("i", { className: "aib-mark" }); m.dataset.kind = k; m.dataset.shape = s; return m; };
    const shown = (d) => !off.has(d.tool), lit = (i) => shown(M.dots[i]) && (!found || found.has(i)), day = (t) => t ? new Date(t).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "";
    async function load() { const got = await source.load(); if (gone) return; cache.clear(); M = model(got.notes, got.sorting); sel = null; legend(); place(false); all(); overview(); if (words) search(); }
    function legend() { chips.replaceChildren(...M.tools.map(([t, n]) => { const b = make("button", { type: "button", onclick: () => { off.has(t) ? off.delete(t) : off.add(t); b.setAttribute("aria-pressed", !off.has(t)); count(); draw(); } }, mark(t), t + " ", make("small", { textContent: n.toLocaleString() })); b.setAttribute("aria-pressed", !off.has(t)); return b; })); }
    function place(move) { const was = L; L = layout(M, by, Math.max(.7, Math.min(2.2, (cv.clientWidth || 900) / (cv.clientHeight || 600)))); from = move && was && !win.matchMedia("(prefers-reduced-motion: reduce)").matches ? was.pos : null; t0 = win.performance.now(); if (move) all(); draw(); }
    function all() { if (!L || !L.groups.length) return draw(); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const g of L.groups) { a = Math.min(a, g.x - g.need); b = Math.max(b, g.x + g.need); d = Math.min(d, g.y - g.r - 34); e = Math.max(e, g.y + g.r); } const w = cv.clientWidth || 900, h = cv.clientHeight || 600; look = { x: (a + b) / 2, y: (d + e) / 2, z: Math.min(2.2, w / (b - a + 40), h / (e - d + 30)) }; draw(); }
    const at = (p) => [(p.x - look.x) * look.z + cv.clientWidth / 2, (p.y - look.y) * look.z + cv.clientHeight / 2];
    const ease = () => { if (!from) return 1; const k = Math.min(1, (win.performance.now() - t0) / 550); if (k === 1) from = null; return 1 - (1 - k) ** 3; };
    function shape(x, y, r, s) { c.beginPath(); if (s === 1) { c.moveTo(x, y - r * 1.3); c.lineTo(x + r * 1.3, y); c.lineTo(x, y + r * 1.3); c.lineTo(x - r * 1.3, y); c.closePath(); } else if (s === 3) c.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); else c.arc(x, y, r, 0, 7); }
    function draw() { win.cancelAnimationFrame(frame); frame = win.requestAnimationFrame(paint); }
    function paint() {
      if (!L || gone) return; const k = win.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      const e = ease(), C = Object.fromEntries(["open", "anth", "goog", "home", "mine", "ink", "tie", "line", "back"].map((x) => [x, color(x)])), chosen = sel && sel.group !== undefined ? sel.group : -1, most = Math.max(1, ...L.ties.map((t) => t[2]));
      c.globalAlpha = 1; for (const [i, g] of L.groups.entries()) { const [x, y] = at(g); c.beginPath(); c.arc(x, y, (g.r + 7) * look.z, 0, 7); c.fillStyle = C.back; c.globalAlpha = e; c.fill(); c.globalAlpha = (chosen === i ? 1 : .8) * e; c.strokeStyle = chosen === i ? C.ink : C.line; c.lineWidth = chosen === i ? 2 : 1; c.stroke(); }
      /* a tie goes from edge to edge, and over a group in between, so you can see that it only passes there */
      c.lineCap = "round"; if (e === 1) for (const [i, j, n] of L.ties) { const a = L.groups[i], b = L.groups[j], [x, y] = at(a), [u, v] = at(b), hot = chosen === i || chosen === j, mx = (x + u) / 2 + (v - y) * .14, my = (y + v) / 2 - (u - x) * .14, ra = (a.r + 8) * look.z, rb = (b.r + 8) * look.z; c.globalAlpha = hot ? .9 : chosen >= 0 ? .25 : .75; c.strokeStyle = hot ? C.ink : C.tie; c.lineWidth = 1 + 3.5 * Math.sqrt(n / most); c.beginPath(); let on = false; for (let k = 0; k <= 60; k++) { const t = k / 60, w = 1 - t, px = w * w * x + 2 * w * t * mx + t * t * u, py = w * w * y + 2 * w * t * my + t * t * v; if (Math.hypot(px - x, py - y) < ra || Math.hypot(px - u, py - v) < rb) { on = false; continue; } if (on) c.lineTo(px, py); else { c.moveTo(px, py); on = true; } } c.stroke(); }
      c.globalAlpha = 1;
      const r = Math.max(1.6, 4.1 * look.z);
      M.dots.forEach((d, i) => { if (!shown(d)) return; const p = L.pos[i], o = from && from[i], [x, y] = at(o ? { x: o.x + (p.x - o.x) * e, y: o.y + (p.y - o.y) * e } : p); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return; const [kind, s] = kindOf(d.tool), me = sel && sel.dot === i || hover === i; c.globalAlpha = lit(i) ? 1 : .13; shape(x, y, me ? r + 2.5 : r, s); if (s === 2) { c.strokeStyle = C.mine; c.lineWidth = Math.max(1.2, 1.6 * look.z); c.stroke(); } else { c.fillStyle = C[kind]; c.fill(); } if (me) { c.globalAlpha = 1; c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(); } });
      if (sel && sel.dot >= 0) for (const [i, j] of M.links) if (i === sel.dot || j === sel.dot) { const [x, y] = at(L.pos[i]), [u, v] = at(L.pos[j]); c.globalAlpha = .9; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); }
      c.textAlign = "center"; c.lineJoin = "round"; const names = [], big = Math.max(11, Math.min(17, 15 * look.z)); for (const g of [...L.groups].sort((a, b) => (chosen >= 0 && L.groups[chosen] === b) - (chosen >= 0 && L.groups[chosen] === a) || b.r - a.r)) { const n = g.members.filter(lit).length, [x, y] = at(g), top = y - (g.r + 7) * look.z - 7; if (x < -200 || x > W + 200) continue; c.globalAlpha = (n ? 1 : .35) * e; c.font = `600 ${big}px ${win.getComputedStyle(el).fontFamily}`; c.lineWidth = 4; c.strokeStyle = C.back; const t = called(g.name) + "  " + n, half = c.measureText(t).width / 2; if (chosen < 0 || L.groups[chosen] !== g) { if (names.some((o) => Math.abs(o[0] - x) < o[2] + half + 6 && Math.abs(o[1] - top) < big + 3)) continue; } names.push([x, top, half]); c.strokeText(t, x, top); c.fillStyle = C.ink; c.fillText(t, x, top); }
      c.globalAlpha = 1; if (from) draw();
    }
    /* the list beside the map: it holds everything the map shows */
    const more = (n) => n.toLocaleString(), rowOf = (i) => { const d = M.dots[i], b = make("button", { type: "button", className: "aib-row", onclick: () => pick(i) }, mark(d.tool), make("span", {}, make("b", { textContent: d.title }), make("small", { textContent: [d.tool, d.account, day(d.at)].filter(Boolean).join(" · ") }))); return b; };
    function rows(ids, most = 60) { const box = make("div", { className: "aib-rows" }, ...ids.slice(0, most).map(rowOf)); if (ids.length > most) box.append(make("button", { type: "button", className: "aib-more", textContent: `Show ${more(ids.length - most)} more`, onclick: () => box.replaceWith(rows(ids, most + 200)) })); return box; }
    const home = () => make("button", { type: "button", className: "aib-back", textContent: "Overview", onclick: () => { sel = null; overview(); draw(); } });
    function overview() {
      const chats = M.dots.filter((d) => !d.own).length, T = todo(M), idx = new Map(M.dots.map((d, i) => [d, i])), order = [...L.groups.entries()];
      side.replaceChildren(make("h2", { textContent: "Your brain" }), make("p", { textContent: (chats ? `${more(chats)} chats from ${M.tools.filter(([t]) => t !== MINE).length} AI tools, and ` : "") + `${more(M.dots.length - chats)} notes of your own.` }));
      if (!M.dots.length) side.append(make("p", { textContent: "There are no notes here yet." }));
      if (T.length) side.append(make("h3", { textContent: "Needs a look" }), ...T.map((t) => make("button", { type: "button", className: "aib-todo", textContent: t.text, onclick: () => group(t.text, t.show.map((d) => idx.get(d))) })));
      side.append(make("h3", { textContent: { topic: "Projects", tool: "AI tools", month: "Months" }[by] }), ...order.map(([i, g]) => make("button", { type: "button", className: "aib-group", onclick: () => chooseGroup(i) }, make("span", { textContent: called(g.name) }), make("small", { textContent: more(g.members.length) })))); side.scrollTop = 0;
    }
    function group(name, ids, note) { const on = ids.filter(lit); side.replaceChildren(home(), make("h2", { textContent: name }), make("p", { textContent: note || `${more(on.length)} shown, newest first.` }), rows(on.sort((a, b) => M.dots[b].at - M.dots[a].at))); side.scrollTop = 0; }
    function chooseGroup(i) { sel = { group: i, dot: -1 }; const g = L.groups[i]; group(called(g.name), [...g.members]); const near = L.ties.filter((t) => t[0] === i || t[1] === i).sort((a, b) => b[2] - a[2]).slice(0, 5); if (near.length) side.querySelector(".aib-rows").before(make("p", { className: "aib-near" }, "Connected to ", ...near.map(([a, b, n]) => { const o = a === i ? b : a; return make("button", { type: "button", textContent: `${called(L.groups[o].name)} (${n})`, onclick: () => chooseGroup(o) }); }))); draw(); }
    async function pick(i) {
      const d = M.dots[i]; sel = { dot: i }; draw(); const near = M.links.filter((l) => l.includes(i)).map(([a, b]) => a === i ? b : a), body = make("div", { className: "aib-text", textContent: "…" });
      side.replaceChildren(home(), make("h2", { textContent: d.title }), make("p", { textContent: [d.tool, d.account, day(d.at), d.messages ? d.messages + " messages" : ""].filter(Boolean).join(" · ") }));
      if (d.topics.length) side.append(make("p", { className: "aib-near" }, "About ", ...d.topics.map((t) => make("button", { type: "button", textContent: called(t), onclick: () => { const g = by === "topic" ? L.groups.findIndex((x) => x.name === t) : -1; g >= 0 ? chooseGroup(g) : group(called(t), M.dots.map((x, j) => x.topics.includes(t) ? j : -1).filter((j) => j >= 0)); } }))));
      if (source.open) side.append(make("button", { type: "button", className: "aib-open", textContent: "Open the note", onclick: () => source.open(d.path) }));
      if (near.length) side.append(make("h3", { textContent: "Linked" }), rows(near)); side.append(make("h3", { textContent: "What it says" }), body); side.scrollTop = 0;
      const t = (await source.text(d.path).catch(() => "This note can't be read right now.")).replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, "").replace(/^\s*# .*\n+/, "").replace(/\\([[\]<#])/g, "$1").replace(/^#{1,6} /gm, "").trim(); body.textContent = t.length > 6000 ? t.slice(0, 6000) + "…" : t;
    }
    /* search looks at names first, then inside every note. A newer search stops an older one. */
    function count() { hits.textContent = found ? `${more([...found].filter((i) => shown(M.dots[i])).length)} found` : ""; }
    async function search() {
      const mine = ++hunt, w = words.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) { found = null; count(); draw(); return; }
      const fits = (s) => w.every((x) => s.includes(x)); found = new Set(M.dots.map((d, i) => fits((d.name + " " + d.tool + " " + d.topics.join(" ")).toLowerCase()) ? i : -1).filter((i) => i >= 0)); count(); draw();
      for (let i = 0; i < M.dots.length; i += 40) { await Promise.all(M.dots.slice(i, i + 40).map(async (d, k) => { let t = cache.get(d.path); if (t === undefined) { t = (await source.text(d.path).catch(() => "")).toLowerCase(); cache.set(d.path, t); } if (mine === hunt && fits(d.name.toLowerCase() + " " + t)) found.add(i + k); })); if (mine !== hunt || gone) return; }
      count(); draw(); group(`"${words}"`, [...found], found.size ? "" : "Nothing found. Try fewer words.");
    }
    let wait = 0; q.oninput = () => { win.clearTimeout(wait); wait = win.setTimeout(() => { words = q.value.trim(); search(); if (!words) { sel = null; overview(); } }, 220); };
    const fingers = new Map(); let moved = 0; const near = (e) => { let best = -1, d0 = Math.max(12, 7 * look.z); L && M.dots.forEach((d, i) => { if (!lit(i)) return; const [x, y] = at(L.pos[i]), k = Math.hypot(x - e.offsetX, y - e.offsetY); if (k < d0) { d0 = k; best = i; } }); return best; };
    const zoom = (f, x, y) => { const z = Math.max(.08, Math.min(8, look.z * f)), w = cv.clientWidth / 2, h = cv.clientHeight / 2; look.x += (x - w) / look.z - (x - w) / z; look.y += (y - h) / look.z - (y - h) / z; look.z = z; };
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); if (fingers.size === 1) moved = 0; };
    cv.onpointermove = (e) => { const o = fingers.get(e.pointerId); if (!o) { const h = near(e); if (h !== hover) { hover = h; draw(); } tip.hidden = h < 0; if (h >= 0) { const d = M.dots[h]; tip.replaceChildren(make("b", { textContent: d.title }), make("span", { textContent: [d.tool, day(d.at)].filter(Boolean).join(" · ") })); tip.style.left = Math.min(e.offsetX + 14, cv.clientWidth - 230) + "px"; tip.style.top = e.offsetY + 14 + "px"; } cv.style.cursor = h >= 0 ? "pointer" : "grab"; return; } const other = [...fingers].filter(([i]) => i !== e.pointerId).map(([, p]) => p)[0], dx = e.offsetX - o[0], dy = e.offsetY - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (other) zoom(Math.hypot(e.offsetX - other[0], e.offsetY - other[1]) / (Math.hypot(o[0] - other[0], o[1] - other[1]) || 1), ...other); else { look.x -= dx / look.z; look.y -= dy / look.z; } fingers.set(e.pointerId, [e.offsetX, e.offsetY]); draw(); };
    cv.onpointerup = (e) => { fingers.delete(e.pointerId); if (moved > 8 || !L) return; const i = near(e); if (i >= 0) return pick(i); const g = L.groups.findIndex((x) => { const [a, b] = at(x); return Math.hypot(a - e.offsetX, b - e.offsetY) < (x.r + 24) * look.z; }); if (g >= 0) chooseGroup(g); else { sel = null; overview(); draw(); } };
    cv.onpointercancel = (e) => fingers.delete(e.pointerId); cv.onpointerleave = () => { tip.hidden = true; if (hover >= 0) { hover = -1; draw(); } }; cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY); draw(); }, { passive: false });
    let size = ""; const watch = new win.ResizeObserver(() => { const s = cv.clientWidth + "x" + cv.clientHeight; if (s !== size && cv.clientWidth) { size = s; if (M) { place(false); all(); } } }); watch.observe(cv);
    return { load, stop() { gone = true; watch.disconnect(); win.cancelAnimationFrame(frame); }, get state() { return { M, L, by, found, sel, at, look }; } };
  }
  root.AIBrain = { model, layout, todo, mount, base, groupOf, SORTING };
})(typeof globalThis !== "undefined" ? globalThis : this);

/* The Obsidian side: gives the map the notes of this vault. It has no network code and never writes to a note. */
const { Plugin, ItemView, TFile, Notice } = require("obsidian"); const KIND = "ai-brain-map";
const source = (app) => ({
  async load() {
    const cache = app.metadataCache, notes = app.vault.getMarkdownFiles().map((f) => { const m = cache.getFileCache(f) || {}; return { path: f.path, at: f.stat.mtime, fm: m.frontmatter || {}, links: [...new Set([...(m.links || []), ...(m.frontmatterLinks || [])].map((l) => globalThis.AIBrain.base(l.link.split("#")[0])).filter(Boolean))] }; });
    const file = app.vault.getAbstractFileByPath(globalThis.AIBrain.SORTING); return { notes, sorting: file instanceof TFile ? await app.vault.cachedRead(file) : "" };
  },
  async text(path) { const f = app.vault.getAbstractFileByPath(path); return f instanceof TFile ? app.vault.cachedRead(f) : ""; },
  open(path) { const f = app.vault.getAbstractFileByPath(path); if (f instanceof TFile) app.workspace.getLeaf("tab").openFile(f); else new Notice("That note isn't there any more. Press Refresh."); }
});
class BrainView extends ItemView {
  getViewType() { return KIND; } getDisplayText() { return "AI Brain Map"; } getIcon() { return "brain-circuit"; }
  async onOpen() { this.contentEl.empty(); this.contentEl.addClass("aib-host"); this.map = globalThis.AIBrain.mount(this.contentEl.createDiv(), source(this.app)); await this.map.load(); }
  async onClose() { if (this.map) this.map.stop(); }
}
module.exports = class AIBrainMap extends Plugin {
  async onload() { this.registerView(KIND, (leaf) => new BrainView(leaf)); this.addRibbonIcon("brain-circuit", "Open AI Brain Map", () => this.show()); this.addCommand({ id: "open", name: "Open the map", callback: () => this.show() }); }
  async show() { const { workspace } = this.app; let leaf = workspace.getLeavesOfType(KIND)[0]; if (!leaf) { leaf = workspace.getLeaf("tab"); await leaf.setViewState({ type: KIND, active: true }); } workspace.revealLeaf(leaf); }
};
