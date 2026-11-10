// Vendors three.js for offline use. Run once (needs internet); commit the output.
//   node tools/vendor-three.js            download + bundle
//   node tools/vendor-three.js --bundle   rebuild the bundle from vendor/src only (no network)
//
// Why a bundle: from file:// (double-click) Chrome blocks ES module imports between local files
// (CORS, origin "null"), so a vendored import map cannot work. The app needs ONE classic script.
//
// What it does:
//  1. Downloads three@0.160.0 build/three.module.js and the addons the app uses, plus everything
//     they import (followed recursively), into vendor/src/three@0.160.0/<same layout as the npm package>.
//  2. Downloads the Inter variable font (latin + latin-ext + greek subsets) into vendor/fonts/.
//  3. Writes vendor/three-bundle.js: a tiny module registry. Each ES module becomes a function
//     (exports, require); the import/export forms three.js uses are rewritten by string transforms:
//       import { A, B as C } from '...'   ->  const { A, B: C } = require('...')
//       import * as X from '...'          ->  const X = require('...')
//       import X from '...' / import '...'  (default / side-effect)
//       export { A, B as C }              ->  exports.A = A; exports.C = B   (at the end of the module)
//       export { A } from '...' / export * from '...'
//       export const|let|var|function|class X   ->  declaration kept, exports.X = X at the end
//       export default <expr|function|class>
//     Specifiers: the bare 'three' maps to build/three.module.js; relative paths resolve against the
//     importing file. Anything else (dynamic import(), import.meta, unknown export forms) aborts the build.
//     Exports are assigned once the module body has run; that is safe because these modules have no
//     import cycles (checked below).
//  4. At the end the bundle sets window.THREE and NF.addons exactly as the old boot module did.
const fs = require('fs');
const path = require('path');

const VER = '0.160.0';
const CDN = `https://cdn.jsdelivr.net/npm/three@${VER}/`;
const ROOT = path.join(__dirname, '..', 'vendor');
const SRC = path.join(ROOT, 'src', `three@${VER}`);
const CORE = 'build/three.module.js';
const ADDONS = {
  OrbitControls: 'examples/jsm/controls/OrbitControls.js',
  EffectComposer: 'examples/jsm/postprocessing/EffectComposer.js',
  RenderPass: 'examples/jsm/postprocessing/RenderPass.js',
  UnrealBloomPass: 'examples/jsm/postprocessing/UnrealBloomPass.js',
  OutputPass: 'examples/jsm/postprocessing/OutputPass.js',
  Line2: 'examples/jsm/lines/Line2.js',
  LineMaterial: 'examples/jsm/lines/LineMaterial.js',
  LineGeometry: 'examples/jsm/lines/LineGeometry.js',
  CSS2DRenderer: 'examples/jsm/renderers/CSS2DRenderer.js',
  CSS2DObject: 'examples/jsm/renderers/CSS2DRenderer.js',
};
// Inter variable font, same files Google Fonts serves for family=Inter:wght@400;500;600.
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap';
const FONT_SUBSETS = ['latin', 'latin-ext', 'greek'];

const STR = `['"]([^'"\\n]+)['"]`;   // one capture group: the specifier

function specifiers(code) {
  const out = [];
  const re = new RegExp(`^\\s*(?:import|export)\\b[^;'"]*?(?:from\\s*)?${STR}`, 'gm');
  let m; while ((m = re.exec(code))) out.push(m[1]);
  return out;
}
function resolve(fromFile, spec) {
  if (spec === 'three') return CORE;
  if (spec.startsWith('.')) return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), spec));
  throw new Error(`${fromFile}: unsupported specifier '${spec}'`);
}

async function get(url, binary) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return binary ? Buffer.from(await r.arrayBuffer()) : r.text();
}

async function download() {
  const seen = new Set(); const queue = [CORE, ...new Set(Object.values(ADDONS))];
  while (queue.length) {
    const f = queue.shift(); if (seen.has(f)) continue; seen.add(f);
    const code = await get(CDN + f);
    fs.mkdirSync(path.dirname(path.join(SRC, f)), { recursive: true });
    fs.writeFileSync(path.join(SRC, f), code);
    console.log('  ' + f + '  ' + code.length + ' B');
    for (const s of specifiers(code)) queue.push(resolve(f, s));
  }
  fs.writeFileSync(path.join(ROOT, 'LICENSE-three.txt'), await get(CDN + 'LICENSE'));
  // Fonts: parse the Google CSS, keep the subsets we want.
  const css = await get(FONT_CSS);
  const fontDir = path.join(ROOT, 'fonts'); fs.mkdirSync(fontDir, { recursive: true });
  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g)];
  const seenUrl = new Map(); const faces = [];
  for (const [, subset, body] of blocks) {
    if (!FONT_SUBSETS.includes(subset)) continue;
    const url = body.match(/url\(([^)]+)\)/)[1];
    const range = body.match(/unicode-range:\s*([^;]+);/)[1].trim();
    const weight = body.match(/font-weight:\s*([^;]+);/)[1].trim();
    const file = `inter-${subset}.woff2`;
    if (!seenUrl.has(url)) { const buf = await get(url, true); fs.writeFileSync(path.join(fontDir, file), buf); seenUrl.set(url, file); console.log('  fonts/' + file + '  ' + buf.length + ' B  (' + url + ')'); }
    const f = faces.find(x => x.subset === subset);   // one variable file serves every weight
    if (f) f.weights.push(+weight); else faces.push({ subset, file: seenUrl.get(url), range, weights: [+weight] });
  }
  for (const f of faces) { f.weight = Math.min(...f.weights) + ' ' + Math.max(...f.weights); delete f.weights; }
  fs.writeFileSync(path.join(fontDir, 'faces.json'), JSON.stringify(faces, null, 1) + '\n');
  fs.writeFileSync(path.join(fontDir, 'LICENSE.txt'), 'Inter by Rasmus Andersson, SIL Open Font License 1.1: https://github.com/rsms/inter/blob/master/LICENSE.txt\nSource: ' + FONT_CSS + '\n');
}

// ---- ES module -> registry function ---------------------------------------------------------
function transform(file, code) {
  const deps = [];
  const exp = [];          // [exportedName, localExpr]
  const req = s => { const r = resolve(file, s); deps.push(r); return `require(${JSON.stringify(r)})`; };
  const names = list => list.split(',').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^([\w$]+)(?:\s+as\s+([\w$]+))?$/); if (!m) throw new Error(`${file}: bad name list '${s}'`); return [m[1], m[2] || m[1]]; });
  let n = 0; const tmp = () => `__m${n++}`;
  // `export const a = 1, b = 2;` would only export `a`: refuse it (three.js does not use it).
  if (/^export\s+(?:const|let|var)\s+[\w$]+\s*=[^;\n]*,\s*[\w$]+\s*=[^;]*;\s*$/m.test(code)) throw new Error(`${file}: multi-declarator export`);
  if (/\bimport\s*\(|import\.meta/.test(code)) throw new Error(`${file}: dynamic import / import.meta not supported`);

  code = code
    // import { A, B as C } from '...'
    .replace(new RegExp(`^import\\s*{([^}]*)}\\s*from\\s*${STR};?`, 'gm'), (_, l, s) =>
      `const { ${names(l).map(([a, b]) => a === b ? a : `${a}: ${b}`).join(', ')} } = ${req(s)};`)
    // import * as X from '...'
    .replace(new RegExp(`^import\\s*\\*\\s*as\\s+([\\w$]+)\\s*from\\s*${STR};?`, 'gm'), (_, x, s) => `const ${x} = ${req(s)};`)
    // import X from '...'
    .replace(new RegExp(`^import\\s+([\\w$]+)\\s*from\\s*${STR};?`, 'gm'), (_, x, s) => `const ${x} = ${req(s)}.default;`)
    // import '...'
    .replace(new RegExp(`^import\\s*${STR};?`, 'gm'), (_, s) => `${req(s)};`)
    // export * from '...'
    .replace(new RegExp(`^export\\s*\\*\\s*from\\s*${STR};?`, 'gm'), (_, s) => { const t = tmp(); exp.push(['*', t]); return `const ${t} = ${req(s)};`; })
    // export { A as B } from '...'
    .replace(new RegExp(`^export\\s*{([^}]*)}\\s*from\\s*${STR};?`, 'gm'), (_, l, s) => { const t = tmp(); for (const [a, b] of names(l)) exp.push([b, `${t}.${a}`]); return `const ${t} = ${req(s)};`; })
    // export { A, B as C }
    .replace(/^export\s*{([^}]*)};?/gm, (_, l) => { for (const [a, b] of names(l)) exp.push([b, a]); return ''; })
    // export default function/class X  |  export default <expr>
    .replace(/^export\s+default\s+((?:async\s+)?function\*?|class)\s+([\w$]+)/gm, (_, k, x) => { exp.push(['default', x]); return `${k} ${x}`; })
    .replace(/^export\s+default\s+/gm, () => { exp.push(['default', '__default']); return 'const __default = '; })
    // export const|let|var|function|class X
    .replace(/^export\s+((?:const|let|var)\s+([\w$]+)|(?:async\s+)?function\*?\s+([\w$]+)|class\s+([\w$]+))/gm, (_, decl, a, b, c) => {
      exp.push([a || b || c, a || b || c]); return decl; });

  if (/^\s*(import|export)\b/m.test(code)) throw new Error(`${file}: unhandled import/export:\n` + code.match(/^\s*(import|export)\b.*$/m)[0]);
  const tail = exp.map(([name, local]) => name === '*'
    ? `for (const k in ${local}) if (k !== 'default' && !(k in exports)) exports[k] = ${local}[k];`
    : `exports[${JSON.stringify(name)}] = ${local};`).join('\n');
  return { code: `${code}\n${tail}\n`, deps };
}

function bundle() {
  const files = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : p.endsWith('.js') && files.push(path.relative(SRC, p).split(path.sep).join('/')); } };
  walk(SRC); files.sort((a, b) => (a === CORE ? -1 : b === CORE ? 1 : a.localeCompare(b)));
  const mods = {}; for (const f of files) mods[f] = transform(f, fs.readFileSync(path.join(SRC, f), 'utf8'));
  // no cycles, and every dependency is present
  const state = {}; const visit = (f, trail) => { if (!mods[f]) throw new Error(`missing module ${f} (from ${trail})`); if (state[f] === 2) return; if (state[f] === 1) throw new Error('import cycle: ' + trail + ' -> ' + f); state[f] = 1; for (const d of mods[f].deps) visit(d, trail + ' -> ' + f); state[f] = 2; };
  for (const f of files) visit(f, 'root');
  for (const f of new Set(Object.values(ADDONS))) if (!mods[f]) throw new Error('addon not vendored: ' + f);

  const license = fs.readFileSync(path.join(ROOT, 'LICENSE-three.txt'), 'utf8').trim();
  let out = `/*! three.js r${VER.split('.')[1]} (three@${VER}) + addons, bundled for file:// use by tools/vendor-three.js. Do not edit; rebuild with node tools/vendor-three.js --bundle.\n${license.replace(/\*\//g, '* /')}\n*/\n`;
  out += `(function () {\n'use strict';\nconst __defs = {}, __cache = {};\nfunction require(id) {\n  if (__cache[id]) return __cache[id];\n  const exports = __cache[id] = {};\n  __defs[id](exports, require);\n  return exports;\n}\n`;
  for (const f of files) out += `\n// ---- ${f} ----\n__defs[${JSON.stringify(f)}] = function (exports, require) {\n${mods[f].code}};\n`;
  out += `\nconst __t = require(${JSON.stringify(CORE)});\n`;
  out += `const THREE = {}; for (const k in __t) THREE[k] = __t[k];\nwindow.THREE = Object.freeze(THREE);\n`;
  out += `window.NF = window.NF || {};\nNF.addons = {\n${Object.entries(ADDONS).map(([k, f]) => `  ${k}: require(${JSON.stringify(f)}).${k}`).join(',\n')}\n};\n})();\n`;
  fs.writeFileSync(path.join(ROOT, 'three-bundle.js'), out);
  console.log(`vendor/three-bundle.js  ${out.length} B, ${files.length} modules`);
}

(async () => {
  if (!process.argv.includes('--bundle')) { console.log('downloading into vendor/ ...'); await download(); }
  bundle();
})().catch(e => { console.error(e.message || e); process.exit(1); });
