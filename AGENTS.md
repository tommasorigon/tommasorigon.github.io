# AGENTS.md

Repository-level instructions for coding agents (Codex and others) working on this project.
Read and follow this file before inspecting or changing the project. When a task touches
content, also inspect the relevant `.qmd` source and its nearby assets before editing.
Keep changes focused on source files; do not edit generated `docs/` files or local
cache/state directories unless the user explicitly asks for generated output changes.

## What this is

Personal academic website for Tommaso Rigon (Associate Professor, Università di Milano-Bicocca), built with **Quarto** and hosted on GitHub Pages from the `docs/` output directory.

## Build commands

```bash
# Render file by file (this is the working workflow)
quarto render index.qmd
quarto render post/<name>/<name>.qmd
# If that fails: rm -rf .quarto/_freeze/index && quarto render index.qmd

# Preview with live reload
quarto preview

# Full project render: works, as long as no format other than html is declared in
# _quarto.yml or in a directory-level _metadata.yml (bug seen in Quarto 1.7.x, not
# re-tested since; installed version is now 1.10.x. That setup makes the
# render end with a misleading "rename '<file>.html' -> 'docs/.../<file>.html'" NotFound
# and leaves stray .html files and site_libs/ in the root). RevealJS defaults therefore
# live in post/revealjs-defaults.yml, included by each deck via `metadata-files`.
# A failing chunk in any file aborts the run with the same rename error; the real
# error is higher up in the output.
```

The output directory is `docs/`. Never delete it manually; doing so breaks the rename step in incremental builds.

Generated and local-only directories include `.quarto/`, `.Rproj.user/`, knitr `*_cache/`
folders, `.RData`, and other editor/cache state. They are not source material and should
be ignored during project analysis. PDFs, fonts, and other binary assets should be
inspected only when relevant to the requested change.

## Project structure

**Source pages** (root `.qmd` files → compiled to `docs/`):
- `index.qmd` — home, bio, news/awards
- `papers.qmd` — full publication list
- `bio.qmd` — academic positions and education
- `teaching.qmd` — courses and seminar slides
- `tesi.qmd` — thesis information and register of ongoing and completed theses (Italian)
- `post.qmd` — auto-listing of blog posts (reads `post/` directory)

**Blog posts** (`post/<name>/`): each subdirectory is a self-contained post. Seminar/talk posts use a dual-format pattern: one `.qmd` produces both an HTML notebook and a RevealJS slide deck via:
```yaml
format:
  html:
    ...
  revealjs:
    output-file: <name>_slides.html
```
These posts also include `biblio.bib` and an `img/` folder. Posts marked `draft: true`
render an empty HTML notebook, but their `_slides.html` deck is still published in full.

**Static assets:**
- `files/cv_Rigon.pdf` + `files/cv_Rigon.tex` — CV (LaTeX source included)
- `files/papers/` — thesis PDFs of past students
- `files/slides/` — older seminar slide PDFs
- `files/template_tesi.zip` + `files/template_tesi/` — LaTeX thesis template for students
- `fonts/` — Latin Modern web fonts (LM Roman, LM Mono, LM Sans)
- `images/` — profile photo and logos

## Thesis register

- Maintain the Italian register in `data/tesi.csv` (UTF-8). Use one row per thesis.
  A student returning for another degree gets a separate row. Keep compound surnames
  in `last_name`. Leave unknown values empty and keep private notes out of the public CSV.
- Use `Triennale`, `Magistrale` or `Dottorato` for `degree`. Use the academic year
  (`2026/2027`) for degrees and the calendar year for doctorates. For an ongoing thesis,
  set `status` to `In corso` and leave `placement` empty. On graduation, update the same
  row to `Conclusa`, confirm the year and record the next position when known.
- Use `website` for the student's page and `thesis` and `slides` for public URLs or
  project-relative paths such as `files/papers/...`.
- For visits, fill in `institution` (used by the abroad filter), `location`, `host`
  and `host_url`. Verify academic profiles. Separate multiple names and their URLs
  with `|` in matching order. Reserve `degree_institution` for the awarding institution.
- Quarto renders and sorts the table in `tesi.qmd`. `assets/tesi.js` filters that HTML.
  After CSV changes, run `quarto render tesi.qmd` and check the affected rows, links,
  counts and filters. Keep the table readable without JavaScript.

## Configuration

`_quarto.yml` defines:
- Output dir: `docs/`
- HTML theme: `simplex` + `template.css` (custom CSS with `.blue`, `.orange`, `.darkred` span classes used throughout)
- RevealJS slide defaults (logo `images/logoB.png`, footer linking to homepage, theme) are in `post/revealjs-defaults.yml` (included by each deck with `metadata-files: [../revealjs-defaults.yml]`), NOT in `_quarto.yml` (see build notes)
- Lua filter `remove-pause.lua` applied globally (strips `{.pause}` from slides)
- Math: KaTeX

## Formatting conventions

- Author name styling: `[Name]{.blue}` or `[Name]{.orange}` for collaborators
- Citations in `papers.qmd`: ordered lists under category headers (`[Preprints]{.blue}`, `[Articles in refereed journals]{.blue}`, etc.)
- Dunson's name is always formatted as `Dunson, D. B.` (comma after surname, space between initials)
- Section headings use `{.central}` class: `## Section title {.central}`
- Comments in `.qmd` files use standard HTML `<!-- -->` to hide outdated content rather than deleting it

## Change and verification workflow

- Preserve existing user changes and check `git status` before editing.
- Prefer the smallest source-only change that satisfies the request.
- For content changes, render the affected page with `quarto render <file>.qmd` when
  Quarto is available, then inspect the resulting diff and status.
- If a full render is needed, follow the build notes above and keep generated output
  consistent with the repository's normal workflow.
- Report any render or dependency limitation clearly instead of modifying generated
  files by hand.
- Do not commit or push unless asked. Pushing uses HTTPS with credentials stored in the
  macOS keychain (or GitHub Desktop).
