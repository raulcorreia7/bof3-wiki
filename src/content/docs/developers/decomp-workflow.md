---
title: "Decompilation workflow"
description: "How bof3-decomp builds all 428 byte-matching PlayStation code images with CMake and Ninja, supports TARGET_PSX=1/0, and verifies releases."
---

The `bof3-decomp` repository reproduces all **428 code images** of *Breath of Fire III* (`SLUS_004.22`, `LOGO.EXE`
and 426 overlays) byte for byte from C89 source using CMake, Ninja, GCC 2.7.2 PSX and `maspsx`.
The same C89 source also compiles cleanly as portable 64-bit native code for `bof3-decomp-port`.

## One-time setup

Place your US retail disc (`.cue` sheet and both `.bin` tracks) in `decomp/inputs/external/` and
run setup from the workspace root or inside `decomp/`:

```sh
make setup
make build-tools
```

Setup verifies every downloaded toolchain artifact by SHA-256 (GCC 2.7.2 PSX, `maspsx`, MIPS
binutils, PsyQ 3.7 headers) and installs Ninja, `clang-format` and Ruff into `decomp/.venv`.

## Everyday CMake and Ninja commands

`make` targets wrap CMake + Ninja (`cmake --build build/cmake --target <name>`):

|Command|What it does|
|-|-|
|`make check`|Build and verify all `428/428` PlayStation code images against retail bytes|
|`make check-exe+slus_004_22`|Rebuild and verify a single image (`make check-<image>`)|
|`make match FUNC=exe/slus_004_22@0x8015C9CC`|Compare one function's compiled instructions against retail|
|`make archives`|Repack every `.EMI` archive with the newly built images|
|`make disc`|Rebuild the full disc image and verify all 887 files and both tracks|
|`make format`|Format C, Python, Markdown and JSON (`CHECK=1` to verify only)|

Re-run `cmake -G Ninja -B build/cmake -S .` whenever you add a header or change a match marker.

## Dual compilation (`TARGET_PSX=1` vs `TARGET_PSX=0`)

Every source file in `bof3-decomp` compiles under two modes controlled by `TARGET_PSX`:

- **`TARGET_PSX=1` (PlayStation matching build):** Compiles with GCC 2.7.2 PSX + `maspsx` into
  MIPS R3000A object code. Every instruction, register allocation and constant pool must match the
  retail PlayStation binary byte for byte.
- **`TARGET_PSX=0` (portable 64-bit build):** Compiles with modern Clang, GCC or MSVC on 64-bit
  hosts for `bof3-decomp-port`. Hardware addresses route through `PSX_ADDR(...)`, GPU ordering tags
  use portable 4-byte handles (`PSYQ_PORTABLE_PTAG`), and overlay loads call `Port_ActivateOverlay`.

Keep `TARGET_PSX=0` clean whenever you edit decompiled C: avoid raw pointer-to-`u32` casts and use
the shared portability macros in `include/psx/mem.h`.

## Release verification (`verify-release.sh`)

Before publishing a release or bumping the `decomp` submodule pin in `bof3`, run the release gate:

```sh
bash tools/verify-release.sh
```

`tools/verify-release.sh` proves four invariants from a clean state:

1. An uncached check of all 428 code images passes byte for byte.
2. Every function marker matches its compiled status.
3. Every `MATCH` from the parent pin is preserved (zero regressions).
4. Repacking every `.EMI` archive and rebuilding the disc matches all 887 files and both BIN tracks.

## Related

- [Native 64-bit port architecture](../port-architecture/): how `bof3-decomp-port` compiles and runs the `TARGET_PSX=0` C89 units.
- [Lockstep parity and contributing](../parity-and-contributing/): 5-domain parity testing and PR standards.
- [Programs and code map](../../data/programs/): all 428 code images and their load addresses.
- [Code map](../../data/code-map/): subsystem breakdown of `SLUS_004.22` and every overlay family.
