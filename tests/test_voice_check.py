"""tools/voice_check.py: flags filler and punctuation, leaves plain LaTeX alone."""
import sys, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
from voice_check import check  # noqa: E402


class VoiceCheck(unittest.TestCase):
    def test_flags(self):
        kinds = [k for k, _ in check("Leveraged tools \u2014 fast; done")]
        self.assertEqual(sorted(kinds), ["banned phrase", "em dash", "semicolon"])

    def test_clean_latex_passes(self):
        self.assertEqual(check("\\item Built a billing service. % note; leveraged\n"), [])


if __name__ == "__main__":
    unittest.main()
