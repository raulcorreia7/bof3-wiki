---
title: "Modding with mods/"
description: "Install .zip or .pk4 packs for bof3-enhanced, load script packs with --mods-dir and --mod, and mount private asset packs with --asset-pack."
---

The `bof3-enhanced` port loads selectable mods as plain `.zip` archives (with `.pk4` supported as a
legacy fallback). Copy a trusted pack into `mods/` beside your settings file or beside the
executable, then enable it under **Gameplay → Mods**. Official desktop releases bundle
`languages.pk4` in `languages/` beside the executable; you can also download updated language packs
from [bof3-mods releases](https://github.com/raulcorreia7/bof3-mods/releases) and choose a language
under **Gameplay → Language**.

Pack sources and build tooling live in [bof3-modpacks](https://github.com/raulcorreia7/bof3-modpacks).
Published mod archives (Luau script packs and `languages.pk4`) and `catalog.toml` live in
[bof3-mods](https://github.com/raulcorreia7/bof3-mods). The legacy bundled `themes.pk4` pack is
retired from `bof3-mods`, though custom user theme packs remain supported locally.

## Pack types

A mod pack is a plain `.zip` archive (or `.pk4` fallback) using Store or Deflate compression with a
`mod.toml` manifest at its root and one payload:

|Pack type|Manifest entry|What it changes|
|-|-|-|
|Display profile|`profile = "profile.toml"`|Immediate canonical `[display.*]`, `[audio.*]`, `[gameplay.*]`, `[cheats.*]`, and `[controls.*]` settings and glow palettes|
|Overlay theme|`theme = "theme.toml"`|Overlay palette and optional pixel emblem|
|Language bundle|`[[languages]]` in `languages.pk4`|Not a selectable mod; goes in `languages/` beside the executable to provide menu catalogs and regional fonts|
|Script mod|`scripts = true` (or `api = 1`) and `scripts/settings.luau` / `scripts/data*.luau` / `scripts/control.luau`|Three-stage startup (`settings.luau`, `data.luau`, `data-updates.luau`, `data-final-fixes.luau`) and live runtime hooks in `control.luau`|
|Texture pack|`textures = true`|4x RGBA textures under `media/render/`, with an optional profile|
|Opening movie|`movie = true` (optional `media = true`)|Optional downloadable 60fps MPEG-1 opening video pack (up to 256 MiB); never bundled or stored in project repos|

Selectable packs can combine scripts with one theme and one display profile. Selecting a new theme
or profile replaces the active pack of that kind. Classic and Enhanced with `--vanilla` skip packs.

## Install and enable packs

### 1-click Schema-1 Mod Catalog install

Open **Gameplay → Mods → Browse** in `bof3-enhanced` to fetch the unified `schema = 1`
`catalog.toml` from [bof3-mods releases](https://github.com/raulcorreia7/bof3-mods/releases), verify
each pack's SHA-256 digest automatically, and install or toggle packs without leaving the game. The
same catalog is also available in the browser Studio **Render & Mods** tab in
[BOF3 Previews](https://raulcorreia7.github.io/bof3-previews/).

### Manual or drag-and-drop install

1. Copy the `.zip` (or `.pk4`) file into `mods/` beside the settings file or beside the
   `bof3-enhanced` executable.
2. Restart the game and enable the pack under **Gameplay → Mods**.

To author and cook custom `.pk4` packs in the browser without installing Python, use the WebAssembly
modpack cooker in [BOF3 Previews](https://raulcorreia7.github.io/bof3-previews/) (backed by the
pure-Rust WebAssembly cookers in [bof3-tools](https://github.com/raulcorreia7/bof3-tools)).

The game scans `.zip` and `.pk4` files per folder in filename order and skips duplicate IDs within a
folder. A pack beside the settings file takes precedence over one with the same ID beside the
executable. A changed payload requires enabling it again.

For a one-run test, point `--mods-dir` at a folder and select packs with `--mod`. `--mods-dir` also
accepts unpacked script or native packs stored as `DIR/id/mod.toml` with a sibling `scripts/`
folder.

```sh
mkdir -p mod-test-saves
BOF3_SAVE_DIR="$PWD/mod-test-saves" ./bof3-enhanced "/path/to/game.cue" \
  --mods-dir ./mods --mod first-look
```

Repeat `--mod` to select more packs. Command-line choices take precedence over `mods.enabled` beside
`bof3.toml`. Choose at most one theme or profile on the command line.

## Make a first profile pack

Create a directory with `mod.toml` and `profile.toml`:

```toml
schema = 1
id = "first-look"
name = "First Look"
version = "1.0.0"
category = "profile"
description = "Render at 2x with a sharp output filter."
profile = "profile.toml"
```

```toml
schema_version = 1

[display.resolution]
internal_res = 2

[display.filters]
output_filter = "sharp_bilinear"
```

Pack the two files as a `.zip` archive, copy it to `mods/`, enable **First Look** under
**Gameplay → Mods**, and check **Display → Rendering Resolution** for **2x**:

```sh
python3 -m zipfile -c first-look.zip mod.toml profile.toml
python3 -m zipfile -t first-look.zip
```

Enhanced also provides `--export-text DIR` (keep exported disc text private outside any repository)
for preparing translation catalogs, and `--dump-textures DIR` for capturing textures to build 4x
packs with `texture_pack.py` in [bof3-modpacks](https://github.com/raulcorreia7/bof3-modpacks).
See the [PK4 packs guide](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/packs.md?plain=1),
the [Mod API reference](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/mod-api.md?plain=1),
and the [localization guide](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/localization.md?plain=1)
for schemas, permissions, themes, and transport-agnostic catalogs (HTTPS/HTTP, SFTP, or local
`file://`).

## Runtime scripting SDK

Script mods run a three-stage startup plus live runtime lifecycle documented in
`sdk/luau/bof3.d.luau` (all dormant under `--vanilla`):

- **Settings stage (`scripts/settings.luau`):** declares typed startup and runtime mod settings
  before prototype loading begins.
- **Data stage (`data.luau`, `data-updates.luau`, `data-final-fixes.luau`):** modifies game
  prototypes through `data.extend`, `data.patch`, `data.remove`, `data.restore`, and
  `data.on_change`, alongside declarative `rules` overrides.
- **Control stage (`scripts/control.luau`):** hooks lifecycle and periodic ticks with
  `script.on_init`, `script.on_load`, `script.on_configuration_changed`, and `script.on_nth_tick`;
  exposes cross-mod interfaces via `remote` and console commands via `commands`; provides
  deterministic helpers `util.deepcopy` and `util.sorted_pairs`.
- **Structured events, haptics, and lighting:** subscribe with `events.on` / `events.off`, play
  multi-phase haptic envelopes with keyframes, priorities, and cooldowns via `haptics.play`, and
  trigger dynamic lighting impulses with `lighting.pulse` alongside `render.lighting`,
  `render.atmosphere`, `render.lights`, and `render.materials`.
- **Unbound limits and enemy scaling:** 64-bit host state (`ExtendedState`), wide cap overrides
  (`HOOK_CAP_WIDE`), `EnemyScaleSpec` multipliers, flat offsets, caps, resistance overrides, and
  phase overrides, plus live battle spawn hooks (`HOOK_BATTLE_POLL_SPAWN`).
- **Dev Room extensions:** register custom records and physical stations with
  `ui.dev_room.add_record` and `ui.dev_room.add_station`.

## Localization and multi-script fonts

Menu and mod strings resolve through modular `core::i18n` locale chains (regional locale, base
language, and English fallback) across bundled catalogs, mod packs, and local overrides. Multi-script
text rendering pairs outline fonts with `.hex` bitmap font fallbacks so Latin, Polish, Cyrillic,
Japanese, Korean, and Chinese glyphs render cleanly without missing-glyph boxes.

## Private asset packs

Use `--asset-pack PATH` at launch with one `.zip` (or `.pk4` fallback) or unpacked folder to replace
supported disc payloads in memory without rebuilding the disc. Enhanced accepts whole VRAM uploads
(type 3) and block-aligned VAB sample bodies (type 7) with a matching bank header in the same `BIN`
archive. Keep the original size, texture layout, sample boundaries, and loop flags.

Put each converted file under `assets/` and list it in `assets/entries.toml`:

```toml
[[entries]]
archive = "BIN/ETC/FIRST.EMI"
entry = 3
sha256 = "<lowercase SHA-256 of the original entry payload>"
file = "assets/font.img"
```

A bad digest, unsupported target, wrong size, or duplicate stops launch. Keep disc-derived files
private; the replacement applies to disc reads in memory only.

## Testing on real PlayStation hardware

Mod packs (`.zip` / `.pk4`) and `--asset-pack` are specific to `bof3-enhanced`. To distribute a
change for PlayStation hardware or emulators, rebuild the modified `.EMI` archives and patch them
into a disc image with `bof3-tools`. See [Formats and tools](../formats-and-tools/) and
[Converting game data](../../formats/conversion/).

## Related

- [Formats and tools](../formats-and-tools/): EMI, LZ77, VRAM upload, TIM, VAB, SEP, XA, and STR formats and bof3-tools.
- [Save editing](../save-editing/): editing exported TOML and JSON saves.
- [Edit the game](../../guides/): task-by-task editing guides for text, items, characters, sound, maps, and graphics.
- [Disc and files](../../formats/disc/): complete directory and file-slot map of the retail disc.
