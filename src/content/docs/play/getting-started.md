---
title: "Getting started"
description: "How to launch Breath of Fire III Enhanced from your own US PlayStation disc, use portable mode, and check your setup with --doctor."
---

The `bof3-enhanced` port runs *Breath of Fire III* directly on Windows, Linux, and macOS without an emulator.
It adds modern video filters, audio controls, controller support, and a settings overlay to the
original PlayStation release. Save states, rewind, suspend, and crash backup are disabled in the
current release build; keep progress on memory cards.

## What you need

- **Your own US retail disc (`SLUS-00422`).** Supply a `.cue` sheet with its `.bin` tracks, a raw
  `.bin` or `.iso` image, or an extracted disc folder containing `SYSTEM.CNF`, `SLUS_004.22`, and
  `BIN/`. Expected sizes and checksums are listed on [Game version](../../appendix/version/).
- **A 64-bit PC** running Windows, Linux, or macOS.

:::note
No game data, disc image, or copyrighted asset is shipped with the port. The port verifies that the
disc is the supported US release (`SLUS-00422`) before booting.
:::

## Launching the game

Extract the Enhanced archive and start `bof3-enhanced` (`bof3-enhanced.exe` on Windows).

On first launch, the **First-run setup** window opens when no disc is found. Drop a USA `.cue`,
`.bin`, `.iso`, or extracted disc folder onto the window, choose **Choose Disc Image…** or
**Choose Folder…**, or use **Enter Path** to paste a path. The port validates the disc and saves the
accepted path under `[disc] path` in `bof3.toml`; later launches skip setup while that path exists.
If the remembered disc is missing, the setup window opens again.

You can also pass the disc path on the command line:

```sh
bof3-enhanced "Breath of Fire III (USA).cue"
bof3-enhanced /path/to/extracted-disc
```

Use a raw image with 2352-byte tracks or 2336-byte Mode 2 sectors for movies and streamed audio.
Cooked 2048-byte ISO files lack XA subheaders and CD audio.

## Portable mode

By default, `bof3-enhanced` stores `bof3.toml` and `saves/` in your operating system's user
settings folder. `saves/` holds `card1.mcr` and `card2.mcr`; set `BOF3_SAVE_DIR` to put saves in
another folder. Optional packs are read from `mods/` beside the settings file and beside the
executable.

To keep settings and saves beside the executable, create an empty `portable.txt` next to it:

```text
bof3-folder/
  bof3-enhanced
  portable.txt
  bof3.toml
  mods/
  saves/
    card1.mcr
    card2.mcr
```

Putting `bof3.toml` beside the executable has the same effect. Use `--config PATH` to select another
config file. The port tries to write `bof3.log` beside the executable first, with the settings folder
as a fallback.

## Checking your setup with `--doctor`

Run the diagnostic command when the game will not start or you want to verify the disc and paths:

```sh
bof3-enhanced --doctor
bof3-enhanced --doctor "Breath of Fire III (USA).cue"
```

`--doctor` prints the title and serial, build and platform, SDL3 GPU drivers, audio device, portable
mode state, config path, save folder, and disc verification result, then exits. It does not list
installed mods.

## Troubleshooting

|Problem|Fix|
|-|-|
|The disc setup window reappears|Use the USA release (`SLUS-00422`) and check that all tracks referenced by your `.cue` are present.|
|Missing `SLUS_004.22` or `BIN/`|Pass a `.cue` with its tracks, a raw image, or the top-level extracted folder that contains `SYSTEM.CNF`, `SLUS_004.22`, and `BIN/`.|
|Wrong release or bad dump|Verify your disc against the US `SLUS-00422` checksums on [Game version](../../appendix/version/).|
|Cannot read CUE sheet|Keep the `.cue` file in the same folder as the `.bin` track files it references.|
|Malformed `bof3.toml`|Fix the syntax error or delete the file to restore defaults.|
|The game window fails to start|Run `bof3-enhanced --doctor` and read `bof3.log`.|
|A software rendering warning|Vulkan is unavailable. Install or update the graphics driver; `BOF3_RENDERER=vulkan` fails instead.|

## Related

- [Controls and overlay](../controls-and-overlay/): keyboard and gamepad bindings, the settings overlay, fast-forward, and the performance HUD.
- [Video and audio](../video-and-audio/): look presets, display filters, volume, and audio latency.
- [Saves and memory cards](../saves/): memory cards, data folders, and TOML or JSON export.
- [Game version](../../appendix/version/): Redump verification details for `SLUS-00422`.
