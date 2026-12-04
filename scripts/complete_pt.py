"""Editorial machine translations only where the cached official/source PT is absent.
Public card text only; translations are marked nonofficial and never replace official PT.
Numeric values and exact quoted card references are checked before writing.
"""
import json,re,time,hashlib
from pathlib import Path
import requests
ROOT=Path(__file__).resolve().parents[1];CACHE=ROOT/'.catalog-cache/machine-pt';CACHE.mkdir(parents=True,exist_ok=True)
session=requests.Session()
def translate(text):
    path=CACHE/(hashlib.sha256(text.encode()).hexdigest()+'.json')
    if path.exists():return json.loads(path.read_text(encoding='utf8'))
    for attempt in range(3):
        try:
            time.sleep(.5)
            response=session.get('https://translate.googleapis.com/translate_a/single',params={'client':'gtx','sl':'en','tl':'pt','dt':'t','q':text},timeout=45)
            response.raise_for_status();result=''.join(x[0] for x in response.json()[0] if x[0])
            if not result:raise ValueError('Empty translation')
            path.write_text(json.dumps(result,ensure_ascii=False),encoding='utf8');return result
        except Exception:
            if attempt==2:raise
            time.sleep(5)
def batch(texts):
    result=re.split(r'\s*ZXQBREAKZXQ\s*',translate('\nZXQBREAKZXQ\n'.join(texts)))
    return result if len(result)==len(texts) else [translate(t) for t in texts]
path=ROOT/'public/data/cards.json';cards=json.loads(path.read_text(encoding='utf8'))
missing=[c for c in cards if not c.get('name_pt') or not c.get('desc_pt')]
for start in range(0,len(missing),20):
    group=missing[start:start+20]
    for c,name in zip(group,batch([c['name'] for c in group])):c.setdefault('name_pt',name.strip())
    print('Names',min(start+20,len(missing)),'/',len(missing),flush=True)
names={c['name']:c.get('name_pt',c['name']) for c in cards}
nested_names=sorted((n for n in names if '"' in n),key=len,reverse=True)
reference_pattern=re.compile(r'"('+ '|'.join(re.escape(n) for n in nested_names) + r'|[^"\n]+)"')
def prepare(c):
    refs=[]
    def protect(match):
        value=match.group(1);refs.append('"'+names.get(value,value)+'"');return f'ZXQREF{len(refs)-1}ZXQ'
    return reference_pattern.sub(protect,c['desc']),refs
def finish(c,text,refs):
    for i,value in enumerate(refs):
        marker=f'ZXQREF{i}ZXQ'
        if marker not in text:raise ValueError(f'Missing reference {c["id"]}')
        text=text.replace(marker,value)
    text=re.sub(r'\bcartões\b','cards',text,flags=re.I);text=re.sub(r'\bcartão\b','card',text,flags=re.I)
    text=re.sub(r'\bLP\b','PV',text);text=re.sub(r'\bGY\b','Cemitério',text)
    text=re.sub(r'\bChain Link\b','Elo da Corrente',text)
    if re.search(r'\b(You can|your opponent|from your Deck|this card|Once per turn)\b',text,re.I):
        raise ValueError(f'Untranslated gameplay text {c["id"]}')
    # Ignore thousands separators when comparing card numbers and life/attack values.
    numbers=lambda s: sorted(re.findall(r'\d+',re.sub(r'(?<=\d)[.,](?=\d{3}\b)','',s)))
    if numbers(c['desc'])!=numbers(text):raise ValueError(f'Numeric mismatch {c["id"]}')
    c.update(desc_pt=text.strip(),pt_source='machine',pt_review='unreviewed')
errors=[];done=0;group=[];size=0
def process(group):
    global done
    prepared=[prepare(c) for c in group]
    translations=batch([p[0] for p in prepared])
    for c,text,(_,refs) in zip(group,translations,prepared):
        try:finish(c,text,refs);done+=1
        except ValueError as e:errors.append(str(e))
    print('Effects',done,'/',len(missing),'checks failed',len(errors),flush=True)
for c in missing:
    if group and size+len(c['desc'])>3200:process(group);group=[];size=0
    group.append(c);size+=len(c['desc'])+30
if group:process(group)
# Save successful work, retain originals for failures; report must be resolved before release.
path.write_text(json.dumps(cards,ensure_ascii=False,separators=(',',':')),encoding='utf8')
(CACHE/'report.json').write_text(json.dumps({'translated':done,'errors':errors,'remaining':[c['id'] for c in cards if not c.get('desc_pt')]}),encoding='utf8')
print('DONE',done,'errors',errors,flush=True)
