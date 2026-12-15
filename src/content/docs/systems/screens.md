---
title: "Screens"
description: "Besides the field, the game runs full-screen modes: the in-game menu, shops, the save screen, the fishing pond, the fairy village, the master menu, the world map, and the BATE and SHISU screens."
---

Besides the field, the game runs full-screen modes. Most stream their code from the disc into a shared window and run inside the main loop. This page maps each screen to its request code or flag, entry state, overlay and return path to the field. Card paths are in [saving](../saving/), panel drawing in [UI and text drawing](../ui/), the codes in [phases](../phases/).

## Terms

The [glossary](../../appendix/glossary/) defines request code and entry state.

|Term|Meaning|
|-|-|
|Entry substate|`g_GameEntrySubstate`: index into the 3 or 4 entry handler table that the state owns.|
|Menu step bytes|`g_MenuStep`, `g_MenuPhaseSubStep`, `g_MenuPhaseState`: the step and sub-steps that STATUS, SHOP, BATE and SHISU dispatch on.|
|Scene event|An entry of `g_SceneEvents[64]` (`0x801C84BC`), selected by `g_SceneEventState` and stepped by `g_SceneEventStep`. It runs inside the field state ([scenario](../scenario/#event-stage)).|

## From request to screen

`Game_UpdateField (emi/etc/game/00@0x80197378)` is entry state 2. Each frame it maps the request code to the next entry state ([phases](../phases/) covers codes 2 to 5).

|Request or trigger|Entry state|Overlay (slot)|Screen|
|-|-:|-|-|
|Code 1, written by `Game_MenuRequest` (actor step table `g_GameMenuRunStepHandlers`)|3|STATUS (`0x269`), start/08|The in-game menu. The button that triggers it is `[unknown]`.|
|Code 6, written by `Party_MemberJoin` when the party is full|7|SHOP (`0x266`)|Step 6 (`Menu_UpdatePartySwap`), a party-swap screen.|
|Actor of type 5 (`Actor_EndInteraction`)|7|SHOP|Step = actor field `+0x18` plus 2.|
|Scene event 10 (inn), cases 6 and 23 (`Scene_RunInn`)|7|SHOP|Step = `D_80148698` plus 2. Step 3 is the inn.|
|Code 7, written by `scena06` (`Scene_BeydTrainingRun`, `Scene_RunBeydSparring`)|9|BATE (`0x257`)|Equipment screen or stat tally for record 7, by `D_8018E244`.|
|Code 8, written by `scena11` (`Scene_RunParchShisu`)|10|SHISU (`0x265`)|Item minigame with a score and a rank from 0 to 5.|
|Code 9, Start in the field (`Game_SceneCameraRequest`, `Area_SceneCameraUpdate`)|11|none (field overlay)|Scene dispatch with camera control. `[inferred]` Start meaning.|
|Area load flag `0x08` (`g_GameRequestFlags & 8`)|8|`area030/04` at `0x801D0C00`|The fishing pond.|
|Scene event 4 (`g_SceneEvents[4]`)|2 (stays)|SISYOU (`0x267`)|The master menu. The trigger is `[unknown]`.|
|Area load flag `0x10`|2 (stays)|COMMU00 (`0x258`), COMMU01 to 05|The fairy village.|
|Area load flag `0x01`|2, mode 10|World area overlay|The world map. The map code is `[inferred]`.|

Every screen state has three substates: 0 starts the overlay stream and waits for `EMI_IsReady`; the middle one runs one screen frame and `UI_PanelUpdateTasks`; the last re-streams the character sprites (`EMI_ArchiveLoadFamily`, `PL` family) and returns to state 2 with `g_GameEntrySubstate = 0` and `g_GameRequest = 0`. Return calls: `Game_MenuReturn` (state 3), `Game_ShopReturn` (7), `GameRunMapLoadHandshake` (9, 10), `Game_FishingReturn` (8, back to state 1); code 9 returns by code 0.

The state functions are `Game_MenuUpdate (emi/etc/game/00@0x801975E4)` (state 3), `Game_ShopUpdate (emi/etc/game/00@0x80198234)` (7), `Game_FishingUpdate (emi/etc/game/00@0x801984AC)` (8), `Game_AbilityMenuUpdate (emi/etc/game/00@0x80198744)` (9), `Game_ShisuUpdate (emi/etc/game/00@0x80198904)` (10) and `Game_SceneCameraUpdate (emi/etc/game/00@0x80198AC4)` (11).

## In-game menu (entry state 3)

Code 1 calls `UI_ModeSet(2)` and `Area_WaitWindowEffect(0)`, then sets state 3, substate 0. The substates are `g_GameMenuStepHandlers` (`0x801C7B44`):

|Substate|Function (`emi/etc/game/00`)|Work|
|-:|-|-|
|0|`Game_MenuLoad`|Stream STATUS, copy palettes 1 and 2, `g_MenuStep = 0`, `UI_ModeSet(3)`, `UI_WindowWaitEffect(1)`.|
|1|`Game_MenuUpdateFrame`|`Game_ScenarioUpdate`, `Menu_DispatchStep`, `UI_PanelUpdateTasks`.|
|2|`Game_MenuReturn`|Leave: restore the character sprites, reload the fairy village, re-enter the area, state 2.|

`Menu_DispatchStep (emi/etc/start/08@0x801D1740)` runs `g_MenuStartStepHandlers[g_MenuStep]`, nine step functions: 0 `Menu_StartInit`, 1 `Menu_RunStartMain`, 2 `Menu_UpdateItems`, 3 `Menu_UpdateSkills`, 4 `Menu_UpdateEquip`, 5 `Menu_UpdatePartyScreen`, 6 `Menu_RunStats`, 7 `Menu_UpdateConfig`, and 8 `Menu_StartStep8`. The program is STATUS entry 0. The start menu (New Game, Load Game) runs the same bytes from `START.EMI` entry 8, a copy of `BIN/ETC/STATUS.EMI` entry 0. The load-game steps are in [saving](../saving/).

`Game_MenuReturn` leaves in one of four ways, by the conditions in the table:

|Condition|Result|
|-|-|
|`D_8014869C != 0`, `D_8014504A == 0`, and the world map or area `0xBD`|Save the party position and area in `D_80145040..D_80145048`, request the staged area.|
|`D_8014869C != 0`, any other case|Clear the flag bytes at `D_8014504A - 0x122`, request the saved area `D_80145048` (type 4).|
|`D_8014869C == 0`, `D_8014869D != 0`|`Game_RequestAreaChange(D_8014869D, 0x430000, 0x160000, 4)`: jump to that area.|
|Both zero|`g_GameRequest = 0`. The field resumes.|

The writers of `D_8014869C` and `D_8014869D` are not traced, so their meaning is `[unknown]`.

## Shop and save (entry state 7)

State 7 runs `g_GameShopStepHandlers` (`0x801C7B7C`):

|Substate|Function (`emi/etc/game/00`)|Work|
|-:|-|-|
|0|`Game_ShopLoadOverlay`|If a shop actor is selected and its `+0x18` is 9, return to state 2 at once. Otherwise stream SHOP and copy palettes 1 and 2.|
|1|`Game_RunFieldFrame`|Field frame, `Area_UpdateParty`, panels, `Menu_DispatchScreen`.|
|2|`Game_ShopReturn`|Restore the character sprites, stream COMMU00 when the area has flag `0x10`, return to state 2.|

`Menu_DispatchScreen (emi/etc/shop/00@0x801D0EA0)` runs `g_MenuScreenStepHandlers[11]` by `g_MenuStep`: 0 `Menu_SelectScreen` (selector), 1 `Menu_ScreenStep1`, 2 `Shop_RunScreen` (buy/sell), 3 `Menu_UpdateInn` (inn, [saving](../saving/)), 4 `Menu_ScreenStep1`, 5 `Menu_UpdateInoculation`, 6 `Menu_UpdatePartySwap`, 7 `Menu_UpdateSkillInk`, 8 `Master_PickQuitter`, 9 `Shop_UpdateStep9`, and 10 `Shop_UpdateCampRest`. `Menu_SelectScreen` reads `g_MenuFontParam`: a negative value (a script or code origin) sets the step to `D_80148698 + 2`, while a shop-actor index copies the actor row's `+0x18` and adds 2, and copies `+0x1C` to `D_80148699`. Actor type 9 never reaches the screen (`Game_ShopLoadOverlay`).

## BATE and SHISU (entry states 9 and 10)

States 9 and 10 have the same shape. Substate 0 (`Game_AbilityMenuLoad` and `Game_ShisuLoad`) calls `UI_ModeSet(2)`, waits two frames, streams the slot (BATE `0x257`, SHISU `0x265`), copies palettes 1 and 2, and advances. Substate 1 (`Game_AbilityMenuUpdateFrame` and `Game_ShisuUpdateFrame`) runs `Menu_UpdateBateStep` or `Menu_UpdateShisuStep` plus `UI_PanelUpdateTasks`. Substate 2 (`GameRunMapLoadHandshake`) streams the character sprites, calls `UI_ModeSet(3)`, waits for the effect, and returns to state 2.

Each overlay starts with an `OverlayHeader`, then a step entry that dispatches a step table by `g_MenuStep`, with sub-tables indexed by `g_MenuPhaseSubStep` and `g_MenuPhaseState`. Only `scena06` stores request code 7, and only `scena11` stores code 8. No other program on the disc stores either value to `g_GameRequest`.

### BATE: equipment and tally for record 7

BATE works on `g_Characters[7]` (`0x80144DE4`), the eighth [character record](../../data/records/#character-and-master-data). `Menu_UpdateBateStep (emi/etc/bate/00@0x801D0D9C)` runs the four-step table `g_MenuBateStepHandlers[g_MenuStep]`:

|Step|Function|Work|
|-:|-|-|
|0|`Menu_BateStep0`|Selector. Sets the step to `D_8018E244 + 2` and clears both sub-steps.|
|1|`Menu_ResetPanels`|Leave. `UI_PanelResetTasks`, then `g_GameEntrySubstate` plus 1.|
|2|`Menu_UpdateBateStep2`|The equipment screen: open, run and close, by `g_MenuBateStep2SubStepHandlers[g_MenuPhaseSubStep]`. Ends in step 1.|
|3|`Menu_RunBateStep3`|The stat tally: open, count and close, by `g_MenuBateStep3StepHandlers[g_MenuPhaseSubStep]`. Ends in step 1.|

`scena06` picks the step. `Scene_BeydTrainingRun` stores 0 to `D_8018E244` with each of its three writes of code 7. `Scene_RunBeydSparring` stores 1 with one write and 0 with the other. Value 0 opens the equipment screen and value 1 the tally.

The equipment screen:

- On open, `func_801D0EE4` copies five bytes from `0x801D86F8` over the record's name (`strncpy`). On close, `Menu_BateFadeOutEnd` copies five bytes from `0x801D86F0` over it.
- It offers two slots. The help line of `func_801D1044` reads the record's weapon byte (`+0x0E`) or armor byte (`+0x11`) with `Item_GetDescription`.
- `Menu_BateSetEquipability` builds a trial set for the stat preview: the record's six equipment bytes, with the chosen item in the cursor's slot. It writes index 4 twice and never index 5, so index 5 keeps its old value.
- `Menu_ApplyEquipment (emi/etc/bate/00@0x801D1E8C)` applies the set. For each of the six slots that changed, it calls `Item_Remove` on the new item and `Item_Add` on the old one, and stores the new item. It then calls `Char_RebuildStats` on the record.

The tally draws its window with `func_801D2304(0x37, 0x37)`. When the open effect ends, `Menu_BateStatsOpen` calls `Menu_BateStatsInit (emi/etc/bate/00@0x801D259C)` once. That function clears six shown counters at `0x801D8F00` and sets six targets at `0x801D8EE8` from three values in the `scena06` image:

|Target|Value|
|-:|-|
|0 and 3|the byte at `0x801FE4EF`|
|1|the word at `0x801FE4E8`|
|2|the word at `0x801FE4F0`|
|4|the word at `0x801FE4E8` divided by 20|
|5|2 when the word at `0x801FE4F0` is below `0x32`, 4 when it is below `0x50`, else 6|

It then raises the record's stats at once. Target 3 goes to defense and base defense (`Char_AddStat`), target 4 to max HP and base max HP (`Char_AddCappedStat`, capped at 999), and target 5 to power and base power (`Char_AddStat`). What the three `scena06` values count is `[unknown]`.

### SHISU: the item minigame

`Menu_UpdateShisuStep (emi/etc/shisu/00@0x801D0D80)` runs the five-step table `g_ShisuStepHandlers[g_MenuStep]`:

|Step|Function|Work|
|-:|-|-|
|0|`Shisu_Begin`|Counts four held items into `g_MenuStatusItems.held`, clears `used` and `unk_08`-`unk_0A`, sets `unk_0B`.|
|1|`Menu_UpdateShisuStep1`|Open: `UI_ModeSet(3)`, then wait for the effect.|
|2|`Menu_UpdateShisuStep2`|The play, by `g_ShisuStep2SubStepHandlers[g_MenuPhaseSubStep]`.|
|3|`Menu_UpdateShisuStep3`|Close: `UI_ModeSet(2)`, then wait for the effect.|
|4|`Shisu_End`|Use the items, score, rank and leave (`UI_PanelResetTasks`, then `g_GameEntrySubstate` plus 1).|

The four items are `0x4D`, `0x23`, `0x24` and `0x56` (`ITEM_MACKEREL`, `ITEM_SHALY_SEED`, `ITEM_VINEGAR`, `ITEM_HORSERADISH`). The play moves one item at a time from `held[i]` to `used[i]` (`Shisu_RunIngredientMenu`). `used[0]` stops at 1 and `used[1]` stops at 20. `Shisu_RunCommandMenu` adds 1 to `unk_08`, the round count.

`Shisu_GetToppingSize` maps the byte `D_80144FF9` to an index `unk_0B` from 9 to 16: below `0x26` gives 9, `0x26` to `0x27` 10, `0x28` to `0x2C` 11, `0x2D` to `0x31` 12, `0x32` to `0x3B` 13, `0x3C` to `0x40` 14, `0x41` to `0x43` 15, and above that 16. What `D_80144FF9` holds is `[unknown]`.

When `unk_08` is 0, step 4 leaves the items as they are and sets `D_80146875` to 5. Otherwise it removes the `used` counts (`Item_Remove`), sets `D_80146875` to `0x14`, scores with `Shisu_ScoreDish`, and ranks the score `g_ShisuDishScore`:

|Score|`g_ScriptVars[3]` (`0x80146867`)|Rank (`D_80144E5E`)|
|-|-:|-:|
|`0x32` or less|1|unchanged|
|`0x33`-`0x59`|2|0|
|`0x5A`-`0x77`|2|1|
|`0x78`-`0x95`|2|2|
|`0x96`-`0xA9`|2|3|
|`0xAA`-`0xB3`|2|4|
|`0xB4` or more|2|5|

`Shisu_ScoreDish (emi/etc/shisu/00@0x801D1EE8)` reads `used[1]`, `used[2]`, `used[3]`, the round count `r` (`unk_08`) and the index `k` (`unk_0B`). `used[0]` does not enter the score. Let `match(b, a)` be 0 when `a` is 0, `100 * b / a` when `b < a`, and `200 - 100 * b / a` otherwise, so that a term peaks at 100 when `b` equals `a`. A term below 0 becomes 0, and each division truncates.

|Term|Address|Value|
|-|-|-|
|`t0`|`0x801DA034`|`match(5 * (used[1] - r), 4 * k)`|
|`t1`|`0x801DA038`|`match(4 * used[2], used[1])`|
|`t2`|`0x801DA03C`|`50 + 25 * r` when `r` is below 2, else `150 - 25 * r`|
|`t3`|`0x801DA040`|`match(used[1] - r + used[3], k + used[2])`|

The score is `(10 * k * t0 + used[1] * (t1 * t2 / 100) + 16 * t3) / 100`. Which prize each rank gives is `[unknown]`: `scena11` does not read `D_80144E5E`.

## Fishing (entry state 8)

`Game_UpdateAreaLoad` (state 1) sets `g_GameMode = 8` right after `Game_EnterArea` when `g_GameRequestFlags & 8`; bit 3 of the area record's `flags` marks a fishing area ([area](../areas/)). The substates are `g_GameFishingStepHandlers[4]` (`0x801C7B88`):

|Substate|Function|Work|
|-:|-|-|
|0|`Game_FishingEnd` (`emi/etc/game/00`)|`UI_ModeSet(1)`, redraw, copy a framebuffer strip, call substate 1 once, clear `g_EncounterSteps`.|
|1|`Fishing_RunFrame` (`emi/world00/area030/04`)|The pond frame: `Fishing_DrawActors` and the field draw.|
|2|`Game_FishingReturn` (`emi/etc/game/00`)|Restore the character sprites, fade, `Game_RequestAreaChange(g_GameLastAreaId, ..., 4)`, state 1.|
|3|`Fishing_RunShopStep` (`emi/world00/area030/04`)|`Fishing_ShopUpdate`. The caller of this substate is not found.|

The fishing program is part of the pond area's own image. `world00/area030/04` has `D_801D0C00 = 22` at its head (the code-overlay id convention), and its functions start at `0x801D0C90`, in the window the other overlays use. States 1 and 8 stream no separate screen slot `[inferred]`. Substates 1 and 3 resolve to addresses that exist only in this image, which is why `emi/etc/game/00` references them as undefined symbols. Substate 2 returns through the area load (state 1), not directly to the field. The rod and lure row layouts are in [field](../../data/field/#fairy-village-and-fishing).

## Master (scene event 4)

The master menu is not an entry state. `g_SceneEvents[4]` is `UI_PanelOpenMaster (emi/etc/game/00@0x801A7CF0)`, stepped by `g_SceneEventStep`.

|Step|Work|
|-:|-|
|0|Set bits 0 to 2 (`0x7`) of `g_AreaWalkFlags` and stream SISYOU (`0x267`).|
|1|When ready, copy palette 2 and call `Menu_ResetMasterPanel` (overlay init).|
|2|`Menu_UpdateMaster`: one frame of the menu, every frame.|
|3|Stream the character sprites (the `PL` family).|
|4|When ready, clear bits 0 to 2 of `g_AreaWalkFlags` and reset the scene event (`g_SceneEventState = 0`).|

`Menu_UpdateMaster (emi/etc/sisyou/00@0x801D25D8)` indexes `g_MasterMenuFuncs[7]` by `g_MenuMasterStep`. The last step function is `Menu_ApplyMasterMode`. The script that selects scene event 4 (`g_SceneEventState = 4`) is `[unknown]`. The menu is `[inferred]` to be where a character takes a master and its skills.

## Fairy village

The fairy village is an area (`flags` bit 4), not an entry state.

- After the menu (`Game_MenuReturn`) and the shop and save screens (`Game_ShopReturn`) return, the code streams COMMU00 (`0x258`) and calls `Fairy_RollType8Labels` when the area has the flag. The reload is needed because the screen overlays take over the shared window `[inferred]`.
- `Fairy_InitVillage` (`emi/etc/commu00/00`) acts when `g_GameAreaId != g_GameLastAreaId`. When no fairy is active it calls `Fairy_JoinVillage` three times (one per party slot) and seeds five counters from `g_BattleCount`.
- COMMU01 to 05 (`0x259`, `0x25A` and `0x25B`, `0x25C`, `0x25D`, `0x25E`) are streamed one per step by `Fairy_LoadCommu01`, `Fairy_LoadCommu02`, `Fairy_LoadCommu03`, `Fairy_LoadCommu04` and `Fairy_LoadCommu05`. Each advances `g_SceneEventStep`, and all dispatch on the COMMU step byte `g_CommuStep`, which COMMU00 owns.

That the five COMMU screens are scene events, and which game action opens each, is `[inferred]`. The fairy job rows and the 60-job table are in [field](../../data/field/#fairy-village-and-fishing).

## World map

The world map is an area with `g_GameRequestFlags & 1`. It stays in entry state 2.

- `Game_UpdateAreaLoad` sets `g_GameEntryMode = 10` (instead of 0, or 20 for area `0xBD`) and applies the area's screen effect with `UI_ModeSet(g_GameRequestType)`. With the flag set it also calls `Area_RequestLinkAtCell` on the camera cell.
- The field step `Actor_EndFieldStep` tests the cell under the party with `Area_CellGetCode`. The value `0xAF` requests an area change (`Game_RequestAreaChange`, `g_GameRequestType = 0xC`).
- Random encounters on the world map skip the `g_SysDrawTime >= 0xF1` test in `Area_EncounterCanStart`. Its last test reads the cell class ahead of the party instead of building a formation ([battle](../battle/)).

The world-map code is in the `world*` area overlays `[unknown]`.

## Data and limits

Counts of entry states, request codes, battle substates, scene events and panel tasks are in [phases](../phases/), [battle flow](../battle/), [scenario](../scenario/) and [scheduler](../../concepts/scheduler/).

|Limit|Value|Source|
|-|-|-|
|Menu, shop, fishing substates|3, 3, 4|`g_GameMenuStepHandlers`, `g_GameShopStepHandlers`, `g_GameFishingStepHandlers`|
|BATE, SHISU, state 11 substates|3 each|`g_MenuAbilityOpen`, `g_GameShisuStepHandlers`, `g_GameSceneCameraStepHandlers`|
|SHOP actor types|0 to 8 select a screen (`+0x18` plus 2 must stay at 10 or less). Type 9 skips it. `[inferred]`|`Menu_SelectScreen`, `Game_ShopLoadOverlay`|
|BATE, SHISU step tables|4 and 5 entries. Two five-byte names follow BATE's table, at `0x801D86F0` and `0x801D86F8`.|`g_MenuBateStepHandlers`; `g_ShisuStepHandlers`|
|Fishing rod rows|The code does not bound the selector: it indexes `sel * 10`. [Field](../../data/field/#fairy-village-and-fishing) owns the rod and lure rows and their count.|`Fishing_SelectGear (emi/world00/area030/04@0x801DDE2C)`|
|Screen overlay slots|BATE `0x257`, SHISU `0x265`, SHOP `0x266`, SISYOU `0x267`, START `0x268`, STATUS `0x269`|[disc slot ids](../../formats/emi/#disc-slot-ids)|

The dispatch indexes the step byte into the owning overlay's table with no bound check, so an edited screen must keep the byte inside the table. A shop actor type above 8 reads past `g_MenuScreenStepHandlers` `[inferred]` from the 11-entry table and the `+2` in `Menu_SelectScreen`.

## Open questions

|Question|What would settle it|
|-|-|
|Button that writes request code 1 (menu open)|Read the callers of the actor step table `g_GameMenuRunStepHandlers`.|
|What the BATE tally counts|Find the writers of `0x801FE4E8`, `0x801FE4EF` and `0x801FE4F0` in the `scena06` image.|
|Which prize each SHISU rank gives|Find the readers of `D_80144E5E`, and of `g_ScriptVars[3]` after code 8.|
|Which script selects scene event 4 (master) and scene events for COMMU01-05|Search the area setup streams and scenarios for `g_SceneEventState` stores.|
|Caller of fishing substate 3 (`Fishing_RunShopStep`)|Search `area030` for stores to `g_GameEntrySubstate` (only `Fishing_ExitToEntry` stores 3).|
|World-map code|Read the world area overlays selected by flag `0x01`.|
|`D_8014869C` and `D_8014869D`, set by the menu overlay|Find their writers in `emi/etc/start/08`.|

## Sources and confidence

- **Confidence:** medium. The entry-state routes, substate tables, STATUS and SHOP step dispatch, return paths, BATE and SHISU steps and the SHISU score are read in the code. The sources of the BATE tally, the SHISU prizes, and the world-map and master triggers are `[inferred]` or `[unknown]`.
- **Evidence:** the state functions in `emi/etc/game/00`; the heads and step tables of the STATUS, SHOP, BATE, SHISU, SISYOU, COMMU and `area030` overlays; the request-code writers in the scenario overlays.

## Related

- [Game phases](../phases/): entry states and request codes.
- [UI and text drawing](../ui/): panels and text.
- [Saving and loading](../saving/): the save and load screens.
- [Areas and the field](../areas/): the area load behind the pond, village and world map.
- [Field and party records](../../data/field/): fishing and fairy village records.
