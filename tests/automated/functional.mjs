#!/usr/bin/env node
// npm run test:functional -- [--browser chromium|firefox|webkit] [--runs 5]
// Automated version of the behaviour contract F01-F10 (EXPERIMENT_SPEC.md 4.1) for BOTH
// implementations, served over local HTTP like the README. Needs: npm i && npx playwright install <browser>
// Writes one JSON record to results/automated-tests/ with every attempt of every case.
// The manual harness in tests/browser-compatibility/ remains the evidence for real devices.
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const browserName = opt('--browser', 'chromium');
const runs = Number(opt('--runs', 5));
const browserType = { chromium, firefox, webkit }[browserName];
if (!browserType) { console.error(`unknown browser: ${browserName}`); process.exit(1); }
const IMPLS = ['baseline', 'native'];
// A documented behavioural difference that follows from the API's specified semantics (spec 4.3/4.4).
class Difference extends Error { }
const git = (cmd) => { try { return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return null; } };

// ---- tiny static server for the repository -------------------------------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// ---- helpers ---------------------------------------------------------------
const TRIGGER = 'button.trigger', PANEL = '#experiment-popover', OUTSIDE = 'text=Implementation boundary';
const open = (p) => p.locator(PANEL).isVisible();
const focusInfo = (p) => p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.matches('button.trigger') ? 'trigger' : (a.closest('#experiment-popover') ? 'panel' : a.tagName.toLowerCase()); });
const ariaExpanded = (p) => p.getAttribute(TRIGGER, 'aria-expanded');

// Each case returns an "observed" string; a thrown assertion is a FAIL. Fresh page per case.
const CASES = [
  ['F01', 'Initial state', async (p) => { assert.equal(await open(p), false); return 'panel not visible after load'; }],
  ['F02', 'Activate trigger opens', async (p) => { await p.click(TRIGGER); assert.equal(await open(p), true); return 'panel visible after click'; }],
  ['F03', 'Activate trigger again closes', async (p) => { await p.click(TRIGGER); await p.click(TRIGGER); assert.equal(await open(p), false); return 'panel hidden after second click'; }],
  ['F04', 'Escape closes; focus to trigger; Escape while closed is a no-op', async (p) => {
    await p.keyboard.press('Escape'); assert.equal(await open(p), false); assert.equal(await focusInfo(p), 'body');
    await p.click(TRIGGER); await p.keyboard.press('Escape');
    assert.equal(await open(p), false); assert.equal(await focusInfo(p), 'trigger');
    return 'closed-Escape no effect; open-Escape hid panel, focus=trigger';
  }],
  ['F05', 'Click outside closes; outside click not prevented', async (p) => {
    await p.click(TRIGGER);
    await p.evaluate(() => { window.__seen = null; window.addEventListener('click', (e) => { window.__seen = { prevented: e.defaultPrevented }; }); });
    await p.click(OUTSIDE);
    assert.equal(await open(p), false);
    const seen = await p.evaluate(() => window.__seen);
    assert.ok(seen, 'click did not propagate to window');
    assert.equal(seen.prevented, false);
    return 'panel hidden; click reached window with defaultPrevented=false';
  }],
  ['F06', 'Keyboard: Tab to trigger, Enter and Space activate', async (p) => {
    await p.keyboard.press('Tab'); assert.equal(await focusInfo(p), 'trigger');
    await p.keyboard.press('Enter'); assert.equal(await open(p), true);
    await p.keyboard.press('Enter'); assert.equal(await open(p), false);
    await p.keyboard.press('Space'); assert.equal(await open(p), true);
    return 'Tab reached trigger; Enter opened/closed; Space opened';
  }],
  ['F07', 'Focus stays on trigger after opening', async (p) => {
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
    assert.equal(await open(p), true); assert.equal(await focusInfo(p), 'trigger');
    return 'focus=trigger while open';
  }],
  ['F08', 'Focus on close: Escape and toggle keep/return trigger; outside click does not force it', async (p) => {
    await p.click(TRIGGER); await p.keyboard.press('Escape'); const esc = await focusInfo(p);
    await p.click(TRIGGER); await p.click(TRIGGER); const toggle = await focusInfo(p);
    await p.click(TRIGGER); await p.click(OUTSIDE); const outside = await focusInfo(p);
    const obs = `after Escape=${esc}, after toggle=${toggle}, after outside click=${outside}`;
    assert.equal(esc, 'trigger', obs); assert.equal(toggle, 'trigger', obs); assert.notEqual(outside, 'trigger', obs);
    return obs;
  }],
  ['F09', '10 open/close cycles stay consistent', async (p) => {
    for (let i = 1; i <= 10; i++) {
      await p.click(TRIGGER); assert.equal(await open(p), true, `cycle ${i} open`);
      await p.click(TRIGGER); assert.equal(await open(p), false, `cycle ${i} close`);
    }
    assert.equal(await p.locator(PANEL).count(), 1);
    return '10/10 cycles consistent, one panel element';
  }],
  ['F10', 'Click and text selection inside panel do not dismiss', async (p) => {
    await p.click(TRIGGER); await p.click('.inside'); assert.equal(await open(p), true);
    await p.dblclick('.inside'); assert.equal(await open(p), true);
    return 'panel stayed open after click and double-click inside';
  }],
  // Supplementary checks (not part of F01-F10; reported separately). X04 probes an edge case the contract implies.
  ['X01', 'Baseline only: aria-expanded matches visibility on every path', async (p, impl) => {
    if (impl !== 'baseline') return 'N/A';
    const seq = [];
    const rec = async (label) => seq.push(`${label}:${await open(p)}/${await ariaExpanded(p)}`);
    await rec('load'); await p.click(TRIGGER); await rec('open'); await p.click(TRIGGER); await rec('toggle-close');
    await p.click(TRIGGER); await p.keyboard.press('Escape'); await rec('escape-close');
    await p.click(TRIGGER); await p.click(OUTSIDE); await rec('outside-close');
    const ok = seq.every((s) => { const [, v] = s.split(':'); const [vis, exp] = v.split('/'); return vis === exp; });
    assert.ok(ok, seq.join(' '));
    return seq.join(' ');
  }],
  ['X04', 'Escape closes and restores focus to trigger after focus left it (supplementary)', async (p, impl) => {
    // F04/F08 pass trivially when the click already put focus on the trigger. Move focus away first.
    await p.click(TRIGGER); await p.evaluate(() => document.activeElement.blur());
    const before = await focusInfo(p);
    await p.keyboard.press('Escape');
    const isOpen = await open(p), after = await focusInfo(p);
    const obs = `focus before Escape=${before}, panel open after=${isOpen}, focus after Escape=${after}`;
    assert.equal(isOpen, false, obs); // closing on Escape is required of both implementations
    if (after !== 'trigger') {
      if (impl === 'baseline') assert.fail(obs); // baseline (spec 2.3) always calls trigger.focus()
      throw new Difference(`${obs}. HTML Standard, "hide a popover" step 20: focus is restored only if it is inside the popover when it closes.`);
    }
    return obs;
  }],
  ['X02', 'Panel role=region and aria-labelledby resolves to heading', async (p) => {
    const role = await p.getAttribute(PANEL, 'role'), id = await p.getAttribute(PANEL, 'aria-labelledby');
    const heading = await p.evaluate((i) => document.getElementById(i)?.textContent ?? null, id);
    assert.equal(role, 'region'); assert.equal(heading, 'Popover content');
    return `role=${role}, labelledby=${id} -> "${heading}"`;
  }],
  ['X03', 'Browser accessibility tree exposes expanded state (Chromium only)', async (p) => {
    if (browserName !== 'chromium') return 'N/A';
    const expanded = async () => {
      const cdp = await p.context().newCDPSession(p); await cdp.send('Accessibility.enable');
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const n = nodes.find((x) => x.role?.value === 'button' && x.name?.value === 'Toggle details');
      return n?.properties?.find((q) => q.name === 'expanded')?.value.value ?? false;
    };
    const before = await expanded(); await p.click(TRIGGER); const after = await expanded();
    assert.equal(before, false); assert.equal(after, true);
    return `AX expanded closed=${before}, open=${after}`;
  }]
];

// ---- run -------------------------------------------------------------------
const browser = await browserType.launch();
const version = browser.version();
const record = {
  schemaVersion: 1, testType: 'automated-playwright-functional', timestamp: new Date().toISOString(),
  browser: browserName, browserVersion: version, operatingSystem: `${os.type()} ${os.release()} ${os.arch()}`, tool: `playwright ${JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/playwright/package.json'), 'utf8')).version}`,
  node: process.version, commit: git('git rev-parse HEAD'), commitDirty: git('git rev-parse HEAD') ? git('git status --porcelain -- src tests/automated package.json') !== '' : null, viewport: '1280x720', runs, implementations: {}, crossImplementation: null
};

// Precondition probe, independent of both implementations: does a mouse click focus a plain button here?
// F04, F07 and F08 assume it does. WebKit (Safari) does not focus buttons on click, so there the trigger
// never holds focus after a click for EITHER implementation. Recorded so the evidence explains itself.
const probe = await browser.newPage();
await probe.setContent('<button id="b">b</button>');
await probe.click('#b');
record.browserBehavior = { clickFocusesButton: await probe.evaluate(() => document.activeElement?.id === 'b') };
await probe.close();

for (const impl of IMPLS) {
  const attempts = [];
  for (let run = 1; run <= runs; run++) {
    const cases = {};
    for (const [id, title, fn] of CASES) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${base}/src/${impl}/index.html`);
      let result = 'PASS', observed = '';
      try { observed = await fn(page, impl); if (observed === 'N/A') { result = 'N/A'; observed = 'not applicable to this implementation or browser'; } if (errors.length) { result = 'FAIL'; observed += ` | page errors: ${errors.join('; ')}`; } }
      catch (e) { result = e instanceof Difference ? 'DIFFERENCE' : 'FAIL'; observed = String(e.message).split('\n').slice(0, 3).join(' ').slice(0, 300); }
      cases[id] = { title, result, observed };
      await ctx.close();
    }
    attempts.push({ run, cases });
  }
  const verdict = Object.fromEntries(CASES.map(([id]) => { const v = attempts.map((a) => a.cases[id].result); return [id, v.every((x) => x === v[0]) ? v[0] : 'INCONSISTENT']; }));
  record.implementations[impl] = { verdict, f01_f10_passed: Object.entries(verdict).filter(([k, v]) => k.startsWith('F') && v === 'PASS').length, attempts };
}

// ---- cross-implementation visual equivalence (spec 2.4) ----------------------
const styleKeys = ['position', 'top', 'left', 'width', 'height', 'padding', 'margin', 'border', 'borderRadius', 'backgroundColor', 'color', 'boxShadow', 'overflow', 'fontSize', 'lineHeight'];
const snap = {};
for (const impl of IMPLS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(); await page.goto(`${base}/src/${impl}/index.html`);
  const trigger = await page.evaluate(([sel, keys]) => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { rect: [r.x, r.y, r.width, r.height], style: Object.fromEntries(keys.map((k) => [k, cs[k]])) }; }, [TRIGGER, styleKeys]);
  await page.click(TRIGGER);
  const panel = await page.evaluate(([sel, keys]) => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { rect: [r.x, r.y, r.width, r.height], style: Object.fromEntries(keys.map((k) => [k, cs[k]])) }; }, [PANEL, styleKeys]);
  snap[impl] = { trigger, panel }; await ctx.close();
}
const diffs = [];
for (const part of ['trigger', 'panel']) {
  snap.baseline[part].rect.forEach((v, i) => { if (Math.abs(v - snap.native[part].rect[i]) > 0.5) diffs.push(`${part}.rect[${i}]: baseline ${v} vs native ${snap.native[part].rect[i]}`); });
  for (const k of styleKeys) if (snap.baseline[part].style[k] !== snap.native[part].style[k]) diffs.push(`${part}.${k}: baseline "${snap.baseline[part].style[k]}" vs native "${snap.native[part].style[k]}"`);
}
record.crossImplementation = { check: 'open panel and trigger geometry (+-0.5px) and computed styles equal', result: diffs.length ? 'FAIL' : 'PASS', differences: diffs, snapshot: snap };

await browser.close(); server.close();

// ---- write + print -----------------------------------------------------------
const outDir = path.join(ROOT, 'results', 'automated-tests'); fs.mkdirSync(outDir, { recursive: true });
const safe = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const file = path.join(outDir, `functional-${browserName}-${safe(version)}-${safe(os.type())}-${record.timestamp.replace(/[:.]/g, '-')}.json`);
fs.writeFileSync(file, JSON.stringify(record, null, 2) + '\n');

console.log(`\nFunctional contract on ${browserName} ${version}, ${runs} runs per case`);
console.log(`  precondition: a mouse click ${record.browserBehavior.clickFocusesButton ? 'DOES' : 'does NOT'} focus a plain button in this browser (F04/F07/F08 assume it does)`);
let bad = false;
for (const impl of IMPLS) {
  const r = record.implementations[impl];
  console.log(`  ${impl.padEnd(9)} F01-F10: ${r.f01_f10_passed}/10 PASS   supplementary: ${['X01', 'X02', 'X03', 'X04'].map((k) => `${k}=${r.verdict[k]}`).join(' ')}`);
  for (const [id, v] of Object.entries(r.verdict)) {
    if (v === 'PASS' || v === 'N/A') continue;
    const at = r.attempts.find((x) => x.cases[id].result !== 'PASS' && x.cases[id].result !== 'N/A').cases[id];
    if (v === 'DIFFERENCE') console.log(`     NOTE (documented difference, not a failure) ${id}: ${at.observed}`);
    else { bad = true; console.log(`     ${v} ${id}: ${at.observed}`); }
  }
}
console.log(`  cross-implementation visual equivalence: ${record.crossImplementation.result}${diffs.length ? '\n     ' + diffs.join('\n     ') : ''}`);
console.log(`  record: ${path.relative(ROOT, file)}\n`);
// Exit code 3 on any FAIL or INCONSISTENT case, or when the pages are not visually equivalent. DIFFERENCE does not fail the run.
process.exit(bad || diffs.length ? 3 : 0);