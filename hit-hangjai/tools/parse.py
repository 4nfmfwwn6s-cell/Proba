import pymupdf, sys, json, re
FIX = str.maketrans({'õ':'ő','û':'ű','Õ':'Ő','Û':'Ű','º':'ş','ª':'Ş','þ':'ţ','Þ':'Ţ','✶':''})
ACC = {'o':'ő','ó':'ő','O':'Ő','Ó':'Ő','u':'ű','ú':'ű','U':'Ű','Ú':'Ű','ö':'ő','ü':'ű','Ö':'Ő','Ü':'Ű'}
def fix(t):
    t = t.translate(FIX)
    t = re.sub(r'´+\s*([oóOÓuúUÚöüÖÜ])', lambda m: ACC[m.group(1)], t)
    t = re.sub(r'([oóOÓuúUÚöüÖÜ])\s*´+', lambda m: ACC[m.group(1)], t)
    return t.replace('´','')
def spans(pg):
    out=[]
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            out += l["spans"]
    return out
def is_num(s):
    return 'Bookman' in s["font"] and 'Demi' in s["font"] and s["size"]>16 and re.fullmatch(r'\d+', s["text"].strip())
if __name__=="__main__":
    doc = pymupdf.open(sys.argv[1])
    heads = []
    for pno in range(1, len(doc)+1):
        ss = spans(doc[pno-1])
        for n in [s for s in ss if is_num(s)]:
            y = n["bbox"][1]
            tit = [s for s in ss if s is not n and abs(s["bbox"][1]-y) < 8 and 'Dingbats' not in s["font"] and s["size"]>13]
            star = any('Dingbats' in s["font"] and abs(s["bbox"][1]-y)<8 for s in ss)
            accs = [s for s in tit if s["text"].strip(' ´')=='' and '´' in s["text"]]
            tit = [s for s in tit if s not in accs]
            parts=[]
            for s in sorted(tit, key=lambda s:s["bbox"][0]):
                t=s["text"]
                if any(abs(a["bbox"][0]-s["bbox"][0])<3 for a in accs) and t and t[0] in ACC:
                    t=ACC[t[0]]+t[1:]
                parts.append(t)
            raw = "".join(parts)
            # '´´' spans are positioned over the next letter: sort puts them right before it
            title = re.sub(r'\s+',' ', fix(raw)).strip()
            heads.append(dict(num=int(n["text"]), title=title, page=pno, y=round(y,1), star=star))
    json.dump(heads, open(sys.argv[2],"w"), ensure_ascii=False, indent=0)
    nums=[h["num"] for h in heads]
    print(len(heads))
    print("missing", [i for i in range(1,max(nums)+1) if i not in nums])
    print("nonmono", [(a,b) for a,b in zip(nums,nums[1:]) if b!=a+1])
    print("odd titles", [h for h in heads if not h["title"] or re.search(r'[^\w\s,.!?\-–…\'"„”’()]', h["title"])])
