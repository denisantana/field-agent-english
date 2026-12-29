#!/usr/bin/env node
/* Repo sanity checks — zero deps, run locally or in CI: `node scripts/check.mjs` */
import fs from "node:fs";
import vm from "node:vm";

const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
let failures = 0;
const fail = msg => { failures++; console.error(`  ✗ ${msg}`); };
const ok = msg => console.log(`  ✓ ${msg}`);

// --- 1. i18n dictionaries: key parity across languages + coverage of markup/code keys
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(read("i18n.js"), sandbox);
const dicts = sandbox.window.I18N || {};
const langs = Object.keys(dicts);
if (!langs.includes("id") || !langs.includes("en")) fail("I18N must define at least 'id' and 'en'");

const enKeys = new Set(Object.keys(dicts.en || {}));
for (const lang of langs) {
  for (const k of enKeys) {
    if (!(k in dicts[lang])) fail(`i18n: key "${k}" missing in "${lang}"`);
  }
  for (const k of Object.keys(dicts[lang])) {
    if (!enKeys.has(k)) fail(`i18n: key "${k}" exists only in "${lang}"`);
  }
}
ok(`i18n: ${enKeys.size} keys × ${langs.length} languages checked`);

const html = read("index.html");
const app = read("app.js");
const usedKeys = new Set([
  ...[...html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)].map(m => m[1]),
  ...[...app.matchAll(/\bt\("([^"]+)"/g)].map(m => m[1]),
  "wb.status.new", "wb.status.learning", "wb.status.mastered" // built via template
]);
for (const k of usedKeys) {
  for (const lang of langs) if (!(k in dicts[lang])) fail(`i18n key "${k}" used but missing in "${lang}"`);
}
ok(`i18n: ${usedKeys.size} referenced keys resolve`);

// --- 2. el("id") references in app.js must exist in index.html
const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const dynamicIds = new Set(); // ids rendered via innerHTML in app.js templates
for (const m of app.matchAll(/id="([^"]+)"/g)) dynamicIds.add(m[1]);
for (const m of app.matchAll(/\bel\("([^"]+)"/g)) {
  const id = m[1];
  if (!htmlIds.has(id) && !dynamicIds.has(id)) fail(`el("${id}") has no matching element`);
}
ok("dom: all el() ids resolve");

// --- 3. html tag balance — catches unclosed divs that silently nest siblings
// (e.g. wordbank-modal ending up inside settings-modal)
const VOID_TAGS = new Set(["area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"]);
const RAW_TAGS = new Set(["script","style","textarea","template"]);
const tagRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const stack = [];
const failsBefore = failures;
let tm;
while ((tm = tagRe.exec(html))) {
  if (tm[0].startsWith("<!--")) continue;
  const name = tm[1].toLowerCase();
  if (VOID_TAGS.has(name) || /\/\s*>$/.test(tm[0])) continue;
  const line = html.slice(0, tm.index).split("\n").length;
  if (tm[0][1] === "/") {
    const top = stack.pop();
    if (!top) fail(`html: stray </${name}> at line ${line}`);
    else if (top.name !== name) {
      fail(`html: </${name}> at line ${line} but <${top.name}> from line ${top.line} still open`);
      const match = stack.findLastIndex(t => t.name === name);
      if (match >= 0) stack.length = match; // recover: treat inners as implicitly closed
    }
    continue;
  }
  if (RAW_TAGS.has(name)) {
    const closeRe = new RegExp(`</${name}\\s*>`, "gi");
    closeRe.lastIndex = tagRe.lastIndex;
    const c = closeRe.exec(html);
    tagRe.lastIndex = c ? closeRe.lastIndex : html.length;
    continue;
  }
  stack.push({ name, line });
}
if (stack.length) {
  fail(`html: unclosed tag(s): ${stack.slice(0, 5).map(t => `<${t.name}> line ${t.line}`).join(", ")}`);
} else if (failures === failsBefore) ok("html: all tags balanced");

// --- 4. word-pack JSON files parse + carry customWords
for (const f of fs.readdirSync(new URL("../", import.meta.url)).filter(f => f.endsWith(".json") && f !== "jsconfig.json" && f !== "visitors.json")) {
  try {
    const j = JSON.parse(read(f));
    if (!Array.isArray(j.customWords)) fail(`${f}: no customWords array`);
    else ok(`${f}: valid pack, ${j.customWords.length} words`);
  } catch (e) {
    fail(`${f}: ${e.message}`);
  }
}

// --- 5. config loads
vm.runInContext(read("config.js"), sandbox);
if (!sandbox.window.APP_CONFIG?.appName) fail("config.js: APP_CONFIG.appName missing");
else ok("config: APP_CONFIG loads");

// --- 6. data.js parses + built-in vocab stays frozen at sprint 1 (ids 1–100)
vm.runInContext(read("data.js"), sandbox);
const coreWords = vm.runInContext("CORE_100_WORDS", sandbox);
if (!Array.isArray(coreWords) || coreWords.length !== 100
    || !coreWords.every((row, i) => Array.isArray(row) && row[0] === i + 1)) {
  fail("data: CORE_100_WORDS must stay exactly sprint 1 — 100 words, ids 1–100 (new vocabulary ships as JSON word packs, not edits here)");
} else {
  ok("data: CORE_100_WORDS frozen at sprint 1 (100 words, ids 1–100)");
}

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
