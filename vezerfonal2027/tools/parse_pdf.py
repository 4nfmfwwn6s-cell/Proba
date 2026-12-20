#!/usr/bin/env python3
"""A Vezérfonal 2027 PDF szövegéből (pdftotext -layout) JSON adatfájlt készít.

Használat: pdftotext -layout vezerfonal2027.pdf v.txt
           python3 parse_pdf.py v.txt ../vezerfonal_data.json
"""
import datetime as dt
import json
import re
import sys

ENTRY = re.compile(r"^\s*(\d{1,2})\.\s+(?:(Sze|Szo|Sz|Cs|V|H|K|P)\s+)?(.*\S)\s*$")
REF_TOKEN = re.compile(r"^[\d(][\d:–\-,;.a-z()]*$")
BOOK = re.compile(r"^\d?[A-ZÁÉÍÓÖŐÚÜŰ][A-Za-záéíóöőúüű]*$")
HOLIDAY = re.compile(r"\(([A-ZÁÉÍÓÖŐÚÜŰ ]{4,})\)\s*$")


def split_ref(text):
    toks = text.split()
    i = 0
    ref = []
    while i < len(toks):
        t = toks[i]
        if BOOK.match(t) and i + 1 < len(toks) and REF_TOKEN.match(toks[i + 1]) and (not ref or ref[-1].endswith(";")):
            ref += [t, toks[i + 1]]
            i += 2
            while i < len(toks) and REF_TOKEN.match(toks[i]):
                ref.append(toks[i])
                i += 1
        else:
            break
    return " ".join(ref), " ".join(toks[i:])


def is_noise(line):
    s = line.strip()
    return not s or s.isdigit()


def main(src, dst):
    lines = open(src, encoding="utf-8").read().split("\n")
    # csak a naptári rész (az 52. hét 2027-es fejlécének utáni "Bibliaóra"-ig)
    start = next(i for i, l in enumerate(lines) if re.search(r"52\. hét .*2026", l))
    end = next(i for i, l in enumerate(lines) if "ROMÁNIAI MAGYAR BAPTISTA" in l and i > start)
    lines = lines[start:end]

    days = {}
    weeks = []
    cur = dt.date(2026, 12, 27)
    week = None
    section = None
    eve_date = None
    pending = None  # ("imaora"/"bibliaora", text, target)
    last_morning = None

    def flush():
        nonlocal pending
        if pending:
            kind, text, target = pending
            text = re.sub(r"\s+", " ", text).strip()
            text = re.sub(r"\b(\d?[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]+)(\d+:)", r"\1 \2", text)
            if kind == "bibliaora":
                m = re.match(r"(.*?)\s+[–-]\s+(.*?)(?:\s*\(([^()]*)\))?$", text)
                val = {"cim": m.group(1), "ige": m.group(2), "aranymondas": m.group(3) or ""}
            else:
                szoveg, _, ige = text.rpartition(" – ")
                val = {"szoveg": szoveg, "ige": ige} if szoveg else {"szoveg": text, "ige": ""}
            if target == "week":
                week[kind] = val
            else:
                days[target].setdefault("kulon_imaora", []).append(val)
            pending = None

    for line in lines:
        s = line.strip()
        if re.search(r"\d+\. hét\s+\S\s+\d{4}", s):
            flush()
            week = {"het": int(re.search(r"(\d+)\. hét", s).group(1)), "elso_nap": cur.isoformat()}
            weeks.append(week)
            section = None
            continue
        if s == "REGGELI IGÉK":
            flush(); section = "reggel"; continue
        if s == "ESTI IGÉK":
            flush(); section = "este"; eve_date = dt.date.fromisoformat(week["elso_nap"]); continue
        if s.startswith("Imaóra:"):
            flush()
            target = last_morning.isoformat() if section == "reggel" else "week"
            pending = ["imaora", s[len("Imaóra:"):], target]
            continue
        if s.startswith("Bibliaóra:"):
            flush(); pending = ["bibliaora", s[len("Bibliaóra:"):], "week"]; section = "post"; continue
        if is_noise(line):
            if pending and pending[2] == "week":
                continue  # üres sor a heti tételen belül
            flush(); continue
        m = ENTRY.match(line)
        if m and section in ("reggel", "este"):
            flush()
            num = int(m.group(1))
            ref, title = split_ref(m.group(3))
            if not ref:
                raise SystemExit(f"Nem értelmezhető igehely: {line!r}")
            hol = HOLIDAY.search(title)
            if hol:
                title = title[: hol.start()].strip()
            d = cur if section == "reggel" else eve_date
            if d.day != num:
                raise SystemExit(f"Dátum eltérés {d} != {num}: {line!r}")
            e = days.setdefault(d.isoformat(), {"het": week["het"]})
            e[section] = {"ige": ref, "cim": title}
            if hol:
                e["unnep"] = hol.group(1).title()
            if section == "reggel":
                last_morning = cur
                cur += dt.timedelta(days=1)
            else:
                eve_date += dt.timedelta(days=1)
            continue
        if pending:
            pending[1] += " " + s
            continue
        if section == "reggel" and " – " in s and last_morning:
            # felirat nélküli imaóra-téma (pl. Szilveszter)
            pending = ["imaora", s, last_morning.isoformat()]
            continue
        raise SystemExit(f"Ismeretlen sor: {line!r}")
    flush()

    for w in weeks:
        sunday = w["elso_nap"]
        for k in ("imaora", "bibliaora"):
            if k in w:
                days[sunday][k] = w[k]
    out = {"cim": "Vezérfonal 2027", "napok": dict(sorted(days.items()))}
    json.dump(out, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(days), "nap,", len(weeks), "hét")


if __name__ == "__main__":
    main(*sys.argv[1:3])
