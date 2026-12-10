# Katkıda Bulunma

> **Güncel temel (2026-12-10):** dev.41 · dal `feature/dev33-compact-ai-panel` · PR #8 açık/birleştirilmemiş. Sürüm kayıtları [CHANGELOG.tr.md](CHANGELOG.tr.md), açık işler [docs/ROADMAP.tr.md](docs/ROADMAP.tr.md) içindedir. Canlı Chrome/Firefox kabulü tamamlanmış değildir.


## Değişiklikten önce

Sürüm kapsamı ve açık kabul engelleri için [dev.19–dev.41 değişiklik günlüğünü](CHANGELOG.tr.md) ve [yol haritasını](docs/ROADMAP.tr.md) kontrol edin.

- `README.TR.md`, `docs/ARCHITECTURE.md` ve `docs/MODULES.md` belgelerini oku.
- `sources/` içindeki özgün JavaScript dosyalarını değiştirme.
- Kaynak lisansını, atıf koşullarını, izinleri ve dış bağımlılıkları incele.
- Uzaktan çalıştırılabilir kod veya gereksiz geniş host izni ekleme.

## Geliştirme akışı

1. `feature/<kısa-ad>` veya `fix/<kısa-ad>` dalı oluştur.
2. Tek sorumluluğa sahip, küçük ve gözden geçirilebilir değişiklik yap.
3. Davranış değişikliğiyle birlikte otomatik test ekle.
4. `npm run check`, `npm test`, `npm run build:chrome` ve `npm run build:firefox` komutlarını çalıştır.
5. Modül envanterini ve changelog'u güncelle.
6. PR açıklamasında amaç, kullanıcı etkisi, izin değişikliği, test kanıtı ve bilinen riskleri belirt.

## Kod beklentileri

- Modül kimlikleri ve depolama anahtarları kararlı ve ad alanlı olmalıdır.
- Her modülün başlatma/durdurma yaşam döngüsü ve deterministik cleanup işlemi bulunmalıdır.
- Sınırsız polling, yinelenen observer ve gereksiz global event listener kullanılmamalıdır.
- YouTube SPA gezinmesi ve dinamik DOM değişimi ele alınmalıdır.
- Klavye erişilebilirliği ve reduced-motion tercihi gözetilmelidir.
- Tarayıcıda test edilmemiş bir özellik doğrulanmış olarak işaretlenmemelidir.

## Commit mesajları

`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `build:` ve `security:` gibi kısa Conventional Commit önekleri kullan.

## New feature delivery

Every accepted feature has two deliverables: a standalone Tampermonkey script in `sources/` and a WebExtension module under `src/modules/`. Keep the original source unchanged under `sources/incoming/`. Do not port third-party account/session credentials to external services. See [Feature Workflow](docs/FEATURE-WORKFLOW.tr.md) and the [Advanced Panel Audit](docs/ADVANCED-PANEL-AUDIT.md).
