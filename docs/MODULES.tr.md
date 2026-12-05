# Özellik Envanteri ve Kaynak Aktarım Durumu

## Durum tanımları

- **Entegre:** Kaynaktaki davranış uygulanmıştır.
- **Kısmi:** Kullanıcıya dönük bir veya daha fazla kaynak alt işlevi eksiktir.
- **Proje sahibi tarafından canlı kabul edildi:** Proje sahibi sürümü test etmiş ve listelenen yeni davranışta hata bildirmemiştir.
- **CI bekliyor:** Güncel kaynak değişikliği otomatik kontrollerden ve paketlemeden henüz geçmemiştir.
- **Entegre edilmedi:** Aktif panel uygulaması yoktur.
- **Kaynak uyuşmazlığı:** Dosya adı, JavaScript gövdesinde bulunmayan bir davranışı tarif etmektedir.

## Sahiplik ve aktarım politikası

Proje sahibi kaynak/çalışmanın kendisine ait olduğunu ve arşivdeki lisans başlıklarını hayali olarak girdiğini belirtmiştir. Lisans etiketleri özellikleri dışarıda bırakma, erteleme veya sıralarını değiştirme gerekçesi değildir. Harici istekler, YouTube dahili API'leri, proxy'ler, depolama, gizlilik, güvenlik, güvenilirlik ve performans teknik olarak incelenmeye devam eder.

## Mevcut panel envanteri — dev.19

Panelde 20 kayıtlı özellik bulunuyor:

| Panel özelliği | Kaynak / köken | Mevcut durum |
|---|---|---|
| Oynatma Hızı | efem360 oynatma hızı kaynağı | Entegre |
| Abonelik Ayarları | Abonelik kontrol kaynakları ve dev.17 paneli | Yeni merkezi kontrol; DOM tarama, durdurma ve TXT dışa aktarma var; API/iframe senkronizasyonu kısmi |
| Abone Kanal Vurgulayıcı | abonelik vurgulayıcı/kontrol varyantları | Kısmi: Abonelik Ayarları'na bağlı; tam API/iframe eşitleme, güvenli kesin kayıt temizliği, zamanlanmış eşitleme ve eski kimlikler eksik |
| Yalnızca Abone Olunan Kanallar | abonelik filtre varyantları | Kısmi: Abonelik Ayarları'na bağlı; payload çıkarımı, tam transliterasyon, video ID indeksi ve kalan sayfa kapsamı eksik |
| Katıl'a Özel Videoları Gizle | üyelik filtresi kaynağı | dev.16 düzeltmesi kullanıcı tarafından olumsuz bildirilmedi; kaynak karşılaştırması ve tüm düzen/dil kapsamı sürüyor |
| Küçük Kenar Önerilenler | kompakt izleme kaynağı | Mevcut CSS davranışı; dev.17'de adı değiştirildi |
| Premium Tarzı Logo | Premium logo kaynağı | Entegre |
| Gökkuşağı Teması | gökkuşağı tema kaynağı | Entegre |
| Resim İçinde Resmi Engelle | PiP kaynağı | Entegre |
| YouTube Dilini Değiştir | dil kaynağı | Entegre |
| YouTube Bölgesini Değiştir | bölge kaynağı | Entegre |
| İzleyici Modu | izleyici modu kaynağı | Entegre |
| Yorumları Gizle | kullanıcı talebiyle yazılan modül | Entegre |
| Üst Barı Gizle | Master Hub kaynağı | Entegre |
| Shorts'ları Otomatik Geç | Master Hub kaynağı | dev.16 HUD davranışı kullanıcı tarafından kabul edildi; kalan kaynak karşılaştırması ve dev.17 regresyon testi sürüyor |
| İzlenme Yüzdesinde Otomatik Beğeni | Master Hub kaynağı | dev.16 eşik işareti kullanıcı tarafından kabul edildi; dev.17'de kompakt 1–99 sayaç/sıfırlama düzeni ve hata ayıklamanın kaldırılması |
| Shorts İçeriklerini Gizle | Master Hub kaynağı | Akış kartlarına ek olarak dev.17'de sol/mini menü Shorts girişi de gizlenir; canlı kabul bekliyor |
| Yorumları Video Yanına Taşı | Master Hub ve yorum temizliği kaynakları | dev.17'de bağımsız kaydırma ve ekran yüksekliği sınırı eklendi; responsive/kaynak karşılaştırması ve canlı kabul bekliyor |
| Topluluk Gönderilerini Gizle | Master Hub kaynağı | Mevcut uygulama; dev.16 geri bildiriminde sorun bildirilmedi |
| Akış Reklamlarını Gizle | Master Hub kaynağı ve kullanıcının verdiği seçiciler | Statement banner ve mealbar tanıtımları gizlenir; atlanabilir oynatıcı reklamlarında Atla'ya otomatik basılır; atlanamayan video reklamları engellenmez |

## dev.19 panel ve yedekleme davranışı

- Aktif/pasif düğmesi panel başlığındadır; **Ⅱ** aktif Hub'ı pasifleştirir, **▶** pasif Hub'ı yeniden etkinleştirir.
- Pasif durumda modüller durdurulur ancak panel erişilebilir kalır. Panel gövdesindeki ayarlar ve modül anahtarları etkileşime kapatılır.
- Araç çubuğu simgesi panel görünürlüğüne ve aktif/pasif durumuna göre **Panel Açık**, **Panel Kapalı** veya **Panel Pasif** görselini gösterir. Araç çubuğu tıklaması yalnızca paneli açar/kapatır.
- Yorumları Video Yanına Taşı modülü, yorum/video/öneri sütunlarını altı farklı sırada yerleştirebilir. Sütunlar CSS Grid ile ayrılır; video oynatıcı ve kontrol çubuğu yan sütunlarla çakışmamalıdır.
- Diğer sekmesinde Hızlı Erişim, Ortak API anahtarı ve Ayarları İçe-Dışa Aktar bulunur.
- JSON yedeği uzantının yerel depolamasındaki ayarları ve verileri içerir. Ortak API anahtarı da dahil olabileceğinden yedek dosyası gizli tutulmalıdır.
- İçe aktarma mevcut yerel ayarların tamamını değiştirir ve sekmeyi yeniler. Dosya uygulama sürümünü taşır; eski yedeklerde bulunmayan yeni modüller kapalı kalır ve sürümden sonra eklenen modül/ayarlar kırmızı işaretle gösterilir.

## Abonelik Ayarları sözleşmesi

- Abonelik verisini kullanan hiçbir modül, **Abonelik Ayarları** etkinleştirilmeden açılamaz.
- **Abone Kanal Vurgulayıcı** veya **Yalnızca Abone Olunan Kanallar**, doğrulanmış ve boş olmayan yerel abonelik listesi hazır olmadan etkinleştirilemez.
- Tarama, durdurma, Abonelikler sayfasını açma ve TXT dışa aktarma işlemleri Abonelik Ayarları bölümüne aittir.
- Abonelik Ayarları kapatıldığında ona bağlı modüller otomatik kapatılır.
- DOM taraması kayıtları birleştirir, mevcut kayıtları silmez. TXT dışa aktarımı mevcutsa kanal adı, handle ve kanal ID içerir.
- Mevcut DOM taraması kaynakta bulunan tam senkronizasyonun eşdeğeri değildir.

## 1. Faz — açık kalan kısmi aktarımlar

Aşağıdaki işler tamamlanmadan hiç aktarılmamış özelliklere başlanmayacak.

### Abonelik kontrolü ve senkronizasyon
- InnerTube browse continuation sayfalaması ve tüm abonelikleri alma.
- API yetkilendirme/başlık oluşturma ve istek yedeği.
- Iframe yedeği.
- Abonelikten çıktığı kesin doğrulanan kanalları güvenli biçimde silme.
- Altı saatlik tam eşitleme ve saatlik durum kontrolleri.
- Geçerli kanal abonelik durumunu izleme.
- Kayıtlı kanal listesi, sıfırlama/yeniden eşitleme, ilerleme/başlık bildirimi ve sürüm güncelleme bildirimi.
- Eski /c/ ve /user/ kanal kimlikleri.
- Tam ID/handle/ad eşleşmesi ve transliterasyon.
- Browse/InnerTube payload çıkarımı, izleme sayfası verisi ve abone olunan video ID indeksi.
- Continuation destekli toplama ve tüm sayfa kapsamı.

### Gelişmiş yalnızca abonelik filtresi
- Tam payload çıkarımı ve video ID indeksleme.
- Tam transliterasyon/normalizasyon varyantları.
- Kaynaktaki tüm sayfa türleri ve filtre kontrolleri.
- Bilinmeyen/eşleşmesi belirsiz kartlar görünür kalmalı.

### Katıl'a özel filtre
- Kaynaktaki tüm davranışları karşılaştır; ana sayfa, arama, izleme önerileri, oynatma listeleri, Shorts, masaüstü/mobil, yerelleştirme, dinamik güncelleme ve geri yüklemeyi doğrula.

### Yorumları video yanına taşıma
- Kaynaktaki tüm seçicileri ve responsive kuralları karşılaştır.
- Video, yorum ve öneri boyutlarını; bağımsız fare tekerleği kaydırmasını; dar ekran geri dönüşünü ve kapatma temizliğini doğrula.

### Otomatik Beğeni / Shorts Otomatik Geçiş
- 1–99 eşiği, işaret, video başına tek işlem, toplam sayaç ve sıfırlamayı doğrula.
- HUD konumu, yüzde, renkler, gecikme, SPA gezinmesi ve temizliği doğrula.
- Hata Ayıklama kontrolü bilinçli olarak kaldırıldı.

### Akış Reklamlarını Gizle / Shorts gizleme
- Statement banner, mealbar penceresi ve akış renderer'larını doğrula.
- Otomatik Atla yalnızca reklam aktif ve düğme etkin olduğunda tıklamalı.
- Atlanamayan video öncesi reklamlar mevcut modülün garanti edebildiği kapsam dışındadır. Güvenilir ağ engelleme ayrı DNR tasarımı gerektirir ve video oynatımını bozabilir.
- Shorts kartları/rafları ve sol/mini menü girişi masaüstü/mobilde doğrulanmalı.

## 2. Faz — henüz aktarılmamış kaynak özellikleri, kesin sıra

1. Karaliste / beyazliste yöneticisi.
2. Return YouTube Dislike.
3. Otomatik Oynatmayı Kapat.
4. Canlı Sohbeti Varsayılan Olarak Gizle.
5. Yapay Zeka İçerik Filtresi.
6. Otomatik Özet / Ask otomasyonu.
7. YouTube Music Kontrol Merkezi.
8. Yorumcu Kanal Adları.
9. Yaş Sınırı Atlama (proxy/ağ gizliliği ve güvenilirlik incelemesinden sonra).
10. Sekmeli İzleme Görünümü; arşivdeki dosyanın gövdesi şu anda Yaş Sınırı Atlama JavaScript gövdesiyle aynıdır.

Örtüşen kaynak varyantları paralel özellik olarak çoğaltılmayacak, tek uygulamada birleştirilecek.

## Nihai tamamlanma ölçütü

Proje ancak gerçek kaynak özelliklerinin ve alt işlevlerinin tamamı uygulanıp kaynakla eşleştirildiğinde, test edilip Chrome ve Firefox'ta kabul edildiğinde tamamlanır. 1. Fazda kısmi veya 2. Fazda hiç aktarılmamış özellik kalmamalıdır. Tek başına CI başarısı kabul testi değildir.
