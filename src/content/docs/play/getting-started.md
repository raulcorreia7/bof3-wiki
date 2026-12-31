---
title: "Getting started"
description: "How to launch Breath of Fire III Enhanced on desktop or Android from your US PlayStation disc, choose menu languages, use portable mode, and check setup with --doctor."
---

The `bof3-enhanced` port runs *Breath of Fire III* natively on desktop (Windows, Linux, and macOS)
and Android without an emulator. It adds modern video filters, audio controls, controller support,
optional mod packs, menu localization, and a settings overlay to the original PlayStation release.
For the minimal 1:1 faithful port without mods or overlay menus, use
[bof3-classic](https://github.com/raulcorreia7/bof3-classic). Release links and checksums live in
[bof3-downloads](https://github.com/raulcorreia7/bof3-downloads).

## What you need

- **Your own US retail disc (`SLUS-00422`).** Supply a `.cue` sheet with its `.bin` tracks, a raw
  `.bin` or `.iso` image, or an extracted disc folder containing `SYSTEM.CNF`, `SLUS_004.22`, and
  `BIN/`. Expected sizes and checksums are listed on [Game version](../../appendix/version/).
- **A supported 64-bit platform:** Linux x64, Windows x64, macOS arm64, or Android 7+ (API 24+,
  `arm64-v8a` device with Vulkan). WebAssembly builds are also supported for browser targets.

:::note
No game data, disc image, or copyrighted asset is shipped with the port. The port verifies that the
disc is the supported US release (`SLUS-00422`) before booting.
:::

## Launching on desktop

Extract the Enhanced archive and start `bof3-launcher` (`bof3-launcher.exe` on Windows) to check for
updates before launching `bof3-enhanced`, or run `bof3-enhanced` (`bof3-enhanced.exe` on Windows)
directly.

On first launch, the **First-run setup** window opens when no disc is found. Drop a USA `.cue`,
`.bin`, `.iso`, or extracted disc folder onto the window, choose **Choose Disc Image…** or
**Choose Folder…**, or use **Enter Path** to paste a path. The port validates the disc and saves the
accepted path under `[disc] path` in `bof3.toml`; later launches skip setup while that path exists.
If the remembered disc is missing, the setup window opens again.

You can also pass the disc path on the command line, or stream a disc image or extracted tree over
HTTP/HTTPS with `--disc-url` or `--vfs-url`:

```sh
bof3-enhanced "Breath of Fire III (USA).cue"
bof3-enhanced /path/to/extracted-disc
bof3-enhanced --disc-url https://example.local/bof3.cue
bof3-enhanced --vfs-url https://example.local/bof3-disc/
```

Use a raw image with 2352-byte tracks or 2336-byte Mode 2 sectors for movies and streamed audio.
Cooked 2048-byte ISO files lack XA subheaders and CD audio.

## Android and WebAssembly builds

Enhanced supports Android 7 (API 24) and later on 64-bit devices with Vulkan, targeting SDK/API 36
with `arm64-v8a` releases. APKs ship dynamic `libgame.so` alongside `libbof3-enhanced.so`,
`libSDL3.so`, and `libc++_shared.so` (`ANDROID_STL=c++_shared`), and never bundle optional 60fps
opening movie packs. Both `Launcher` and `Game` activities support cutout-aware immersive display,
`android:resizeableActivity="true"`, and `android.max_aspect="4.0"` for ultrawide phones,
foldables, DeX, and ChromeOS without letterboxing. Audio uses OpenSL ES when AAudio is unavailable.

On Android, the launcher includes a stream dialog for entering a `--disc-url` or `--vfs-url` remote
source so you can stream your disc over a local network without copying the full image onto device
storage. Source cross-builds run via `make android` on Linux x64 with Android NDK, SDK Platform 36,
Build Tools 36.0.0, and JDK 11 or newer; Enhanced release drafts attach test-signed APKs.

WebAssembly browser builds run directly inside
[BOF3 Previews](https://raulcorreia7.github.io/bof3-previews/) (`/play/`) using the same streaming
VFS layer. The launcher auto-selects the latest published WebAssembly engine and keeps a persisted
manual engine URL override in Studio inputs. Supply your own local USA disc image or folder directly
in the browser (zero upload; bytes stream locally via `File.slice()` or local HTTP Range), and share
before/after comparisons with canonical `/p/<slug>/` links. See
[Enhanced building docs](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/building.md?plain=1)
for exact variables and packaging flags (`--locales-dir`, `--mods-dir`).

## Menu languages

Official desktop Enhanced releases bundle `languages.pk4` in `languages/` beside the executable. You
can also download updated language packs from
[bof3-mods releases](https://github.com/raulcorreia7/bof3-mods/releases), place them in `languages/`
beside the executable, and restart. Choose a language under **Gameplay → Language** (**Auto** follows
your system locale and saves the choice in `language.txt` beside your settings).

The pack includes 13 menu languages: English, Brazilian and European Portuguese, French, German,
Italian, Spanish, Japanese, Korean, Polish, Russian, and Simplified and Traditional Chinese. Place a
`localization.toml` file beside your settings to override individual strings locally. See
[Enhanced localization docs](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/localization.md?plain=1)
for catalog format and `--export-text`.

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

## RetroAchievements

Enhanced integrates RetroAchievements through `rcheevos`, reading the live 2 MiB PlayStation RAM
space directly. Configure it under **System → RetroAchievements** or under `[achievements]` in
`bof3.toml`:

- `enabled`: turns RetroAchievements integration on or off.
- `hardcore`: enforces the Hardcore integrity gate, locking cheats, rewind, save-state load, the Dev
  Room, mods, and speed assists.
- `notifications`: shows HUD toast notifications for sign-in, game load, and achievement unlocks.
- `username`: display username; authentication tokens are stored in a private `0600` credentials
  file and never written to `bof3.toml`.

See
[Enhanced settings docs](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/settings.md?plain=1)
for the complete `[achievements]` reference.

## Checking your setup with `--doctor`

Run the diagnostic command when the game will not start or you want to verify the disc and paths:

```sh
bof3-enhanced --doctor
bof3-enhanced --doctor "Breath of Fire III (USA).cue"
```

`--doctor` prints the title and serial, build and platform, SDL3 GPU drivers, audio device, portable
mode state, config path, save folder, and disc verification result, then exits. It does not list
installed mods. Use `--version` (or **About** / **Dev Room**) to inspect engine version, game module
version and ABI, and git commits.

For deeper diagnostics and hardware verification, Enhanced uses a `schema = 1` Flight/Replay
envelope driven by an explicit state machine (`Idle`, `Recording`, `Replaying`, `Diverged`) with
checkpoint verification, runs background work on a work-stealing `TaskPool` scheduler, and provides
hardware profile targets `make test-rpi3` (Raspberry Pi 3B+) and `make test-steamdeck` (Steam Deck
1280x800).

## Classic port

[bof3-classic](https://github.com/raulcorreia7/bof3-classic) is the minimal 1:1 faithful port
without mods, overlay menus, or language packs. It supports four renderer modes on all platforms
(`auto`, `vulkan`, `opengles`, and `software`), selectable via `--renderer`.

For custom platform ports and console or embedded targets, Classic separates its host layer behind
the `IGenericPort` interface and `classic::Session` runtime. Building with
`-DBOF3_PLATFORM_SDL=OFF` produces a zero-SDL3 build that embeds the session directly on top of a
custom `IGenericPort` implementation.

## Known limitations

- **Save states disabled in releases:** save states, rewind, suspend, and crash backup require a
  developer build configured with `-DBOF3_SAVE_STATES=ON`. Use PlayStation memory cards to keep
  progress.
- **US disc required:** only `SLUS-00422` is supported. Cooked 2048-byte ISO files lack XA
  subheaders and CD audio; use raw 2352-byte tracks or 2336-byte Mode 2 sectors.
- **Overlay-only translations:** `languages.pk4` covers the menu catalog; dialogue, names, and story
  text still come from your disc.
- **Android signing and hardware:** APKs are test-signed and require Android 7+ (API 24+),
  `arm64-v8a`, and Vulkan. Backtraces are omitted when targeting API levels below 33.
- **Classic scope:** `bof3-classic` skips mods, overlay menus, and language packs to stay 1:1 with
  the console release.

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
