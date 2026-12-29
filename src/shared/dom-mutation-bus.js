(() => {
  "use strict";

  const roots = new Map();

  function normalizeAttributes(value) {
    if (value === true) return [];
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter(item => typeof item === "string" && item.trim()))];
  }

  function isElement(node) {
    return Boolean(node && node.nodeType === 1 &&
      typeof node.matches === "function" &&
      typeof node.querySelectorAll === "function");
  }

  function createRootState(root) {
    const state = {
      root,
      subscriptions: new Set(),
      observer: new MutationObserver(records => dispatch(state, records)),
      attributeFilter: [],
      configured: false
    };
    roots.set(root, state);
    return state;
  }

  function configureObserver(state) {
    const attributes = new Set();
    for (const subscription of state.subscriptions) {
      for (const name of subscription.attributes) attributes.add(name);
    }
    const nextFilter = [...attributes].sort();
    if (state.configured && nextFilter.join("\u0000") === state.attributeFilter.join("\u0000")) return;
    state.attributeFilter = nextFilter;
    const options = { childList: true, subtree: true };
    if (nextFilter.length) {
      options.attributes = true;
      options.attributeFilter = nextFilter;
    }
    state.observer.observe(state.root, options);
    state.configured = true;
  }

  function addCandidate(subscription, candidate, record, type, seen) {
    if (!isElement(candidate) || seen.has(candidate)) return;
    if (candidate !== subscription.root && !subscription.root.contains(candidate)) return;
    if (!candidate.matches(subscription.selector)) return;
    seen.add(candidate);
    try {
      subscription.callback({
        type,
        target: record.target,
        node: candidate,
        record,
        attributeName: record.attributeName || null
      });
    } catch (error) {
      console.error("[YTMH] DOM mutation subscriber failed:", error);
    }
  }

  function closestMatch(subscription, node, record, type, seen) {
    if (!isElement(node)) return;
    const match = node.closest(subscription.selector);
    if (match && (match === subscription.root || subscription.root.contains(match))) {
      addCandidate(subscription, match, record, type, seen);
    }
  }

  function dispatch(state, records) {
    if (!state.subscriptions.size) return;
    for (const subscription of state.subscriptions) {
      const seen = new Set();
      for (const record of records) {
        if (record.type === "attributes") {
          if (!subscription.attributes.includes(record.attributeName)) continue;
          if (subscription.includeAncestors) {
            closestMatch(subscription, record.target, record, "attributes", seen);
          } else {
            addCandidate(subscription, record.target, record, "attributes", seen);
          }
          continue;
        }

        if (record.type !== "childList") continue;
        // Opt-in subscribers may need to reevaluate a surviving card whose
        // identity-bearing child was removed, without scanning detached nodes.
        if (subscription.includeRemovals && record.removedNodes?.length) {
          closestMatch(subscription, record.target, record, "removed", seen);
        }
        for (const node of record.addedNodes || []) {
          if (!isElement(node)) continue;
          addCandidate(subscription, node, record, "added", seen);
          if (subscription.includeAncestors) {
            const ancestor = node.parentElement?.closest(subscription.selector);
            if (ancestor && ancestor !== node) {
              addCandidate(subscription, ancestor, record, "added", seen);
            }
          }
          if (subscription.deep) {
            for (const descendant of node.querySelectorAll(subscription.selector)) {
              addCandidate(subscription, descendant, record, "added", seen);
            }
          }
        }
      }
    }
  }

  function subscribe(options = {}) {
    const root = options.root || document.documentElement;
    const selector = typeof options.selector === "string" ? options.selector.trim() : "";
    const callback = options.callback;
    if (!root || typeof root.contains !== "function") {
      throw new TypeError("DOMMutationBus.subscribe requires a DOM root.");
    }
    if (!selector) throw new TypeError("DOMMutationBus.subscribe requires a selector.");
    if (typeof callback !== "function") {
      throw new TypeError("DOMMutationBus.subscribe requires a callback.");
    }

    let state = roots.get(root);
    if (!state) state = createRootState(root);
    const subscription = {
      root,
      selector,
      callback,
      attributes: normalizeAttributes(options.attributes),
      deep: options.deep === true,
      includeRemovals: options.includeRemovals === true,
      includeAncestors: options.includeAncestors !== false
    };
    state.subscriptions.add(subscription);
    configureObserver(state);

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      state.subscriptions.delete(subscription);
      if (!state.subscriptions.size) {
        state.observer.disconnect();
        roots.delete(root);
      } else {
        configureObserver(state);
      }
    };
  }

  function getStats() {
    let subscriptions = 0;
    for (const state of roots.values()) subscriptions += state.subscriptions.size;
    return { roots: roots.size, subscriptions };
  }

  globalThis.YTMH = globalThis.YTMH || {};
  globalThis.YTMH.DOMMutationBus = Object.freeze({ subscribe, getStats });
})();
