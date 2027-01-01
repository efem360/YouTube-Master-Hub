"""Zen-branded diagnostics; exact package first, instrumented test-only copy second."""
import json,os,shutil,hashlib,zipfile,tempfile,time
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.firefox.service import Service
from selenium.webdriver.support.ui import WebDriverWait
root=Path('gmh');artifact=Path('artifacts/zen-gmh-diagnosis.json');artifact.parent.mkdir(exist_ok=True)
source='8c1bac83ec137ee2a53fd011e3f8115094923937'
package=next((root/'dist').glob('*-firefox.zip'))
binary=os.environ['FIREFOX_BINARY'];driver_path=shutil.which('geckodriver')
report={'source':source,'browser':'Zen 1.28b exact official binary','originalPackageSha256':hashlib.sha256(package.read_bytes()).hexdigest(),'tests':[]}
fixture='<!doctype html><html><head><title>GMH native Zen diagnostic fixture</title></head><body><h1 id="fixture-proof">controlled fixture</h1></body></html>'
urls=['https://www.google.com/','https://www.google.com.tr/']
def run_package(xpi,label):
    rec={'scope':label,'packageSha256':hashlib.sha256(xpi.read_bytes()).hexdigest(),'routes':[],'visits':[]};report['tests'].append(rec);driver=None
    try:
        opts=Options();opts.binary_location=binary;opts.add_argument('--headless');opts.accept_insecure_certs=False;opts.enable_bidi=True;opts.page_load_strategy='eager';opts.set_preference('browser.startup.homepage','about:blank');opts.set_preference('browser.shell.checkDefaultBrowser',False)
        driver=webdriver.Firefox(service=Service(driver_path,log_output=os.devnull),options=opts);rec['browserVersion']=driver.capabilities.get('browserVersion');driver.set_page_load_timeout(25)
        addon=driver.install_addon(str(xpi.resolve()),temporary=True);assert addon=='google-master-hub@efem360';rec['installed']=True
        def route(req):
            # No real Google navigation or external traffic; record limited synthetic host evidence.
            if req.url in urls:
                rec['routes'].append(req.url);req.provide_response(status=200,headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},body=fixture)
            else:req.fail()
        driver.network.add_request_handler(['https://**','http://**'],route)
        for u in urls:
            driver.get(u)
            visit={'requested':u};rec['visits'].append(visit)
            try:WebDriverWait(driver,10).until(lambda d:d.title=='GMH native Zen diagnostic fixture' and d.find_elements(By.ID,'fixture-proof'))
            except Exception:pass
            try:WebDriverWait(driver,15).until(lambda d:d.find_elements(By.ID,'goai-launch'))
            except Exception:pass
            visit.update(driver.execute_script("""return {url:location.href,title:document.title,fixture:!!document.querySelector('#fixture-proof'),root:!!document.querySelector('#goai-root'),launcher:document.querySelectorAll('#goai-launch').length,qaPort:document.documentElement.getAttribute('data-gmh-qa-port'),qaBridge:document.documentElement.getAttribute('data-gmh-qa-bridge'),qaInit:document.documentElement.getAttribute('data-gmh-qa-init')}"""))
        driver.uninstall_addon(addon)
    except Exception as e:rec['errorType']=type(e).__name__;rec['error']=str(e)[:180]
    finally:
        if driver:
            try:driver.quit()
            except Exception:pass
        print(json.dumps(rec),flush=True)
with tempfile.TemporaryDirectory() as tmp:
    t=Path(tmp);exact=t/'exact.xpi';shutil.copyfile(package,exact);run_package(exact,'exact unchanged candidate')
    if not (len(report['tests'][0]['visits'])==2 and all(v.get('launcher')==1 and v.get('fixture') for v in report['tests'][0]['visits'])):
        # New package in disposable temp only; no changes to original source/artifact.
        d=t/'diagnostic';d.mkdir()
        with zipfile.ZipFile(package) as z:z.extractall(d)
        bridge=d/'src/bridge.js';s=bridge.read_text()
        original="""try {const data=await send('GMH_INIT'); if(!data?.ok)return null; Object.assign(prefs,data.preferences);return data;}
    catch{return null;}"""
        replacement="""try {const data=await send('GMH_INIT'); document.documentElement.setAttribute('data-gmh-qa-init', JSON.stringify({ok:!!data?.ok,error:data?.error||null,qaError:data?.qaError||null})); if(!data?.ok)return null; Object.assign(prefs,data.preferences);return data;}
    catch(e){document.documentElement.setAttribute('data-gmh-qa-init',JSON.stringify({catchName:e?.name||'unknown',catchMessage:String(e?.message||'').slice(0,160)}));return null;}"""
        assert original in s
        s=s.replace("const api=globalThis.browser||globalThis.chrome;","const api=globalThis.browser||globalThis.chrome; document.documentElement.setAttribute('data-gmh-qa-bridge','executed');",1).replace(original,replacement,1);bridge.write_text(s.replace("document.documentElement.setAttribute('data-gmh-qa-bridge','executed');","document.documentElement.setAttribute('data-gmh-qa-bridge','executed'); try { const qaPort=api.runtime.connect({name:'gmh-qa-context-only'}); qaPort.onMessage.addListener(v=>document.documentElement.setAttribute('data-gmh-qa-port',JSON.stringify(v))); qaPort.postMessage({probe:true}); } catch(e) { document.documentElement.setAttribute('data-gmh-qa-port',JSON.stringify({error:e?.name})); }",1))
        bg=d/'src/background.js';s=bg.read_text();old="if(!allowedSender(sender))return {ok:false,error:'sender-denied'};";new="if(!allowedSender(sender))return {ok:false,error:'sender-denied',qaError:JSON.stringify({id:sender.id===api.runtime.id,tab:Number.isInteger(sender.tab?.id),frame:sender.frameId===0,hasUrl:typeof sender.url==='string'})};";assert old in s;s=s.replace(old,new,1)
        old="handle(message,sender).then(reply).catch(()=>reply({ok:false,error:'internal-error'}));";new="handle(message,sender).then(reply).catch(e=>reply({ok:false,error:'internal-error',qaError:String(e?.message||'').slice(0,160)}));";assert old in s;s=s.replace(old,new,1);bg.write_text(s+"\napi.runtime.onConnect.addListener(port=>{if(port.name!=='gmh-qa-context-only')return; port.onMessage.addListener(m=>{if(m?.probe===true){const sender=port.sender||{}; port.postMessage({id:sender.id===api.runtime.id,tab:Number.isInteger(sender.tab?.id),frame:sender.frameId===0,hasUrl:typeof sender.url==='string',authorized:allowedSender(sender)});}});});\n")
        diagnostic=t/'diagnostic.xpi'
        with zipfile.ZipFile(diagnostic,'w',zipfile.ZIP_DEFLATED) as z:
            for f in sorted(d.rglob('*')):
                if f.is_file():z.write(f,f.relative_to(d))
        run_package(diagnostic,'diagnostic-only copy, never released')
artifact.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report),flush=True)
if not (len(report['tests'][0]['visits'])==2 and all(v.get('launcher')==1 and v.get('fixture') for v in report['tests'][0]['visits'])):raise SystemExit(1)
