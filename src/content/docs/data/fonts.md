---
title: "Game fonts"
description: "The game draws all its text from one 256 by 256 texel 4-bit page of FIRST.EMI with four faces on it: the 8 by 12 message font, an 8 by 8 menu font, an 8 by 8 interface ASCII font and the battle digits."
---

The game draws all its text from one 256 by 256 texel, 4-bit page: `ETC/FIRST.EMI` entry 3. Four faces share the page, each a grid of fixed-size cells that a drawer reads by byte. Every face is fixed-pitch, with an advance of 8 pixels and no kerning. The byte-to-character table is [Game text](../text/); this page owns where each cell sits, how a face is spaced and what the pixels hold.

## The font page

`ETC/FIRST.EMI` entry 3 and `ETC/ENDKANJI.EMI` entry 0 hold the same 32,768 bytes with load argument `0x1E000200`. The page sits at VRAM column 30 (x = 960), row 0, and the drawers select it with texture page `0x2F` (column 15, 4-bit). [Edit graphics and textures](../../guides/graphics/#edit-the-font-sheet) has the edit path. Texel index 0 is transparent. The colours come from a text palette cell, so a face takes the colour of its CLUT, `0x7800 | n`: `FIRST.EMI` entry 8 holds 16 cells of 16 colour words, and `{COLOR:nn}` picks the cell.

Besides the four faces the page holds the 21-column symbol sheet of `{NUM:nn}`, the window frame tile at `v = 240`, button labels, battle labels, item icons and rows of kana. The drawers of the kana rows are `[unknown]`.

## Faces

| Face      | Drawer                                                               | Cell | Cell of a byte `c`                                             | Pen                                                        |
| --------- | -------------------------------------------------------------------- | ---- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| `message` | `UI_TextDrawGlyphs (exe/slus_004_22@0x8014F84C)`, `UI_TextDrawASCII` | 8x12 | column `(c - 0x30) % 31`, row `(c - 0x30) / 31`, from `v = 72` | advance 8; line step 14 in the message window, 12 in lists |
| `small`   | `UI_TextDrawString (exe/slus_004_22@0x8014FC90)`                     | 8x8  | the same 31 columns, from `v = 120`                            | advance 8; line step 9                                     |
| `ascii`   | `UI_TextDrawGlyphString (exe/slus_004_22@0x80150098)`                | 8x8  | column `(c - 0x20) % 32`, row `(c - 0x20) / 32`, from `v = 0`  | advance 8; line step 8                                     |
| `digits`  | `Battle_DrawNumber (emi/battle/battle/03@0x801D9684)`                | 8x8  | digit `n` at `u = 176 + 8n`, `v = 208`                         | advance 8                                                  |

The message window draws a glyph one row below the top of its line (`UI_TextDrawGlyph`). The space is a byte with no cell: `0xFF` in the message and small faces, `0x20` in the ASCII face, and the drawers advance 8 pixels for it. The message and small faces read the bytes of [Game text](../text/#glyph-atlas); the small face has no cell for `0x8B` and `0x8D`. The ASCII face draws only some bytes as their ASCII character: `!`, `(`, `)`, `+` to `9`, `?` and `A` to `Z`. Its other cells hold marks and button shapes `[inferred]` from their pixels. The battle overlay also draws the labels `Miss!`, `Max!` and `Crit!` as 24 by 8 sprites at `u = 104 + 24 * label`, `v = 208` (`Battle_DrawDamageLabel`).

## Pixels

The message font uses texel indices 1 to 7. Index 7 is a shadow on the right column and the bottom row of each glyph; indices 1 to 6 are the ink ramp. A one-bit font therefore has to merge the shadow into the glyph, and a face drawn in colour keeps the shadow only through the palette cell. The glyph sits in its whole cell, so a cell is also its bounding box. The game has no baseline value; the bottom of the cell is the baseline `[inferred]`.

## Glyph shapes that the table misnames

The cell of byte `0x3A` draws `(` and the cell of `0x3B` draws `)`. A message of the game reads `0x3A snore 0x3B zzz....`, which is `(snore) zzz....`, and the cells show the two parentheses. [Game text](../text/#glyph-atlas) lists these bytes as colon and semicolon. The colon the game prints after a speaker's name is `0x8F`. The cell of `0x8D` draws a wide shape unlike the comma of `0x3C`, and no message uses it `[unknown]`.

## Use the fonts in another engine

An export of the page can write each face as a PNG atlas with BMFont text, a BDF, a C header and JSON, with the Unicode character of each byte taken from the table of [Game text](../text/). Map a game string to characters first; the fonts answer for the characters.

- **BMFont and an atlas.** Load `message.png` as a texture and read each `char` line of `message.fnt`. To draw a character, copy the rectangle `x, y, width, height` of the atlas to the pen position plus `xoffset, yoffset`, then add `xadvance` to the pen. A new line adds `lineHeight` to the pen's y. An OpenGL or Vulkan renderer draws one textured quad per character with the same numbers; with SDL_Renderer the call is `SDL_RenderCopy(renderer, atlas, &src, &dst)`. Use nearest-neighbour filtering.
- **BDF through FreeType.** `FT_New_Face(library, "message.bdf", 0, &face)` loads the font as one fixed 12-pixel strike, so call `FT_Set_Pixel_Sizes(face, 0, 12)` and `FT_Load_Char(face, 'A', FT_LOAD_RENDER | FT_LOAD_TARGET_MONO)`. SDL_ttf opens the same file through FreeType with `TTF_OpenFont("message.bdf", 12)`. The BDF holds one bit per pixel, so the shadow is part of the glyph.
- **The C header.** `#include "message.h"` and upload `bof3_font_message_atlas` as an RGBA8 texture of `BOF3_FONT_MESSAGE_ATLAS_WIDTH` by `BOF3_FONT_MESSAGE_ATLAS_HEIGHT` pixels. Search the `bof3_font_message_glyphs` table, which is sorted by code point, and draw a quad from each row's `x, y, w, h, xoffset, yoffset, xadvance`. The header has no includes.
- **An installable font.** A BDF converts to an OpenType bitmap font (`.otb`) with an existing tool, for example `fonttosfnt -o message.otb message.bdf`, for systems that want an installed font.

## Open questions

- Which drawers read the kana rows of the page, and the symbol sheet beyond the arrows and the hearts?
- What the cell of `0x8D` shows and whether any text draws it.
- Whether the shadow and ramp indices change the colour of any caller through its palette cell.

## Sources and confidence

- **Confidence:** medium. The cells, the pens and the pixel indices are read in the drawers and checked against the retail page. The baseline and the shapes of the unlisted cells are `[inferred]`, and neither the SDL_ttf nor the `.otb` route is checked.
- **Evidence:** the four drawers above, the pages of `FIRST.EMI` and `ENDKANJI.EMI`, a BDF load through FreeType and a render of a message through the BMFont.

## Related

- [Game text](../text/): the byte-to-character table and the control codes the faces draw.
- [Edit graphics and textures](../../guides/graphics/#edit-the-font-sheet): editing the page.
- [Edit text and dialogue](../../guides/text/): new glyphs need a free cell.
- [UI and text drawing](../../systems/ui/): the drawers' place in the message window.
