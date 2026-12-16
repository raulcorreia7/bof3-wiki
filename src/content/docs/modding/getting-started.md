---
title: "Modding with mods/"
description: "Load .pk4 archives, mod.toml pack directories, and --asset-pack replacement folders in bof3-enhanced without repacking a .cue image."
---

On the native PC port (`bof3-enhanced`), you do not need to repack a `.cue`/`.bin` disc image to
test a mod. `bof3-enhanced` discovers `.pk4` archives (ZIP) and directories containing a `mod.toml`
manifest inside `mods/`, or mounts a local replacement folder or `.pk4` passed with `--asset-pack`.

## How mod packs and asset packs work

When the game requests a file, active packs mounted over the virtual filesystem override matching
disc paths while everything else streams from your retail disc:

```mermaid
flowchart LR
    game["Game disc read"] --> check["Active pack / VFS"]
    check -->|"matched in pack"| mod["Pack override"]
    check -->|"not overridden"| retail["Retail disc (.cue or folder)"]
```

- **No ISO repacking:** package themes, profiles, scripts, or replacement assets in a `.pk4` or
  `mod.toml` directory, or test a local folder directly with `--asset-pack`.
- **Retail disc untouched:** your original `.cue`/`.bin` dump stays clean and read-only.
- **Sector-accurate fallback:** every file you do not override continues streaming from the retail
  disc with zero extra copies.

## Folder layout

Place `.pk4` archives or unpacked directories with a `mod.toml` manifest inside `mods/` (and mirror
disc paths from [Disc and files](../../formats/disc/) inside your asset pack):

```text
mods/
  my-theme.pk4
  my-mod/
    mod.toml
    BIN/
      START.EMI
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

Pack loading and `--asset-pack` are specific to `bof3-enhanced`. If you want to distribute a mod for real
PlayStation consoles or emulators, rebuild the modified `.EMI` archives and patch them back into a
disc image using `bof3-tools` (see [Formats and tools](../formats-and-tools/) and
[Converting game data](../../formats/conversion/)).

## Related

- [Formats and tools](../formats-and-tools/): EMI, LZ77, TIM/CLUT, VAB/SEQ/XA/STR formats and `bof3-tools`.
- [Save editing](../save-editing/): editing exported TOML and JSON saves.
- [Edit the game](../../guides/): task-by-task hex editing guides for text, items, characters, sound, maps and graphics.
- [Disc and files](../../formats/disc/): complete directory and file-slot map of the retail disc.
