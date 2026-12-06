# Katkıda Bulunma

> **Current project scope (2026-12-06):** This document belongs to the dev.21 YouTube Master Hub browser-extension repository. The old request to integrate four scripts into a separate Tampermonkey project is obsolete and is not part of this project's deliverables. The `sources/` directory is reference material only. See the [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md) for current development and acceptance status. PR #5 remains open; toolbar icons, backup-difference markers and Other-tab control placement failed live testing.


## Değişiklikten önce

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
