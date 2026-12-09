(() => {
  "use strict";

  const MESSAGE = "YTMH_SPONSORBLOCK_FETCH";
  const VOTE_MESSAGE = "YTMH_SPONSORBLOCK_VOTE";
  const SUBMIT_MESSAGE = "YTMH_SPONSORBLOCK_SUBMIT";
  const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  const CATEGORIES = {
    sponsor: ["sponsor"],
    all: ["sponsor", "selfpromo", "exclusive_access", "interaction", "intro", "outro", "preview", "hook", "filler", "music_offtopic", "poi_highlight", "chapter"]
  };

  function createSponsorBlockModule(storage) {
    let enabled = false;
    let categoryMode = "sponsor";
    const enabledCategories = Object.fromEntries(CATEGORIES.all.map(category => [category, category === "sponsor"]));
    let skipMode = "auto";
    let showNotices = true;
    let previewbarEnabled = true;
    let previewbarOpacity = 0.8;
    let previewbar = null;
    let muteSegmentsEnabled = true;
    let muteRestoreState = null;
    let activeMuteSegmentId = "";
    let submissionLauncher = null;
    let submissionPanel = null;
    let submissionStatus = null;
    let submissionStart = null;
    let submissionCategory = null;
    let submissionAction = null;
    let draftSegments = [];
    let video = null;
    let videoId = "";
    let requestToken = 0;
    let segments = [];
    let observer = null;
    let playerRoot = null;
    let retryTimer = null;
    let retryCount = 0;
    let noticeTimer = null;
    let noticeElement = null;
    let noticeKey = "";
    let noticeRoot = null;
    let noticeRootPosition = "";
    let noticeRootPositionPriority = "";
    let timeUpdateHandler = null;
    let metadataHandler = null;
    const cache = new Map();
    const pending = new Map();
    const skipped = new Set();
    let lastSkipped = null;
    let keyboardShortcutsEnabled = true;
    const settings = [
      {
        key: "categories",
        label: "Atlanacak segmentler",
        value: "sponsor",
        options: [
          { value: "sponsor", label: "Yalnızca sponsor" },
          { value: "all", label: "Tüm atlanabilir kategoriler" },
          { value: "custom", label: "Özel kategori seçimi" }
        ]
      },
      {
        key: "skipMode",
        label: "Atlama davranışı",
        value: "auto",
        options: [
          { value: "auto", label: "Otomatik atla" },
          { value: "manual", label: "Atla düğmesi göster" }
        ]
      },
      {
        key: "showNotices",
        label: "Otomatik atlama bildirimi ve geri alma",
        value: "on",
        options: [
          { value: "on", label: "Açık" },
          { value: "off", label: "Kapalı" }
        ]
      },
      { key: "previewbar", label: "Zaman çizelgesinde segmentleri göster", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "previewbarOpacity", label: "Segment renk opaklığı", value: "80", options: [{ value: "40", label: "%40" }, { value: "60", label: "%60" }, { value: "80", label: "%80" }, { value: "100", label: "%100" }] },
      { key: "muteSegments", label: "SponsorBlock ses kapatma segmentlerini uygula", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "keyboardShortcuts", label: "Klavye kısayolları (Alt+Shift+S / Alt+Shift+Z)", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] }
    ];
    const CATEGORY_LABELS = {
      sponsor: "Sponsor", selfpromo: "Kendi tanıtımı", exclusive_access: "Özel erişim",
      interaction: "Etkileşim", intro: "Giriş", outro: "Çıkış", preview: "Önizleme",
      hook: "Kanca", filler: "Dolgu", music_offtopic: "Müzik dışı",
      poi_highlight: "Önemli an", chapter: "Bölüm"
    };
    for (const category of CATEGORIES.all) {
      settings.push({
        key: "category." + category,
        label: "Atla: " + CATEGORY_LABELS[category],
        value: category === "sponsor" ? "on" : "off",
        options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }]
      });
    }

    function getVideoId() {
      const match = location.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})/);
      const id = new URL(location.href).searchParams.get("v") || match?.[1] || "";
      return VIDEO_ID.test(id) ? id : "";
    }

    function getRuntime() {
      try {
        const api = globalThis.browser || globalThis.chrome;
        const runtime = api?.runtime;
        return runtime?.id && typeof runtime.sendMessage === "function" ? runtime : null;
      } catch {
        return null;
      }
    }

    function isInvalidExtensionContext(error) {
      return /extension context invalidated|context invalidated/i.test(String(error?.message || error || ""));
    }

    function removeNotice() {
      clearTimeout(noticeTimer);
      noticeTimer = null;
      noticeElement?.remove();
      noticeElement = null;
      noticeKey = "";
      if (noticeRoot) {
        noticeRoot.style.removeProperty("position");
        if (noticeRootPosition) noticeRoot.style.setProperty("position", noticeRootPosition, noticeRootPositionPriority);
      }
      noticeRoot = null;
      noticeRootPosition = "";
      noticeRootPositionPriority = "";
    }

    function showActionNotice(key, message, buttonLabel, action, duration = 0, force = false, voteSegment = null) {
      if (!showNotices && !force) return;
      if (noticeKey === key && noticeElement?.isConnected) return;
      removeNotice();
      const root = document.querySelector("#movie_player, #shorts-player, ytd-reel-video-renderer");
      if (!root) return;
      const notice = document.createElement("div");
      notice.className = "ytmh-sponsorblock-notice";
      notice.style.cssText = "position:absolute;z-index:2147483000;left:50%;bottom:74px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:min(90%,420px);padding:9px 11px;border:1px solid rgba(255,255,255,.24);border-radius:10px;background:rgba(16,22,38,.94);box-shadow:0 4px 18px rgba(0,0,0,.45);color:#fff;font:500 12px/1.35 Roboto,Arial,sans-serif;pointer-events:auto;";
      const text = document.createElement("span");
      text.textContent = message;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = buttonLabel;
      button.style.cssText = "flex:0 0 auto;padding:5px 9px;border:1px solid #8298d7;border-radius:7px;background:#293d68;color:#fff;font:700 11px/1.2 Roboto,Arial,sans-serif;cursor:pointer;";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        try { action(); } finally { removeNotice(); }
      });
      notice.append(text, button);
      if (voteSegment?.id) {
        const voteButton = (label, vote) => {
          const control = document.createElement("button");
          control.type = "button";
          control.textContent = label;
          control.title = vote === 1 ? "Segmenti doğru bul" : "Segmenti yanlış bul";
          control.style.cssText = "flex:0 0 auto;padding:4px 7px;border:1px solid rgba(255,255,255,.3);border-radius:7px;background:rgba(255,255,255,.1);color:#fff;font:700 12px/1 Arial,sans-serif;cursor:pointer;";
          control.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            void voteSegmentAction(voteSegment, vote);
            control.disabled = true;
            control.textContent = "✓";
          });
          return control;
        };
        notice.append(voteButton("▲", 1), voteButton("▼", 0));
        const categorySelect = document.createElement("select");
        categorySelect.title = "Segmentin doğru kategorisini seç";
        categorySelect.style.cssText = "max-width:110px;padding:4px;border:1px solid rgba(255,255,255,.3);border-radius:6px;background:#202a3b;color:#fff;font:10px Arial,sans-serif;";
        for (const category of CATEGORIES.all) {
          const option = document.createElement("option");
          option.value = category;
          option.textContent = category;
          categorySelect.append(option);
        }
        const categoryVote = document.createElement("button");
        categoryVote.type = "button";
        categoryVote.textContent = "Düzelt";
        categoryVote.title = "Segment kategorisini düzelt";
        categoryVote.style.cssText = "padding:4px 6px;border:1px solid rgba(255,255,255,.3);border-radius:6px;background:rgba(255,255,255,.1);color:#fff;font:600 10px Arial,sans-serif;cursor:pointer;";
        categoryVote.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          void voteSegmentAction(voteSegment, null, categorySelect.value);
          categoryVote.disabled = true;
          categoryVote.textContent = "✓";
        });
        notice.append(categorySelect, categoryVote);
      }
      if (getComputedStyle(root).position === "static") {
        noticeRoot = root;
        noticeRootPosition = root.style.getPropertyValue("position");
        noticeRootPositionPriority = root.style.getPropertyPriority("position");
        root.style.setProperty("position", "relative");
      }
      root.append(notice);
      noticeElement = notice;
      noticeKey = key;
      if (duration > 0) noticeTimer = setTimeout(removeNotice, duration);
    }

    const CATEGORY_COLORS = {
      sponsor: "#00d400", selfpromo: "#ffff00", exclusive_access: "#ff00ff",
      interaction: "#cc00ff", intro: "#00ffff", outro: "#0202ed", preview: "#008fd6",
      hook: "#e6b3ff", filler: "#7300ff", music_offtopic: "#ff9900",
      poi_highlight: "#ff1493", chapter: "#a0a0a0"
    };
    const CATEGORY_OPACITY = Object.fromEntries(Object.keys(CATEGORY_COLORS).map(category => [category, 0.8]));
    const COLOR_OPTIONS = [
      { value: "#00d400", label: "Yeşil" }, { value: "#ffff00", label: "Sarı" },
      { value: "#ff9900", label: "Turuncu" }, { value: "#ff3333", label: "Kırmızı" },
      { value: "#008fd6", label: "Mavi" }, { value: "#cc00ff", label: "Mor" },
      { value: "#ffffff", label: "Beyaz" }
    ];
    for (const category of Object.keys(CATEGORY_COLORS)) {
      settings.push({
        key: "color." + category,
        label: CATEGORY_LABELS[category] + " segment rengi",
        value: CATEGORY_COLORS[category],
        options: COLOR_OPTIONS
      });
      settings.push({
        key: "opacity." + category,
        label: CATEGORY_LABELS[category] + " segment opaklığı",
        value: "80",
        options: [{ value: "20", label: "%20" }, { value: "40", label: "%40" }, { value: "60", label: "%60" }, { value: "80", label: "%80" }, { value: "100", label: "%100" }]
      });
    }

    function removePreviewbar() {
      previewbar?.remove();
      previewbar = null;
    }

    function renderPreviewbar() {
      if (!enabled || !previewbarEnabled || !videoId || !Number.isFinite(video?.duration) || video.duration <= 0) {
        removePreviewbar();
        return;
      }
      const progress = document.querySelector("#movie_player .ytp-progress-bar");
      if (!progress) { removePreviewbar(); return; }
      if (!previewbar || previewbar.parentElement !== progress) {
        removePreviewbar();
        previewbar = document.createElement("div");
        previewbar.className = "ytmh-sponsorblock-previewbar";
        previewbar.setAttribute("aria-label", "SponsorBlock segmentleri");
        previewbar.style.cssText = "position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden;";
        progress.append(previewbar);
      }
      const duration = video.duration;
      const fragment = document.createDocumentFragment();
      for (const segment of segments) {
        const left = Math.max(0, Math.min(100, segment.start / duration * 100));
        const right = Math.max(left, Math.min(100, segment.end / duration * 100));
        if (right <= left) continue;
        const marker = document.createElement("span");
        marker.className = "ytmh-sponsorblock-segment";
        marker.dataset.category = segment.category;
        marker.title = (segment.actionType === "chapter" ? "Bölüm" : segment.actionType === "poi" ? "Önemli an" : segment.actionType === "full" ? "Tam video" : segment.category) + " · " + segment.start.toFixed(1) + "s – " + (Number.isFinite(segment.end) ? segment.end.toFixed(1) : "son") + "s";
        marker.style.cssText = "position:absolute;top:0;bottom:0;left:" + left + "%;width:" + (right - left) + "%;background:" + (CATEGORY_COLORS[segment.category] || CATEGORY_COLORS.sponsor) + ";opacity:" + (previewbarOpacity * (CATEGORY_OPACITY[segment.category] ?? 0.8)) + ";";
        fragment.append(marker);
      }
      previewbar.replaceChildren(fragment);
    }

    async function voteSegmentAction(segment, vote, category = null) {
      try {
        const identity = globalThis.YTMH?.serviceIdentity;
        if (!identity?.getLocal) throw new Error("SponsorBlock kullanıcı kimliği yöneticisi kullanılamıyor.");
        const localUserId = await identity.getLocal(storage, "sponsorBlock");
        const runtime = getRuntime();
        if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
        const response = await runtime.sendMessage({
          type: VOTE_MESSAGE, videoId, uuid: segment.id, vote, category, localUserId
        });
        if (!response?.ok) throw new Error(response?.error || "SponsorBlock oyu gönderilemedi.");
        showActionNotice("vote:" + segment.id, "SponsorBlock oyun kaydedildi.", "Tamam", () => {}, 1800, true);
      } catch (error) {
        console.warn("[YTMH] SponsorBlock vote failed:", error);
      }
    }

    function removeSubmissionControls() {
      submissionLauncher?.remove();
      submissionPanel?.remove();
      submissionLauncher = null;
      submissionPanel = null;
      submissionStatus = null;
      submissionStart = null;
      submissionCategory = null;
      submissionAction = null;
      draftSegments = [];
    }

    function setSubmissionStatus(message) {
      if (submissionStatus) submissionStatus.textContent = message;
    }

    function createSubmissionControls() {
      if (!enabled || submissionLauncher?.isConnected) return;
      const launcher = document.createElement("button");
      launcher.type = "button";
      launcher.textContent = "SB +";
      launcher.title = "SponsorBlock segmenti oluştur";
      launcher.style.cssText = "position:fixed;right:18px;bottom:118px;z-index:2147483000;padding:7px 10px;border:1px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(18,25,38,.92);color:#fff;font:600 12px Roboto,Arial,sans-serif;cursor:pointer;";
      const panel = document.createElement("div");
      panel.className = "ytmh-sponsorblock-submit-panel";
      panel.hidden = true;
      panel.style.cssText = "position:fixed;right:18px;bottom:158px;z-index:2147483000;display:none;min-width:230px;padding:12px;border:1px solid rgba(255,255,255,.25);border-radius:10px;background:rgba(18,25,38,.97);color:#fff;box-shadow:0 5px 24px rgba(0,0,0,.4);font:12px Roboto,Arial,sans-serif;";
      const title = document.createElement("strong");
      title.textContent = "SponsorBlock segment gönder";
      title.style.cssText = "display:block;margin-bottom:8px;";
      const makeSelect = (options) => {
        const select = document.createElement("select");
        select.style.cssText = "display:block;width:100%;margin:6px 0;padding:6px;border-radius:6px;background:#202a3b;color:#fff;border:1px solid #59677c;";
        for (const [value,label] of options) {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = label;
          select.append(option);
        }
        return select;
      };
      const category = makeSelect([
        ["sponsor","Sponsor"],["selfpromo","Kendi tanıtımı"],["exclusive_access","Özel erişim"],
        ["interaction","Etkileşim"],["intro","Giriş"],["outro","Çıkış"],["preview","Önizleme"],
        ["hook","Kanca"],["filler","Dolgu"],["music_offtopic","Müzik dışı"],
        ["poi_highlight","Önemli an"],["chapter","Bölüm"]
      ]);
      const actionType = makeSelect([["skip","Atla"],["mute","Sesi kapat"],["full","Tam videoyu işaretle"],["poi","Önemli an"],["chapter","Bölüm"]]);
      const status = document.createElement("div");
      status.style.cssText = "min-height:16px;margin:7px 0;color:#cbd5e1;";
      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;";
      const record = document.createElement("button");
      record.type = "button";
      record.textContent = "Başlangıcı işaretle";
      const submit = document.createElement("button");
      submit.type = "button";
      submit.textContent = "Gönder";
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "Kapat";
      for (const control of [record,submit,close]) control.style.cssText = "padding:6px 8px;border:1px solid #60718a;border-radius:6px;background:#293d68;color:#fff;font:600 11px Roboto,Arial,sans-serif;cursor:pointer;";
      record.addEventListener("click", () => {
        if (!video || !Number.isFinite(video.currentTime)) return setSubmissionStatus("Video zamanı okunamadı.");
        const type = actionType.value;
        const identity = globalThis.YTMH?.serviceIdentity;
        const uuid = identity?.generateLocalId?.();
        if (!uuid) return setSubmissionStatus("Segment kimliği oluşturulamadı.");
        if (type === "full") {
          if (!Number.isFinite(video.duration) || video.duration <= 0) return setSubmissionStatus("Video süresi okunamadı.");
          draftSegments.push({ UUID: uuid, segment: [0, video.duration], category: category.value, actionType: type });
          setSubmissionStatus(draftSegments.length + " tam video segmenti hazır.");
          return;
        }
        if (type === "poi") {
          draftSegments.push({ UUID: uuid, segment: [video.currentTime], category: "poi_highlight", actionType: type });
          setSubmissionStatus(draftSegments.length + " önemli an işaretlendi · " + video.currentTime.toFixed(1) + " sn");
          return;
        }
        if (type === "chapter" && submissionStart === null) {
          submissionStart = video.currentTime;
          record.textContent = "Bölüm bitişini işaretle";
          setSubmissionStatus("Bölüm başlangıcı: " + submissionStart.toFixed(2) + " sn");
          return;
        }
        if (submissionStart === null) {
          submissionStart = video.currentTime;
          record.textContent = type === "chapter" ? "Bölüm bitişini işaretle" : "Bitişi işaretle";
          setSubmissionStatus("Başlangıç: " + submissionStart.toFixed(2) + " sn");
          return;
        }
        const start = submissionStart;
        const end = video.currentTime;
        submissionStart = null;
        record.textContent = type === "chapter" ? "Bölüm başlangıcını işaretle" : "Başlangıcı işaretle";
        if (end <= start) return setSubmissionStatus("Bitiş, başlangıçtan sonra olmalı.");
        draftSegments.push({ UUID: uuid, segment: [start, end], category: type === "chapter" ? "chapter" : category.value, actionType: type });
        setSubmissionStatus(draftSegments.length + " segment hazır · " + start.toFixed(1) + "–" + end.toFixed(1) + " sn");
      });
      submit.addEventListener("click", async () => {
        if (!draftSegments.length || !video || !Number.isFinite(video.duration) || video.duration <= 0) {
          setSubmissionStatus("Önce geçerli bir segment oluştur.");
          return;
        }
        try {
          const identity = globalThis.YTMH?.serviceIdentity;
          const localUserId = await identity.getLocal(storage, "sponsorBlock");
          const runtime = getRuntime();
          if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
          submit.disabled = true;
          const response = await runtime.sendMessage({
            type: SUBMIT_MESSAGE, videoId, localUserId,
            videoDuration: video.duration,
            segments: draftSegments.map(item => ({ ...item, videoDuration: video.duration }))
          });
          if (!response?.ok) throw new Error(response?.error || "Segment gönderilemedi.");
          setSubmissionStatus("Segment(ler) gönderildi.");
          draftSegments = [];
          record.textContent = "Başlangıcı işaretle";
          submissionStart = null;
          cache.delete(videoId + ":" + getEnabledCategories().join(",") + ":" + (muteSegmentsEnabled ? "mute" : "skip"));
          videoId = "";
          await syncVideo();
        } catch (error) {
          setSubmissionStatus(error?.message || "Segment gönderilemedi.");
        } finally {
          submit.disabled = false;
        }
      });
      close.addEventListener("click", () => { panel.hidden = true; panel.style.display = "none"; });
      row.append(record,submit,close);
      panel.append(title,category,actionType,status,row);
      launcher.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        panel.style.display = panel.hidden ? "none" : "block";
      });
      document.body.append(launcher,panel);
      submissionLauncher = launcher;
      submissionPanel = panel;
      submissionStatus = status;
      submissionStart = null;
      submissionCategory = category;
      submissionAction = actionType;
    }

    function stopWatchingVideo() {
      if (!video) return;
      if (activeMuteSegmentId && muteRestoreState === false) video.muted = false;
      activeMuteSegmentId = "";
      muteRestoreState = null;
      video.removeEventListener("timeupdate", timeUpdateHandler);
      video.removeEventListener("loadedmetadata", metadataHandler);
      video.removeEventListener("emptied", metadataHandler);
      video = null;
    }

    function getEnabledCategories() {
      return CATEGORIES.all.filter(category => enabledCategories[category]);
    }

    async function fetchSegments(id) {
      const selectedCategories = getEnabledCategories();
      if (!selectedCategories.length) return [];
      const key = id + ":" + selectedCategories.join(",") + ":" + (muteSegmentsEnabled ? "mute" : "skip");
      const cached = cache.get(key);
      if (cached && Date.now() - cached.time < 600000) return cached.items;
      if (pending.has(key)) return await pending.get(key);
      const runtime = getRuntime();
      if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
      const request = runtime.sendMessage({
        type: MESSAGE,
        videoId: id,
        categories: selectedCategories,
        actionTypes: muteSegmentsEnabled ? ["skip", "mute", "full", "poi", "chapter"] : ["skip", "full", "poi", "chapter"]
      }).then(response => {
        if (!response?.ok || response.videoId !== id || !Array.isArray(response.segments)) {
          throw new Error(response?.error || "SponsorBlock yanıtı geçersiz.");
        }
        const valid = response.segments.filter(item =>
          item && Array.isArray(item.segment) &&
          Number.isFinite(item.segment[0]) &&
          (Number.isFinite(item.segment[1]) || ["full", "poi", "chapter"].includes(item.actionType)) &&
          item.segment[0] >= 0 &&
          (Number.isFinite(item.segment[1]) ? item.segment[1] > item.segment[0] : true) &&
          typeof item.UUID === "string"
        ).map(item => {
          const actionType = ["skip", "mute", "full", "poi", "chapter"].includes(item.actionType) ? item.actionType : "skip";
          const start = item.segment[0];
          const end = Number.isFinite(item.segment[1])
            ? item.segment[1]
            : actionType === "full" ? Number.MAX_SAFE_INTEGER : start + 0.2;
          return { id: item.UUID, start, end, category: typeof item.category === "string" ? item.category : "sponsor", actionType };
        }).sort((a, b) => a.start - b.start);
        cache.set(key, { time: Date.now(), items: valid });
        if (cache.size > 80) cache.delete(cache.keys().next().value);
        return valid;
      }).finally(() => pending.delete(key));
      pending.set(key, request);
      return await request;
    }

    async function syncVideo() {
      if (!enabled) return;
      const id = getVideoId();
      if (!id) {
        requestToken++;
        videoId = "";
        segments = [];
        skipped.clear();
        removeNotice();
        removePreviewbar();
        stopWatchingVideo();
        return;
      }
      if (id !== videoId) {
        videoId = id;
        requestToken++;
        segments = [];
        skipped.clear();
        removeNotice();
        const token = requestToken;
        try {
          const result = await fetchSegments(id);
          if (enabled && token === requestToken && videoId === id && getVideoId() === id && Array.isArray(result)) {
            segments = result;
            renderPreviewbar();
          }
        } catch (error) {
          if (enabled && videoId === id && getVideoId() === id && !isInvalidExtensionContext(error)) {
            console.warn("[YTMH] SponsorBlock lookup failed:", error);
          }
        }
      }
      bindVideo();
      renderPreviewbar();
      createSubmissionControls();
    }

    function onTimeUpdate() {
      if (!enabled || !video || !segments.length || !videoId || getVideoId() !== videoId) return;
      const current = video.currentTime;
      const muteSegment = muteSegmentsEnabled
        ? segments.find(item => item.actionType === "mute" && current >= item.start && current < item.end)
        : null;
      if (muteSegment && activeMuteSegmentId !== muteSegment.id) {
        if (muteRestoreState === null) muteRestoreState = video.muted;
        activeMuteSegmentId = muteSegment.id;
        video.muted = true;
      } else if (!muteSegment && activeMuteSegmentId) {
        if (muteRestoreState === false && video) video.muted = false;
        activeMuteSegmentId = "";
        muteRestoreState = null;
      }
      const segment = segments.find(item => ["skip", "full"].includes(item.actionType) && current >= item.start && current < item.end);
      if (!segment) {
        if (skipMode === "manual") removeNotice();
        return;
      }
      if (skipMode === "manual") {
        showActionNotice(
          "manual:" + segment.id,
          "SponsorBlock segmenti: " + segment.category,
          "Atla",
          () => {
            skipped.add(segment.id);
            lastSkipped = { id: segment.id, start: segment.start, end: segment.end, videoId, time: Date.now() };
            if (Number.isFinite(video.duration) && video.duration > 0) {
              video.currentTime = Math.min(segment.end + 0.05, Math.max(0, video.duration - 0.05));
            }
          },
          0,
          true,
          segment
        );
        return;
      }
      if (skipped.has(segment.id)) return;
      skipped.add(segment.id);
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const start = segment.start;
      const end = segment.end;
      lastSkipped = { id: segment.id, start, end, videoId, time: Date.now() };
      video.currentTime = Math.min(end + 0.05, Math.max(0, video.duration - 0.05));
      showActionNotice(
        "undo:" + segment.id,
        "SponsorBlock segmenti atlandı",
        "Geri al",
        () => {
          if (video && videoId === getVideoId()) {
            video.currentTime = Math.min(start + 0.05, Math.max(0, video.duration - 0.05));
            if (lastSkipped?.id === segment.id) lastSkipped = null;
          }
        },
        5000,
        false,
        segment
      );
    }

    function bindVideo() {
      const candidate = document.querySelector("#movie_player video.html5-main-video, #shorts-player video, ytd-shorts video, ytd-reel-video-renderer video, video");
      if (!candidate) {
        if (retryTimer === null && retryCount < 6) {
          retryCount++;
          retryTimer = setTimeout(() => {
            retryTimer = null;
            bindVideo();
          }, 200);
        }
        return;
      }
      retryCount = 0;
      if (candidate === video) return;
      stopWatchingVideo();
      video = candidate;
      timeUpdateHandler = onTimeUpdate;
      metadataHandler = () => {
        onTimeUpdate();
        renderPreviewbar();
      };
      video.addEventListener("timeupdate", timeUpdateHandler);
      video.addEventListener("loadedmetadata", metadataHandler);
      video.addEventListener("emptied", metadataHandler);
      onTimeUpdate();
    }

    function attachPlayerObserver() {
      const root = document.querySelector("#movie_player, #shorts-player, ytd-shorts, ytd-reel-video-renderer");
      if (!root || root === playerRoot) return;
      observer?.disconnect();
      playerRoot = root;
      const containsVideo = node => {
        if (!node || node.nodeType !== 1) return false;
        if (node.matches?.("video")) return true;
        return Boolean(node.querySelector?.("video"));
      };
      observer = new MutationObserver(records => {
        // The previewbar and notices are children of the player. Observing every
        // player mutation and re-rendering the previewbar here creates a
        // self-triggering MutationObserver loop (and can freeze YouTube).
        for (const record of records) {
          if (record.type !== "childList") continue;
          if ([...(record.addedNodes || []), ...(record.removedNodes || [])].some(containsVideo)) {
            bindVideo();
            break;
          }
        }
      });
      observer.observe(root, { childList: true, subtree: true });
    }

    async function loadSettings() {
      categoryMode = await storage.get("sponsorBlock.categories", "sponsor");
      skipMode = await storage.get("sponsorBlock.skipMode", "auto");
      showNotices = await storage.get("sponsorBlock.showNotices", true) !== false;
      previewbarEnabled = await storage.get("sponsorBlock.previewbar", true) !== false;
      previewbarOpacity = Math.max(0.2, Math.min(1, Number(await storage.get("sponsorBlock.previewbarOpacity", 80)) / 100 || 0.8));
      muteSegmentsEnabled = await storage.get("sponsorBlock.muteSegments", true) !== false;
      keyboardShortcutsEnabled = await storage.get("sponsorBlock.keyboardShortcuts", true) !== false;
      for (const category of Object.keys(CATEGORY_COLORS)) {
        const color = await storage.get("sponsorBlock.color." + category, CATEGORY_COLORS[category]);
        if (typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color)) CATEGORY_COLORS[category] = color;
        const opacity = Number(await storage.get("sponsorBlock.opacity." + category, 80));
        if ([20, 40, 60, 80, 100].includes(opacity)) CATEGORY_OPACITY[category] = opacity / 100;
      }
      for (const setting of settings) {
        if (setting.key.startsWith("color.")) setting.value = CATEGORY_COLORS[setting.key.slice(6)];
        else if (setting.key.startsWith("opacity.")) setting.value = String(Math.round(CATEGORY_OPACITY[setting.key.slice(8)] * 100));
      }
      if (!["sponsor", "all", "custom"].includes(categoryMode)) categoryMode = "sponsor";
      for (const category of CATEGORIES.all) {
        enabledCategories[category] = await storage.get(
          "sponsorBlock.category." + category,
          categoryMode === "all" || (categoryMode !== "custom" && category === "sponsor")
        ) === true;
      }
      if (!["auto", "manual"].includes(skipMode)) skipMode = "auto";
      settings[0].value = categoryMode;
      for (const setting of settings) {
        if (setting.key.startsWith("category.")) setting.value = enabledCategories[setting.key.slice(9)] ? "on" : "off";
      }
      settings[1].value = skipMode;
      settings[2].value = showNotices ? "on" : "off";
      settings[3].value = previewbarEnabled ? "on" : "off";
      settings[4].value = String(Math.round(previewbarOpacity * 100));
      settings[5].value = muteSegmentsEnabled ? "on" : "off";
      settings[6].value = keyboardShortcutsEnabled ? "on" : "off";
    }

    async function setSetting(key, value) {
      if (key === "categories" && ["sponsor", "all", "custom"].includes(value)) {
        categoryMode = value;
        if (value !== "custom") {
          for (const category of CATEGORIES.all) {
            enabledCategories[category] = value === "all" || category === "sponsor";
            await storage.set("sponsorBlock.category." + category, enabledCategories[category]);
            const setting = settings.find(item => item.key === "category." + category);
            if (setting) setting.value = enabledCategories[category] ? "on" : "off";
          }
        }
        settings[0].value = value;
        await storage.set("sponsorBlock.categories", value);
        cache.clear();
        if (enabled) { videoId = ""; await syncVideo(); }
        return;
      }
      if (key.startsWith("category.")) {
        const category = key.slice(9);
        if (!CATEGORIES.all.includes(category) || !["on", "off"].includes(value)) throw new Error("Geçersiz SponsorBlock kategorisi.");
        enabledCategories[category] = value === "on";
        await storage.set("sponsorBlock.category." + category, enabledCategories[category]);
        categoryMode = CATEGORIES.all.every(item => enabledCategories[item])
          ? "all"
          : CATEGORIES.all.filter(item => enabledCategories[item]).join(",") === "sponsor" ? "sponsor" : "custom";
        for (const item of CATEGORIES.all) {
          await storage.set("sponsorBlock.category." + item, enabledCategories[item]);
        }
        settings[0].value = categoryMode;
        const setting = settings.find(item => item.key === key);
        if (setting) setting.value = value;
        await storage.set("sponsorBlock.categories", categoryMode);
        cache.clear();
        if (enabled) { videoId = ""; await syncVideo(); }
        return;
      }
      if (key === "skipMode" && ["auto", "manual"].includes(value)) {
        skipMode = value;
        settings[1].value = value;
        await storage.set("sponsorBlock.skipMode", value);
        removeNotice();
        onTimeUpdate();
        return;
      }
      if (key === "showNotices" && ["on", "off"].includes(value)) {
        showNotices = value === "on";
        settings[2].value = value;
        await storage.set("sponsorBlock.showNotices", showNotices);
        if (!showNotices) removeNotice();
        onTimeUpdate();
        return;
      }
      if (key === "previewbar" && ["on", "off"].includes(value)) {
        previewbarEnabled = value === "on";
        settings[3].value = value;
        await storage.set("sponsorBlock.previewbar", previewbarEnabled);
        renderPreviewbar();
        return;
      }
      if (key === "previewbarOpacity" && ["40", "60", "80", "100"].includes(value)) {
        previewbarOpacity = Number(value) / 100;
        settings[4].value = value;
        await storage.set("sponsorBlock.previewbarOpacity", Number(value));
        renderPreviewbar();
        return;
      }
      if (key.startsWith("color.")) {
        const category = key.slice(6);
        if (!Object.hasOwn(CATEGORY_COLORS, category) || !COLOR_OPTIONS.some(option => option.value === value)) throw new Error("Geçersiz segment rengi.");
        CATEGORY_COLORS[category] = value;
        const setting = settings.find(item => item.key === key);
        if (setting) setting.value = value;
        await storage.set("sponsorBlock.color." + category, value);
        renderPreviewbar();
        return;
      }
      if (key.startsWith("opacity.")) {
        const category = key.slice(8);
        const opacity = Number(value);
        if (!Object.hasOwn(CATEGORY_OPACITY, category) || ![20, 40, 60, 80, 100].includes(opacity)) throw new Error("Geçersiz segment opaklığı.");
        CATEGORY_OPACITY[category] = opacity / 100;
        const setting = settings.find(item => item.key === key);
        if (setting) setting.value = String(opacity);
        await storage.set("sponsorBlock.opacity." + category, opacity);
        renderPreviewbar();
        return;
      }
      if (key === "muteSegments" && ["on", "off"].includes(value)) {
        muteSegmentsEnabled = value === "on";
        settings[5].value = value;
        await storage.set("sponsorBlock.muteSegments", muteSegmentsEnabled);
        cache.clear();
        if (!muteSegmentsEnabled && activeMuteSegmentId && video) {
          if (muteRestoreState === false) video.muted = false;
          activeMuteSegmentId = "";
          muteRestoreState = null;
        }
        if (enabled) { videoId = ""; await syncVideo(); }
        return;
      }
      if (key === "keyboardShortcuts" && ["on", "off"].includes(value)) {
        keyboardShortcutsEnabled = value === "on";
        settings[6].value = value;
        await storage.set("sponsorBlock.keyboardShortcuts", keyboardShortcutsEnabled);
        return;
      }
      throw new Error("Geçersiz SponsorBlock ayarı.");
    }

    function handleKeyboardShortcut(event) {
      if (!enabled || !keyboardShortcutsEnabled || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof Element && (target.closest("input, textarea, select, [contenteditable=\"true\"], [role=\"textbox\"]"))) return;
      if (event.code !== "KeyS" && event.code !== "KeyZ") return;
      if (!video || !videoId || getVideoId() !== videoId) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.code === "KeyS") {
        const current = video.currentTime;
        const segment = segments.find(item => ["skip", "full"].includes(item.actionType) && current >= item.start && current < item.end);
        if (!segment || !Number.isFinite(video.duration) || video.duration <= 0) return;
        skipped.add(segment.id);
        lastSkipped = { id: segment.id, start: segment.start, end: segment.end, videoId, time: Date.now() };
        video.currentTime = Math.min(segment.end + 0.05, Math.max(0, video.duration - 0.05));
        showActionNotice("shortcut:" + segment.id, "SponsorBlock segmenti atlandı", "Geri al", () => {
          if (video && videoId === getVideoId()) {
            video.currentTime = Math.min(segment.start + 0.05, Math.max(0, video.duration - 0.05));
            if (lastSkipped?.id === segment.id) lastSkipped = null;
          }
        }, 5000, false, segment);
      } else if (lastSkipped && lastSkipped.videoId === videoId && Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.min(lastSkipped.start + 0.05, Math.max(0, video.duration - 0.05));
        lastSkipped = null;
        removeNotice();
      }
    }

    function onNavigation() {
      if (!enabled) return;
      lastSkipped = null;
      videoId = "";
      segments = [];
      skipped.clear();
      requestToken++;
      removeNotice();
      removePreviewbar();
      syncVideo();
      attachPlayerObserver();
    }

    function start() {
      if (enabled) return;
      enabled = true;
      document.addEventListener("yt-navigate-finish", onNavigation);
      document.addEventListener("yt-page-data-updated", onNavigation);
      document.addEventListener("yt-player-updated", onNavigation);
      document.addEventListener("keydown", handleKeyboardShortcut, true);
      onNavigation();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      document.removeEventListener("yt-navigate-finish", onNavigation);
      document.removeEventListener("yt-page-data-updated", onNavigation);
      document.removeEventListener("yt-player-updated", onNavigation);
      document.removeEventListener("keydown", handleKeyboardShortcut, true);
      requestToken++;
      stopWatchingVideo();
      observer?.disconnect();
      observer = null;
      playerRoot = null;
      clearTimeout(retryTimer);
      retryTimer = null;
      retryCount = 0;
      videoId = "";
      segments = [];
      skipped.clear();
      lastSkipped = null;
      removeNotice();
      removePreviewbar();
      removeSubmissionControls();
      if (activeMuteSegmentId && muteRestoreState === false && video) video.muted = false;
      activeMuteSegmentId = "";
      muteRestoreState = null;
    }

    return {
      id: "sponsorblock",
      storageKeys: [
        "sponsorBlock.categories", "sponsorBlock.skipMode", "sponsorBlock.showNotices",
        "sponsorBlock.previewbar", "sponsorBlock.previewbarOpacity", "sponsorBlock.muteSegments", "sponsorBlock.keyboardShortcuts",
        ...Object.keys(CATEGORY_COLORS).flatMap(category => ["sponsorBlock.color." + category, "sponsorBlock.opacity." + category]),
        ...CATEGORIES.all.map(category => "sponsorBlock.category." + category)
      ],
      label: "Sponsor ve Segment Atlayıcı",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.30",
      isNew: true,
      description: "SponsorBlock topluluk segmentlerini otomatik veya elle atlar.",
      details: "SponsorBlock topluluk segmentlerini otomatik veya elle atlar; 5 saniyelik geri alma, kategori bazlı zaman çizelgesi renk/opaklık ayarları, ayrı kategori atlama anahtarları, mute segmentleri, olumlu/olumsuz ve kategori düzeltme oyları, oynatıcıdan segment gönderme sunar. Alt+Shift+S etkin segmenti atlar, Alt+Shift+Z son atlamayı geri alır. Tam video, POI ve chapter için temel davranış vardır. Segment düzenleme/geri çekme, gelişmiş profiller ve kanal kuralları henüz tamamlanmamıştır.",
      defaultEnabled: false,
      settings,
      loadSettings,
      setSetting,
      start,
      stop
    };
  }

  globalThis.YTMH.createSponsorBlockModule = createSponsorBlockModule;
})();