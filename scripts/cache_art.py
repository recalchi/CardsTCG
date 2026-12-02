"""Resumable, paced image download. Rehost images; never hotlink client requests."""
import json, time, io, threading
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import requests
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'.catalog-cache/art'; OUT.mkdir(parents=True,exist_ok=True)
cards=json.loads((ROOT/'.catalog-cache/raw.json').read_text(encoding='utf8'))
lock=threading.Lock(); last=[0.0]; local=threading.local()
def work(c):
    path=OUT/f"{c['id']}.webp"
    if path.exists(): return True
    for attempt in range(3):
        try:
            with lock:
                time.sleep(max(0,.2-(time.monotonic()-last[0])));last[0]=time.monotonic()
            if not hasattr(local,'session'):local.session=requests.Session()
            r=local.session.get(c['card_images'][0]['image_url'],timeout=35);r.raise_for_status()
            im=Image.open(io.BytesIO(r.content)).convert('RGB');im.thumbnail((480,720))
            temp=path.with_suffix('.partial');im.save(temp,format='WEBP',quality=83);temp.replace(path)
            return True
        except Exception:
            time.sleep(2*(attempt+1))
    return False
failed=[]
with ThreadPoolExecutor(max_workers=6) as pool:
    for i,(c,ok) in enumerate(zip(cards,pool.map(work,cards)),1):
        if not ok: failed.append(c['id'])
        if i%100==0: print(i,'/',len(cards),'failed',len(failed),flush=True)
(ROOT/'.catalog-cache/art-report.json').write_text(json.dumps({'total':len(cards),'failed':failed}))
print('DONE',len(cards),'failed',failed,flush=True)
