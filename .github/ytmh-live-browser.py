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
