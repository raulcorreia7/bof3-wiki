---
title: "Controls and overlay"
description: "Keyboard and gamepad controls, the settings overlay, fast-forward, the performance HUD, and common bof3.toml settings."
---

Any keyboard or SDL-compatible gamepad works out of the box, and controllers can be connected or
removed while playing without restarting. Rebind actions in the settings overlay or under
`[input.keys]` and `[input.pad]` in `bof3.toml`.

The left analog stick maps to the game's eight directions, the right stick turns the camera (`L1` and
`R1`), and the triggers act as `L2` and `R2`. Dead zones and thresholds live under `[input]`.

## Default controls

The game uses a digital pad. `Guide` is unbound by default so Steam and operating system overlays can
use it.

|Action|Keyboard|Gamepad|
|-|-|-|
|D-pad|Arrow keys|D-pad or left stick|
|Cross (confirm)|`Z`|South (`A` / Cross)|
|Circle (cancel)|`X`|East (`B` / Circle)|
|Square|`A`|West (`X` / Square)|
|Triangle (menu)|`S`|North (`Y` / Triangle)|
|`L1` / `R1` (camera)|`Q` / `W`|`L1`/`R1` or right stick|
|`L2` / `R2`|`1` / `2`|Left / right trigger|
|`L3` / `R3`|`3` / `4`|Left / right stick click|
|Start / Select|`Enter` / `Backspace`|Start / Back|
|Settings overlay|`Escape`|`L3+R3`|
|Quick help|`F1`|`Back+Start`|
|Radial menu|`G`|`R3`|
|Fast-forward|`Tab`|Hold `L3`|
|Cycle fast-forward speed|`Shift+Tab`|none|
|Performance HUD|`F8`|none|
|Pocket Guide|`F6`|`Back+North`|
|Borderless fullscreen|`F11` or `Alt+Enter`|none|
|Screenshot|`F12`|none|
|Pause / resume|`P`|none|
|Soft reset|`Ctrl+R`|none|

:::note
Save states, rewind, suspend, crash backup, and their quick save and load hotkeys are disabled in the
current release build. They require a developer build configured with `-DBOF3_SAVE_STATES=ON`.
:::

## Button glyphs

On-screen prompts can show PlayStation, Xbox, or Nintendo Switch icons. Choose **Auto**,
**PlayStation**, **Xbox**, or **Switch** for Button Icons under **Controls**, or set `glyph_style`
under `[gameplay]` in `bof3.toml`.

- **Auto:** matches the connected controller.
- **PlayStation:** Cross, Circle, Square, Triangle.
- **Xbox:** `A`, `B`, `X`, `Y`.
- **Switch:** Nintendo face-button layout.

## Settings overlay

Select **Settings** on the title screen, or press `Escape` or `L3+R3` during play, to pause the game
and open the overlay. From the overlay you can:

- Pick a look preset (`Vanilla`, `Vanilla+`, `Enhanced`, `Crisp`, `Smooth`, `CRT`, and others) or tune individual video options.
- Adjust master, Music, and SFX volume, output device, and audio latency.
- Rebind keyboard and gamepad controls and change button icons.
- Change game rules, language, cheat options, and installed mods.
- Change memory card and save options.

Tap `G` or `R3` to open the radial menu for quick actions such as fast-forward, text speed, saving to
a memory card, and other commands. Press `F6` or the bound Pocket Guide shortcut to open the in-game
reference reader and local guides.

The overlay UI runs on a unified RmlUi overlay host bridged to the renderer through
`GameUiTextureBridge`, styled with the Classic RmlUi skin and paired with an embedded `md4c`
Markdown renderer for the Pocket Guide and help panels. **Gameplay → Mods** uses the Mods UI v2
browser with Live Preview and Peek so you can inspect visual changes against the live game frame
while toggling packs. Classic and `--vanilla` runs take a zero-pixel bypass path that skips overlay
composition entirely.

## Fast-forward and performance HUD

Fast-forward defaults to hold mode. Hold `Tab` or `L3` to run at the configured speed, release to
return to normal speed, or set the mode to toggle. `Shift+Tab` cycles speeds of 2, 3, 4, 8, 16, 32,
or uncapped.

Press `F8` to cycle the performance HUD through three modes: **Off**, **Simple**, and **Detailed**.
HUD opacity and corner are set by `hud_opacity` and `hud_corner`.

## Dev Room

When `gameplay.developer_mode` is enabled, the Dev Room workbench and physical test area are
available via `F9`, the `devroom` console command, **Developer → Enter Dev Room**, or the world-map
entrance leading to unused retail area 190. An explicit `DevRoomPhase` state machine manages
navigation through a connected 3x3 Grand Hall and nine walk-in specialized content rooms (Combat &
Enemy Lab, Spell & VFX Showcase, Party & Armory Lab, Sprite & Animation Lab, Render & Camera Lab,
Audio & Reverb Studio, Localization & UI Lab, Modder Sandbox, and Retail Area Preview), each with a
return bookmark.

Custom rooms and stations use redirect-only registration without altering retail halls: native hooks
register custom rooms with IDs `>= 100`, and Luau mods register records and stations with
`ui.dev_room.add_record` and `ui.dev_room.add_station` (auto-slotted onto pedestals in the Southwest
Modder Wing). See
[Enhanced Dev Room docs](https://github.com/raulcorreia7/bof3-enhanced/blob/main/docs/dev-room.md?plain=1)
for room geometry, HUD minimap details, and testing hooks.

## Editing `bof3.toml` directly

Every setting in the overlay is stored in `bof3.toml`. Command-line flags override the file for that
run, and input settings reload while the game is running.

```toml
[qol]
fast_forward_speed = 4
fast_forward_mode = "hold"
fast_forward_audio = "time_stretch"
fast_cd_load = false

[video]
metrics_hud_mode = 0
hud_opacity = 45
hud_corner = "top_left"

[input.keys]
cross = ["Z", "Space"]

[input.pad]
menu = ["left_stick+right_stick"]
```

- `fast_forward_audio` accepts `time_stretch` (default), `pitch_shift`, or `mute`.
- `fast_forward_mode` accepts `hold` or `toggle`.
- `metrics_hud_mode` accepts `0` (Off), `1` (Simple), or `2` (Detailed).

## Related

- [Getting started](../getting-started/): disc setup, portable mode, and `--doctor`.
- [Video and audio](../video-and-audio/): look presets, display filters, volume, and audio latency.
- [Saves and memory cards](../saves/): memory cards, screenshots, and save export or import.
