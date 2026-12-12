import json
import os
import shutil
import sys
import threading
import time
import tempfile
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.firefox.options import Options as FirefoxOptions

ROOT = Path(__file__).resolve().parent
PAGE_ROOT = ROOT / "page"
CHROME_EXT = ROOT / "chrome"
FIREFOX_EXT = ROOT / "firefox"
PORT = 8765


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PAGE_ROOT), **kwargs)

    def log_message(self, *_args):
        pass


def wait_result(driver, browser_name, extension_id=None):
    deadline = time.time() + 40
    last = None
    while time.time() < deadline:
        try:
            last = driver.execute_script(
                "return {status: document.documentElement.dataset.ytmhWasmStatus || '', "
                "details: document.documentElement.dataset.ytmhWasmDetails || ''};"
            )
            if last["status"] in ("passed", "failed"):
                details = json.loads(last["details"] or "{}")
                if last["status"] != "passed":
                    raise RuntimeError(f"{browser_name} WASM harness failed: {details}")
                checks = details.get("checks", {})
                if not checks or not all(value is True for value in checks.values()):
                    raise RuntimeError(f"{browser_name} reported incomplete checks: {details}")
                driver.execute_script(
                    "window.postMessage({type: 'YTMH_RUN_STATIC_MAIN_WORLD_PROBE'}, '*'); "
                    "document.dispatchEvent(new CustomEvent('YTMH_RUN_STATIC_MAIN_WORLD_PROBE'));"
                )
                time.sleep(0.25)
                spoof_count = driver.execute_script(
                    "return document.documentElement.dataset.ytmhMainWorldProbeCount || '';"
                )
                if spoof_count != "1":
                    raise RuntimeError(f"{browser_name} page-origin spoof changed bridge state: {spoof_count!r}")
                print(json.dumps({"browser": browser_name, "version": driver.capabilities.get("browserVersion"),
                                  "extension_id": extension_id, "status": last["status"], "checks": checks,
                                  "page_spoof_rejected": True}, sort_keys=True))
                return
        except Exception:
            raise
        time.sleep(0.25)
    diagnostics = {
        "url": driver.current_url,
        "capabilities": driver.capabilities,
        "chrome_binary_env": {
            key: os.environ.get(key) for key in ("CHROME_BIN", "CHROME_PATH", "GOOGLE_CHROME_BIN")
        },
    }
    try:
        diagnostics["browser_logs"] = driver.get_log("browser")[-80:]
    except Exception as error:
        diagnostics["browser_logs_error"] = str(error)
    try:
        diagnostics["cdp_targets"] = driver.execute_cdp_cmd("Target.getTargets", {}).get("targetInfos", [])
    except Exception as error:
        diagnostics["cdp_targets_error"] = str(error)
    try:
        diagnostics["browser_version"] = driver.execute_cdp_cmd("Browser.getVersion", {})
    except Exception as error:
        diagnostics["browser_version_error"] = str(error)
    try:
        driver.set_page_load_timeout(8)
        driver.get("chrome://extensions")
        time.sleep(1)
        diagnostics["extensions_page_text"] = driver.execute_script("return document.body.innerText.slice(0, 12000)")
        diagnostics["extension_cards"] = driver.execute_script("""
          const cards = [...document.querySelectorAll('extensions-manager')];
          const walk = root => [...(root?.querySelectorAll?.('*') || [])].flatMap(el => {
            const own = [];
            if (el.shadowRoot) own.push(...walk(el.shadowRoot));
            if (el.id === 'detailView' || el.tagName?.toLowerCase().includes('item')) {
              const text = (el.innerText || '').trim();
              if (text) own.push(text.slice(0, 3000));
            }
            return own;
          });
          return cards.flatMap(card => walk(card.shadowRoot));
        """)
    except Exception as error:
        diagnostics["extensions_page_error"] = str(error)
    raise TimeoutError(
        f"{browser_name} timed out waiting for extension result; last={last}; "
        f"diagnostics={json.dumps(diagnostics, default=str)}"
    )


def run_chrome():
    options = ChromeOptions()
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--no-first-run")
    options.add_argument("--disable-default-apps")
    options.add_argument("--enable-logging=stderr")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    # Chrome 137+ ignores --load-extension in Google Chrome branded builds.
    # Selenium BiDi installs the unpacked MV3 extension after session startup.
    options.enable_webextensions = True
    options.enable_bidi = True
    binary = (os.environ.get("CHROME_BIN") or os.environ.get("CHROME_PATH") or
              os.environ.get("GOOGLE_CHROME_BIN") or shutil.which("chrome") or
              shutil.which("chromium") or shutil.which("google-chrome"))
    if binary:
        options.binary_location = binary
    driver = webdriver.Chrome(options=options)
    driver.set_page_load_timeout(30)
    try:
        extension_id = driver.webextension.install(path=str(CHROME_EXT))
        if not extension_id:
            raise RuntimeError("Chrome BiDi did not return an extension ID.")
        driver.get(f"http://127.0.0.1:{PORT}/index.html")
        wait_result(driver, "Chrome", extension_id)
    finally:
        driver.quit()


def run_firefox():
    options = FirefoxOptions()
    options.add_argument("-headless")
    driver = webdriver.Firefox(options=options)
    try:
        with tempfile.NamedTemporaryFile(suffix=".xpi", delete=False) as package:
            addon_path = Path(package.name)
        try:
            with zipfile.ZipFile(addon_path, "w", zipfile.ZIP_DEFLATED) as archive:
                for file_path in FIREFOX_EXT.rglob("*"):
                    if file_path.is_file():
                        archive.write(file_path, file_path.relative_to(FIREFOX_EXT))
            driver.install_addon(str(addon_path), temporary=True)
        finally:
            addon_path.unlink(missing_ok=True)
        driver.get(f"http://127.0.0.1:{PORT}/index.html")
        wait_result(driver, "Firefox")
    finally:
        driver.quit()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", PORT), QuietHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        run_chrome()
        run_firefox()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
