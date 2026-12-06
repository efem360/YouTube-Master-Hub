# Güvenlik Politikası

> **Current project scope (2026-12-06):** This document belongs to the dev.21 YouTube Master Hub browser-extension repository. The old request to integrate four scripts into a separate Tampermonkey project is obsolete and is not part of this project's deliverables. The `sources/` directory is reference material only. See the [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md) for current development and acceptance status. PR #5 remains open; toolbar icons, backup-difference markers and Other-tab control placement failed live testing.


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
