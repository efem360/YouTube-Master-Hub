## Türkçe

Bu geliştirme ön sürümü, PR #30 ile main'e birleştirilen düzeltmeleri içerir. DeArrow'ın sonradan yüklenen kartları işlemesi, Shorts otomatik geçişi, Otomatik Beğeni, PiP, abonelik taraması ve TXT dışa aktarma, izleme düzenleri ve diğer düzeltmeler bu pakette yer alır.

271 otomatik test geçti. Chrome ve Firefox paketleri birleştirme commit'inden derlendi ve ZIP bütünlükleri doğrulandı. Bazı canlı YouTube senaryoları [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamında açık.

- Chrome'da ZIP'i aç ve `chrome://extensions` sayfasındaki Paketlenmemiş öğe yükle seçeneğiyle `manifest.json` dosyasını içeren klasörü seç.
- Firefox'ta ZIP'i aç ve `about:debugging#/runtime/this-firefox` sayfasındaki geçici eklenti yükleme seçeneğinden `manifest.json` dosyasını seç.

## English

This development prerelease contains the fixes merged into main through PR #30, including DeArrow handling of late-loading cards, Shorts auto-skip, Automatic Like, picture-in-picture, subscription scanning and TXT export, watch layouts, and other fixes.

All 271 automated tests passed. Both browser packages were built from the merge commit and their ZIP integrity was verified. Some live YouTube scenarios are still open in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

- For Chrome, extract the ZIP and load the folder containing `manifest.json` via Load unpacked at `chrome://extensions`.
- For Firefox, extract the ZIP and select `manifest.json` via Load Temporary Add-on at `about:debugging#/runtime/this-firefox`.
