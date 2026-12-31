# Katkıda Bulunma

<a href="./README.TR.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](./README.TR.md) · [Belgeler](./docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](./CHANGELOG.tr.md) · [Güvenlik](./SECURITY.md)


> **Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılı. Ana çalışma tabanı `main` dalıdır; açık PR ve hata kayıtları GitHub'da izlenir. Güncel doğrulama ve açık işler [kabul matrisi](docs/ACCEPTANCE.tr.md) ve [yol haritasında](docs/ROADMAP.tr.md) bulunur.


## Değişiklikten önce

Sürüm kapsamı ve açık kabul koşulları için [değişiklik günlüğünü](CHANGELOG.tr.md) ve [yol haritasını](docs/ROADMAP.tr.md) kontrol edin.

- `README.TR.md`, `docs/ARCHITECTURE.md` ve `docs/MODULES.md` belgelerini oku.
- Bağımsız UserScript kaynakları [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda tutulur; bu depoya kopyalanmaz.
- Kaynak lisansını, atıf koşullarını, izinleri ve dış bağımlılıkları incele.
- Uzaktan çalıştırılabilir kod veya gereksiz geniş host izni ekleme.

## Geliştirme akışı

1. Önce `main` üzerindeki mevcut kodu ve ilgili belgeleri incele.
2. Değişikliği `main` tabanından açılan kısa ömürlü geliştirme dalında küçük ve odaklı commit'lerle hazırla; ilgili PR üzerinde doğrula.
3. Davranış değişikliğine karşılık gelen regresyon testini ekle veya güncelle.
4. `npm run check`, `npm test`, `npm run build:chrome` ve `npm run build:firefox` komutlarını çalıştır.
5. Yalnızca etkilenen mevcut belgeyi güncelle; aynı bilgiyi birden fazla yerde çoğaltma.
6. CI ve inceleme tamamlandıktan sonra birleştirme kararı verilir; geliştirme PR'sı kendiliğinden kararlı yayın veya mağaza gönderimi başlatmaz.

## Kod beklentileri

- Modül kimlikleri ve depolama anahtarları kararlı ve ad alanlı olmalıdır.
- Her modülün başlatma/durdurma yaşam döngüsü ve deterministik cleanup işlemi bulunmalıdır.
- Sınırsız polling, yinelenen observer ve gereksiz global event listener kullanılmamalıdır.
- YouTube SPA gezinmesi ve dinamik DOM değişimi ele alınmalıdır.
- Klavye erişilebilirliği ve reduced-motion tercihi gözetilmelidir.
- Tarayıcıda test edilmemiş bir özellik doğrulanmış olarak işaretlenmemelidir.

## Commit mesajları

`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `build:` ve `security:` gibi kısa Conventional Commit önekleri kullan.

## Teslimat kapsamı

Varsayılan teslimat, `src/` altındaki WebExtension kodudur. Bağımsız Tampermonkey betiği yalnızca ayrı teslimat olarak planlandığında veya özellik kapsamı bunu açıkça gerektirdiğinde hazırlanır. Özgün kaynak sağlanmışsa harici kaynak deposundaki ilgili betik incelenir; Master Hub deposuna ham UserScript arşivi eklenmez. Kaynak yoksa dosya adı veya kaynak eşlemesi uydurulmaz. Ayrıntılar için [özellik iş akışına](docs/DEVELOPMENT.tr.md#feature-workflow) bakın.
