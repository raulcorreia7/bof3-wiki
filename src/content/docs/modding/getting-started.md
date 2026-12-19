---
title: "Modding with mods/"
description: "Install .pk4 packs for bof3-enhanced, load script packs with --mods-dir and --mod, and mount private asset packs with --asset-pack."
---

The `bof3-enhanced` port loads selectable mods as `.pk4` archives. Copy a trusted pack into `mods/` beside
your settings file or beside the executable, then enable it under **Gameplay → Mods**. Menu
languages are separate: they ship in `languages.pk4` and are chosen under **Gameplay → Language**.

## Pack types

A PK4 is a ZIP archive with a `mod.toml` manifest at its root and one payload:

|Pack type|Manifest entry|What it changes|
|-|-|-|
|Display profile|`profile = "profile.toml"`|Immediate `[video]` settings, `[glow]` colors, and sound filters|
|Overlay theme|`theme = "theme.toml"`|Overlay palette and optional pixel emblem|
|Script mod|`api = 1` and `scripts/control.luau`|Events, values, and data rows through the mod API|
|Texture pack|`textures = true`|4x RGBA textures under `media/render/`, with an optional profile|

Selectable packs can combine scripts with one theme and one display profile. Selecting a new theme
or profile replaces the active pack of that kind. Classic and Enhanced with `--vanilla` skip packs.

## Install and enable packs

1. Copy the `.pk4` file into `mods/` beside the settings file or beside the `bof3-enhanced`
   executable.
2. Restart the game and enable the pack under **Gameplay → Mods**.

The game scans the first 32 regular `.pk4` files per folder in filename order and skips duplicate
IDs within a folder. A pack beside the settings file takes precedence over one with the same ID
beside the executable. A changed payload requires enabling it again.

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
api_version = 1
id = "first-look"
name = "First Look"
description = "Render at 2x with a sharp output filter."
profile = "profile.toml"
```

```toml
[video]
internal_res = 2
present_shader = "sharp_bilinear"
```

Pack the two files as a ZIP archive, copy it to `mods/`, enable **First Look** under
**Gameplay → Mods**, and check **Display → Internal Resolution** for **2x**:

```sh
python3 -m zipfile -c first-look.pk4 mod.toml profile.toml
python3 -m zipfile -t first-look.pk4
```

The [PK4 packs guide](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/packs.md?plain=1) covers
the manifest schema, the mod API, script permissions, themes, and distribution.

## Private asset packs

Use `--asset-pack PATH` at launch with one `.pk4` or unpacked folder to replace supported disc
payloads in memory without rebuilding the disc. Enhanced accepts whole VRAM uploads (type 3) and
block-aligned VAB sample bodies (type 7) with a matching bank header in the same `BIN` archive. Keep
the original size, texture layout, sample boundaries, and loop flags.

Put each converted file under `assets/` and list it in `assets/entries.toml`:

```toml
[[entries]]
archive = "BIN/ETC/FIRST.EMI"
entry = 3
sha256 = "<lowercase SHA-256 of the original entry payload>"
file = "assets/font.img"
```

Limits are 2,048 entries, 512 KiB per file, and 128 MiB of replacement data. A bad digest,
unsupported target, wrong size, or duplicate stops launch. Keep disc-derived files private; the
replacement applies to disc reads in memory only.

## Testing on real PlayStation hardware

PK4 packs and `--asset-pack` are specific to `bof3-enhanced`. To distribute a change for
PlayStation hardware or emulators, rebuild the modified `.EMI` archives and patch them into a disc
image with `bof3-tools`. See [Formats and tools](../formats-and-tools/) and
[Converting game data](../../formats/conversion/).

## Related

- [Formats and tools](../formats-and-tools/): EMI, LZ77, VRAM upload, TIM, VAB, SEP, XA, and STR formats and bof3-tools.
- [Save editing](../save-editing/): editing exported TOML and JSON saves.
- [Edit the game](../../guides/): task-by-task editing guides for text, items, characters, sound, maps, and graphics.
- [Disc and files](../../formats/disc/): complete directory and file-slot map of the retail disc.
