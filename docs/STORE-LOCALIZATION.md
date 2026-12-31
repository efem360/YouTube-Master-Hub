# Native store metadata / Mağaza dil bilgisi

Both Firefox and Chromium packages use Turkish as the native fallback locale (`tr`), with English and additional translated metadata. The product name is unchanged. Chromium receives the 55 official Chrome extension locale codes; Firefox receives those plus Khmer (`km`). The locale catalogs localize **extension name and short description**, not the existing control panel or marketplace long description.

References: [Chrome supported locales](https://developer.chrome.com/docs/extensions/reference/api/i18n#locales), [Firefox internationalization](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Internationalization), [Edge multilingual store troubleshooting](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension#if-a-single-locale-appears-but-the-package-includes-multiple-languages).

The store controls which locales it exposes. Test the actual generated package and verify Partner Center’s language list after the next approved, versioned stable submission. This change does not itself submit a store update, alter release gates, or claim UI or native-speaker translation review.

## Türkçe

Varsayılan dil Türkçedir; İngilizce ve diğer desteklenen diller alternatif olarak paketlenir. Uzantının adı değişmez. Chromium paketinde 55, Firefox paketinde Khmer ile 56 mağaza kısa açıklaması bulunur. Bu değişiklik mevcut uzantı panelinin dili veya mağazanın uzun açıklamasını değiştirmez. Mağazada görünen diller sonraki onaylı kararlı sürüm yüklendikten sonra ayrıca doğrulanmalıdır.

## Reviewed copy / Gözden geçirilen metin

All 56 native short summaries match the final reviewed marketplace copy in [the canonical short-description map](metadata-short-descriptions.json). The full reviewed translation pack SHA-256 is recorded there. This draft does not change the published 0.1.2 package or version, and does not submit a store update.

56 kısa açıklamanın tamamı gözden geçirilen mağaza tanıtım metniyle birebir eşleşir. Tam çeviri paketinin SHA-256 özeti kayıtlıdır. Bu taslak yayımlanmış 0.1.2 paketini veya sürümünü değiştirmez ve mağazaya güncelleme göndermez.
