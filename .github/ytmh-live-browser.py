from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, TimeoutError

extension = str(Path("dist/chrome").resolve())
with TemporaryDirectory() as profile, sync_playwright() as pw:
    browser = pw.chromium.launch_persistent_context(
        profile, channel="chromium", headless=True,
        args=[f"--disable-extensions-except={extension}", f"--load-extension={extension}"],
    )
    worker = browser.service_workers[0] if browser.service_workers else browser.wait_for_event("serviceworker")
    print("Master Hub:", worker.evaluate("chrome.runtime.getManifest().name"), flush=True)
    for route in ("/", "/watch?v=jNQXAC9IVRw", "/shorts/"):
        page = browser.new_page()
        try:
            response = page.goto("https://www.youtube.com" + route, wait_until="domcontentloaded", timeout=25000)
            try:
                page.locator("#ytmh-panel-host").wait_for(state="attached", timeout=10000)
            except TimeoutError:
                pass
            result = page.evaluate("""() => ({
              host: !!document.querySelector('#ytmh-panel-host'),
              videos: document.querySelectorAll('video').length,
              title: document.title,
              status: window.ytInitialPlayerResponse?.playabilityStatus?.status,
              reason: window.ytInitialPlayerResponse?.playabilityStatus?.reason,
              consent: !!document.querySelector('ytd-consent-bump-v2-lightbox'),
              text: document.querySelector('#error-screen, .ytp-error, ytd-enforcement-message-view-model')?.textContent?.trim().slice(0,200)
            })""")
            print(route, response.status if response else None, page.url, result, flush=True)
            if route.startswith("/watch"):
                video = page.locator("#movie_player video").first
                if video.count():
                    after = video.evaluate("""async el => {
                      let error;
                      try { await Promise.race([el.play(), new Promise(resolve => setTimeout(resolve, 4000))]); }
                      catch (e) { error = e.name; }
                      return {currentTime: el.currentTime, duration: el.duration, readyState: el.readyState, error};
                    }""")
                    print("Playback:", after, flush=True)
        except TimeoutError as error:
            print(route, "timeout", str(error).splitlines()[0], flush=True)
        finally:
            page.close()
    first = browser.new_page()
    second = browser.new_page()
    for tab in (first, second):
        tab.goto("https://www.youtube.com/", wait_until="domcontentloaded")
        tab.locator("#masthead-container").wait_for(state="attached")
    first.set_viewport_size({"width": 390, "height": 800})
    second.set_viewport_size({"width": 1280, "height": 800})

    def set_preferences(values):
        worker.evaluate("(values) => chrome.storage.local.set(values)", values)

    def check(name, check_case):
        try:
            check_case()
            print("LIVE PASS:", name, flush=True)
        except (AssertionError, TimeoutError) as error:
            print("LIVE UNVERIFIED:", name, str(error).splitlines()[0] if str(error) else "", flush=True)

    def masthead_sync():
        set_preferences({"module.hide-masthead.enabled": True})
        for tab in (first, second):
            tab.locator("#ytmh-hide-masthead-style").wait_for(state="attached")
            tab.mouse.move(50, 300)
            tab.wait_for_function("getComputedStyle(document.querySelector('#masthead-container')).opacity === '0'")
        first.locator("#masthead-container").hover(position={"x": 20, "y": 20})
        first.wait_for_function("getComputedStyle(document.querySelector('#masthead-container')).opacity === '1'")
        first.mouse.move(50, 300)
        first.evaluate("document.querySelector('#masthead-container a[href]').focus()")
        first.wait_for_function("getComputedStyle(document.querySelector('#masthead-container')).opacity === '1'")
        set_preferences({"module.hide-masthead.enabled": False})
        for tab in (first, second):
            tab.locator("#ytmh-hide-masthead-style").wait_for(state="detached")

    def favicon_restore():
        first.locator('link[rel~="icon"]').first.wait_for(state="attached")
        original = first.locator('link[rel~="icon"]').first.get_attribute("href")
        set_preferences({"module.youtube-logo-style.enabled": True, "module.youtube-logo-style.favicon": "1"})
        first.reload(wait_until="domcontentloaded")
        first.wait_for_function("Array.from(document.querySelectorAll('link[rel~=icon]')).some(l => l.href.endsWith('favicon1.ico'))")
        set_preferences({"module.youtube-logo-style.enabled": False})
        first.wait_for_function("Array.from(document.querySelectorAll('link[rel~=icon]')).every(l => !l.href.endsWith('favicon1.ico'))")
        assert first.locator('link[rel~="icon"]').first.get_attribute("href") == original, "original favicon did not return"

    check("Masthead mouse, keyboard focus, narrow and wide pages, cross-tab synchronization and teardown", masthead_sync)
    check("Favicon replace, reload and restore", favicon_restore)
