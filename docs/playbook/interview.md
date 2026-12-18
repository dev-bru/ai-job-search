# Interviews and skill gaps

`/interview` builds a prep pack for a company. This page covers what we added to it.

## Coding rounds

Open [`dsa-practice.html`](dsa-practice.html) in your browser. GitHub only shows its code, so open it from your copy of the repo. It has:

- 16 common patterns, with step-through animations for 15 of them
- how to approach each problem, how to improve it, and "why this, not that" questions
- pseudocode and Python for every solution
- a four-day LeetCode list with tick boxes, and a 30-minute mock round

Your ticks are saved in that browser only.

How to run the hour:

1. Repeat the problem back and ask about input size and edge cases.
2. Work a small example by hand.
3. Say the simple solution and its cost first.
4. Find what makes it slow, then improve it and say why it's better.
5. Write clean code, talking as you go.
6. Test it on your example and one edge case, then state the time and space used.

With only a few days left, go deep on the common patterns and leave the rare ones. On the last day, only redo problems that beat you.

Candidate reviews can tell you a company's format and topics. They're anonymous and often old, so use them to choose what to practise, not to predict the questions.

Don't use an assistant during a live assessment or interview unless the company allows it.

## Logistics

- Confirm the time, time zone and link by email. If the round moves, ask for an updated invite.
- Save the posting before the interview. It can be taken down.
- Reread the exact resume you sent. Expect questions on every line.

## Skill-gap log

Keep one line for each job you apply to or narrowly miss. After a month it shows which skills keep coming up, which beats guessing what to learn next.

Save it as `documents/knowledge_gaps/gap_log.jsonl`, which is gitignored:

```json
{"date": "2026-01-15", "company": "Acme", "role": "Backend Engineer", "years": "3+", "required": ["Python", "Kafka"], "missing": ["Kafka"], "note": "Strong match apart from streaming"}
```

Don't let the log change your resume. A gap belongs on the resume once you've closed it. `/upskill` can turn repeated gaps into a learning plan.
