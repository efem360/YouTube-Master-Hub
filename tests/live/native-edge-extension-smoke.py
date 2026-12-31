"""Real Edge packed test extension via documented EdgeOptions; never change trust settings."""
import json,os,re,shutil,time,hashlib,zipfile
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.edge.service import Service
from playwright.sync_api import sync_playwright
artifact=Path('artifacts/native-edge-result.json');artifact.parent.mkdir(exist_ok=True)
result={'browser':'Microsoft Edge','provider':'GitHub Windows native Edge lab','status':'BLOCKED','source':os.environ.get('SOURCE_SHA'),'scope':'Test-packed exact public candidate, not store CRX/update or live YouTube','checks':[]}
driver=None;stage='binary and packaged candidate'
try:
    edge=Path(os.environ['EDGE_BINARY']);edgedriver=shutil.which('msedgedriver') or os.environ.get('EDGEDRIVER_BINARY');crx=Path('test-package/chrome.crx');manifest=json.loads(Path('test-package/chrome-manifest.json').read_text());assert edge.is_file() and edgedriver and crx.is_file();assert manifest['name']=='YouTube Master Hub' and manifest['manifest_version']==3;result['crxSha256']=hashlib.sha256(crx.read_bytes()).hexdigest()
    # The normal EdgeOptions packed extension capability; no policy override,
    # no disabled validation/trust flags, no browser-wide extension install.
    opts=Options();opts.binary_location=str(edge);opts.add_extension(str(crx.resolve()));opts.add_argument('--no-first-run')
    stage='native Edge session and packed extension load';driver=webdriver.Edge(service=Service(edgedriver,log_output=os.devnull),options=opts);cap=driver.capabilities;assert str(cap.get('browserName','')).lower() in ('microsoftedge','msedge');result['browserVersion']=cap.get('browserVersion','unknown');result['edgeDriverVersion']=cap.get('msedge',{}).get('msedgedriverVersion','unknown').split(' ')[0]
    addr=cap.get('ms:edgeOptions',{}).get('debuggerAddress','');assert re.fullmatch(r'(?:127\.0\.0\.1|localhost):\d+',addr);fixture=Path(__file__).with_name('browserstack-fixture.html').read_text();url='https://www.youtube.com/'
    with sync_playwright() as p:
        stage='connect actual Edge CDP';browser=p.chromium.connect_over_cdp('http://'+addr,timeout=15000);context=browser.contexts[0];context.route('**/*',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=fixture) if r.request.url==url and r.request.resource_type=='document' else r.abort());page=context.new_page();response=page.goto(url,wait_until='domcontentloaded',timeout=15000);assert response.status==200;assert page.title()=='YTMH controlled extension smoke';
        stage='actual Edge extension identity';deadline=time.monotonic()+15;worker=None
        while time.monotonic()<deadline:
            for w in context.service_workers:
                if not w.url.startswith('chrome-extension://'):continue
                try:m=w.evaluate('chrome.runtime.getManifest()')
                except Exception:continue
                if m.get('name')==manifest['name'] and m.get('version')==manifest['version'] and m.get('version_name')==manifest.get('version_name'):
                    worker=w;break
            if worker:break
            page.wait_for_timeout(150)
        assert worker is not None;page.locator('#ytmh-panel-host').wait_for(state='attached',timeout=12000);result['status']='FAIL';result['checks'].append('actual native Edge + exact active MV3 runtime and panel');
        tid=worker.evaluate(f"async u=>(await chrome.tabs.query({{url:u}}))[0]?.id",url);assert isinstance(tid,int)
        def state():return worker.evaluate('async id=>chrome.tabs.sendMessage(id,{type:"YTMH_GET_PANEL_STATE"}).catch(()=>null)',tid)
        def wait(pred):
            deadline=time.monotonic()+12
            while time.monotonic()<deadline:
                st=state()
                if st and pred(st):return
                page.wait_for_timeout(100)
            raise RuntimeError('panel state timeout')
        stage='physical panel shortcuts';page.bring_to_front();wait(lambda s:s.get('ready') and not s.get('visible'));page.keyboard.press('Control+Alt+KeyY');wait(lambda s:s.get('visible'));page.keyboard.press('Control+Alt+KeyY');wait(lambda s:not s.get('visible'));result['checks'].append('physical shortcut open/close');
        stage='local hide restore';key='module.hide-community-posts.enabled';worker.evaluate('k=>chrome.storage.local.set({[k]:true})',key);page.wait_for_function('getComputedStyle(document.querySelector("#post")).display==="none"');assert page.locator('#normal-card').evaluate('el=>getComputedStyle(el).display')!='none';worker.evaluate('k=>chrome.storage.local.set({[k]:false})',key);page.wait_for_function('getComputedStyle(document.querySelector("#post")).display!=="none"');result['checks'].append('harmless local module hide/restore');
        stage='12-second native hold';page.wait_for_timeout(12000);assert page.title()=='YTMH controlled extension smoke';assert page.locator('video').count()==0;wait(lambda s:s.get('ready'));result['holdSeconds']=12;result['checks'].append('native Edge still usable >10s');result['status']='PASS';page.close()
except Exception as e:result['stage']=stage;result['failureType']=type(e).__name__
finally:
    if driver:
        try:driver.quit()
        except Exception:result['status']='FAIL';result['stage']='cleanup'
    artifact.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('Native Edge extension:',result['status'],'stage:',result.get('stage','completed'),'checks:',len(result['checks']));
    if result['status']!='PASS':raise SystemExit(1)
