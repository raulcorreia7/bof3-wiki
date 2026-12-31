# Contributing

All contributions follow the [code of conduct](CODE_OF_CONDUCT.md) and are under the repository's [MITNC-1.0 license](LICENSE).

The wiki states facts about *Breath of Fire III* (US, PlayStation): file formats, memory layouts, and runtime behavior. Every change needs evidence: a game address, bytes, or a source from [sources](src/content/docs/appendix/sources.md). Never add game data, disc images, extracted assets, or game text. Dump your own Redump-verified US disc to verify claims.

Automated gates (`tools/check_pages.py`, `tools/check_diagrams.ts`, `tools/check_links.sh`) enforce page structure, front matter, heading order, layout table columns, callout limits, code fences, hex case, Mermaid styling/contrast, and links. This guide covers editorial judgment that scripts do not check.

## Record layouts

- Use `u8`, `s8`, `u16`, `s16`, `u32`, `s32`, `T[N]`, `T*`, `s32 (16.16)`, or a record name in the `Type` column. Tag unconfirmed types with `[inferred]`.
- When a record has a struct in [bof3-decomp](https://github.com/raulcorreia7/bof3-decomp), place a `c` block after its table using the header's names, offset comments (`/* 0x98 */`), and gaps as `u8 unk_XX[N];`, followed by a `Source:` link to the header.
- The decompilation header is the source for names and members. When a page and header disagree, check the reader's code: fix the page if it is wrong, or report the mismatch to `bof3-decomp`.

## Confidence

|Level|Meaning|
|-|-|
|`high`|Every field and rule was read in the game's code or data and checked on every instance.|
|`medium`|The structure and main fields are established; some fields or instances are not.|
|`low`|Most of the page is `[inferred]` or from a community source the game does not show.|

An untagged claim is read directly from the game. `[inferred]` marks a deduced lead and `[unknown]` marks an unestablished claim ([notation](src/content/docs/concepts/notation.md#evidence-tags)).

## Diagrams

Use Mermaid only for flow or structure that prose shows poorly, with short node labels. In sequence diagrams, break long participant names or messages with `<br/>` at ~20 characters instead of relying on auto-wrapping, and show a repeated self-call as one message rather than a `loop` frame. In flowcharts with subgraphs, use `LR` when edges would cross a subgraph title.

## Where a fact lives

Each fact has one page; other pages link to it instead of copying it.

|Fact|Page that owns it|
|-|-|
|Number, type, offset, and citation notation|[Notation and conventions](src/content/docs/concepts/notation.md)|
|Meaning of a term|[Glossary](src/content/docs/appendix/glossary.md)|
|Release and disc image described|[Game version](src/content/docs/appendix/version.md)|
|Byte layout of a file format|The page in `formats/` for that file|
|Row layout, count, and stride of a RAM table|The page in `data/` for that table|
|Runtime behavior and order|The page in `systems/` or `concepts/` for that part|
|Step-by-step modification|The page in `guides/`, linking to each fact's owner|
|Unanswered question|`Open questions` on the owning page and [open questions](src/content/docs/appendix/open-questions.md)|
|Evidence and citations|[Sources](src/content/docs/appendix/sources.md) and the page's `Evidence` bullet|

## Add or change a fact

1. Find the owning page in the table above (search first: `grep -rn "0x80195800" src/content/docs`).
2. Update that page only; replace duplicate copies elsewhere with links.
3. Update `Sources and confidence` with the evidence and confidence level.
4. Keep `Open questions` in sync with [open questions](src/content/docs/appendix/open-questions.md), update [coverage](src/content/docs/appendix/coverage.md) when disc coverage changes, and add new terms to the glossary once.
5. To add a page, list its slug in `nav.json` and link it from a related page. When renaming a heading, update links to its old slug.

## Writing rules

- Lead with the fact in short sentences; use the glossary's term for each concept.
- Write sizes, counts, and strides in decimal ([notation](src/content/docs/concepts/notation.md)).
- Name functions as `Name (image@0xADDR)` (research labels, not names stored by the game).
- State what is known and mark the rest `[inferred]` or `[unknown]`.
- Use no em dashes, no en dashes, and no spaced double hyphens as dashes.
- Record any new image or art asset source URL and processing in [Image assets](docs/assets.md).

## Check and submit

Run `make check` (`npm run check`); CI runs the same gate. `tools/check_sources.py` is optional and checks `Source:` links against a local `bof3-decomp` checkout. Check edited pages at phone and desktop widths in both themes, keep branches focused, and include evidence in the pull request.

## Previewing changes and PR previews

Wiki page layout, diagram, screenshot, or image asset changes that need visual proof use the shared [bof3-previews](https://github.com/raulcorreia7/bof3-previews) workbench. Add media under `public/previews/` and describe the track in `public/previews/site.json` and `public/previews/catalog.json` (`schema: 1`, `share.summary`, `share.og`, and declarative `repro` steps). Preview changes stay pure data with zero code edits to the workbench. Link the live preview track and reproduction steps in the pull request, and never commit retail game data, private asset packs, local paths, or private repository or runner names.

## Release cadence

The wiki deploys Pages continuously. For versioned releases, accumulate user-visible changes and cut
substantial releases when a meaningful batch is ready; avoid one-change minor or patch releases
unless urgent (security, data loss, or a critical regression). Keep versions and changelogs coherent
per repository.

## Worktrees, branches, and engineering rules

- Work in your own topic branch and Git worktree (`git worktree add ../bof3-wiki-<topic> -b <topic>`),
  not in a shared checkout of `main` or `enhanced`.
- Retail game fixes belong in `bof3-decomp` `main` via pull request first, then sync into
  `enhanced` and the ports. Mods target Enhanced; pack sources are in `bof3-modpacks` and
  releases in `bof3-mods`.
- Keep content/data boundaries explicit, templates shallow and reusable, and sections small and
  cohesive. Model data changes explicitly, validate extension points, use simple domain-facing
  names without unnecessary `Bof3`/`BOF3_` prefixes, and test links and rendered output with
  small deterministic checks.
