"""Run against the dedicated QA emulator after installing the debug APK.
Uses WebView remote debugging, not a separate browser copy of the app.
"""
import json,subprocess,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ADB=os.environ.get('ADB','E:/DevTools/android-sdk/platform-tools/adb.exe')
SERIAL=os.environ.get('ANDROID_SERIAL','emulator-5580')
def adb(*args):return subprocess.check_output([ADB,'-s',SERIAL,*args],text=True).strip()
out=Path('docs/screenshots');out.mkdir(exist_ok=True,parents=True)
def forward():
 pid=adb('shell','pidof','com.yugiohtcg')
 assert pid,'Android app process missing'
 adb('forward','tcp:9223','localabstract:webview_devtools_remote_'+pid)
 return pid
adb('shell','am','start','-n','com.yugiohtcg/.MainActivity')
time.sleep(4);pid=forward()
with sync_playwright() as p:
 browser=p.chromium.connect_over_cdp('http://127.0.0.1:9223',no_defaults=True)
 page=browser.contexts[0].pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 expect(page.locator('.hero')).to_be_visible(timeout=30000)
 assert page.evaluate('window.Capacitor.isNativePlatform()')
 page.screenshot(path=str(out/'android-atlas.png'))
 page.get_by_placeholder('Buscar nome, arquétipo ou ID…').fill('10000010')
 expect(page.locator('.card-tile')).to_have_count(1)
 page.locator('.art-button').click()
 expect(page.locator('.summary-label')).to_contain_text('Resumo editorial')
 page.get_by_role('button',name='Inspecionar em 3D').click()
 page.wait_for_timeout(2500)
 webgl=page.locator('.three-stage canvas').count()>0 and page.locator('.three-fallback').count()==0
 page.screenshot(path=str(out/'android-card-3d.png'))
 page.get_by_role('button',name='Fechar',exact=True).click()
 page.get_by_role('button',name='Menu',exact=True).click()
 page.locator('.sidebar nav').get_by_role('button',name='Meus decks').click()
 page.locator('.deck-portal').first.click()
 expect(page.locator('.board-tabs button').first).to_contain_text('40')
 page.get_by_role('button',name='Duplicar',exact=True).click()
 page.locator('.quantity-control button').first.click()
 expect(page.locator('.board-tabs button').first).to_contain_text('39')
 page.get_by_role('button',name='YDK',exact=True).click()
 time.sleep(2)
 activity=adb('shell','dumpsys','activity','activities')
 shareOpened='ChooserActivity' in activity or 'ResolverActivity' in activity
 adb('shell','input','keyevent','4')
 assert shareOpened,'Native share sheet did not open'
 assert not errors,errors
 report={'date':'2026-12-02','package':'com.yugiohtcg','androidApi':adb('shell','getprop','ro.build.version.sdk'),'device':'Dedicated x86_64 emulator','nativePlatform':True,'catalogSearch':True,'reviewedSummary':True,'webglCanvas':webgl,'deckEdit':True,'nativeYdkSharing':shareOpened,'javascriptErrors':errors,'googleAccountLogin':'not exercised','physicalDevice':'not tested'}
 browser.close()
# Cold restart with emulator networking disabled verifies embedded data.
adb('shell','svc','wifi','disable');adb('shell','svc','data','disable')
try:
 adb('shell','am','force-stop','com.yugiohtcg');adb('shell','am','start','-n','com.yugiohtcg/.MainActivity');time.sleep(4);forward()
 with sync_playwright() as p:
  browser=p.chromium.connect_over_cdp('http://127.0.0.1:9223',no_defaults=True);page=browser.contexts[0].pages[0]
  expect(page.locator('.hero')).to_be_visible(timeout=30000)
  page.get_by_role('button',name='Menu',exact=True).click();page.locator('.sidebar nav').get_by_role('button',name='Meus decks').click();page.locator('.deck-portal').last.click()
  expect(page.locator('.board-tabs button').first).to_contain_text('39')
  report['offlineColdStart']=True;report['deckPersistedAfterProcessRestart']=True
  browser.close()
finally:
 adb('shell','svc','wifi','enable');adb('shell','svc','data','enable')
Path('docs/android-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
