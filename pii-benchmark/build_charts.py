"""Rebuild the charts on the benchmark page from one benchmark results file.

The charts live between <!-- chart:NAME --> and <!-- /chart:NAME --> markers in
pii-benchmark/index.html, so the numbers always come from a versioned results file.

Usage (with privacy-tools checked out next to this repo):
    python pii-benchmark/build_charts.py ../privacy-tools/benchmarks/compare.json

Presidio is scored in two setups: English everywhere, and each language's own
spaCy model. For each test set the chart shows whichever setup scored higher on
strict F1, and says which one it was.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ME = "scrubpii"
EN, OWN, OLD = ("Microsoft Presidio (English setup)", "Microsoft Presidio (each language's own setup)",
                "Microsoft Presidio")
LANG = {"Spanish": "Spanish", "French": "French", "German": "German", "Italian": "Italian"}

# dataset key in compare.json -> (label, note)
SETS = [
    ("ai4privacy (English)", "ai4privacy, English", ""),
    ("ai4privacy (Spanish)", "ai4privacy, Spanish", ""),
    ("ai4privacy (French)", "ai4privacy, French", ""),
    ("ai4privacy (German)", "ai4privacy, German", ""),
    ("ai4privacy (Italian)", "ai4privacy, Italian", ""),
    ("Gretel PII (English)", "Gretel PII", ""),
    ("Medical records (Nemotron-PII test split)", "Medical records", ""),
    ("Support tickets, emails, transcripts (Nemotron-PII test split)", "Support tickets, emails, chats", ""),
    ("Logs and config files (Nemotron-PII test split)", "Logs &amp; config files", ""),
    ("Gretel finance (English, never trained on)", "Finance documents", "source never seen in training"),
]
TYPES = [("PERSON", "Names"), ("ADDRESS", "Street addresses"), ("PHONE", "Phone numbers"),
         ("ID_NUMBER", "ID numbers"), ("EMAIL", "Emails")]


def pct(x):
    if x < 1 and round(x * 100) == 100:  # never show 100% unless it is
        return f"{x * 100:.1f}%"
    return f"{x * 100:.0f}%"


def dec(x):
    return f"{x:.2f}".lstrip("0") if x < 1 else "1.00"


def row(label, note, a, b, fmt, indent):
    em = f" <em>{note}</em>" if note else ""
    return (f'{indent}<div class="brow" style="--a:{a * 100:.1f}%;--b:{b * 100:.1f}%"><span>{label}{em}</span>'
            f'<div><i class="me"><b>{fmt(a)}</b></i><i class="them"><b>{fmt(b)}</b></i></div></div>')


def presidio(r, key):
    """The Presidio setup to compare against on this set, and a note naming it."""
    if OLD in r:
        return r[OLD], ""
    en, own = r[EN], r[OWN]
    lang = next((v for k, v in LANG.items() if k in key), None)
    if not lang:
        return en, ""  # English sets: both setups are the same
    if own["strict_f1"] >= en["strict_f1"]:
        return own, f"Presidio with its {lang} model"
    return en, "Presidio's English setup scored higher here"


def score_rows(res, indent):
    out = []
    for key, label, note in SETS:
        r = res[key]
        them, pnote = presidio(r, key)
        f1 = "strict_f1" if "strict_f1" in r[ME] else "f1"
        out.append(row(label, " · ".join(n for n in (note, pnote) if n), r[ME][f1], them[f1], dec, indent))
    return "\n".join(out)


def type_rows(res, indent):
    r = res["ai4privacy (English)"]
    them, _ = presidio(r, "English")
    out = []
    for t, label in TYPES:
        a, b = r[ME]["by_type"][t], them["by_type"][t]
        out.append(row(label, f'{a["items"]} items', a["fully_hidden"], b["fully_hidden"], pct, indent))
    return "\n".join(out)


def put(path, name, body):
    text = path.read_text()
    pat = re.compile(rf"(<!-- chart:{name} -->).*?(\n\s*<!-- /chart:{name} -->)", re.S)
    new, n = pat.subn(lambda m: m.group(1) + "\n" + body + m.group(2), text)
    if n != 1:
        sys.exit(f"{path}: marker chart:{name} not found")
    path.write_text(new)
    print(f"updated {path.name} chart:{name}")


def main():
    res = json.loads(Path(sys.argv[1]).read_text())["results"]
    first = next(iter(next(iter(res.values())).values()))
    if "covered_90" not in first:
        sys.exit("this results file predates exact coverage: its fully_hidden used a 90% rule. Rerun the benchmark.")
    put(HERE / "index.html", "score", score_rows(res, " " * 10))
    put(HERE / "index.html", "types", type_rows(res, " " * 10))


if __name__ == "__main__":
    main()
