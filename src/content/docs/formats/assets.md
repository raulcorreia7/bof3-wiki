---
title: "Asset types"
description: "Every EMI entry on the disc belongs to one type, a name this wiki gives to a class of disc content, chosen from the entry type, the load address and the contents."
---

Every EMI entry on the disc belongs to one type, a name for a class of disc content chosen from the entry type, load address and contents ([glossary](../../appendix/glossary/#disc-and-containers)). This page maps each type to its page and describes the message-table and game-string types, which have no page of their own. Per-type sizes are in [coverage](../../appendix/coverage/).

## Where each type is described

| Type                                         | Entry type, load address           | Described in                                                                       |
| -------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------- |
| EMI container                                | `.EMI` file                        | [EMI](../emi/)                                                                     |
| `code`                                       | types 0, 1, 2, program windows     | [EMI](../emi/#archive-shapes), [area](../area/#0x801f2c00-area-program-code-arena) |
| `texture`                                    | type 3                             | [graphics](../graphics/#chunk-layout)                                              |
| `palette`                                    | type 0, palette arena              | [graphics](../graphics/#palettes)                                                  |
| `character-sprites`                          | type 0, `0x8003B800` and siblings  | [character](../character/)                                                         |
| `audio-bank`, `audio-sequence`, `audio-cues` | types 6 and 7, 10, 8               | [audio](../audio/)                                                                 |
| XA and STR streams                           | `.STR` files                       | [STR and XA](../str/)                                                              |
| `area-map`                                   | type 0, `0x80104000`               | [area](../area/#0x80104000-map-bundle)                                             |
| `area-cells`                                 | type 0, `0x80032000`               | [area](../area/#0x80032000-packed-4-bit-cell-grid)                                 |
| `area-script`                                | type 0, `0x800D3800`               | [area](../area/#0x800d3800-area-script-table)                                      |
| `area-actor-defs`                            | type 0, `0x800E3800`               | [area](../area/#0x800e3800-scenestep-table)                                        |
| `area-encounters`                            | type 0, `0x800E4000`               | [area](../area/#0x800e4000-encounters-and-enemy-records)                           |
| `battle-script`, `bmagic-script`             | type 0, `0x800F0800`, `0x800C3800` | [EMI](../emi/#open-questions)                                                      |
| `area-module`                                | type 0, `0x80117000`               | [area](../area/#0x80117000-auxiliary-module-window)                                |
| `area-message`                               | type 0, `0x80010000`               | [Message tables](#message-tables)                                                  |
| `resource-table`                             | type 0, `0x8001A000`               | [game text](../../data/text/#references)                                           |
| item, weapon, armor, shop and ability tables | `ETC/GAME.EMI` entry 0             | [game records](../../data/records/#gameemi-fixed-tables)                           |
| base stats of the eight characters           | `ETC/START.EMI` entry 8            | [game records](../../data/records/#character-and-master-data)                      |
| memory card save                             | `ETC/START.EMI` entry 9            | [save](../save/)                                                                   |
| executables                                  | `SLUS_004.22`, `LOGO.EXE`          | [executable](../exe/)                                                              |
| conversion to PNG, glTF, SoundFont, MIDI     |                                    | [conversion](../conversion/)                                                       |

The `reserve` type is zero fill with no consumer: 44 character-sprites fillers of 16,384 zero bytes and 9 all-zero cell slots ([coverage](../../appendix/coverage/#what-keeps-a-range-from-the-next-level)).

## Message tables

Dialogue is in message tables, the `0x80010000` payloads of the area archives. A table decodes to text and encodes back to its own bytes. [Game text](../../data/text/#message-table) owns the table layout, the table tests and the counts on the disc.

- **Slots.** A slot is its message's index, or none for the end of the table. A message runs to the next distinct offset; slots past the last message point at the end of the table. The table is the slot table, then the messages in offset order.
- **Text.** Control codes are `{TAG}`; a code with one operand byte is `{TAG:hh}`; a byte with no established meaning is `{RAW:hh}`. Letters and digits are ASCII. The fullwidth `：` is the high slot `0x8F`; `0x3A` and `0x3B` are `(` and `)`. Codes and evidence are in [text control codes](../../data/text/#control-codes).
- **Name fields.** They use the same codes, with `{END}` as the only single-byte code. The C strings of an executable use plain ASCII with `{TAB}`, `{NEWLINE}` and `{CR}`.
- **Not text.** A payload that is not a table has no message form. An unknown tag, an operand that is not one byte, a character the encoding lacks and an empty message have no encoding.

Every text table and every message of one encodes back to its own bytes, and every archive rebuilt from its tables reads back unchanged.

:::caution
Rewriting a table changes the slot table and the messages only. A message that changes length moves every message after it, so any other offset into the table goes stale. `{LINK:nn}` reads such an offset ([control codes](../../data/text/#control-codes)). Check an edited table in the game.
:::

## Game strings

Strings outside text tables sit in the other payloads. Names in the game tables and enemy records are fixed-width fields; every other string is a record that ends at its terminator or where the pointer table that reaches it begins. A pointer table is two consecutive words that point inside the payload, and only a payload with a load address (types 0 to 2 in the RAM window) has one.

On the retail disc 831 payloads hold 43,593 strings: 165 text tables with 10,510 messages, and 666 other payloads with 33,083 strings. A string is located by offset and length, a name also by stride. The bytes between strings are not text.

- A name must fit its field. A shorter name is zero-padded, so later records keep their offsets.
- A record may change length, but a payload that points to it does not follow.
- A record that overlaps a name or another record is left out, and the name wins. 19 of the 33,102 strings outside message tables overlap (1 name and 18 records, in 14 payloads), leaving the 33,083.
- All 2,523 payloads that are not message tables decode and encode back to their own bytes, 666 of them with strings.

:::caution
A record that changes length moves the bytes after it, and a pointer table that reaches them goes stale. Check an edited payload in the game.
:::

The executables hold 167 C string literals, which need the ASCII encoding. They are not in the 33,083.

## Sources and confidence

- **Confidence:** high. Each type comes from the entry type, load address and contents of every entry on the retail disc, and the text types decode and encode back to their own bytes for all payloads.
- **Evidence:** the type and load argument of every EMI entry, a table test over all 200 entries that load at `0x80010000`, string location in 831 payloads, and round-trip encoding of every payload and of every archive rebuilt from its tables.

## Related

- [EMI container](../emi/): entry types and load arguments that select a type.
- [Game text](../../data/text/): message-table layout, control codes and the counts on the disc.
- [Disc and files](../disc/): the files and archives that hold the types.
- [Converting game data](../conversion/): how each type converts to and from open formats.
- [Documentation coverage](../../appendix/coverage/): bytes understood per type.
