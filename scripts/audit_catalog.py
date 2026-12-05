import json,re,time,requests
from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
root=Path('.'); cache=root/'.catalog-cache/official-audit';cache.mkdir(exist_ok=True)
s=requests.Session();entries={}
for page in range(1,251):
 f=cache/f'{page}.html'
 if not f.exists():
  r=s.get('https://www.db.yugioh-card.com/yugiohdb/card_search.action',params={'ope':1,'request_locale':'pt','sess':1,'rp':100,'page':page},timeout=60);r.raise_for_status();f.write_text(r.text,encoding='utf8');time.sleep(.35)
 soup=BeautifulSoup(f.read_text(encoding='utf8'),'lxml');rows=soup.select('.t_row')
 for row in rows:entries[int(row.select_one('input.cid')['value'])]=row.select_one('.card_name').get_text(' ',strip=True)
 print('page',page,'official',len(entries),flush=True)
 count=len(rows);soup.decompose();del rows,soup
 import gc;gc.collect()
 if count<100:break
cards=json.loads((root/'public/data/cards.json').read_text(encoding='utf8'));known={c.get('konami_id') for c in cards}
report={'checkedAt':datetime.now(timezone.utc).isoformat(),'scope':'Official Portuguese TCG database index, not Rush Duel or all regional releases','officialCount':len(entries),'matched':len(set(entries)&known),'missingOfficial':[{'konami_id':i,'name':n} for i,n in entries.items() if i not in known],'source':'https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=pt'}
(root/'public/data/catalog-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print('Audit complete:', report['officialCount'], report['matched'],len(report['missingOfficial']),flush=True)
