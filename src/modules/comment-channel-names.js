(() => {
  "use strict";

  const selector = "a#author-text[href]";
  function createCommentChannelNamesModule() {
    let observer, session;
    const names = new Map();
    const originals = new Map();

    async function channelName(url, signal) {
      const response = await fetch(url, { credentials: "omit", signal });
      if (!response.ok) return "";
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      return page.querySelector('meta[property="og:title"]')?.content.trim() || "";
    }

    function channelPath(link) {
      if (!link.matches(selector)) return null;
      let path;
      try { path = new URL(link.href, location.href); } catch { return null; }
      return path.origin === location.origin && /^\/(?:@[^/]+|channel\/UC[\w-]+)\/?$/.test(path.pathname) ? path : null;
    }

    function release(node, saved) {
      originals.delete(node);
      if (node.data === saved.name) node.data = saved.original;
    }

    function releaseRetired() {
      for (const [node, saved] of originals) {
        if (!node.isConnected || !saved.link.contains(node) ||
            channelPath(saved.link)?.href !== saved.href || node.data !== saved.name) {
          release(node, saved);
        }
      }
    }

    async function update(link) {
      const path = channelPath(link);
      if (!path || !link.isConnected) return;
      const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode()) && !/^@\S+$/.test(node.data.trim())) {}
      if (!node) return;
      const owned = originals.get(node);
      if (owned && owned.link === link && owned.href === path.href && node.data === owned.name) return;
      const original = node.data;
      const url = path.origin + path.pathname;
      const current = session;
      if (!names.has(url)) {
        const request = channelName(url, current.signal).catch(() => "");
        names.set(url, request);
        request.then(name => {
          if (!name && names.get(url) === request) names.delete(url);
        });
      }
      const name = await names.get(url);
      if (!name || current.signal.aborted || !node.isConnected || !link.contains(node) ||
          node.data !== original || channelPath(link)?.href !== path.href || name === original.trim()) return;
      originals.set(node, { original, name, link, href: path.href });
      node.data = name;
    }

    function scan(root) {
      const link = root.parentElement?.closest(selector) || root.closest?.(selector);
      if (link) void update(link);
      root.querySelectorAll?.(selector).forEach(update);
    }

    return {
      id: "comment-channel-names",
      label: "Yorumlarda Kanal Adlarını Göster",
      category: "Görünüm ve kişiselleştirme",
      description: "Yorum ve yanıtlarda @kullanıcıadı yerine herkese açık kanal adını gösterir.",
      defaultEnabled: false,
      start() {
        if (observer) return;
        session = new AbortController();
        observer = new MutationObserver(records => {
          releaseRetired();
          for (const record of records) {
            if (record.type === "childList") record.addedNodes.forEach(scan);
            else scan(record.target);
          }
        });
        observer.observe(document, { subtree: true, childList: true, characterData: true,
          attributeFilter: ["href", "id"] });
        scan(document);
      },
      stop() {
        observer?.disconnect();
        observer = null;
        session?.abort();
        for (const [node, saved] of originals) release(node, saved);
        names.clear();
      }
    };
  }

  globalThis.YTMH.createCommentChannelNamesModule = createCommentChannelNamesModule;
})();
