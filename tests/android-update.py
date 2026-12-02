"""1.1 smoke test on the dedicated QA Android WebView (not a browser copy)."""
import subprocess,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ADB='E:/DevTools/android-sdk/platform-tools/adb.exe'
def adb(*args):return subprocess.check_output([ADB,'-s','emulator-5580',*args],text=True).strip()
adb('shell','am','start','-n','com.yugiohtcg/.MainActivity');time.sleep(3)
pid=adb('shell','pidof','com.yugiohtcg');assert pid
adb('forward','tcp:9223','localabstract:webview_devtools_remote_'+pid)
with sync_playwright() as p:
 browser=p.chromium.connect_over_cdp('http://127.0.0.1:9223',no_defaults=True)
 page=browser.contexts[0].pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 expect(page.locator('.hero')).to_be_visible(timeout=45000)
 assert page.evaluate('window.Capacitor.isNativePlatform()')
 # Preserve QA emulator storage before testing a clean-install state.
 Path('.catalog-cache/qa-emulator-storage.json').write_text(page.evaluate('JSON.stringify(localStorage)'),encoding='utf8')
 page.evaluate("localStorage.removeItem('duel-atlas-v1')");page.reload()
 expect(page.locator('.hero')).to_be_visible(timeout=30000)
 assert page.evaluate("JSON.parse(localStorage.getItem('duel-atlas-v1')).decks.length")==0
 page.get_by_label('Grid density').select_option('mini')
 search=page.get_by_placeholder('Buscar nome, arquétipo ou ID…');search.fill('10000010')
 expect(page.locator('.card-tile')).to_have_count(1)
 assert page.locator('.card-tile img').evaluate('i=>i.complete&&i.naturalWidth>0')
 page.locator('.art-button').click()
 expect(page.locator('.summary-label')).to_contain_text('Resumo editorial')
 page.get_by_role('button',name='Adicionar',exact=True).click()
 page.locator('.card-dialog').get_by_role('button',name='Fechar',exact=True).click()
 page.get_by_label('Banlist',exact=True).select_option('Forbidden');search.fill('55144522')
 expect(page.locator('.card-tile')).to_have_count(1)
 page.locator('.art-button').click();expect(page.locator('.related-panel')).to_contain_text('Proibida')
 page.get_by_role('button',name='Adicionar',exact=True).click()
 page.locator('.card-dialog').get_by_role('button',name='Fechar',exact=True).click()
 page.get_by_role('button',name='Menu',exact=True).click()
 page.locator('.sidebar nav').get_by_role('button',name='Meus decks').click();page.locator('.deck-portal').click()
 expect(page.locator('.ban-issue')).to_contain_text('Proibida')
 page.get_by_role('button',name='YDK',exact=True).click();time.sleep(2)
 state=adb('shell','dumpsys','activity','activities')
 assert 'ChooserActivity' in state or 'ResolverActivity' in state
 adb('shell','input','keyevent','4')
 page.reload();expect(page.locator('.hero')).to_be_visible()
 assert len(page.evaluate("JSON.parse(localStorage.getItem('duel-atlas-v1')).decks[0].main"))==2
 assert not errors,errors
 Path('docs/android-update-report.json').write_text(json.dumps({'version':'1.1.0','device':'dedicated Android 15 emulator','nativePlatform':True,'cleanCollection':True,'localImageDecode':True,'compactGrid':True,'officialBanFilter':True,'deckWarning':True,'nativeYdkShareSheet':True,'localPersistence':True,'javascriptErrors':errors,'native3D':'separate test required','googleInteractiveLogin':'not exercised','physicalDevice':'not tested'},indent=2),encoding='utf8')
 print('Android 1.1 native smoke passed',flush=True)
 browser.close()
