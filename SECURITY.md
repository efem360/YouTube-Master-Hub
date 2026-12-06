# Güvenlik Politikası

> **Current development state (2026-12-06):** Build `0.1.0-dev.22` is being prepared on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. The branch includes the latest `main` source uploads and the dev.22 feature pack. CI is still being corrected; no dev.22 Chrome/Firefox build or live browser acceptance has been confirmed. The supplied age-bypass source is excluded because it forwards captured Google authorization headers to a third-party account proxy. See [Advanced Panel Audit](docs/ADVANCED-PANEL-AUDIT.md), [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md).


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

Kaynak seviyesindeki riskler ve taşıma engelleri [Modül envanteri](docs/MODULES.md) ile [Lisans incelemesi](docs/LICENSING.md) içinde tutulur.


## Current data-flow notes

- Custom wallpaper images are compressed and stored in extension-local storage; the feature does not upload them to an image host.
- Return YouTube Dislike makes read-only requests to `returnyoutubedislikeapi.com`; it does not submit votes.
- The supplied age-restriction bypass source captures Google authorization headers and sends them to a third-party account proxy. That behavior is excluded from the extension until a privacy-safe design is available.
