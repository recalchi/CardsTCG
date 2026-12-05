"""Prepare self-contained native resources from the reviewed shared catalog."""
from pathlib import Path
import shutil,json,re
root=Path(__file__).resolve().parents[1]
out=root/'swift-native/Resources';out.mkdir(parents=True,exist_ok=True)
for name in ['cards','banlist','relations','summaries','recipes','market-snapshot']:
 shutil.copy2(root/f'public/data/{name}.json',out/f'{name}.json')
for path in (root/'public/cards').glob('*.jpg'):shutil.copy2(path,out/path.name)
shutil.copy2(root/'public/card-back.jpg',out/'card-back.jpg')
labels={}
for quoted,bare,value in re.findall(r"(?:'([^']+)'|(\w+)):\s*'([^']+)'",(root/'src/localization.js').read_text(encoding='utf8')):labels[quoted or bare]=value
labels.update({'Forbidden':'Proibida','Limited':'Limitada','Semi-Limited':'Semilimitada','DARK':'TREVAS','LIGHT':'LUZ','EARTH':'TERRA','FIRE':'FOGO','WATER':'ÁGUA','WIND':'VENTO','DIVINE':'DIVINO'})
(out/'labels.json').write_text(json.dumps(labels,ensure_ascii=False),encoding='utf8')
shutil.copytree(root/'ios/App/App/Assets.xcassets/AppIcon.appiconset',out/'Assets.xcassets/AppIcon.appiconset',dirs_exist_ok=True)
(out/'Assets.xcassets/Contents.json').write_text('{"info":{"author":"xcode","version":1}}')
shutil.copy2(root/'ios/App/App/PrivacyInfo.xcprivacy',out/'PrivacyInfo.xcprivacy')
print('Native resources prepared:',len(list(out.rglob('*'))))

for audio in (root/"public/audio").iterdir():
 if audio.suffix in [".wav",".mp3"]: shutil.copy2(audio,out/audio.name)
