"""Flag AI-sounding or rule-breaking phrases in a CV, letter or outreach draft.

Usage: python tools/voice_check.py FILE [FILE...]   (exit 1 if anything is flagged)
Rules: no em dashes, no semicolons, no filler phrases.
Advisory text checker only. It does not verify facts.
"""
import re
import sys

BANNED = [
    "spearheaded", "leveraged", "results-driven", "proven track record", "passionate about",
    "synergy", "cutting-edge", "dynamic environment", "team player", "go-getter",
    "i am writing to express", "i am excited to apply", "thrilled", "delve", "seamlessly",
    "game-changing", "best-in-class", "fast-paced environment", "rockstar", "ninja",
]


def check(text):
    """Return a list of (kind, snippet) problems."""
    text = re.sub(r"(?m)(?<!\\)%.*$", "", text)  # drop LaTeX comments
    out = [("em dash", m.group(0)) for m in re.finditer(r".{0,20}—.{0,20}", text)]
    out += [("semicolon", m.group(0).strip()) for m in re.finditer(r".{0,20};.{0,20}", text)
            if "\\" not in m.group(0)]
    low = text.lower()
    out += [("banned phrase", p) for p in BANNED if p in low]
    return out


if __name__ == "__main__":
    bad = 0
    for path in sys.argv[1:]:
        for kind, snip in check(open(path, encoding="utf-8").read()):
            print(f"{path}: {kind}: {snip!r}")
            bad += 1
    sys.exit(1 if bad else 0)
