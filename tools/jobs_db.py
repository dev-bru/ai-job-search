#!/usr/bin/env python3
"""SQLite history of scrape runs + export for the local dashboard.

  python tools/jobs_db.py record-run RUN.json   store a scrape run (upserts jobs, links them to the run)
  python tools/jobs_db.py set-status KEY STATUS [--note TEXT]
  python tools/jobs_db.py list [--fit high] [--status new]
  python tools/jobs_db.py export                write dashboard/data.js from the database

State lives next to the scraper's seen_jobs.json (all gitignored). Stdlib only.

RUN.json: {"started_at": "YYYY-MM-DD", "mode": "...", "portals": [...], "queries": [...], "notes": "...",
           "jobs": [{"key", "title", "company", "url", "location", "portal", "source", "posted_date",
                     "fit", "band", "band_basis", "pay_text", "experience_asked", "status",
                     "highlights": [...], "watchouts": [...], "company_notes": "..."}]}
A copy of every RUN.json is kept in runs/ so a scrape is never lost even if the database is rebuilt.
"""
import argparse, json, shutil, sqlite3, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / ".claude" / "skills" / "job-scraper" / "job_scraper"
DB = STATE / "jobs.db"
RUNS = STATE / "runs"
OUT = ROOT / "dashboard" / "data.js"

# A status the user or assistant set after review is never overwritten by a later scrape.
PROTECTED = {"drafted", "applied", "interview", "offer", "rejected", "dismissed", "ranked"}
FIELDS = ["title", "company", "url", "location", "portal", "source", "posted_date", "fit", "band",
          "band_basis", "pay_text", "experience_asked", "company_notes", "score", "confidence"]

SCHEMA = """
CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT NOT NULL, mode TEXT, portals TEXT,
  queries TEXT, notes TEXT, found INTEGER, new_count INTEGER);
CREATE TABLE IF NOT EXISTS jobs (
  key TEXT PRIMARY KEY, title TEXT, company TEXT, url TEXT, location TEXT, portal TEXT, source TEXT,
  posted_date TEXT, first_seen TEXT, last_seen TEXT, fit TEXT, band TEXT, band_basis TEXT, pay_text TEXT,
  experience_asked TEXT, status TEXT, highlights TEXT, watchouts TEXT, company_notes TEXT, note TEXT,
  score INTEGER, confidence TEXT);
CREATE TABLE IF NOT EXISTS run_jobs (
  run_id INTEGER NOT NULL REFERENCES runs(id), job_key TEXT NOT NULL REFERENCES jobs(key),
  PRIMARY KEY (run_id, job_key));
"""


def connect():
    STATE.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    con.executescript(SCHEMA)
    have = {r[1] for r in con.execute("PRAGMA table_info(jobs)")}
    for col, typ in (("score", "INTEGER"), ("confidence", "TEXT")):  # databases created before these existed
        if col not in have:
            con.execute(f"ALTER TABLE jobs ADD COLUMN {col} {typ}")
    return con


def record_run(path):
    src = Path(path)
    data = json.loads(src.read_text(encoding="utf-8"))
    jobs = data.get("jobs", [])
    con = connect()
    day = data["started_at"][:10]
    new = 0
    with con:
        cur = con.execute(
            "INSERT INTO runs (started_at, mode, portals, queries, notes, found, new_count) VALUES (?,?,?,?,?,?,?)",
            (data["started_at"], data.get("mode"), json.dumps(data.get("portals", [])),
             json.dumps(data.get("queries", [])), data.get("notes"), len(jobs), 0))
        run_id = cur.lastrowid
        for j in jobs:
            row = con.execute("SELECT status FROM jobs WHERE key=?", (j["key"],)).fetchone()
            vals = {f: j.get(f) for f in FIELDS}
            hl = json.dumps(j["highlights"]) if "highlights" in j else None
            wo = json.dumps(j["watchouts"]) if "watchouts" in j else None
            if row is None:
                new += 1
                con.execute(
                    f"INSERT INTO jobs (key, first_seen, last_seen, status, highlights, watchouts, {', '.join(FIELDS)}) "
                    f"VALUES (?,?,?,?,?,?,{', '.join('?' * len(FIELDS))})",
                    (j["key"], day, day, j.get("status", "new"), hl or "[]", wo or "[]", *vals.values()))
            else:
                status = row["status"] if row["status"] in PROTECTED else j.get("status", row["status"])
                sets = ", ".join(f"{f}=COALESCE(?, {f})" for f in FIELDS)
                con.execute(
                    f"UPDATE jobs SET last_seen=?, status=?, highlights=COALESCE(?, highlights), watchouts=COALESCE(?, watchouts), {sets} WHERE key=?",
                    (day, status, hl, wo, *vals.values(), j["key"]))
            con.execute("INSERT OR IGNORE INTO run_jobs VALUES (?,?)", (run_id, j["key"]))
        con.execute("UPDATE runs SET new_count=? WHERE id=?", (new, run_id))
    con.close()
    RUNS.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, RUNS / f"run-{run_id:03d}-{day}.json")
    print(f"run {run_id}: {len(jobs)} jobs ({new} new)")
    export()


def set_status(key, status, note):
    con = connect()
    with con:
        n = con.execute("UPDATE jobs SET status=?, note=COALESCE(?, note) WHERE key=?", (status, note, key)).rowcount
    con.close()
    if not n:
        sys.exit(f"no job with key {key!r}")
    print(f"{key}: status={status}")
    export()


def list_jobs(fit, status):
    q, args = "SELECT key, fit, band, status, company, title FROM jobs WHERE 1=1", []
    if fit:
        q += " AND fit=?"; args.append(fit)
    if status:
        q += " AND status=?"; args.append(status)
    con = connect()
    for r in con.execute(q + " ORDER BY last_seen DESC, fit", args):
        print(" | ".join(str(r[k] or "-") for k in r.keys()))
    con.close()


def export():
    con = connect()
    jobs = []
    for r in con.execute("SELECT * FROM jobs"):
        d = dict(r)
        d["highlights"] = json.loads(d["highlights"] or "[]")
        d["watchouts"] = json.loads(d["watchouts"] or "[]")
        d["runs"] = [x[0] for x in con.execute("SELECT run_id FROM run_jobs WHERE job_key=?", (d["key"],))]
        jobs.append(d)
    runs = []
    for r in con.execute("SELECT * FROM runs ORDER BY id DESC"):
        d = dict(r)
        d["portals"] = json.loads(d["portals"] or "[]")
        d["queries"] = json.loads(d["queries"] or "[]")
        runs.append(d)
    con.close()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {"generated": __import__("datetime").datetime.now().isoformat(timespec="minutes"),
               "runs": runs, "jobs": jobs}
    # </ would end the script tag if a posting ever contained it.
    text = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    OUT.write_text(f"window.JOB_DATA = {text};\n", encoding="utf-8")
    print(f"exported {len(jobs)} jobs, {len(runs)} runs -> {OUT}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("record-run").add_argument("file")
    s = sub.add_parser("set-status"); s.add_argument("key"); s.add_argument("status"); s.add_argument("--note")
    l = sub.add_parser("list"); l.add_argument("--fit"); l.add_argument("--status")
    sub.add_parser("export")
    a = ap.parse_args()
    {"record-run": lambda: record_run(a.file), "set-status": lambda: set_status(a.key, a.status, a.note),
     "list": lambda: list_jobs(a.fit, a.status), "export": export}[a.cmd]()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
