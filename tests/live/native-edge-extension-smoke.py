"""Real Edge packed test extension via documented EdgeOptions; never change trust settings."""
import json,os,re,shutil,time,hashlib
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.edge.service import Service
from playwright.sync_api import sync_playwright
# Inspect the actual browser-owned closed shadow tree with DevTools; do not
# modify attachShadow, runtime source, page events, or the browser security model.
# Interaction remains real browser keyboard/mouse input, never JS toggle/click.
class ClosedPanel:
    def __init__(self,context,page):
        self.page=page
        self.cdp=context.new_cdp_session(page)
        self.cdp.send('DOM.enable')
        document=self.cdp.send('DOM.getDocument',{'depth':1,'pierce':True})['root']
        host=self.cdp.send('DOM.querySelector',{'nodeId':document['nodeId'],'selector':'#ytmh-panel-host'})['nodeId']
        assert host, 'Host missing'
        node=self.cdp.send('DOM.describeNode',{'nodeId':host,'depth':1,'pierce':True})['node']
        closed=[r for r in node.get('shadowRoots',[]) if r.get('shadowRootType')=='closed']
        assert len(closed)==1, 'Expected one actual closed root'
        self.root=self.cdp.send('DOM.resolveNode',{'backendNodeId':closed[0]['backendNodeId']})['object']['objectId']
    def call(self,selector,body,return_value=True):
        # Selector is a structured CDP argument rather than interpolated code.
        reply=self.cdp.send('Runtime.callFunctionOn',{'objectId':self.root,'functionDeclaration':'function(selector) { const node=this.querySelector(selector); '+body+' }','arguments':[{'value':selector}],'returnByValue':return_value})
        assert 'exceptionDetails' not in reply, 'Closed DOM inspection failed'
        return reply['result']
    def read(self,selector,body):
        return self.call(selector,body).get('value')
    def visible(self,selector):
        return self.read(selector,'return !!node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";')
    def exists(self,selector):
        return self.read(selector,'return !!node;')
    def wait(self,predicate,description,timeout=12):
        deadline=time.monotonic()+timeout
        while time.monotonic()<deadline:
            if predicate():return
            self.page.wait_for_timeout(100)
        raise TimeoutError(description)
    def click(self,selector):
        obj=self.call(selector,'return node;',False).get('objectId')
        assert obj, 'Click target missing'
        try:
            self.cdp.send('DOM.scrollIntoViewIfNeeded',{'objectId':obj})
            box=self.cdp.send('DOM.getBoxModel',{'objectId':obj})['model']['content']
            self.page.mouse.click(sum(box[::2])/4,sum(box[1::2])/4)
        finally:
            self.cdp.send('Runtime.releaseObject',{'objectId':obj})
artifact=Path('artifacts/native-edge-result.json');artifact.parent.mkdir(exist_ok=True)
result={'browser':'Microsoft Edge','provider':'GitHub Windows native Edge lab','status':'BLOCKED','source':os.environ.get('SOURCE_SHA'),'scope':'Test-packed exact public candidate, not store CRX/update or live YouTube','checks':[]}
driver=None;stage='binary and packaged candidate'
try:
    edge=Path(os.environ['EDGE_BINARY']);edgedriver=shutil.which('msedgedriver') or os.environ.get('EDGEDRIVER_BINARY');crx=Path('test-package/chrome.crx');manifest=json.loads(Path('test-package/chrome-manifest.json').read_text());assert edge.is_file() and edgedriver and crx.is_file();name=manifest['name']; locales=json.loads(Path('test-package/chrome-tr-messages.json').read_text(encoding='utf-8')); assert manifest['default_locale']=='tr' and name=='__MSG_extensionName__' and locales['extensionName']['message']=='YouTube Master Hub' and manifest['manifest_version']==3;result['crxSha256']=hashlib.sha256(crx.read_bytes()).hexdigest()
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
                if m.get('name') in (manifest['name'],locales['extensionName']['message']) and m.get('version')==manifest['version'] and m.get('version_name')==manifest.get('version_name'):
                    worker=w;break
            if worker:break
            page.wait_for_timeout(150)
        assert worker is not None;page.locator('#ytmh-panel-host').wait_for(state='attached',timeout=12000);result['status']='FAIL';result['checks'].append('actual native Edge + exact active MV3 runtime and panel');
        print('Native Edge runtime identity confirmed:',result['browserVersion'],manifest.get('version_name',manifest['version']))
        stage='native closed panel inspection'
        panel=ClosedPanel(context,page);assert panel.exists('.panel')
        result['checks'].append('actual browser exposes closed panel through read-only DevTools')
        page.bring_to_front()
        stage='physical shortcut starts hidden';panel.wait(lambda:not panel.visible('.panel'),'Panel starts hidden')
        stage='physical shortcut opens panel';page.keyboard.press('Control+Alt+KeyY');panel.wait(lambda:panel.visible('.panel'),'Shortcut opens panel')
        stage='actual visible panel version';version=panel.read('.version-info-button','return node && node.getAttribute("title");');assert manifest.get('version_name',manifest['version']) in version;result['panelVersion']=version
        stage='physical shortcut closes focused panel';page.keyboard.press('Control+Alt+KeyY');panel.wait(lambda:not panel.visible('.panel'),'Shortcut closes focused panel');result['checks'].append('physical shortcut open/close and actual panel version')
        stage='physical shortcut reopens panel';page.keyboard.press('Control+Alt+KeyY');panel.wait(lambda:panel.visible('.panel'),'Shortcut reopens panel')
        stage='local module control discovery';module='hide-community-posts';inp=f'input[data-module-id="{module}"]';category=f'section:has({inp}) > button.category-toggle[aria-expanded="false"]'
        panel.wait(lambda:panel.exists(inp),'Module control present')
        if panel.exists(category):panel.click(category)
        label=f'article:has({inp}) label.switch'
        panel.wait(lambda:panel.visible(label),'Expanded module switch visible')
        def checked():return panel.read(inp,'return node && node.checked;')
        initial=checked();assert isinstance(initial,bool)
        def switch(enable):
            panel.wait(lambda:panel.read(inp,'return !!node && !node.disabled;'),'Switch ready')
            if checked()!=enable:
                panel.click(label)
                panel.wait(lambda:checked()==enable and panel.read(inp,'return !!node && !node.disabled;'),'Physical switch updated')
        stage='local physical module hide';switch(True);page.wait_for_function('getComputedStyle(document.querySelector("#post")).display==="none"');assert page.locator('#normal-card').evaluate('el=>getComputedStyle(el).display')!='none'
        stage='local physical module restore';switch(False);page.wait_for_function('getComputedStyle(document.querySelector("#post")).display!=="none"');switch(initial);result['checks'].append('harmless local physical module hide/restore')
        stage='12-second native hold';page.wait_for_timeout(12000);assert page.title()=='YTMH controlled extension smoke';assert page.locator('video').count()==0;assert panel.visible('.panel');result['holdSeconds']=12;result['checks'].append('native Edge still usable >10s');result['status']='PASS';page.close()
except Exception as e:result['stage']=stage;result['failureType']=type(e).__name__
finally:
    if driver:
        try:driver.quit()
        except Exception:result['status']='FAIL';result['stage']='cleanup'
    artifact.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('Native Edge extension:',result['status'],'stage:',result.get('stage','completed'),'checks:',len(result['checks']));
    if result['status']!='PASS':raise SystemExit(1)
