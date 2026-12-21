# Agent guide

bof3-wiki is the *Breath of Fire III* (US, PlayStation) specification and guide site (Astro Starlight). Read [CONTRIBUTING.md](CONTRIBUTING.md) before editing a page.

- Keep game data, disc images, and extracted assets out of the repository.
- `nav.json` is edited by hand. Run `make check` before committing.
- Keep commits, writing, and comments concise, present-tense, and grounded in verified evidence.

## Workspace, branches, and mods

- Work in your own topic branch and worktree; never edit a shared `main` or `enhanced` checkout
  as a workspace.
- Retail game fixes go to `bof3-decomp` `main` by pull request first, then sync into
  `enhanced` and the ports. Mods target Enhanced; pack sources live in `bof3-modpacks` and
  releases in `bof3-mods`.
- Follow [CONTRIBUTING.md](CONTRIBUTING.md) for content, engineering, and link rules.
