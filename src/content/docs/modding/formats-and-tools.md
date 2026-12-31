---
title: "Formats and tools"
description: "Overview of Breath of Fire III disc, EMI, LZ77, VRAM upload, TIM icon, and audio formats, plus how to unpack and rebuild them with bof3-tools."
---

Almost every asset in *Breath of Fire III* lives inside a small set of PlayStation container
formats. This page gives the high-level map and links each format to its byte-level specification
and the `bof3-tools` workflow.

## Core game formats

|Format|What it holds|Specification|
|-|-|-|
|Disc and executables|ISO-9660 layout, the 887-entry sector table, and the two PS-X executables|[Disc and files](../../formats/disc/), [Executables](../../formats/exe/)|
|EMI archive (`*.EMI`)|Sector-aligned container of typed entries; each entry carries its target RAM or VRAM address|[EMI container](../../formats/emi/), [Asset types](../../formats/assets/)|
|LZ77|Sliding-window compression used by type-1 EMI entries (maps, text, tables, sprites)|[LZ77 compression](../../formats/lz77/)|
|VRAM uploads, CLUTs, and TIM|Raw type-3 rectangle uploads and palettes; TIM appears only in the six memory-card icon records|[Graphics and textures](../../formats/graphics/), [Conversion](../../formats/conversion/#tim-records)|
|VAB and SEP|SPU sample banks (`VH` headers and `VB` ADPCM bodies) and music sequence packages|[Audio formats](../../formats/audio/)|
|XA and STR|Interleaved CD-XA audio streams and the `CAPCOM30.STR` MDEC movie|[STR and XA](../../formats/str/)|

Duplicate archives and their copy rules are listed in [Edit the game](../../guides/#limits-and-pitfalls).

## Working with `bof3-tools`

[`bof3-tools`](https://github.com/raulcorreia7/bof3-tools) provides the Rust CLI (`bof3`), the
desktop editor (`bof3-edit`), and the C11 ABI library (`bof3-ffi`), maintained alongside
[`bof3-decomp`](https://github.com/raulcorreia7/bof3-decomp). Download release archives from
`bof3-tools` releases, or build from a standalone `bof3-tools` checkout with `make build`. For
standalone disc audio playback, use [`bof3-player`](https://github.com/raulcorreia7/bof3-player).
For `.zip` (and `.pk4` fallback) pack sources and builders, use
[`bof3-modpacks`](https://github.com/raulcorreia7/bof3-modpacks) and published packs in
[`bof3-mods`](https://github.com/raulcorreia7/bof3-mods).

Typical editing loop:

1. **Inspect** the target archive to find the entry index, type, and load address.
2. **Unpack** the `.EMI` archive, decompressing any type-1 LZ77 payloads automatically.
3. **Edit** the extracted table, text, texture, or audio bank using the layout in
   [Formats](../../formats/assets/) or [Data tables](../../data/records/).
4. **Repack** the `.EMI` archive, preserving the original archive version, entry types, and load
   arguments.
5. **Test** the result on a copy of the disc image in an emulator, on PlayStation hardware, or with
   `bof3-enhanced --asset-pack` for supported whole VRAM uploads and block-aligned VAB bodies.

### BOF3 Studio (`bof3-edit`) and Previews workbench

Inside [`bof3-tools`](https://github.com/raulcorreia7/bof3-tools), BOF3 Studio (`bof3-edit`) runs as
a headless Rust Axum HTTP and binary WebSocket server with zero GPU or display-server requirement,
paired with the converged browser workbench at
[BOF3 Previews](https://raulcorreia7.github.io/bof3-previews/):

- **One local data folder (`--data-dir` / `BOF3_DATA_DIR`):** point `bof3-edit serve --data-dir ./bof3-data --open`
  at a single folder containing `disc/`, `mods/`, `saves/`, `vfs/`, `slices/`, and `projects/` to
  auto-discover every asset root without repeating flags.
- **Unified Previews + Studio browser workbench:** [BOF3 Previews](https://raulcorreia7.github.io/bof3-previews/)
  combines before/after visual comparisons (canonical share routes `/p/<slug>/`, `/studio/<tab>/`,
  and `/play/`), automatic latest-WebAssembly engine selection with a persisted manual URL override,
  and lazy-loaded Studio authoring tabs (live editor, Scaling Simulator, Schema-1 Mod Store, and
  Local Disc streaming).
- **Browser WebAssembly modpack cooking:** pure-Rust WebAssembly cookers in `bof3-tools` cook
  game-data `.pk4` packs, texture layers, BGR555 CLUT palettes, character packs, and pack mixes
  directly in the browser with zero Python HTTP server.
- **Deduplicated workspace:** `bof3-edit export` converts legacy EMI/TIM archives into a SHA-256
  content-addressed workspace; `bof3-edit dedup --compact` audits or compacts orphan blobs.
- **Unrestricted spritesheets:** `bof3-edit spritesheet new` authors modern spritesheets without
  16-color, VRAM, or frame caps.
- **PBR and upscale workflows:** `bof3-edit workflow comfyui` and `bof3-edit workflow chainner`
  generate ComfyUI API prompt JSON and chaiNNer `.chn` PBR/upscale batch templates.
- **Direct mod pack export:** `bof3-edit pack` exports a workspace directly into a `schema = 1`
  `.zip` (or `.pk4` fallback) mod pack while blocking 60fps opening movie assets.

See the
[BOF3 Studio editor docs](https://github.com/raulcorreia7/bof3-tools/blob/main/docs/editor.md?plain=1)
for all views and commands.

## Task-specific editing guides

Once you know which archive holds the data you want to change, follow the matching guide:

- [Edit text and dialogue](../../guides/text/)
- [Edit items, skills, and shops](../../guides/items/)
- [Edit characters and enemies](../../guides/characters/)
- [Edit sound and music](../../guides/sound/)
- [Edit maps and scripts](../../guides/maps/)
- [Edit graphics and textures](../../guides/graphics/)

## Related

- [Modding with mods/](../getting-started/): installing `.zip` and `.pk4` packs and testing supported asset packs.
- [Save editing](../save-editing/): modifying exported TOML or JSON saves.
- [Converting game data](../../formats/conversion/): round-trip rules for archives, banks, and sectors.
- [EMI container](../../formats/emi/): exact header, entry table, and payload layout.
