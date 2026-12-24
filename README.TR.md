<div align="center">

<img src="./icons/panel-active-128.png" width="112" alt="YouTube Master Hub">

# ✦ efem360 YouTube Master Hub

### YouTube Kontrol Merkezi · Oynatma · İçerik Filtreleme · Görünüm

**YouTube deneyiminizi tek bir modüler kontrol panelinden kişiselleştirin.**

[![Version](https://img.shields.io/badge/Version-0.1.0--dev.57-E11D48?style=for-the-badge)](./CHANGELOG.tr.md)
![Chrome](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-Extension-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-7C3AED?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-ES-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![License](https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=for-the-badge)](./LICENSE)
![Status](https://img.shields.io/badge/Status-Development-F59E0B?style=for-the-badge)

[English](./README.md) · [Türkçe](./README.TR.md) · [Kurulum](#installation) · [Modüller](#modules) · [Yol haritası](./docs/ROADMAP.tr.md) · [GitHub Issues](https://github.com/efem360/YouTube-Master-Hub/issues)

**Daha fazla kontrol. Daha kişisel bir YouTube.**

</div>

---

> [!IMPORTANT]
> Geliştirme sürümü: `0.1.0-dev.57` · `main` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). Kayıtlı CI çalışması statik kontrolleri, otomatik testleri ve iki tarayıcı derlemesini geçti. Canlı YouTube kabul testleri ayrı ve henüz tamamlanmamıştır. [CI #48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248)

## Genel bakış

YouTube Master Hub, Chrome ve Firefox için Manifest V3 tabanlı modüler bir tarayıcı eklentisidir. Oynatma, abonelik, içerik filtreleme, görünüm ve yorum yönetimini bağımsız açılıp kapatılabilen özelliklerle tek panelde birleştirir.

<a id="modules"></a>

## Özellikler ve modüller

| Kategori | Mevcut kapsam |
|---|---|
| Oynatma | 0,5–5× hız, Shorts geçişi, PiP kontrolü |
| Abonelikler | Kanal tarama, TXT dışa aktarma, abone vurgulama ve filtreleme; kısmi kaynak uyumu |
| Görünüm | Logo ve sekme simgesi, gökkuşağı teması, eski arayüz ayarları, avatar ve düğme kontrolleri |
| Yorumlar ve düzen | Yorum gizleme, video yanında yorumlar, altı düzen önizlemesi, kompakt öneriler |
| İçerik filtreleri | Shorts, üyelere özel videolar, topluluk gönderileri, seçili reklam yüzeyleri |
| Anti-Translate | Başlık, açıklama, bölüm, küçük resim ve ses seçenekleri; canlı kabul bekliyor |
| Harici servisler | Return YouTube Dislike, SponsorBlock, DeArrow |
| Ayarlar | Modül yönetimi, yerel kayıt, sekmeler arası eşitleme, yedekleme |

Tam özellik listesi ve her modülün doğrulama durumu: [MODULES.tr.md](./docs/MODULES.tr.md).

> [!NOTE]
> Reklam filtreleme sınırlıdır; tüm video reklamlarının engellendiği iddia edilmez. Eski Redux ayarlarının bağımsız modüllere taşınması devam etmektedir.

<a id="installation"></a>

## Kurulum

Gereksinimler: Node.js 20+, npm ve güncel Chrome veya Firefox.

```bash
git clone https://github.com/efem360/YouTube-Master-Hub.git
cd YouTube-Master-Hub
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

### Chrome

1. `chrome://extensions` adresini açın.
2. Geliştirici modunu etkinleştirin.
3. Paketlenmemiş öğe yükle seçeneğiyle `dist/chrome/` klasörünü seçin.

### Firefox

1. `about:debugging#/runtime/this-firefox` adresini açın.
2. Geçici eklenti yükle seçeneğini kullanın.
3. `dist/firefox/manifest.json` dosyasını seçin. Geçici kurulum tarayıcı yeniden başlatıldığında kaldırılabilir.

## Kullanım ve güncelleme

YouTube'u açın ve araç çubuğu simgesini veya Ctrl+Alt+Y kısayolunu kullanın. İhtiyacınız olan modülleri etkinleştirin. Aboneliğe bağlı filtreler geçerli yerel abonelik verisi gerektirir. Otomatik beğeni etkinleştirildiğinde gerçek hesap etkileşimi oluşturur. Güncellemeden önce ayar yedeği alın, yeniden derleyin, eklentiyi yeniden yükleyin ve açık YouTube sekmelerini yenileyin.

## Mimari ve proje yapısı

| Dosya / dizin | Görev |
|---|---|
| `src/` | Panel, arka plan, ortak altyapı ve çalışan modüller |
| `manifest.chrome.json`, `manifest.firefox.json` | Tarayıcıya özel manifestler |
| `icons/` | Eklenti simgeleri |
| `tests/` | Otomatik ve regresyon testleri |
| `scripts/` | Kontrol ve derleme araçları |
| `sources/`, `sources/incoming/` | Tarihsel UserScript ve ham kaynak arşivi; doğrudan çalıştırılmaz |
| `docs/` | Teknik belgeler |
| `.github/workflows/` | CI / paketleme |

[Mimari rehber](./docs/ARCHITECTURE.tr.md)

## Gizlilik ve kullanıcı kontrolü

Ayarlar tarayıcının yerel eklenti deposunda tutulur. Projenin kendi analitik veya veri toplama sunucusu yoktur. İsteğe bağlı Return YouTube Dislike, SponsorBlock ve DeArrow özellikleri bağımsız servislerle iletişim kurabilir. Katkı işlemleri kullanıcı tarafından başlatılır. Ayrıntılar ve veri kapsamı için gizlilik politikasını okuyun.

[Gizlilik politikası](./PRIVACY.tr.md)

## Testler ve yol haritası

Otomatik testler ve iki tarayıcı derlemesi kayıtlı dev.57 CI çalışmasında başarılıdır. Canlı oynatma, performans, logo, harici servisler, abonelik kaynak uyumu ve modül temizliği için kabul çalışmaları sürmektedir.

| Belge | İçerik |
|---|---|
| [Development](./docs/DEVELOPMENT.tr.md) | Testler ve geliştirme |
| [Roadmap](./docs/ROADMAP.tr.md) | Açık işler ve öncelikler |
| [Release](./docs/RELEASE.tr.md) | Yayın kriterleri |
| [Changelog](./CHANGELOG.tr.md) | Sürüm geçmişi |
| [Source archive](./sources/README.tr.md) | Kaynak arşivi |
| [Feature workflow](./docs/FEATURE-WORKFLOW.tr.md) | Özellik taşıma süreci |

## Destek ve katkı

Hata bildirirken tarayıcı sürümünü, eklenti sürümünü, ilgili modülü, yeniden üretme adımlarını ve varsa kişisel bilgilerden arındırılmış konsol hatasını paylaşın.

[Hata bildir / öneri gönder](https://github.com/efem360/YouTube-Master-Hub/issues)

## Lisans ve geliştirici

**Copyright © 2026 Kemal Kalender (efem360)**

Özgün proje kodu: [GNU General Public License v3.0 — GPL-3.0-only](./LICENSE).

Üçüncü taraf kaynakları kendi lisans ve telif bildirimlerini, önceki sürümler ise önceden verilmiş hakları korur. Kaynak kökeni ve görsel haklarıyla ilgili açık maddeler ayrıca belgelenmiştir. YouTube ve Google ile resmî bir bağlantı iddia edilmez.

[Lisans kapsamı](./docs/LICENSING.tr.md) · [Third-party notices](./THIRD-PARTY-NOTICES.md) · [Kaynak denetimi](./docs/UNRESOLVED-SOURCES.tr.md)

---

<div align="center">

**Geliştirici ve bakım sorumlusu — [Kemal Kalender · efem360](https://github.com/efem360)**

[GitHub](https://github.com/efem360) · [YouTube Master Hub](https://github.com/efem360/YouTube-Master-Hub)

</div>
