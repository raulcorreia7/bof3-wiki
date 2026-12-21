# Breath of Fire III: wiki and specifications

**BOF3 projects:** [Workspace](https://github.com/raulcorreia7/bof3) · [Decompilation](https://github.com/raulcorreia7/bof3-decomp) · [Classic](https://github.com/raulcorreia7/bof3-classic) · [Enhanced](https://github.com/raulcorreia7/bof3-enhanced) · [Downloads](https://github.com/raulcorreia7/bof3-downloads)
[Tools](https://github.com/raulcorreia7/bof3-tools) · [Player](https://github.com/raulcorreia7/bof3-player) · [Studio](https://github.com/raulcorreia7/bof3-studio) · [Mod packs](https://github.com/raulcorreia7/bof3-modpacks) · [Mod releases](https://github.com/raulcorreia7/bof3-mods) · [OpenBOF](https://github.com/raulcorreia7/openbof3) · [Wiki](https://github.com/raulcorreia7/bof3-wiki) · [Status](https://github.com/raulcorreia7/bof3-status) · [Remaster toolkit](https://github.com/raulcorreia7/bof3/tree/main/remaster-assets)

Guides for playing, modding and developing *Breath of Fire III* (US, PlayStation), plus file-format, memory-layout and runtime specifications. Read it at <https://raulcorreia7.github.io/bof3-wiki/>.

Fan project, not affiliated with or endorsed by Capcom or Sony. *Breath of Fire* is Capcom's trademark; classic artwork remains Capcom's property and is used for identification and commentary. This repository holds no game data, disc images, or executables; bring your own US disc.

## Videos

### Classic

[![Breath of Fire 3 - Classic video thumbnail](docs/assets/youtube-classic.jpg)](https://www.youtube.com/watch?v=rrq7uiPPyJs)

Faithful native PC port of *Breath of Fire III* built from the matching PlayStation decompilation, with the original console presentation and rules. Project: [bof3-classic](https://github.com/raulcorreia7/bof3-classic).

### Enhanced

[![Breath of Fire 3 - Enhanced video thumbnail](docs/assets/youtube-enhanced.jpg)](https://www.youtube.com/watch?v=ez_YCtzMjKQ)

Enhanced native PC port built from the same decompilation, with widescreen, visual presets, a settings overlay, and mod support. Project: [bof3-enhanced](https://github.com/raulcorreia7/bof3-enhanced).

## Gamers

Run the game on PC with your own disc.

- [Getting started](src/content/docs/play/getting-started.md): launch the game, portable mode, `--doctor`.
- [Controls and overlay](src/content/docs/play/controls-and-overlay.md): keys, gamepads, settings overlay, fast-forward.
- [Video and audio](src/content/docs/play/video-and-audio.md): visual presets and sound settings.
- [Saves and memory cards](src/content/docs/play/saves.md): where saves live and how to move them.

## Modders

Change files, saves and data without repacking the disc.

- [Modding with `mods/`](src/content/docs/modding/getting-started.md): load `.pk4` packs, `--mods-dir` script packs, or `--asset-pack` overrides.
- [Formats and tools](src/content/docs/modding/formats-and-tools.md): disc, EMI, LZ77, VRAM uploads, audio, and the tools that unpack them.
- [Save editing](src/content/docs/modding/save-editing.md): export a save to TOML or JSON, edit it, import it back.
- [Edit the game](src/content/docs/guides/index.md): the find, extract, change, rebuild and test cycle.

## Developers

Read how the game works, or work on the wiki itself.

- [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp): how the matching C89 decompilation builds and verifies all 428 code images.
- [bof3-enhanced](https://github.com/raulcorreia7/bof3-enhanced): native 64-bit PC port built from `bof3-decomp`, with modern features.
- [bof3-classic](https://github.com/raulcorreia7/bof3-classic): native 64-bit PC port built from `bof3-decomp`, keeping console presentation and rules.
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
- [CI runners](docs/ci.md): self-hosted runners, fork fallback and Pages deployment.
- [Image assets](docs/assets.md): image sources, processing, and the classic logo assets.
- [Glossary](src/content/docs/appendix/glossary.md): terms used across the guides and specifications.
- [Notation](src/content/docs/concepts/notation.md): how are numbers, types, offsets and citations written?
- [Sources](src/content/docs/appendix/sources.md): where does a fact come from?
- [AGENTS.md](AGENTS.md): rules for a coding agent.

Related public repositories: [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp), [bof3-classic](https://github.com/raulcorreia7/bof3-classic), [bof3-enhanced](https://github.com/raulcorreia7/bof3-enhanced), [bof3-mods](https://github.com/raulcorreia7/bof3-mods), [bof3-tools](https://github.com/raulcorreia7/bof3-tools), and [bof3-player](https://github.com/raulcorreia7/bof3-player).

## License

The text is under the [MITNC-1.0 license](LICENSE).
