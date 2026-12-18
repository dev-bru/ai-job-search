# Job dashboard

A local page that shows every job you've found, how well it fits, the pay band and what to watch for. It keeps the history of every search. Nothing is uploaded, and the page only reads your data.

Open `dashboard/index.html` in your browser. Until you record a search, it shows made-up sample jobs.

`/html-report` is different: it reports on applications you've already sent. This dashboard helps you decide what to apply to next.

## Record a search

Ask your assistant to write the run file after a `/scrape`, or write it yourself:

```json
{
  "started_at": "2026-01-15",
  "mode": "weekly search",
  "portals": ["linkedin-search"],
  "queries": ["python backend"],
  "jobs": [
    {
      "key": "acme_backend-engineer",
      "title": "Backend Engineer",
      "company": "Acme",
      "url": "https://example.com/jobs/1",
      "location": "Remote",
      "portal": "linkedin-search",
      "source": "cli",
      "posted_date": "2026-01-12",
      "fit": "high",
      "band": "A",
      "band_basis": "estimated, pay not posted",
      "experience_asked": "2+ years",
      "highlights": ["Same stack"],
      "watchouts": ["Office twice a week"],
      "company_notes": "Around 80 people"
    }
  ]
}
```

```bash
python tools/jobs_db.py record-run run.json
python tools/jobs_db.py set-status acme_backend-engineer applied --note "Sent on the company site"
python tools/jobs_db.py list --fit high --status new
```

Then reload the page. Once you've marked a job as applied, rejected or dismissed, later searches won't change its status.

Prompt to start with:

> Record this search with `tools/jobs_db.py`. Include every job you read in full. Set `band_basis` to "stated in posting" or "estimated, pay not posted", and never show an estimate as a fact.

## Set your own pay bands

Edit `dashboard/bands.js`. Band A is your target, B is a stretch and C is the lowest you would accept:

```js
window.JOB_BANDS = { A: "Target", B: "Stretch", C: "Floor" };
```

The text is yours to choose, such as `"60-75k EUR"`. A job can also use `"A/B"` when its range covers both.

## Where the data lives

| File | Contents |
|---|---|
| `.claude/skills/job-scraper/job_scraper/jobs.db` | The database |
| `.claude/skills/job-scraper/job_scraper/runs/` | A copy of every run file |
| `dashboard/data.js` | What the page reads, rebuilt after each change |

All three are gitignored. Delete them to start again.
