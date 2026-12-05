"""Include official collector cards absent from the independent API.
IDs are explicitly internal; never represent these as printed passcodes.
"""
import json,re
from pathlib import Path
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
p=root/'public/data/cards.json';cards=json.loads(p.read_text(encoding='utf8'))
items=[(5297,'Card of Last Will','Cartão de Última Vontade','Trap Card','Normal',None,None,None,None,'If the ATK of a monster(s) you control becomes 0 by a card effect: Draw until you have 5 cards in your hand.'),(10321,'Legendary Dragon of White','Lendário Dragão de Branco','XYZ Monster','Dragon','LIGHT',8,3000,2500,'3 Level 8 monsters\nMust be Xyz Summoned and cannot be Special Summoned by other ways. If this card attacks your opponent directly and reduces their LP to 0, while it has an Xyz Material attached that was originally Dragon-Type, you win the Match.'),(10322,'Legendary Magician of Dark','Lendário Mago de Negro','XYZ Monster','Spellcaster','DARK',7,2500,2100,'3 Level 7 monsters\nMust be Xyz Summoned and cannot be Special Summoned by other ways. If this card attacks your opponent directly and reduces their LP to 0, while it has an Xyz Material attached that was originally Spellcaster-Type, you win the Match.')]
for cid,name,pt,typ,race,attr,level,atk,defense,desc in items:
 if any(c.get('konami_id')==cid for c in cards):continue
 soup=BeautifulSoup((root/f'.catalog-cache/supplement-{cid}.html').read_bytes(),'lxml')
 text=soup.select_one('.item_box_text').get_text(' ',strip=True).removeprefix('Texto do Card ').replace('<br>','\n')
 codes=sorted(set(re.findall(r'\b(?:LC04|WSUP|2012|2013)-[A-Z]{2}\d{3}\b',soup.get_text())))
 card=dict(id=1000000000+cid,konami_id=cid,name=name,name_pt=pt,type=typ,race=race,attribute=attr,level=level,atk=atk,desc=desc,desc_pt=text,pt_source='konami',pt_source_url=f'https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=2&cid={cid}&request_locale=pt',passcode=None,catalog_only=True,not_official_duel=True,card_sets=[{'set_code':code,'set_name':'Konami','set_rarity':''} for code in codes])
 card['def']=defense;cards.append(card)
p.write_text(json.dumps(sorted(cards,key=lambda c:c['name']),ensure_ascii=False,separators=(',',':')),encoding='utf8')
for file in ['tests/home-localization.test.js','swift-native/Tests/DeckRulesTests.swift']:
 p=root/file;p.write_text(p.read_text(encoding='utf8').replace('14710','14713'),encoding='utf8')
p=root/'public/data/catalog-meta.json';m=json.loads(p.read_text());m['count']=len(cards);m['collectorOnly']=3;p.write_text(json.dumps(m),encoding='utf8')
print('Catalog with collector records:',len(cards))
