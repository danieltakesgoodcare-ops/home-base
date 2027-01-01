"use strict"; /* The page's data, without any page: checked by tests/base_test.js */
(function (root) {
  const clip = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  /** An address somebody typed -> a safe one, or "". Only web pages, mail and phone: never javascript: */
  function address(s) { s = String(s ?? "").trim(); if (!s) return ""; if (/^(mailto|tel):[^\s]+$/i.test(s)) return s; if (!/^[a-z][a-z\d+.-]*:\/\//i.test(s)) { if (/^[a-z][a-z\d+.-]*:(?!\d)/i.test(s)) return ""; s = (/^(localhost|\d+\.\d+\.\d+\.\d+|\[[^\]]+\]|[^/.]+|[^/]+\.(local|lan|home|home\.arpa|internal))(:\d+)?(\/|$)/i.test(s) ? "http://" : "https://") + s; } try { const u = new URL(s); return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u.href : ""; } catch { return ""; } }
  const start = () => ({ v: 1, name: "", title: "Home Base", look: "dark", color: "blue", search: "duckduckgo", groups: [{ name: "My links", links: [] }] });
  /** Anything -> a page that can be shown. Used for what is stored and for what comes in from a file or a link. */
  function clean(d) { const s = start(); if (!d || typeof d !== "object" || !Array.isArray(d.groups)) return null;
    const groups = d.groups.slice(0, 30).map((g) => ({ name: clip(g && g.name, 40) || "Links", links: (Array.isArray(g && g.links) ? g.links : []).slice(0, 100).map((l) => ({ name: clip(l && l.name, 60), url: address(l && l.url), icon: clip(l && l.icon, 8), check: !!(l && l.check) })).filter((l) => l.url).map((l) => ({ ...l, name: l.name || new URL(l.url).hostname || l.url })) }));
    return { v: 1, name: clip(d.name, 40), title: clip(d.title, 40) || s.title, look: d.look === "light" ? "light" : "dark", color: ["blue", "green", "orange", "pink"].includes(d.color) ? d.color : "blue", search: ["duckduckgo", "google", "bing"].includes(d.search) ? d.search : "duckduckgo", groups: groups.length ? groups : s.groups }; }
  /** Apps people run at home, with the port each one normally uses. */
  const LAB = [["TrueNAS", "/ui/", "🗄️"], ["Proxmox", "https:8006", "🖥️"], ["Unraid", "/", "🗄️"], ["Synology", ":5000", "🗄️"], ["Portainer", "https:9443", "📦"], ["Jellyfin", ":8096", "🎬"], ["Plex", ":32400/web", "🎬"], ["Immich", ":2283", "📷"], ["Nextcloud", ":8080", "☁️"], ["Home Assistant", ":8123", "🏠"], ["Pi-hole", "/admin/", "🛡️"], ["AdGuard Home", ":3000", "🛡️"], ["Uptime Kuma", ":3001", "💓"], ["Grafana", ":3000", "📈"], ["Open WebUI", ":3000", "🧠"], ["Paperless", ":8000", "📄"]];
  /** A server's name and an app -> its usual address. host: "192.168.1.20" or "nas.local" */
  function lab(host, name) { const h = String(host ?? "").trim().replace(/^https?:\/\//i, "").replace(/[/:].*$/, ""), a = LAB.find((x) => x[0] === name); if (!a || !/^[a-z\d]([a-z\d.-]*[a-z\d])?$/i.test(h)) return null; const s = a[1].startsWith("https:"); return { name, icon: a[2], check: true, url: address(s ? `https://${h}:${a[1].slice(6)}` : `http://${h}${a[1]}`) }; }
  const pack = (d) => { const b = new TextEncoder().encode(JSON.stringify(d)); let bin = ""; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  function unpack(s) { try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))))); } catch { return null; } }
  /** Links around their group, groups around the middle. Every place depends only on the numbers, so the map doesn't jump. */
  function mind(groups, w, h) { const L = groups.filter((g) => g.links.length), cx = w / 2, cy = h / 2, all = L.reduce((n, g) => n + g.links.length + 1, 0), out = []; let a = -Math.PI / 2;
    for (const g of L) { const part = (g.links.length + 1) / all * Math.PI * 2, m = a + part / 2, gx = cx + Math.cos(m) * w * .2, gy = cy + Math.sin(m) * h * .2;
      out.push({ name: g.name, x: gx, y: gy, links: g.links.map((l, i) => { const t = a + part * (i + .75) / (g.links.length + .5), r = i % 2 && g.links.length > 4 ? .34 : .43; return { l, x: cx + Math.cos(t) * w * r, y: cy + Math.sin(t) * h * r }; }) }); a += part; } return out; }
  /** Notes -> who links to whom. files: [{ path, text }] */
  function graph(files) { const base = (p) => p.replace(/^.*\//, "").replace(/\.(md|markdown)$/i, ""), by = new Map(); files.forEach((f, i) => { for (const k of [f.path.replace(/\.(md|markdown)$/i, "").toLowerCase(), base(f.path).toLowerCase()]) if (!by.has(k)) by.set(k, i); });
    const find = (t) => by.get(t.split("#")[0].split("|")[0].trim().replace(/\.md$/i, "").toLowerCase()), nodes = files.map((f) => ({ name: base(f.path), path: f.path, links: new Set() })), edges = [];
    files.forEach((f, i) => { const to = [...f.text.matchAll(/\[\[([^\]\n]+)\]\]/g)].map((m) => m[1]); for (const m of f.text.matchAll(/\]\(([^)\s]+\.md)(?:#[^)]*)?\)/gi)) { try { to.push(decodeURIComponent(m[1])); } catch { to.push(m[1]); } }
      for (const t of to) { const j = find(t) ?? find(base(t)); if (j === undefined || j === i || nodes[i].links.has(j)) continue; if (!nodes[j].links.has(i)) edges.push([i, j]); nodes[i].links.add(j); nodes[j].links.add(i); } });
    return { nodes, edges, find }; }
  const tasks = (files) => files.flatMap((f) => f.text.split("\n").flatMap((l, line) => { const m = /^\s*(?:[-*+]|\d+\.)\s+\[ \]\s+(.+)$/.exec(l); return m ? [{ path: f.path, line, text: m[1].trim() }] : []; }));
  /** Ticks one line, if it's still the line you saw. */
  function tick(text, line, was, on) { const L = text.split("\n"); if (L[line] === undefined || !L[line].includes(was)) return null; const n = L[line].replace(/\[[ xX]\]/, on ? "[x]" : "[ ]"); if (n === L[line]) return null; L[line] = n; return L.join("\n"); }
  const api = { address, start, clean, pack, unpack, mind, graph, tasks, tick, LAB, lab }; if (typeof module !== "undefined") module.exports = api; else root.Base = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
