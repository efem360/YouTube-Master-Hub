# Canlı kabul ve regresyon matrisi

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](ACCEPTANCE.md)


[English](ACCEPTANCE.md) · [Türkçe](ACCEPTANCE.tr.md)

**Yayın sonrası durum, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; **Awaiting Review (inceleme bekliyor)**. [Herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) hâlâ 0.1.1 gösteriyor. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) 35 canlı kabul maddesi açık (0/35 işaretli).

**Önceki doğrulama kaydı, 29 Aralık 2026:** 0.1.2-dev.29 yerel dondurulmuş bütünleşik sürümünde 514/514 otomatik test ve iki tarayıcı derlemesi başarılıdır. Firefox 162.0.2'de geçici dev.28→dev.29 değiştirme ve temiz profil kurulumu, aynı eklenti kimliği, kayıtlı tercihler, sabitlenen modül ve fiziksel klavye kontrolleri geçti. Bu kayıt sırasında tam native Chrome kurulum kabulü ve 35 canlı YouTube maddesinin 34’ü açıktı. Güncel canlı kabul listesinde 35 madde açıktır. [Canlı kabul matrisi](ACCEPTANCE.tr.md) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ayrı izlenir.

Bu belge [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ile birlikte tutulur. Güncel açık liste **0/35 işaretli, 35 açık** durumundadır. Üst Barı Gizle için geçmiş iki tarayıcılı canlı kabul kanıtı korunur; güncel kutu tekrar açıktır ve yeniden kabul gerektirir. Açık madde, hiç test edilmediği anlamına gelmez. K: kontrollü gerçek tarayıcı motoru; E: gerçek geçici eklenti kurulumu/yerel düzenek; L: gerçek YouTube sayfasında sınırlı doğrulama; B: hedef veya erişim yok, başarısızlık veya başarı değil. K/E tam canlı kabul yerine geçmez. Oynatma, hesap ve ağ işlemleri yalnız açıkça izinli uygun ortamda yapılır; gerçek beğeni, oy, katkı veya yükleme bu testlerin kapsamı değildir.

Tarihsel kanıt, güncel işaret değil: **Üst Barı Gizle** canlı Chrome ve Firefox kabulü, fare/klavye, dar ekran ve geri alma geçti. [Chrome CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52439288722); Firefox 162.0.2. Güncel herkese açık kutu işaretli değildir.

## Açık canlı kabul maddeleri (35)

| No | #29 maddesi | Mevcut kanıt | Kalan canlı doğrulama |
|---:|---|---|---|
| 1 | Videonun Ayrı Pencerede Açılmasını Engelle | K/E: Yerel video, site düğmesi, head değişimi ve geri alma geçti. | Gerçek izleme sayfası ve tarayıcı menüsü, iki tarayıcı. |
| 2 | Shorts'ları Otomatik Geç | K: Yerel video bitişi, döngü, oynatıcı değişimi. | Gerçek Shorts bitişi, gezinme, klavye ve sonraki video. |
| 3 | İzlenme Yüzdesinde Otomatik Beğeni | K: Eşik, gösterge, kayıt hatası ve geri alma; gerçek beğeni gönderilmedi. | Gerçek oynatma/hesap koşulu; yalnız izinli etkileşimsiz doğrulama. |
| 4 | İzleme Alanı Gizle-Kaldır | K/E: Yorum/öneri, değişen kök ve stil sahipliği; önceki L kısmi. | Güncel iki tarayıcıda gerçek watch, SPA ve geri alma. |
| 5 | Topluluk Gönderilerini Gizle | K: Dev.28 iki motorda 18 karma bölüm; bağımsız medya korunur. | Gerçek ana sayfa/akış ve kanal Gönderiler sayfası. |
| 6 | YouTube Reklam Koruması | K: Ağ kuralı, temizleme ve geç yanıt güvenliği. | Normal gerçek oynatma ve reklamın bulunduğu örnek; gezinme/geri alma. |
| 7 | Abonelik Ayarları | K: Tarama, iptal, yerel TXT ve kayıt yaşam döngüsü. | İzinli hesabın gerçek abonelik listesi, kaydırma ve TXT. |
| 8 | Abone Olduğun Kanalları Belirginleştir | K: ID/kullanıcı adı, aynı ad, geç okuma ve kaldırılan kayıt. | Gerçek abonelikler, akış ve geç yüklenen kartlar. |
| 9 | Küçük Kenar Önerilenler | K: Geniş/dar layout; önceki gerçek Firefox L kısmi. | Güncel iki tarayıcı, gerçek öneriler, SPA ve geri alma. |
| 10 | Video, Yorumlar, Öneriler Konumunu Değiştir | K: Altı düzen/yerleşim ve dev.23 güncel yorum kimliği; önceki L kısmi. | Gerçek yorum/önerilerle altı düzen, ayrı kaydırma ve duyarlılık. |
| 11 | Sekmeli Görünüm | K: Üç sekme, yan yorumla etkileşim/kök yenilenmesi; önceki L kısmi. | Gerçek video değişimi, açıklama/yorum/öneri ve geri alma. |
| 12 | Duvarkağıdı Oluştur | E: Firefox yerel PNG, piksel, iki sekme, SPA/yenileme ve silme. | Gerçek sayfada güncel iki tarayıcıda aynı yaşam döngüsü. |
| 13 | Gökkuşağı Teması | E/K: Gerçek Firefox yerel hover, hareket azaltma ve stil temizliği. | Gerçek oynatıcı/progress, simgeler ve hareket azaltma. |
| 14 | YouTube Logo Değiştir | L: Dev.28 Firefox 162.0.2, 2013 logo ve 5 favicon birebir geri alma geçti. | Güncel Chrome, Premium/oturumlu görünüm ve iki tarayıcıda tam geri alma. |
| 15 | Katıl Düğmesini Gizle | K/E: Yerel gerçek iki sekme ve geri alma; önceki aramada öğe yok (B). | Gerçek kanalda ve izleme sayfasında görünür düğme. |
| 16 | Abone Olduklarının Avatarını Kare Yap | K: Yerel abonelik avatarı biçimi ve geri alma. | İzinli gerçek abonelikler ve ilgili avatarlar. |
| 17 | Kendi Avatarını Kare Yap | K: Yerel avatar ve geri alma. | İzinli oturumlu hesap avatarı ve geri alma. |
| 18 | Arama Sonuçlarındaki Avatarları Kare Yap | K/L: Önceki Firefox avatar örneği geçti; dev.28 gerçek aramada 13 kart, uygun görünür avatar yok (B). | Güncel gerçek uygun avatar, yeni arama ve SPA; iki tarayıcı. |
| 19 | Yorum Avatarlarını Kare Yap | K/L: Önceki örnek; dev.12 gerçek yorum iskeleti, metin yok (B). | Gerçek ilk ve sonradan yüklenen yorumlar ve geri alma. |
| 20 | Beğenmeme Düğmesini Gizle | K/E ve önceki L: Düğme gizleme/geri alma, iki sekme. | Güncel gerçek izleme, diğer eylemler korunmalı. |
| 21 | İndir Düğmesini Gizle | K/E: İki sekme, yerel görünür düğme/geri alma. | Gerçek görünür düğme ve menü; hedef yoksa B. |
| 22 | Sesli Arama Düğmesini Gizle | L: Dev.28 Firefox 40×40→0×0→40×40 native geri alma geçti. | Güncel Chrome ve iki tarayıcıda dar görünüm/geri alma; ses kaydı yok. |
| 23 | Eski Yükleme Simgesi | K: Dev.26 TR/EN gerçek hedef, ilgisiz düğmeler, shadow ve tema. | Gerçek Oluştur/Yükle düğmesi; yükleme eylemi yapılmadan. |
| 24 | Eski Yorum Görünümü | K: Dev.27 yorum bağlamı ve native geri alma; dev.12 L iskelet B. | Gerçek ilk ve sonradan yüklenen yorumlar, iki tarayıcı. |
| 25 | Eski YouTube Arayüzü | K: Seçili sayaç/yerleşim/taşınan kontrol regresyonları; tam 76 seçenek yok. | Tüm desteklenen ayarların tek tek kullanımı, geçiş ve modül çakışmaları. |
| 26 | İzleyici Modu | K: Dev.20 yerel creator/normal gezinme, klon ve geri alma. | İzinli üretici görünümü/Studio ile normal gezinme; sadece görünüm. |
| 27 | YouTube Dilini Değiştir | E/K: Dev.7 Firefox yerel sıra, hata/kurtarma; önceki L kısmi. | İzole gerçek sayfada iki tarayıcı tercih/yenileme/geri alma. |
| 28 | YouTube Ülkesini Değiştir | E/K: Dev.7 Firefox yerel sıra, hata/kurtarma; önceki L kısmi. | İzole gerçek sayfada ülke/yenileme/geri alma, dil tercihini koru. |
| 29 | Otomatik Çeviriyi Engelle | K: Dev.8/15 kök, sahiplik ve iki modülün başlık etkileşimi. | Gerçek çevrilen başlık, açıklama, bölüm, görsel ve dublajlı ses/manuel seçim. |
| 30 | SponsorBlock | K: Yerel atlama/Undo ve hata; kullanıcı çalıştığını bildirdi. | Gerçek segmentli oynatma ve gezinme; canlı katkı/oy yok. |
| 31 | DeArrow | K/E: Dev.2–29 kimlik, görünür piksel, gecikmeli kapak, geçici hata, başlık ve kayıt onayı. L: gerçek kapak hâlâ doğrulanmadı (#61). | Aynı gerçek geçerli kartın decoded görünür piksel değiştirmesi, iki tarayıcı ve farklı yüzeyler. |
| 32 | Chrome ve Firefox'ta temiz kurulum, araç çubuğu ve modül geçişleri | E: Dev.30 Firefox 162 geçici aynı sayısal değiştirme/temiz kurulum; gerçek [Chrome kurulum ve yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) geçti. Her iki tarayıcıda kurulum kanıtı var, canlı YouTube ayrı. | Güncel gerçek YouTube sayfasında araç çubuğu ve modül geçişleri; mağaza güncellemesi ayrı. |
| 33 | Çoklu sekmede eşitleme, yenileme, SPA ve temizleme | K/E: Gerçek yerel storage, gecikmiş/reddedilen kayıtlar, kök değişimi; dev.25/29. | Güncel iki gerçek YouTube sekmesinde senkronizasyon ve geri alma. |
| 34 | Gerçek sayfa performansı ve tarayıcı konsolu | K: Kontrollü ölçüm, observer kapsamı ve temizleme; tam canlı karşılaştırma yok. | Eş koşullarda home/watch/search/Shorts CPU/heap, uzun görevler, console ve cleanup. |
| 35 | Üst Barı Gizle | L: Geçmiş iki tarayıcılı kabul korunur. Dev.30 gerçek Firefox 162 masaüstü 1280×56: fare uzaklaşınca opacity 0, üstüne gelince 1, ayrılınca 0 geçti. 30 Tab ile üst bar odağına ulaşılamadı (B); dar görünüm ve final geri alma denenmedi. | Güncel iki tarayıcıda klavye, dar ekran, fare ve tam geri alma. Kısmi fare sonucu kutuyu kapatmaz. |

## İzlenen hata kayıtları

**Kapatılan özgün hatalar:** [#22](https://github.com/efem360/YouTube-Master-Hub/issues/22), [#23](https://github.com/efem360/YouTube-Master-Hub/issues/23), [#24](https://github.com/efem360/YouTube-Master-Hub/issues/24), [#25](https://github.com/efem360/YouTube-Master-Hub/issues/25), [#26](https://github.com/efem360/YouTube-Master-Hub/issues/26), [#27](https://github.com/efem360/YouTube-Master-Hub/issues/27), [#28](https://github.com/efem360/YouTube-Master-Hub/issues/28). PR [#30](https://github.com/efem360/YouTube-Master-Hub/pull/30) ve [#31](https://github.com/efem360/YouTube-Master-Hub/pull/31) birleştirildi; yedi yerel özgün regresyon yeniden sınandı ve dev.28 odaklı 63/63 test geçti. Bu, #29'un canlı maddelerini kapatmaz.

**Açık saha sorunu:** [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) DeArrow görünür kapağın aralıklı değişmemesi. Gerçek geçerli örnekte kesin neden ve piksel değişimi henüz doğrulanmadı.

**Kapatıldı, dev.29:** [#62](https://github.com/efem360/YouTube-Master-Hub/issues/62) gecikmiş/reddedilen kapak tercih kaydı; dev.30 PR93 ve yayımlanan ön sürümle birleştirildi ve tamamlandı.

**Kapatıldı, dev.30:** [#91](https://github.com/efem360/YouTube-Master-Hub/issues/91) kart başlığı doğal öğe kimliği, HTML, geç yükleme, kopyalama ve değiştirme; bağımsız kontrollü iki motor ve yerel Firefox kurulum testi geçti. [#92](https://github.com/efem360/YouTube-Master-Hub/issues/92) aynı sayısal Chrome manuel değiştirme politikası; politika testleri ve [gerçek Chrome kurulum CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) geçti. PR93 main'e birleştirildi, ön sürüm yayımlandı. #61 gerçek kapak sorunu açık.

**Kapatılan, dev.1–28'de doğrulanan ve dev.30 ile main'e birleştirilen kayıtlar (#63–90):**

- [#63](https://github.com/efem360/YouTube-Master-Hub/issues/63), [#64](https://github.com/efem360/YouTube-Master-Hub/issues/64), [#65](https://github.com/efem360/YouTube-Master-Hub/issues/65), [#66](https://github.com/efem360/YouTube-Master-Hub/issues/66) — DeArrow ve Anti-Translate.
- [#67](https://github.com/efem360/YouTube-Master-Hub/issues/67), [#68](https://github.com/efem360/YouTube-Master-Hub/issues/68), [#69](https://github.com/efem360/YouTube-Master-Hub/issues/69), [#70](https://github.com/efem360/YouTube-Master-Hub/issues/70), [#71](https://github.com/efem360/YouTube-Master-Hub/issues/71) — Karaliste, Shorts filtresi, abonelik, sayaç ve hız.
- [#72](https://github.com/efem360/YouTube-Master-Hub/issues/72), [#73](https://github.com/efem360/YouTube-Master-Hub/issues/73), [#74](https://github.com/efem360/YouTube-Master-Hub/issues/74), [#75](https://github.com/efem360/YouTube-Master-Hub/issues/75), [#76](https://github.com/efem360/YouTube-Master-Hub/issues/76), [#77](https://github.com/efem360/YouTube-Master-Hub/issues/77) — Dil/bölge, eski arayüz, yorum düzeni, simge ve topluluk.
- [#78](https://github.com/efem360/YouTube-Master-Hub/issues/78), [#79](https://github.com/efem360/YouTube-Master-Hub/issues/79), [#80](https://github.com/efem360/YouTube-Master-Hub/issues/80), [#81](https://github.com/efem360/YouTube-Master-Hub/issues/81), [#82](https://github.com/efem360/YouTube-Master-Hub/issues/82), [#83](https://github.com/efem360/YouTube-Master-Hub/issues/83) — Otomatik oynatma, stiller, eşik, İzleyici Modu, sohbet ve üyelik.
- [#84](https://github.com/efem360/YouTube-Master-Hub/issues/84), [#85](https://github.com/efem360/YouTube-Master-Hub/issues/85), [#86](https://github.com/efem360/YouTube-Master-Hub/issues/86), [#87](https://github.com/efem360/YouTube-Master-Hub/issues/87), [#88](https://github.com/efem360/YouTube-Master-Hub/issues/88), [#89](https://github.com/efem360/YouTube-Master-Hub/issues/89), [#90](https://github.com/efem360/YouTube-Master-Hub/issues/90) — Shorts geçişi, logo, araç çubuğu, katkı formu ve panel.

#82 ertelenmiş/kayıtlı olmayan sohbet kaynak modülüne ilişkindir. #87 yalnız temsili katkı işlemiyle sınandı. Kayıtlar dar kapsamlı kod düzeltmesi ve doğrulama sonucuyla kapatıldı; tüm özelliklerin canlı kullanımda doğrulandığı anlamına gelmez. #62–92 için 31, #22–28 için 7 olmak üzere 38 dar hata kaydı tamamlandı. Güncel GitHub açık hata/takip kayıtları yalnız #61 ve #29.

## Yayın durumu

[GitHub ön sürümü v0.1.2-dev.30](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı. Önceki v0.1.2 değerlendirme yayını, etiketi ve paketleri değişmedi. Sayısal Firefox 0.1.2 Mozilla'ya gönderildi (sürüm kaydı 6950611, inceleme bekliyor); [public mağaza](https://addons.mozilla.org/addon/youtube-master-hub/) hâlâ 0.1.1. Kararlı yayın veya mağaza onayı iddia edilmez. Güncel main belgeleri yayın sonrası durumu kaydeder; yayımlanan kaynak arşivi ve etiket değişmeden kalır.
