---
title: "Native 64-bit port architecture"
description: "How bof3-decomp-port runs Breath of Fire III natively on 64-bit Linux, Windows and macOS across four clean layers and three runtime threads."
---

The native 64-bit PC port (`bof3-decomp-port`) is a pure native C++20 and C89 program. It compiles the matched game code
from `bof3-decomp` directly into the host executable with zero PlayStation code-blob loading, zero
CPU emulation and zero 32-bit pointer assumptions.

## The 4-layer architecture

Dependencies flow strictly downward so hardware emulation, runtime orchestration and game-specific
code stay decoupled and unit-testable:

```mermaid
flowchart TD
    game["game (BoF3 entry, overlays, decomp C89)"]
    engine["engine (frame loop, UI, saves, CLI)"]
    psx["psx (GPU, SPU, CD, MDEC, memory, PsyQ)"]
    core["core (logging, timing, config, paths)"]

    game --> engine
    engine --> psx
    psx --> core
    engine --> core
```

|Layer|Responsibility|
|-|-|
|`core`|Zero-dependency host primitives: structured logging, `FrameClock` pacing, TOML config, portable paths|
|`psx`|Hardware-accurate PlayStation subsystems: SDL3 GPU renderer and 1024x512 VRAM, C++20 SPU + Hermite resampler, XA-ADPCM and MDEC movie decoder, `DiscSource` + `OverrideDisc`, PsyQ API shim, 4-byte GPU tag arena|
|`engine`|Generic runtime shell: `Machine` lifecycle, 3-thread scheduler, ImGui pause overlay, visual presets, save states, rewind ring buffer, `--doctor`, `bof3 save` CLI, headless `--digest-log` runner|
|`game`|*Breath of Fire III* bindings: `bof3-decomp` C89 units compiled with `TARGET_PSX=0`, `Port_ActivateOverlay`, direct logo playback and game-specific hooks|

## The 3-thread runtime budget

To keep frame pacing locked to PlayStation timing without audio dropouts or UI stutter, runtime
work is split across three dedicated threads:

1. **Main / UI + GPU thread:** Owns the SDL3 window, controller hot-plugging, ImGui pause overlay,
   `F8` metrics HUD, and GPU submission/present. Never blocks on disc reads or audio synthesis.
2. **Game simulation thread:** Steps the game logic under a deterministic `FrameClock` (60 Hz NTSC
   timing). Cooperative yields happen cleanly at VSync boundaries (`Port_OnFrameBoundary`) and
   simulated hardware waits so save states and rewind capture exact frame boundaries.
3. **Audio callback thread:** Real-time audio thread that renders hardware-exact SPU voices,
   reverb and XA-ADPCM streams with Hermite resampling into SDL3's audio stream (`Low` 25 ms,
   `Balanced` 35 ms, or `Safe` 50 ms target latency).

## Native 64-bit overlay activation (`Port_ActivateOverlay`)

On PlayStation hardware, the game loads an `.EMI` archive from disc and copies MIPS machine code
into fixed overlay RAM windows (for example `0x800C1800` or `0x80195800`).

In the pure 64-bit port, no MIPS machine code is ever loaded or executed:

1. All 428 matched code images from `bof3-decomp` are compiled natively into the 64-bit binary with
   generated symbol tables (`tools/gen/native_gen.py`).
2. When the game's EMI loader encounters a code entry, `DECOMP_EMI_LOAD_ENTRY` calls
   `Port_ActivateOverlay(load_arg, first_word, bytes_left)`.
3. `Port_ActivateOverlay` identifies the exact overlay by its load address, signature word and
   size, binds the active overlay dispatch table to the compiled native functions, and refreshes
   that overlay's static data slab in the portable address space.

Data entries (textures, audio banks, LZ77 tables, map geometry) still stream directly from your
retail disc or `mods/` folder just as on hardware.

## Related

- [Decompilation workflow](../decomp-workflow/): `TARGET_PSX=1/0` and building `bof3-decomp`.
- [Lockstep parity and contributing](../parity-and-contributing/): verifying the 64-bit port frame by frame against `bof3-player`.
- [Memory map](../../concepts/memory/): PlayStation RAM windows and overlay regions.
- [Loading](../../concepts/loading/): how the retail game streams EMI entries and overlays.
