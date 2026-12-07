# Contributing

All contributions follow the [code of conduct](CODE_OF_CONDUCT.md). Contributions are under the
repository's [MIT license](LICENSE).

The wiki states facts about *Breath of Fire III* (US, PlayStation): file formats, memory layouts and
runtime behavior. A change needs evidence: a game address, bytes, or a cited source from the
[sources page](src/content/docs/appendix/sources.md). Do not add game data, disc images, extracted
assets or game text. To check a claim yourself, dump your own US disc (Redump-verified CUE sheet and
BIN tracks).

Pages state game and format facts only: no tool output, progress reports or project history. The one
code form is the `c` struct block, and the one repository path is its `Source:` link
([Record layouts](#record-layouts)).

## Record layouts

- Every layout table has a `Type` column. Use `u8`, `s8`, `u16`, `s16`, `u32`, `s32`, `T[N]`, `T*`,
  `s32 (16.16)` or a record name. Tag a type that no reader confirms with `[inferred]`.
- A record that has a struct in the [decompilation](https://github.com/raulcorreia7/bof3-decomp) has a
  `c` block after its table. The block uses the header's struct and member names, gives each member an
  offset comment such as `/* 0x98 */`, writes gaps as `u8 unk_XX[N];` and stays within 30 lines. One line
  under the block links to the header, for example
  ``Source: [`include/battle/records.h`](https://github.com/raulcorreia7/bof3-decomp/blob/main/include/battle/records.h)``.
- The header is the source for names and members. When a page and a header differ on an offset, a width or
  a name, check the reader's code: if the page is wrong, fix the page; if the header is wrong, report the
  difference to the decompilation.
- `tools/check_pages.py` enforces the `Type` column.

## Page template

Every page has the same shape. [`tools/check_pages.py`](tools/check_pages.py) enforces the parts
that a script can check.

```markdown
---
title: "Page title"
description: "One sentence that states the fact the page establishes."
---

Summary paragraph. The first sentence is the fact that the page establishes.

## Facts, in sections named for the topic

Prose first, then tables.

|Offset|Size|Type|Name|Meaning|
|-:|-:|-|-|-|
|`0x00`|2|`u16`|`item_id`|the item this row gives|

## Open questions

Optional. One bullet per `[unknown]` claim, with what would settle it.

## Sources and confidence

- **Confidence:** high. Every layout was read in the code and checked on every instance.
- **Evidence:** the functions and archives that show the facts.

## Related

- [Page title](../../formats/emi/): why the reader goes there next.
```

|Part|Rule|
|-|-|
|Front matter|`title` in sentence case, unique across the wiki. `description` is one plain sentence of at most 240 characters.|
|Title|The front matter title is the page's H1. The body has no H1, and the sidebar shows the title.|
|Summary|One paragraph of two to four sentences, directly under the front matter. It states the fact, the scope and the page's limits.|
|Facts|H2 sections with unique headings, and no skipped levels. Lead with the fact. Put the table after the sentence that introduces it.|
|Layout tables|Columns in this order: `Offset`, `Size`, `Type`, `Name`, `Meaning`, then `Evidence`. Leave out a column that adds nothing.|
|Open questions|Optional. The question list lives here; [open questions](src/content/docs/appendix/open-questions.md) indexes it.|
|Sources and confidence|Required on concepts, systems, formats and data pages. `Confidence` is `high`, `medium` or `low`, then one clause of reason.|
|Related|Required last section on every page except the introduction and the appendix. Each link says why.|

Guides follow the same shape without `Sources and confidence`. Their sections are `Where the data is`,
`What to change`, `Limits and pitfalls`, `Check in the game` and `Related`. A guide links to the
page that owns each fact and does not restate it.

### Links

Link a page by its URL, relative to the page, with a trailing slash: `../../formats/emi/#header`
from `systems/boot.md`. A link to a file name (`emi.md`) is an error. A heading link uses the
heading's slug: lower case, spaces as hyphens, punctuation removed.

### Confidence

|Level|Meaning|
|-|-|
|`high`|Every field and rule was read in the game's code or data and checked on every instance.|
|`medium`|The structure and the main fields are established. Some fields or instances are not.|
|`low`|Most of the page is `[inferred]` or from a community source that the game does not show.|

Inside a page, an untagged claim is read directly from the game. `[inferred]` marks a deduced lead
and `[unknown]` marks a claim that is not established. The
[notation page](src/content/docs/concepts/notation.md#evidence-tags) defines both tags.

### Callouts

Use at most one or two callouts per page.

```markdown
:::note
Context that changes how the reader reads the facts.
:::

:::caution
A mistake that corrupts data, a save or a build of the game.
:::
```

### Diagrams

Use a Mermaid diagram only for flow or structure that prose shows badly. Give nodes short labels. Do
not set colors in the diagram: the theme colors it for light and dark.

In a sequence diagram, break a long participant name or message with `<br/>` at about 20
characters. Do not rely on automatic wrapping: it splits words with hyphens. Show a repeated
self-call as one message, not as a `loop` frame around it. In a flowchart with subgraphs, use `LR`
when edges would cross a subgraph title.

`npm run check` renders every diagram at 1440 and 390 pixels in both themes and fails on overlapping or clipped text, text under 12 px and contrast under 4.5:1. Set `CHROMIUM` to a Chrome or Chromium binary when Chrome is not installed.

## Where a fact lives

Each fact has one page. Other pages link to it and do not copy it.

|Fact|Page that owns it|
|-|-|
|Number, type, offset and citation notation|[Notation and conventions](src/content/docs/concepts/notation.md)|
|Meaning of a term|[Glossary](src/content/docs/appendix/glossary.md)|
|The release and disc image that pages describe|[Game version](src/content/docs/appendix/version.md)|
|Byte layout of a kind of file|The page in `formats/` for that file|
|Row layout, count and stride of a table in RAM|The page in `data/` for that table|
|What the game does at run time, and in what order|The page in `systems/` or `concepts/` for that part|
|A step to change something|The page in `guides/`, linking to the owner of each fact|
|An unanswered question|The `Open questions` section of the page that owns the topic|
|Where a claim comes from|[Sources](src/content/docs/appendix/sources.md) and the page's own `Evidence`|

## Add or change a fact

1. Find the owning page in the table above. Search for the value first:
   `grep -rn "0x80195800" src/content/docs`.
2. Change the fact on that page only. Replace every other copy with a link to the owner.
3. Update the page's `Sources and confidence`: add the evidence and adjust the confidence level.
4. If the change answers an open question, delete it from the page's `Open questions` section and
   from [open questions](src/content/docs/appendix/open-questions.md). If it adds one, add it to both.
5. If it changes how many bytes of the disc are understood, update the
   [coverage](src/content/docs/appendix/coverage.md) tables.
6. If the page needs a new term, add it to the glossary once and link it from the page.
7. Run the checks below.

To add a page, create it from the template, list its slug in `nav.json` in the right part, and link
it from a related page. To rename or move a page, add the old URL to `redirects.json` so that the
old URL keeps working. When you rename a heading, search for links to its old slug.

## Writing rules

- Lead with the fact, in short sentences. Use the glossary's term for each concept.
- Write hexadecimal with a `0x` prefix and upper-case digits. Write sizes, counts and strides in
  decimal. [Notation and conventions](src/content/docs/concepts/notation.md) has the full rules.
- Name a function as `Name (image@0xADDR)`. A name is a label from this research and not a name that
  the game stores.
- State what is known. Mark the rest `[inferred]` or `[unknown]`.

## Check and submit

Set up as in the [README](README.md#requirements) and run `npm run check`; CI runs the same gate. The build also validates links and writes the search index, `llms.txt`, the sitemap and a redirect page for every URL in `redirects.json`. `tools/check_sources.py` is optional: it needs a decompilation checkout and tests each `Source:` URL against `origin/main` (`--ref` picks another ref).

Check a page in a browser at phone and desktop width, in both themes. Keep each branch focused, name commits like `docs(formats): correct the EMI header size`, and give the evidence in the pull request.
