# Güvenlik Politikası

> **Current development state (2026-12-06):** `0.1.0-dev.22` is committed on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. CI [47592540094](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094) passed 90/90 tests and both Chrome/Firefox builds. Live YouTube acceptance remains pending. The supplied Age Restriction Bypass source is excluded because it forwards Google authorization/session headers to a third-party proxy.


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
