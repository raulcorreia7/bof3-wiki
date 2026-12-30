---
title: "Video and audio"
description: "Look presets, display and filter options, Music and SFX volume controls, and audio latency settings for bof3-enhanced."
---

Choose a look preset under **Display → Look Preset** in the settings overlay, or set `look_preset`
under `[video]` in `bof3.toml`. Pass `--vanilla` to start with console-fidelity settings and skip
the config file for one run.

## Look presets

The overlay offers 11 presets plus `Custom`:

|Preset|TOML value|Rendering|
|-|-|-|
|`Vanilla`|`faithful`|1x rendering, console pixel aspect, nearest sampling, and PS1 color|
|`Vanilla+`|`vanilla_plus`|2x rendering, nearest texture sampling, Sharp Bilinear output, and PS1 color|
|`Enhanced`|`recommended`|Automatic 1x to 4x resolution, 2x MSAA where supported, nearest textures, Sharp Bilinear output, 24-bit color, and FMV chroma smoothing|
|`Performance`|`performance`|1x rendering with nearest output and no filters, AA, widescreen, motion smoothing, or rewind; selected on first run on low-end systems|
|`Steam Deck`|`steam_deck`|Fixed 2x rendering and 16:10 widescreen, nearest texture sampling, and Sharp Bilinear output|
|`HD Light`|`hd_light`|2x rendering, 2x MMPX on polygons only, Sharp Bilinear output, and intact sprite pixels|
|`Modern HD`|`modern_hd`|2x rendering, 2x OmniScale textures, 3D Pixel Art AA, Sharp Bilinear output, FXAA, and debanding|
|`Glow HD`|`glow_hd`|4x rendering, 2x xBRZ textures, Sharp Bilinear sampling, Pixel Art AA output, 2x MSAA, debanding, and selective glow|
|`Crisp`|`crisp`|4x rendering with Pixel Art AA and no texture upscaling|
|`Smooth`|`smooth`|4x rendering with ScaleFX, Lanczos output, and SMAA|
|`CRT`|`crt`|2x rendering with a heavy CRT effect|

`Vanilla`, `Vanilla+`, and `Enhanced` preserve the current widescreen setting. `Custom` appears when
individual video settings differ from a preset. Use `--set video.look_preset=modern_hd` to try a
preset for one run.

## Fine-tuning video

Every preset setting can also be adjusted individually:

- **Internal resolution (`internal_res`):** `0` chooses automatic resolution, `1` is native PS1
  resolution, and `2` through `8` select integer multiples. The launch flag is `--internal-res N`.
- **Aspect ratio (`aspect`):** `console` (Original), `display` (Native), `integer`, `fill`
  (Stretch), or `crop_16_9` (16:9 Crop).
- **Widescreen (`widescreen`):** `off`, `auto` (matches the drawable aspect), `16_10`, `16_9`,
  `18_9`, `21_9`, `32_10`, or `32_9`.
- **Cooperative shader architecture:** upscaling, outline smoothing, lighting, atmospheric effects,
  and display filters run in a cooperative shader pipeline so passes compose cleanly without
  conflicting.
- **Smooth Sprite Outlines:** softens stepped sprite edges where characters meet 3D scenery at
  higher internal resolutions while keeping interior pixel art intact.
- **Character occlusion reveal:** provides 11 occlusion reveal modes that keep party members and
  targets readable behind foreground geometry and battle effects without ghost silhouettes.
- **World-space dynamic water and mist:** adds animated world-space water surfaces and atmospheric
  mist tied to scene depth and lighting.
- **Filmic Neutral grading:** optional filmic neutral tone mapping and color grading pass for
  balanced highlights and shadow detail.
- **Built-in `BOF3-Modern` fonts:** bundles `BOF3-Modern` outline fonts for crisp high-resolution
  menus and HUD text alongside the classic bitmap font.
- **Radiance Cascades and soft shadows (`radiance_cascades`, `soft_shadows`, `light_intensity`):**
  on Vulkan, `off`, `low`, or `high` enable local lighting and soft shadows with 3x3 Scharr
  edge/normal estimation, brightmap and dynamic emitter light sources, multi-cascade global
  illumination (GI), and script-driven lighting impulses. `light_intensity` scales colored light and
  shaft brightness.
- **3D texture filter (`tex_3d_filter`):** `nearest`, `bilinear`, `sharp_bilinear`, or
  `pixel_art_aa`.
- **Output scaling (`present_shader`):** `sharp_bilinear`, `nearest`, `bilinear`, `bicubic`,
  `pixel_art_aa`, `lanczos`, `cas`, or `fsr1`.
- **Output filter (`filter`):** `nearest` or `bilinear`.
- **24-bit color (`color_24bit`) and movie chroma smoothing (`chroma_smooth`):** booleans that
  reduce PlayStation 15-bit color banding and smooth MDEC movie chroma blocks.
- **Color dithering (`dither`):** `auto`, `off`, `on`, or `deband`.
- **Display effect (`display_effect`):** `off`, `crt`, `crt_heavy`, `ntsc`, `lcd`, `ntsc_crt`,
  `ntsc_crt_heavy`, `selective_glow`, or `cool_shadows`.
- **Flash reduction (`flash_reduction`):** softens sudden full-screen white flashes.
- **VSync (`vsync`):** `adaptive`, `off`, or `on`.

## Audio

The port uses a PlayStation SPU synthesizer and XA-ADPCM decoder with separate volume controls for
music and sound effects.

- **Master volume (`volume`):** `0.0` to `1.0` output level.
- **Music volume (`music_volume`):** `0.0` to `1.0` for BGM and XA music.
- **SFX volume (`sfx_volume`):** `0.0` to `1.0` for sound effects.
- **Focus behavior:** `mute_on_focus_loss = true` mutes audio when the window loses focus;
  `pause_on_focus_loss = true` pauses the simulation as well.
- **Output filters:** `low_pass = true` enables a gentle analog-style low-pass filter, and
  `character = "warm"` or `"clear"` adjusts treble response. Both start off.
- **Voice interpolation (`voice_interpolation`):** selects SPU voice resampling quality: `gaussian`
  (PlayStation default), `cubic_hermite`, or `sinc8` (8-tap windowed sinc).
- **Mix quality (`mix_quality`):** selects `hardware16` (16-bit PlayStation default) or
  `studio_float32` (32-bit float internal mixing pipeline with a Studio audio limiter to prevent
  clipping and optional SFX ducking that gently dips music during prominent sound effects).
- **Stereo width (`stereo_width`):** mid/side stereo imaging width for `studio_float32` mixing from
  `0.0` (mono) to `1.5` (wide), defaulting to `1.0`. Disabled under `--vanilla`.

### Audio latency modes

|Mode|Target latency|When to use|
|-|-|-|
|`low`|45 ms|Desktops and laptops with low-latency audio drivers|
|`balanced`|55 ms|Default; reliable on most systems|
|`safe`|75 ms|Bluetooth headphones, USB hubs, or busy background workloads|

```toml
[video]
look_preset = "recommended"
internal_res = 0
aspect = "display"
widescreen = "auto"
present_shader = "sharp_bilinear"
dither = "auto"
vsync = "off"

[audio]
volume = 1.0
music_volume = 0.85
sfx_volume = 1.0
latency = "balanced"
voice_interpolation = "gaussian"
mix_quality = "hardware16"
stereo_width = 1.0
mute_on_focus_loss = true
```

## Related

- [Controls and overlay](../controls-and-overlay/): opening the settings overlay and the `F8` performance HUD.
- [Getting started](../getting-started/): `bof3.toml` location and portable mode.
- [Rendering](../../systems/rendering/): how the PlayStation GPU ordering table and VRAM work.
- [Audio](../../systems/audio/): how the game's SPU voices, sequences, and XA streams work.
