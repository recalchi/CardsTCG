import json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 browser=p.webkit.launch(headless=True) if os.environ.get('ATLAS_BROWSER')=='webkit' else p.chromium.launch(channel='msedge',headless=True)
 context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 context.add_init_script("window.testAudio=[];const NativeAudio=window.Audio;window.Audio=function(...args){const a=new NativeAudio(...args);window.testAudio.push(a);return a;}")
 page=context.new_page()
 def wait_audio(expression):
  deadline=time.monotonic()+30
  while time.monotonic()<deadline:
   if page.evaluate(expression): return
   page.wait_for_timeout(200)
  raise AssertionError('Audio condition did not become true: '+expression)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ.get('ATLAS_URL','http://127.0.0.1:4173'));expect(page.locator('.hero')).to_be_visible(timeout=60000)
 search=page.get_by_placeholder('Buscar nome, arquétipo ou ID…');search.fill('Liberação das Almas')
 expect(page.locator('.card-tile')).to_have_count(1);page.locator('.art-button').click()
 expect(page.get_by_label('Trilha da carta')).to_have_value('password')
 wait_audio("window.testAudio.some(a=>a.src.endsWith('password.mp3') && a.currentTime>0 && !a.paused)")
 page.get_by_label('Trilha da carta').select_option('input-name')
 wait_audio("window.testAudio.some(a=>a.src.endsWith('input-name.mp3') && a.currentTime>0 && !a.paused)")
 page.get_by_role('button',name='♫ Silenciar',exact=True).click()
 wait_audio("window.testAudio.filter(a=>a.loop).every(a=>a.paused)")
 expect(page.locator('.collector-ids')).to_contain_text('05758500')
 page.get_by_label('Printing',exact=True).select_option('MRD-PT058')
 page.locator('.card-dialog').get_by_role('button',name='Favoritas',exact=True).click()
 page.screenshot(path='deliverables/card-market-mobile.png',full_page=True)
 page.locator('.card-dialog').get_by_role('button',name='Fechar',exact=True).click()
 assert page.evaluate('window.testAudio.filter(a=>a.loop).every(a=>a.paused)')
 page.locator('.scope-tabs').first.get_by_role('button',name='Favoritas',exact=True).click()
 page.get_by_label('Quantity 5758500').fill('3')
 page.get_by_label('Edition 5758500').select_option('MRD-PT058')
 expect(page.get_by_label('Purchase request')).to_contain_text('3x Libertar Almas')
 expect(page.get_by_label('Purchase request')).to_contain_text('MRD-PT058')
 page.screenshot(path='deliverables/wishlist-mobile.png',full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.locator('.scope-tabs').first.get_by_role('button',name='Todas as cartas',exact=True).click();search.fill('23995348');page.locator('.art-button').click()
 expect(page.locator('.summon-diagram')).to_contain_text('Polimerização')
 expect(page.locator('.summon-flow img')).to_have_count(5)
 page.locator('.card-dialog').get_by_role('button',name='Fechar',exact=True).click()
 page.reload();expect(page.locator('.hero')).to_be_visible();search.fill('05758500');page.locator('.art-button').click()
 expect(page.get_by_label('Trilha da carta')).to_have_value('input-name')
 expect(page.get_by_role('button',name='♫ Ativar música',exact=True)).to_be_visible()
 assert not errors,errors
 Path('deliverables/shopping-audio-e2e.json').write_text(json.dumps({'passed':True,'engine':os.environ.get('ATLAS_BROWSER','chromium'),'viewport':'390x844','audioPlayed':True,'trackSwitch':True,'mutePersisted':True,'wishlistQuantityAndEdition':True,'fusionDiagram':True,'errors':errors}))
 browser.close()
