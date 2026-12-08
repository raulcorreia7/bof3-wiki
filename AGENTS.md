# Agent guidance

bof3-wiki is the documentation hub and specification site for *Breath of Fire III* (US, PlayStation):
player, modder and developer guides alongside file formats, data tables and game systems, built with
Astro Starlight. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you change a page. It defines the
page template, the confidence levels, the callouts and the rule that each fact lives on one page.

## Rules

- Reference specification pages (`concepts/`, `systems/`, `formats/`, `data/`) state game and format
  facts only: no tool output, progress or project history.
- Ecosystem and workflow guides live in `play/`, `modding/` and `developers/`.
- `nav.json` and `redirects.json` are edited by hand; nothing generates them.
- A page links by its site URL, so a file-path link checker reports those links as broken; they are
  not. `npm run check` ([checks](README.md#run)) enforces the page template and the link form.
- Keep game data, disc images and extracted assets out of the repository.

## Writing

Docs, comments, commit messages and pull requests follow the [project standard](https://github.com/raulcorreia7/bof3/blob/main/docs/standard.md#writing).
A comment is one line and only where a name cannot say it ([standard](https://github.com/raulcorreia7/bof3/blob/main/docs/standard.md#comments)).
