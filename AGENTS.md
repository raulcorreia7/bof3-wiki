# Agent guide

`bof3-wiki` is the public *Breath of Fire III* (US, PlayStation, `SLUS-00422`) specification and guide site (Astro Starlight). Read [CONTRIBUTING.md](CONTRIBUTING.md) before editing a page.

## Public repository rules

- This repository is public. Keep game data, disc images, extracted assets, local disc paths, home directories, and private repository references out of commits, docs, generated output, and pull requests.
- Public companion repositories are listed in the project breadcrumb at the top of [README.md](README.md) and the Projects table in [src/content/docs/index.mdx](src/content/docs/index.mdx): `bof3-decomp`, `bof3-status`, `bof3-classic`, `bof3-enhanced`, `bof3-downloads`, `bof3-modpacks`, `bof3-mods`, `bof3-tools`, `bof3-player`, and `bof3-wiki`.
- `nav.json` is edited by hand. Keep one owning page per fact and link to it instead of duplicating content.
- Keep commits, writing, and comments concise, present-tense, and grounded in verified evidence. Avoid em dashes, en dashes, spaced double hyphens, changelog sections, and "last updated" prose. Use sentence-case headings.

## Validation

- Run `make format CHECK=1` and `make lint` to check formatting and page rules (`tools/check_pages.py`).
- Run `npm run build` to build `dist/` and regenerate `dist/llms.txt`, `dist/llms-small.txt`, and `dist/llms-full.txt` (`dist/` is gitignored; do not commit it).
- Run `make check` before submitting when Chromium and `lychee` are available (adds diagram and offline link checks).
- Run `python3 tools/check_sources.py <decomp-checkout>` when verifying `Source:` links against `bof3-decomp`.

## Workspace, branches, and mods

- Work in your own topic branch and worktree; never edit a shared `main` or `enhanced` checkout as a workspace.
- Retail game fixes go to `bof3-decomp` `main` by pull request first, then sync into `bof3-enhanced` and `bof3-classic`. Mods target Enhanced; pack sources live in `bof3-modpacks` and published releases in `bof3-mods`.
- Follow [CONTRIBUTING.md](CONTRIBUTING.md) for content, engineering, and link rules.
