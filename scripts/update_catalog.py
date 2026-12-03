"""Refresh cached catalog, official TCG restrictions and exact named relationships."""
import json, re, unicodedata
from pathlib import Path
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/data'
CACHE = ROOT / '.catalog-cache'
CACHE.mkdir(exist_ok=True)
def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
def fetch(url):
    r=requests.get(url, timeout=90); r.raise_for_status(); return r
def key(s):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', s)).strip().casefold().replace('’', "'")

raw=fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes').json()['data']
pt={c['id']:c for c in fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?language=pt').json()['data']}
save(CACHE/'raw.json',raw)
cards=[]
previous={c['id']:c for c in json.loads((OUT/'cards.json').read_text(encoding='utf8'))} if (OUT/'cards.json').exists() else {}
fields=['id','name','type','humanReadableCardType','desc','race','archetype','atk','def','level','attribute','scale','linkval','linkmarkers']
for c in raw:
    if c['name']=='???': continue
    d={k:c[k] for k in fields if k in c}
    m=(c.get('misc_info') or [{}])[0]
    d.update({k:m[k] for k in ['formats','tcg_date','ocg_date','konami_id'] if k in m})
    if c['id'] in pt:
        d.update(name_pt=pt[c['id']]['name'],desc_pt=pt[c['id']]['desc'],pt_source='ygoprodeck')
    old=previous.get(c['id'],{})
    if old.get('desc')==c.get('desc') and old.get('pt_source') in ('konami','machine','editorial'):
        d.update({k:old[k] for k in ('name_pt','desc_pt','pt_source','pt_source_url','pt_review') if k in old})
    cards.append(d)
byname={key(c['name']):c for c in cards}
source='https://www.yugioh-card.com/en/limited/'
soup=BeautifulSoup(fetch(source).text,'html.parser')
link=next(a['href'] for a in soup.select('a[href]') if 'View the list here' in a.get_text())
from urllib.parse import urljoin
link=urljoin(source,link)
soup=BeautifulSoup(fetch(link).text,'html.parser')
entries={}; unmatched=[]
for row in soup.select('table tr'):
    cols=[c.get_text(' ',strip=True) for c in row.select('td')]
    if len(cols)<4 or cols[2] not in ['Forbidden','Limited','Semi-Limited']: continue
    card=byname.get(key(cols[1]))
    if not card: unmatched.append(cols[1]); continue
    entries[str(card['id'])]={'advanced':cols[2],'traditional':cols[3]}
if len(entries)<150 or unmatched:
    raise RuntimeError(f'Banlist incomplete: {len(entries)} matches, missing {unmatched}')
save(OUT/'banlist.json',{'source':link,'title':soup.select_one('h1').get_text(' ',strip=True),'checkedAt':datetime.now(timezone.utc).isoformat(),'entries':entries})
relations={}
for c in cards:
    for mention in re.findall(r'"([^"\n]+)"',c.get('desc','')):
        other=byname.get(key(mention))
        if other and other['id']!=c['id']:
            relations.setdefault(str(c['id']),set()).add(other['id'])
            relations.setdefault(str(other['id']),set()).add(c['id'])
save(OUT/'relations.json',{k:sorted(v) for k,v in relations.items()})
save(OUT/'cards.json',sorted(cards,key=lambda c:c['name']))
save(OUT/'catalog-meta.json',{'count':len(cards),'source':'https://ygoprodeck.com/api-guide/','checkedAt':datetime.now(timezone.utc).isoformat(),'scope':'TCG/OCG; independent catalog, not an official completeness certification'})
print('Cards',len(cards),'PT matched',sum(bool(c.get('name_pt')) for c in cards),'official restrictions',len(entries),'relations',len(relations))
