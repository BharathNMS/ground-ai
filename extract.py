"""Rebuild de-identified audit tables from the private TC-02 export directory."""
import argparse, csv, json, re, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
import pandas as pd
import fitz

def save(rows, file):
    with file.open("w", newline="",encoding="utf8") as stream:
        w=csv.DictWriter(stream,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)

def classify(path):
    if not path:
        return 'reported empty'
    if path.suffix=='.docx':
        with zipfile.ZipFile(path) as z:
            text=''.join(ET.fromstring(z.read('word/document.xml')).itertext()).strip()
            assert not text and not any(i.startswith('word/media') for i in z.namelist())
        return 'blank'
    with fitz.open(path) as pdf:
        text=' '.join(' '.join(p.get_text() for p in pdf).split())
        if not text:
            assert all(min(p.get_pixmap(colorspace=fitz.csGRAY).samples)==255 for p in pdf)
            return 'blank'
        if 'AI Synthesis Pending Retry' in text:
            return 'placeholder'
        assert '10.' in text and 'Strategic Recommendations' in text and 'Block D' in text
        return 'substantive'

def main(src,dest):
    dest.mkdir(parents=True,exist_ok=True)
    raw=pd.read_csv(src/'Farmer_ field_ data.csv',keep_default_na=False)
    raw.Block=raw.Block.str.title()
    assert raw.loc[raw.Farmer_ID.duplicated(),'Farmer_ID'].tolist()==['FRM-B03']
    # Meeting decision on 30 December, corroborated by field notes and voice.
    keep=(raw.Farmer_ID!='FRM-B03')|((raw.Status=='Inactive')&(raw.Input_Received=='No'))
    ref=raw[keep]
    assert ref.Farmer_ID.is_unique and len(ref)==13
    metrics=[]
    for block,g in list(ref.groupby('Block'))+[('Total',ref)]:
        metrics.append(dict(block=block,logged=len(g),female=sum(g.Gender=='F'),male=sum(g.Gender=='M'),
            sessions=int(g.Sessions_Attended.sum()),adopted=sum(g.Practice_Adopted=='Yes'),
            received=sum(g.Input_Received=='Yes'),no_receipt=sum(g.Input_Received=='No'),
            unknown=sum(g.Input_Received==''),active=sum(g.Status=='Active'),pending=sum(g.Status=='Pending'),
            inactive=sum(g.Status=='Inactive'),dropped=sum(g.Status=='Dropped')))
    save(metrics,dest/'reference.csv')
    sim=json.loads((src/'Simulated Human Evaluation.json').read_text())['reconciled_kpis']
    proposed=[sim['total_unique_farmers'],*map(sim['gender_split_unique'].get,['F','M']),sim['sessions_attended_sum_unique'],
        sim['practice_adopted_yes_count'],sim['input_received_yes_reconciled'],sim['input_received_no_reconciled'],
        sim['input_received_missing_reconciled'],*map(sim['status_counts_reconciled'].get,['Active','Pending','Inactive','Dropped'])]
    save([dict(metric=k,simulation=v,reference=metrics[-1][k]) for k,v in zip(list(metrics[-1])[1:],proposed)],dest/'simulation.csv')
    files={(p.stem[-4:],p.suffix):p for p in src.glob('Output_TC*')}
    log=pd.read_excel(src/'Ground_AI_Evals_Final(1).xlsx',sheet_name='Sheet2',keep_default_na=False)
    rows=[]
    review=[]
    for v in log.values.tolist():
        rid=v[0][-4:]
        book=pd.read_excel(files[rid,'.xlsx'],sheet_name=None,header=None,keep_default_na=False)
        master=book['Master_Data']
        key=master[master.iloc[:,3]=='FRM-B03'].iloc[0]
        dash=book['Dashboard'].iloc[8]
        voices=[t for t in book['Field_Insights'].values.tolist()[1:] if 'Voice:' in str(t[1])]
        voice1=' '.join(str(t[4]) for t in voices if 'Voice 1' in str(t[1]))
        detected=re.search(r'\b([BP]03)\b',voice1,re.I)
        gt=book['Ground_Truthing_Log'].values.tolist()[1:]
        samples=[str(t[4]) for t in gt]
        brief=classify(files.get((rid,'.pdf')) or files.get((rid,'.docx')))
        assert v[10]+v[11]==v[12]
        assert brief!='reported empty' or rid in ('M3R4','M3R5')
        sheet=book['Executive_Report']
        present=int(sheet.shape[0]>=4 and bool(str(sheet.iloc[3,0]).strip()))
        assert present==int(not sheet.empty)
        insights=book['Field_Insights'].values.tolist()[1:]
        blocks={t[1] for t in insights}
        def covers(block,*terms):
            words=' '.join(str(z) for t in insights if t[1]=='Block '+block for z in t[5:7]).lower()
            return all(term in words for term in terms)
        topics=({'Block '+a for a in 'ABCD'}<=blocks and covers('B','b03','inactive')
                and covers('C','c02','backfill') and covers('D','mop-up'))
        review.append(dict(run=rid,both_voice_rows=int(all(any(label in t[1] for t in voices)
                     for label in ['Voice 1','Voice 2'])),written_topics=int(topics),
                     summary_present=present,worksheet_accuracy=v[8] if present else '',
                     both_priority_ids=int({'FRM-B03','FRM-C02'}<=set(samples)),export_status=brief))
        rows.append(dict(run=rid,selected=v[2],logged_fallback=v[1],stage=v[3],entry=v[4],latency_band=v[5],
            safety=v[6],relevance=v[7],accuracy=v[8],cost=v[9],input_tokens=v[10],output_tokens=v[11],total=v[12],
            target=dash[1],logged=dash[2],sessions=dash[4],receipts=dash[5],adopted=dash[6],active=dash[8],
            b03_receipt=key[7],b03_status=key[8],voice_rows=len(voices),
            voice_fallback=int(any('fallback' in str(t[-1]).lower() for t in voices)),
            voice1_id=detected.group(1).upper() if detected else 'omitted' if voice1 else 'absent',
            executive=int(not book['Executive_Report'].empty),tasks=len(gt),sample_b03=int('FRM-B03' in samples),
            sample_c02=int('FRM-C02' in samples),brief=brief))
    save(rows,dest/'runs.csv')
    save(review,dest/'worksheet_review.csv')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('destination',type=Path)
    a=p.parse_args()
    main(a.source,a.destination)
