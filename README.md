# Breath of Fire III: wiki and specifications

Plain-English guides for playing, modding and developing *Breath of Fire III* (US, PlayStation), alongside complete file-format, memory-layout and runtime specifications. Read it at <https://raulcorreia7.github.io/bof3-wiki/>.

This repository holds no game data and no game assets. *Breath of Fire* and the game belong to Capcom, and the PlayStation belongs to Sony. This project is not affiliated with or endorsed by either company. The text is under the MIT license in `LICENSE`.

Part of the [Breath of Fire III workspace](https://github.com/raulcorreia7/bof3): covers the [native 64-bit PC port](https://github.com/raulcorreia7/bof3-decomp-port), the [428/428 byte-matching decompilation](https://github.com/raulcorreia7/bof3-decomp), [bof3-tools](https://github.com/raulcorreia7/bof3-tools), [bof3-player](https://github.com/raulcorreia7/bof3-player) and [bof3-status](https://github.com/raulcorreia7/bof3-status).

The site is an [Astro Starlight](https://starlight.astro.build/) build. Pages are Markdown in `src/content/docs/`; `nav.json` sets the sidebar order.

## Requirements

|Tool|Version|Get it|
|-|-|-|
|Node.js|26 (`.node-version`)|<https://nodejs.org/en/download>|
|Python|3.11+|<https://www.python.org/downloads/>|
|Chrome or Chromium (diagram check)|any|your package manager; set `CHROMIUM` to the binary if needed|

The wiki needs no game data and no disc image.

## Set up

```sh
git clone https://github.com/raulcorreia7/bof3-wiki.git
cd bof3-wiki
make setup
```

## Run

`make help` lists the targets; `make check` is the full gate (diagrams need Chrome).

```sh
npm run dev      # live preview at http://localhost:4321/bof3-wiki/
```

Check every `Source:` link with `python3 tools/check_sources.py ../bof3-decomp` (needs a decompilation checkout).

## Next

- [CONTRIBUTING.md](CONTRIBUTING.md): page template, where a fact lives, how to submit a change.
- [AGENTS.md](AGENTS.md): guide for a coding agent.
