"use strict"; // node tests/brain_map_test.js
const assert = require("node:assert/strict"), test = require("node:test"), { readFileSync } = require("node:fs"), { join } = require("node:path");
const code = readFileSync(join(__dirname, "../brain-map/ai-brain-map/main.js"), "utf8"), plugin = {}; new Function("require", "module", code)(() => ({ Plugin: class {}, ItemView: class {} }), plugin);
const { model, groupOf, layout, todo } = globalThis.AIBrain, N = (path, fm = {}, links = []) => ({ path, fm, links, at: 0 });
const notes = [N("Projects/Robot arm.md", { brain: "topic" }), N("Chats/Topics/Home lab.md"),
  N("Chats/2026-12-01 Motor turns the wrong way.md", { brain: "chat", tool: "ChatGPT", topics: ["Robot arm"], date: "2026-12-01" }), N("Chats/2026-12-02 Pick a server.md", { source: "Claude Code", chat_id: "x-1", topics: "Home lab", messages: "7" }), N("Chats/2026-12-03 Hello.md", { brain: "chat", tool: "Some new AI" }),
  N("School/Circuits/Filters.md"), N("School/Parts list.md", {}, ["Robot arm"]), N("Ideas.md", { source: "a book" }), N("Movies.md"), N("AI Brain/Sorting.md", {}, ["Movies", "Home lab"])];
const M = model(notes, "- [[Movies]] goes to [[Home lab]]"), dot = (name) => M.dots.find((d) => d.title === name), group = (name) => groupOf(dot(name), "topic");

test("a chat keeps its tool, its project and its date", () => { const d = dot("Motor turns the wrong way"); assert.deepEqual([d.tool, d.own, group(d.title), new Date(d.at).getFullYear()], ["ChatGPT", false, "Robot arm", 2026]); assert.deepEqual([dot("Pick a server").tool, group("Pick a server"), dot("Pick a server").messages], ["Claude Code", "Home lab", 7]); });
test("a note goes to the project it links to, else to its top folder, else to My notes", () => assert.deepEqual(["Parts list", "Filters", "Ideas"].map(group), ["Robot arm", "School", "My notes"]));
test("the sorting note puts a note into a project without changing it", () => assert.equal(group("Movies"), "Home lab"));
test("a chat without a project is on the list of what needs a look", () => { assert.equal(group("Hello"), "Not sorted yet"); assert.deepEqual(todo(M).map((t) => t.text), ["1 chat without a topic"]); });
test("a project is a circle, not a dot, and the sorting note is neither", () => assert.deepEqual([M.topics.sort(), M.dots.length], [["Home lab", "Robot arm"], 7]));
test("the same notes always give the same picture", () => { const a = layout(M, "topic"), b = layout(model(notes, "- [[Movies]] goes to [[Home lab]]"), "topic"); assert.equal(a.pos.filter(Boolean).length, M.dots.length); assert.deepEqual(a, b); });
test("it only reads, and never uses the internet", () => { assert.deepEqual([...new Set([...code.matchAll(/\bvault\.(\w+)/g)].map((m) => m[1]))].sort(), ["cachedRead", "getAbstractFileByPath", "getMarkdownFiles"]); assert.doesNotMatch(code, /\bfetch\(|requestUrl|XMLHttpRequest|WebSocket|innerHTML/); });
test("the plugin is a plugin", () => { const m = JSON.parse(readFileSync(join(__dirname, "../brain-map/ai-brain-map/manifest.json"), "utf8")); assert.equal(typeof plugin.exports, "function"); assert.match(m.version, /^\d+\.\d+\.\d+$/); assert.equal(m.id, "ai-brain-map"); });
