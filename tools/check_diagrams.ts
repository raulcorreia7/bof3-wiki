// Check that every Mermaid diagram renders cleanly across light/dark themes and viewports.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { availableParallelism } from "node:os";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { type Browser, chromium, type Page } from "playwright-core";

interface ViewSpec {
  name: string;
  width: number;
  height: number;
}

interface DiagramFailure {
  kind: string;
  detail: string;
}

interface IndexedDiagramFailure extends DiagramFailure {
  index: number;
}

interface MergedFailure extends IndexedDiagramFailure {
  page: string;
  diagram: number;
  where: string[];
}

interface DiagramTask {
  view: ViewSpec;
  theme: string;
  comboIndex: number;
  path: string;
}

interface CachePayload {
  version: number;
  globalHash: string;
  pages: Record<string, string>;
}

const DIST = resolve("dist");
const BASE_PATH = "/bof3-wiki/";
const CACHE_PATH = resolve(".astro/diagram-check-cache.json");
const CACHE_VERSION = 1;
const USE_CACHE = process.env.BOF3_DIAGRAM_CACHE !== "0";
const GLOBAL_INPUTS = [
  resolve("tools/check_diagrams.ts"),
  resolve("astro.config.ts"),
  resolve("src/styles/mermaid.css"),
  resolve("node_modules/mermaid/package.json"),
];
const PRE_MERMAID_RE = /<pre\b[^>]*\bclass="[^"]*\bmermaid\b[^"]*"[^>]*>[\s\S]*?<\/pre>/gi;
const LINK_TAG_RE = /<link\b[^>]*>/gi;
const REL_STYLE_RE = /\brel=["']stylesheet["']/i;
const HREF_RE = /\bhref=["']([^"']+)["']/i;
const STYLE_TAG_RE = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
const VIEWS: readonly ViewSpec[] = [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
];
const THEMES: readonly string[] = ["light", "dark"];
const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

const pagesWithDiagrams = (dir: string = DIST, out: string[] = []): string[] => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) pagesWithDiagrams(p, out);
    else if (e.name === "index.html" && readFileSync(p, "utf8").includes("class=\"mermaid\"")) {
      out.push(p.slice(DIST.length + 1).replace(/index\.html$/, ""));
    }
  }
  return out.sort();
};

const serve = (): Promise<Server> =>
  new Promise((ok) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
      let file = urlPath.startsWith(BASE_PATH)
        ? normalize(join(DIST, urlPath.slice(BASE_PATH.length)))
        : "";
      if (!file.startsWith(DIST)) file = "";
      if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
      if (!file || !existsSync(file)) {
        res.writeHead(404).end("not found");
        return;
      }
      res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" }).end(
        readFileSync(file),
      );
    });
    server.listen(0, "127.0.0.1", () => ok(server));
  });

// Runs in the page and returns { kind, detail } failures for one rendered Mermaid diagram.
function inspect({ index, inline }: { index: number; inline: boolean }): DiagramFailure[] {
  const frame = document.querySelectorAll("pre.mermaid")[index];
  const svg = frame?.querySelector("svg");
  const fails: DiagramFailure[] = [];
  const fail = (kind: string, detail: string): void => {
    fails.push({ kind, detail });
  };
  if (!svg || !frame) return [{ kind: "render", detail: "missing SVG" }];

  const svgBox = svg.getBoundingClientRect();
  if (svgBox.width < 10 || svgBox.height < 10) return [{ kind: "render", detail: "empty SVG" }];
  const vb = svg.viewBox.baseVal;
  const scale = vb?.width ? svgBox.width / vb.width : 1;

  const ids = new Map<Element | null, number>();
  const gid = (e: Element | null): number => {
    const existing = ids.get(e);
    if (existing !== undefined) return existing;
    const nextId = ids.size;
    ids.set(e, nextId);
    return nextId;
  };
  interface OwnerBox {
    el: Element;
    style: Element;
    text: string;
    l: number;
    t: number;
    r: number;
    b: number;
  }
  const owners = new Map<string | Element, OwnerBox>();
  const walker = document.createTreeWalker(svg, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const value = n.nodeValue?.trim() ?? "";
    if (!value) continue;
    const el = n.parentElement;
    if (!el || el.closest("style, title, desc, defs, .sequenceNumber")) continue;
    const text = el.closest("text");
    const owner: string | Element = text
      ? `${gid(text.parentElement)}|${text.getAttribute("class")}|${text.getAttribute("x")}|${
        text.getAttribute("y")
      }`
      : el.closest("foreignObject") || el;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      if (q.width < 0.5 || q.height < 0.5) continue;
      const o = owners.get(owner) || {
        el: text || (owner instanceof Element ? owner : el),
        style: el,
        text: "",
        l: 1e9,
        t: 1e9,
        r: -1e9,
        b: -1e9,
      };
      o.text += `${value} `;
      o.l = Math.min(o.l, q.left);
      o.t = Math.min(o.t, q.top);
      o.r = Math.max(o.r, q.right);
      o.b = Math.max(o.b, q.bottom);
      owners.set(owner, o);
    }
  }
  const boxes = [...owners.values()].map((o) => ({
    ...o,
    broken: /[A-Za-z0-9_]- [A-Za-z0-9_(]/.test(o.text.trim().replace(/\s+/g, " "))
      && !!o.el.closest("text"),
    text: o.text.trim().replace(/\s+/g, " ").slice(0, 40),
  }));
  const short = (b: { text: string }): string => `"${b.text}"`;
  const contains = (
    s: DOMRect,
    b: { l: number; r: number; t: number; b: number },
    tol: number,
  ): boolean =>
    b.l >= s.left - tol && b.r <= s.right + tol && b.t >= s.top - tol && b.b <= s.bottom + tol;

  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (!a) continue;
    if (a.broken) fail("break", short(a));
    if (!contains(svgBox, a, 0.5)) fail("clip", short(a));
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      if (!b) continue;
      if (
        Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1
      ) {
        fail("overlap", `${short(a)} / ${short(b)}`);
      }
    }
    const g = a.el.closest("g.node, g.cluster, g.statediagram-state, g.statediagram-cluster");
    const shape = g?.querySelector(
      ":scope > :is(rect,polygon,path,circle,ellipse), :scope > g > :is(rect,polygon,path,circle,ellipse)",
    );
    if (shape && !contains(shape.getBoundingClientRect(), a, 1.5)) fail("overflow", short(a));
  }

  interface Rgba {
    r: number;
    g: number;
    b: number;
    a: number;
  }
  const parse = (c: string): Rgba | null => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m?.[1]) return null;
    const v = m[1].split(/[ ,/]+/).map(Number);
    return { r: v[0] ?? 0, g: v[1] ?? 0, b: v[2] ?? 0, a: v.length > 3 ? (v[3] ?? 1) : 1 };
  };
  const over = (t: Rgba, b: Rgba): Rgba => ({
    r: t.r * t.a + b.r * (1 - t.a),
    g: t.g * t.a + b.g * (1 - t.a),
    b: t.b * t.a + b.b * (1 - t.a),
    a: 1,
  });
  const lum = (c: Rgba): number => {
    const lin = (
      v: number,
    ): number => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  };
  const solidBg = (el: Element | null): Rgba => {
    for (let e: Element | null = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) return c.a >= 1 ? c : over(c, solidBg(e.parentElement));
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };

  const frameBg = solidBg(frame);
  for (const b of boxes) {
    const cs = getComputedStyle(b.style);
    const px = parseFloat(cs.fontSize) * scale;
    if (inline && px < 11.95) fail("size", `${short(b)} ${px.toFixed(1)}px`);
    const fg0 = parse(b.style.closest("text") ? cs.fill : cs.color);
    if (!fg0) continue;
    let bg = frameBg;
    for (const e of document.elementsFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2)) {
      if (e === frame || !svg.contains(e)) break;
      if (e.closest("foreignObject")) {
        const hb = parse(getComputedStyle(e).backgroundColor);
        if (hb && hb.a > 0) {
          bg = over(hb, bg);
          break;
        }
        continue;
      }
      if (/^(rect|polygon|path|circle|ellipse)$/i.test(e.tagName)) {
        const f = getComputedStyle(e);
        const fc = parse(f.fill);
        if (fc && fc.a > 0 && f.fill !== "none") {
          bg = over({ ...fc, a: fc.a * (+f.fillOpacity || 1) * (+f.opacity || 1) }, bg);
          break;
        }
      }
    }
    const l1 = lum(fg0.a < 1 ? over(fg0, bg) : fg0);
    const l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratio < 4.5) fail("contrast", `${short(b)} ${ratio.toFixed(2)}:1`);
  }
  return fails;
}

const CHROMIUM_ARGS = ["--no-sandbox", "--headless=new", "--mute-audio"];

const launch = async (): Promise<Browser> => {
  const exeIdx = process.argv.indexOf("--chromium");
  const exe = (exeIdx >= 0 ? process.argv[exeIdx + 1] : undefined) || process.env.CHROMIUM;
  let browser: Browser | undefined;
  const candidates = [
    exe,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/sbin/chromium",
    "/usr/sbin/google-chrome-stable",
  ].filter((candidate): candidate is string => Boolean(candidate));
  for (const path of candidates) {
    try {
      browser = await chromium.launch({
        executablePath: path,
        headless: true,
        args: CHROMIUM_ARGS,
      });
      break;
    } catch {}
  }
  browser ??= await chromium.launch({ channel: "chrome", headless: true, args: CHROMIUM_ARGS });
  return browser;
};

// One page per worker, reusing the context of its viewport/theme so storage and theme setup stay
// isolated between combinations.
async function checkPage(
  page: Page,
  path: string,
  view: ViewSpec,
): Promise<IndexedDiagramFailure[]> {
  await page.goto(root + path, { waitUntil: "load" });
  const n = await page.locator("pre.mermaid").count();
  await page.waitForFunction(
    (count: number) => document.querySelectorAll("pre.mermaid[data-processed] svg").length >= count,
    n,
    { timeout: 30000 },
  );
  await page.evaluate(() => document.fonts.ready);
  const failures: IndexedDiagramFailure[] = [];
  for (let i = 0; i < n; i++) {
    for (const f of await page.evaluate(inspect, { index: i, inline: view.width >= 1000 })) {
      failures.push({ index: i, ...f });
    }
  }
  return failures;
}

const sha256 = (parts: Array<string | Buffer>): string => {
  const hash = createHash("sha256");
  for (const part of parts) {
    hash.update(part);
    hash.update("\0");
  }
  return hash.digest("hex");
};

const computeGlobalHash = (): string =>
  sha256([
    String(CACHE_VERSION),
    JSON.stringify({ VIEWS, THEMES }),
    ...GLOBAL_INPUTS.map((
      file,
    ) => (existsSync(file) ? `${file}:${readFileSync(file, "utf8")}` : `${file}:missing`)),
  ]);

const computePageHash = (pagePath: string, globalHash: string): string => {
  const html = readFileSync(join(DIST, pagePath, "index.html"), "utf8");
  const blocks = html.match(PRE_MERMAID_RE) ?? [];
  const inlineStyles = html.match(STYLE_TAG_RE) ?? [];
  const cssHrefs = new Set<string>();
  for (const tag of html.match(LINK_TAG_RE) ?? []) {
    if (!REL_STYLE_RE.test(tag)) continue;
    const match = tag.match(HREF_RE);
    if (match?.[1]?.startsWith(BASE_PATH)) cssHrefs.add(match[1]);
  }
  const parts: Array<string | Buffer> = [globalHash, ...blocks, ...inlineStyles];
  for (const href of [...cssHrefs].sort()) {
    const clean = decodeURIComponent(href.split(/[?#]/, 1)[0] ?? "");
    const file = normalize(join(DIST, clean.slice(BASE_PATH.length)));
    if (file.startsWith(DIST) && existsSync(file) && statSync(file).isFile()) {
      parts.push(`css:${clean}`, readFileSync(file));
    }
  }
  return sha256(parts);
};

const loadCache = (globalHash: string): Record<string, string> => {
  if (!existsSync(CACHE_PATH)) return {};
  try {
    const data = JSON.parse(readFileSync(CACHE_PATH, "utf8")) as Partial<CachePayload>;
    if (data?.version !== CACHE_VERSION || data?.globalHash !== globalHash) return {};
    if (!data.pages || typeof data.pages !== "object") return {};
    return data.pages;
  } catch {
    return {};
  }
};

const saveCache = (globalHash: string, pages: Record<string, string>): void => {
  mkdirSync(dirname(CACHE_PATH), { recursive: true });
  writeFileSync(
    CACHE_PATH,
    `${JSON.stringify({ version: CACHE_VERSION, globalHash, pages }, null, 2)}\n`,
  );
};

const pages = pagesWithDiagrams();
const globalHash = computeGlobalHash();
const cachedPages = USE_CACHE ? loadCache(globalHash) : {};
const pageHashes = new Map<string, string>(pages.map((p) => [p, computePageHash(p, globalHash)]));
const uncachedPages = pages.filter((p) => cachedPages[p] !== pageHashes.get(p));
const cacheHits = pages.length - uncachedPages.length;

if (uncachedPages.length === 0) {
  console.log(`${pages.length} pages (${cacheHits} cached), 0 distinct failures, 0 raw`);
  process.exit(0);
}

const combos = VIEWS.flatMap((view) => THEMES.map((theme) => ({ view, theme })));
const tasks: DiagramTask[] = combos.flatMap((combo, comboIndex) =>
  uncachedPages.map((path) => ({ ...combo, comboIndex, path }))
);
const workers = Math.max(
  1,
  Math.min(tasks.length, availableParallelism(), Number(process.env.JOBS) || 12),
);
const results: Array<IndexedDiagramFailure[] | Error> = new Array(tasks.length);
let next = 0;
let browser: Browser | undefined;

const server = await serve();
const address = server.address() as AddressInfo | null;
if (!address) throw new Error("server failed to bind");
const root = `http://127.0.0.1:${address.port}${BASE_PATH}`;

try {
  browser = await launch();
  const contexts = await Promise.all(
    combos.map(async ({ view, theme }) => {
      const ctx = await browser!.newContext({
        viewport: { width: view.width, height: view.height },
      });
      await ctx.addInitScript((t: string) => localStorage.setItem("starlight-theme", t), theme);
      return ctx;
    }),
  );
  const worker = async (): Promise<void> => {
    while (true) {
      const index = next++;
      if (index >= tasks.length) return;
      const task = tasks[index];
      if (!task) return;
      const context = contexts[task.comboIndex];
      if (!context) throw new Error(`missing browser context for combo ${task.comboIndex}`);
      const page = await context.newPage();
      try {
        results[index] = await checkPage(page, task.path, task.view);
      } catch (error) {
        results[index] = error instanceof Error ? error : new Error(String(error));
      } finally {
        await page.close();
      }
    }
  };
  const settled = await Promise.allSettled(Array.from({ length: workers }, worker));
  const workerError = settled.find((result): result is PromiseRejectedResult =>
    result.status === "rejected"
  );
  if (workerError) throw workerError.reason;
} finally {
  await browser?.close();
  await new Promise<void>((ok) => server.close(() => ok()));
}

for (const index of results.keys()) {
  const result = results[index];
  if (result instanceof Error) throw result;
}

const merged = new Map<string, MergedFailure>();
let raw = 0;
for (const [index, task] of tasks.entries()) {
  const taskResults = results[index];
  if (!Array.isArray(taskResults)) continue;
  for (const f of taskResults) {
    raw++;
    const key = `${task.path} #${f.index + 1} ${f.kind} ${f.detail.replace(/ [\d.]+(px|:1)$/, "")}`;
    const entry = merged.get(key) || { ...f, page: task.path, diagram: f.index + 1, where: [] };
    entry.where.push(`${task.view.name}/${task.theme}`);
    merged.set(key, entry);
  }
}
const failedPages = new Set<string>();
for (const m of merged.values()) {
  failedPages.add(m.page);
  console.log(`${m.page} #${m.diagram} ${m.kind}: ${m.detail} [${m.where.join(" ")}]`);
}
if (USE_CACHE) {
  const nextPages: Record<string, string> = {};
  for (const p of pages) {
    if (uncachedPages.includes(p)) {
      const hash = pageHashes.get(p);
      if (!failedPages.has(p) && hash) nextPages[p] = hash;
    } else if (cachedPages[p] === pageHashes.get(p)) {
      const cached = cachedPages[p];
      if (cached) nextPages[p] = cached;
    }
  }
  saveCache(globalHash, nextPages);
}
console.log(
  `${pages.length} pages (${cacheHits} cached, ${uncachedPages.length} checked), ${merged.size} distinct failures, ${raw} raw`,
);
process.exit(raw ? 1 : 0);
