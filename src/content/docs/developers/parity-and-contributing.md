---
title: "Lockstep parity and contributing"
description: "How 5-domain lockstep parity verifies bof3-decomp-port against bof3-player per VBlank, and how to contribute across the bof3 repositories."
---

Every change to the native port or decompilation is verified against hardware truth. On the port,
the primary regression gate is 5-domain per-VBlank lockstep parity against the reference PlayStation
interpreter in `bof3-player`.

## 5-domain lockstep parity

`tools/reference/lockstep.py` runs `bof3` in headless mode (`--headless --frames N --digest-log ...`)
alongside the reference PlayStation interpreter (`bof3-player`'s `psx-machine`) on deterministic
scenarios and hashes five hardware state domains at every VBlank:

|Domain|What is hashed each VBlank|
|-|-|
|`ram`|Main 2 MB PlayStation RAM|
|`scratchpad`|1 KB CPU scratchpad RAM|
|`vram`|1024x512 16-bit PlayStation GPU framebuffer and texture memory|
|`spu_ram`|512 KB Sound Processing Unit sample RAM|
|`audio_pcm`|Rendered stereo PCM audio output for that frame|

Built-in scenarios cover `boot` (120 frames), `logo` (600 frames), `title` (1,920 frames) and
`attract` (2,400 frames). If any domain differs between the native 64-bit port and the reference
interpreter, `lockstep.py` bisects and reports the exact first-diverging VBlank and domain so you
can inspect the cause immediately instead of hunting visual glitches by eye.

```sh
python3 tools/reference/lockstep.py --scenario title
```

## Contributing across the workspace

Each repository in the `bof3` workspace has its own gate and commit history. Work in the
repository that owns the change:

|Change|Repository|Verification gate|
|-|-|-|
|Match or clean up PlayStation C89|`bof3-decomp`|`make check` (`428/428` images) and `tools/verify-release.sh` for releases|
|Port runtime, GPU/SPU/CD, UI or QoL|`bof3-decomp-port`|`make check` (build, unit tests, `clang-tidy`, `clang-format`) and `lockstep.py`|
|Disc, EMI, texture or audio CLI|`bof3-tools`|`make check` (`cargo test`, `clippy`, `fmt`)|
|Reference PS1 audio/hardware engine|`bof3-player`|`make check`|
|Guides, formats or game specs|`bof3-wiki`|`npm run check` (`dprint`, `check_pages.py`, `astro build`, diagram & link checks)|
|Workspace pins and shared tooling|`bof3`|`make check` (pins must point to each member's `main`)|

### Pull request rules

- **Commit and PR titles** follow Conventional Commits (`type(scope): subject`, no trailing
  period), for example `docs(play): document --doctor output` or `feat(psx): handle XA mute flag`.
- **PR descriptions** include three filled sections in order: `## What`, `## Why` and `## Checks`.
- **No copyrighted assets:** never commit disc images, executables, extracted textures, audio or
  game text to any repository.
- **Keep reference specs pure:** pages under `concepts/`, `systems/`, `formats/` and `data/` state
  verified PlayStation game facts with evidence and confidence ratings; workflow and tooling docs
  belong in `play/`, `modding/` and `developers/`.

## Related

- [Decompilation workflow](../decomp-workflow/): building `bof3-decomp` and running `verify-release.sh`.
- [Native 64-bit port architecture](../port-architecture/): the 4-layer design and 3-thread runtime budget.
- [Notation and conventions](../../concepts/notation/): evidence tags and formatting rules used in specification pages.
- [Sources](../../appendix/sources/): primary evidence sources cited across the wiki.
