// Check that every Mermaid diagram renders cleanly across light/dark themes and viewports.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = resolve('dist');
const BASE_PATH = '/bof3-wiki/';
const VIEWS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
];
const THEMES = ['light', 'dark'];
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

const pagesWithDiagrams = (dir = DIST, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) pagesWithDiagrams(p, out);
    else if (e.name === 'index.html' && readFileSync(p, 'utf8').includes('class="mermaid"')) {
      out.push(p.slice(DIST.length + 1).replace(/index\.html$/, ''));
    }
  }
  return out.sort();
};

const serve = () =>
  new Promise((ok) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = urlPath.startsWith(BASE_PATH) ? normalize(join(DIST, urlPath.slice(BASE_PATH.length))) : '';
      if (!file.startsWith(DIST)) file = '';
      if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!file || !existsSync(file)) return res.writeHead(404).end('not found');
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => ok(server));
  });

// Runs in the page and returns { kind, detail } failures for one rendered Mermaid diagram.
function inspect({ index, inline }) {
  const frame = document.querySelectorAll('pre.mermaid')[index];
  const svg = frame?.querySelector('svg');
  const fails = [];
  const fail = (kind, detail) => fails.push({ kind, detail });
  if (!svg) return [{ kind: 'render', detail: 'missing SVG' }];

  const svgBox = svg.getBoundingClientRect();
  if (svgBox.width < 10 || svgBox.height < 10) return [{ kind: 'render', detail: 'empty SVG' }];
  const vb = svg.viewBox.baseVal;
  const scale = vb?.width ? svgBox.width / vb.width : 1;

  const ids = new Map();
  const gid = (e) => ids.get(e) ?? (ids.set(e, ids.size), ids.size - 1);
  const owners = new Map();
  const walker = document.createTreeWalker(svg, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (el.closest('style, title, desc, defs, .sequenceNumber')) continue;
    const text = el.closest('text');
    const owner = text
      ? `${gid(text.parentElement)}|${text.getAttribute('class')}|${text.getAttribute('x')}|${text.getAttribute('y')}`
      : el.closest('foreignObject') || el;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      if (q.width < 0.5 || q.height < 0.5) continue;
      const o = owners.get(owner) || { el: text || owner, style: el, text: '', l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
      o.text += `${n.nodeValue.trim()} `;
      o.l = Math.min(o.l, q.left);
      o.t = Math.min(o.t, q.top);
      o.r = Math.max(o.r, q.right);
      o.b = Math.max(o.b, q.bottom);
      owners.set(owner, o);
    }
  }
  const boxes = [...owners.values()].map((o) => ({
    ...o,
    broken: /[A-Za-z0-9_]- [A-Za-z0-9_(]/.test(o.text.trim().replace(/\s+/g, ' ')) && !!o.el.closest('text'),
    text: o.text.trim().replace(/\s+/g, ' ').slice(0, 40),
  }));
  const short = (b) => `"${b.text}"`;
  const contains = (s, b, tol) => b.l >= s.left - tol && b.r <= s.right + tol && b.t >= s.top - tol && b.b <= s.bottom + tol;

  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (a.broken) fail('break', short(a));
    if (!contains(svgBox, a, 0.5)) fail('clip', short(a));
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) {
        fail('overlap', `${short(a)} / ${short(b)}`);
      }
    }
    const g = a.el.closest('g.node, g.cluster, g.statediagram-state, g.statediagram-cluster');
    const shape = g?.querySelector(':scope > :is(rect,polygon,path,circle,ellipse), :scope > g > :is(rect,polygon,path,circle,ellipse)');
    if (shape && !contains(shape.getBoundingClientRect(), a, 1.5)) fail('overflow', short(a));
  }

  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const v = m[1].split(/[ ,/]+/).map(Number);
    return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
  };
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const lum = (c) => {
    const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  };
  const solidBg = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) return c.a >= 1 ? c : over(c, solidBg(e.parentElement));
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };

  const frameBg = solidBg(frame);
  for (const b of boxes) {
    const cs = getComputedStyle(b.style);
    const px = parseFloat(cs.fontSize) * scale;
    if (inline && px < 11.95) fail('size', `${short(b)} ${px.toFixed(1)}px`);
    const fg0 = parse(b.style.closest('text') ? cs.fill : cs.color);
    if (!fg0) continue;
    let bg = frameBg;
    for (const e of document.elementsFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2)) {
      if (e === frame || !svg.contains(e)) break;
      if (e.closest('foreignObject')) {
        const hb = parse(getComputedStyle(e).backgroundColor);
        if (hb?.a > 0) {
          bg = over(hb, bg);
          break;
        }
        continue;
      }
      if (/^(rect|polygon|path|circle|ellipse)$/i.test(e.tagName)) {
        const f = getComputedStyle(e);
        const fc = parse(f.fill);
        if (fc?.a > 0 && f.fill !== 'none') {
          bg = over({ ...fc, a: fc.a * (+f.fillOpacity || 1) * (+f.opacity || 1) }, bg);
          break;
        }
      }
    }
    const l1 = lum(fg0.a < 1 ? over(fg0, bg) : fg0);
    const l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratio < 4.5) fail('contrast', `${short(b)} ${ratio.toFixed(2)}:1`);
  }
  return fails;
}

const launch = async () => {
  const exeIdx = process.argv.indexOf('--chromium');
  const exe = (exeIdx >= 0 ? process.argv[exeIdx + 1] : undefined) || process.env.CHROMIUM;
  let browser;
  for (const path of [exe, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/sbin/chromium', '/usr/sbin/google-chrome-stable'].filter(Boolean)) {
    try {
      browser = await chromium.launch({ executablePath: path, args: ['--no-sandbox'] });
      break;
    } catch {}
  }
  browser ??= await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
  return browser;
};

// One page per worker, reusing the context of its viewport/theme so storage and theme setup stay
// isolated between combinations.
async function checkPage(page, path, view) {
  await page.goto(root + path, { waitUntil: 'load' });
  const n = await page.locator('pre.mermaid').count();
  await page.waitForFunction(
    (count) => document.querySelectorAll('pre.mermaid[data-processed] svg').length >= count,
    n,
    { timeout: 30000 },
  );
  await page.evaluate(() => document.fonts.ready);
  const failures = [];
  for (let i = 0; i < n; i++) {
    for (const f of await page.evaluate(inspect, { index: i, inline: view.width >= 1000 })) {
      failures.push({ index: i, ...f });
    }
  }
  return failures;
}

const pages = pagesWithDiagrams();
const combos = VIEWS.flatMap((view) => THEMES.map((theme) => ({ view, theme })));
const tasks = combos.flatMap((combo, comboIndex) =>
  pages.map((path) => ({ ...combo, comboIndex, path })),
);
const workers = Math.max(1, Math.min(tasks.length, availableParallelism(), 4));
const results = new Array(tasks.length);
let next = 0;
let browser;

const server = await serve();
const root = `http://127.0.0.1:${server.address().port}${BASE_PATH}`;

try {
  browser = await launch();
  const contexts = await Promise.all(combos.map(async ({ view, theme }) => {
    const ctx = await browser.newContext({ viewport: { width: view.width, height: view.height } });
    await ctx.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
    return ctx;
  }));
  const worker = async () => {
    while (true) {
      const index = next++;
      if (index >= tasks.length) return;
      const task = tasks[index];
      const page = await contexts[task.comboIndex].newPage();
      try {
        results[index] = await checkPage(page, task.path, task.view);
      } catch (error) {
        results[index] = error;
      } finally {
        await page.close();
      }
    }
  };
  const settled = await Promise.allSettled(Array.from({ length: workers }, worker));
  const workerError = settled.find((result) => result.status === 'rejected');
  if (workerError) throw workerError.reason;
} finally {
  await browser?.close();
  await new Promise((ok) => server.close(ok));
}

for (const index of results.keys()) {
  if (results[index] instanceof Error) throw results[index];
}

const merged = new Map();
let raw = 0;
for (const [index, task] of tasks.entries()) {
  for (const f of results[index]) {
    raw++;
    const key = `${task.path} #${f.index + 1} ${f.kind} ${f.detail.replace(/ [\d.]+(px|:1)$/, '')}`;
    const entry = merged.get(key) || { ...f, page: task.path, diagram: f.index + 1, where: [] };
    entry.where.push(`${task.view.name}/${task.theme}`);
    merged.set(key, entry);
  }
}
for (const m of merged.values()) console.log(`${m.page} #${m.diagram} ${m.kind}: ${m.detail} [${m.where.join(' ')}]`);
console.log(`${pages.length} pages, ${merged.size} distinct failures, ${raw} raw`);
process.exit(raw ? 1 : 0);
