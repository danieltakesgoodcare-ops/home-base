/* The brain map without Obsidian: choose a folder, and nothing leaves the device.
   The map itself is the plugin's own file, so there is only one. These two names stand in for Obsidian. */
window.require = () => ({ Plugin: class {}, ItemView: class {} }); window.module = {};
addEventListener("DOMContentLoaded", () => {
  "use strict"; const $ = (s) => document.querySelector(s), files = new Map(); let map = null, folder = null, sorting = "", notes = [];
  /* the properties at the top of a note, in the two forms Obsidian writes */
  function front(t) { const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(t), o = {}; let last = ""; const val = (v) => { if (/^".*"$/.test(v)) try { return JSON.parse(v); } catch { /* shown as it is */ } return v.replace(/^(['"])(.*)\1$/, "$2"); }; for (const l of m ? m[1].split(/\r?\n/) : []) { let k = /^\s*-\s+(.*)$/.exec(l); if (k && last) { if (!Array.isArray(o[last])) o[last] = []; o[last].push(val(k[1].trim())); continue; } if ((k = /^([\w -]+):\s*(.*)$/.exec(l))) { last = k[1].trim(); const v = k[2].trim(); o[last] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(",").map((x) => val(x.trim())).filter(Boolean) : val(v); } } return o; }
  async function* walk(d, at = "") { for await (const [n, h] of d.entries()) if (!n.startsWith(".")) { if (h.kind === "directory") yield* walk(h, at + n + "/"); else yield [at + n, () => h.getFile()]; } }
  async function read(all) {
    files.clear(); notes = []; sorting = "";
    for await (const [path, get] of all) {
      if (!/\.(md|markdown)$/i.test(path) || /(^|\/)\./.test(path)) continue; const f = await get(); if (f.size > 5e6) continue;
      const t = await f.text(); files.set(path, get); if (path === AIBrain.SORTING) sorting = t;
      notes.push({ path, at: f.lastModified, fm: front(t.slice(0, 20000)), links: [...new Set([...t.replace(/```[\s\S]*?```/g, "").matchAll(/\[\[([^\]|#\n]+)/g)].map((m) => AIBrain.base(m[1].trim())))] }); if (notes.length % 100 === 0) $("#say").textContent = `Reading ${notes.length} notes…`;
    }
  }
  async function show(all) {
    await read(all); if (!notes.length) { $("#say").textContent = "There are no Markdown notes in that folder."; return; } $("#start").hidden = true; $("#map").hidden = false;
    if (!map) map = window.brainMap = AIBrain.mount($("#map"), { async load() { if (folder && map) await read(walk(folder)); return { notes, sorting }; }, async text(p) { return (await files.get(p)()).text(); }, open: null }); await map.load();
  }
  $("#pick").onclick = async () => { if (!window.showDirectoryPicker) return $("#files").click(); try { folder = await showDirectoryPicker({ id: "brain-map" }); await show(walk(folder)); } catch (e) { if (e.name !== "AbortError") $("#say").textContent = "That folder didn't open: " + e.message; } };
  $("#files").onchange = (e) => { const all = [...e.target.files].map((f) => [f.webkitRelativePath.split("/").slice(1).join("/") || f.name, async () => f]); if (all.length) show((async function* () { yield* all; })()); };
});
