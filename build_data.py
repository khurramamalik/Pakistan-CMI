"""Build dashboard/data.js from the CMI 2015-16 workbooks, the PCI 2024 ranking and the
HS2012 -> ISIC Rev.3 concordance (chained to ISIC Rev.4 via the UN ISIC 3.1 -> 4 correspondence).

Run:  python -I build_data.py
"""
import csv, json, glob, os, re, collections, sys
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "Data")
OUT = os.path.join(ROOT, "dashboard")
CORR = os.path.join(OUT, "ISIC31_ISIC4.txt")   # UN Statistics Division correspondence table
REGIONS = ["Pakistan", "Punjab", "Sindh", "KPK", "Balochistan", "Islamabad"]

# ---------------------------------------------------------------- CMI tables
files = sorted(glob.glob(os.path.join(DATA, "CMI2015-16 Table *.xlsx")))
rows, rowidx = [], {}
vars_, vals = [], {r: [] for r in REGIONS}
tables = []

def clean_label(h):
    h = re.sub(r"^\[\d+\]\s*", "", h)
    unit = "No." if "(No.)" in h else "Rs '000"
    h = re.sub(r"\s*\((No\.|Rs '000)\)\s*$", "", h).strip()
    return h, unit

for f in files:
    m = re.search(r"Table (\w+) (.+)\.xlsx", os.path.basename(f))
    tno, tname = m.group(1), m.group(2)
    tables.append({"id": "T" + tno, "name": tname})
    wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
    sheets = {}
    for reg in REGIONS:
        ws = wb[reg]
        allr = list(ws.iter_rows(values_only=True))
        sheets[reg] = allr
    hdr = sheets["Pakistan"][2]
    first = not rows
    if first:
        for r in sheets["Pakistan"][3:]:
            code = str(r[0]).strip()
            digits = 0 if code == "C" else len(code)
            rowidx[code] = len(rows)
            nm = r[2].strip().replace("ALL INDUSTIRES", "All industries")
            rows.append({"c": code, "l": digits, "n": nm, "a": 1 if r[3] == "&" else 0})
    # columns
    for ci in range(4, len(hdr)):
        label, unit = clean_label(hdr[ci])
        if unit == "No." and "establishments" in label and tno != "02":
            continue
        k = f"T{tno}_{ci - 3}"
        vars_.append({"k": k, "t": "T" + tno, "label": label, "unit": unit})
        for reg in REGIONS:
            col = [None] * len(rows)
            for r in sheets[reg][3:]:
                code = str(r[0]).strip()
                if code not in rowidx:
                    print("unknown code", reg, tno, code, file=sys.stderr); continue
                v = r[ci]
                if isinstance(v, (int, float)):
                    col[rowidx[code]] = round(v) if float(v).is_integer() else round(v, 2)
            vals[reg].append(col)
    print("loaded", tno, len(vars_))

# parent codes
for r in rows:
    c = r["c"]
    r["p"] = "" if c == "C" else ("C" if len(c) == 2 else c[:-1] if len(c) in (3, 4, 5) else "C")
    if len(c) == 5: r["p"] = c[:4] if c[:4] in rowidx else c[:3]
    if len(c) == 4: r["p"] = c[:3]

# ---------------------------------------------------------------- PCI & concordance
pci = {}
with open(os.path.join(DATA, "Product Complexity Rankings 2024.csv"), encoding="utf-8-sig") as fh:
    for r in csv.DictReader(fh):
        pci[r["HS Code"].zfill(4)] = dict(rank=int(r["PCI Rank"]), name=r["Product"], pci=float(r["PCI"]),
                                          trade=float(r["World Trade"]))
conc = list(csv.DictReader(open(os.path.join(DATA, "HS2012 to ISIC Condordance",
                                             "JobID-81_Concordance_H4_to_I3.CSV"), encoding="latin-1")))
hs6_to_i3 = {}
i3_desc = {}
for r in conc:
    k = {kk.lstrip("﻿ï»¿"): v for kk, v in r.items()}
    hs6_to_i3[k["HS 2012 Product Code"]] = k["ISIC Revision 3 Product Code"]
    i3_desc[k["ISIC Revision 3 Product Code"]] = k["ISIC Revision 3 Product Description"]
corr = collections.defaultdict(set)
for r in csv.DictReader(open(CORR, encoding="latin-1")):
    corr[r["ISIC31code"]].add(r["ISIC4code"])
cmi_classes = {r["c"] for r in rows if r["l"] == 4}

# HS4 -> {ISIC4 class: weight}
hs4_w = collections.defaultdict(lambda: collections.defaultdict(float))
hs4_n6 = collections.Counter()
hs4_unmatched = collections.Counter()
for hs6, i3 in hs6_to_i3.items():
    hs4 = hs6[:4]
    hs4_n6[hs4] += 1
    targets = [t for t in corr.get(i3, ()) if t in cmi_classes]
    if not targets:
        hs4_unmatched[hs4] += 1; continue
    # when an ISIC3 splits to several ISIC4 classes the weight is shared equally
    for t in targets:
        hs4_w[hs4][t] += 1.0 / len(targets)

class_acc = collections.defaultdict(lambda: dict(wt=0.0, wp=0.0, sw=0.0, sp=0.0, prods=[]))
for hs4, d in hs4_w.items():
    if hs4 not in pci: continue
    tot = sum(d.values())
    for cls, w in d.items():
        s = w / tot
        a = class_acc[cls]
        T = pci[hs4]["trade"]
        a["wt"] += s * T; a["wp"] += s * T * pci[hs4]["pci"]
        a["sw"] += s; a["sp"] += s * pci[hs4]["pci"]
        a["prods"].append([hs4, pci[hs4]["name"], round(pci[hs4]["pci"], 4), pci[hs4]["rank"],
                           round(s, 3), round(T), round(w, 2)])
classes = {}
for cls, a in class_acc.items():
    a["prods"].sort(key=lambda x: -x[5] * x[4])
    classes[cls] = {"pci": round(a["wp"] / a["wt"], 4), "pci_s": round(a["sp"] / a["sw"], 4),
                    "n": len(a["prods"]), "trade": round(a["wt"]), "prods": a["prods"]}

pci_ranked_total = len(pci)
pci_matched = sum(1 for h in hs4_w if h in pci)
pci_hs4_in_manuf = set(h for h in hs4_w)
print("HS4 in PCI:", pci_ranked_total, " matched to a CMI class:", pci_matched)
print("CMI classes:", len(cmi_classes), " with PCI:", len(classes))
print("missing:", sorted(cmi_classes - set(classes)))

# direct (naive) test: how many CMI classes would a code-for-code ISIC3 match produce?
naive = len({i for i in set(hs6_to_i3.values()) if i in cmi_classes})
print("naive Rev3==Rev4 code match would hit", naive, "classes (vs", len(classes), "with bridge)")

# mapping rows for CSV export: HS4, product, PCI, ISIC4 class, share
mapping = []
for cls, c in classes.items():
    for p in c["prods"]:
        mapping.append([p[0], p[1], p[2], p[3], cls, p[4]])

out = dict(regions=["Pakistan", "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Islamabad (ICT)"],
           rows=rows, vars=vars_, tables=tables, vals=vals, pci=classes,
           stats=dict(pci_total=pci_ranked_total, pci_matched=pci_matched, hs6=len(hs6_to_i3),
                      hs6_unmatched=sum(hs4_unmatched.values()), cmi_classes=len(cmi_classes),
                      classes_with_pci=len(classes), naive=naive))
js = "const DATA=" + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";"
open(os.path.join(OUT, "data.js"), "w", encoding="utf-8").write(js)
print("data.js", round(len(js) / 1e6, 2), "MB; rows", len(rows), "vars", len(vars_))
