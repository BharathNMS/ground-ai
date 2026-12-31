"""Recalculate the public summary without private inputs or external dependencies."""
import csv
from collections import Counter
from pathlib import Path

def read(name):
    with (Path(__file__).parent/'data'/name).open(encoding='utf8') as f:
        return list(csv.DictReader(f))
runs=read('runs.csv')
assert {x['run'] for x in runs}=={'M%dR%d'%(m,r) for m in range(1,4) for r in range(1,6)} and len(runs)==15
ref=read('reference.csv')
for k in list(ref[0])[1:]:
    assert sum(int(x[k]) for x in ref[:-1])==int(ref[-1][k])
for x in ref:
    for fields in [('female','male'),('received','no_receipt','unknown'),('active','pending','inactive','dropped')]:
        assert sum(int(x[k]) for k in fields)==int(x['logged'])
for x in read('simulation.csv'):
    assert ref[-1][x['metric']]==x['reference']
for x in runs:
    assert int(x['input_tokens'])+int(x['output_tokens'])==int(x['total'])
    assert x['brief'] in ['blank','reported empty','placeholder','substantive']
pilot=read('pilot_flash_lite.csv')
assert len(pilot)==5 and all('3.5' in x['selected'] for x in pilot)
assert sum(x['stage']=='5' for x in pilot)==4
print('TC-01 pilot only, Flash-Lite stage 5 in 4/5')
print('TC-02 final case')
assert [x['stage'] for x in runs if x['run'].startswith('M1')]==list('44443')
assert [x['run'] for x in runs if x['brief']=='substantive']==['M1R1','M1R3','M1R4','M2R1','M2R2']
assert Counter(x['brief'] for x in runs)=={'substantive':5,'placeholder':3,'blank':5,'reported empty':2}
assert {x['run'] for x in runs if x['brief']=='reported empty'}=={'M3R4','M3R5'}
assert all((x['receipts'],x['active'])==('10','6') for x in runs)
assert (ref[-1]['received'],ref[-1]['active'])==('9','5')
assert sum(int(x['total']) for x in runs)==112448
for model in ['M1','M2','M3','All']:
    g=[x for x in runs if model=='All' or x['run'].startswith(model)]
    print(model, len(g),'attempts,',sum(int(x['stage'])>=4 for x in g),'at least stage 4,',sum(x['stage']=='5' for x in g),'stage 5,',
          sum(x['executive']=='1' and x['tasks']=='4' for x in g),'workbooks with synthesis and four tasks,',
          sum(x['brief']=='substantive' for x in g),'substantive briefs,',
          sum(int(x['total']) for x in g),'logged tokens')
print('Brief status',dict(Counter(x['brief'] for x in runs)))
print('Voice 1 identifier',dict(Counter(x['voice1_id'] for x in runs)))
print('Fallback evidence', [x['run'] for x in runs if x['logged_fallback']!='No' or x['voice_fallback']=='1'])
print('Dashboards matching reconciled receipts and active counts',
      sum(x['receipts']==ref[-1]['received'] and x['active']==ref[-1]['active'] for x in runs))

# Separate availability, task selection and conditional accuracy.
review=read('worksheet_review.csv')
assert len(review)==len(runs)
for x,y in zip(runs,review):
    assert x['run']==y['run'] and x['brief']==y['export_status']
    assert x['executive']==y['summary_present']
    assert y['worksheet_accuracy']==(x['accuracy'] if x['executive']=='1' else '')
    assert int(y['both_priority_ids'])==int(x['sample_b03'])*int(x['sample_c02'])
    assert int(y['both_voice_rows'])==int(x['voice_rows']=='2')
for model,counts,ratings in [('M1',[5,5,5,2,3],['2','2','2','2','3']),
                             ('M2',[4,4,4,3,2],['0','2','3','3']),
                             ('M3',[2,0,0,0,0],[])]:
    group=[r for r in review if r['run'].startswith(model)]
    observed=[sum(int(r[field]) for r in group) for field in
              ['both_voice_rows','written_topics','summary_present','both_priority_ids']]
    observed.append(sum(r['export_status']=='substantive' for r in group))
    scores=sorted(r['worksheet_accuracy'] for r in group if r['worksheet_accuracy'])
    assert observed==counts and scores==ratings
    print(model,'paired voice rows, topics, summaries, both IDs, briefs',observed,
          'worksheet ratings where present',scores)
