import unittest

from tools.verify_pdf import find_pictograph_bullets, find_spaced_headings, keyword_coverage


class AtsChecksTests(unittest.TestCase):
    def test_spaced_headings_are_found(self):
        text = "Jane Doe\nP R O F E S S I O N A L  E X P E R I E N C E\nPython, FastAPI"
        self.assertEqual(len(find_spaced_headings(text)), 1)

    def test_normal_text_is_not_flagged(self):
        self.assertEqual(find_spaced_headings("Professional Experience\nA B test of C"), [])

    def test_pictograph_bullets_are_counted(self):
        self.assertEqual(find_pictograph_bullets("\U0001F7E4 one\n○ two\n• ok"), 2)
        self.assertEqual(find_pictograph_bullets("• only text bullets"), 0)

    def test_keyword_coverage_splits_found_and_missing(self):
        found, missing = keyword_coverage("Built FastAPI and Redis services", ["fastapi", "Kubernetes"])
        self.assertEqual((found, missing), (["fastapi"], ["Kubernetes"]))


if __name__ == "__main__":
    unittest.main()


class VoiceCheckTests(unittest.TestCase):
    def test_flags_dash_semicolon_and_filler(self):
        from tools.voice_check import check
        kinds = {k for k, _ in check("I leveraged Python — well; thrilled to apply")}
        self.assertEqual(kinds, {"em dash", "semicolon", "banned phrase"})

    def test_clean_text_and_latex_comments_pass(self):
        from tools.voice_check import check
        self.assertEqual(check("Built FastAPI services.\n% a comment; with — dash\n"), [])
