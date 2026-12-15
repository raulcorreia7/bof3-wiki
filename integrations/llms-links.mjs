// Rewrite relative Markdown links in generated llms*.txt files to absolute site URLs.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LINK = /\]\(([^)\s]+)\)/g;

const pageUrl = (slug, base) => (slug === 'index' ? `${base}/` : `${base}/${slug}/`);

function pageTitles() {
  const nav = JSON.parse(readFileSync(join(ROOT, 'nav.json'), 'utf8'));
  const slugs = ['index', ...nav.flatMap((group) => group.items)];
  const titles = new Map();
  for (const slug of slugs) {
    const file = [`${slug}.md`, `${slug}.mdx`, `${slug}/index.md`]
      .map((rel) => join(ROOT, 'src/content/docs', rel))
      .find(existsSync);
    const match = file && readFileSync(file, 'utf8').match(/^title: "(.*)"$/m);
    if (match) titles.set(JSON.parse(`"${match[1]}"`), slug);
  }
  return titles;
}

function absolute(target, slug, site, base) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) return target;
  const [rawPath, fragment] = target.split('#');
  let path = !rawPath
    ? pageUrl(slug, base)
    : rawPath.startsWith('/')
      ? rawPath.startsWith(`${base}/`) || rawPath === base ? rawPath : `${base}${rawPath}`
      : posix.resolve(pageUrl(slug, base), rawPath);
  if (path.length > 1 && !path.endsWith('/') && !posix.extname(path)) path += '/';
  return `${site}${path}${fragment === undefined ? '' : `#${fragment}`}`;
}

function rewriteFile(file, titles, site, base) {
  let slug = null;
  let fenced = false;
  let hasRelative = false;
  const lines = readFileSync(file, 'utf8').split('\n').map((line) => {
    if (line.startsWith('```')) return (fenced = !fenced), line;
    if (fenced) return line;
    if (line.startsWith('# ')) return (slug = titles.get(line.slice(2).trim()) ?? null), line;
    const out = slug ? line.replace(LINK, (_, target) => `](${absolute(target, slug, site, base)})`) : line;
    if (out.includes('](../') || out.includes('](./')) hasRelative = true;
    return out;
  });
  writeFileSync(file, lines.join('\n'));
  return hasRelative;
}

export default function llmsLinks({ site, base }) {
  return {
    name: 'llms-links',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const dist = fileURLToPath(dir);
        const titles = pageTitles();
        const groups = join(dist, '_llms-txt');
        const files = [
          ...['llms.txt', 'llms-full.txt', 'llms-small.txt'].map((f) => join(dist, f)),
          ...(existsSync(groups) ? readdirSync(groups).filter((f) => f.endsWith('.txt')).map((f) => join(groups, f)) : []),
        ];
        const failures = files.filter((file) => rewriteFile(file, titles, site, base));
        if (failures.length) throw new Error(`relative links remain in ${failures.join(', ')}`);
      },
    },
  };
}
