---
title: "Field and party records"
description: "The field keeps its state in fixed RAM tables: 30 actor rows, 20 field slots, the inventory, zenny, the play clock, and the fairy-village and fishing tables."
---

On the field the game keeps its state in fixed RAM tables: 30 actor rows of 152 bytes at `0x80146888` for the map's objects, 20 field slots of 116 bytes at `0x80143FC8` that a scene fills, the party's inventory, zenny and play clock, and the fairy-village and fishing tables. This page lists each by address, row layout and reader. The archives that feed these rows are in [area formats](../../formats/area/), the character record is in [game records](../records/#character-and-master-data), and the use of the rows by area and scenario code is in [areas and the field](../../systems/areas/).

Evidence cells name the reader as `name (image@address)`; the executable image is `exe/slus_004_22`. Terms: [glossary](../../appendix/glossary/).

## Where the records are

Several objects are the same data seen from different overlays, so a reader may be an overlay function.

|Object|Address|Size|Count|Readers|
|-|-:|-:|-:|-|
|actor rows|`0x80146888`|152|30|`Actor_RunInteractions (emi/etc/game/00@0x801A06D8)`, area, plchar and scenario overlays|
|published actor pointer|`0x80146884`|4|1|`Area_UpdateParty (exe/slus_004_22@0x8015A758)`, `Area_StepPartyActors (exe/slus_004_22@0x8015A7E8)`|
|`g_Self` (running record)|`0x1F800044`|4|1|every field, plchar, world and scenario overlay|
|field slots|`0x80143FC8`|116|20|`Actor_FindFreeSpawned (emi/etc/game/00@0x8019601C)`, scene overlays and the setup stream's type-`E` record|
|party records|`0x80144968`|164|8|see [records](../records/#character-and-master-data)|
|inventory ids|`0x8014504C`|512|4x128|`Item_Count (exe/slus_004_22@0x8016628C)`, item menu|
|inventory counts|`0x8014524C`|512|4x128|item menu, `Fishing_ShopDrawLureList (emi/world00/area030/04@0x801D8364)`|
|vital items|`0x8014544C`|32|32|`Item_VitalHas (exe/slus_004_22@0x80166140)`, `Item_VitalAdd (exe/slus_004_22@0x80166180)`|
|zenny|`0x80144F50`|4|1|`Party_SpendZenny (exe/slus_004_22@0x8016663C)`, `Party_AddZenny (exe/slus_004_22@0x8016666C)`, every shop|
|play clock|`0x80144FC0`|4|1|`Game_UpdateClock (emi/etc/game/00@0x80198CAC)`, status, save and shop panels|
|fairy jobs|`0x801455C8`|8|60|`Fairy_JoinVillage (emi/etc/commu00/00@0x801F00D4)`, `Fairy_LoseRandomFairy (emi/etc/commu00/00@0x801F01F4)`|
|best catches|`0x80144FE4`|1|32|`Fishing_CatchRecord (emi/world00/area030/04@0x801DB554)`, `Fishing_TotalScore (emi/world00/area030/04@0x801E0B6C)`|
|fishing rod table|`0x801E2748`|10|-|`Fishing_SelectGear (emi/world00/area030/04@0x801DDE2C)`|
|fishing lure table|`0x801E2720`|20|-|`Fishing_SelectGear (emi/world00/area030/04@0x801DDE2C)`|

## Actor rows

An actor row is one map object or interaction slot. The table has 30 rows of 152 bytes, and the
update walks only rows whose in-use bit is set. `g_Self` (the cell at `0x1F800044`) points at the record whose routine is running, a row of
the table, and the pointer cell at `0x80146884` publishes the current row. Every overlay reads the
same rows. The area overlays place objects and run their scripts, the communication minigame indexes
the rows as tasks, the scenario overlays dispatch their callbacks, and the fishing code steps the
stamina gauge of the pond rows. The community map calls the table the fish pond array, but only
`world00/area030/04` reads it as a pond. Every other overlay reads map objects, tasks or scene
entities.

The code reads some offsets at several widths and signs: `+0x5D`, for example, is read as a signed and as an unsigned byte. The table lists the width of the most frequent reader.

|Offset|Type|Meaning|Evidence|
|-:|-|-|-|
|`0x00`|`u8`|`header.flags`, the row state; bits in the flag table below|`Area_DrawObjectSprite (exe/slus_004_22@0x8014C4D4)`; `Actor_RunInteractions`|
|`0x01`|`u8`|`header.mode`, the per-type dispatch index; the communication minigame calls it the task mode|`Actor_RunInteractions` indexes `g_ActorModeHandlers`|
|`0x02`|`u8`|`header.step`, the task state|`Fishing_CopyPlayerAnim (emi/world00/area030/04@0x801D11C0)`|
|`0x05`|`u8`|region or scene index; scales the script copy's staging offset; cleared at scene init|`Script_CopyRecord (exe/slus_004_22@0x8014D54C)`; `Area_SceneInit (exe/slus_004_22@0x801673AC)`|
|`0x06`|`u8`|live flag; 9 gates the draw-mode stamp, 10 calls `Actor_ProjectForDraw`|`Area_AssignDrawLayers (exe/slus_004_22@0x80167E00)`; `Actor_ProjectForDraw (exe/slus_004_22@0x8015A944)`|
|`0x07`|`u8`|spawn options; bits in the flag table below|`Actor_RunInteractions`|
|`0x08`|`u8`|facing direction 0-7; selects the velocity row and the script|`Actor_RunInteractions`|
|`0x09`|`u8`|`timer`, counted up or down by the area step handlers|`Actor_RunInteractions`|
|`0x0C`|`s32`|`vx`; area 032 adds it to x as the x step|`emi/world00/area032/13`|
|`0x14`|`s32`|`vz`, signed vertical speed|none found|
|`0x20`|`s32`|`gravity`, added to the vertical speed each step|none found|
|`0x24`|`u8`|`active_flags`; bit 6 marks the record active|`Area_FindOverlappingActor (exe/slus_004_22@0x8014DE78)`|
|`0x2E`|`u16`|`screen_x`; the draw reads it signed and culls outside `-0x40` to `0x180`|`Area_DrawObjectSprite`|
|`0x30`|`u16`|`screen_y`, read signed by the draw|`Area_DrawObjectSprite`|
|`0x34`|`s32` (16.16)|`pos.x`, world x|`Area_FindOverlappingActor`; `PlChar_SpawnActor (emi/plchar/plp012/00@0x801CEF14)`|
|`0x38`|`s32` (16.16)|`pos.y`, world y|`Area_FindOverlappingActor`; `PlChar_SpawnActor`|
|`0x3C`|`s32` (16.16)|`pos.z`, elevation; readers use the high half `+0x3E` as the ground height|`Area_FindOverlappingActor`; `PlChar_SpawnActor`|
|`0x4B`|`u8`|script-table record index|`Script_Begin (exe/slus_004_22@0x8014D6DC)` reads `work + 0x4B` ([area](../../formats/area/#0x800d3800-area-script-table))|
|`0x50`|`u8*`|`script`, cursor into the area script stream|`Script_CopyRecord`; `Script_Seek (exe/slus_004_22@0x8014D910)`; `Script_AnimStepOnce (exe/slus_004_22@0x8014DAEC)`|
|`0x54`|`ActorRange`|range record pointer, also read as an integer; byte 2 is the reach, byte 3 bit `0x10` blocks|`Area_FindOverlappingActor`|
|`0x5C`|`u8[4]`|a flags byte, then three tint bytes (`+0x5D` to `+0x5F`); read whole as a packed tint, as unsigned bytes and as the signed steps a fade adds toward `0xC0`|`func_801F3728 (emi/world00/area032/13@0x801F3728)`; `func_801F3920 (emi/world00/area032/13@0x801F3920)`|
|`0x70`|`ActorStateWord`|the state word; its low byte is the scene flag-table byte and packed voice numbers sit above it|written by `Area_SceneSelectRecord (exe/slus_004_22@0x8014DD3C)`; voice numbers OR'd above it by `SND_SEQueueSelection (exe/slus_004_22@0x8015D71C)`; read as an argument by `Party_PickFallFacing (emi/etc/game/00@0x801B8A9C)`|
|`0x74`|`u8`|`interaction_flags`, the interaction state; bits in the flag table below|`Actor_RunInteractions`|
|`0x7A`|`u8`|scenario callback table index; `0xFF` is none|`Scene_DispatchIntroActor (emi/scenario/scena16/00@0x801F8358)`; `Scene_DispatchActor (emi/scenario/scena00/00@0x801FC7D0)` and the other scenario overlays index their table|
|`0x8C`|`s16`|`ext.fishing.stamina_max`, the fishing gauge maximum|`Fishing_FishStaminaAdd (emi/world00/area030/04@0x801E026C)`|
|`0x8E`|`u16`|`ext.fishing.stamina`, the fishing gauge; a signed delta is added and the result is clamped into `[0, gauge maximum]`|`Fishing_FishStaminaAdd`|
|`0x90`|`u16`|compared with `0x1F` by the update: the idle path runs when it is `>= 0x1F` and `+0x09` is 0|`Actor_RunInteractions`|
|`0x92`|`u8`|the fishing code writes `rand() & 3` into it; it is a lane or position selector, not a turn|`Fishing_FishAppear (emi/world00/area030/04@0x801DE5EC)`|

```c
typedef struct Actor {
    /* 0x00 */ TaskHeader      header;
    /* 0x03 */ u8              vars[4], option_flags, direction, timer, counter;
    /* 0x0B */ ActorRole       param;
    /* 0x0C */ Vec3S32         vel;
    /* 0x18 */ s32             args[2], gravity;
    /* 0x24 */ u8              active_flags, sheet_page, sheet_row, clut_select,
                               palette_8bit, draw_layer, mirror, rotation;
    /* 0x2C */ u16             script_section, screen_x;
    /* 0x30 */ s16             screen_y, sort_key;
    /* 0x34 */ WorldPos        pos;
    /* 0x40 */ SpriteScale     scale;
    /* 0x48 */ u8              scale_flag, script_step_count, anim_delay, script_record;
    /* 0x4C */ void*           sprite_section;
    /* 0x50 */ u8*             script;
    /* 0x54 */ ActorRange      range_54;
    /* 0x58 */ u16             script_pc, frame_cells;
    /* 0x5C */ ActorTint       tint;
    /* 0x60 */ s32             screen_depth;
    /* 0x64 */ Angle3          angle;
    /* 0x70 */ ActorVoiceFlags voice_flags;
    /* 0x74 */ u8              interaction_flags, timer_75, pad_76, script_index,
                               move_mode, target_direction, callback_index, move_timer;
    /* 0x7C */ u16             message_id, script_cursor;
    /* 0x80 */ s32             walk_dest_x, walk_dest_y;
    /* 0x88 */ u32             best_dist_sq;
    /* 0x8C */ ActorTail       ext;
    /* 0x90 */ u16             roll_90;
    /* 0x92 */ u8              fish_row, fade_slot, action_index, selector_context, pad_96[2];
} Actor;                       /* 0x98 bytes */
```

Source: [`include/sys/actor.h`](https://github.com/raulcorreia7/bof3-decomp/blob/main/include/sys/actor.h)

Offsets `0x03`, `0x04`, `0x0A`, `0x25-0x28`, `0x2A-0x2D`, `0x32`, `0x49`, `0x4C`, `0x5A`,
`0x60-0x6C`, `0x71-0x73`, `0x76-0x77`, `0x79`, `0x7B`, `0x7E`, `0x88` and `0x93-0x97` have no known
role. Other overlays use further cells for their own purposes (`+0x18`, `+0x1C`,
`+0x48`, `+0x78` and `+0x7C` in the communication minigame, `+0x4A`, `+0x58` and `+0x75`). Those
names describe one overlay and are `[inferred]` for the others.

### Flag bits

Three bytes of an actor row carry flags. The update `Actor_RunInteractions` reads `+0x74` and the spawn
options, `Area_DrawObjectSprite` reads `+0x00`, and `Area_FindOverlappingActor` reads `+0x24`.

|Byte|Bit|Name|Effect|
|-|-:|-|-|
|`+0x00`|`0x01`|in use|the update and draw walk the row|
|`+0x00`|`0x02`|skip palette stage|skips queuing the row's palette pair|
|`+0x00`|`0x10`|step move|takes the advance-stream tail after the step deltas|
|`+0x00`|`0x20`|semi transparent|marks the row's primitives semi-transparent|
|`+0x00`|`0x40`|hidden|the draw returns before queuing sprite cells; also hides the row from the walkability and entity-lookup paths|
|`+0x00`|`0x80`|offscreen|culled outside the window; treated as arrived|
|`+0x24`|`0x40`|active|the record is active|
|`+0x74`|`0x01`|interaction pending|runs the area interaction handler|
|`+0x74`|`0x02`|fade white|selects the white fade handler|
|`+0x74`|`0x04`|fade black|selects the black fade handler|
|`+0x74`|`0x08`|moving|a path or movement step is in progress; set when a move starts, cleared on arrival; the route needs re-applying|
|`+0x74`|`0x10`|script request|starts the map or message request|
|`+0x74`|`0x20`|script pending|dispatches the scenario record|
|`+0x07`|`0x01`|hidden on spawn|sets bit `0x40` of `+0x00` at spawn|
|`+0x07`|`0x02`|keep facing|keeps the row's own facing instead of the opposite one|
|`+0x07`|`0x04`|no script start|drops the script arm|
|`+0x07`|`0x08`|route locked|skips re-applying the route|
|`+0x07`|`0x20`|wait for stream|skips the animation-stream advance|
|`+0x07`|`0x80`|no target|skips the walkability and target test and the entity lookup|

### The per-frame update

`Actor_RunInteractions` publishes each row through `g_Self` and `g_CurrentActor`. It returns at once
while the area walk step is active. Otherwise it visits the 30 rows in order. For each row:

1. Publish the row.
2. Skip it when the in-use flag is clear.
3. Clear the scratchpad step byte.
4. When `+0x09` is 0 and a script is pending: with a script request, arm the script and turn the row
   unless the route is locked. Without one, dispatch the scenario record.
5. Else, when an interaction is pending, run the interaction handler and go to the next row.
6. Else, when `+0x90` is at least `0x1F` and `+0x09` is 0, run the idle path.
7. Else run the per-type handler `g_ActorModeHandlers[+0x01]`.
8. Re-apply the route when the row is moving. Otherwise advance the animation stream unless the
   wait-for-stream flag is set.

The per-type table `g_ActorModeHandlers` is the game overlay's row update table. The scratchpad cell is a
pointer, so every overlay types the same cell with its own work view. The field view is the actor
row above. The state step in the record `g_Self` points at is the byte that task dispatch indexes and
that the battle step tables read and write. Clearing the row's state sets `+0x02` to 0, so the
record starts a new task at state 0.

## Field slots

A field slot belongs to the scene. The scene and frontend code claim, fill and clear slots, while the
actor rows are the live map objects. There are twenty slots of 116 bytes at `0x80143FC8`
(`g_SpawnedActors`).

|Offset|Type|Meaning|Evidence|
|-:|-|-|-|
|`0x00`|`u8`|`header.flags`; set to 1 when the slot is claimed|`Actor_FindFreeSpawned (emi/etc/game/00@0x8019601C)`|
|`0x01`|`u8`|`header.mode`, the type passed to `PlChar_SpawnActor`|`PlChar_SpawnActor (emi/plchar/plp012/00@0x801CEF14)`|
|`0x05`|`u8`|actor type and handler index; seen values `0x0F`, `0x10`, `0x1E`, `0x32`, `0x69`; `0x34` for a character spawn; also read as an accessory count|`PlChar_SpawnActor`|
|`0x06`|`u8`|area id in area 030; slot index in the game overlay|none found|
|`0x09`|`u8`|`layer`; seen values `0x20`, `0x40`, `0x60`, `0x90`, `0xFF`|no reader named|
|`0x0B`|`u8`|`link`, the index of the linked slot|`PlChar_SpawnActor`|
|`0x0C`|`s32`|`scene_step`, the scenario step|scene readers|
|`0x10`|`s32`|`selection`, the frontend selection|frontend readers|
|`0x18`|`s32`|counter|writer `Scene_ModeEnterArea (emi/scenario/scena00/00@0x801F92DC)`; also written by `func_801F2C04`, `func_801F2CD4` and `Area_BlackShipInit` as slot cells; no reader found|
|`0x1C`|`s32`|counter|same writers as `+0x18`; no reader found|
|`0x29`|`u8`|cleared when the slot is rebuilt|none found|
|`0x34`|`s32` (16.16)|`pos.x`; `Area_HeightSample` argument|`PlChar_SpawnActor`|
|`0x38`|`s32` (16.16)|`pos.y`; `Area_HeightSample` argument|`PlChar_SpawnActor`|
|`0x3C`|`s32` (16.16)|`pos.z`; `Area_HeightSample` of x and y in the integer half (`+0x3E`); the call passes the shifted 16.16 values|`PlChar_SpawnActor`|
|`0x64`|`Point3DL`|`camera_angle`, the scene origin plus offset|scene readers|

```c
typedef struct SpawnedActor {
    /* 0x00 */ TaskHeader header;
    /* 0x03 */ u8         sub_step, slot_index, type, area_slot, owner_slot, direction;
    /* 0x09 */ u8         layer, counter, link;
    /* 0x0C */ s32        vx, selection, vz, counter_18, counter_1C, gravity;
    /* 0x24 */ u8         active_flags, pad_25[2], clut_select, palette_8bit, draw_layer, pad_2A[2];
    /* 0x2C */ u16        script_section;
    /* 0x2E */ s16        screen_x, screen_y;
    /* 0x32 */ u8         pad_32[2];
    /* 0x34 */ Coord3     pos;
    /* 0x40 */ u8         pad_40[0x0A], anim_delay, script_record;
    /* 0x4C */ void*      sprite_section;
    /* 0x50 */ u8*        script;
    /* 0x54 */ ActorRange range_54;
    /* 0x58 */ u16        script_pc, frame_cells;
    /* 0x5C */ ActorTint  tint;
    /* 0x60 */ u8         pad_60[4];
    /* 0x64 */ Angle3     camera_angle;
    /* 0x70 */ u8         pad_70[4];
} SpawnedActor;           /* 0x74 bytes */
```

Source: [`include/game/records.h`](https://github.com/raulcorreia7/bof3-decomp/blob/main/include/game/records.h)

Other cells have no known role: `0x02-0x04`, `0x07`, `0x08`, `0x0A`, `0x14`, `0x20-0x28`,
`0x2A-0x33`, `0x40-0x63` (including `0x4A`) and `0x70-0x73`.

### Allocation and spawn

`Actor_FindFreeSpawned` returns the first slot whose first byte is 0, or `0xFF` when all 20 are taken.
`PlChar_SpawnActor(kind, x, y)` is shared by every plchar program. It returns when the allocation gives
`0xFF`. Otherwise it does this:

1. Set the first byte to 1 and `type` (`+0x05`) to `0x34`.
2. Set x and y to the arguments shifted left by 16.
3. Set `+0x01` to `kind`.
4. Set the integer half of z to the sampled ground height plus `0x100`.
5. Set the link byte (`+0x0B`) to 0.

`Area_HeightSample (exe/slus_004_22@0x8015477C)` samples the four corner height bytes of the map
bundle and returns the ground height as `s16`. It is a height, not a distance
([area](../../formats/area/#0x80104000-map-bundle)).

## Inventory, money and time

The inventory is four parallel rows of 128 id bytes and four rows of 128 count bytes, plus a 32-byte vital-item row. The category index follows the item category ([value ranges](../records/#masks-and-value-ranges)). The table adds the retail menu label of each.

|Index|Category|Retail menu label|
|-:|-|-|
|`0`|item|item|
|`1`|weapon|weapon|
|`2`|armor|armor|
|`3`|accessory|accessory|
|`4`|vital item|`VITAL`|

The arrays are flat. The pointer tables `g_ItemCategoryIds` (ids) and `g_ItemCategoryCounts` (counts) hold their bases in
category order, with five slots each. The vital-item row is the fifth id pointer, and the fifth count
pointer is null. The code names the first four labels. The fifth is `[inferred]` from its position
and category 4. A count is the stack size, and `0x63` (99) is the cap that the code tests.

Zenny is a `u32` that `Party_AddZenny` clamps at 9,999,999. A shop subtracts only when the balance covers the price. The play clock is four bytes.

|Offset|Type|Name|Meaning|
|-:|-|-|-|
|`0x00`|`u8`|`hours`|stops at `0x63` (99)|
|`0x01`|`u8`|`minutes`|rolls at 60|
|`0x02`|`u8`|`seconds`|rolls at 60|
|`0x03`|`u8`|`thirtieths`|rolls at 30|

```c
typedef struct GameClock {
    /* 0x00 */ u8 hours;
    /* 0x01 */ u8 minutes;
    /* 0x02 */ u8 seconds;
    /* 0x03 */ u8 thirtieths;
} GameClock;
```

Source: [`include/menu/clock.h`](https://github.com/raulcorreia7/bof3-decomp/blob/main/include/menu/clock.h)

The clock stops at `99:59:59`, where the low three bytes read `0x3B3B63`, instead of incrementing past
it. The two countdown timers at `0x80145554` (celerity) and `0x80145558` (bonebreak) use the same
fields in reverse and borrow at the same boundaries. Both lie in the saved block, at save offsets `+0xE7C` and `+0xE80` ([save layout](../records/#save-layout)). The tick loop is in the `emi/etc/game/00` overlay.
The shop, `commu00` and `emi/etc/game/01` overlays format the same bytes for display.

## Fairy village and fishing

A fairy job row records one job in the village. There are 60 rows of 8 bytes at `0x801455C8`
(`g_FairyJobs`).

|Offset|Type|Meaning|
|-:|-|-|
|`0x00`|`u8`|the slot is live while set|
|`0x01`|`u8`|the job being worked|
|`0x02`|`u8`|record state|
|`0x03`|`u8`|copy slot state (`copy_slot_state`)|
|`0x04`|`u32`|the battle count when the job last advanced|

```c
typedef struct FairyJob {
    /* 0x00 */ u8  active;
    /* 0x01 */ u8  type;
    /* 0x02 */ u8  record_state;
    /* 0x03 */ u8  copy_slot_state;
    /* 0x04 */ u32 progress_anchor;
} FairyJob;
```

Source: [`include/game/fairy.h`](https://github.com/raulcorreia7/bof3-decomp/blob/main/include/game/fairy.h)

The 720-fairy roster and its reward tables stay in the archives ([records](../records/#area-data)).

Fishing keeps three state bytes, 10-byte rod rows, 20-byte lure rows and 32 best-catch bytes.

|Address|Type|Meaning|
|-|-|-|
|`0x80145026`|`u8`|selected lure|
|`0x80145027`|`u8`|lure quantity; `Item_Count` adds it to the lure's item count|
|`0x80145028`|`u8`|selected rod|
|`0x80144FE4`|`u8[32]`|best catch, one byte per fish, in the index order of the count table; saved at save offset `0x90C`|

The rod table sits at `0x801E2914` (6 rows of 10 bytes, `0x801E2914..0x801E2950`, for accessory ids 46 `Wooden Rod` to 51 `Master's Rod`), and the lure table immediately follows at `0x801E2950` (18 rows of 20 bytes, `0x801E2950..0x801E2AB8`, for accessory ids 28 `Worm` to 45 `Ding Frog`). `Fishing_SelectGear` indexes both tables directly by raw accessory id using pre-biased base addresses (`D_801E2748 + rod_id * 10`, where `0x801E2748 = 0x801E2914 - 46 * 10`, and `D_801E2720 + lure_id * 20`, where `0x801E2720 = 0x801E2950 - 28 * 20`), which is why those two base symbols fall inside the earlier `g_FishingSprites` array. Nothing bounds either selector. `Fishing_TotalScore` walks all 32 best-catch bytes. The fishing code reads the pond rows through the same actor table: the gauge at `+0x8E` is clamped into `[0, +0x8C]`, and `+0x92` takes `rand() & 3`.

Each rod row is 10 bytes, one byte per cell.

|Offset|Type|Meaning|
|-:|-|-|
|`0x00`|`u8`|cast power and speed|
|`0x01`|`u8`|cast sweep direction: 0 linear bidirectional, 1 linear unidirectional, 2 quadratic bidirectional|
|`0x02`|`u8`|maximum distance, half the value in metres|
|`0x03`|`u8`|reel cursor size|
|`0x04`|`s8`|cursor return speed|
|`0x05`|`s8`|cursor left speed|
|`0x06`|`s8`|cursor right speed|
|`0x07`|`u8`|`[unknown]`|
|`0x08`|`u8`|snap left tension|
|`0x09`|`u8`|snap right tension|

Each lure row (`FishingTarget`, 20 bytes at `0x801E2950`) holds three 16.16 signed fixed-point float rates followed by scene and bite fields:

|Offset|Type|Meaning|
|-:|-|-|
|`0x00`|`s32 (16.16)`|idle float rate|
|`0x04`|`s32 (16.16)`|reeling float rate|
|`0x08`|`s32 (16.16)`|sideways float rate|
|`0x0C`|`u16`|`scene_id` (selected by `Area_SceneSelectRecord`)|
|`0x0E`|`u8[2]`|`[unknown]`|
|`0x10`|`u8`|`step_index` (step the fishing state resumes at)|
|`0x11`|`s8`|`chance` (compared against `rand() & 0xF`)|
|`0x12`|`u8[2]`|padding|

## Open questions

- `[unknown]` The roles of the remaining unnamed actor-row and field-slot cells (`unk_0E`, `unk_0F` on `FishingTarget`, `unk_07` on `FishingRod`, and actor scratch cells).

## Sources and confidence

- **Confidence:** medium. The addresses, strides, fishing rod/lure tables and main fields are read from the code; several scratch cells remain unnamed.
- **Evidence:** the functions named in the evidence cells, in the executable, the `emi/etc/game/00` overlay, the area, plchar and scenario overlays and the fishing overlay. Community notes confirm addresses and strides only ([sources](../../appendix/sources/)).

## Related

- [Game records](../records/): the character record, the item tables and the save map for these rows.
- [Battle records](../battle/): the work rows that a fight builds from the party and the candidates.
- [Areas and the field](../../systems/areas/): how the area overlay and the scenario code use the rows.
- [Area formats](../../formats/area/): the archives that load into these tables.
- [Saving and loading](../../systems/saving/): how the clock, zenny and inventory reach the memory card.
