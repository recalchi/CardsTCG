import json,re,requests
from pathlib import Path
from datetime import datetime,timezone
root=Path('.');cards=json.loads((root/'public/data/cards.json').read_text(encoding='utf8'));raw=json.loads((root/'.catalog-cache/current-raw.json').read_text(encoding='utf8'));byid={c['id']:c for c in raw}
translations={100462101:('Aprendiz de Mago da Lâmpada','(Este card é sempre considerado um card "Magistus".)\nSe você tiver um monstro Mago ou um Monstro de Fusão banido, você pode Invocar este card por Invocação-Especial (da sua mão). Você só pode Invocar "Aprendiz de Mago da Lâmpada" por Invocação-Especial uma vez por turno desta forma. Se outro(s) monstro(s) Mago ou Monstro(s) de Fusão que você controla seria(m) destruído(s) em batalha ou por efeito de card, você pode, em vez disso, enviar 1 Magia da sua mão ou com a face para cima no campo para o Cemitério. Você só pode usar este efeito de "Aprendiz de Mago da Lâmpada" uma vez por turno.'),100462027:('Epístola Magistus','Ative 1 destes efeitos;\n● Adicione 1 Magia/Armadilha "Magistus", "Endymion" ou "Witchcrafter" do seu Deck à sua mão, exceto "Epístola Magistus".\n● Se houver 4 ou mais Magias com a face para cima no campo: Invoque por Invocação-Especial 1 monstro Mago do seu Deck.\nVocê só pode ativar 1 "Epístola Magistus" por turno. No turno em que ativar este card, você não pode Invocar por Invocação-Especial da mão, do Deck ou do Cemitério, exceto monstros Mago.')}
ids={c['id'] for c in cards}
for id,(name,desc) in translations.items():
 if id not in ids:
  r=byid[id];c={k:v for k,v in r.items() if k in ['id','name','type','desc','race','archetype','atk','def','level','attribute']};c.update(r.get('misc_info',[{}])[0]);c.update(name_pt=name,desc_pt=desc,pt_source='editorial');cards.append(c)
for c in cards:
 c['card_sets']=byid.get(c['id'],{}).get('card_sets',c.get('card_sets',[]))
 if c['id']==5758500:
  c['aliases']=['Liberação das Almas','Liberacao das Almas','Liberação de Almas','Liberación del Alma']
  codes=['OP25-PT009','MRD-PT058','SGX3-PTF14','SS04-PTA19','THSF-PT048','PMT-P058']
  c['card_sets'] += [{'set_code':code,'set_name':'Edição portuguesa — Konami','set_rarity':'Super Rara' if code.startswith(('OP25','THSF')) else 'Comum','source':c['pt_source_url']} for code in codes if code not in {x['set_code'] for x in c['card_sets']}]
 c['passcode']=str(c['id']).zfill(8) if c['id']<100000000 and c['type'] not in ['Token','Skill Card'] else None
(root/'public/data/cards.json').write_text(json.dumps(sorted(cards,key=lambda c:c['name']),ensure_ascii=False,separators=(',',':')),encoding='utf8')
relations={};name_map={c['name'].casefold():c for c in cards};recipes={}
for c in cards:
 for mention in re.findall(r'"([^"\n]+)"',c['desc']):
  other=name_map.get(mention.casefold())
  if other and other['id']!=c['id']:relations.setdefault(str(c['id']),set()).add(other['id']);relations.setdefault(str(other['id']),set()).add(c['id'])
 if 'Fusion' in c['type']:
  line=c['desc'].splitlines()[0];mats=[name_map[n.casefold()]['id'] for n in re.findall(r'"([^"\n]+)"',line) if n.casefold() in name_map]
  recipes[str(c['id'])]={'kind':'fusion','materials':mats,'requirement':line,'requirement_pt':c['desc_pt'].splitlines()[0],'method':24094653,'methodRole':'generic-example-not-universal','source':c.get('pt_source_url')}
 elif 'Ritual' in c['type'] and 'Monster' in c['type']:
  linked=[name_map[n.casefold()]['id'] for n in re.findall(r'"([^"\n]+)"',c['desc']) if n.casefold() in name_map and name_map[n.casefold()]['type']=='Spell Card']
  recipes[str(c['id'])]={'kind':'ritual','methods':linked,'requirement_pt':'Use a Magia de Ritual indicada e cumpra seus Tributos / Níveis. O texto da carta determina o procedimento.','requirement':'Use the indicated Ritual Spell and meet its Tribute / Level requirements. Card text defines the procedure.'}
(root/'public/data/relations.json').write_text(json.dumps({k:sorted(v) for k,v in relations.items()}),encoding='utf8');(root/'public/data/recipes.json').write_text(json.dumps(recipes,ensure_ascii=False),encoding='utf8')
stamp=datetime.now(timezone.utc).isoformat()
(root/'public/data/market-snapshot.json').write_text(json.dumps({'checkedAt':stamp,'source':'https://db.ygoprodeck.com/api/v7/cardinfo.php','entries':{str(c['id']):c.get('card_prices',[{}])[0] for c in raw if c['name']!='???'}},separators=(',',':')),encoding='utf8')
meta=json.loads((root/'public/data/catalog-meta.json').read_text());meta.update(count=len(cards),checkedAt=stamp);(root/'public/data/catalog-meta.json').write_text(json.dumps(meta),encoding='utf8')
print('Catalog',len(cards),'recipes',len(recipes),'sets',sum(len(c['card_sets']) for c in cards))
