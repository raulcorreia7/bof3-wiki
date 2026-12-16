---
title: "Getting started"
description: "How to launch Breath of Fire III on PC with your legal US PlayStation disc, use portable mode and check your setup with --doctor."
---

The native 64-bit PC port (`bof3-enhanced`) runs *Breath of Fire III* directly on Windows, Linux and macOS
without an emulator. Out of the box it plays like the original PlayStation release while adding
modern video, audio, save states, rewind and controller support.

## What you need

- **Your own US retail disc (`SLUS-00422`).** Supply either a Redump-verified `.cue` sheet with its
  `.bin` track files, or a folder containing the extracted disc files (`SYSTEM.CNF`, `SLUS_004.22`
  and `BIN/`). Expected sizes and checksums are listed on [Game version](../../appendix/version/).
- **A 64-bit PC** running Windows, Linux or macOS.

:::note
No game data, disc image or copyrighted asset is shipped with the port. The port verifies that the
disc is the supported US release (`SLUS-00422`) before booting.
:::

## Launching the game

`bof3-enhanced` searches for your disc in this order:

1. A `.cue` file or extracted folder passed on the command line.
2. The folder where the `bof3-enhanced` executable lives.
3. Your current working directory.
4. The `[disc] path` setting in `bof3.toml`.

```sh
bof3-enhanced "Breath of Fire III (USA).cue"
bof3-enhanced /path/to/extracted-disc
bof3-enhanced
```

If no disc is found on first launch, `bof3-enhanced` opens a prompt where you can drag and drop your `.cue`
file or extracted folder, press `Enter` to pick a disc image, or press `F` to pick a folder. Once
verified, the path is saved to `bof3.toml` so future launches start immediately.

## Portable mode

By default, `bof3-enhanced` stores `bof3.toml`, memory cards (`saves/`), save states
(`saves/states/`), screenshots (`screenshots/`) and logs (`bof3.log`) in your operating system's
standard user data folder.

To keep everything self-contained beside the executable (for example on a USB drive or a dedicated
game folder), create an empty file named `portable.txt` in the same folder as `bof3-enhanced`:

```text
bof3-folder/
  bof3-enhanced
  portable.txt
  bof3.toml
  mods/
  saves/
    states/
  screenshots/
```

When `portable.txt` (or an existing `bof3.toml`) sits beside `bof3-enhanced`, all configuration, saves and
logs stay in that folder. You can also point at any custom config file with `--config PATH`.

## Checking your setup with `--doctor`

If the game will not start or you want to verify your disc, paths and active mods before playing,
run the built-in diagnostic command:

```sh
bof3-enhanced --doctor
bof3-enhanced --doctor "Breath of Fire III (USA).cue"
```

`--doctor` prints a plain-English report covering your platform, config location, portable mode
status, disc verification result (`SLUS-00422`), saves folder and any detected replacement files in
`mods/`, then exits cleanly.

## Troubleshooting

|Problem|Fix|
|-|-|
|Disc not found|Pass your `.cue` or extracted folder on the command line, drop it on the first-run window, or set `[disc] path` in `bof3.toml`.|
|Missing `SLUS_004.22` or `BIN/`|Pass the `.cue` file or the top-level extracted folder that contains `SYSTEM.CNF`, `SLUS_004.22` and `BIN/`.|
|Wrong release or bad dump|Verify your disc against the US `SLUS-00422` checksums on [Game version](../../appendix/version/).|
|Cannot read CUE sheet|Keep the `.cue` file in the same folder as the `.bin` track files it references.|
|Malformed `bof3.toml`|Fix the syntax error in `bof3.toml` or delete it to regenerate defaults on next launch.|

## Related

- [Controls and overlay](../controls-and-overlay/): keyboard and gamepad bindings, pause overlay, save states, rewind, fast-forward and the `F8` HUD.
- [Video and audio](../video-and-audio/): visual presets (`Vanilla`, `Vanilla+`, `Enhanced`, `Crisp`, `Smooth`, `CRT`, and more), Music/SFX sliders and low-latency audio.
- [Saves and memory cards](../saves/): raw `.mcr` memory cards, save states and TOML/JSON save export.
- [Game version](../../appendix/version/): Redump verification details for `SLUS-00422`.
