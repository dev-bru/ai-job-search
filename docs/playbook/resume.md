# Resume and wording

## Start from one master resume

Keep one approved resume with your strongest true claims, then tailor the bullets for each role. Our one-page layout is in [`templates/cv/onepage/`](../../templates/cv/onepage/). Turn it on with `/add-template --use onepage`. The default two-page layout still works.

Why this layout:

- One column, with standard headings and real text, so applicant tracking systems read it in the right order.
- Job title and company on separate lines, with the dates on the right.
- The line under your name answers a recruiter's first questions: role, years, when you can start, where you can work.
- Two pages are fine. If one page needs tiny text or chopped sentences, cut content or use two.

## Wording rules

1. **One idea per bullet, in a full sentence.** Say what you built, how, and what changed.
2. **Only numbers you can defend.** If you can't explain how it was measured, leave it out. Label load-test numbers as load tests.
3. **Be exact about your part.** "Designed", "built" and "contributed to" mean different things. Use the same verb for the same work in every document.
4. **Bold a few key terms.** One or two per bullet, and the few skills the posting asks for. If everything is bold, nothing is.
5. **No filler.** Cut "results-driven", "passionate about", "leveraged". Avoid long dashes and semicolons, which often make text read as machine-written.
6. **If you write a profile, keep it human.** Three or four plain lines about you. Put the numbers in the bullets.
7. **Skip generic AI-tool lines.** Mention daily use of an AI assistant only if the posting asks for it.
8. **Read it aloud.** If you wouldn't say it, rewrite it.

| Before | After |
|---|---|
| Leveraged cutting-edge technologies to spearhead a scalable payments platform. | Built a payments service that retries failed charges, so support no longer fixes them by hand. |
| Responsible for API performance improvements; worked with team. | Cut the search API's response time from 900 ms to 200 ms by adding an index and caching repeat queries. |
| Owned 40% of commits to the data pipeline. | Built the import step of the data pipeline, which loads partner files every night. |

The examples are made up. Use your own facts.

## Check the draft

```bash
python tools/voice_check.py cv/main_acme_backend.tex
python tools/verify_pdf.py cv/main_acme_backend.pdf --spaced-headings --no-pictograph-bullets --keywords keywords.txt
```

- `voice_check.py` flags filler phrases, long dashes and semicolons. It doesn't check facts.
- `--keywords` takes a file with one posting keyword per line, and lists which ones your PDF contains. If you don't have a skill, leave it missing.
- `--spaced-headings` and `--no-pictograph-bullets` catch headings and bullets that tracking systems misread.

Then let the reviewer step in `/apply` read it as a hiring manager. Don't skip it for short notes. That's where careless lines slip through.

## Roles that ask for more experience

A role asking for a year or so more than you have can be worth a try. State your real number, then point to the size of what you owned. Never round up, and never write "equivalent to N years". We skipped roles that asked for about twice our experience.

## Learning from rejections

When you have ten or more, put each posting next to the resume you sent and ask, in this order:

1. **Was it a fair target?** Check the years asked, must-have tools, and whether you would work in that city. For us this was the most common problem, and no resume edit fixes it.
2. **Did the resume show the match?** You may have the skill and not have said so, or not have said you would relocate.
3. **Was anything wrong or odd?** Look for an old job still marked "Present", claims that differ between versions, or lines that make your part sound small.

A rejection rarely comes with a reason, so these are likely causes and not proof. Fix the targeting first, then the resume.
