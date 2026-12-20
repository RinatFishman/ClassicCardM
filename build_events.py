#!/usr/bin/env python3
"""Merge the raw venue listings in data/raw/*.txt into the listings file used by the website and the app.

Run from anywhere:  python3 data/build_events.py
Writes website/events.json, website/events.js (the same data, so the site also opens straight from disk)
and app/assets/events.json.

Each raw line: YYYY-MM-DD|HH:MM|Title|Details|Stage|Type|URL
The file name (before the first "_" or ".") is the venue id, e.g. mko.txt, gpt_dec.txt.
Lines that do not parse, fall outside the date range, or are duplicates are dropped.
"""
import json, re, sys, pathlib, datetime
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from prices import price_for  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
RAW = HERE / "raw"
ROOT = HERE.parent
OUT_JSON = [ROOT / "website" / "events.json", ROOT / "app" / "assets" / "events.json"]
OUT_JS = ROOT / "website" / "events.js"
START, END = "2026-12-20", "2027-06-30"

VENUES = {
    "bso":   {"n": "Bayerische Staatsoper", "site": "https://www.staatsoper.de/en/schedule", "area": "Nationaltheater, Max-Joseph-Platz"},
    "ballet":{"n": "Bayerisches Staatsballett", "site": "https://www.staatsoper.de/en/schedule", "area": "Nationaltheater, Max-Joseph-Platz"},
    "resi":  {"n": "Residenztheater", "site": "https://www.residenztheater.de/en/schedule", "area": "Max-Joseph-Platz"},
    "gpt":   {"n": "Gärtnerplatztheater", "site": "https://www.gaertnerplatztheater.de/de/spielplan/index.html", "area": "Gärtnerplatz"},
    "mk":    {"n": "Münchner Kammerspiele", "site": "https://www.muenchner-kammerspiele.de/simple/programm/", "area": "Maximilianstraße"},
    "vt":    {"n": "Münchner Volkstheater", "site": "https://www.muenchner-volkstheater.de/programm/spielplan", "area": "Schlachthofviertel"},
    "dt":    {"n": "Deutsches Theater", "site": "https://www.deutsches-theater.de/en/programme/", "area": "Schwanthalerstraße"},
    "mphil": {"n": "Münchner Philharmoniker", "site": "https://www.mphil.de/en/calendar", "area": "Isarphilharmonie, Gasteig HP8"},
    "brso":  {"n": "BR Symphonieorchester", "site": "https://www.brso.de/konzerte/", "area": "Isarphilharmonie and Herkulessaal"},
    "mko":   {"n": "Münchener Kammerorchester", "site": "https://www.m-k-o.eu/programm/alle-veranstaltungen/", "area": "Prinzregententheater and around town"},
    "msy":   {"n": "Münchner Symphoniker", "site": "https://www.muenchner-symphoniker.de/events", "area": "Herkulessaal and Prinzregententheater"},
    "prt":   {"n": "Prinzregententheater", "site": "https://theaterakademie.de/de/theater/programm", "area": "Bogenhausen, Theaterakademie August Everding"},
}

TYPE_MAP = {
    "opera": "Opera", "oper": "Opera", "operetta": "Opera", "operette": "Opera",
    "ballet": "Ballet", "ballett": "Ballet", "dance": "Ballet", "tanz": "Ballet",
    "concert": "Concert", "konzert": "Concert",
    "theater": "Theatre", "theatre": "Theatre", "schauspiel": "Theatre", "show": "Theatre",
    "musical": "Musical",
}

def norm_type(t, venue):
    t = (t or "").strip().lower()
    if t in TYPE_MAP:
        return TYPE_MAP[t]
    for k, v in TYPE_MAP.items():
        if k in t:
            return v
    return {"mphil": "Concert", "brso": "Concert", "mko": "Concert", "msy": "Concert",
            "resi": "Theatre", "mk": "Theatre", "vt": "Theatre", "ballet": "Ballet"}.get(venue, "Theatre")

def main():
    seen, events, counts, last = set(), [], {}, {}
    for f in sorted(RAW.glob("*.txt")):
        venue = re.split(r"[_.]", f.name)[0]
        if venue not in VENUES:
            print("unknown venue file", f.name, file=sys.stderr)
            continue
        for line in f.read_text(encoding="utf-8").splitlines():
            parts = [p.strip() for p in line.split("|")]
            if len(parts) < 6 or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", parts[0]):
                continue
            parts += [""] * (7 - len(parts))
            d, tm, title, details, stage, typ, url = parts[:7]
            try:
                datetime.date.fromisoformat(d)
            except ValueError:
                continue
            if not (START <= d <= END) or not title:
                continue
            if tm and not re.fullmatch(r"\d{1,2}:\d{2}", tm):
                tm = ""
            if tm and len(tm) == 4:
                tm = "0" + tm
            g = norm_type(typ, venue)
            v = venue
            if venue == "bso" and g == "Ballet":
                v = "ballet"
            if url and not url.startswith("https://"):
                url = ""
            key = (v, d, tm, title.lower())
            if key in seen:
                continue
            seen.add(key)
            lo, hi, src = price_for(v, d, tm, title, stage, g, url)
            events.append([d, tm, title, details, stage, g, url, v, lo, hi, src])
            counts[v] = counts.get(v, 0) + 1
            last[v] = max(last.get(v, ""), d)
    events.sort(key=lambda e: (e[0], e[1] or "99:99", e[2]))
    # One array, one performance per line:
    # [date, time, title, details, stage, genre, url, venue, public low, public high, price source]
    for e in events:                       # whole euros as integers, cents kept (e.g. 34.9)
        e[8], e[9] = [int(x) if isinstance(x, float) and x.is_integer() else x for x in e[8:10]]
    lines = ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":")) for e in events)
    body = "[\n" + lines + "\n]\n"
    for out in OUT_JSON:
        out.write_text(body, encoding="utf-8")
    OUT_JS.write_text("// Generated by data/build_events.py from data/raw. Do not edit by hand.\nwindow.CM_EVENTS = " + body.rstrip() + ";\n", encoding="utf-8")
    print(f"{len(events)} events written to " + ", ".join(str(o.relative_to(ROOT)) for o in OUT_JSON + [OUT_JS]))
    for k in VENUES:
        mine = [e for e in events if e[7] == k]
        srcs = {c: sum(1 for e in mine if e[10] == c) for c in ("s", "p", "l", "")}
        print(f"  {k:7} {counts.get(k, 0):4}  through {last.get(k, '-')}  prices: show {srcs['s']}, production {srcs['p']}, list {srcs['l']}, none {srcs['']}")

if __name__ == "__main__":
    main()
