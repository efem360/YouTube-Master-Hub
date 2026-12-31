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
    let submissionSegmentUUID = "";
    let submissionCategory = null;
    let submissionAction = null;
    let draftSegments = [];
    let video = null;
    let videoId = "";
    let requestToken = 0;
    let segmentLoadState = "idle";
    let lastLookupFailureAt = 0;
    let segments = [];
    let observer = null;
    let playerRoot = null;
    let retryTimer = null;
    let retryCount = 0;
    let extensionReloadNoticeShown = false;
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
        key: "categories", group:"Kategoriler",
        label: "Atlanacak bölümler",
        value: "sponsor",
        options: [
          { value: "sponsor", label: "Yalnızca sponsor" },
          { value: "all", label: "Tüm atlanabilir kategoriler" },
          { value: "custom", label: "Özel kategori seçimi" }
        ]
      },
      {
        key: "skipMode", group:"Atlama",
        label: "Atlama davranışı",
        value: "auto",
        options: [
          { value: "auto", label: "Otomatik atla" },
          { value: "manual", label: "Atla düğmesi göster" }
        ]
      },
      {
        key: "showNotices", group:"Atlama",
        label: "Otomatik atlama bildirimi ve geri alma",
        value: "on",
        options: [
          { value: "on", label: "Açık" },
          { value: "off", label: "Kapalı" }
        ]
      },
      { key: "previewbar", group:"Görünüm", label: "Zaman çizelgesinde bölümleri göster", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "previewbarOpacity", group:"Görünüm", label: "Bölüm işaretlerinin belirginliği", value: "80", options: [{ value: "40", label: "%40" }, { value: "60", label: "%60" }, { value: "80", label: "%80" }, { value: "100", label: "%100" }] },
      { key: "muteSegments", group:"Atlama", label: "Belirli bölümlerde sesi kapat", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] },
      { key: "keyboardShortcuts", group:"Atlama", label: "Klavye kısayollarını kullan", value: "on", options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }] }
    ];
    settings.push({key:"submissionEnabled",group:"Öneri gönder",type:"submission-toggle",label:"Bölüm önerisi gönder",description:"Videoda bir bölümün başlangıcını ve bitişini işaretleyip topluluğa gönderebilirsin.",hint:"İsteğe bağlıdır.",value:"off",mountSubmission:container=>createSubmissionControls(container)});
    const CATEGORY_LABELS = {
      sponsor: "Sponsor", selfpromo: "Kendi tanıtımı", exclusive_access: "Özel erişim",
      interaction: "Etkileşim", intro: "Giriş", outro: "Bitiş", preview: "Önizleme",
      hook: "Kanca", filler: "Dolgu", music_offtopic: "Müzik dışı",
      poi_highlight: "Önemli an", chapter: "Bölüm"
    };
    const CATEGORY_DESCRIPTIONS = {
      sponsor: "Videonun içinde ücretli ürün veya hizmet tanıtımı yapılan bölümü atlar.",
      selfpromo: "Kanal sahibinin kendi ürününü, mağazasını, üyeliğini veya başka bir kanalını tanıttığı bölümü atlar.",
      exclusive_access: "Ücretli kanal üyelerine özel içerik veya üyelik avantajlarıyla ilgili bölümü atlar.",
      interaction: "Abone olma, beğenme, yorum yazma veya bildirimleri açma çağrısı yapılan bölümü atlar.",
      intro: "Videonun başındaki tekrar eden logo, jenerik veya giriş animasyonunu atlar.",
      outro: "Videonun sonundaki kapanış konuşması, jenerik veya bitiş animasyonunu atlar.",
      preview: "Asıl içerikten önce gösterilen kısa ön izleme veya tanıtım bölümünü atlar.",
      hook: "Videonun başında merak uyandırmak için gösterilen kısa giriş bölümünü atlar.",
      filler: "Asıl konuya katkı sağlamayan gereksiz uzatma veya boş bekleme bölümünü atlar.",
      music_offtopic: "Videonun konusu dışında kalan müzik bölümünü atlar.",
      poi_highlight: "Önemli bir anı zaman çizelgesinde işaretler; tek başına bölümü atlamaz.",
      chapter: "Bölüm başlangıcını ve başlığını işaretler; tek başına bölümü atlamaz."
    };
    const CATEGORY_ICONS = {
      sponsor: "🟩", selfpromo: "📣", exclusive_access: "🔒", interaction: "🖱️",
      intro: "🚀", outro: "🏁", preview: "👀", hook: "🪝", filler: "🧩",
      music_offtopic: "🎵", poi_highlight: "⭐", chapter: "📑"
    };
    function getCategoryLabel(category, actionType = "skip") {
      if (actionType === "full") return "Tam video";
      if (actionType === "poi") return "Önemli an";
      if (actionType === "chapter") return "Bölüm";
      return CATEGORY_LABELS[category] || "Sponsor bölümü";
    }
    for (const category of CATEGORIES.all) {
      settings.push({
        key: "category." + category, group:"Kategoriler",
        label: (category === "poi_highlight" || category === "chapter" ? "Göster: " : "Atla: ") + CATEGORY_LABELS[category],
        description: CATEGORY_DESCRIPTIONS[category],
        value: category === "sponsor" ? "on" : "off",
        options: [{ value: "on", label: "Açık" }, { value: "off", label: "Kapalı" }]
      });
    }

    let draftSequence = 0;
    function generateSubmissionSegmentId() {
      // This ID only links the start/end marks inside the local draft. The
      // SponsorBlock server creates the real segment UUID after acceptance.
      draftSequence += 1;
      return "draft-" + Date.now().toString(36) + "-" + draftSequence.toString(36);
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
      return /extension context invalidated|context invalidated|uzantı arka plan bağlantısı kullanılamıyor|uzantı bağlantısı geçersiz|eklenti güncellendi|yeniden yüklendi/i.test(String(error?.message || error || ""));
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
      notice.style.cssText = "position:absolute;z-index:2147483000;left:50%;bottom:64px;transform:translateX(-50%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;width:max-content;max-width:min(92%,360px);padding:6px 7px;border:1px solid rgba(255,255,255,.24);border-radius:8px;background:rgba(16,22,38,.94);box-shadow:0 3px 12px rgba(0,0,0,.4);color:#fff;font:500 10px/1.25 Roboto,Arial,sans-serif;pointer-events:auto;";
      if (voteSegment?.category) {
        const categoryBadge = document.createElement("span");
        categoryBadge.textContent = (CATEGORY_ICONS[voteSegment.category] || "⏭️") + " " + getCategoryLabel(voteSegment.category, voteSegment.actionType);
        categoryBadge.style.cssText = "flex:0 0 auto;padding:3px 5px;border:1px solid " + (CATEGORY_COLORS[voteSegment.category] || "#8da7ff") + ";border-radius:6px;background:" + (CATEGORY_COLORS[voteSegment.category] || "#344b87") + "22;color:#fff;font:800 9px/1 Roboto,Arial,sans-serif;white-space:nowrap;"
        notice.append(categoryBadge);
      }
      const text = document.createElement("span");
      text.textContent = message;
      text.style.cssText = "flex:1 1 100%;min-width:0;text-align:center;font-size:10px;";
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = buttonLabel;
      button.style.cssText = "flex:0 0 auto;min-width:0;padding:3px 6px;border:1px solid #8298d7;border-radius:6px;background:#293d68;color:#fff;font:700 9px/1.2 Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap;";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        try { action(); } finally { removeNotice(); }
      });
      notice.append(text, button);
      if (voteSegment?.id) {
        const noticeVideoId = videoId;
        const isCurrentVote = () => enabled && noticeElement === notice && notice.isConnected &&
          videoId === noticeVideoId && getVideoId() === noticeVideoId;
        const submitVote = async (control, vote, category = null) => {
          if (!isCurrentVote() || control.disabled) return;
          const label = control.textContent;
          control.disabled = true;
          control.textContent = "…";
          control.title = "Değerlendirme gönderiliyor.";
          const success = await voteSegmentAction(voteSegment, vote, category, noticeVideoId, isCurrentVote);
          if (!isCurrentVote() || !control.isConnected) return;
          if (success) {
            control.textContent = "✓";
            showActionNotice("vote:" + voteSegment.id, "Değerlendirmen kaydedildi.", "Tamam", () => {}, 1800, true);
          } else {
            control.textContent = label;
            control.title = "Değerlendirme gönderilemedi; tekrar deneyebilirsin.";
            control.disabled = false;
          }
        };
        const voteButton = (label, vote) => {
          const control = document.createElement("button");
          control.type = "button";
          control.textContent = label;
          control.title = vote === 1 ? "Bu bölümü doğru bul" : "Bu bölümü yanlış bul";
          control.style.cssText = "flex:0 0 auto;min-width:24px;padding:3px 5px;border:1px solid rgba(255,255,255,.3);border-radius:6px;background:rgba(255,255,255,.1);color:#fff;font:700 10px/1 Arial,sans-serif;cursor:pointer;";
          control.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            void submitVote(control, vote);
          });
          return control;
        };
        notice.append(voteButton("▲", 1), voteButton("▼", 0));
        const categorySelect = document.createElement("select");
        categorySelect.title = "Bölümün doğru türünü seç";
        categorySelect.style.cssText = "width:88px;max-width:88px;padding:3px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:#202a3b;color:#fff;font:9px Arial,sans-serif;";
        for (const category of CATEGORIES.all) {
          const option = document.createElement("option");
          option.value = category;
          option.textContent = getCategoryLabel(category);
          categorySelect.append(option);
        }
        const categoryVote = document.createElement("button");
        categoryVote.type = "button";
        categoryVote.textContent = "Düzelt";
        categoryVote.title = "Bölüm türünü düzelt";
        categoryVote.style.cssText = "padding:3px 5px;border:1px solid rgba(255,255,255,.3);border-radius:5px;background:rgba(255,255,255,.1);color:#fff;font:600 9px Arial,sans-serif;cursor:pointer;white-space:nowrap;";
        categoryVote.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          void submitVote(categoryVote, null, categorySelect.value);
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
        key: "color." + category, group:"Görünüm",
        label: CATEGORY_LABELS[category] + " bölüm rengi",
        value: CATEGORY_COLORS[category],
        options: COLOR_OPTIONS
      });
      settings.push({
        key: "opacity." + category, group:"Görünüm",
        label: CATEGORY_LABELS[category] + " bölüm belirginliği",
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
        previewbar.setAttribute("aria-label", "İşaretli bölümler");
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
        marker.title = getCategoryLabel(segment.category, segment.actionType) + " · " + segment.start.toFixed(1) + " sn – " + (Number.isFinite(segment.end) ? segment.end.toFixed(1) : "son") + " sn";
        marker.style.cssText = "position:absolute;top:0;bottom:0;left:" + left + "%;width:" + (right - left) + "%;background:" + (CATEGORY_COLORS[segment.category] || CATEGORY_COLORS.sponsor) + ";opacity:" + (previewbarOpacity * (CATEGORY_OPACITY[segment.category] ?? 0.8)) + ";";
        fragment.append(marker);
      }
      previewbar.replaceChildren(fragment);
    }

    async function voteSegmentAction(segment, vote, category, requestVideoId, isCurrent) {
      try {
        if (!isCurrent()) return false;
        const identity = globalThis.YTMH?.serviceIdentity;
        if (!identity?.getLocal) throw new Error("SponsorBlock kullanıcı kimliği yöneticisi kullanılamıyor.");
        const localUserId = await identity.getLocal(storage, "sponsorBlock");
        if (!isCurrent()) return false;
        const runtime = getRuntime();
        if (!runtime) throw new Error("Uzantı arka plan bağlantısı kullanılamıyor.");
        const response = await runtime.sendMessage({
          type: VOTE_MESSAGE, videoId: requestVideoId, uuid: segment.id, vote, category, localUserId
        });
        if (!response?.ok) throw new Error(response?.error || "SponsorBlock oyu gönderilemedi.");
        return true;
      } catch (error) {
        console.warn("[YTMH] SponsorBlock vote failed:", error);
        return false;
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

    function createSubmissionControls(container) {
      if (!enabled || !container || submissionPanel?.isConnected) return;

      const host = document.createElement("div");
      host.id = "ytmh-sponsorblock-studio";
      // The host sits inside the panel's setting card. Stop composed clicks here
      // so buttons in this open Shadow DOM cannot bubble into the outer toggle.
      host.addEventListener("click", event => event.stopPropagation());
      const shadow = host.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = [
        ":host{all:initial;color:#eef4ff;font:13px/1.45 Inter,Segoe UI,Roboto,Arial,sans-serif}",
        "*{box-sizing:border-box}",
        ".launcher{position:relative;right:auto;bottom:auto;z-index:1;margin-top:5px;display:flex;align-items:center;gap:9px;padding:10px 15px;border:1px solid #5c82c9;border-radius:999px;background:linear-gradient(135deg,#172b4d,#273e70 55%,#442f78);color:#fff;box-shadow:0 8px 28px #0008,0 0 22px #527bce33;cursor:pointer;font:750 12px Inter,Segoe UI,Arial,sans-serif;letter-spacing:.2px;transition:transform .16s,border-color .16s}",
        ".launcher:hover{transform:translateY(-2px);border-color:#a9c4ff}",
        ".mark{display:grid;place-items:center;width:23px;height:23px;border-radius:8px;background:linear-gradient(145deg,#76e1bd,#35a8e0);color:#10233d;font-size:14px;font-weight:950}",
        ".launcher small{display:block;color:#c4d7f6;font-size:9px;font-weight:600;letter-spacing:.35px;text-align:left}",
        ".panel{position:relative;right:auto;bottom:auto;z-index:1;width:100%;max-height:480px;min-height:0;margin-top:8px;display:flex;flex-direction:column;overflow:hidden;border:1px solid #49618d;border-radius:18px;background:linear-gradient(155deg,#111c30 0%,#0d1525 60%,#151b32 100%);color:#eef4ff;box-shadow:0 22px 75px #000b,0 0 0 1px #8ba9df14;font:12px/1.45 Inter,Segoe UI,Roboto,Arial,sans-serif;backdrop-filter:blur(18px)}",
        ".panel[hidden]{display:none}",
        ".head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 15px 12px;border-bottom:1px solid #2b3d5b;background:linear-gradient(110deg,#1a2e50,#242b50 70%,#352650)}",
        ".brand{display:flex;align-items:center;gap:10px;min-width:0}",
        ".brand-icon{display:grid;place-items:center;width:36px;height:36px;flex:0 0 36px;border:1px solid #91b8e955;border-radius:11px;background:linear-gradient(145deg,#54d8b0,#398edb);color:#10233d;font-size:19px;font-weight:950;box-shadow:0 4px 14px #3b9dd933}",
        ".brand-title{font-size:14px;font-weight:850;letter-spacing:.2px;color:#fff}",
        ".brand-sub{display:block;margin-top:2px;color:#aebfdd;font-size:10px}",
        ".head-actions{display:flex;gap:5px}",
        ".icon{width:29px;height:29px;border:1px solid #52688e;border-radius:8px;background:#263b60;color:#fff;font-size:16px;cursor:pointer}",
        ".statusbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;background:#111d31;border-bottom:1px solid #263752}",
        ".status-chip{display:inline-flex;align-items:center;gap:6px;color:#9de8c7;font-size:10px;font-weight:800;letter-spacing:.45px}",
        ".dot{width:7px;height:7px;border-radius:50%;background:#46d6a2;box-shadow:0 0 9px #46d6a288}",
        ".video-id{max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#8397b8;font:10px ui-monospace,Consolas,monospace}",
        ".tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:8px 10px 0;background:#101a2c}",
        ".tab{padding:8px 5px;border:1px solid transparent;border-radius:8px 8px 0 0;background:transparent;color:#91a4c4;font-size:10px;font-weight:800;cursor:pointer}",
        ".tab.active{border-color:#354b70;border-bottom-color:#17243a;background:#1a2a45;color:#fff}",
        ".content{min-height:0;overflow:auto;padding:12px 13px 14px;scrollbar-width:thin;scrollbar-color:#435b82 #101a2c}",
        ".view[hidden]{display:none}",
        ".section-title{margin:0 0 8px;color:#eaf1ff;font-size:12px;font-weight:850}",
        ".section-note{margin:0 0 11px;color:#b6c7e2;font-size:11.5px;line-height:1.55}",
        ".metric-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px}",
        ".metric{padding:10px;border:1px solid #2d4263;border-radius:11px;background:linear-gradient(145deg,#1a2c48,#131f34)}",
        ".metric strong{display:block;color:#fff;font-size:16px;font-variant-numeric:tabular-nums}",
        ".metric span{display:block;margin-top:2px;color:#91a6c9;font-size:9px}",
        ".control-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid #253650}",
        ".control-label{min-width:0;color:#e5edfc;font-size:12px;font-weight:700}",
        ".control-hint{display:block;margin-top:3px;color:#a8bad8;font-size:10.5px;line-height:1.4;font-weight:450}",
        "select,input[type=number],input[type=text]{min-width:0;max-width:52%;padding:8px 9px;border:1px solid #526b92;border-radius:8px;background:#101b2e;color:#f2f6ff;font:12px Inter,Segoe UI,Arial,sans-serif;outline:none}",
        "select:focus,input:focus{border-color:#81a9ed;box-shadow:0 0 0 2px #6096e833}",
        ".switch{position:relative;width:39px;height:22px;flex:0 0 39px;padding:0;border:1px solid #536987;border-radius:99px;background:#273650;cursor:pointer;transition:background .15s}",
        ".switch:after{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#a8b8d1;transition:transform .15s,background .15s}",
        ".switch[aria-pressed=true]{border-color:#4fc7a0;background:#1d765f}",
        ".switch[aria-pressed=true]:after{transform:translateX(17px);background:#fff}",
        ".form-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}",
        ".field{display:grid;gap:5px;min-width:0}",
        ".field.full{grid-column:1/-1}",
        ".chapter-field[hidden]{display:none}",
        ".field label{color:#c0cee6;font-size:11.5px;font-weight:750}",
        ".field select,.field input{width:100%;max-width:none}",
        ".button-row{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}",
        ".btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 12px;border:1px solid #496187;border-radius:8px;background:#1b2c48;color:#eaf2ff;font-size:11px;font-weight:800;cursor:pointer;transition:background .14s,border-color .14s,transform .14s}",
        ".btn:hover{border-color:#88a9dc;background:#263d61;transform:translateY(-1px)}",
        ".btn.primary{border-color:#5e9cdb;background:linear-gradient(135deg,#2f75b9,#4858a4);color:#fff}",
        ".btn.success{border-color:#3eaa88;background:linear-gradient(135deg,#1e806b,#276c91);color:#fff}",
        ".btn.danger{border-color:#a65e6d;background:#512b3c;color:#ffe8ec}",
        ".btn:disabled{opacity:.5;cursor:wait;transform:none}",
        ".status{min-height:20px;margin-top:9px;padding:8px 10px;border:1px solid #304662;border-radius:8px;background:#14243a;color:#d0def4;font-size:11px;line-height:1.45}",
        ".status:empty{display:none}",
        ".draft-list{display:grid;gap:6px;margin-top:10px}",
        ".draft{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #2c4262;border-radius:8px;background:#142239;color:#dce7f8;font-size:11px}",
        ".draft button{border:0;background:transparent;color:#f59aa8;font-size:15px;cursor:pointer}",
        ".category-list{display:grid;gap:6px}",
        ".category{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:8px;padding:7px 8px;border:1px solid #2c405f;border-radius:9px;background:#142239}",
        ".category-name{display:flex;align-items:center;gap:8px;min-width:0;color:#e6efff;font-size:11.5px;font-weight:750}",
        ".swatch{width:10px;height:10px;flex:0 0 10px;border:1px solid #ffffff55;border-radius:3px}",
        ".category input[type=color]{width:27px;height:24px;padding:1px;border:1px solid #435a7d;border-radius:6px;background:#101b2e;cursor:pointer}",
        ".category .switch{transform:scale(.9)}",
        ".footer{display:flex;justify-content:space-between;gap:8px;padding:9px 13px;border-top:1px solid #293a57;background:#0d1728;color:#7f94b6;font-size:9px}",
        ".kbd{padding:2px 5px;border:1px solid #53698d;border-radius:5px;background:#172740;color:#dbe8ff;font:9px ui-monospace,Consolas,monospace}",
        "@media(max-width:430px){.panel{right:8px;width:calc(100vw - 16px);bottom:164px;max-height:calc(100vh - 190px)}.launcher{right:12px}.content{padding:10px}}"
      ].join("");
      style.textContent += [
        ".launcher,.head,.statusbar,.tabs,.footer,.view[data-view=control],.view[data-view=categories]{display:none!important}",
        ".panel,.panel[hidden]{position:static!important;display:block!important;width:100%;max-height:none;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;overflow:visible}",
        ".content{min-height:0;overflow:visible;padding:0}",
        ".view[data-view=submit]{display:block!important}",
        ".section-title{margin:0 0 6px;font-size:12px}",
        ".section-note{margin:0 0 8px;font-size:11px;line-height:1.5}",
        ".form-grid{gap:5px}",
        ".field{gap:3px}",
        ".field label{font-size:11px}",
        "select,input[type=number],input[type=text]{padding:7px 8px;font-size:12px}",
        ".button-row{gap:4px;margin-top:6px}",
        ".btn{padding:8px 10px;border-radius:7px;font-size:11px}",
        ".status{min-height:0;margin-top:7px;padding:7px 9px;font-size:11px}",
        ".draft-list{gap:4px;margin-top:6px}",
        ".draft{padding:7px 9px;font-size:11px}"
      ].join("");
      const root = document.createElement("div");
      root.innerHTML = '<button class="launcher" type="button"><span class="mark">B</span><span>Bölüm Atlayıcı<small>VİDEO BÖLÜM KONTROLÜ</small></span></button>' +
        '<section class="panel" aria-label="Bölüm önerisi alanı">' +
          '<header class="head"><div class="brand"><span class="brand-icon">S</span><div><div class="brand-title">Bölüm Atlayıcı</div><span class="brand-sub">Topluluğun işaretlediği bölümler</span></div></div><div class="head-actions"><button class="icon minimize" type="button" title="Küçült">−</button><button class="icon close" type="button" title="Kapat">×</button></div></header>' +
          '<div class="statusbar"><span class="status-chip"><i class="dot"></i> AKTİF</span><span class="video-id"></span></div>' +
          '<nav class="tabs"><button class="tab active" data-tab="control" type="button">Kontrol</button><button class="tab" data-tab="submit" type="button">Bölüm öner</button><button class="tab" data-tab="categories" type="button">Kategoriler</button></nav>' +
          '<main class="content">' +
            '<section class="view" data-view="control"><div class="metric-grid"><div class="metric"><strong class="segment-count">0</strong><span>Bu videodaki işaretli bölüm</span></div><div class="metric"><strong>5 sn</strong><span>Geri alma süresi</span></div></div><h3 class="section-title">Atlama davranışı</h3><div class="control-row"><span class="control-label">Atlama modu<span class="control-hint">Bölümü otomatik geç veya önce onay iste</span></span><select class="skip-mode"><option value="auto">Otomatik</option><option value="manual">Manuel</option></select></div><div class="control-row"><span class="control-label">Atlama bildirimi<span class="control-hint">Geri alma ve bölüm değerlendirmesi</span></span><button class="switch notices" type="button" aria-pressed="true"></button></div><div class="control-row"><span class="control-label">Zaman çizelgesi<span class="control-hint">İşaretli bölümleri renklerle göster</span></span><button class="switch preview" type="button" aria-pressed="true"></button></div><div class="control-row"><span class="control-label">Klavye kısayolları<span class="control-hint"><kbd class="kbd">Alt</kbd> + <kbd class="kbd">Shift</kbd> + S / Z</span></span><button class="switch shortcuts" type="button" aria-pressed="true"></button></div><div class="control-row"><span class="control-label">Bölüm işaretlerinin belirginliği</span><select class="preview-opacity"><option value="40">%40</option><option value="60">%60</option><option value="80">%80</option><option value="100">%100</option></select></div></section>' +
            '<section class="view" data-view="submit" hidden><h3 class="section-title">Topluluğa bölüm önerisi</h3><p class="section-note">Başlangıç ve bitişi video oynatılırken işaretle. Göndermeden önce hazırladığın bölümleri kontrol et.</p><div class="form-grid"><div class="field"><label for="sb-category">Bölüm türü</label><select id="sb-category" class="submit-category"></select></div><div class="field"><label for="sb-action">İşlem</label><select id="sb-action" class="submit-action"><option value="skip">Atla</option><option value="mute">Sesi kapat</option><option value="full">Tam video</option><option value="poi">Önemli an</option><option value="chapter">Bölüm</option></select></div></div><div class="field full chapter-field" hidden><label for="sb-chapter">Bölüm başlığı</label><input id="sb-chapter" class="chapter-description" type="text" maxlength="200" placeholder="Örn. Giriş, soru-cevap, final" /></div><div class="button-row"><button class="btn" type="button" data-mark="start">◉ Başlangıcı işaretle</button><button class="btn" type="button" data-mark="end">Bitişi işaretle</button><button class="btn" type="button" data-mark="now">Şu anki zaman</button></div><div class="draft-list"></div><div class="button-row"><button class="btn primary submit" type="button">↑ Bölümleri gönder</button><button class="btn danger clear-drafts" type="button">Taslağı temizle</button></div><div class="status submit-status" role="status" aria-live="polite"></div></section>' +
            '<section class="view" data-view="categories" hidden><h3 class="section-title">Bölüm türleri</h3><p class="section-note">Atlanacak içerikleri seç. Renkler video çizgisindeki bölüm işaretlerinde kullanılır.</p><div class="control-row"><span class="control-label">Hazır profil</span><select class="category-preset"><option value="sponsor">Yalnızca sponsor</option><option value="all">Tüm kategoriler</option><option value="custom">Özel seçim</option></select></div><div class="category-list"></div></section>' +
          '</main><footer class="footer"><span>Topluluk bölüm önerileri</span><span><kbd class="kbd">Alt+Shift+S</kbd> Atla · <kbd class="kbd">Z</kbd> Geri al</span></footer></section>';
      shadow.append(style, root);
      container.append(host);

      const q = selector => shadow.querySelector(selector);
      const launcher = q(".launcher");
      const panel = q(".panel");
      const status = q(".submit-status");
      const category = q(".submit-category");
      const actionType = q(".submit-action");
      const chapterDescription = q(".chapter-description");
      const chapterField = q(".chapter-field");
      const syncChapterField = () => { chapterField.hidden = actionType.value !== "chapter"; };
      actionType.addEventListener("change", syncChapterField);
      syncChapterField();
      const record = q('[data-mark="start"]');
      const submit = q(".submit");
      const draftList = q(".draft-list");
      const setStatus = message => { if (status) status.textContent = message || ""; };
      const setToggle = (element, value) => element?.setAttribute("aria-pressed", String(Boolean(value)));
      const setTab = tab => {
        shadow.querySelectorAll(".tab").forEach(item => item.classList.toggle("active", item.dataset.tab === tab));
        shadow.querySelectorAll(".view").forEach(item => { item.hidden = item.dataset.view !== tab; });
      };
      const updateDrafts = () => {
        draftList.replaceChildren();
        draftSegments.forEach((item, index) => {
          const row = document.createElement("div");
          row.className = "draft";
          const label = document.createElement("span");
          label.textContent = (CATEGORY_LABELS[item.category] || item.category) + " · " +
            (item.actionType === "poi" ? item.segment[0].toFixed(1) + " sn" :
              item.actionType === "full" ? "Tam video" :
              item.segment[0].toFixed(1) + "–" + item.segment[1].toFixed(1) + " sn") +
            (item.description ? " · " + item.description : "");
          const remove = document.createElement("button");
          remove.type = "button"; remove.textContent = "×"; remove.title = "Taslağı kaldır";
          remove.addEventListener("click", () => { draftSegments.splice(index, 1); updateDrafts(); });
          row.append(label, remove);
          draftList.append(row);
        });
      };
      const syncControls = () => {
        q(".skip-mode").value = skipMode;
        setToggle(q(".notices"), showNotices);
        setToggle(q(".preview"), previewbarEnabled);
        setToggle(q(".shortcuts"), keyboardShortcutsEnabled);
        q(".preview-opacity").value = String(Math.round(previewbarOpacity * 100));
        q(".category-preset").value = categoryMode === "all" || categoryMode === "sponsor" ? categoryMode : "custom";
        q(".video-id").textContent = videoId ? "VIDEO · " + videoId : "Video bekleniyor";
        q(".segment-count").textContent = String(segments.length);
      };
      const toggleSetting = (element, key, current) => {
        element.addEventListener("click", async () => {
          try { await setSetting(key, current() ? "off" : "on"); syncControls(); }
          catch (error) { setStatus(error?.message || "Ayar kaydedilemedi."); }
        });
      };

      for (const [value, label] of [
        ["sponsor","Sponsor"],["selfpromo","Kendi tanıtımı"],["exclusive_access","Özel erişim"],
        ["interaction","Etkileşim"],["intro","Giriş"],["outro","Çıkış"],["preview","Önizleme"],
        ["hook","Kanca"],["filler","Dolgu"],["music_offtopic","Müzik dışı"],
        ["poi_highlight","Önemli an"],["chapter","Bölüm"]
      ]) {
        const option = document.createElement("option"); option.value = value; option.textContent = label; category.append(option);
      }
      for (const name of CATEGORIES.all) {
        const row = document.createElement("div"); row.className = "category";
        const label = document.createElement("label"); label.className = "category-name";
        const swatch = document.createElement("i"); swatch.className = "swatch"; swatch.style.background = CATEGORY_COLORS[name];
        const text = document.createElement("span"); text.textContent = CATEGORY_LABELS[name];
        label.append(swatch, text);
        const color = document.createElement("input"); color.type = "color"; color.value = CATEGORY_COLORS[name]; color.title = CATEGORY_LABELS[name] + " rengini değiştir";
        color.addEventListener("change", async () => {
          try { await setSetting("color." + name, color.value); swatch.style.background = color.value; }
          catch (error) { setStatus(error?.message || "Renk kaydedilemedi."); }
        });
        const toggle = document.createElement("button"); toggle.type = "button"; toggle.className = "switch";
        toggle.setAttribute("aria-label", CATEGORY_LABELS[name] + " kategorisini aç/kapat");
        setToggle(toggle, enabledCategories[name]);
        toggle.addEventListener("click", async () => {
          try {
            await setSetting("category." + name, enabledCategories[name] ? "off" : "on");
            setToggle(toggle, enabledCategories[name]);
            q(".category-preset").value = categoryMode === "all" || categoryMode === "sponsor" ? categoryMode : "custom";
          } catch (error) { setStatus(error?.message || "Kategori ayarı kaydedilemedi."); }
        });
        row.append(label, color, toggle);
        q(".category-list").append(row);
      }

      q(".skip-mode").addEventListener("change", async event => {
        try { await setSetting("skipMode", event.target.value); } catch (error) { setStatus(error?.message || "Atlama modu kaydedilemedi."); }
      });
      q(".preview-opacity").addEventListener("change", async event => {
        try { await setSetting("previewbarOpacity", event.target.value); } catch (error) { setStatus(error?.message || "Opaklık kaydedilemedi."); }
      });
      q(".category-preset").addEventListener("change", async event => {
        try { await setSetting("categories", event.target.value); syncControls(); CATEGORIES.all.forEach((name, index) => setToggle(q(".category-list").children[index]?.querySelector(".switch"), enabledCategories[name])); }
        catch (error) { setStatus(error?.message || "Kategori profili kaydedilemedi."); }
      });
      toggleSetting(q(".notices"), "showNotices", () => showNotices);
      toggleSetting(q(".preview"), "previewbar", () => previewbarEnabled);
      toggleSetting(q(".shortcuts"), "keyboardShortcuts", () => keyboardShortcutsEnabled);
      shadow.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => setTab(button.dataset.tab)));
      launcher.addEventListener("click", () => { panel.hidden = !panel.hidden; });
      q(".close").addEventListener("click", () => { panel.hidden = true; });
      q(".minimize").addEventListener("click", () => { panel.hidden = true; });

      record.addEventListener("click", () => {
        if (!video || !Number.isFinite(video.currentTime)) return setStatus("Video zamanı okunamadı.");
        const type = actionType.value;
        let uuid;
        try { uuid = generateSubmissionSegmentId(); }
        catch (error) { return setStatus(error?.message || "İşaretleme başlatılamadı."); }
        if (type === "full") {
          if (!Number.isFinite(video.duration) || video.duration <= 0) return setStatus("Video süresi okunamadı.");
          draftSegments.push({ UUID: uuid, segment: [0, 0], category: category.value, actionType: type, description: "" });
          setStatus("Tüm video için atlama önerisi taslağa eklendi.");
          updateDrafts();
          return;
        }
        if (type === "poi") {
          draftSegments.push({ UUID: uuid, segment: [video.currentTime, video.currentTime], category: "poi_highlight", actionType: type, description: "" });
          setStatus("Önemli an " + video.currentTime.toFixed(1) + " sn olarak işaretlendi.");
          updateDrafts();
          return;
        }
        if (type === "chapter" && submissionStart === null) {
          submissionSegmentUUID = uuid;
          submissionStart = video.currentTime;
          record.textContent = "Bölüm bitişini işaretle";
          setStatus("Bölüm başlangıcı: " + submissionStart.toFixed(2) + " sn");
          return;
        }
        if (submissionStart === null) {
          submissionSegmentUUID = uuid;
          submissionStart = video.currentTime;
          record.textContent = "Başlangıç alındı · bitişi işaretle";
          setStatus("Başlangıç: " + submissionStart.toFixed(2) + " sn");
          return;
        }
        const startTime = submissionStart;
        const endTime = video.currentTime;
        if (endTime <= startTime) return setStatus("Bitiş, başlangıçtan sonra olmalı.");
        const description = type === "chapter" ? chapterDescription.value.trim() : "";
        if (type === "chapter" && !description) return setStatus("Bölüm başlığını yaz.");
        submissionStart = null;
        record.textContent = "◉ Başlangıcı işaretle";
        draftSegments.push({ UUID: submissionSegmentUUID || uuid, segment: [startTime, endTime], category: type === "chapter" ? "chapter" : category.value, actionType: type, description });
        if (type === "chapter") chapterDescription.value = "";
        submissionSegmentUUID = "";
        setStatus("Bölüm taslağa eklendi · " + startTime.toFixed(1) + "–" + endTime.toFixed(1) + " sn");
        updateDrafts();
      });
      q('[data-mark="end"]').addEventListener("click", () => {
        if (submissionStart === null) return setStatus("Önce Başlangıcı işaretle düğmesine bas.");
        if (!video || !Number.isFinite(video.currentTime)) return setStatus("Video oynatma zamanı okunamadı.");
        record.click();
      });
      q('[data-mark="now"]').addEventListener("click", () => {
        if (!video || !Number.isFinite(video.currentTime)) return setStatus("Oynatıcı zamanı okunamadı.");
        setStatus("Geçerli oynatma zamanı: " + video.currentTime.toFixed(2) + " sn");
      });
      q(".clear-drafts").addEventListener("click", () => { draftSegments = []; submissionStart = null; submissionSegmentUUID = ""; chapterDescription.value = ""; record.textContent = "◉ Başlangıcı işaretle"; updateDrafts(); setStatus("Taslak temizlendi."); });
      submit.addEventListener("click", async () => {
        if (!draftSegments.length || !video || !Number.isFinite(video.duration) || video.duration <= 0) {
          return setStatus("Önce gönderilecek bir bölüm işaretle.");
        }
        try {
          const currentVideoId = getVideoId();
          if (!VIDEO_ID.test(currentVideoId)) throw new Error("Geçerli YouTube video kimliği bulunamadı. Video sayfasını yenileyin.");
          const identity = globalThis.YTMH?.serviceIdentity;
          if (!identity?.getLocal) throw new Error("SponsorBlock kullanıcı kimliği yöneticisi kullanılamıyor.");
          const localUserId = await identity.getLocal(storage, "sponsorBlock");
          const runtime = getRuntime();
          if (!runtime) throw new Error("Uzantı bağlantısı geçersiz. Sayfayı yenileyin.");
          submit.disabled = true;
          const response = await runtime.sendMessage({
            type: SUBMIT_MESSAGE, videoId: currentVideoId, localUserId,
            videoDuration: video.duration,
            segments: draftSegments.map(({ segment, category, actionType, description }) => ({ segment, category, actionType, description: description || "" }))
          });
          if (!response?.ok) throw new Error(response?.error || "Bölüm önerisi gönderilemedi.");
          setStatus("Önerin topluluğa gönderildi.");
          draftSegments = [];
          submissionStart = null;
          submissionSegmentUUID = "";
          record.textContent = "◉ Başlangıcı işaretle";
          updateDrafts();
          cache.delete(currentVideoId + ":" + getEnabledCategories().join(",") + ":" + (muteSegmentsEnabled ? "mute" : "skip"));
          videoId = "";
          await syncVideo();
          syncControls();
        } catch (error) {
          setStatus(error?.message || "Bölüm önerisi gönderilemedi.");
        } finally { submit.disabled = false; }
      });

      submissionLauncher = launcher;
      submissionPanel = host;
      submissionStatus = status;
      submissionCategory = category;
      submissionAction = actionType;
      syncControls();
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
          (Number.isFinite(item.segment[1]) ? item.segment[1] > item.segment[0] ||
            (item.actionType === "poi" && item.segment[1] === item.segment[0]) : true) &&
          typeof item.UUID === "string"
        ).map(item => {
          const actionType = ["skip", "mute", "full", "poi", "chapter"].includes(item.actionType) ? item.actionType : "skip";
          const start = item.segment[0];
          const end = actionType === "poi" ? start + 0.2 : Number.isFinite(item.segment[1])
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
        segmentLoadState = "idle";
        lastLookupFailureAt = 0;
        segments = [];
        skipped.clear();
        lastSkipped = null;
        removeNotice();
        removePreviewbar();
        stopWatchingVideo();
        return;
      }
      if (id !== videoId) {
        // A reused HTMLVideoElement can carry a previous video's muted state.
        // Restore it and detach our listeners before loading the next segments.
        stopWatchingVideo();
        videoId = id;
        requestToken++;
        segmentLoadState = "idle";
        lastLookupFailureAt = 0;
        segments = [];
        skipped.clear();
        lastSkipped = null;
        removeNotice();
        removePreviewbar();
      }
      if (segmentLoadState === "idle" || (segmentLoadState === "error" && Date.now() - lastLookupFailureAt >= 1000)) {
        const token = requestToken;
        segmentLoadState = "loading";
        try {
          const result = await fetchSegments(id);
          if (enabled && token === requestToken && videoId === id && getVideoId() === id && Array.isArray(result)) {
            segments = result;
            segmentLoadState = "ready";
            renderPreviewbar();
          }
        } catch (error) {
          if (!enabled || token !== requestToken || videoId !== id || getVideoId() !== id) return;
          segmentLoadState = "error";
          lastLookupFailureAt = Date.now();
          if (isInvalidExtensionContext(error)) {
            if (!extensionReloadNoticeShown) {
              extensionReloadNoticeShown = true;
              showActionNotice(
                "extension-context-invalid",
                "Uzantı yeniden yüklenmiş. SponsorBlock'u yeniden başlatmak için YouTube sekmesini yenileyin.",
                "Tamam",
                () => {},
                0,
                true
              );
            }
            return;
          }
          console.warn("[YTMH] SponsorBlock lookup failed:", error);
        }
        if (!enabled || token !== requestToken || videoId !== id || getVideoId() !== id) return;
      }
      bindVideo();
      renderPreviewbar();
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
          "Atlanacak bölüm: " + getCategoryLabel(segment.category, segment.actionType),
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
        getCategoryLabel(segment.category, segment.actionType) + " bölümü atlandı",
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
      const sub=settings.find(x=>x.key==="submissionEnabled");if(sub)sub.value=await storage.get("sponsorBlock.submissionEnabled",false)===true?"on":"off";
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
      if(key==="submissionEnabled"&&["on","off"].includes(value)){await storage.set("sponsorBlock.submissionEnabled",value==="on");const sub=settings.find(x=>x.key===key);if(sub)sub.value=value;if(value==="off")removeSubmissionControls();return;}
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
        showActionNotice("shortcut:" + segment.id, getCategoryLabel(segment.category, segment.actionType) + " bölümü atlandı", "Geri al", () => {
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
      // YouTube also emits these lifecycle events while the same video remains
      // active. Do not erase the user's Undo/skip state unless its identity changes.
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
      segmentLoadState = "idle";
      lastLookupFailureAt = 0;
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
      highlightedInVersion: "0.1.0-dev.37",
      storageKeys: [
        "sponsorBlock.categories", "sponsorBlock.skipMode", "sponsorBlock.showNotices",
        "sponsorBlock.previewbar", "sponsorBlock.previewbarOpacity", "sponsorBlock.muteSegments", "sponsorBlock.keyboardShortcuts", "sponsorBlock.submissionEnabled",
        ...Object.keys(CATEGORY_COLORS).flatMap(category => ["sponsorBlock.color." + category, "sponsorBlock.opacity." + category]),
        ...CATEGORIES.all.map(category => "sponsorBlock.category." + category)
      ],
      label: "Reklam ve Bölüm Atlayıcı",
      category: "Oynatıcı",
      introducedInVersion: "0.1.0-dev.30",
      isNew: true,
      description: "Sponsor tanıtımlarını ve topluluğun işaretlediği diğer bölümleri otomatik atlar veya atlaman için düğme gösterir.",
      details: "Sponsor tanıtımlarını, kendi reklamlarını, giriş ve kapanışları, beğeni/abonelik çağrılarını ve seçtiğin diğer bölümleri otomatik atlar veya atlaman için düğme gösterir. Zaman çizelgesinde bu bölümleri renkli işaretlerle görürsün. İstersen bazı bölümlerde sesi kapatabilir, önemli anları işaretleyebilir veya bölüm başlığı önerebilirsin. Alt+Shift+S etkin bölümü atlar; Alt+Shift+Z son atlamayı geri alır.",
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