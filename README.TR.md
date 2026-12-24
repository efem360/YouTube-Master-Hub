# YouTube Master Hub

[![License](https://img.shields.io/badge/License-GPL--3.0--only-blue?style=for-the-badge)](./LICENSE)

Chrome ve Firefox için Manifest V3 tabanlı, modüler YouTube kontrol eklentisi.

**Güncel temel:** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) birleştirildi. CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) statik kontrolleri, tüm otomatik testleri ve Chrome/Firefox derlemelerini geçti. Canlı YouTube kabulü ayrıca elle doğrulanmalıdır.

## Proje yapısı

| Dizin / dosya | Görevi |
|---|---|
| `src/` | Eklentinin çalışan kodu: panel, arka plan, ortak altyapı ve modüller. |
| `tests/` | Otomatik testler. Dosya adlarındaki dev sürüm numaraları testlerin tarihsel kökenini belirtir; testlerin gereksiz olduğu anlamına gelmez. |
| `scripts/` | `npm run check` ve Chrome/Firefox derlemelerinde kullanılan iki araç. |
| `sources/` | Eski userscript kaynak havuzu ve bağımsız betik referansları; eklenti bunları doğrudan çalıştırmaz. |
| `sources/incoming/` | Ayrı olarak sağlanan ham/orijinal JS girdileri. |
| `docs/` | Mimari, özellik envanteri, geliştirme, test, kaynak eşlemesi ve yayın belgeleri. |
| `.github/workflows/` | CI ve tarayıcı paketlerini üreten GitHub Actions iş akışı. |

## Başlangıç için okunacak belgeler

1. [Özellik envanteri ve gerçek uygulama durumu](docs/MODULES.tr.md)
2. [Mimari](docs/ARCHITECTURE.tr.md)
3. [Geliştirme, test ve CI](docs/DEVELOPMENT.tr.md)
4. [Yeni özellik ve kaynak taşıma akışı](docs/FEATURE-WORKFLOW.tr.md)
5. [Yol haritası ve açık işler](docs/ROADMAP.tr.md)
6. [Sürümleme ve yayın kapıları](docs/RELEASE.tr.md)
7. [Gizlilik politikası](PRIVACY.tr.md) · [Privacy policy in English](PRIVACY.md)
8. [Kaynak arşivi rehberi](sources/README.tr.md)

Değişiklik geçmişi yalnızca [CHANGELOG.tr.md](CHANGELOG.tr.md) içinde tutulur. Bu README geçmiş sürümlerin günlük kaydı değildir.

## Özellik kapsamı

Panel; oynatma, abonelik, görünüm, yorumlar, Shorts, içerik filtreleme, yedekleme ve modül yönetimi özelliklerini bir araya getirir. Hangi özelliğin tam, kısmi veya yalnızca kod düzeyinde mevcut olduğu [özellik envanterinde](docs/MODULES.tr.md) belirtilir.

## Kurulum, test ve derleme

Node.js 20 veya üzeri gerekir.

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

CI statik kontrolleri, otomatik testleri ve paket üretimini doğrular. Bu geliştirme dalında CI henüz doğrulanmamıştır. Canlı YouTube kabulü her özellik için ayrıca yapılmalıdır; otomatik test başarısı canlı çalışmayı kanıtlamaz.


## Proje sahibinin lisans tercihi

Kemal Kalender (efem360), haklarına sahip olduğu özgün proje kodu için GPL-3.0-only standardını seçmiştir. Bu tercih üçüncü taraf kaynaklarının yeniden lisanslandığı veya çözümlenmemiş kaynak kökeni maddelerinin kapatıldığı anlamına gelmez. Kök LICENSE dosyası proje sahibine ait kodu kapsar; üçüncü taraf kaynak ve görsel hakları ayrıca değerlendirilir.


**Güncel lisans:** [GPL-3.0-only](./LICENSE) — Copyright © 2026 Kemal Kalender (efem360). Proje sahibinin özgün kodu kapsamındadır; mevcut üçüncü taraf bildirimleri ve önceki lisans hakları korunur.
