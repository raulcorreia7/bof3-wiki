---
title: "Save editing"
description: "How to export Breath of Fire III memory card blocks to TOML or JSON, edit the exported fields, and import them back with a valid checksum."
---

The `bof3-enhanced --save-export` and `--save-import` commands convert a PlayStation memory card block to plain
TOML or JSON and write edited data back with an updated checksum.

## Export, edit, import

1. **Back up your memory card** (`saves/card1.mcr`) before making changes.
2. **Export the card block** you want to edit. `--slot N` selects a PlayStation memory card block
   from `1` to `15`; `--slot 0` auto-picks the first occupied block whose filename matches a
   *Breath of Fire III* save:

```sh
bof3-enhanced --save-export saves/card1.mcr slot1.toml --slot 1 --format toml
```

Use `--format json` if you prefer JSON. When `--format` is omitted, a `.json` extension selects JSON
and other extensions select TOML.

3. **Edit the exported file** in any text editor. Each file contains these fields:

|Field|Contents|
|-|-|
|`slot`|Memory card block number|
|`filename`|Memory card directory entry name|
|`checksum`, `checksum_valid`|Stored checksum value and its status when exported|
|`area`, `zenny`, `level`, `exp`|Extracted game-state values|
|`play_time_hours`, `play_time_minutes`, `play_time_seconds`|Play-time fields|
|`raw_hex`|Full 8,192-byte card block as 16,384 hex characters|

Keep `raw_hex` when editing a real save. The importer decodes it first, applies changed named fields
over the decoded block, and recalculates the checksum. Every named field is optional; omit a field
to keep the value from `raw_hex`.

4. **Import it back** into the memory card:

```sh
bof3-enhanced --save-import saves/card1.mcr slot1.toml --slot 1
```

`--slot 1` through `15` writes to that memory card block. `--slot 0`, the default, uses the `slot`
field from the exported file, or `1` when missing. The tool refuses blocks that hold a multi-block
save or belong to the reserved card directory.

5. **Load the save in-game** from the Continue menu to verify your changes.

## What is inside a save block

Each *Breath of Fire III* save occupies one 8 KiB PlayStation memory card block
(`BASLUS-00422BOF300` through `02`):

|Offset|Size|Contents|
|-|-|-|
|`0x000`|512|PlayStation BIOS save frame: title, palette, and icon frames|
|`0x200`|4,272 (`0x10B0`)|Persistent game-state payload (party stats, inventory, zenny, scenario flags)|
|`0x270`|2|16-bit additive payload checksum (file offset; payload offset `0x70`)|

On import, the tool zeroes the checksum field, sums the 4,272-byte payload, and writes the updated
16-bit checksum. This keeps the save checksum valid; the [memory card save format](../../formats/save/)
describes the full layout and checksum rule.

:::caution
Item definitions, enemy stats, and dialogue strings live on the disc, not in the save file. Editing a
save changes only the current playthrough's persistent state.
:::

## Related

- [Saves and memory cards](../../play/saves/): where memory cards live and how to export or import them.
- [Memory card save format](../../formats/save/): exact binary layout of the header, payload, and checksum.
- [Persistent state](../../systems/state/): RAM block layout copied into every save.
- [Edit saves](../../guides/saves/): low-level byte editing guide for raw `.mcr` files.
