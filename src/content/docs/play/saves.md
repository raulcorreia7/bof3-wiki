---
title: "Saves and memory cards"
description: "Where bof3-enhanced stores raw PlayStation memory cards and screenshots, and how to export or import save blocks as TOML or JSON."
---

The `bof3-enhanced` port keeps classic in-game saves in standard 128 KiB, 15-block PlayStation
memory card images (`.mcr`, `.mcd`, and `.srm`), with full multi-block chain read/write/erase parity
for real hardware, DuckStation, Mednafen, and RetroArch. Save states, suspend, and crash backup are
disabled in the current release build; they require a developer build configured with
`-DBOF3_SAVE_STATES=ON`.

## Where files are stored

Files live under the user settings folder, or beside `bof3-enhanced` when `portable.txt` or
`bof3.toml` is next to the executable:

|Path|Contents|
|-|-|
|`saves/card1.mcr`|Memory card in slot 1 (128 KiB raw PlayStation card)|
|`saves/card2.mcr`|Memory card in slot 2 (128 KiB raw PlayStation card)|
|`saves/states/slot_1.b3s` to `slot_10.b3s`|Manual save states; developer builds with `-DBOF3_SAVE_STATES=ON` only|
|`saves/screenshots/`|PNG screenshots captured with `F12`; in portable mode they go under the executable folder|

Set `BOF3_SAVE_DIR` to choose another saves folder. The card file names can also be changed under
`[saves]` in `bof3.toml`.

:::note
Save states depend on the executable that created them. Memory card saves transfer progress between
builds; keep `card1.mcr` or `card2.mcr` as the permanent copy.
:::

## Modern save cards

Alongside classic PlayStation memory cards, Enhanced provides a swappable `ISaveStore` backend with
unlimited modern cards and slots (no 99-card limit). Modern save containers use SHA-256 integrity
verification, atomic writes, portable filenames safe for UTF-8 names, rich slot preview metadata
(area, 64-bit currency, party roster, and mod badges), and extensible sections for Enhanced and mod
data.

Card management operations support backup-safe copy, move, swap (with rollback on write failure),
and delete-with-backup, plus lossless import from and retail-slice export to `.mcr`, `.mcd`, and
`.srm` memory cards.

## Exporting and importing saves

`bof3-enhanced` provides `--save-export` and `--save-import` to convert a PlayStation memory card
block to TOML or JSON and write an edited file back with a valid checksum.

### Export a block to TOML or JSON

```sh
bof3-enhanced --save-export saves/card1.mcr my-save.toml --slot 1 --format toml
bof3-enhanced --save-export saves/card1.mcr my-save.json --slot 1 --format json
```

- `--slot N` selects a PlayStation memory card block from `1` to `15`. `--slot 0` auto-picks the
  first occupied block whose file name matches a *Breath of Fire III* save.
- `--format toml|json` chooses the text format. When omitted, the format follows the output file
  extension (`.json` selects JSON; other extensions select TOML).

### Import a block back into a memory card

```sh
bof3-enhanced --save-import saves/card1.mcr my-save.toml --slot 1 --format toml
bof3-enhanced --save-import saves/card1.mcr my-save.json --slot 1 --format json
```

- `--slot 1` to `15` writes the block to that card slot. `--slot 0`, the default, uses the `slot`
  value stored in the exported file, or `1` when it is missing.
- The tool recalculates the save checksum on import. See [Memory card save format](../../formats/save/)
  for the checksum region and layout. It refuses slots that hold a multi-block save or belong to the
  reserved card directory.

## Related

- [Save editing (modding)](../../modding/save-editing/): fields in an exported save and editing limits.
- [Getting started](../getting-started/): portable mode and config paths.
- [Memory card save format](../../formats/save/): exact binary layout of a PlayStation save block.
- [Edit saves](../../guides/saves/): low-level byte editing guide for raw memory cards.
