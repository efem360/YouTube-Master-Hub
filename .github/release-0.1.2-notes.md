# YouTube Master Hub 0.1.2 — Maintenance evaluation release

This release includes the audited improvements through PR #59. DeArrow thumbnail and title behavior received particular attention.

## Fixed
- DeArrow: correct video-specific random-frame duration and live flag, strict returned timestamp, nested watch-root thumbnail ownership, stale responses, manual original view through same-video language/data updates, and preference failure recovery.
- Toolbar: no reload of unrelated or unknown tabs, including unsaved page state.
- Playback, filtering, subscription and layout lifecycle; panel pins, backup and diagnostics.

## Validation
- 409/409 automated tests and both Chrome/Firefox builds.
- Firefox 162.0.2 native temporary extension clean install and upgrade from 0.1.1; settings and pinned module retained. Chromium 158 controlled runtime 8/8. Full Chrome installation was not verified because the environment blocked native browser socket setup.
- Native controlled DeArrow and toolbar regressions passed. Community writes and responses were mocked; no real votes/submissions.
- Mozilla web-ext lint: zero errors/notices; one unchanged Android min-version warning.
- Package/source ZIPs and SHA-256 file attached; no permission expansion. Exact source: 88bc54c9104e2e103189f3688120a742114fce44a03dac591d2c67045cc0b582.

Full live playback, account-specific acceptance and comparative performance remain tracked in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29). This is an evaluation release, not a zero-defect or signed-store certification.

## Türkçe

0.1.2 bakım amaçlı değerlendirme sürümüdür. DeArrow yanlış video süresi/kare/zaman damgası, eski yanıt, izleme kökünün başka görseli değiştirmesi ve özgün görünüm seçimi hataları giderildi. Araç çubuğu artık ilgisiz sekmeleri yenilemiyor. **409/409** test ile iki tarayıcı derlemesi başarılı; Firefox'ta gerçek temiz kurulum ve 0.1.1'den yükseltme ayarları korudu. Chrome kontrollü testleri 8/8; tam kurulum ve canlı kabul henüz ayrı doğrulama gerektiriyor. Firefox mağazası onayı bu GitHub yayınının parçası değildir.
