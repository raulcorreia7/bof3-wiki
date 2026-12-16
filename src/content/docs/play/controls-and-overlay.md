---
title: "Controls and overlay"
description: "Keyboard and gamepad controls, button glyphs, the pause overlay, save states, rewind, fast-forward and the F8 performance HUD."
---

Any keyboard or SDL-compatible gamepad works out of the box, and controllers can be plugged in or
unplugged while playing without restarting. Every action can be rebound live inside the pause
overlay or by editing `bof3.toml`.

## Default controls

The left analog stick maps to the original 8-way D-pad, the right stick rotates the camera
(`L1`/`R1`), and analog triggers act as `L2`/`R2`. Dead zones and thresholds live under `[input]`
in `bof3.toml`.

|Action|Keyboard|Gamepad|
|-|-|-|
|D-pad|Arrow keys|D-pad or Left Stick|
|Cross (confirm)|`Z`|South (`A` / Cross)|
|Circle (cancel)|`X`|East (`B` / Circle)|
|Square|`A`|West (`X` / Square)|
|Triangle (menu)|`S`|North (`Y` / Triangle)|
|`L1` / `R1` (camera)|`Q` / `W`|`L1`/`R1` or Right Stick|
|`L2` / `R2`|`1` / `2`|Left / Right Trigger|
|`L3` / `R3`|`3` / `4`|Left / Right Stick Click|
|Start / Select|`Enter` / `Backspace`|Start / Back|
|Pause overlay|`Escape`|`Guide` or `L3+R3`|
|Quick help|`F1`|`Guide+Start`|
|Radial menu|`G`|Right Stick Click|

## Button glyphs

On-screen prompts in the overlay can display PlayStation, Xbox or Nintendo Switch button icons. Set
`glyph_style` in the pause overlay (or in `bof3.toml`):

- **`Auto`:** detects the connected controller type automatically.
- **`PlayStation`:** Cross, Circle, Square, Triangle.
- **`Xbox`:** `A`, `B`, `X`, `Y`.
- **`Switch`:** Nintendo face-button layout.

## Pause overlay

Press `Escape`, `Guide`, or `L3+R3` at any time to pause the game and open the overlay. From the
overlay you can:

- Save or load any of the 10 save state slots with timestamps.
- Pick a look preset (`Vanilla`, `Vanilla+`, `Enhanced`, `Crisp`, `Smooth`, `CRT`, and more) or tune individual video options.
- Adjust master, Music and SFX volume and audio latency.
- Rebind keyboard or gamepad controls without leaving the game.
- Toggle quality-of-life options (fast-forward speed, rewind buffer, fast disc loading, button
  glyphs, flash reduction, suspend on quit).
- Trigger a screenshot, soft reset or clean exit.

## Save states, rewind and fast-forward

|Hotkey|Action|
|-|-|
|`F5` / `F7`|Quick save / quick load in the active slot (`1..10`)|
|`F2` / `F3`|Switch to previous / next save state slot (`1..10`)|
|`F4`|Hold to rewind recent gameplay|
|`Tab`|Fast-forward (hold or toggle, configurable)|
|`Shift+Tab`|Cycle fast-forward speed (`2x`..`8x` or uncapped)|
|`F8`|Cycle the performance metrics HUD|
|`F11` / `Alt+Enter`|Toggle borderless fullscreen|
|`F12`|Save a PNG screenshot|
|`P`|Pause / resume|
|`Ctrl+R`|Soft reset|

Rewind keeps a rolling memory ring buffer (32, 64 or 128 MB, 64 MB by default) so you can hold `F4`
to step back smoothly after a missed jump or mistimed battle input. Fast-forward defaults to `4x`
and mutes audio while active unless `mute_fast_forward = false` is set.

## Performance metrics HUD (`F8`)

Press `F8` to cycle through four telemetry modes without pausing the game:

1. **Off:** clean game view.
2. **Compact:** small FPS and frame-time pill in the corner.
3. **Frametime Graph:** live frame-pacing history graph.
4. **Full Systems:** frame timing, audio queue latency, active overlay and system counters.

## Editing `bof3.toml` directly

Every option in the pause overlay is stored in `bof3.toml`. Command-line flags override the file
for that run, and input settings reload while the game is running.

```toml
[gameplay]
fast_forward_speed = 4
fast_forward_mode = "hold"
mute_fast_forward = true
rewind_enabled = true
rewind_buffer_mb = 64
fast_cd_load = true

[input.keys]
cross = ["Z", "Space"]

[input.pad]
menu = ["guide", "left_stick+right_stick"]
```

## Related

- [Getting started](../getting-started/): disc setup, portable mode and `--doctor`.
- [Video and audio](../video-and-audio/): visual presets, shaders, Music/SFX sliders and audio latency.
- [Saves and memory cards](../saves/): where save states and memory cards live on disk.
