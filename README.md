# Breath of Fire III: wiki and specifications

**BOF3 projects:** [Decompilation](https://github.com/raulcorreia7/bof3-decomp) · [Status](https://github.com/raulcorreia7/bof3-status) · [Classic](https://github.com/raulcorreia7/bof3-classic) · [Enhanced](https://github.com/raulcorreia7/bof3-enhanced) · [Downloads](https://github.com/raulcorreia7/bof3-downloads) · [Tools](https://github.com/raulcorreia7/bof3-tools) · [Player](https://github.com/raulcorreia7/bof3-player) · [Mod packs](https://github.com/raulcorreia7/bof3-modpacks) · [Mod releases](https://github.com/raulcorreia7/bof3-mods) · [Previews](https://raulcorreia7.github.io/bof3-previews/) · [Wiki](https://github.com/raulcorreia7/bof3-wiki)

Guides for playing, modding and developing *Breath of Fire III* (US, PlayStation), plus file-format, memory-layout and runtime specifications. Read it at <https://raulcorreia7.github.io/bof3-wiki/>. See before/after captures in [bof3-previews](https://raulcorreia7.github.io/bof3-previews/).

Fan project, not affiliated with or endorsed by Capcom or Sony. *Breath of Fire* is Capcom's trademark; classic artwork remains Capcom's property and is used for identification and commentary. This repository holds no game data, disc images, or executables; bring your own US disc.

## Videos

### Classic

[![Breath of Fire 3 - Classic video thumbnail](docs/assets/youtube-classic.webp)](https://www.youtube.com/watch?v=rrq7uiPPyJs)

Faithful native PC port of *Breath of Fire III* built from the matching PlayStation decompilation, with the original console presentation and rules. Project: [bof3-classic](https://github.com/raulcorreia7/bof3-classic).

### Enhanced

[![Breath of Fire 3 - Enhanced video thumbnail](docs/assets/youtube-enhanced.webp)](https://www.youtube.com/watch?v=ez_YCtzMjKQ)

Enhanced native PC port built from the same decompilation, with widescreen, visual presets, a settings overlay, and mod support. Project: [bof3-enhanced](https://github.com/raulcorreia7/bof3-enhanced).

## Gamers

Run the game on desktop (Windows, Linux, macOS) or Android with your own US disc. Get release binaries and checksums from [bof3-downloads](https://github.com/raulcorreia7/bof3-downloads).

- [Getting started](src/content/docs/play/getting-started.md): launch the game on desktop or Android, portable mode, menu languages, known limitations, and `--doctor`.
- [Controls and overlay](src/content/docs/play/controls-and-overlay.md): keys, gamepads, settings overlay, fast-forward.
- [Video and audio](src/content/docs/play/video-and-audio.md): visual presets and sound settings.
- [Saves and memory cards](src/content/docs/play/saves.md): where saves live and how to move them.

## Modders

Change files, saves, menu languages, and data without repacking the disc. Published `.pk4` packs live in [bof3-mods](https://github.com/raulcorreia7/bof3-mods); pack sources and build scripts live in [bof3-modpacks](https://github.com/raulcorreia7/bof3-modpacks).

- [Modding with `mods/`](src/content/docs/modding/getting-started.md): load `.pk4` packs, `--mods-dir` script packs, `languages.pk4`, `--asset-pack` overrides, and texture or movie pack builders.
- [Formats and tools](src/content/docs/modding/formats-and-tools.md): disc, EMI, LZ77, VRAM uploads, audio, and the [bof3-tools](https://github.com/raulcorreia7/bof3-tools) workflow.
- [Save editing](src/content/docs/modding/save-editing.md): export a save to TOML or JSON, edit it, import it back.
- [Edit the game](src/content/docs/guides/index.md): the find, extract, change, rebuild and test cycle.

## Developers

Read how the game works, or work on the wiki itself.

- [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp): how the matching C89 decompilation builds and verifies all 428 code images. Track matching progress on [bof3-status](https://github.com/raulcorreia7/bof3-status).
- [bof3-enhanced](https://github.com/raulcorreia7/bof3-enhanced): native 64-bit desktop and Android port built from `bof3-decomp`, with modern features, localization, and mod packs.
- [bof3-classic](https://github.com/raulcorreia7/bof3-classic): native 64-bit port built from `bof3-decomp`, keeping console presentation and rules.
- [bof3-player](https://github.com/raulcorreia7/bof3-player): standalone CLI, terminal, and desktop audio player for VAB, SEQ/SEP, and XA audio.
- The site's Concepts, Systems, Formats and Data tables sections hold the specifications.

### Requirements

|Tool|Version|Get it|
|-|-|-|
|Node.js|26 (`.node-version`)|<https://nodejs.org/en/download>|
|Python|3.11+|<https://www.python.org/downloads/>|
|Chrome or Chromium (diagram check)|any|your package manager; set `CHROMIUM` to the binary if needed|
|`lychee` (link check in `make check`)|any|your package manager or <https://github.com/lycheeverse/lychee/releases>|

The wiki needs no game data and no disc image.

### Build the site

```sh
git clone https://github.com/raulcorreia7/bof3-wiki.git
cd bof3-wiki
make setup    # install the locked npm dependencies
npm run dev   # live preview at http://localhost:4321/bof3-wiki/
make check    # full gate: format, page template, build, diagrams (needs Chrome), links
```

The site is an [Astro Starlight](https://starlight.astro.build/) build. Pages live in `src/content/docs/` (Markdown, with the MDX landing page at `index.mdx`); `nav.json` sets the sidebar order. Check every `Source:` link with `python3 tools/check_sources.py ../bof3-decomp` (needs a decompilation checkout).

## Docs

- [CONTRIBUTING.md](CONTRIBUTING.md): what evidence a change needs, the page template, and which page owns a fact.
- [CI runners](docs/ci.md): GitHub Actions workflow, PR path filtering, and Pages deployment.
- [Image assets](docs/assets.md): image sources, processing, and the classic logo assets.
- [Glossary](src/content/docs/appendix/glossary.md): terms used across the guides and specifications.
- [Notation](src/content/docs/concepts/notation.md): how are numbers, types, offsets and citations written?
- [Sources](src/content/docs/appendix/sources.md): where does a fact come from?
- [AGENTS.md](AGENTS.md): rules for a coding agent.

## Provenance

This project and the underlying [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp)
decompilation started over from a clean slate and contain no code from `loopyd`. Earlier work by
`loopyd` prior to that restart was limited in scope, consisting mainly of an EMI extractor
(`emi-ex`) alongside early code that required continuous cleanup and removal rather than being
carried forward.

Separately, [loopyd/bof3-decompilation](https://github.com/loopyd/bof3-decompilation) is an
unauthorized external project published from a snapshot of private `rebof3-simple` work (its
earliest 324 commits from April to July 2026 are authored by `raulcorreia7`) without permission. A
pull request to remove that private infrastructure
([loopyd/bof3-decompilation#2](https://github.com/loopyd/bof3-decompilation/pull/2)) was closed
without being merged. That repository is unaffiliated with this project.

## License

The text is under the [MITNC-1.0 license](LICENSE).
