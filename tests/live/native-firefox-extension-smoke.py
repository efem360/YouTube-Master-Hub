"""Native isolated Firefox MV3 temporary install; never a BrowserStack Firefox or store upgrade claim."""
import hashlib,json,os,shutil,time,zipfile
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.firefox.service import Service
from selenium.webdriver.support.wait import WebDriverWait
base=Path(__file__).parent
artifact=Path('artifacts/native-firefox-result.json');artifact.parent.mkdir(exist_ok=True)
result={'provider':'Native Firefox','runner':('GitHub runner' if os.environ.get('GITHUB_ACTIONS')=='true' else 'isolated native lab'),'browser':'Firefox','source':os.environ.get('SOURCE_SHA') or None,'status':'BLOCKED','scope':'Exact MV3 temporary install; fully synthetic document; no live YouTube/account/media or store update','checks':[]}
driver=None;stage='availability'
try:
    binary=os.environ.get('FIREFOX_BINARY') or shutil.which('firefox');driver_path=os.environ.get('GECKODRIVER_BINARY') or shutil.which('geckodriver')
    if not binary or not driver_path:raise RuntimeError('native binary missing')
    stage='package';package=Path('test-package/firefox.xpi');expected=Path('test-package/firefox.sha256').read_text().strip();assert hashlib.sha256(package.read_bytes()).hexdigest()==expected;result['packageSha256']=expected
    with zipfile.ZipFile(package) as z:
        manifest=json.loads(z.read('manifest.json'));name=manifest['name']
        if name=='__MSG_extensionName__':
            assert manifest['default_locale']=='tr';name=json.loads(z.read('_locales/tr/messages.json'))['extensionName']['message']
    label=Path('test-package/build-label.txt').read_text().strip();assert manifest['manifest_version']==3 and name=='YouTube Master Hub';assert manifest['browser_specific_settings']['gecko']['id']=='youtube-master-hub@efem360.github.io'
    opts=Options();opts.binary_location=binary;opts.add_argument('--headless');opts.accept_insecure_certs=False;opts.enable_bidi=True;opts.page_load_strategy='eager';opts.set_preference('browser.startup.homepage','about:blank');opts.set_preference('browser.shell.checkDefaultBrowser',False)
    driver=webdriver.Firefox(service=Service(driver_path,log_output=os.devnull),options=opts);result['status']='FAIL';result['browserVersion']=driver.capabilities.get('browserVersion','unknown');assert driver.capabilities.get('browserName')=='firefox';driver.set_page_load_timeout(25);driver.set_window_size(1280,900);wait=WebDriverWait(driver,12)
    stage='install exact native package';addon=driver.install_addon(str(package.resolve()),temporary=True);assert addon==manifest['browser_specific_settings']['gecko']['id'];result['checks'].append('native MV3 add-on ID returned')
    fixture_url='https://www.youtube.com/';fixture=(base/'browserstack-fixture.html').read_text()
    def route(req):
        if req.url==fixture_url:req.provide_response(status=200,headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},body=fixture)
        else:req.fail()
    driver.network.add_request_handler(['https://**','http://**'],route)
    stage='synthetic page';driver.get(fixture_url);wait.until(lambda _:driver.title=='YTMH controlled extension smoke' and driver.find_elements(By.ID,'ytmh-panel-host'));assert not driver.find_elements(By.TAG_NAME,'video')
    def shadow():return driver.find_element(By.ID,'ytmh-panel-host').shadow_root
    def panel():return shadow().find_element(By.CSS_SELECTOR,'.panel')
    def shortcut():ActionChains(driver).key_down(Keys.CONTROL).key_down(Keys.ALT).send_keys('y').key_up(Keys.ALT).key_up(Keys.CONTROL).perform()
    stage='keyboard and real panel';shortcut();wait.until(lambda _:panel().is_displayed());version=shadow().find_element(By.CSS_SELECTOR,'.version-info-button').get_attribute('title');assert version.endswith(label) and manifest['version'] in version;result['panelVersion']=version;result['checks'].append('physical shortcut and actual panel version');shortcut();wait.until(lambda _:not panel().is_displayed());result['checks'].append('physical focused shortcut close')
    stage='native module hide and restore';shortcut();wait.until(lambda _:panel().is_displayed());module='hide-community-posts';
    for toggle in shadow().find_elements(By.CSS_SELECTOR,f'section:has(input[data-module-id="{module}"]) > button.category-toggle[aria-expanded="false"]'):toggle.click()
    def inp():return shadow().find_element(By.CSS_SELECTOR,f'input[data-module-id="{module}"]')
    def switch(enable):
        if inp().is_selected()!=enable:
            card=shadow().find_element(By.CSS_SELECTOR,f'article:has(input[data-module-id="{module}"])');label=card.find_element(By.CSS_SELECTOR,'label.switch');driver.execute_script('arguments[0].scrollIntoView({block:"center"})',label);label.click();wait.until(lambda _:inp().is_selected()==enable)
    initial=inp().is_selected();switch(True);wait.until(lambda _:driver.find_element(By.ID,'post').value_of_css_property('display')=='none');assert driver.find_element(By.ID,'normal-card').value_of_css_property('display')!='none';switch(False);wait.until(lambda _:driver.find_element(By.ID,'post').value_of_css_property('display')!='none');switch(initial);result['checks'].append('harmless local module hide and restore')
    stage='12-second hold';time.sleep(12);assert driver.title=='YTMH controlled extension smoke' and panel().is_displayed();assert not driver.find_elements(By.TAG_NAME,'video');result['holdSeconds']=12;result['checks'].append('native session usable >10s');driver.uninstall_addon(addon);result['status']='PASS'
except Exception as e:result['stage']=stage;result['failureType']=type(e).__name__
finally:
    if driver:
        try:driver.quit()
        except Exception:result['status']='FAIL';result['stage']='cleanup'
    artifact.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('Native Firefox:',result['status'],'stage:',result.get('stage','completed'),'checks:',len(result['checks']))
    if result['status']!='PASS':raise SystemExit(1)
