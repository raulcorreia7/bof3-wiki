# Agent guide

bof3-wiki is the *Breath of Fire III* (US, PlayStation) specification and guide site (Astro Starlight). Read [CONTRIBUTING.md](CONTRIBUTING.md) before editing a page.

- Keep game data, disc images, and extracted assets out of the repository.
- `nav.json` is edited by hand. Run `make check` before committing.
- Keep commits, writing, and comments concise, present-tense, and grounded in verified evidence.

## Workspace and engineering rules

- Work in your own topic branch and worktree; never edit a shared `main` or `enhanced` checkout
  as a workspace.
- Retail game fixes go to `bof3-decomp` `main` by pull request first, then sync into
  `enhanced` and the ports. Mods target Enhanced; pack sources live in `bof3-modpacks` and
  releases in `bof3-mods`.
- Keep page/data boundaries explicit, templates shallow and reusable, and sections small and
  cohesive. Model navigation/data changes explicitly, keep extension points validated, use
  simple domain-facing names without unnecessary `Bof3`/`BOF3_` prefixes, and test links and
  rendered output deterministically.
