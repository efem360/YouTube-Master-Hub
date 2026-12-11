# Güvenlik Politikası

> **Güncel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılı. Güvenlik düzeltmeleri için güncel kaynak `main` dalıdır; açık teknik işler [docs/ROADMAP.tr.md](docs/ROADMAP.tr.md) içinde izlenir.


## Desteklenen sürümler

Güvenlik düzeltmeleri en güncel geliştirme dalını ve yayımlanmış en güncel kararlı sürümü hedefler. Henüz kararlı sürüm yayımlanmamıştır.

## Güvenlik açığı bildirimi

Açık ayrıntılarını herkese açık issue içinde yayımlamayın. Depoda GitHub private vulnerability reporting kullanılabiliyorsa özel bildirim yolunu tercih edin. Etkilenen dosya/modül, etki, yeniden üretme adımları ve ilgili logları ekleyin. Oturum çerezi, token veya kişisel hesap verisi göndermeyin.

## Güvenlik tasarım ilkeleri

- Yalnızca gerekli tarayıcı izinleri ve site erişimi istenir.
- Özellik açıkça gerektirmedikçe gezinme verisi toplanmaz veya dışarı aktarılmaz.
- Çalışma zamanında uzaktan JavaScript ve polyfill yüklenmez.
- Proxy, API, reklam geçişi, update URL ve dış servisler taşınmadan önce incelenir.
- Kimlik doğrulama verileri loglara veya genel depolamaya yazılmaz.
- İçe aktarılan ayarlar doğrulanır; hatalı ve aşırı büyük girdiler reddedilir.
- YouTube DOM içeriği güvenilmeyen girdi kabul edilir.

## Bilinen inceleme alanları

Dev.41 Anti-Translate için kaynak kökeni/bağımsız userscript eşlemesi, seçenek bazlı DOM geri yükleme ve document-wide observer maliyeti hâlâ incelenmelidir. Ayrıntılar: [CHANGELOG.tr.md](CHANGELOG.tr.md) ve [docs/ROADMAP.tr.md](docs/ROADMAP.tr.md) içinde izlenir.

Kaynak seviyesindeki riskler ve taşıma engelleri [Modül envanteri](docs/MODULES.md) ile [Lisans incelemesi](docs/LICENSING.md) içinde tutulur.

## Current data-flow notes

- Custom wallpaper images are compressed and stored in extension-local storage; the feature does not upload them to an image host.
- Return YouTube Dislike makes read-only requests to `returnyoutubedislikeapi.com`; it does not submit votes.
- The supplied age-restriction bypass source captures Google authorization headers and sends them to a third-party account proxy. That behavior is excluded from the extension until a privacy-safe design is available.
