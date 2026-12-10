# Katkıda Bulunma

> **Güncel temel (2026-12-10):** dev.41 · dal `feature/dev33-compact-ai-panel` · PR #8 açık/birleştirilmemiş. Sürüm kayıtları [CHANGELOG.tr.md](CHANGELOG.tr.md), açık işler [docs/ROADMAP.tr.md](docs/ROADMAP.tr.md) içindedir. Canlı Chrome/Firefox kabulü tamamlanmış değildir.


## Değişiklikten önce

Sürüm kapsamı ve açık kabul engelleri için [dev.19–dev.41 değişiklik günlüğünü](CHANGELOG.tr.md) ve [yol haritasını](docs/ROADMAP.tr.md) kontrol edin.

- `README.TR.md`, `docs/ARCHITECTURE.md` ve `docs/MODULES.md` belgelerini oku.
- `sources/` içindeki özgün JavaScript dosyalarını değiştirme.
- Kaynak lisansını, atıf koşullarını, izinleri ve dış bağımlılıkları incele.
- Uzaktan çalıştırılabilir kod veya gereksiz geniş host izni ekleme.

## Geliştirme akışı

1. Önce `main` üzerindeki mevcut kodu ve ilgili belgeleri incele.
2. Değişikliği doğrudan `main` üzerinde, küçük ve odaklı commit'lerle yap. Normal geliştirmede feature/fix dalı veya PR açma.
3. Davranış değişikliğine karşılık gelen regresyon testini ekle veya güncelle.
4. `npm run check`, `npm test`, `npm run build:chrome` ve `npm run build:firefox` komutlarını çalıştır.
5. Yalnızca etkilenen mevcut belgeyi güncelle; aynı bilgiyi birden fazla yerde çoğaltma.
6. Dal/PR ancak teknik bir zorunluluk veya açık kullanıcı talebi varsa kullanılır.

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

Varsayılan teslimat, `src/` altındaki WebExtension kodudur. Bağımsız Tampermonkey betiği yalnızca kullanıcı ayrıca istediğinde veya özellik kapsamı bunu açıkça gerektirdiğinde hazırlanır. Özgün kaynak sağlanmışsa `sources/incoming/` altında değiştirilmeden korunur; kaynak yoksa dosya adı veya kaynak eşlemesi uydurulmaz. Ayrıntılar için [özellik iş akışına](docs/FEATURE-WORKFLOW.tr.md) bakın.
