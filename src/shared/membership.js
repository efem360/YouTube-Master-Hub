(() => {
  "use strict";
  function normalizeMembershipLabel(value) {
    return String(value || "").normalize("NFKC")
      .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, "")
      .replace(/[’‘\x60´]/g, "'")
      .replace(/[\u00A0\u2000-\u200A\u202F\u205F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  }
  const patterns = [
    /members?\s*[-–—]?\s*only/,
    /join\s+to\s+watch/,
    /üyelere\s+özel/,
    /katıl(?:['’]?a)?\s+özel/,
    /(?:sadece|yalnızca)\s+üyel(?:e|er|ere)(?:\s+özel)?/,
    /nur\s+für\s+mitglieder/,
    /exklusiv\s+für\s+mitglieder/,
    /solo\s+para\s+miembros/,
    /exclusivo\s+para\s+miembros/
  ];
  function isMembersOnlyLabel(value) {
    const label = normalizeMembershipLabel(value);
    if (!label) return false;
    // Default Unicode case folding keeps Latin I correct in English, German
    // and Spanish; Turkish also needs its own dotted/dotless I mapping.
    const folded = label.toLowerCase();
    if (patterns.some(pattern => pattern.test(folded))) return true;
    try { return patterns.some(pattern => pattern.test(label.toLocaleLowerCase("tr-TR"))); }
    catch { return false; }
  }
  globalThis.YTMH.isMembersOnlyLabel = isMembersOnlyLabel;
})();