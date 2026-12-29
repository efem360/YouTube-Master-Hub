from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, TimeoutError

extension = str(Path("dist/chrome").resolve())
snapshot = """selector => {
  const root = document.querySelector(selector);
  if (!root) return {ids: [], branded: [], content: false};
  const ids = new Set();
  const branded = new Set();
  for (const link of root.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    const id = url.searchParams.get('v') || url.pathname.match(/^\/shorts\/([^/]+)/)?.[1];
    if (/^[\w-]{11}$/.test(id || '')) ids.add(id);
  }
  for (const node of root.querySelectorAll('[data-ytmh-de-arrow-applied]')) {
    branded.add(node.dataset.ytmhDeArrowApplied);
  }
  return {ids: [...ids], branded: [...branded], content: true};
}"""
with TemporaryDirectory() as profile, sync_playwright() as pw:
    context = pw.chromium.launch_persistent_context(
        profile, channel="chromium", headless=True, viewport={"width": 1440, "height": 900},
        args=[f"--disable-extensions-except={extension}", f"--load-extension={extension}"],
    )
    worker = context.service_workers[0] if context.service_workers else context.wait_for_event("serviceworker")
    worker.evaluate("""() => chrome.storage.local.set({
       "module.dearrow.enabled": true,
       "dearrow.replaceTitles": true,
       "dearrow.replaceThumbnails": true
    })""")
    requests = set()
    def observe(request):
        if 'sponsor.ajay.app/api/branding/' in request.url:
            requests.add(request.url.split('/api/branding/')[1].split('?')[0])
    worker.evaluate("""() => {
      globalThis.fixtureRequests = [];
      const original = globalThis.fetch;
      globalThis.fetch = (...args) => {
        const url = String(args[0]);
        if (url.startsWith('https://sponsor.ajay.app/api/branding/')) fixtureRequests.push(url);
        return original(...args);
      };
    }""")
    context.on("request", observe)
    for label, route, selector in (
        ("home", "/", "ytd-browse[page-subtype=home], ytd-rich-grid-renderer"),
        ("watch recommendations", "/watch?v=jNQXAC9IVRw", "#related, #secondary"),
    ):
        page = context.new_page()
        try:
            response = page.goto("https://www.youtube.com" + route, wait_until="domcontentloaded", timeout=25000)
            page.locator("#ytmh-panel-host").wait_for(state="attached", timeout=10000)
            page.wait_for_timeout(6000)
            initial = page.evaluate(snapshot, selector)
            all_ids = set(initial["ids"])
            new_ids = set()
            branded = set()
            print(label, "initial", response.status, "region", initial["content"],
                  "cards", len(all_ids), "branded", len(initial["branded"]), flush=True)
            for step in range(1, 6):
                page.mouse.move(1100, 760)
                page.mouse.wheel(0, 1350)
                page.wait_for_timeout(2300)
                current = page.evaluate(snapshot, selector)
                added = set(current["ids"]) - all_ids
                all_ids.update(added)
                new_ids.update(added)
                branded.update(current["branded"])
                print(label, "scroll", step, "new", len(added), "total", len(all_ids),
                      "new branded", len(branded & new_ids), flush=True)
            worker_urls = worker.evaluate("globalThis.fixtureRequests")
            requests.update(url.split('/api/branding/')[1].split('?')[0] for url in worker_urls)
            checked = sum(sha256(id.encode()).hexdigest()[:4] in requests for id in new_ids)
            print(label, "RESULT", "new cards", len(new_ids), "new lookups", checked,
                  "new branded", len(branded & new_ids), "brand requests", len(requests),
                  "playability", page.evaluate("window.ytInitialPlayerResponse?.playabilityStatus?.status || null"),
                  "body", page.locator("body").inner_text()[:220].replace("\n", " "), flush=True)
        except TimeoutError as error:
            print(label, "timeout", str(error).splitlines()[0], flush=True)
        finally:
            page.close()
