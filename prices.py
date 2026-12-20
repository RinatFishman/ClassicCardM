#!/usr/bin/env python3
"""Public ticket prices for each performance, collected from the venues on 20 Dec 2026.

price_for(event) returns (low, high, source):
  low, high  euros as numbers; high is None when only a "from" price is published.
  source     "s" = published for this performance, "p" = published for other dates of the same production
             (this date is not on sale yet), "l" = the venue's price list for that stage or series,
             "" = unknown (low and high are None).
Files used: prices/bso_groups.txt, prices/resi_sched.txt, prices/dt.txt, prices/mphil.txt,
prices/brso.txt, prices/gpt_sched.txt (optional).
"""
import re, pathlib

HERE = pathlib.Path(__file__).resolve().parent / "prices"

# Bayerische Staatsoper price groups (categories 1-8, from staatsoper.de schedule, Dec 2026 - Jun 2027)
BSO = {
    "V": [343, 313, 272, 213, 104, 69, 28, 20], "O": [218, 190, 162, 130, 96, 66, 18, 15],
    "M": [193, 168, 142, 117, 90, 64, 16, 14], "L": [163, 142, 117, 91, 64, 39, 15, 11],
    "K": [132, 115, 95, 74, 52, 30, 14, 10], "I": [100, 88, 73, 56, 40, 25, 12, 9],
    "H": [88, 77, 63, 50, 35, 23, 11, 8], "G": [70, 63, 53, 40, 29, 17, 10, 7],
    "F": [60, 53, 45, 35, 25, 16, 9, 6], "E": [53, 46, 40, 30, 22, 15, 8, 5],
    "D": [45, 40, 33, 27, 18, 12, 8, 5], "CB": [24, 20, 16, 10, 8, 4], "CF": [65, 55, 45, 26, 15, 8],
    "CEE": [55, 50, 38, 24, 14, 7], "CE": [44, 40, 32, 22, 14, 7], "AS": [24, 21, 19, 16],
    "AT": [32, 27, 21, 19], "AU": [38, 32, 27, 24], "VT": [65, 55, 45, 26, 15],
    "PE": [58, 48, 33, 21, 18], "PCC": [94, 74, 48, 27, 22],
    "PG10": [10], "PG3": [3], "PG18": [18], "PG15/7": [15], "E25/8": [25], "E28": [28], "PG40": [40],
    "20Euros": [20], "PG5": [5], "PG12/5": [12], "PG16/10": [16], "PG25/10": [25], "PG25": [25],
}
# Gärtnerplatztheater, Großes Haus 2026/27 (gaertnerplatztheater.de/de/orte/index.html), categories I-VIII
GPT = {"Z": (4, 21), "A": (5, 36), "B": (8, 47), "C": (8, 59), "D": (8, 70), "E": (9, 81),
       "F": (9, 92), "G": (9, 105), "H": (10, 120), "I": (11, 139)}


def _lines(name):
    p = HERE / name
    if not p.exists():
        return []
    return [l.rstrip("\n") for l in p.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]


def _num(s):
    return float(s.replace(",", "."))


_bso = {}
for part in "".join(_lines("bso_groups.txt")).split(";"):
    if part.count("|") == 2:
        i, g, _ = part.split("|")
        _bso[i] = g

_resi, _resi_slug = {}, {}
for l in _lines("resi_sched.txt"):
    mon, dd, tm, slug, pr = l.split("|")
    day = int(re.search(r"(\d+)", dd).group(1))
    _resi[(f"{mon}-{day:02d}", tm, slug)] = pr
    if pr and slug not in _resi_slug:
        _resi_slug[slug] = pr

_dt = {}
for l in _lines("dt.txt"):
    path, lo, hi = l.split("|")
    _dt[path] = (_num(lo), _num(hi) if hi else None)

_mphil = {}
for l in _lines("mphil.txt"):
    d, tm, lo, hi = l.split("|")
    _mphil[(d, tm)] = (_num(lo), _num(hi))

_brso = {}
for l in _lines("brso.txt"):
    slug, lo, hi = l.split("|")
    _brso[slug] = (_num(lo), _num(hi))

_mko = {"3184": (18, 35), "3187": (18, 35), "3254": (14, 28), "3605": (24, 24),
        "3784": (49, 96), "3785": (49, 96), "4015": (30, 30)}

def _title_key(t):
    t = re.sub(r"\(premiere\)|[»«\"']", " ", (t or "").lower())
    return " ".join(t.split())


_gpt, _gpt_title = {}, {}
for l in _lines("gpt_sched.txt"):
    f = l.split("|")
    if len(f) >= 5:
        _gpt[(f[0], f[1])] = f[4].strip()
        _gpt_title.setdefault(_title_key(f[2]), f[4].strip())


def _resi_price(txt):
    """Parse the Residenztheater schedule's price text, e.g. "49/44/39 €", "10 bis 25 €", "Theatertag"."""
    t = (txt or "").strip()
    if not t:
        return None
    if re.search(r"free", t, re.I):
        return (0, 0)
    if "Theatertag" in t:                  # theatre day: every seat at one price
        return (18, 18)
    m = re.search(r"(\d+)\s*bis\s*(\d+)", t)
    if m:
        return (_num(m.group(1)), _num(m.group(2)))
    cats = [int(x) for x in re.findall(r"\d+", t.split("€")[0])]
    if len(cats) >= 3:                     # three or more categories, e.g. 49/44/39
        return (min(cats), max(cats))
    if cats:                               # one price, or regular/reduced: keep the regular one
        return (cats[0], cats[0])
    return None


def _gpt_price(txt):
    t = (txt or "").strip()
    m = re.match(r"(?:Preise?\s+)?([ZA-I])\b", t)
    if m and m.group(1) in GPT:
        return GPT[m.group(1)]
    nums = [int(x) for x in re.findall(r"\d+", t)]
    if nums:
        return (min(nums), max(nums))
    return None


def price_for(v, d, tm, title, stage, genre, url):
    """Return (low, high, source) for one performance."""
    if v in ("bso", "ballet"):
        m = re.search(r"-(\d+)$", url or "")
        g = _bso.get(m.group(1)) if m else None
        if g in BSO:
            p = BSO[g]
            return (min(p), max(p), "s")
        if g == "T":                       # New Year's Eve gala: only the cheapest category is published
            return (20, None, "s")
        return (None, None, "")
    if v == "resi":
        slug = (url or "").rstrip("/").rsplit("/", 1)[-1]
        r = _resi_price(_resi.get((d, tm, slug)))
        if r:
            return (r[0], r[1], "s")
        r = _resi_price(_resi_slug.get(slug))
        return (r[0], r[1], "p") if r else (None, None, "")
    if v == "dt":
        path = re.sub(r"^https://www\.deutsches-theater\.de", "", url or "")
        if path in _dt:
            lo, hi = _dt[path]
            return (lo, hi, "s")
        return (None, None, "")
    if v == "mk":                          # official price list (muenchner-kammerspiele.de, Ticketinfos)
        prem = "premiere" in title.lower()
        if stage == "Habibi Kiosk":
            return (0, 0, "l")
        if genre == "Concert":
            return (12, None, "l")
        if stage == "Therese-Giehse-Halle":
            return (36, 36, "l") if prem else (30, 30, "l")
        if stage == "Werkraum":
            return (12, 12, "l")
        if stage == "Schauspielhaus":
            return (24, None, "l") if prem else (18, None, "l")
        return (None, None, "")
    if v == "vt":                          # official price list (muenchner-volkstheater.de/karten/preise)
        if genre != "Theatre" or d.endswith("12-31"):
            return (None, None, "")
        return {"Bühne 1": (15, 43, "l"), "Bühne 2": (15, 31, "l"), "Bühne 3": (21, 21, "l")}.get(stage, (None, None, ""))
    if v == "mphil":
        if (d, tm) in _mphil:
            lo, hi = _mphil[(d, tm)]
            return (lo, hi, "s")
        if "Kammerkonzert" in title:
            return (25, 25, "l")
        if re.search(r"Jugendkonzert|Kinderkonzert|Zirkus|Profis|Club|Weihnacht|Silvester", title):
            return (None, None, "")
        return (24, 103, "l")              # the orchestra's two published price tiers for its Isarphilharmonie concerts
    if v == "brso":
        m = re.search(r"/konzerte/([^/]+)/?$", url or "")
        if m and m.group(1) in _brso:
            lo, hi = _brso[m.group(1)]
            return (lo, hi, "s")
        if "Beet4oven" in title:
            return (22, 22, "l")
        return (None, None, "")
    if v == "mko":
        m = re.search(r"/event-detail/(\d+)/", url or "")
        if m and m.group(1) in _mko:
            lo, hi = _mko[m.group(1)]
            return (lo, hi, "s")
        return (None, None, "")
    if v == "gpt":
        r = _gpt_price(_gpt.get((d, tm), ""))
        if r:
            return (r[0], r[1], "s")
        r = _gpt_price(_gpt_title.get(_title_key(title), ""))
        if r:
            return (r[0], r[1], "p")
        return (None, None, "")
    return (None, None, "")
