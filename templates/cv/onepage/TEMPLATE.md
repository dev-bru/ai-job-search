# Template: onepage

- **Type:** CV
- **Source extension:** .tex
- **Engine/toolchain:** lualatex
- **Page limit:** 1 page(s)
- **Fonts:** Arial (system font), or TeX Gyre Heros (ships with TeX Live and MiKTeX) when Arial is missing
- **Class/packages:** article, with fontspec, geometry, xcolor, enumitem, titlesec, hyperref

## Compile command

macOS and Linux shell:

    rm -f <file>.pdf && mkdir -p build && lualatex -interaction=nonstopmode -output-directory=build <file>.tex && mv build/<file>.pdf ./

Windows PowerShell:

    if (Test-Path '<file>.pdf') { Remove-Item '<file>.pdf' -ErrorAction Stop }
    New-Item -ItemType Directory -Path build -Force -ErrorAction Stop | Out-Null
    if (Test-Path 'build/<file>.pdf') { Remove-Item 'build/<file>.pdf' -ErrorAction Stop }
    lualatex -interaction=nonstopmode -output-directory=build '<file>.tex'
    if (-not $? -or $LASTEXITCODE -ne 0) { throw 'LaTeX compile failed' }
    Move-Item 'build/<file>.pdf' . -Force -ErrorAction Stop

## Style rules

- One column. Sections in this order: Experience, Skills, Education.
- Blue `1F4E8C` for the name and headings only.
- Job title with dates on one line, company and city on the next.
- Full-sentence bullets, one idea each, with one or two bold terms.
- Wording rules are in `docs/playbook/resume.md`.

## Known pitfalls

- If it runs past one page, cut the weakest bullet. Don't shrink the font or margins.
- Escape `&`, `%` and `#` in skills and company names.
