# Güvenlik Politikası

<a href="./README.TR.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](./README.TR.md) · [Belgeler](./docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](./CHANGELOG.tr.md)


> **Güncel kaynak:** güvenlik düzeltmeleri `main` dalında izlenir. 0.1.2 geliştirme döngüsü ve açık canlı kabul maddeleri [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ile [docs/ROADMAP.tr.md](docs/ROADMAP.tr.md) içinde kayıtlıdır.


## Desteklenen sürümler

Güvenlik düzeltmeleri en güncel geliştirme dalını ve yayımlanmış en güncel kararlı sürümü hedefler. Mağazada yayımlanan en son sürümü resmi listeden doğrulayın; bakım paketi hazırlığı yayın onayı anlamına gelmez.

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
