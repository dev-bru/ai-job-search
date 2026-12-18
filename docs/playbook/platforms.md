# Job platforms

Notes from late 2026. Sites change their limits often, so treat the numbers as a starting point. Indian sites are in [india.md](india.md).

## Where to look

| Platform | Good for | Watch out for |
|---|---|---|
| LinkedIn | Widest range, and you can find the people behind a job | Many reposts. Free accounts get only a few connection requests with a note each month (about 3 when we hit the limit) |
| Company career pages | The real posting, often with more detail than the copy on a job board | Slower: each site has its own form and often its own account |
| Wellfound | Startups, remote roles, pay often shown | Some postings are old. Check that the company is still hiring |
| Y Combinator's Work at a Startup | Writing straight to a founder | Limit of 5 applications a week when we used it |
| Himalayas | Remote roles | Check which countries "remote" covers |
| freehire.me | Searching several markets from the command line | Aggregated listings. Open the original before you apply |
| Indeed alerts | Passive discovery by email | Few strong matches for the effort |
| Google Forms, email | Small companies | Check the company is real before you share personal details |

This fork includes command-line search tools for LinkedIn, freehire and four Danish job boards. `/scrape` runs them, and `/add-portal` helps you add another public site. Sites that need a login don't fit that tool. For those, use [browser-assist.md](browser-assist.md).

## Application systems behind career pages

| System | What to check |
|---|---|
| Workday | Usually a separate account per employer. It fills in your work history by reading the resume, and gets dates and titles wrong |
| Greenhouse, Lever, Ashby | Short forms. Custom questions at the end matter most |
| Keka, Zoho Recruit | Check the phone country code, which can default to the wrong country |
| LinkedIn Easy Apply | It reuses your last resume and old answers. Check both every time |

## Things that cost us time

- **Titles mislead.** Read the whole posting. The years asked, night shifts, contract terms and on-site city are often in the last paragraph.
- **Recruiter listings hide the employer.** Find the real company before you spend time on a tailored resume.
- **Postings expire.** Open the link again right before you apply.
- **The same job appears on several sites.** Apply once, on the company's own page if it has one.
- **Search results can come back without a link.** freehire sometimes returns an empty `url`. Use the job's `id` to tell results apart, and open `https://freehire.me/jobs/<id>`.
- **Sending requests too fast fails.** When detail pages start failing, slow down and retry a few at a time.
- **Weekly limits are limits.** Pick your best five and queue the rest. Don't open a second account.
