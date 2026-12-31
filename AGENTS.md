# Agent guide

`bof3-wiki` is the public *Breath of Fire III* (US, PlayStation, `SLUS-00422`) specification and
guide site (Astro Starlight). Read [CONTRIBUTING.md](CONTRIBUTING.md) before editing a page.

## Public repository rules

- This repository is public. Keep game data, disc images, extracted assets, local paths, home
  directories, and private repository references out of commits, docs, generated output, and PRs.
- Public companion repositories are listed in [README.md](README.md) and
  [src/content/docs/index.mdx](src/content/docs/index.mdx): `bof3-decomp`, `bof3-status`,
  `bof3-classic`, `bof3-enhanced`, `bof3-downloads`, `bof3-modpacks`, `bof3-mods`, `bof3-tools`,
  `bof3-player`, `bof3-wiki`, and `bof3-previews` (visual previews).
- `nav.json` is edited by hand. Keep one owning page per fact and link to it instead of duplicating
  content.
- **Strict TypeScript and zero sprawl:** Author new site scripts in strict TypeScript (never raw JS)
  and reuse existing `Makefile`, `npm`, and `tools/` entry points. Delete dead wrappers, duplicate
  checks, and unused files when touching an area.
- **Prose and commit hygiene:** Keep commits, writing, and comments concise, present-tense, and
  evidence-backed. Omit AI co-author trailers, em dashes, en dashes, spaced double hyphens,
  changelog sections, and "last updated" prose; use sentence-case headings.

## Validation

- Run `make format CHECK=1` and `make lint` to check formatting and page rules
  (`tools/check_pages.py`).
- Run `npm run build` to build `dist/` and regenerate `dist/llms*.txt` (`dist/` is gitignored; never
  commit it).
- Run `make check` before submitting when Chromium and `lychee` are available (adds diagram and
  offline link checks), and `python3 tools/check_sources.py <decomp-checkout>` when verifying
  `Source:` links against `bof3-decomp`.

## Previewing changes and PR previews

Wiki page layout, diagram, screenshot, or image asset changes that need visual proof use the
shared [bof3-previews](https://github.com/raulcorreia7/bof3-previews) workbench. Add media under
`public/previews/` and describe the track in `public/previews/site.json` and
`public/previews/catalog.json` (`schema: 1`, `share.summary`, `share.og`, and declarative `repro`
steps). PR previews are pure data with zero code edits to the workbench. Link the live preview
track and reproduction steps in the pull request, and keep retail game data, local paths, and
private repository or runner names out of every preview.

## Workspace, branches, and mods

- Work in a topic branch and worktree outside `/tmp` (never edit a shared `main` or `enhanced`
  checkout, never put worktrees or build directories under `/tmp`, and set `core.fsmonitor=false`
  per worktree).
- Retail game fixes go to `bof3-decomp` `main` by pull request first, then sync into `bof3-enhanced`
  and `bof3-classic`. Mods target Enhanced; pack sources live in `bof3-modpacks` and published
  releases in `bof3-mods`.
