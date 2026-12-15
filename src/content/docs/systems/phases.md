---
title: "Game phases"
description: "The game is a stack of modes: boot, title, start menu, field, menu, battle, scenes and game over."
---

The game runs as a set of modes: boot, title, start menu, field, menu, battle, scenes and game over. The callback slots ([scheduler](../../concepts/scheduler/)) hold the running mode, the state table `g_GameModeHandlers` selects what the game does each frame, and the request code `g_GameRequest` names the next transition. Almost all play happens in one entry state, the field; menus, battles and shops are excursions from it. Internals: [scenario engine](../scenario/), [areas and the field](../areas/), [battle flow](../battle/).

## From power-on to the field

[Boot](../boot/) ends with the title running on slot 1.

```mermaid
stateDiagram-v2
    direction TB
    [*] --> Boot
    Boot --> Logo: SYS_StartLogo
    Logo --> FirstLoad: slot 0<br/>SYS_StartFrontend
    FirstLoad: First load (FIRST.EMI)
    FirstLoad --> Title: slot 1 SYS_EnterFrontend<br/>(GAME.EMI)
    Title --> TitleScene: state 4,<br/>Title_StartSelectedGame
    TitleScene: Title scene (scenario 16) under the title
    TitleScene --> StartMenu: Start with the popup open,<br/>Title_Leave
    StartMenu: Start menu (Game_UpdateCampMenu)
    StartMenu --> NewGame: substate 2
    StartMenu --> LoadGame: substate 3
    NewGame --> Field: Scene_Start(0),<br/>Game_UpdateMain
    LoadGame --> Field: Game_UpdateMain,<br/>Game_NewGame
```

The field then reaches the other phases by request code. Four of them return to the field:

```mermaid
flowchart TD
    Field["Field"] <-->|"index 1"| Menu["Menu"]
    Field <-->|"index 2"| Message["Message"]
    Field <-->|"index 4"| CameraLook["CameraLook"]
    Field <-->|"index 9"| FieldPause["FieldPause"]
    Field -->|"index 5,<br/>area change"| Field
```

Battle and the ending leave the field differently. Defeat and the ending return to the first load:

```mermaid
flowchart TD
    Field["Field"] -->|"index 3"| Battle["Battle"]
    Battle -->|"victory"| Field
    Battle -->|"defeat"| GameOver["GameOver"]
    Field -->|"scena15 to scena19"| Ending["Ending"]
    GameOver -->|"SYS_ThreadReplace<br/>SYS_StartFrontend"| FirstLoad["First load"]
    Ending -->|"SYS_ThreadReplace<br/>SYS_StartFrontend"| FirstLoad
```

The title thread on slot 1 steps through eight states (`g_UITitleState`). States 0 to 3 load `DEMO`, start music cue `0x8D` and fade the title in. State 2 waits 360 ticks and state 3 waits 900 more. Pressing Start below state 3 jumps to state 2 with the timer at 1.

:::note
State 4 is `Title_StartSelectedGame (emi/etc/game/01@0x801D0E54)`. It starts no selection. It clears the actors, zeroes `g_PlayClock`, calls `Scene_Start(16)` and registers `Game_UpdateMain` in slot 0, so the title scene runs in the game's own loop underneath the title.
:::

States 5 and 6 draw the choice prompt. The scenario 16 code raises the popup request, and Start with that popup open sets state 7, `Title_Leave (emi/etc/game/01@0x801D1000)`, which registers the start-menu loop in slot 0 and ends the title thread. The start menu loads the `START` overlay and offers New Game or Load Game. Both end in `SYS_ThreadReplace(Game_UpdateMain)`. The main loop starts in entry state 0, which asks for the saved area, and walks through entry state 1 (load the area) into entry state 2 (the field).

`Menu_StartNewGame (emi/etc/start/08@0x801E2584)` finishes a countdown, calls `Scene_Start(0)` to load the first scenario, and installs `Game_UpdateMain`. The first scenario then selects the first area. Where name entry runs is `[unknown]`. Load Game scans both card ports for a save, restores eight characters with `Char_RebuildStats`, and installs `Game_UpdateMain`; `Game_NewGame` then re-enters the saved area from the saved seed and position ([saving](../saving/)).

## The entry-state machine

`Game_UpdateMain (emi/etc/game/00@0x80197068)` runs in slot 0. It zeroes `g_GameMode (exe/slus_004_22@0x80143B90)` and the substate, resets the panel tasks, and then repeats forever: call `g_GameModeHandlers[g_GameMode]()`, call `Game_UpdateClock` (the play clock and timers), and `SYS_ThreadWait(1)`. The play clock does not advance while `g_GameRequest` is 9. The substate `g_GameEntrySubstate (exe/slus_004_22@0x80143B92)` selects a handler inside the states that own a sub-table. `g_GameModeHandlers` holds 12 entries at `0x801C7B14`.

|Entry state|Function|What it does|
|-:|-|-|
|0|`Game_NewGame (emi/etc/game/00@0x801970EC)`|clears the draw flags, sets `g_GameAreaId` to `0xFFFF`, requests the saved area with `Game_RequestAreaChange`, goes to 1|
|1|`Game_UpdateAreaLoad (emi/etc/game/00@0x801971E8)`|loads the area through `Game_EnterArea`, applies the load flags, starts a screen effect, clears `g_GameRequest`, goes to 2|
|2|`Game_UpdateField (emi/etc/game/00@0x80197378)`|the field: `Game_ScenarioUpdate`, then the per-frame update `Area_RunFrame`, then dispatch on `g_GameRequest`|
|3|`Game_MenuUpdate (emi/etc/game/00@0x801975E4)`|menu: streams `STATUS`, runs the menu panels, returns to the field|
|4|`Game_MessageUpdate`|waits for the message window to close, then returns to 2|
|5|`Game_UpdateBattle (emi/etc/game/00@0x80197A24)`|battle: runs the eight functions of `g_GameBattleStepHandlers`|
|6|`Game_CameraLookUpdate`|camera look mode (D-pad orbit); back to 2 when the camera is restored|
|7|`Game_ShopUpdate (emi/etc/game/00@0x80198234)`|runs `g_GameShopStepHandlers[substate]`; substate 0 streams `SHOP`, or returns to 2 at once for a shop actor of type 9|
|8|`Game_FishingUpdate (emi/etc/game/00@0x801984AC)`|runs `g_GameFishingStepHandlers[substate]`; entered from state 1 when `g_GameRequestFlags` bit 3 is set|
|9|`Game_AbilityMenuUpdate (emi/etc/game/00@0x80198744)`|3-handler table `g_MenuAbilityOpen`: streams `BATE`, an equipment screen and a stat tally for character record 7|
|10|`Game_ShisuUpdate (emi/etc/game/00@0x80198904)`|3-handler table `g_GameShisuStepHandlers`: streams `SHISU`, an item minigame that scores the items used and ranks the score 0 to 5|
|11|`Game_SceneCameraUpdate (emi/etc/game/00@0x80198AC4)`|3-handler table `g_GameSceneCameraStepHandlers`: scene dispatch with camera control, camera reset, back to 2|

The field is state 2. World map, cutscenes, bosses and the fairy village have no entry state of their own; they run as area and scenario code inside it. Fishing sets state 8.

### The request code

Field code writes a request code to `g_GameRequest (exe/slus_004_22@0x80143BB0)`, a byte, and never sets `g_GameMode` directly. State 2 reads the code after the per-frame update and makes the transition.

|Code|Set by|State 2 then|
|-:|-|-|
|0|idle; many handlers reset it|does nothing|
|1|`Game_MenuRequest` and one area handler; the menu-open request `[inferred]`|starts effect 2, goes to state 3 (menu)|
|2|`Message_*` and the scenario, area, `commu`, `sisyou` and fairy handlers, about a dozen|goes to state 4 (message window wait)|
|3|`Game_BattleGatherWait`|zeroes the battle mode, step and sub-step, adds 1 to `g_BattleCount`, goes to state 5|
|4|`Game_CameraLookRequest`, when a button is held and `g_GameFlags & 0x2000` is clear|goes to state 6 (camera look)|
|5|`Game_RequestAreaChange (emi/etc/game/00@0x8019FA28)` and five other field handlers|area change: sets the entry flag, fades the music if the selection changes, starts `g_GameEntryMode`, goes to state 1|
|6|`Party_MemberJoin`, on party overflow|goes to state 7, the shop state by its name `[inferred]`|
|7|`scena06`: `Scene_BeydTrainingRun` (three stores) and `Scene_RunBeydSparring` (two stores)|goes to state 9, the `BATE` screen ([screens](../screens/#bate-and-shisu-entry-states-9-and-10))|
|8|`scena11`: `Scene_RunParchShisu`, two stores|goes to state 10, the `SHISU` screen ([screens](../screens/#bate-and-shisu-entry-states-9-and-10))|
|9|`Game_SceneCameraRequest`, when Start is pressed and `g_GameRequestFlags & 0x69` is clear; `Area_SceneCameraUpdate` in the executable|goes to state 11; Start-in-field is `[inferred]`|

`Game_RequestAreaChange` stores the seed, position and type in `0x80143F10..0x80143F1C`, calls `Area_PickEntryRequestType` and `Area_SelectEntryMusic`, and sets code 5. `g_GameEntryMode (exe/slus_004_22@0x80143F1E)` is the effect index that state 1 starts: 10 when the load flags have bit 0 set (the world map), 20 for area `0xBD`, otherwise 0.

### Screen effects

`UI_ModeSet(m)` starts a transition effect in slot 2 and does nothing while one is running ([scheduler](../../concepts/scheduler/#local-ui-modes)). Phase code calls it at a boundary and waits for `g_UIWindowEffectBusy` to clear. The effect table has 21 entries: full-screen tints, fades, zooms and camera-angle wipes. The look of each number is `[inferred]` from the call sites:

|Call|Where|Meaning|
|-|-|-|
|`UI_ModeSet(0)`|title, start menu, end of New Game|leave-screen effect|
|`UI_ModeSet(2)`|entry state 2, code 1|menu-open effect|
|`UI_ModeSet(3)`|`Game_MenuLoad`, after `STATUS` streams|menu entry|
|`UI_ModeSet(4)`|`Title_WaitInput (emi/etc/game/01@0x801D0F00)`|choice-confirm effect|
|`UI_ModeSet(g_GameEntryMode)`|area reload|field entry (read)|
|`UI_ModeSet(0x13)`|`Battle_StartGameOver (emi/battle/batl_ovr/00@0x801EEC40)`|game over|

## Phase reference

The executable and the resident program `emi/etc/game/00` are in RAM in every phase. The table lists what each phase adds. Scene window `0x801D0C00` holds one overlay at a time; area program `0x801F2C00`; scenario controller `0x801F6C00`; `BMAGIC`, `BATL_END` and `BATL_OVR` code `0x801EEC00`.

|Phase|Entered when|Code and overlay|Leaves by|
|-|-|-|-|
|Boot|console reset|`SYS_Main`, `SYS_InitRuntime`; no overlay|`SYS_StartLogo`|
|Logo|end of init|`SYS_StartLogo`, `SYS_LoadExe`; `exe/logo` at `0x801CE000`|`Exec` returns; `SYS_Main` registers `SYS_StartFrontend`|
|First load|after the logo; soft reset; game over; some endings|`SYS_StartFrontend`; `FIRST`|`SYS_ThreadRegister(1, SYS_EnterFrontend)`, `SYS_ThreadExit`|
|Title|`SYS_EnterFrontend` streams `GAME` and calls `Title_Update`|`Title_Update`, `Title_UpdateStartButton (emi/etc/game/01@0x801D104C)`; `game/01` at `0x801D0C00`, `DEMO`|state 4 starts the title scene; Start with the popup open leaves to the start menu|
|Title scene|title state 4, `Title_StartSelectedGame`|`Scene_Start(16)`, `scena16` at `0x801F6C00`, `Game_UpdateMain` in slot 0|runs until `Title_Leave` replaces slot 0|
|Start menu|`Title_Leave (emi/etc/game/01@0x801D1000)`|`Game_UpdateCampMenu`, `Game_LoadCampMenu`; `START` entry 8 (`emi/etc/start/08`) at `0x801D0C00`|New Game or Load Game, by `g_GameEntrySubstate` 2 or 3|
|New game|menu choice `D_801ED7EC != 0`|`Menu_UpdateCamp`, `g_MenuCampStepHandlers`, `Menu_StartNewGame`; `start/08`, then `scena00`|the field, first scenario|
|Load game|menu choice `D_801ED7EC == 0` and a save found on either port|`Menu_UpdateLoadGame` (card probe and read), `Menu_ExitCamp (emi/etc/start/08@0x801E62A8)`|`Game_NewGame` re-enters the saved area|
|Field|entry state 1 finished|state 2, `Area_RunFrame`, `Game_ScenarioUpdate`; the area program, a character-sprites container and the scenario controller|`g_GameRequest` codes 1 to 9|
|World map|load flag bit 0 (`g_GameRequestFlags & 1`)|state 1 sets `g_GameEntryMode` to 10; world map logic runs as area code (`emi/world*`) `[inferred]`|area change (code 5)|
|Cutscene|a scenario entry or area script sets a request, or scenario updates run|`Game_ScenarioUpdate`, `Game_UpdateScene`; `scenaNN` at `0x801F6C00`, effect overlays `SCE10EFF`, `SCE15EF0` to `SCE15EF3` at `0x801D0C00`|message wait (code 2); area change|
|Battle|code 3 from `Game_BattleGatherWait`|state 5, `g_GameBattleStepHandlers`; step 5 is `Battle_Update`; `BATTLE` or `BATTLE2` or an encounter slot, `BPLU` and `BPLD`|victory: steps 6 and 7 restore the field; defeat: game over|
|Boss|an encounter with a boss entry in `D_801EB298` of `battle/03`|the battle chain, with a boss module at `0x800C1800`|as Battle `[inferred]`|
|Menu|code 1|state 3: `Game_MenuLoad` streams `STATUS`; `Game_MenuUpdateFrame`, `UI_PanelUpdateTasks`|`Game_MenuReturn` re-streams the character sprites, re-enters the area, goes to 2|
|Game over|defeat: `g_BattleResult & 1` and `g_BattleEncounter == 0`|`Battle_LoadEndOverlay (emi/battle/battle/03@0x801D6A14)` picks `BATL_OVR`; `Battle_UpdateGameOver (emi/battle/batl_ovr/00@0x801EF0A8)`|`SND_Exit`, `SYS_ThreadReplace(SYS_StartFrontend)`: first load, then title|
|Ending|scenarios 15 to 19|`scena17` runs the ending flyover, credits (`ENDKANJI`, `0x260`), epilogue and clear-save menu (`SHOP`, `0x266`)|`Scene_EndingStartFrontend` (`SYS_ThreadReplace(SYS_StartFrontend)`) returns to first load and title|
|Shop, master, fishing, fairy village|not traced as phases|`SHOP` (`0x266`) and `SISYOU` (`0x267`) exist as overlays; fishing is entry state 8 with code in `emi/world00/area030`; the fairy village loads `COMMU00` (`0x258`)|not traced `[unknown]` for entry; flags are read|

## Story progression

`Scene_Start(n)` sets `g_ScenarioState.scenario_id`, clears that scenario's flag word and calls `Scene_LoadOverlay`, which streams the scenario overlay ([loading](../../concepts/loading/#scenario)). When the loader is ready, `Game_ScenarioUpdate` calls `g_ScenarioHandlers[n]->entry_00` and `Game_UpdateScene` runs the scene states.

The progression step lives in the area loader. `Game_EnterArea` checks `g_ScenarioState.flags_01 & 0x80`. When it is set, the loader adds 1 to `scenario_id`, with a result of 16 becoming 17, and calls `Scene_Start`. `Scene_RequestChapterAdvance (emi/etc/game/00@0x801A78F8)` sets that bit. Its callers include `scena00/00`, after `Game_RequestAreaChange(9, 0x570000, 0x40000, 7)`, and, in assembly, `scena08`, `scena10` and `scena15`. Which chapter each scenario is, is `[unknown]` here; see [scenario](../scenario/).

There are 20 scenario overlays, `SCENA00` to `SCENA19`. Scenario 16 is the title scene, and the counter skips it. Extra overlays: `scena07` loads `A085SE2` (`0x254`), `scena08` loads `A108SE2` (`0x255`), `scena10` loads `SCE10EFF` (`0x290`), `scena15` loads `0x291` to `0x294`, `scena17` loads `ENDKANJI` and `SHOP`. XA audio starts from `scena01`, `scena08`, `scena12`, `scena14`, `commu00`, `shop` and two area overlays. No MDEC or STR call exists outside `LOGO.EXE`, so no other video plays. Whether the scenario number is saved: [saving](../saving/).

## Data and limits

Executable work variables that carry the phase state ([memory](../../concepts/memory/#the-map)). The resident game program reads and writes them.

|Symbol|Address|Type|Meaning|
|-|-|-|-|
|`g_GameMode`|`exe/slus_004_22@0x80143B90`|u16|index into `g_GameModeHandlers` (12 entries)|
|`g_GameEntrySubstate`|`exe/slus_004_22@0x80143B92`|u16|handler index inside states with sub-tables; also the New or Load choice (2 or 3)|
|`g_GameRequest`|`exe/slus_004_22@0x80143BB0`|u8|request code 0 to 9|
|`g_GameEntryMode`|`exe/slus_004_22@0x80143F1E`|u8|field-entry effect index passed to `UI_ModeSet`|
|`g_GameRequestFlags`|`exe/slus_004_22@0x80143F02`|u8|area load flags: bit 0 world map, `0x08` fishing, `0x10` fairy village; `0x20` and `0x40` are also tested `[unknown]`|
|`g_UIModeLocal`|`exe/slus_004_22@0x80143C90`|u8|current transition effect index|
|`g_UIWindowEffectBusy`|`exe/slus_004_22@0x80143C40`|u8|nonzero while an effect runs; blocks `UI_ModeSet`|
|`g_ScenarioState`|`exe/slus_004_22@0x80146870`|`ScenarioState`|`scenario_id`, `flags_01`, `mode`, `staged_actor_slot`, `step`, `sub_step`, `timer`, `last_encounter_steps`|
|`g_GameAreaId`|`exe/slus_004_22@0x80143F00`|u16|current area; `0xFFFF` forces a reload|

## Open questions

|Question|What would settle it|
|-|-|
|The menu trigger for code 1 and Start-in-field for code 9|Read the callers of `Game_MenuRequest` and `Game_SceneCameraRequest`|
|Where name entry runs|Read the `g_MenuCampStepHandlers` tables `g_MenuConfigOpenStepHandlers`, `g_MenuConfigCloseStepHandlers` and `D_801ED138`|
|Entry paths of the shop, master, fishing and the fairy village|Callers of `EMI_ArchiveLoad` with `0x266`, `0x267`, `0x258` and the area flags|
|World map code|Read the world area overlays that load flag bit 0 selects|
|Boss entry|Read the callback table `D_801EB298` of `battle/03` and its callers|

Note: `BATL_END` exits back to the field via `Battle_GrantQueuedItems` setting `g_BattleStep = 4` (`g_BattleResultWriteBackSubStepHandlers`, where `Battle_WriteBackParty` advances `g_GameEntrySubstate` through 6 and 7 back to `g_GameMode = 2`). `scena16` runs the title intro sequence (`AREA_ID_DAUNA_MINE_INTRO`, `AREA_ID_DAUNA_MINE_WORKER`, `AREA_ID_TITLE_INTRO`); `scena17` runs the ending flyover, credits (`ENDKANJI`), epilogue and clear-save menu before calling `Scene_EndingStartFrontend` (`SYS_ThreadReplace(SYS_StartFrontend)`).

## Sources and confidence

- **Confidence:** medium. The entry states, the request codes and the title path are read in the code, but several codes and states have no known writer, and the phases of the world map, the boss, the shop and fishing are `[inferred]` or `[unknown]`.
- **Evidence:** the code of `Game_UpdateMain`, the 12 handlers of `g_GameModeHandlers`, `Game_RequestAreaChange`, `Game_EnterArea`, `Scene_Start`, the stores to `g_GameRequest` in `Scene_BeydTrainingRun`, `Scene_RunBeydSparring` and `Scene_RunParchShisu` (no other program on the disc stores 7 or 8 there), the step tables of `BATE` and `SHISU`, the title, start-menu, `scena16` and `scena17` overlays, and the `UI_ModeSet` and `SYS_ThreadReplace` call sites.

## Related

- [Scheduler and tasks](../../concepts/scheduler/): the callback slots that hold each mode.
- [Boot](../boot/): how the title starts on slot 1.
- [Scenario engine](../scenario/): the scenario overlays and the story state.
- [Areas and the field](../areas/): the field handlers that raise request codes.
- [Battle flow](../battle/): the battle chain that entry state 5 runs.
- [Screens](../screens/): the full-screen modes that `g_GameModeHandlers` selects.
