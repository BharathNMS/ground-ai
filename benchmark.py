"""Calculate and test the TC-02 product benchmark. Python 3.10+, standard library."""
import csv
import sys
from fractions import Fraction as F
from itertools import product
from statistics import mean
from pathlib import Path
from io import StringIO

DATA = Path(__file__).resolve().parent / "data"
SCALES = dict(stage=(0,5), entry=(0,3), latency_band=(1,3), safety=(0,1),
              relevance=(1,3), accuracy=(0,3))
MODELS = ["M1","M2","M3"]

def read(name):
    with (DATA/name).open(encoding="utf-8",newline="") as f:
        return list(csv.DictReader(f))

def scale(raw, low, high):
    if not low <= raw <= high:
        raise ValueError("Rating outside its rubric range")
    return 100 * F(raw-low,high-low)

def fmt(score):
    return f"{float(score):.1f}"

def output(name, rows, build):
    buf = StringIO()
    writer = csv.DictWriter(buf, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    if build:
        (DATA/name).write_text(buf.getvalue(), encoding="utf-8")
    elif (DATA/name).read_text(encoding="utf-8") != buf.getvalue():
        raise ValueError(f"{name} does not match source scores")

def run(build=False):
    raw = read("runs.csv")
    ids = [m+"R"+str(i) for m in MODELS for i in range(1,6)]
    assert len(raw)==len(ids) and sorted(x["run"] for x in raw)==ids
    assert all(x['cost']=='' for x in raw)
    for lo,hi in SCALES.values():
        assert scale(lo,lo,hi)==0 and scale(hi,lo,hi)==100
    assert scale(2,1,3)==50
    scores = {r['run']:{k:scale(int(r[k]),*bounds) for k,bounds in SCALES.items()} for r in raw}
    runs = {k:mean(v.values()) for k,v in scores.items()}
    groups = {m:[x for x in ids if x.startswith(m)] for m in MODELS}
    means = [mean(runs[x] for x in groups[m]) for m in MODELS]
    assert [fmt(x) for x in means]==['79.3','66.6','26.9']
    result = []
    detail = []
    for m,score in zip(MODELS,means):
        g = groups[m]
        records = [r for r in raw if r['run'] in g]
        parts = {k:mean(scores[x][k] for x in g) for k in SCALES}
        assert mean(parts.values())==score
        joint = 0
        for r in records:
            x = r["run"]
            both = r["sample_b03"]==r["sample_c02"]=="1"
            brief = r["brief"]=="substantive"
            joint += both and brief
            detail.append(dict(run=x,**{k:fmt(v) for k,v in scores[x].items()},
                               index_100=fmt(runs[x]),summary=r['executive'],brief=int(brief),
                               both_ids=int(both),brief_and_both_ids=int(both and brief)))
        result.append(dict(model=m,selected=records[0]['selected'],attempts=len(g),
                           **{k:fmt(v) for k,v in parts.items()},index_100=fmt(score),
                           summaries=sum(int(r['executive']) for r in records),
                           briefs=sum(r['brief']=='substantive' for r in records),
                           both_ids=sum(r['sample_b03']==r['sample_c02']=='1' for r in records),
                           brief_and_both_ids=joint))
        print(m,fmt(score),"/ 100")
    assert [r['brief_and_both_ids'] for r in result]==[1,1,0]
    assert [r['summaries'] for r in result]==[5,4,0]
    assert [r['briefs'] for r in result]==[3,2,0]
    assert [r['both_ids'] for r in result]==[2,3,0]
    checks = []
    def check(label,values):
        if not values[0]>values[1]>values[2]:
            raise ValueError("Ranking changed in "+label)
        checks.append(dict(excluded=label,**dict(zip(MODELS,map(fmt,values)))))
    for k in SCALES:
        check(k,[mean(scores[x][t] for x in groups[m] for t in SCALES if t!=k) for m in MODELS])
    for omit in product(*(groups[m] for m in MODELS)):
        check(" ".join(omit), [mean(runs[x] for x in groups[m] if x not in omit) for m in MODELS])
    assert len(checks)==131
    output("benchmark.csv",result,build)
    output("run_scores.csv",detail,build)
    output("sensitivity.csv",checks,build)
    print("All 6 criterion and 125 run omission checks retained the same order.")
    print("All-attempt average:",fmt(mean(runs.values())))
    print("Matched brief and follow-up list:",[r["run"] for r in detail if r["brief_and_both_ids"]])

if __name__=="__main__":
    if not __debug__:
        raise RuntimeError("Use normal Python mode so assertions are enabled.")
    run("--build" in sys.argv)
