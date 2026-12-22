---
title: "Sources"
description: "The game's own code and data are the evidence for every layout and name in this wiki."
---

The game's own code and data are the evidence for every layout and name in this wiki. The matching C89 decompilation lives in [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp), and its progress tracker lives in [bof3-status](https://github.com/raulcorreia7/bof3-status); see the [Projects table](../../#projects) for all public companion repositories. The external research listed here confirms a fact or gives a lead, and it never replaces a check of the game's bytes. The tables give each source with its terms, what the wiki took from it and the pages it supports. Pages cite and summarize these sources and copy none of their text or tables.

"Terms" is what the owner states. "None stated" means the page or repository carries no license, so all rights stay with the owner and the source is cited only. A "snapshot" is an [archive.org](https://web.archive.org/) copy of the page when one exists.

## Community research

|Source|Terms|What we took|Pages|
|-|-|-|-|
|[glitch-in-the-herring/bof3-notes](https://github.com/glitch-in-the-herring/bof3-notes)|CC-BY-SA-4.0|US RAM structures (party, combatants, inventory, Fairy village, fishing) and disassembly notes; confirms layouts; its enemy stride (`0x140`) is the player row's, while enemy rows use `0x118`|[records](../../data/records/#community-ram-map)|
|[GlitchedDragon-dev/BoF3-Data-Doc](https://github.com/GlitchedDragon-dev/BoF3-Data-Doc)|none stated|EMI, overlay, texture and palette notes; confirms the container and graphics layouts|[EMI](../../formats/emi/), [graphics](../../formats/graphics/), [records](../../data/records/#community-ram-map)|
|[abyssonym/vast_violence](https://github.com/abyssonym/vast_violence)|none stated|US data-table offsets and record layouts of the randomizer; confirms table coordinates|[records](../../data/records/)|
|[glitch-in-the-herring/bof3-save-editor](https://github.com/glitch-in-the-herring/bof3-save-editor)|none stated|party, inventory and flag layouts through the memory-card format; confirms the save-to-RAM mapping|[records](../../data/records/#community-ram-map)|
|[glitch-in-the-herring/bof3-script-editor](https://github.com/glitch-in-the-herring/bof3-script-editor)|MIT|area event-script opcodes; they do not describe the `0x800D3800` script table|[area](../../formats/area/)|
|[duckstation/chtdb](https://github.com/duckstation/chtdb): [`cheats/SLUS-00422.cht`](https://github.com/duckstation/chtdb/blob/b6e222ab7023874719a3ee568ecbf834ad9c1c48/cheats/SLUS-00422.cht)|scripts MIT; cheats held by their authors|only addresses, widths and strides, from about 1,170 decoded US cheat lines; no cheat text is copied|[records](../../data/records/#community-ram-map)|
|[libretro/libretro-database](https://github.com/libretro/libretro-database): [`Breath of Fire III (World) (Game Buster).cht`](https://github.com/libretro/libretro-database/blob/25da22340889d04bd6e3a8c116d2750af4157d4f/cht/Sony%20-%20PlayStation/Breath%20of%20Fire%20III%20(World)%20(Game%20Buster).cht)|CC-BY-SA-4.0|USA-address cheats; 8 rows of the RAM map cite them, and one duplicated P2 magic address is noted|[records](../../data/records/#community-ram-map)|

## Web pages

None of these pages grants a license; they are cited and none of their text or tables is copied.

|Source|What we took|Pages|Snapshot|
|-|-|-|-|
|[Almar's Guides, Breath of Fire III CodeBreaker codes](https://almarsguides.com/retro/walkthroughs/PS1/Games/BreathOfFireIII/CodeBreaker/) (character pages for Ryu, Nina, Garr, Teepo, Rei, Momo and Peco; `ModifierCodes`)|US RAM addresses and field meanings, one character at a time; the stride between characters|[records](../../data/records/#community-ram-map)|[2026 snapshot](https://web.archive.org/web/20260803040035/https://almarsguides.com/retro/walkthroughs/PS1/Games/BreathofFireIII/Codebreaker/); [Ryu page, 2024](https://web.archive.org/web/20241014012911/https://almarsguides.com/retro/walkthroughs/PS1/Games/BreathOfFireIII/CodeBreaker/CharacterCodes/Ryu/)|
|[Almar's Guides, Action Replay codes](https://almarsguides.com/retro/walkthroughs/PS1/Games/BreathofFireIII/ActionReplay/)|the same addresses through a second code set|[records](../../data/records/#community-ram-map)|[2025 snapshot](https://web.archive.org/web/20250814012724/https://almarsguides.com/retro/walkthroughs/PS1/Games/BreathofFireIII/ActionReplay/)|
|[GameShark codes, geocities.ws/Tokyo/Fuji/2280](https://www.geocities.ws/Tokyo/Fuji/2280/bof3gs.html)|a third cheat set; 19 rows of the RAM map cite it|[records](../../data/records/#community-ram-map)|none|
|[psx-spx](https://psx-spx.consoledev.net/) (community edition of [Martin Korth's nocash document](https://problemkaputt.de/psx-spx.htm))|SPU registers, ADPCM, ADSR, Gaussian and reverb tables, CD-ROM XA and sector formats, GPU/VRAM|[audio format](../../formats/audio/), [STR and XA](../../formats/str/)|[SPU, 2026](https://web.archive.org/web/20261015062940/https://psx-spx.consoledev.net/soundprocessingunitspu/); [CD-ROM, 2026](https://web.archive.org/web/20261009012544/https://psx-spx.consoledev.net/cdromdrive/); [original, 2026](https://web.archive.org/web/20261016073902/https://problemkaputt.de/psx-spx.htm)|
|[Redump database entry, Breath of Fire III (USA)](https://redump.org/disc/184/) and [its public mirror](https://data.spludlow.co.uk/redump/redump/Sony%20-%20PlayStation/Breath%20of%20Fire%20III%20%28USA%29), which agree|the Redump name, and the size, CRC32, MD5 and SHA-1 of the CUE sheet and both tracks|[game version](../version/)|none|
|Sony, PlayStation *File Formats* manual (TIM, VAB, SEP)|the TIM file format (chapter 3)|none|none|

## Sony SDK

Sony proprietary; none of it is redistributed here.

|Source|Terms|What we took|Pages|
|-|-|-|-|
|[PsyQ 3.7](https://archive.org/download/psyq-370.7z/psyq-370.7z) (Sony SDK, `psyq-370.7z`)|Sony proprietary; not redistributed here|the headers and `LIB` members the retail link used|[PsyQ SDK](../../data/programs/#psyq-sdk), [graphics](../../formats/graphics/), [audio](../../formats/audio/)|
|[`ps1_sdks`](https://archive.org/details/ps1_sdks) (archive.org; PsyQ 3.5, 3.6, 4.0 redumps) and [`mkst/esa` `psyq-binaries`](https://github.com/mkst/esa/releases/tag/psyq-binaries) (3.3 to 4.6)|Sony proprietary|export-set comparisons between SDK releases, which show that 3.7 is the retail release|[PsyQ SDK](../../data/programs/#psyq-sdk)|

## How a fact cites its source

- A layout or name read from the game's data cites a function as `Name (image@0xADDR)` ([conventions](../../concepts/notation/#images-and-citations)). An external source, if any, confirms it.
- A page that rests on a community source names it in the `Evidence` bullet of its "Sources and confidence" section and links this page.
- A fact that only a community source states is a lead, tagged `[inferred]` ([conventions](../../concepts/notation/#evidence-tags)), until a read of the game's own code or data confirms it.
