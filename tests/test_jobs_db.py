"""tools/jobs_db.py: runs accumulate, first_seen survives, reviewed statuses are never overwritten."""
import contextlib, io, json, sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
import jobs_db  # noqa: E402


def run_file(tmp, day, jobs):
    p = Path(tmp) / f"{day}.json"
    p.write_text(json.dumps({"started_at": day, "mode": "t", "portals": ["x-search"], "queries": ["q"], "jobs": jobs}))
    return p


JOB = {"key": "acme_dev", "title": "Dev", "company": "Acme", "url": "https://e.x/1", "fit": "high",
       "band": "A", "status": "new", "highlights": ["good"], "watchouts": []}


class JobsDb(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        t = Path(self.tmp.name)
        jobs_db.STATE, jobs_db.DB, jobs_db.RUNS, jobs_db.OUT = t, t / "jobs.db", t / "runs", t / "data.js"

    def tearDown(self):
        self.tmp.cleanup()

    def record(self, day, **over):
        with contextlib.redirect_stdout(io.StringIO()):
            jobs_db.record_run(run_file(self.tmp.name, day, [{**JOB, **over}]))

    def data(self):
        text = jobs_db.OUT.read_text(encoding="utf-8")
        return json.loads(text[len("window.JOB_DATA = "):].rstrip(";\n"))

    def test_history_and_protected_status(self):
        self.record("2026-10-08")
        with contextlib.redirect_stdout(io.StringIO()):
            jobs_db.set_status("acme_dev", "applied", "sent")
        self.record("2026-10-15", status="new", title="Dev II")  # a later scrape must not undo "applied"
        d = self.data()
        job = d["jobs"][0]
        self.assertEqual(len(d["runs"]), 2)
        self.assertEqual(job["first_seen"], "2026-10-08")
        self.assertEqual(job["last_seen"], "2026-10-15")
        self.assertEqual(job["status"], "applied")
        self.assertEqual(job["title"], "Dev II")
        self.assertEqual(sorted(job["runs"]), [1, 2])
        self.assertEqual(len(list(jobs_db.RUNS.glob("*.json"))), 2)


if __name__ == "__main__":
    unittest.main()
