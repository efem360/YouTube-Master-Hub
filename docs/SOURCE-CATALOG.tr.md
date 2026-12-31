# Kaynak kodu kataloğu ve geliştirici kitaplığı

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](SOURCE-CATALOG.md)


[Kullanıcı rehberi](../README.TR.md) · [English](SOURCE-CATALOG.md)

Bu katalog projenin teknik kaynak ve geliştirici başvuru kılavuzudur. Özellik etkinliği ve canlı doğrulama [kabul matrisinde](ACCEPTANCE.tr.md) ayrıca izlenir.

<a id="catalog"></a>

## Ayrıntılı modül ve kaynak kodu kataloğu

Aşağıdaki katalog depodaki 41 modül dosyasını işlevlerine göre gruplar. Dosyanın bulunması mağaza sürümünde etkin olduğu veya canlı testten geçtiği anlamına gelmez. Özellikle disable-autoplay ve hide-live-chat mevcut manifest listesinde kayıtlı değildir.

<a id="category-playback"></a>

### Oynatma

| Kaynak dosyası | İşlev |
|---|---|
| [`playback-speed.js`](../src/modules/playback-speed.js) | Oynatma hızını 0,5×–5× arasında ayarlar. |
| [`shorts-auto-skip.js`](../src/modules/shorts-auto-skip.js) | Shorts bitimine yakın sonraki videoya geçer. |
| [`disable-picture-in-picture.js`](../src/modules/disable-picture-in-picture.js) | Videonun ve sitenin desteklenen PiP yollarını engeller; tarayıcının elle açma komutları çalışmaya devam edebilir. |
| [`disable-autoplay.js`](../src/modules/disable-autoplay.js) | Otomatik oynatma kontrolleri; kullanım öncesi kayıt durumunu doğrulayın. |
| [`auto-like-at-progress.js`](../src/modules/auto-like-at-progress.js) | Belirlenen izleme yüzdesinde isteğe bağlı gerçek beğeni. |

<a id="category-subscriptions"></a>

### Abonelik

| Kaynak dosyası | İşlev |
|---|---|
| [`subscriptions-settings.js`](../src/modules/subscriptions-settings.js) | Görünen abonelikleri tarar, durdurur ve TXT aktarır; tam eşitleme kısmi. |
| [`subscribed-channel-highlighter.js`](../src/modules/subscribed-channel-highlighter.js) | Doğrulanmış yerel aboneliklerle kanalları vurgular. |
| [`subscriptions-only-feed.js`](../src/modules/subscriptions-only-feed.js) | Yerel aboneliklerle önerileri filtreler; kapsam kısmi. |

<a id="category-filtering"></a>

### Filtreleme

| Kaynak dosyası | İşlev |
|---|---|
| [`blacklist-manager.js`](../src/modules/blacklist-manager.js) | Yerel engel ve izin listelerini yönetir. |
| [`hide-members-only.js`](../src/modules/hide-members-only.js) | Algılanan üyeye özel kartları gizler. |
| [`hide-shorts.js`](../src/modules/hide-shorts.js) | Shorts kartlarını ve gezinme öğelerini gizler. |
| [`hide-community-posts.js`](../src/modules/hide-community-posts.js) | Topluluk gönderilerini gizler. |
| [`hide-feed-ads.js`](../src/modules/hide-feed-ads.js) | Seçili tanıtımları gizler; reklam filtresi sınırlıdır. |

<a id="category-layout"></a>

### Düzen

| Kaynak dosyası | İşlev |
|---|---|
| [`comments-side.js`](../src/modules/comments-side.js) | Yorumları video yanına taşır; altı düzen önizlemesi. |
| [`compact-watch-layout.js`](../src/modules/compact-watch-layout.js) | İzleme sayfasındaki önerileri sıkıştırır. |
| [`tabbed-watch-layout.js`](../src/modules/tabbed-watch-layout.js) | İzleme içeriğini sekmelerde düzenler; yorum yanı düzeniyle çakışır. |
| [`hide-comments.js`](../src/modules/hide-comments.js) | Yorum alanını gizler. |
| [`hide-live-chat.js`](../src/modules/hide-live-chat.js) | Canlı sohbet kontrolü; kullanım öncesi kayıt durumunu doğrulayın. |
| [`hide-masthead.js`](../src/modules/hide-masthead.js) | Üst başlığı gizler veya gösterir. |
| [`viewer-mode.js`](../src/modules/viewer-mode.js) | Seçili içerik üretici girişlerini gizler; güvenlik sınırı değildir. |

<a id="category-appearance"></a>

### Görünüm

| Kaynak dosyası | İşlev |
|---|---|
| [`custom-wallpaper.js`](../src/modules/custom-wallpaper.js) | Özel duvar kâğıdını yerelde saklar. |
| [`rainbow-theme.js`](../src/modules/rainbow-theme.js) | Gökkuşağı görünümü uygular. |
| [`youtube-logo-style.js`](../src/modules/youtube-logo-style.js) | Tarihsel logoları ve sekme simgesini seçer. |
| [`youtube-redux.js`](../src/modules/youtube-redux.js) | Eski görünüm ayarları; bağımsızlaştırma sürüyor. |
| [`legacy-upload-icon.js`](../src/modules/legacy-upload-icon.js) | Eski oluşturma simgesini geri getirir. |
| [`legacy-comment-view.js`](../src/modules/legacy-comment-view.js) | Eski yorum görünümünü geri getirir. |
| [`square-comment-avatars.js`](../src/modules/square-comment-avatars.js) | Yorum avatarlarını kare yapar. |
| [`comment-channel-names.js`](../src/modules/comment-channel-names.js) | Desteklenen yorumlarda isteğe bağlı herkese açık YouTube kanal adı; gerçek kimlik çıkarımı yoktur. |
| [`square-own-avatar.js`](../src/modules/square-own-avatar.js) | Hesap avatarını kare yapar. |
| [`square-search-avatars.js`](../src/modules/square-search-avatars.js) | Arama avatarlarını kare yapar. |
| [`square-subscriber-avatars.js`](../src/modules/square-subscriber-avatars.js) | Abone kanal avatarlarını kare yapar. |
| [`hide-join-button.js`](../src/modules/hide-join-button.js) | Katıl düğmesini gizler. |
| [`hide-dislike-button.js`](../src/modules/hide-dislike-button.js) | Beğenmeme düğmesini gizler. |
| [`hide-download-button.js`](../src/modules/hide-download-button.js) | İndir işlemini gizler. |
| [`hide-voice-search.js`](../src/modules/hide-voice-search.js) | Sesli arama düğmesini gizler. |

<a id="category-localization"></a>

### Yerelleştirme

| Kaynak dosyası | İşlev |
|---|---|
| [`youtube-language.js`](../src/modules/youtube-language.js) | Arayüz dil tercihini değiştirir. |
| [`youtube-region.js`](../src/modules/youtube-region.js) | Bölge tercihini değiştirir; IP veya hesap ülkesi değişmez. |
| [`anti-translate.js`](../src/modules/anti-translate.js) | Özgün başlık, açıklama, bölüm, küçük resim ve ses seçenekleri. |

<a id="category-services"></a>

### Servisler

| Kaynak dosyası | İşlev |
|---|---|
| [`return-dislike-display.js`](../src/modules/return-dislike-display.js) | Harici API üzerinden tahmini beğenmeme sayıları. |
| [`sponsorblock.js`](../src/modules/sponsorblock.js) | Topluluk bölüm sorgusu ve isteğe bağlı katkılar. |
| [`dearrow.js`](../src/modules/dearrow.js) | Topluluk başlık ve küçük resim alternatifleri. |

<a id="library"></a>

## Kitaplık rehberi — neyi nerede bulabilirim?

| Aradığınız bilgi | Dosya veya klasör |
|---|---|
| Özellik durumları | [docs/MODULES.tr.md](../docs/MODULES.tr.md) |
| Mimari | [docs/ARCHITECTURE.tr.md](../docs/ARCHITECTURE.tr.md) |
| Geliştirme ve test | [docs/DEVELOPMENT.tr.md](../docs/DEVELOPMENT.tr.md) |
| Yol haritası | [docs/ROADMAP.tr.md](../docs/ROADMAP.tr.md) |
| Yayın kriterleri | [docs/RELEASE.tr.md](../docs/RELEASE.tr.md) |
| Lisans kapsamı | [docs/LICENSING.tr.md](../docs/LICENSING.tr.md) |
| Bağımsız betikler | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Gizlilik | [PRIVACY.tr.md](../PRIVACY.tr.md) |
| Sürüm geçmişi | [CHANGELOG.tr.md](../CHANGELOG.tr.md) |
| Panel arayüzü | [`src/content/panel.js`](../src/content/panel.js) |
| İçerik başlangıcı | [`src/content/entry.js`](../src/content/entry.js) |
| Arka plan | [`src/background.js`](../src/background.js) |
| Modül yaşam döngüsü | [`src/shared/module-manager.js`](../src/shared/module-manager.js) |
| Ayar deposu | [`src/shared/storage.js`](../src/shared/storage.js) |
| Ortak DOM gözlemcisi | [`src/shared/dom-mutation-bus.js`](../src/shared/dom-mutation-bus.js) |
| Çalışma altyapısı | [`src/shared/runtime.js`](../src/shared/runtime.js) |
| Servis kimliği | [`src/shared/service-identity.js`](../src/shared/service-identity.js) |
| Üyelik algılama | [`src/shared/membership.js`](../src/shared/membership.js) |
| Sayfa yanıt filtresi | [`src/page/youtube-ad-response-filter.js`](../src/page/youtube-ad-response-filter.js) |
| Harici kaynak varlıkları | [`src/vendor/youtube-redux`](../src/vendor/youtube-redux) |
| Bağımsız UserScript kaynakları | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Üçüncü taraf bildirimleri | [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md) |
| Güvenlik | [`SECURITY.md`](../SECURITY.md) |
| Katkı | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| CI iş akışı | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) |
| Testler | [`tests`](../tests) |
| Derleme aracı | [`scripts/build.mjs`](../scripts/build.mjs) |
| Statik kontrol | [`scripts/check.mjs`](../scripts/check.mjs) |
| Reklam filtresi deneyleri | [`experiments/adblock-rust/README.md`](../experiments/adblock-rust/README.md) |

### Çalışan eklenti ve bağımsız kaynakların ayrımı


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

[Mimari rehber](../docs/ARCHITECTURE.tr.md)

### Kaynaktan geliştirme kurulumu

Gereksinimler: Node.js 20+, npm ve güncel Chrome veya Firefox. Masaüstü Edge ayrıca beklenen, henüz gerçek tarayıcıda doğrulanmamış Chromium hedefidir.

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

### Microsoft Edge (masaüstü, kabul bekliyor)

Aynı `dist/chrome/` paketini kullanın; `edge://extensions` adresinde geliştirici modunu açıp Paketlenmemiş öğe yükle seçeneğini kullanın. [Microsoft kurulum rehberi](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading). Chromium Manifest V3 service worker ve mevcut action, runtime, storage, tabs ve declarativeNetRequest API’leri [Microsoft’un destek listesinde](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support) yer alıyor; manifestte `update_url` alanı yok. Bu kaynak uyumluluğu kanıtıdır, gerçek Edge kabulü veya Edge Add-ons yayını değildir.

### Firefox

1. `about:debugging#/runtime/this-firefox` adresini açın.
2. Geçici eklenti yükle seçeneğini kullanın.
3. `dist/firefox/manifest.json` dosyasını seçin. Geçici kurulum tarayıcı yeniden başlatıldığında kaldırılabilir.

## İzinler ve teknik kapsam

Kaynak manifestleri storage, clipboardRead, clipboardWrite ve declarativeNetRequest izinlerini bildirir. İçerik betikleri www.youtube.com ve m.youtube.com üzerinde çalışır. Harici servis alanları manifestlerde açıkça listelenir. Firefox manifestindeki veri kategorileri ile gerçek veri işleme kapsamını birlikte değerlendirmek için [gizlilik politikası](../PRIVACY.tr.md) ve [manifest](../manifest.firefox.json) dosyasını inceleyin.

## Testler ve yol haritası

<div align="center">
  <a href="./ACCEPTANCE.tr.md"><img src="../docs/assets/browser-test-matrix.tr.svg" alt="Tarayıcı doğrulama matrisi — paket, doğal tarayıcı davranışı ve canlı kabul" width="900"></a>
</div>

Her yayınlanan paketi kesin kaynak koduna ve test kanıtına bağlarız. Otomatik kontrolleri, gerçek tarayıcı kurulumunu ve canlı YouTube sayfasındaki işlevsel davranışı ayrı değerlendiririz; derleme ya da kurulum tek başına tam uyumluluk testi değildir.

| Doğrulama katmanı | Kapsam | Kanıt |
|---|---|---|
| **Otomatik regresyon** | Manifest, modül davranışı, ayar yönetimi, temizleme, Chrome ve Firefox derlemeleri | [Dev.30 CI — 518/518](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716); [Dev.41 CI — 628/628](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) |
| **Gerçek Chrome yaşam döngüsü** | Önceki paketler, temiz kurulum, elle geliştirme sürümü değiştirme, araç çubuğu, tercihler ve klavye | [Gerçek Chrome kabulü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) |
| **Gerçek Firefox yaşam döngüsü** | Geçici değiştirme, temiz profil, ayarlar ve özgün görünümü geri yükleme | [Kabul kayıtları](../docs/ACCEPTANCE.tr.md) |
| **BrowserStack bulut uyumluluğu** | Belirli işletim sistemi, tarayıcı, eklenti sürümü ve gerçek işlevsel kontroller | **İşlevsel doğrulama bekliyor** |
| **Canlı YouTube kabulü** | Oynatma, oturum gerektiren özellikler, gerçek servis ve eş koşullu performans | [37 açık kabul koşulu](https://github.com/efem360/YouTube-Master-Hub/issues/29) |

### BrowserStack ile planlanan testler

[BrowserStack](https://www.browserstack.com/), farklı tarayıcılarda uyumluluk kontrolü için gerçek tarayıcı ortamları sağlar. Bu sonuçları GitHub CI ve yerel gerçek tarayıcı testlerinden ayrı tutarız.

[BrowserStack](https://www.browserstack.com/) açık kaynak programı erişimi ve GitHub Actions salt okunur hesap planı bağlantısı doğrulandı. İşlevsel BrowserStack testleri tamamlandığında sonuçları sürüm ve test kanıtıyla ayrı paylaşacağız.

| Planlanan kontrol | Doğrulamak istediğimiz davranış |
|---|---|
| **Tarayıcı ve kurulum** | İlgili Chrome/Firefox sürümünde doğru Manifest V3 paketinin çalışması |
| **Panel ve klavye** | Araç çubuğu, Ctrl+Alt+Y, görünür panel ve doğal odak |
| **Modül geçişleri** | Güvenli görünür bir özelliğin açılması, gerçek değişim ve kapatınca geri alma |
| **Ayar yaşam döngüsü** | Yenileme, tercihler ve uygun test ortamında SPA geçişi |

BrowserStack açık kaynak erişimi onaylandı; geniş kapsamlı bulut işlevsel testleri henüz doğrulanmadı. Sonuçlar GitHub CI ve yerel gerçek tarayıcı testlerinden ayrı raporlanır.

### Teknik kaynaklar

| Belge | İçerik |
|---|---|
| [Kabul matrisi](../docs/ACCEPTANCE.tr.md) | Tarayıcı bazında kanıt ve kalan canlı kontroller |
| [Geliştirme](../docs/DEVELOPMENT.tr.md) | Testler ve geliştirme |
| [Yol haritası](../docs/ROADMAP.tr.md) | Açık işler ve öncelikler |
| [Yayın](../docs/RELEASE.tr.md) | Yayın kriterleri |
| [Değişiklik kaydı](../CHANGELOG.tr.md) | Sürüm geçmişi |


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
| Sonraki geliştirme | [0.1.2-dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) — açık; yayın değil |
| Firefox gereksinimi | Kaynak manifestinde Firefox 140+ |
| Chrome | Kaynaktan paketlenmemiş kurulum; mağaza yayını doğrulanmadı |
| Microsoft Edge (masaüstü) | Aynı Chromium paketiyle uyumluluk bekleniyor; gerçek kabul bekliyor; Edge Add-ons yayın iddiası yok |
| Android / Kiwi Browser (tarihsel) | 31 Aralık 2026 kullanıcı kurulum bildirimi; sürümler ve işlevler doğrulanmadı; [bakım Ocak 2025 sonrası sona erdi](https://github.com/kiwibrowser/src.next). Güvenli, güncel gezinme için önerilmez; genel Android uyumluluğu iddiası değil. |

Mağazadaki sürüm ve GitHub geliştirme sürümü aynı olmak zorunda değildir. Mağazanın güncel sürüm ve uyumluluk bilgisini kendi sayfasından kontrol edin.

[Ana kaynak ZIP](https://github.com/efem360/YouTube-Master-Hub/archive/refs/heads/main.zip) · GPL-3.0 kapsamı için [lisans](../LICENSE).


<a id="standalone-sources"></a>

## Bağımsız kaynakların konumu

YouTube Master Hub deposu yalnızca eklentinin çalışması için gereken WebExtension kodunu ve geliştirme/doğrulama dosyalarını içerir. Bağımsız Tampermonkey betikleri bu depoda saklanmaz.

**Kaynakların temin edileceği yer:**

[efem360 / Tampermonkey-Scripts — YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube)

Bu konumda her bağımsız betik kendi proje klasöründe tutulur. YouTube Master Hub içinde bir özelliği araştırırken ilgili betiği bu depodan bulun; sürüm, metadata, izinler, ağ erişimi, depolama anahtarları ve lisans bildirimlerini ayrıca inceleyin.

### Çalışma zamanı sınırı

- Master Hub'ın çalıştırdığı kod `src/` altındadır.
- Chrome ve Firefox manifestleri, çalıştırılacak modülleri açıkça listeler.
- Harici Tampermonkey betikleri Master Hub tarafından uzaktan yüklenmez veya otomatik çalıştırılmaz.
- Bir betiğin kaynak deposunda bulunması, onun Master Hub ile uyumlu veya güvenli olduğu anlamına gelmez.
- WebExtension'a aktarım gerekiyorsa davranışlar incelenerek `src/modules/` altında ayrı bir modül olarak uygulanır; ham UserScript bu depoya kopyalanmaz.

Bu ayrım, Master Hub deposunu çalışma kodu odaklı tutar ve bağımsız betiklerin tek bir kaynak deposundan bulunmasını sağlar.


[Gelişmiş panel kaynak geçmişi](MODULES.tr.md#advanced-panel-source-history) · [Özellik geliştirme akışı](DEVELOPMENT.tr.md#feature-workflow)
