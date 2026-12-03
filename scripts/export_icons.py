"""Render the existing vector app icon for iOS and web installation."""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
dest=root/'public/icons';dest.mkdir(exist_ok=True)
svg=base64.b64encode((root/'public/icon.svg').read_bytes()).decode()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True)
    page=browser.new_page(viewport={'width':1024,'height':1024},device_scale_factor=1)
    page.set_content(f'<body style="margin:0;background:#101020"><img width="1024" height="1024" src="data:image/svg+xml;base64,{svg}"></body>')
    page.locator('img').screenshot(path=str(dest/'icon-1024.png'))
    browser.close()
with Image.open(dest/'icon-1024.png') as original:
    for size,name in [(192,'icon-192.png'),(512,'icon-512.png'),(180,'apple-touch-icon.png')]:
        original.convert('RGB').resize((size,size),Image.Resampling.LANCZOS).save(dest/name)
    original.convert('RGB').save(root/'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
