---
title: "Modding with mods/"
description: "Drop loose replacement files into mods/ to override retail Breath of Fire III disc files on the native PC port without repacking a .cue image."
---

On the native PC port (`bof3-enhanced`), you do not need to repack a `.cue`/`.bin` disc image to test a mod.
Place any modified file inside a `mods/` folder matching its path on the retail disc, and the
port's `OverrideDisc` layer serves your file transparently in place of the original.

## How `OverrideDisc` works

When the game requests a file or sector from the disc, `OverrideDisc` checks the active `mods/`
directory first and falls back to your retail disc for everything else:

```mermaid
flowchart LR
    game["Game disc read"] --> check["OverrideDisc"]
    check -->|"file in mods/"| mod["Loose mod file"]
    check -->|"not overridden"| retail["Retail disc (.cue or folder)"]
```

- **No ISO repacking:** swap individual `.EMI` archives, `BGM` tracks, or `.STR` movies in seconds.
- **Retail disc untouched:** your original `.cue`/`.bin` dump stays clean and read-only.
- **Sector-accurate fallback:** every file you do not override continues streaming from the retail
  disc with zero extra copies.

## Folder layout

Mirror the disc's internal directory structure inside `mods/` (matching paths from
[Disc and files](../../formats/disc/)):

```text
mods/
  BIN/
    START.EMI
    STATUS.EMI
    BGM/
      BGM000.EMI
  LOGO/
    CAPCOM30.STR
```

By default, `bof3-enhanced` loads `mods/` from beside the executable (or your configured mods directory).
You can also point at a custom mods directory or local replacement folder on the command line:

```sh
bof3-enhanced --mods-dir /path/to/my-mods
bof3-enhanced --asset-pack /path/to/my-mod-pack
```

## Verifying active overrides

Run `bof3-enhanced --doctor` (with `--mods-dir DIR` if using a custom folder) to confirm which mods and overrides
were discovered before launching:

```sh
bof3-enhanced --doctor --mods-dir /path/to/my-mods
```

## Testing on real PlayStation hardware

`OverrideDisc` is specific to the native PC port. If you want to distribute a mod for real
PlayStation consoles or emulators, rebuild the modified `.EMI` archives and patch them back into a
disc image using `bof3-tools` (see [Formats and tools](../formats-and-tools/) and
[Converting game data](../../formats/conversion/)).

## Related

- [Formats and tools](../formats-and-tools/): EMI, LZ77, TIM/CLUT, VAB/SEQ/XA/STR formats and `bof3-tools`.
- [Save editing](../save-editing/): editing exported TOML and JSON saves.
- [Edit the game](../../guides/): task-by-task hex editing guides for text, items, characters, sound, maps and graphics.
- [Disc and files](../../formats/disc/): complete directory and file-slot map of the retail disc.
