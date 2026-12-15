---
title: "Save editing"
description: "How to export Breath of Fire III memory card slots to TOML or JSON, edit game state safely and import them back with valid checksums."
---

Instead of editing raw memory card bytes in a hex editor and recalculating checksums by hand, you
can use `bof3-enhanced --save-export` and `--save-import` to round-trip any save slot through plain TOML or JSON.

## Export, edit, import

1. **Back up your memory card** (`saves/card1.mcr`) before making changes.
2. **Export the slot** you want to edit (`--slot 0`, `1` or `2`):

```sh
bof3-enhanced --save-export saves/card1.mcr slot0.toml --slot 0 --format toml
```

Use `--format json` if you prefer JSON (for example when scripting edits in Python or Node.js).

3. **Edit the exported file** in any text editor.
4. **Import it back** into the memory card:

```sh
bof3-enhanced --save-import saves/card1.mcr slot0.toml --slot 0 --format toml
```

5. **Load the slot in-game** from the Continue menu to verify your changes.

## What is inside a save block

Each *Breath of Fire III* save occupies one 8 KB PlayStation memory card block
(`BASLUS-00422BOF300` through `02`):

|Offset|Size|Contents|
|-|-|-|
|`0x000`|512|PlayStation BIOS `SC` header, save title, palette and 3-frame icon|
|`0x200`|4,272 (`0x10B0`)|Persistent game state payload (party stats, inventory, zenny, scenario flags)|
|`0x270`|2|16-bit additive payload checksum (stored inside the payload)|

When you run `bof3-enhanced --save-import`, the tool zeroes the checksum field at `0x270`, sums the
`0x10B0`-byte payload, and writes the updated 16-bit checksum automatically so the game never
rejects the card as corrupt.

:::caution
Item definitions, enemy stats and dialogue strings live on the disc, not in the save file. Editing a
save only changes your current playthrough's persistent state (party, inventory, zenny, location and
flags).
:::

## Related

- [Saves and memory cards](../../play/saves/): where `.mcr` memory cards and `.b3s` save states live.
- [Memory card save format](../../formats/save/): exact binary layout of the header, payload and checksum.
- [Persistent state](../../systems/state/): RAM block layout copied into every save.
- [Edit saves](../../guides/saves/): low-level byte editing guide for raw `.mcr` files.
