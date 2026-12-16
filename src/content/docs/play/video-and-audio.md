---
title: "Video and audio"
description: "One-click look presets (Vanilla, Enhanced, Crisp, Smooth, CRT, and more), display options, Music and SFX sliders, and low-latency audio tuning."
---

Pick a one-click look preset or fine-tune video and audio in the pause overlay (`Escape`) or
`bof3.toml` (pass `--vanilla` for PlayStation-baseline settings).

## Visual presets

Choose a preset under **Display → Look Preset** in the pause overlay (11 presets plus `Custom`:
`Vanilla`, `Vanilla+`, `Enhanced`, `Performance`, `Steam Deck`, `HD Light`, `Modern HD`, `Glow HD`,
`Crisp`, `Smooth`, and `CRT`). Common starting points:

|Preset|Config key|Resolution|Best for|
|-|-|-|-|
|`Vanilla`|`faithful`|`1x` native PS1|Authentic original hardware look (15-bit RGB555, nearest)|
|`Vanilla+` / `Enhanced`|`vanilla_plus` / `recommended`|—|Balanced defaults for modern displays|
|`Performance` / `Steam Deck`|`performance` / `steam_deck`|`1x` / handheld|Low-overhead handheld and battery play|
|`HD Light` / `Modern HD` / `Glow HD`|`hd_light` / `modern_hd` / `glow_hd`|`2x`+|Higher-resolution scaled rendering|
|`Crisp`|`crisp`|`4x` internal|Sharp pixels and clean 3D geometry|
|`Smooth`|`smooth`|`4x` internal|Softened textures and smooth gradients|
|`CRT`|`crt`|`2x` internal|Classic scanline television look|

## Fine-tuning video

Every setting inside a preset can also be adjusted individually:

- **Internal resolution (`internal_res`):** `0` (`auto`), `1` (native PS1), or `2`..`8` (integer
  multiples). You can also override it on launch with `--internal-res N`.
- **Aspect ratio (`aspect`):** `display` (classic 4:3), `native` (raw pixel aspect), or `fill`.
- **3D texture filter (`tex_3d_filter`):** `Nearest (2D+3D)`, `Bilinear`, or `Sharp Bilinear`.
- **24-bit color output (`color_24bit`):** removes PlayStation 15-bit color banding on skyboxes,
  shadows and spell gradients.
- **Color dithering (`dither`):** `auto`, `off`, or `on`.
- **Display shader (`post_shader`):** `Off`, `Scanlines`, `CRT`, or `LCD`.
- **Flash reduction (`flash_reduction`):** softens sudden full-screen white flashes (for example
  battle transitions and spells) for visual comfort.
- **VSync (`vsync`):** `auto`, `off`, or `on`.

## Audio: Music, SFX and low-latency setup

The port uses a hardware-accurate PlayStation SPU synthesizer and XA-ADPCM decoder with separate
volume controls for music and sound effects.

- **Master volume (`volume`):** `0.0` to `1.0` overall output level.
- **Music volume (`music_volume`):** `0.0` to `1.0` independent BGM and XA music level.
- **SFX volume (`sfx_volume`):** `0.0` to `1.0` independent sound-effect level.
- **Focus behavior:** `mute_on_focus_loss = true` silences audio when you alt-tab away;
  `pause_on_focus_loss = true` pauses the game as well.

### Audio latency modes

Pick the lowest latency mode that plays cleanly without crackling on your system:

|Mode|Target latency|When to use|
|-|-|-|
|`Low`|25 ms|Desktops and gaming laptops with low-latency audio drivers|
|`Balanced`|35 ms|Default; reliable on almost all systems|
|`Safe`|50 ms|Bluetooth headphones, USB hubs or busy background workloads|

```toml
[video]
internal_res = 4
aspect = "display"
filter = "nearest"
dither = "off"
vsync = "auto"

[audio]
volume = 1.0
music_volume = 0.85
sfx_volume = 1.0
latency = "balanced"
mute_on_focus_loss = true
```

## Related

- [Controls and overlay](../controls-and-overlay/): opening the overlay and toggling the `F8` metrics HUD.
- [Getting started](../getting-started/): `bof3.toml` location and portable mode.
- [Rendering](../../systems/rendering/): how the PlayStation GPU ordering table and VRAM work.
- [Audio](../../systems/audio/): how the game's SPU voices, sequences and XA streams work.
