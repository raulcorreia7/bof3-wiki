# Agent guide

## Repo scope, ownership, and entry points

- `bof3-wiki` is the public *Breath of Fire III* (US, PlayStation, `SLUS-00422`)
  specification and guide site built with Astro Starlight. Read
  [CONTRIBUTING.md](CONTRIBUTING.md) before editing a page.
- Pages live in `src/content/docs/` (Markdown, with the MDX landing page at `index.mdx`);
  `nav.json` sets sidebar order; `tools/` holds the page, source, and link checks.
- Public companion repositories are listed in [README.md](README.md) and
  [src/content/docs/index.mdx](src/content/docs/index.mdx). Keep one owning page per fact
  and link to it instead of duplicating content.
- Entry points: `make setup`, `make format CHECK=1`, `make lint`, `make typecheck`,
  `npm run build`, and `make check` (format, page template, build, strict `tsc --noEmit`,
  diagrams, and offline links). `dist/` is generated and never committed.

## Engineering and craft rules

- Fix root causes instead of adding workarounds or duplicate copies of facts; leave zero
  debt, slop, or duplication in touched areas.
- Design shallow interfaces over deep implementations. Keep functions and templates
  cohesive and small, target CCN `<= 15`, and never exceed 25.
- Ablate aggressively: delete dead code, redundant scripts or wrappers, duplicate
  checks, and low-value or tautological tests. Keep `tools/` checks lean, deterministic,
  and tied to real gates.
- Author all site scripts and tools in strict TypeScript (never raw JS) and reuse
  existing `Makefile`, `npm`, and `tools/` entry points. Prefer native tools (`rg`, `fd`,
  `ast-grep`, `dprint`, `lychee`, `python3`) over custom wrappers.
- Use Starlight, `lychee`, and one-fact-per-home page ownership as the content and link
  gate.
- Prefer explicit CLI flags and Make variables over new environment variables when
  adding configuration.
- Lead with facts in short sentences, name functions as `Name (image@0xADDR)`, and mark
  uncertain claims `[inferred]` or `[unknown]`. Record image and art sources in
  [docs/assets.md](docs/assets.md).
- Keep prose present tense with sentence-case headings, one fact per home, and no
  changelog or last-updated sections.

## Previewing changes and PR previews

- Wiki page layout, diagram, screenshot, or image asset changes that need visual proof
  use the shared [bof3-previews](https://github.com/raulcorreia7/bof3-previews)
  workbench, never `bof3-status`.
- Add media under `public/previews/` and declare tracks in `public/previews/site.json`
  and `public/previews/catalog.json` (`schema: 1`, `share.summary`, `share.og`, and
  declarative `repro` steps). Preview changes are pure data with zero code edits to the
  workbench.
- In `bof3-previews`, run `make preview` for the local gallery and
  `make preview-pr PR=<N>` to inspect a pull request bundle. Link the live track and
  reproduction steps in the pull request.
- Preview MP4s are 6-12 second full-arc clips at `>= 1280x720`: Before lead-in, During
  effect and impact, then After with reaction and settle, `<= 8 MB`, `+faststart`
  H.264/AAC with real `--audio-out` audio.
- Keep retail game data, local paths, and private repository or runner names out of
  every preview and commit.

## Worktrees, gates, privacy, and commits

- Work in a topic branch and worktree outside `/tmp` (`git worktree add
  ../bof3-wiki-<topic> -b <topic>`), set `core.fsmonitor=false`, and never edit shared
  `main` or `enhanced` checkouts as a workspace.
- Shift left with the narrowest local gates: `make format CHECK=1` and `make lint` for
  page work, `make typecheck` and `ripwire --quality-delta` for scripts and integrations,
  `npm run build` for rendering, and `make check` before merge when Chromium
  and `lychee` are available. Run `python3 tools/check_sources.py <decomp-checkout>`
  when verifying `Source:` links against `bof3-decomp`.
- Group related edits into one consolidated pull request. Use independent visual and adversarial QA.
- Public privacy boundary: this repository is public. Never commit or name game data,
  disc images, extracted assets, local filesystem paths, home directories, retail paths,
  or private repositories and runner names.
- Author commits naturally as the repository owner. Use no AI co-author trailers, no em
  or en dashes, and no spaced double-hyphen separators. Never amend, force-push, or
  rewrite history.
