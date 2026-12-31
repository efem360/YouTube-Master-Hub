# Lisans ve Kaynak Kökeni

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](LICENSING.md)



**Copyright © 2026 Kemal Kalender (efem360).** Özgün proje kodu [GNU General Public License v3.0 — GPL-3.0-only](../LICENSE) kapsamında yayımlanır. Üçüncü taraf materyallerin kendi lisansları, telif bildirimleri ve önceden verilmiş hakları korunur.

## Paket kapsamı

- `scripts/build.mjs`, `src/` ve `icons/` dizinlerini, oluşturulan manifesti, kök LICENSE dosyasını ve [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) bildirimini tarayıcı paketlerine dahil eder.
- Bağımsız userscript'ler [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda ayrı tutulur. WebExtension tarafından uzaktan yüklenmez veya dağıtılmaz.
- `experiments/` geliştirme ve doğrulama içindir; tarayıcı paketlerine dahil değildir.

## Yazılım bileşenleri

| Bileşen | Lisans ve kapsam |
|---|---|
| YouTube-Enhancer uyarlaması | MIT — Copyright (c) 2023 Nathaniel Farley. Anti-Translate ses parçası ayrıştırma/varsayılan işaret stratejisi; kaynak sürüm eşlemesi ayrıca gözden geçirilir. |
| YouTube Redux 3.12.0 | MIT — the-omnipotent. [Entegrasyon ve kaynak](../src/vendor/youtube-redux/UPSTREAM.md); ilgili çalışma mantığı, stil ve varlıklar pakettedir. |
| Brave adblock-rust v0.13.5 | MPL-2.0 — Node.js geliştirme deneyleri, üretim bağımlılığı değildir. |
| uBlock Origin / uAssets | GPL-3.0-or-later — sabitlenmiş kaynaklar ve küçük test örnekleri geliştirmeye özeldir; oluşturulan geçici scriptlet kodu tarayıcı paketlerine dahil değildir. |

Tam lisans bildirimleri ve sabitlenmiş deney kaynakları [Third-Party Notices](../THIRD-PARTY-NOTICES.md) dosyasında korunur.

## Harici servisler ve görseller

- Return YouTube Dislike API, kendi yazılım lisansından ayrı bir harici servistir: [returnyoutubedislike.com](https://returnyoutubedislike.com).
- SponsorBlock veri/API koşulları, CC BY-NC-SA 4.0 atıf, ticari olmayan kullanım ve aynı lisansla paylaşım şartları dahil güncel yayımlanmış koşullara tabidir. DeArrow veri koşulları ayrıca değerlendirilir; aynı lisans otomatik olarak varsayılmaz.
- Markalar, logolar ve görseller yazılım lisansından ayrı haklara tabi olabilir. İlgili kullanım kapsamını ve bildirimleri koruyun; proje YouTube veya Google ile resmî bağlılık iddia etmez.

Değişiklik ve yeniden dağıtımlarda ilgili telif, lisans, atıf ve kaynak kodu yükümlülüklerini koruyun. Yeni üçüncü taraf bileşenleri eklerken kaynak ve lisans bildirimlerini güncelleyin.

[Üçüncü taraf bildirimleri](../THIRD-PARTY-NOTICES.md) · [GPL-3.0 lisans metni](../LICENSE)
