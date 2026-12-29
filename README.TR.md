<div align="center">

<img src="./icons/panel-active-128.png" width="112" alt="YouTube Master Hub">

# ✦ efem360 YouTube Master Hub

[English](./README.md) · [Türkçe](./README.TR.md)

### YouTube Kontrol Merkezi · Oynatma · İçerik Filtreleme · Görünüm

**YouTube deneyiminizi tek bir modüler kontrol panelinden kişiselleştirin.**

[![Development](https://img.shields.io/badge/Development-0.1.2--dev.31-E11D48?style=for-the-badge)](./CHANGELOG.tr.md)
[![License](https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=for-the-badge)](./LICENSE)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-0.1.2-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/addon/youtube-master-hub/)

[![İndir](https://img.shields.io/badge/%C4%B0ndir-0F766E?style=for-the-badge)](https://addons.mozilla.org/addon/youtube-master-hub/)
[![Kurulum](https://img.shields.io/badge/Kurulum-0F766E?style=for-the-badge)](#installation)
[![Belgeler](https://img.shields.io/badge/Belgeler-0F766E?style=for-the-badge)](#library)
[![Özellikler](https://img.shields.io/badge/%C3%96zellikler-0F766E?style=for-the-badge)](#modules)

[![Ekran Görüntüleri](https://img.shields.io/badge/Ekran%20G%C3%B6r%C3%BCnt%C3%BCleri-1D4ED8?style=for-the-badge)](#screenshots)
[![Yol Haritası](https://img.shields.io/badge/Yol%20Haritas%C4%B1-1D4ED8?style=for-the-badge)](./docs/ROADMAP.tr.md)
[![Değişiklikler](https://img.shields.io/badge/De%C4%9Fi%C5%9Fiklikler-1D4ED8?style=for-the-badge)](./CHANGELOG.tr.md)
[![Gizlilik](https://img.shields.io/badge/Gizlilik-1D4ED8?style=for-the-badge)](./PRIVACY.tr.md)

[![Sık Sorulanlar](https://img.shields.io/badge/S%C4%B1k%20Sorulanlar-6D28D9?style=for-the-badge)](#troubleshooting)
[![Hata Bildir](https://img.shields.io/badge/Hata%20Bildir-6D28D9?style=for-the-badge)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BHata%5D%20&body=Taray%C4%B1c%C4%B1%20ve%20eklenti%20s%C3%BCr%C3%BCm%C3%BC%0A%0AEtkilenen%20mod%C3%BCl%20ve%20sayfa%0A%0ASorunu%20yeniden%20olu%C5%9Fturma%20ad%C4%B1mlar%C4%B1%0A%0ABeklenen%20sonu%C3%A7%0A%0AGer%C3%A7ekle%C5%9Fen%20sonu%C3%A7%0A%0AKi%C5%9Fisel%20verileri%20%C3%A7%C4%B1kar%C4%B1n.%20G%C3%BCvenlik%20a%C3%A7%C4%B1klar%C4%B1%20i%C3%A7in%20SECURITY.md%20dosyas%C4%B1n%C4%B1%20izleyin.)
[![Özellik Öner](https://img.shields.io/badge/%C3%96zellik%20%C3%96ner-6D28D9?style=for-the-badge)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5B%C3%96neri%5D%20&body=Hangi%20sorunu%20ya%C5%9F%C4%B1yorsunuz%3F%0A%0A%C3%96nerdi%C4%9Finiz%20davran%C4%B1%C5%9F%0A%0A%C3%96rnek%20kullan%C4%B1m%0A%0AVarsa%20alternatifler)
[![Diller](https://img.shields.io/badge/Diller-6D28D9?style=for-the-badge)](#languages)

**Daha fazla kontrol. Daha kişisel bir YouTube.**

[**Firefox için hemen yükle**](https://addons.mozilla.org/addon/youtube-master-hub/) · [Kaynak kodu indir](https://github.com/efem360/YouTube-Master-Hub/archive/refs/heads/main.zip)

</div>

---

> [!IMPORTANT]
> **Firefox 0.1.2 yayımlandı.** [Mozilla mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) · [Resmî imzalı XPI 0.1.2](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). [Mozilla'nın herkese açık API kaydı](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) sürüm 0.1.2 ve herkese açık 5494609 numaralı dosyayı doğruluyor; doğrudan indirme de kontrol edildi. GitHub'daki [0.1.2-dev.30 geliştirme ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; önceki v0.1.2 değerlendirme paketi değişmedi. [Dev.31 geliştirme PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) açık ve henüz yayımlanmadı. Bu, tüm canlı YouTube kabulünün tamamlandığı veya Chrome mağazasında kararlı sürüm yayımlandığı anlamına gelmez.

[Güncel kabul ve regresyon durumu](docs/ACCEPTANCE.tr.md): 518/518 otomatik test, iki derleme, [gerçek Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) ve gerçek Firefox162 geçici değiştirme/temiz kurulum başarılı. #22–28 ile #62–92 tamamlandı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek DeArrow kapak sorunu ve #29 kapsamındaki 35 canlı kabul maddesi açıktır.

Yerel `0.1.2-dev.31` geliştirme adayı: [#95](https://github.com/efem360/YouTube-Master-Hub/issues/95) aynı videonun yeniden oluşturulan görünür kapağı kontrollü testlerde düzeltildi; yerel birleşik 521/521 test ve iki derleme geçti; gerçek Firefox 162 geçici değiştirme/temiz kurulum geçti; birleştirilmiş kaynak için PR #96 hosted doğrulaması bekliyor. #61 gerçek kapak sorunu çözülmüş sayılmaz.

## Genel bakış

![Chrome](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-Extension-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-7C3AED?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-ES-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Source](https://img.shields.io/badge/Source-Active%20Development-F59E0B?style=for-the-badge)

YouTube Master Hub, Chrome ve Firefox için Manifest V3 tabanlı modüler bir tarayıcı eklentisidir. Oynatma, abonelik, içerik filtreleme, görünüm ve yorum yönetimini bağımsız açılıp kapatılabilen özelliklerle tek panelde birleştirir.

## İçindekiler

[Projenin amacı](#purpose) · [Kurulum](#installation) · [Modüller](#modules) · [Ayrıntılı modül kataloğu](#catalog) · [Kitaplık rehberi](#library) · [Sorun giderme](#troubleshooting) · [Testler](#testing) · [Lisans](./LICENSE)

<a id="purpose"></a>

## Projenin amacı ve yaklaşımı

YouTube Master Hub, farklı YouTube kişiselleştirme araçlarını ayrı ayrı kurup yönetmek yerine ortak bir tarayıcı eklentisinde bir araya getirmek için geliştirilmiştir. Hedef; izleyicinin oynatma, içerik seçimi, görünüm ve etkileşim tercihlerini kendi belirlemesi, geliştiricinin ise her özelliği bağımsız olarak geliştirebilmesidir.

- **Tek merkez:** Modül ayarlarını ortak panelde yönetin; her özelliği ihtiyaca göre açın veya kapatın.
- **Kişiselleştirme:** Oynatma hızından yorum düzenine, abonelik filtrelerinden eski YouTube görünümüne kadar farklı ihtiyaçları karşılayın.
- **Şeffaflık:** Çalışan kod, tarihsel kaynaklar, testler ve açık işler ayrı tutulur.
- **Geri alınabilirlik:** Modül kapatıldığında eklenen davranışların temizlenmesi mimari hedeftir; canlı kabul sonuçları ayrıca izlenir.
- **Tarayıcı uyumu:** Chrome ve Firefox için ayrı manifestler, ortak JavaScript altyapısı.

Bu proje YouTube Premium aboneliği sağlamaz, ücretli özelliklerin kilidini açtığını iddia etmez ve Google ile resmî bağlantısı yoktur.

## Yayın ve dağıtım

| Kanal | Bilgi |
|---|---|
| Firefox Add-ons | **0.1.2 — herkese açık** · [Mozilla mağazasından yükle](https://addons.mozilla.org/addon/youtube-master-hub/) · [Resmî XPI](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi) |
| GitHub | [Güncel kaynak](https://github.com/efem360/YouTube-Master-Hub) |
| Kaynak manifest sürümü | 0.1.2 (yerel yapı) |
| Yayımlanan geliştirme paketi | [0.1.2-dev.30 (GitHub ön sürümü)](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) |
| Sonraki geliştirme | [0.1.2-dev.31 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) — açık; yayın değil |
| Firefox gereksinimi | Kaynak manifestinde Firefox 140+ |
| Chrome | Kaynaktan paketlenmemiş kurulum; mağaza yayını doğrulanmadı |

Mağazadaki sürüm ve GitHub geliştirme sürümü aynı olmak zorunda değildir. Mağazanın güncel sürüm ve uyumluluk bilgisini kendi sayfasından kontrol edin.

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

<a id="screenshots"></a>

## Ekran görüntüleri

[![YouTube Master Hub panelinde oynatma, abonelik, görünüm ve içerik kontrolü bölümleri](https://addons.mozilla.org/user-media/previews/thumbs/476/476422.jpg?modified=1796919634)](https://addons.mozilla.org/addon/youtube-master-hub/)

[Firefox mağazasındaki panel görünümü](https://addons.mozilla.org/addon/youtube-master-hub/) · **Özellikler** sekmesinde bir bölüm başlığına tıklayarak ayarlarını açın. Sık kullandığınız özellikleri yıldız simgesiyle sabitleyin.

### Panel ekran görüntüleri — dev.57 referansı

0.1.0-dev.57 kaynak koduyla yerel Chromium test sayfasında çekilmiş tarihsel referans görselleridir; güncel sürümle birebir aynı olduğu iddia edilmez. Görüntüye tıklayarak tam boy açabilirsin.

<table>
<tbody>
<tr>
<td width="33%" valign="top">
<a href="./docs/screenshots/panel-overview.png"><img src="./docs/screenshots/panel-overview.png" width="290" alt="Özellikler paneli ve açık oynatıcı kategorisi"></a>
<p><strong>Özellikler paneli ve açık oynatıcı kategorisi</strong></p>
</td>
<td width="33%" valign="top">
<a href="./docs/screenshots/playback-module.png"><img src="./docs/screenshots/playback-module.png" width="290" alt="Sabitlenmiş ve etkin hız kontrol modülü"></a>
<p><strong>Sabitlenmiş ve etkin hız kontrol modülü</strong></p>
</td>
<td width="33%" valign="top">
<a href="./docs/screenshots/settings-and-backup.png"><img src="./docs/screenshots/settings-and-backup.png" width="290" alt="Diğer sekmesi ve ayar yedekleme seçenekleri"></a>
<p><strong>Diğer sekmesi ve ayar yedekleme seçenekleri</strong></p>
</td>
</tr>
</tbody>
</table>


<a id="installation"></a>

## Kurulum

### Firefox — mağazadan kurulum

[Mozilla Add-ons sayfasını](https://addons.mozilla.org/addon/youtube-master-hub/) açın, Firefox'a ekle seçeneğini kullanın, izinleri inceleyin ve kurulumu tamamlayın. YouTube'u açıp araç çubuğundaki eklenti simgesini kullanın. Mağaza kurulumu için Node.js gerekmez.

### Kaynaktan geliştirme kurulumu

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
| Harici kaynak deposu | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) — bağımsız betikler burada tutulur |
| `docs/` | Teknik belgeler |
| `.github/workflows/` | CI / paketleme |

[Mimari rehber](./docs/ARCHITECTURE.tr.md)

## Gizlilik ve kullanıcı kontrolü

Ayarlar tarayıcının yerel eklenti deposunda tutulur. Projenin kendi analitik veya veri toplama sunucusu yoktur. İsteğe bağlı Return YouTube Dislike, SponsorBlock ve DeArrow özellikleri bağımsız servislerle iletişim kurabilir. Katkı işlemleri kullanıcı tarafından başlatılır. Ayrıntılar ve veri kapsamı için gizlilik politikasını okuyun.

[Gizlilik politikası](./PRIVACY.tr.md)

<a id="testing"></a>

## Testler ve yol haritası

<div align="center">
  <img src="./docs/assets/browser-test-matrix.tr.svg" alt="Tarayıcı doğrulama matrisi — paket, doğal tarayıcı davranışı ve canlı kabul" width="900">
</div>

Her yayınlanan paketi kesin kaynak koduna ve test kanıtına bağlarız. Otomatik kontrolleri, gerçek tarayıcı kurulumunu ve canlı YouTube sayfasındaki işlevsel davranışı ayrı değerlendiririz; derleme ya da kurulum tek başına tam uyumluluk testi değildir.

| Doğrulama katmanı | Kapsam | Kanıt |
|---|---|---|
| **Otomatik regresyon** | Manifest, modül davranışı, ayar yönetimi, temizleme, Chrome ve Firefox derlemeleri | [Dev.30 CI — 518/518](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716) |
| **Gerçek Chrome yaşam döngüsü** | Önceki paketler, temiz kurulum, elle geliştirme sürümü değiştirme, araç çubuğu, tercihler ve klavye | [Gerçek Chrome kabulü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) |
| **Gerçek Firefox yaşam döngüsü** | Geçici değiştirme, temiz profil, ayarlar ve özgün görünümü geri yükleme | [Kabul kayıtları](./docs/ACCEPTANCE.tr.md) |
| **BrowserStack bulut uyumluluğu** | Belirli işletim sistemi, tarayıcı, eklenti sürümü ve gerçek işlevsel kontroller | **İşlevsel doğrulama bekliyor** |
| **Canlı YouTube kabulü** | Oynatma, oturum gerektiren özellikler, gerçek servis ve eş koşullu performans | [35 açık senaryo](https://github.com/efem360/YouTube-Master-Hub/issues/29) |

### BrowserStack ile planlanan testler

[BrowserStack](https://www.browserstack.com/), farklı tarayıcılarda uyumluluk kontrolü için gerçek tarayıcı ortamları sağlar. Bu sonuçları GitHub CI ve yerel gerçek tarayıcı testlerinden ayrı tutarız.

[BrowserStack](https://www.browserstack.com/) ile YouTube Master Hub'ın tarayıcı uyumluluğunu daha geniş bir ortamda sınamak için sabırsızlanıyoruz. Açık kaynak projemizin test altyapısına yönelik erişim süreci devam ediyor. İşlevsel BrowserStack testleri tamamlandığında sonuçları aşağıdaki kapsamda, sürüm ve test kanıtıyla paylaşacağız.

| Planlanan kontrol | Doğrulamak istediğimiz davranış |
|---|---|
| **Tarayıcı ve kurulum** | İlgili Chrome/Firefox sürümünde doğru Manifest V3 paketinin çalışması |
| **Panel ve klavye** | Araç çubuğu, Ctrl+Alt+Y, görünür panel ve doğal odak |
| **Modül geçişleri** | Güvenli görünür bir özelliğin açılması, gerçek değişim ve kapatınca geri alma |
| **Ayar yaşam döngüsü** | Yenileme, tercihler ve uygun test ortamında SPA geçişi |

BrowserStack sonuçları henüz işlevsel olarak doğrulanmadı. Açık kaynak programı veya sponsorluk onaylanmış sayılmaz; BrowserStack kapsamı GitHub CI ve yerel gerçek tarayıcı testlerinden ayrı raporlanacak.

### Teknik kaynaklar

| Belge | İçerik |
|---|---|
| [Kabul matrisi](./docs/ACCEPTANCE.tr.md) | Tarayıcı bazında kanıt ve kalan canlı kontroller |
| [Geliştirme](./docs/DEVELOPMENT.tr.md) | Testler ve geliştirme |
| [Yol haritası](./docs/ROADMAP.tr.md) | Açık işler ve öncelikler |
| [Yayın](./docs/RELEASE.tr.md) | Yayın kriterleri |
| [Değişiklik kaydı](./CHANGELOG.tr.md) | Sürüm geçmişi |
| [Kaynakların konumu](./docs/SOURCES.tr.md) | Bağımsız betiklerin bulunduğu depo |
| [Özellik taşıma süreci](./docs/FEATURE-WORKFLOW.tr.md) | Özellik geliştirme ve geçiş |


<a id="catalog"></a>

## Ayrıntılı modül ve kaynak kodu kataloğu

Aşağıdaki katalog depodaki 40 modül dosyasını işlevlerine göre gruplar. Dosyanın bulunması mağaza sürümünde etkin olduğu veya canlı testten geçtiği anlamına gelmez. Özellikle disable-autoplay ve hide-live-chat mevcut manifest listesinde kayıtlı değildir.

### Oynatma

| Kaynak dosyası | İşlev |
|---|---|
| [`playback-speed.js`](./src/modules/playback-speed.js) | Oynatma hızını 0,5×–5× arasında ayarlar. |
| [`shorts-auto-skip.js`](./src/modules/shorts-auto-skip.js) | Shorts bitimine yakın sonraki videoya geçer. |
| [`disable-picture-in-picture.js`](./src/modules/disable-picture-in-picture.js) | Videonun ve sitenin desteklenen PiP yollarını engeller; tarayıcının elle açma komutları çalışmaya devam edebilir. |
| [`disable-autoplay.js`](./src/modules/disable-autoplay.js) | Otomatik oynatma kontrolleri; kullanım öncesi kayıt durumunu doğrulayın. |
| [`auto-like-at-progress.js`](./src/modules/auto-like-at-progress.js) | Belirlenen izleme yüzdesinde isteğe bağlı gerçek beğeni. |

### Abonelik

| Kaynak dosyası | İşlev |
|---|---|
| [`subscriptions-settings.js`](./src/modules/subscriptions-settings.js) | Görünen abonelikleri tarar, durdurur ve TXT aktarır; tam eşitleme kısmi. |
| [`subscribed-channel-highlighter.js`](./src/modules/subscribed-channel-highlighter.js) | Doğrulanmış yerel aboneliklerle kanalları vurgular. |
| [`subscriptions-only-feed.js`](./src/modules/subscriptions-only-feed.js) | Yerel aboneliklerle önerileri filtreler; kapsam kısmi. |

### Filtreleme

| Kaynak dosyası | İşlev |
|---|---|
| [`blacklist-manager.js`](./src/modules/blacklist-manager.js) | Yerel engel ve izin listelerini yönetir. |
| [`hide-members-only.js`](./src/modules/hide-members-only.js) | Algılanan üyeye özel kartları gizler. |
| [`hide-shorts.js`](./src/modules/hide-shorts.js) | Shorts kartlarını ve gezinme öğelerini gizler. |
| [`hide-community-posts.js`](./src/modules/hide-community-posts.js) | Topluluk gönderilerini gizler. |
| [`hide-feed-ads.js`](./src/modules/hide-feed-ads.js) | Seçili tanıtımları gizler; reklam filtresi sınırlıdır. |

### Düzen

| Kaynak dosyası | İşlev |
|---|---|
| [`comments-side.js`](./src/modules/comments-side.js) | Yorumları video yanına taşır; altı düzen önizlemesi. |
| [`compact-watch-layout.js`](./src/modules/compact-watch-layout.js) | İzleme sayfasındaki önerileri sıkıştırır. |
| [`tabbed-watch-layout.js`](./src/modules/tabbed-watch-layout.js) | İzleme içeriğini sekmelerde düzenler; yorum yanı düzeniyle çakışır. |
| [`hide-comments.js`](./src/modules/hide-comments.js) | Yorum alanını gizler. |
| [`hide-live-chat.js`](./src/modules/hide-live-chat.js) | Canlı sohbet kontrolü; kullanım öncesi kayıt durumunu doğrulayın. |
| [`hide-masthead.js`](./src/modules/hide-masthead.js) | Üst başlığı gizler veya gösterir. |
| [`viewer-mode.js`](./src/modules/viewer-mode.js) | Seçili içerik üretici girişlerini gizler; güvenlik sınırı değildir. |

### Görünüm

| Kaynak dosyası | İşlev |
|---|---|
| [`custom-wallpaper.js`](./src/modules/custom-wallpaper.js) | Özel duvar kâğıdını yerelde saklar. |
| [`rainbow-theme.js`](./src/modules/rainbow-theme.js) | Gökkuşağı görünümü uygular. |
| [`youtube-logo-style.js`](./src/modules/youtube-logo-style.js) | Tarihsel logoları ve sekme simgesini seçer. |
| [`youtube-redux.js`](./src/modules/youtube-redux.js) | Eski görünüm ayarları; bağımsızlaştırma sürüyor. |
| [`legacy-upload-icon.js`](./src/modules/legacy-upload-icon.js) | Eski oluşturma simgesini geri getirir. |
| [`legacy-comment-view.js`](./src/modules/legacy-comment-view.js) | Eski yorum görünümünü geri getirir. |
| [`square-comment-avatars.js`](./src/modules/square-comment-avatars.js) | Yorum avatarlarını kare yapar. |
| [`square-own-avatar.js`](./src/modules/square-own-avatar.js) | Hesap avatarını kare yapar. |
| [`square-search-avatars.js`](./src/modules/square-search-avatars.js) | Arama avatarlarını kare yapar. |
| [`square-subscriber-avatars.js`](./src/modules/square-subscriber-avatars.js) | Abone kanal avatarlarını kare yapar. |
| [`hide-join-button.js`](./src/modules/hide-join-button.js) | Katıl düğmesini gizler. |
| [`hide-dislike-button.js`](./src/modules/hide-dislike-button.js) | Beğenmeme düğmesini gizler. |
| [`hide-download-button.js`](./src/modules/hide-download-button.js) | İndir işlemini gizler. |
| [`hide-voice-search.js`](./src/modules/hide-voice-search.js) | Sesli arama düğmesini gizler. |

### Yerelleştirme

| Kaynak dosyası | İşlev |
|---|---|
| [`youtube-language.js`](./src/modules/youtube-language.js) | Arayüz dil tercihini değiştirir. |
| [`youtube-region.js`](./src/modules/youtube-region.js) | Bölge tercihini değiştirir; IP veya hesap ülkesi değişmez. |
| [`anti-translate.js`](./src/modules/anti-translate.js) | Özgün başlık, açıklama, bölüm, küçük resim ve ses seçenekleri. |

### Servisler

| Kaynak dosyası | İşlev |
|---|---|
| [`return-dislike-display.js`](./src/modules/return-dislike-display.js) | Harici API üzerinden tahmini beğenmeme sayıları. |
| [`sponsorblock.js`](./src/modules/sponsorblock.js) | Topluluk bölüm sorgusu ve isteğe bağlı katkılar. |
| [`dearrow.js`](./src/modules/dearrow.js) | Topluluk başlık ve küçük resim alternatifleri. |

<a id="library"></a>

## Kitaplık rehberi — neyi nerede bulabilirim?

| Aradığınız bilgi | Dosya veya klasör |
|---|---|
| Özellik durumları | [docs/MODULES.tr.md](./docs/MODULES.tr.md) |
| Mimari | [docs/ARCHITECTURE.tr.md](./docs/ARCHITECTURE.tr.md) |
| Geliştirme ve test | [docs/DEVELOPMENT.tr.md](./docs/DEVELOPMENT.tr.md) |
| Yol haritası | [docs/ROADMAP.tr.md](./docs/ROADMAP.tr.md) |
| Yayın kriterleri | [docs/RELEASE.tr.md](./docs/RELEASE.tr.md) |
| Gelişmiş panel denetimi | [docs/ADVANCED-PANEL-AUDIT.tr.md](./docs/ADVANCED-PANEL-AUDIT.tr.md) |
| Lisans kapsamı | [docs/LICENSING.tr.md](./docs/LICENSING.tr.md) |
| Açık kaynak kökeni kayıtları | [docs/UNRESOLVED-SOURCES.tr.md](./docs/UNRESOLVED-SOURCES.tr.md) |
| Kaynakların konumu | [docs/SOURCES.tr.md](./docs/SOURCES.tr.md) |
| Bağımsız betikler | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Kaynak arama rehberi | [docs/SOURCES.tr.md](./docs/SOURCES.tr.md) |
| Gizlilik | [PRIVACY.tr.md](./PRIVACY.tr.md) |
| Sürüm geçmişi | [CHANGELOG.tr.md](./CHANGELOG.tr.md) |
| Panel arayüzü | [`src/content/panel.js`](./src/content/panel.js) |
| İçerik başlangıcı | [`src/content/entry.js`](./src/content/entry.js) |
| Arka plan | [`src/background.js`](./src/background.js) |
| Modül yaşam döngüsü | [`src/shared/module-manager.js`](./src/shared/module-manager.js) |
| Ayar deposu | [`src/shared/storage.js`](./src/shared/storage.js) |
| Ortak DOM gözlemcisi | [`src/shared/dom-mutation-bus.js`](./src/shared/dom-mutation-bus.js) |
| Çalışma altyapısı | [`src/shared/runtime.js`](./src/shared/runtime.js) |
| Servis kimliği | [`src/shared/service-identity.js`](./src/shared/service-identity.js) |
| Üyelik algılama | [`src/shared/membership.js`](./src/shared/membership.js) |
| Sayfa yanıt filtresi | [`src/page/youtube-ad-response-filter.js`](./src/page/youtube-ad-response-filter.js) |
| Harici kaynak varlıkları | [`src/vendor/youtube-redux`](./src/vendor/youtube-redux) |
| Bağımsız UserScript kaynakları | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Üçüncü taraf bildirimleri | [`THIRD-PARTY-NOTICES.md`](./THIRD-PARTY-NOTICES.md) |
| Güvenlik | [`SECURITY.md`](./SECURITY.md) |
| Katkı | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
| CI iş akışı | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) |
| Testler | [`tests`](./tests) |
| Derleme aracı | [`scripts/build.mjs`](./scripts/build.mjs) |
| Statik kontrol | [`scripts/check.mjs`](./scripts/check.mjs) |
| Reklam filtresi deneyleri | [`experiments/adblock-rust/README.md`](./experiments/adblock-rust/README.md) |

### Çalışan eklenti ve bağımsız kaynakların ayrımı

Bu depoda yalnızca YouTube Master Hub'ın çalışma kodu ve geliştirme/doğrulama dosyaları tutulur. Bağımsız Tampermonkey betikleri bu depoda bulunmaz ve eklenti tarafından yüklenmez. Kaynak aramak veya özgün betikleri incelemek için [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunu kullanın. Ayrıntı: [Kaynakların konumu](./docs/SOURCES.tr.md). `experiments/` deneysel çalışmaları içerir; üretim özelliği olarak değerlendirilmemelidir.

<a id="troubleshooting"></a>

## Sorun giderme ve sık sorulan sorular

| Sorun | Önerilen işlem |
|---|---|
| Panel açılmıyor | Eklentinin etkin olduğunu kontrol edin, YouTube sekmesini yenileyin, araç çubuğu simgesini veya Ctrl+Alt+Y kullanın. |
| Güncellemeden sonra hata | Açık YouTube sekmelerini yenileyin; eski içerik betiği bağlamı geçersiz kalabilir. |
| Abonelik filtresi etkinleşmiyor | Abonelik Ayarları modülünü açın ve geçerli, boş olmayan yerel liste oluşturun. |
| Yorum düzeni çakışıyor | Sekmeli izleme düzeni ve yan yorum düzenini aynı anda kullanmayın. |
| Reklam görünmeye devam ediyor | Filtreleme sınırlıdır; tüm reklamlar engellenmez. |
| Firefox geçici kurulum kayboldu | Mağaza kurulumunu kullanın veya geçici paketi yeniden yükleyin. |
| Ayarları taşımak istiyorum | Paneldeki yedekleme seçeneklerini kullanın; eski yedeklerde yeni ayarları kontrol edin. |

## İzinler ve teknik kapsam

Kaynak manifestleri storage, clipboardRead, clipboardWrite ve declarativeNetRequest izinlerini bildirir. İçerik betikleri www.youtube.com ve m.youtube.com üzerinde çalışır. Harici servis alanları manifestlerde açıkça listelenir. Firefox manifestindeki veri kategorileri ile gerçek veri işleme kapsamını birlikte değerlendirmek için [gizlilik politikası](./PRIVACY.tr.md) ve [manifest](./manifest.firefox.json) dosyasını inceleyin.

<a id="languages"></a>

## Diller

[English README](./README.md) · [Türkçe README](./README.TR.md)

Bu bağlantılar rehberin dilini değiştirir. Türkçe belgeleri kitaplıkta `.tr.md` uzantısıyla bulabilirsiniz.

## Destek ve katkı

[Davranış kuralları](./CODE_OF_CONDUCT.md#turkce) · [Katkı rehberi](./CONTRIBUTING.md) · [Güvenlik](./SECURITY.md)

Hata bildirirken tarayıcı sürümünü, eklenti sürümünü, ilgili modülü, yeniden üretme adımlarını ve varsa kişisel bilgilerden arındırılmış konsol hatasını paylaşın.

[Hata bildir / öneri gönder](https://github.com/efem360/YouTube-Master-Hub/issues)

### Teşekkürler ve test ekosistemi

YouTube Master Hub'ın gelişimine katkı sunan, sorun bildiren ve daha iyi bir deneyim için geri bildirim veren herkese teşekkür ediyoruz.

| Destek ve katkı | Durum |
|---|---|
| **[BrowserStack](https://www.browserstack.com/)** | Planlanan gerçek tarayıcı test altyapısı. Açık kaynak programı sürecindeki yönlendirmeleri için teşekkür ediyoruz; testlere başlamak için sabırsızlanıyoruz. Erişim ve işlevsel doğrulama henüz tamamlanmadı. |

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
