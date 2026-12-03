"""Cache the Portuguese Konami catalog, join by Konami ID, retain provenance."""
import json,time,re
from pathlib import Path
import requests
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
CACHE=ROOT/'.catalog-cache/konami-pt';CACHE.mkdir(parents=True,exist_ok=True)
session=requests.Session(); entries={}; previous=None
for page in range(1,251):
    cached=CACHE/f'{page}.html'
    if not cached.exists():
        time.sleep(.5)
        for attempt in range(3):
            try:
                r=session.get('https://www.db.yugioh-card.com/yugiohdb/card_search.action',params={'ope':1,'request_locale':'pt','sess':1,'rp':100,'page':page},timeout=60)
                r.raise_for_status();cached.write_text(r.text,encoding='utf8');break
            except requests.RequestException:
                if attempt==2:raise
                time.sleep(5)
    soup=BeautifulSoup(cached.read_text(encoding='utf8'),'lxml')
    rows=soup.select('.t_row'); signature=tuple(x.select_one('input.cid')['value'] for x in rows)
    if not rows:break
    if signature==previous:raise RuntimeError('Pagination did not advance')
    previous=signature
    for row in rows:
        cid=int(row.select_one('input.cid')['value'])
        name=row.select_one('.card_name').get_text(' ',strip=True)
        blocks=row.select('.box_card_text')
        desc='\n'.join(b.get_text('\n',strip=True) for b in blocks)
        pendulum=row.select_one('.box_card_pen_effect')
        if pendulum:
            desc='[Efeito de Pêndulo]\n'+pendulum.get_text('\n',strip=True)+'\n\n[Efeito de Monstro]\n'+desc
        desc=re.sub(r'\n{3,}','\n\n',desc)
        if name and desc:entries[cid]={'name':name,'desc':desc}
    print('Official PT page',page,'records',len(entries),flush=True)
    if len(rows)<100:break
else:raise RuntimeError('Unexpected catalog size')
path=ROOT/'public/data/cards.json';cards=json.loads(path.read_text(encoding='utf8'))
backup=ROOT/'.catalog-cache/cards-before-pt.json'
if not backup.exists():backup.write_bytes(path.read_bytes())
matched=0
for c in cards:
    entry=entries.get(c.get('konami_id'))
    if entry:
        c.update(name_pt=entry['name'],desc_pt=entry['desc'],pt_source='konami',pt_source_url=f"https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=2&cid={c['konami_id']}&request_locale=pt")
        matched+=1
    elif c.get('desc_pt'):c.setdefault('pt_source','ygoprodeck')
path.write_text(json.dumps(cards,ensure_ascii=False,separators=(',',':')),encoding='utf8')
report={'officialRecords':len(entries),'matched':matched,'total':len(cards),'missing':[c['id'] for c in cards if not c.get('name_pt') or not c.get('desc_pt')]}
(CACHE/'report.json').write_text(json.dumps(report),encoding='utf8')
print('DONE matched',matched,'remaining',len(report['missing']),flush=True)
