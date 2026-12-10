# Ana Kaynak Kataloğu — efem360 YouTube Kontrol Paneli

> **Güncel temel (2026-12-10):** `0.1.0-dev.41`, `main` dalı; [#8 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/8) birleştirilmiştir. Son CI [48575662433](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575662433) 206/206 test ve iki tarayıcı derlemesini geçti. Anti-Translate varsayılan kapalı bir WebExtension modülüdür; özgün kaynak eşlemesi ve bağımsız userscript karşılığı kaynak arşivinde hâlâ yoktur. [Sürüm Geçmişi](../CHANGELOG.tr.md).

Bu katalog, **efem360 YouTube Kontrol Paneli** projesinin ana kaynak havuzundan alınan **23 JavaScript dosyasını** açıklar. Ayrıca sağlanan beş dosya da aynı `sources/` klasöründe bulunur; bunların köken bilgisi [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md) içindedir. Kök arşivde dev.22 için eklenen iki bağımsız userscript ile toplam 30 JavaScript dosyası bulunur; sekiz ham girdi ayrıca `incoming/` altında korunur.

Her JavaScript dosyasının özgün userscript metadata başlığı korunmuştur. Başlıklar ve proje sahibi beyanları yazarlık veya lisans durumunun kesin kanıtı değildir. İncelemede belirlenen üçüncü taraf kökenleri [docs/LICENSING.tr.md](../docs/LICENSING.tr.md), [WebExtension bildirimlerinde](../THIRD-PARTY-NOTICES.md), [kaynak arşivi bildirimlerinde](THIRD-PARTY-NOTICES.md) ve [çözümlenmemiş köken listesinde](../docs/UNRESOLVED-SOURCES.tr.md) kayıtlıdır. Bu dosyalar referans girdileridir; WebExtension tarafından doğrudan yüklenmez.

## Ana kaynak envanteri

23 dosyalı ana havuz, bir Master Hub kaynak sürümü ve 22 özellik betiğinden oluşur.

| Dosya | Sürüm | Açıklama |
|---|---:|---|
| [efem360 Master-Hub.js](./efem360%20Master-Hub.js) | 2.2.0 | Master Hub kontrol paneli ve yedi yerleşik modülün kaynak sürümü. |
| [efem360 YouTube Abone Kanal Vurgulayıcı.js](./efem360%20YouTube%20Abone%20Kanal%20Vurgulay%C4%B1c%C4%B1.js) | 1.0.0 | Abone olunan kanalları kanal kimliği, kullanıcı adı ve kanal adına göre tanır ve bağlantıları vurgular. |
| [efem360 YouTube Abonelik Filtresi.js](./efem360%20YouTube%20Abonelik%20Filtresi.js) | 1.0.0 | Ana sayfa, izleme önerileri ve Keşfet akışını abone olunan kanallarla sınırlar. |
| [efem360 YouTube Canlı Sohbeti Varsayılan Olarak Gizle.js](./efem360%20YouTube%20Canl%C4%B1%20Sohbeti%20Varsay%C4%B1lan%20Olarak%20Gizle.js) | 1.0.0 | Canlı yayın sohbetini varsayılan olarak kapalı başlatır ve gezinme sırasında durumu korur. |
| [efem360 YouTube Hız Kontrol Paneli.js](./efem360%20YouTube%20H%C4%B1z%20Kontrol%20Paneli.js) | 1.0.0 | Oynatıcıya 0.5x adımlarla 5.0x'e kadar hız kontrolü ekler. |
| [efem360 YouTube Katıla Özel Videoları Gizle.js](./efem360%20YouTube%20Kat%C4%B1la%20%C3%96zel%20Videolar%C4%B1%20Gizle.js) | 1.0.0 | Katıl'a özel rozetli video kartlarını gizler. |
| [efem360 YouTube Kompakt İzleme Görünümü.js](./efem360%20YouTube%20Kompakt%20%C4%B0zleme%20G%C3%B6r%C3%BCn%C3%BCm%C3%BC.js) | 1.0.0 | İzleme sayfasındaki yan sütun küçük resimlerini küçültür ve başlık görünümünü düzenler. |
| [efem360 YouTube Music Kontrol Merkezi.js](./efem360%20YouTube%20Music%20Kontrol%20Merkezi.js) | 1.0.0 | YouTube Music için yüzen panel, temalar, otomatik duraklatma engeli, reklam atlama, ekolayzır, tekli tekrar ve önbellek özellikleri sunar. |
| [efem360 YouTube Otomatik Oynatmayı Kapat.js](./efem360%20YouTube%20Otomatik%20Oynatmay%C4%B1%20Kapat.js) | 1.0.0 | Oynatma listeleri, kanal tanıtımları, ana sayfa önizlemeleri ve Shorts otomatik oynatmasını kapatır. |
| [efem360 YouTube Otomatik Özetleyici.js](./efem360%20YouTube%20Otomatik%20%C3%96zetleyici.js) | 1.0.0 | İzleme sayfasındaki Soru/Ask panelini açar ve seçilen dilde özet istemi gönderir. |
| [efem360 YouTube Premium Logo.js](./efem360%20YouTube%20Premium%20Logo.js) | 1.0.0 | YouTube logosuna Premium tarzı görünüm uygular; Premium özellik veya abonelik sağlamaz. |
| [efem360 YouTube Yapay Zeka İçerik Filtresi.js](./efem360%20YouTube%20Yapay%20Zeka%20%C4%B0%C3%A7erik%20Filtresi.js) | 1.0.0 | Made with AI etiketine göre videoları/Shorts içeriklerini gizler, soluklaştırır veya filtreler. |
| [efem360 YouTube Yorumcu İsimlerini Göster.js](./efem360%20YouTube%20Yorumcu%20%C4%B0simlerini%20G%C3%B6ster.js) | 1.0.0 | Desteklenen YouTube yüzeylerinde @handle yerine kanal adını göstermeyi amaçlar. |
| [efem360 YouTube Akıllı Otomatik Beğeni.js](./efem360%20YouTube%20Ak%C4%B1ll%C4%B1%20Otomatik%20Be%C4%9Feni.js) | 1.0.0 | Belirlenen izlenme yüzdesinde videoyu beğenir; hedef yüzdesini işaretler ve istatistik/ayar paneli sunar. |
| [efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js](./efem360%20YouTube%20G%C3%B6kku%C5%9Fa%C4%9F%C4%B1%20Temas%C4%B1%20ve%20Animasyonlar.js) | 1.0.0 | Oynatıcı çubuğu, düğmeler, simgeler, beğeni alanları ve küçük resimler için renk geçişleri ve animasyonlu efektler uygular. |
| [efem360 YouTube Kullanıcı Engelleyici.js](./efem360%20YouTube%20Kullan%C4%B1c%C4%B1%20Engelleyici.js) | 1.0.0 | Kara listedeki kanalların video ve yorumlarını gizler; beyaz liste, Shorts gizleme ve duraklatma/filtreleme seçenekleri sunar. Harici GM4 polyfill yükler. |
| [efem360 YouTube Sekmeli Görünüm.js](./efem360%20YouTube%20Sekmeli%20G%C3%B6r%C3%BCn%C3%BCm.js) | 1.0.0 | Dosya adı sekmeli görünüm vaat etse de JavaScript gövdesi Yaş Sınırı Atlama kaynağıyla aynıdır; sekmeli arayüz işlevi doğrulanmamıştır. |
| [efem360 YouTube Yaş Sınırı Atlama.js](./efem360%20YouTube%20Ya%C5%9F%20S%C4%B1n%C4%B1r%C4%B1%20Atlama.js) | 1.0.0 | YouTube, mobil YouTube, YouTube Music ve gömülü oynatıcıdaki yaş/içerik kısıtlamalarını aşmayı hedefler. Üçüncü taraf proxy uç noktaları kullanır. |
| [efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js](./efem360%20YouTube%20Yorum%20S%C3%BCtunu%20ve%20Temizlik%20D%C3%BCzeni.js) | 1.0.0 | Geniş ekranlarda yorumları ayrı sütuna taşır; reklam alanları, kart ipuçları, topluluk gönderileri ve öneri filtreleri için düzenlemeler uygular. |

## Özgün userscript kurulumu

Bu dosyalar WebExtension paketi değil, orijinal userscript dosyalarıdır. Birini userscript olarak kurmak için:

1. İlgili JavaScript dosyasını açın.
2. GitHub'da **Raw** görünümüne geçin.
3. Tampermonkey yüklüyse metadata ve izin listesini inceleyin.
4. Yalnızca izinleri ve ağ erişimini kontrol ettikten sonra kurun.

Master Hub eklentisini kullanmak için bu arşiv dosyalarının Tampermonkey'e kurulması gerekmez. Eklentinin çalıştırdığı kod `src/` altındadır.

## Metadata ve güncelleme adresleri

Ana kaynak havuzuna son eklenen altı JavaScript dosyasının `@homepageURL`, `@supportURL`, `@updateURL` ve `@downloadURL` alanları depo konumlarına göre düzeltilmiştir. Diğer 13 dosya kapsamlı biçimde yeniden denetlenmemiştir. Herhangi bir kaynağı yayımlamadan önce metadata alanlarını kontrol edin.

- `@homepageURL`: Kaynak dosyanın GitHub blob sayfası.
- `@supportURL`: [Proje GitHub Issues](https://github.com/efem360/Tampermonkey-Scripts/issues).
- `@updateURL` ve `@downloadURL`: Kaynak dosyanın raw GitHub adresi.
- `@namespace`: `https://github.com/efem360`.

Dosya adı veya depo konumu değişirse dört URL alanı yeniden gözden geçirilmelidir.

## Önceki userscript projesinden tarihsel entegrasyon notları

Aşağıdaki bilgiler eski Tampermonkey-Scripts projesinin bağlamını açıklar; mevcut WebExtension taşıma durumunu **ifade etmez**:

- Önceki proje kökündeki Master Hub 2.3.3, altı yerleşik ve 13 entegre modül içeriyordu.
- Gökkuşağı Teması bu userscript sürümüne entegre edilmişti.
- Akıllı Otomatik Beğeni, yerleşik Otomatik Beğeni ile örtüşüyordu.
- Kullanıcı Engelleyici, yerleşik Karaliste ile örtüşüyor ve harici GM4 polyfill yüklüyordu.
- Sekmeli Görünüm ve Yaş Sınırı Atlama dosyalarının metadata başlıkları farklıdır ancak `// ==/UserScript==` sonrasındaki JavaScript gövdeleri birebir aynıdır. Sekmeli görünüm işlevi doğrulanmamıştır; bu kaynağı sekmeli arayüz olarak taşımıyorum.
- Yaş Sınırı Atlama üçüncü taraf proxy uç noktaları kullanıyordu.
- Yorum Sütunu ve Temizlik Düzeni, mevcut Yorumları Yana Taşı CSS'siyle örtüşüyordu.
- YouTube Music Kontrol Merkezi `music.youtube.com` alanını hedefliyordu.

Mevcut WebExtension taşıma durumu [docs/MODULES.md](../docs/MODULES.md) içinde tutulur. Lisans ve kaynak kökeni konuları ayrıca [docs/LICENSING.tr.md](../docs/LICENSING.tr.md) ve [docs/UNRESOLVED-SOURCES.tr.md](../docs/UNRESOLVED-SOURCES.tr.md) içinde izlenir.

## Teknik notlar

- Her betiğin `@match`, `@exclude`, `@run-at`, `@grant`, `@connect` ve `@require` değerleri kendi çalışma gereksinimine göre belirlenmiştir.
- YouTube arayüzü, DOM yapısı ve dahili API'leri değişebilir. Kaynak kodunun bulunması her sürümde uyumluluk garantisi değildir.
- Bu katalog kaynakların amaçlarını açıklar; tüm betiklerin canlı YouTube oturumunda uçtan uca test edildiği iddiası değildir.

## Proje bağlantıları

- **Depo:** [efem360/Tampermonkey-Scripts](https://github.com/efem360/Tampermonkey-Scripts)
- **Proje klasörü:** [efem360-YouTube-ControlPanel](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-YouTube-ControlPanel)
- **Sorun bildirimi:** [GitHub Issues](https://github.com/efem360/Tampermonkey-Scripts/issues)
- **Geliştirici:** [Kemal Kalender (@efem360)](https://github.com/efem360)

## 0.1.0-dev.8 ek kaynakları

| Dosya | İşlev |
|---|---|
| [efem360 YouTube Resim İçinde Resim Kontrolü.js](./efem360%20YouTube%20Resim%20%C4%B0%C3%A7inde%20Resim%20Kontrol%C3%BC.js) | PiP penceresini kapatır; video sekmede oynar. |
| [efem360 YouTube Dil Seçimi.js](./efem360%20YouTube%20Dil%20Se%C3%A7imi.js) | YouTube arayüz dilini seçer. |
| [efem360 YouTube Ülke Seçimi.js](./efem360%20YouTube%20%C3%9Clke%20Se%C3%A7imi.js) | YouTube bölgesini seçer. |
| [efem360 YouTube İzleyici Modu.js](./efem360%20YouTube%20%C4%B0zleyici%20Modu.js) | Oluştur/Yükle/Studio arayüz girişlerini gizler. |

Bu dört dosya kaynak arşivine eklendi. Çalışan WebExtension karşılıkları `src/modules/` altındadır. Arşivdeki userscript dosyaları eklenti tarafından doğrudan yüklenmez.

## dev.13 kaynak taşıma kaydı

`efem360 Master-Hub.js` v2.2.0 içindeki bağımsız işlevlerden Üst Barı Gizle, Shorts otomatik geçişi ve izlenme yüzdesinde otomatik beğeni ayrı WebExtension modülleri olarak yeniden uygulandı. Yorum gizleme ise kullanıcı talebiyle bağımsız CSS modülü olarak yazıldı. Kaynak arşivindeki Master Hub dosyaları değiştirilmedi. Taşıma ve lisans eşlemesi için [docs/MODULES.md](../docs/MODULES.md) ve [docs/LICENSING.md](../docs/LICENSING.md) kayıtlarını esas alıyorum.

## 0.1.0-dev.15 kaynak taşıma kaydı

`efem360 Master-Hub.js` v2.2.0 kaynağından çeşitli CSS davranışları yeniden uygulandı. Özgün dosyanın başlığı korunur ancak sahiplik/lisans kanıtı olarak kabul edilmez. Ayrıntılar için [özellik envanteri](../docs/MODULES.tr.md), [lisans kaydı](../docs/LICENSING.tr.md) ve [çözümlenmemiş köken listesine](../docs/UNRESOLVED-SOURCES.tr.md) bakın.

## dev.16 ve dev.17 kaynak aktarım notları

Master Hub kaynağındaki Otomatik Beğeni eşik işareti ve hata ayıklama kayıtları eklentiye aktarıldı. Shorts Otomatik Geçiş, kaynak yüzde HUD'ı ve eşik renklerini içeriyor. Abonelik kaynaklarına normalize kanal adı eşleşmesi ve DOM tabanlı otomatik tarama eklendi; InnerTube continuation sayfalaması, iframe yedeği, kesin doğrulanmış kayıt temizliği ve zamanlanmış senkronizasyon hâlâ eksik. Yorumları Yan Sütuna Taşı'ya ek kaynak temizleme seçicileri eklendi. Katıl rozeti algılayıcısı, yalnızca aria-hidden üst öğesi bulunduğu için rozeti yok saymayacak şekilde düzeltildi. Kalan kısmi işler için [özellik envanteri](../docs/MODULES.tr.md) ve [yol haritası](../docs/ROADMAP.tr.md) esas alınır.

## dev.17 uygulama notu

Abonelik Ayarları ayrı bir kontrol modülüdür; Abone Kanal Vurgulayıcı ve abonelik filtresi bu modül açık ve liste hazır olmadan etkinleşemez. Tarama mevcut kayıtları birleştirir, durdurulabilir ve UTF-8 TXT olarak dışa aktarılabilir; tam InnerTube/iframe senkronizasyonu değildir. Otomatik Beğeni arayüzünde Hata Ayıklama kaldırıldı, 1–99 eşik alanı ve aynı satırda sayaç/sıfırlama kullanılır. Yorum sütunu yanındaki öneriler ekran yüksekliğinde bağımsız kaydırılır. Akış reklam filtresi statement banner/mealbar tanıtımlarını gizler ve aktif reklamda etkin Skip düğmesine basar; atlanamayan reklamlar engellenmez. Shorts menü girişi de gizlenir. Ayrıntılar [özellik envanteri](../docs/MODULES.tr.md) ve [yol haritasında](../docs/ROADMAP.tr.md).

## dev.22 bağımsız teslimatlar

Beğenmeme sayısı ve yerel duvarkağıdı için bağımsız Tampermonkey betikleri kök dizine eklendi. Kullanıcı Engelleyici ve Sekmeli Görünümün mevcut kök betikleri korunur. Yaş Sınırı Atlama betiği, üçüncü taraf proxy'ye Google oturum/yetkilendirme başlıkları aktardığı için bağımsız teslimat olarak da üretilmedi.

## dev.41 kaynak eşlemesi açığı — Anti-Translate

PR #8 içinde `src/modules/anti-translate.js` WebExtension modülü bulunuyor. PR'ın değişen dosya listesinde buna karşılık gelen `sources/incoming/` özgün kaynak dosyası veya `sources/` kökünde bağımsız efem360 userscript'i görünmüyor. Kaynak dosya adı uydurulmamalı ve çift teslimat tamamlandı denmemeli. Özgün kaynak bulunup korunmalı veya istisna ve proje sahibi kararı açıkça belgelenmeli. Modülün beş varsayılan kapalı ayarı vardır: başlık, açıklama, bölümler, küçük resim ve ses.
