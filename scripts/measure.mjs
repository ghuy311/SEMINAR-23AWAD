#!/usr/bin/env node
// npm run measure            (from the repository root; needs only Node >= 20, no packages)
// Options: --config <file>  --runs <n>
//
// Implements EXPERIMENT_SPEC.md section 6. For each implementation it counts
//   javascript_loc          logical, non-empty, non-comment JavaScript lines (scripts/lib/count-loc.mjs)
//   javascript_raw_bytes    UTF-8 bytes of the same files
//   javascript_gzip_bytes   gzip level 9 (node:zlib) of each file, summed
// over the files LISTED in scripts/measure.config.json, after checking the page loads exactly
// those scripts. It also checks the fair-comparison controls and the baseline/native rules of
// sections 2.2, 2.3 and 4.1.1. Writes results/measurements/{loc,js-bytes,summary}.json.
// It reads source files only; it never modifies them.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { countLoc, stripComments } from './lib/count-loc.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const config = JSON.parse(fs.readFileSync(path.resolve(ROOT, opt('--config', 'scripts/measure.config.json')), 'utf8'));
const runs = Number(opt('--runs', config.verificationRuns));
const outDir = path.resolve(ROOT, config.outDir);
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const problems = new Set(); // a Set: every verification run reports the same problem
const problem = (m) => problems.add(m);
if (!Number.isInteger(runs) || runs < 1) { console.error('measure: --runs must be a positive integer'); process.exit(1); }

const attr = (attrs, name) => {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attrs);
  return m ? (m[2] ?? m[3] ?? m[4]) : null;
};
const git = (cmd) => { try { return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return null; } };
const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---- inspect one implementation page --------------------------------------
function inspect(impl) {
  const htmlPath = path.resolve(ROOT, impl.html);
  if (!fs.existsSync(htmlPath)) { problem(`${impl.name}: ${impl.html} does not exist`); return null; }
  const html = fs.readFileSync(htmlPath, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const dir = path.dirname(htmlPath);

  // 1. scripts the page really loads must equal the listed implementation files
  const loaded = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const type = (attr(m[1], 'type') ?? '').toLowerCase();
    if (!['', 'module', 'text/javascript', 'application/javascript'].includes(type)) continue;
    const src = attr(m[1], 'src');
    if (!src) { if (m[2].trim()) problem(`${impl.name}: inline <script> found; extract it to a listed file (spec 6.1)`); continue; }
    if (/^(https?:)?\/\//i.test(src)) { problem(`${impl.name}: third-party/remote script ${src} is not allowed (spec 6.1)`); continue; }
    loaded.push(rel(path.resolve(dir, src)));
  }
  const listed = [...impl.javascriptFiles].sort();
  if (JSON.stringify([...loaded].sort()) !== JSON.stringify(listed)) {
    problem(`${impl.name}: page loads [${loaded.join(', ')}] but config lists [${listed.join(', ')}]; update the inventory (spec 3.3)`);
  }
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html)) problem(`${impl.name}: inline event-handler attribute found (spec 6.1)`);

  // 2. per-file metrics
  const files = impl.javascriptFiles.map((f) => {
    const p = path.resolve(ROOT, f);
    if (!fs.existsSync(p)) { problem(`${impl.name}: listed file ${f} does not exist`); return null; }
    const buf = fs.readFileSync(p);
    const code = stripComments(buf.toString('utf8'));
    if (impl.name === 'baseline' && /\b(preventDefault|stopPropagation|stopImmediatePropagation)\b/.test(code)) problem(`baseline: ${f} cancels events (spec 4.1.1 acceptance criteria)`);
    if (impl.name === 'baseline' && /["'](Enter|Space)["']|key\s*===\s*["']\s["']/.test(code)) problem(`baseline: ${f} has a custom Enter/Space handler (spec 4.1.1)`);
    if (impl.name === 'native' && /\b(showPopover|hidePopover|togglePopover)\b/.test(code)) problem(`native: ${f} uses imperative popover methods; document the exception (spec 2.2)`);
    return { path: f, sha256: sha(buf), loc: countLoc(buf.toString('utf8')), raw_bytes: buf.length, gzip_bytes: zlib.gzipSync(buf, { level: 9 }).length };
  }).filter(Boolean);

  // 3. fixed content (spec 2.4 / 4.1.1): trigger label, panel text, panel semantics
  const trig = /<button\b([^>]*\bclass="[^"]*\btrigger\b[^"]*"[^>]*)>([\s\S]*?)<\/button>/i.exec(html);
  const panel = new RegExp(`<div\\b([^>]*\\bid="${config.fixedContent.panelId}"[^>]*)>([\\s\\S]*?)</div>`, 'i').exec(html);
  if (!trig || !panel) problem(`${impl.name}: trigger or #${config.fixedContent.panelId} not found`);
  const fixed = {
    trigger_label: trig ? textOf(trig[2]) : null,
    trigger_type: trig ? attr(trig[1], 'type') : null,
    panel_text: panel ? textOf(panel[2]) : null,
    panel_role: panel ? attr(panel[1], 'role') : null,
    panel_labelledby: panel ? attr(panel[1], 'aria-labelledby') : null
  };

  // 4. stylesheets
  const sheets = [...html.matchAll(/<link\b([^>]*)>/gi)].filter((m) => (attr(m[1], 'rel') ?? '').toLowerCase() === 'stylesheet')
    .map((m) => rel(path.resolve(dir, attr(m[1], 'href'))));
  return { files, fixed, sheets, html_sha256: sha(fs.readFileSync(htmlPath)) };
}

// ---- one verification run --------------------------------------------------
function oneRun() {
  const out = {};
  for (const impl of config.implementations) out[impl.name] = inspect(impl);
  return out;
}
const total = (r, k) => r.files.reduce((a, f) => a + f[k], 0);
const all = [];
for (let n = 1; n <= runs; n++) all.push({ run: n, timestamp: new Date().toISOString(), result: oneRun() });
const first = all[0].result;
const [A, B] = config.implementations;
if (problems.size === 0) {
  if (JSON.stringify(first[A.name].fixed) !== JSON.stringify(first[B.name].fixed)) problem(`fixed content differs between implementations: ${JSON.stringify(first[A.name].fixed)} vs ${JSON.stringify(first[B.name].fixed)}`);
  const shared = first[B.name].sheets, extra = first[A.name].sheets.filter((s) => !shared.includes(s));
  if (!shared.every((s) => first[A.name].sheets.includes(s))) problem('baseline does not use the same shared stylesheet(s) as native');
  if (JSON.stringify(extra.sort()) !== JSON.stringify([...A.extraStylesheets].sort())) problem(`baseline extra stylesheets [${extra}] differ from config [${A.extraStylesheets}]`);
}
if (problems.size) { console.error('\nmeasure: cannot produce a fair measurement:\n' + [...problems].map((p) => '  - ' + p).join('\n') + '\n'); process.exit(2); }

const stable = all.every((r) => JSON.stringify(r.result) === JSON.stringify(first));
const commit = git('git rev-parse HEAD');
const meta = {
  study: config.study,
  commit,
  commit_dirty: commit ? git('git status --porcelain -- src scripts package.json') !== '' : null, // inputs only: src/, scripts/, package.json
  commit_note: commit ? undefined : 'not a git checkout; commit unavailable',
  timestamp: new Date().toISOString(),
  environment: { os: `${os.type()} ${os.release()} ${os.arch()}`, runtime: `node ${process.version}`, gzip: `node:zlib gzip level 9, zlib ${process.versions.zlib}` }
};
const staticNote = 'Static measurement: for fixed source files the result is deterministic. The verification runs re-read the files to confirm reproducibility; they are not independent observations (EXPERIMENT_SPEC.md 6.3), so the spread is 0 by construction.';
const verification = { runs, all_identical: stable, note: staticNote, per_run: all.map((r) => ({ run: r.run, timestamp: r.timestamp, loc: Object.fromEntries(config.implementations.map((i) => [i.name, total(r.result[i.name], 'loc')])), raw_bytes: Object.fromEntries(config.implementations.map((i) => [i.name, total(r.result[i.name], 'raw_bytes')])), gzip_bytes: Object.fromEntries(config.implementations.map((i) => [i.name, total(r.result[i.name], 'gzip_bytes')])) })) };

const records = (metricKey, fields) => config.implementations.map((i) => ({
  ...meta, implementation: i.name,
  included_files: first[i.name].files.map((f) => ({ path: f.path, sha256: f.sha256, ...Object.fromEntries(fields.map(([o, k]) => [o, f[k]])) })),
  metrics: Object.fromEntries(fields.map(([o, k]) => [metricKey[o], total(first[i.name], k)]))
}));
const loc = { ...meta, rules: 'Logical non-empty JavaScript lines in the listed files, comment-only and blank lines excluded; scripts/lib/count-loc.mjs. No inline scripts, no third-party code.', records: records({ loc: 'javascript_loc' }, [['loc', 'loc']]), verification: { runs, all_identical: stable, note: staticNote, per_run: verification.per_run.map((r) => ({ run: r.run, timestamp: r.timestamp, loc: r.loc })) } };
const bytes = { ...meta, rules: 'UTF-8 bytes of the same listed files. Gzip: node:zlib level 9 per file, summed. Minified bytes: not measured (null).', records: records({ raw: 'javascript_raw_bytes', gzip: 'javascript_gzip_bytes' }, [['raw', 'raw_bytes'], ['gzip', 'gzip_bytes']]).map((r) => ({ ...r, metrics: { ...r.metrics, javascript_minified_bytes: null } })), verification: { runs, all_identical: stable, note: staticNote, per_run: verification.per_run.map((r) => ({ run: r.run, timestamp: r.timestamp, raw_bytes: r.raw_bytes, gzip_bytes: r.gzip_bytes })) } };
const pct = (base, nat) => (base === 0 ? null : Number((((base - nat) / base) * 100).toFixed(2)));
const m = (name, k) => total(first[name], k);
const summary = { ...meta, fixed_content_verified: first[A.name].fixed, differences_by_design: { baseline_extra_stylesheets: A.extraStylesheets }, results: Object.fromEntries([['javascript_loc', 'loc'], ['javascript_raw_bytes', 'raw_bytes'], ['javascript_gzip_bytes', 'gzip_bytes']].map(([label, k]) => [label, { baseline: m(A.name, k), native: m(B.name, k), reduction_pct: pct(m(A.name, k), m(B.name, k)) }])), verification_runs: runs, all_runs_identical: stable, note: 'Reduction % = (baseline - native) / baseline * 100; null if baseline is 0. Source-code volume only; not a runtime, maintainability or quality claim.' };

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'loc.json'), JSON.stringify(loc, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'js-bytes.json'), JSON.stringify(bytes, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');

const pad = (s, w) => String(s).padEnd(w);
console.log(`\nStatic JavaScript cost (${runs} verification runs, all identical: ${stable})\n`);
console.log(pad('metric', 24) + pad('baseline', 12) + pad('native', 12) + 'reduction');
for (const [k, v] of Object.entries(summary.results)) console.log(pad(k, 24) + pad(v.baseline, 12) + pad(v.native, 12) + (v.reduction_pct === null ? 'n/a' : v.reduction_pct + '%'));
console.log(`\nFiles counted: ${config.implementations.map((i) => `${i.name}=[${i.javascriptFiles.join(', ') || 'none'}]`).join('  ')}`);
console.log(`Commit: ${commit ?? 'unavailable (not a git checkout)'}${meta.commit_dirty ? ' (uncommitted changes)' : ''}`);
console.log(`Output: ${rel(outDir)}/loc.json, js-bytes.json, summary.json\n`);
if (!stable) { console.error('measure: runs disagree; source changed during measurement'); process.exit(3); }
