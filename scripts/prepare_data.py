import json,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'CardsTCG/public/data';out.mkdir(parents=True,exist_ok=True)
cards=json.loads((root/'recuperado/catalogo.json').read_text(encoding='utf-8'));byname={c['name']:c for c in cards}
def save(name,x): (out/name).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
save('cards.json',cards)
img=root/'CardsTCG/public/cards';img.mkdir(exist_ok=True)
for f in (root/'dados/imagens').glob('*.jpg'):shutil.copy2(f,img/f.name)
save('images.json',[int(f.stem) for f in img.glob('*.jpg')])
d=json.loads((root/'recuperado/chaos-ra.json').read_text(encoding='utf-8'))
def expand(a):return [byname[n]['id'] for n,q,*_ in a for i in range(q)]
decks=[{'id':'chaos-ra','name':'Chaos Rá — Império das Trevas','format':'casual','main':expand([x for a in d['sections'].values() for x in a]),'extra':expand(d['extras']),'side':expand(d['reserves'])}]
for i,(n,d) in enumerate(json.loads((root/'recuperado/cinco-decks.json').read_text(encoding='utf-8')).items()):decks.append({'id':f'classic-{i}','name':n,'format':'casual','main':expand([[c['name'],c['qty']] for c in d['cards']]),'extra':[],'side':expand([[n,1] for n in d['reserves']])})
private=root/'CardsTCG/.catalog-cache';private.mkdir(exist_ok=True)
(private/'personal-decks-backup.json').write_text(json.dumps(decks,ensure_ascii=False),encoding='utf-8')
print('Prepared',len(cards),'cards; personal recovery decks saved outside public assets')
