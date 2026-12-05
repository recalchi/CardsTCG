"""Stage the complete image cache for Hosting AFTER Capacitor sync.

Image assets stay out of Git and the APK. Never deploy an incomplete cache.
"""
import json, shutil
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
cards=json.loads((ROOT/'public/data/cards.json').read_text(encoding='utf8'))
cards=[c for c in cards if not c.get('catalog_only')]
source=ROOT/'.catalog-cache/art'
missing=[c['id'] for c in cards if not (source/f"{c['id']}.webp").exists()]
if missing:raise SystemExit(f'Missing {len(missing)} art files; finish scripts/cache_art.py first.')
bad=[]
for c in cards:
    path=source/f"{c['id']}.webp"
    try:
        with Image.open(path) as im:
            im.verify()
    except Exception:bad.append(c['id'])
if bad:raise SystemExit(f'Corrupt art files: {bad}')
dest=ROOT/'dist/art';dest.mkdir(exist_ok=True,parents=True)
for c in cards:shutil.copy2(source/f"{c['id']}.webp",dest/f"{c['id']}.webp")
print(f'{len(cards)} verified images staged for Firebase Hosting, not APK.')
