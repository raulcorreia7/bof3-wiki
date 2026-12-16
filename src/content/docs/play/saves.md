---
title: "Saves and memory cards"
description: "How the port stores raw PlayStation memory cards, save states and screenshots, and how to export or import saves as TOML or JSON."
---

The port keeps in-game memory card saves in standard PlayStation `.mcr` files so they stay
compatible with real hardware and PlayStation emulators, while storing quick save states in a
separate folder.

## Where files are stored

Inside your user data folder (or beside `bof3-enhanced` when `portable.txt` is present):

|Path|Contents|
|-|-|
|`saves/card1.mcr`|Memory card in Slot 1 (128 KB raw PlayStation format)|
|`saves/card2.mcr`|Memory card in Slot 2 (128 KB raw PlayStation format)|
|`saves/states/slot_1.b3s` .. `slot_10.b3s`|Quick save states (`F5` / `F7` and pause overlay)|
|`screenshots/`|PNG screenshots captured with `F12`|

:::caution
Save states capture the exact runtime memory snapshot of a specific port build. Always keep normal
in-game diary saves on `card1.mcr` or `card2.mcr` as your permanent backups.
:::

## Exporting and importing saves

`bof3-enhanced` includes built-in `--save-export` and `--save-import` options that convert any memory card slot into a human-readable
TOML or JSON file and write edited files back with a valid PlayStation checksum.

### Export a slot to TOML or JSON

```sh
bof3-enhanced --save-export saves/card1.mcr my-save.toml --slot 0 --format toml
bof3-enhanced --save-export saves/card1.mcr my-save.json --slot 0 --format json
```

### Import a slot back into a memory card

```sh
bof3-enhanced --save-import saves/card1.mcr my-save.toml --slot 0 --format toml
bof3-enhanced --save-import saves/card1.mcr my-save.json --slot 0 --format json
```

- `--slot N` selects the zero-based *Breath of Fire III* save slot (`0`, `1` or `2`).
- `--format toml|json` chooses the text format (inferred from the file extension when omitted).
- On import, `bof3-enhanced` recalculates the 16-bit checksum at payload offset `0x270` automatically so the
  game accepts the card without a corrupt-save error.

## Related

- [Save editing (For modders)](../../modding/save-editing/): what fields are in an exported save and safe editing tips.
- [Getting started](../getting-started/): portable mode and data folder layout.
- [Memory card save format](../../formats/save/): exact binary layout of a PlayStation save block.
- [Edit saves](../../guides/saves/): low-level byte editing guide for raw memory cards.
