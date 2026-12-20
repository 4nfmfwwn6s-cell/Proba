#!/usr/bin/env python3
"""A Vezérfonal 2027 címjegyzékéből (pdftotext -layout kimenet) kereshető JSON-t készít.

Használat: python3 parse_cimlista.py v.txt cimlista.json
"""
import json
import re
import sys

ROLE = re.compile(r"^(Lp\.?|Ügyintéző lp|Meghívott lp|Missziómunkás|Gyülekezeti vén|Kapcsolattartó)")
CONT_START = re.compile(r"^([a-zăâîșşțţ0-9(]|str\.|jud|nr\.|Ap\.|com\.|Mob|Tel|E-mail|Email|Mobil|Fax|sect\.|Vármegye)")
CAPS = re.compile(r"^([A-ZÁÉÍÓÖŐÚÜŰ][A-ZÁÉÍÓÖŐÚÜŰ.\-]+)(\s|$)")
MEGYE = re.compile(r"megye \(Jude")
DISTRICTS = ["NAGYVÁRADI MISSZIÓKERÜLET", "SZILÁGYSÁGI MISSZIÓKERÜLET",
             "KOLOZSVÁRI MISSZIÓKERÜLET", "SZÉKELYFÖLDI MISSZIÓKERÜLET"]
INST_TITLES = ["Magyarországi Baptista Egyház", "BTA Fakultatív", "Institutul Teologic",
               "Baptista Teológiai Akadémia", "Universitatea Emanuel", "Nagyváradi „Timóteus”",
               "Szilágysági Baptista Bibliaiskola", "Hargita Keresztyén Tábor", "Sólyomkővári Tábor",
               "Filadelfia Noom", "Szeretet szerkesztőség", "Harmatcseppek szerkesztőség",
               "Eszter szerkesztőség", "Békehírnök szerkesztőség", "Evangéliumi Hírnök",
               "Szolgatárs szerkesztőség", "ITM iroda", "Baptifon iroda", "Erdélyi Magyar Baptista Levéltár",
               "Uniunea Bisericilor Creştine", "Romániai Magyar Baptista Gyülekezetek Szövetsége"]


def clean_lines(src):
    text = open(src, encoding="utf-8").read().replace("\f", "\n")
    lines = text.split("\n")
    start = next(i for i, l in enumerate(lines) if "ROMÁNIAI MAGYAR BAPTISTA" in l)
    lines = lines[start + 5:]
    out = []
    for l in lines:
        s = l.strip()
        if re.fullmatch(r"\d+", s):
            while out and out[-1] == "":  # lapalji üres sorok
                out.pop()
            out.append("<PAGE>")
            continue
        s = s.replace("VA JDAHUNYAD", "VAJDAHUNYAD").replace("jud. BihorMob", "jud. Bihor Mob")
        out.append(s)
    # a lapváltás nem számít elválasztónak
    res = []
    for i, s in enumerate(out):
        if s == "<PAGE>":
            continue
        if s == "" and i + 1 < len(out) and out[i + 1] == "<PAGE>":
            continue
        if s == "" and i > 0 and out[i - 1] == "<PAGE>":
            continue
        if s == "" and res and res[-1] == "" :
            continue
        res.append(s)
    return res


def is_cont(prev, s):
    if not prev:
        return False
    if CONT_START.match(s):
        return True
    p = prev.rstrip()
    return p.endswith(",") or p.endswith("ny.lp.") or p.endswith("jud.") or p.endswith("jud") or p.endswith("Satu") \
        or p.endswith("E-mail:") or p.endswith("Co-") or p.endswith("-") and not p.endswith(" -")


def logical(lines, titles=()):
    """Sortörések egyesítése; üres sor -> None elválasztó. Címsor után nincs egyesítés."""
    items = []
    fresh_title = False
    for s in lines:
        if s == "":
            items.append(None)
            fresh_title = False
            continue
        if items and items[-1] is not None and not fresh_title and not any(s.startswith(t) for t in titles) \
                and is_cont(items[-1], s):
            if re.search(r"\w-$", items[-1]) and s[:1].islower():  # elválasztott szó
                items[-1] = items[-1][:-1] + s
            else:
                items[-1] += " " + s
            fresh_title = False
        else:
            items.append(s)
            fresh_title = any(s.startswith(t) for t in titles)
    return items


def split_place(s):
    m = re.match(r"^(.*?)\s*[-–]\s+(.*)$", s)
    if m and len(m.group(1)) < 70:
        return m.group(1).strip(), m.group(2).strip()
    m = re.match(r"^(.*?\))\s*(.*)$", s)  # "X (misszióállomás) Sălard ..."
    if m and m.group(2):
        return m.group(1), m.group(2)
    m = re.match(r"^(.*?),\s*(.*)$", s)
    if m:
        return m.group(1), m.group(2)
    return s, ""


def card(title, parent=None):
    return {"cim": title, "fo": parent, "helyek": [], "sorok": []}


def parse_district(lines):
    groups = []
    i = 0
    # vezetőség
    lead = card("A missziókerület vezetősége")
    while i < len(lines) and not MEGYE.search(lines[i]):
        s = lines[i]
        i += 1
        if s and s != "A missziókerület vezetősége:":
            lead["sorok"].append(s)
    lead["sorok"] = [x for x in logical(lead["sorok"]) if x]
    groups.append({"cim": "Vezetőség", "kartyak": [lead]})
    cur_group = None
    cur = None
    caps_title = None
    for item in logical(lines[i:]):
        if item is None:
            continue
        if MEGYE.search(item):
            cur_group = {"cim": item, "kartyak": []}
            groups.append(cur_group)
            cur = None
            continue
        if ROLE.match(item):
            if cur is None:
                cur = card("?")
                cur_group["kartyak"].append(cur)
            cur["sorok"].append(item)
            continue
        name, addr = split_place(item)
        caps = CAPS.match(item) and len(CAPS.match(item).group(1)) >= 3
        if caps or cur is None or cur["sorok"]:
            if caps:
                caps_title = name
                cur = card(name)
            else:
                cur = card(name, caps_title)
            cur_group["kartyak"].append(cur)
            cur["cim_cim"] = addr
            if not caps:
                pass
        else:
            cur["helyek"].append({"nev": name, "cim": addr})
    return groups


def blocks_by_blank(lines, titles=(), title_re=None):
    cards = []
    cur = None
    for item in logical(lines, titles):
        if item is None:
            cur = None
            continue
        if cur is None or any(item.startswith(t) for t in titles) or (title_re and title_re.match(item)):
            m = re.search(r"\s(Mob|Tel|E-mail)[.:]", item)
            cur = card(item[:m.start()] if m else item)
            cards.append(cur)
            if m:
                cur["sorok"].append(item[m.start() + 1:])
        else:
            cur["sorok"].append(item)
    return cards


def person_cards(items):
    cards = []
    for it in items:
        name, rest = (it.split(",", 1) + [""])[:2] if "," in it else (it, "")
        c = card(name.strip())
        if rest.strip():
            c["sorok"].append(rest.strip())
        cards.append(c)
    return cards


def main(src, dst):
    L = clean_lines(src)
    idx = {name: L.index(name) for name in DISTRICTS}
    i_diak = L.index("Lelkipásztori szakon tanuló diákok")
    i_nyug = L.index("Nyugalmazott lelkipásztorok")
    i_presb = L.index("Presbiterek (gyülekezeti vének), diakónusok és missziómunkások")
    i_inst = L.index("INTÉZMÉNYEK CÍMEI")

    sections = []
    # Szövetségi vezetőség
    sections.append({"cim": "Szövetségi vezetőség", "csoportok": [
        {"cim": "A Szövetség vezetősége és irodája", "kartyak": blocks_by_blank(
            L[:idx[DISTRICTS[0]]], title_re=re.compile(r"^[A-ZÁÉÍÓÖŐÚÜŰ][\wáéíóöőúüű -]*(elnök|elnöke|titkár|Főtitkár|Titkárhelyettes):"))}]})
    bounds = [idx[d] for d in DISTRICTS] + [i_diak]
    for n, d in enumerate(DISTRICTS):
        sections.append({"cim": d.title().replace("Missziókerület", "missziókerület"),
                         "csoportok": parse_district(L[bounds[n] + 1:bounds[n + 1]])})

    # Diákok, meghívható, nyugalmazott
    grp = []
    cur = None
    for item in logical(L[i_diak + 1:i_nyug]):
        if item is None or item == "Nappali tagozat":
            continue
        if item.endswith(":") or item == "Lelkipásztori szolgálatra meghívható":
            label = item.rstrip(":")
            if label == "Lelkipásztori szolgálatra meghívható":
                cur = {"cim": label, "kartyak": []}
            else:
                cur = {"cim": "Lelkipásztori szakos diákok – " + label, "kartyak": []}
            grp.append(cur)
            continue
        cur["kartyak"] += person_cards([item])
    grp.append({"cim": "Nyugalmazott lelkipásztorok",
                "kartyak": person_cards([x for x in logical(L[i_nyug + 1:i_presb]) if x])})
    sections.append({"cim": "Lelkipásztorok (diákok, nyugalmazottak)", "csoportok": grp})

    # Presbiterek, diakónusok, missziómunkások
    grp = []
    district = None
    cur = None
    for s in L[i_presb + 1:i_inst]:
        if not s:
            continue
        if s.endswith("Missziókerület"):
            district = s
            continue
        if not re.search(r"\d", s) and " - " not in s and " – " not in s:
            cur = {"cim": f"{district} – {s}", "kartyak": []}
            grp.append(cur)
            continue
        m = re.match(r"^(.*?)\s+[-–]\s+(.*?)(?:,\s*(.*))?$", s)
        c = card(m.group(1))
        c["sorok"].append(m.group(2) + (", " + m.group(3) if m.group(3) else ""))
        cur["kartyak"].append(c)
    sections.append({"cim": "Presbiterek, diakónusok, missziómunkások", "csoportok": grp})

    # Intézmények
    sections.append({"cim": "Intézmények címei", "csoportok": [
        {"cim": "Intézmények, táborok, szerkesztőségek", "kartyak": blocks_by_blank(L[i_inst + 1:], INST_TITLES)}]})

    print(remove_personal_phones(sections), "személyes telefonszám eltávolítva")
    for s in sections:
        for g in s["csoportok"]:
            for c in g["kartyak"]:
                if not c.get("fo"):
                    c.pop("fo", None)
                if not c["helyek"]:
                    c.pop("helyek")
    json.dump({"szekciok": sections}, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(sum(len(g["kartyak"]) for s in sections for g in s["csoportok"]), "kártya")




# ---------------------------------------------------------------------------
# Személyes telefonszámok eltávolítása (csak hivatali számok maradnak)
PHONE_RE = re.compile(r"(\+\d{1,2}(?:\s?-\d{1,3}){1,2}[\s-]\d{3,4}(?:\s\d{3,4})?(?:/\d+)?|00\s?36\s?\d{9}"
                      r"|0\d{3}\s?\d{3}\s?\d{3}(?!\d)|0\d{3}\s\d{6}(?!\d)|0\d{2}\s\d{7}(?!\d)|0\d{3}\s\d{5}(?!\d)"
                      r"|0\d{3}\s\d{3}\s\d{3}(?!\d))")
PERSON_LINE = re.compile(r"(Igazgató|Kapcsolattartó|Kuratórium elnöke|Gondnok|Lelkipásztor|Titkár|Irodavezető|"
                         r"Szerkesztő|főszerkesztő|Levéltáros|secretariat|Bernáth Bálint|Herjeczki)")


def digits(p):
    return re.sub(r"\D", "", p)


def strip_phones(text, personal_numbers):
    t = PHONE_RE.sub(lambda m: "" if digits(m.group(0)) in personal_numbers else m.group(0), text)
    # üresen maradt címkék ("Mob:", "Tel./Fax:") törlése
    t = re.sub(r"(?:Tel\./Fax|Mobil|Mob\.?|Tel|WhatsApp|Btf|Fax)\s*:(?:[\s,]*(?=[,)]|$)|[\s,]*(?![\s,]*[\d+]))[\s,]*", " ", t)
    # maradék írásjelek rendbetétele
    t = re.sub(r"\(\s*[,\s]*\)", "", t)
    t = re.sub(r"\s+-\s*(?=Dr\.)", " – ", t)
    t = re.sub(r"(,\s*){2,}", ", ", t)
    t = re.sub(r"\s+,", ",", t)
    t = re.sub(r"[,;]\s*$", "", t.strip())
    t = re.sub(r"\s{2,}", " ", t)
    return t.strip(" ,;")


def remove_personal_phones(sections):
    personal_lines = []  # (card, index) a személyekhez tartozó sorok
    for s in sections:
        inst = s["cim"].startswith("Intézmények")
        for g in s["csoportok"]:
            for c in g["kartyak"]:
                for i, r in enumerate(c["sorok"]):
                    if inst:
                        is_person = bool(PERSON_LINE.search(r))
                    elif s["cim"] == "Szövetségi vezetőség":
                        is_person = c["cim"] != "Szövetségi iroda:"
                    elif r.startswith("A missziókerület székhelye"):
                        is_person = False
                    else:
                        is_person = True  # lelkipásztor, vezetőség, presbiter, diák stb.
                    if is_person:
                        personal_lines.append((c, i))
    personal = set()
    for c, i in personal_lines:
        personal.update(digits(p) for p in PHONE_RE.findall(c["sorok"][i]))
    # a fenti sorok minden száma személyes; ugyanez a szám máshol sem jelenhet meg
    for s in sections:
        for g in s["csoportok"]:
            for c in g["kartyak"]:
                c["cim"] = strip_phones(c["cim"], personal)
                c["sorok"] = [x for x in (strip_phones(r, personal) for r in c["sorok"]) if x]
                if c.get("cim_cim"):
                    c["cim_cim"] = strip_phones(c["cim_cim"], personal)
                for h in c.get("helyek", []):
                    h["cim"] = strip_phones(h["cim"], personal)
    return len(personal)


if __name__ == "__main__":
    main(*sys.argv[1:3])
