---
title: "Formats and tools"
description: "Plain-English tour of Breath of Fire III disc, EMI, LZ77, TIM/CLUT and audio formats, plus how to unpack and rebuild them with bof3-tools."
---

Almost every asset in *Breath of Fire III* lives inside a small set of PlayStation container
formats. This page gives the high-level map and links each format to its byte-level specification
and the `bof3-tools` workflow.

## Core game formats

|Format|What it holds|Deep specification|
|-|-|-|
|Disc & `MATH_TBL`|ISO-9660 layout and the 887-entry sector table the game uses to seek files by slot index|[Disc and files](../../formats/disc/), [Executables](../../formats/exe/#the-disc-file-table)|
|EMI archive (`*.EMI`)|Sector-aligned container of typed entries; each entry carries its target RAM or VRAM address|[EMI container](../../formats/emi/), [Asset types](../../formats/assets/)|
|LZ77|Sliding-window compression used by type-1 EMI entries (maps, text, tables, textures)|[LZ77 compression](../../formats/lz77/)|
|TIM & CLUT|4-bit, 8-bit and 15-bit PlayStation VRAM textures and color lookup palettes|[Graphics and textures](../../formats/graphics/), [Character sprites](../../formats/character/)|
|VAB, SEQ & SEP|SPU sample banks (`VH` headers + `VB` ADPCM bodies) and sequenced music/SFX|[Audio formats](../../formats/audio/)|
|XA & STR|Interleaved CD-XA audio streams and MDEC video streams (`CAPCOM30.STR`)|[STR and XA](../../formats/str/)|

:::note
Some data ships in two identical archives (for example character records in `START.EMI#8` and
`STATUS.EMI#0`, and font sheets in `FIRST.EMI#3` and `ENDKANJI.EMI#0`). Update both copies when
editing those tables so every screen stays consistent.
:::

## Working with `bof3-tools`

`bof3-tools` provides the Rust CLI (`bof3`) and desktop GUI editor (`bof3-edit`), maintained alongside
`bof3-decomp`. From the `bof3` workspace root, build the tools once:

```sh
make build-tools
```

Typical modding loop with `bof3-tools` and `mods/`:

1. **Inspect** the target archive to find the entry index, type and load address.
2. **Unpack** the `.EMI` archive (decompressing any type-1 LZ77 payloads automatically).
3. **Edit** the extracted table, text, texture or audio bank using the layout in [Formats](../../formats/assets/) or [Data tables](../../data/records/).
4. **Repack** the `.EMI` archive, preserving the original archive version, entry types and load
   arguments.
5. **Test immediately** by dropping the rebuilt `.EMI` into `mods/BIN/...` and launching the PC
   port, or repack the full disc image if targeting PlayStation hardware.

## Task-specific editing guides

Once you know which archive holds the data you want to change, follow the dedicated guide:

- [Edit text and dialogue](../../guides/text/)
- [Edit items, skills and shops](../../guides/items/)
- [Edit characters and enemies](../../guides/characters/)
- [Edit sound and music](../../guides/sound/)
- [Edit maps and scripts](../../guides/maps/)
- [Edit graphics and textures](../../guides/graphics/)

## Related

- [Modding with `mods/`](../getting-started/): testing rebuilt archives without repacking `.cue`/`.bin`.
- [Save editing](../save-editing/): modifying exported TOML/JSON saves.
- [Converting game data](../../formats/conversion/): round-trip rules for archives, banks and sectors.
- [EMI container](../../formats/emi/): exact header, entry table and payload layout.
