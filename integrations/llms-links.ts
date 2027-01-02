// Rewrite relative Markdown links in generated llms*.txt files to absolute site URLs.
import type { AstroIntegration } from "astro";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";

interface NavGroup {
  label: string;
  items: string[];
}

export interface LlmsLinksOptions {
  site: string;
  base: string;
}

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const LINK = /\]\(([^)\s]+)\)/g;

const pageUrl = (slug: string, base: string): string =>
  slug === "index" ? `${base}/` : `${base}/${slug}/`;

function pageTitles(): Map<string, string> {
  const nav = JSON.parse(readFileSync(join(ROOT, "nav.json"), "utf8")) as NavGroup[];
  const slugs = ["index", ...nav.flatMap((group) => group.items)];
  const titles = new Map<string, string>();
  for (const slug of slugs) {
    const file = [`${slug}.md`, `${slug}.mdx`, `${slug}/index.md`]
      .map((rel) => join(ROOT, "src/content/docs", rel))
      .find(existsSync);
    const match = file ? readFileSync(file, "utf8").match(/^title: "(.*)"$/m) : null;
    if (match?.[1] !== undefined) {
      titles.set(JSON.parse(`"${match[1]}"`) as string, slug);
    }
  }
  return titles;
}

function absolute(target: string, slug: string, site: string, base: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) return target;
  const [rawPath = "", fragment] = target.split("#");
  let path: string;
  if (!rawPath) {
    path = pageUrl(slug, base);
  } else if (rawPath.startsWith("/")) {
    path = rawPath.startsWith(`${base}/`) || rawPath === base ? rawPath : `${base}${rawPath}`;
  } else {
    path = posix.resolve(pageUrl(slug, base), rawPath);
  }
  if (path.length > 1 && !path.endsWith("/") && !posix.extname(path)) path += "/";
  return `${site}${path}${fragment === undefined ? "" : `#${fragment}`}`;
}

function rewriteFile(
  file: string,
  titles: Map<string, string>,
  site: string,
  base: string,
): boolean {
  let slug: string | null = null;
  let fenced = false;
  let hasRelative = false;
  const lines = readFileSync(file, "utf8").split("\n").map((line) => {
    if (line.startsWith("```")) {
      fenced = !fenced;
      return line;
    }
    if (fenced) return line;
    if (line.startsWith("# ")) {
      slug = titles.get(line.slice(2).trim()) ?? null;
      return line;
    }
    const currentSlug = slug;
    const out = currentSlug
      ? line.replace(LINK, (_, target: string) => `](${absolute(target, currentSlug, site, base)})`)
      : line;
    if (out.includes("](../") || out.includes("](./")) hasRelative = true;
    return out;
  });
  writeFileSync(file, lines.join("\n"));
  return hasRelative;
}

export default function llmsLinks({ site, base }: LlmsLinksOptions): AstroIntegration {
  return {
    name: "llms-links",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const dist = fileURLToPath(dir);
        const titles = pageTitles();
        const groups = join(dist, "_llms-txt");
        const files = [
          ...["llms.txt", "llms-full.txt", "llms-small.txt"].map((f) => join(dist, f)),
          ...(existsSync(groups)
            ? readdirSync(groups).filter((f) => f.endsWith(".txt")).map((f) => join(groups, f))
            : []),
        ];
        const failures = files.filter((file) => rewriteFile(file, titles, site, base));
        if (failures.length) throw new Error(`relative links remain in ${failures.join(", ")}`);
      },
    },
  };
}
