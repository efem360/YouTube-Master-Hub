# Kaynak Arşivi

> **Proje kapsamı ve durum notu (2026-12-06):** Bu klasör yalnızca YouTube Master Hub tarayıcı eklentisinin kaynak karşılaştırması ve aktarım takibi için korunan referans arşividir. İçindeki JavaScript dosyaları bağımsız Tampermonkey çıktısı değildir ve eklenti tarafından userscript olarak çalıştırılmaz. Dört betiği ayrı Tampermonkey projesine entegre etme şeklindeki eski talep kapatılmıştır. Kaynak dosyasının arşivde bulunması, davranışın eklentiye aktarıldığı anlamına gelmez. Güncel aktarım/kabul durumu için [Özellik Envanteri](../docs/MODULES.tr.md) ve [Yol Haritası](../docs/ROADMAP.tr.md) esas alınmalıdır. Güncel sürüm dev.21; PR #5 açık. Son kullanıcı testinde toolbar ikonları, yedek farkı işaretleri ve Diğer kontrollerinin sekme yerleşimi başarısızdır.


Bu klasör, YouTube Master Hub için değerlendirilen özgün userscript referanslarını içerir. Bu dizinde doğrudan bulunan toplam 28 JavaScript dosyası vardır.

## Kaynak grupları

- **Ana kaynak havuzu:** 23 JavaScript dosyası. [SOURCE-CATALOG.md](SOURCE-CATALOG.md) ve [SOURCE-CATALOG.tr.md](SOURCE-CATALOG.tr.md) dosyalarına bakın.
- **Ek kaynak girdileri:** ayrıca sağlanan beş JavaScript dosyası. Köken bilgileri [ADDITIONAL-SOURCES.tr.md](ADDITIONAL-SOURCES.tr.md) ve [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md) içinde tutulur.

## Kullanım

Bu dosyalar özgün userscript referanslarıdır; eklenti bunları doğrudan yüklemez veya çalıştırmaz. Tarayıcı eklentisinin kodu src/ altındadır. Bir özellik aktarılırken davranışı ve alt işlevleri eşleştirilir, bağımsız bir WebExtension modülü geliştirilir ve arşivdeki kaynak değiştirilmeden korunur.

## Bütünlük ve sahiplik

Proje sahibi kaynak/çalışmanın kendisine ait olduğunu ve arşivdeki lisans başlıklarının hayali olarak girildiğini belirtmiştir. Bu nedenle lisans metadata'sı aktarım engeli değildir. Bu ifade proje sahibinin beyanı olarak kaydedilmiştir; bağımsız hukuki doğrulama değildir. Harici bağımlılıklar, ağ istekleri, proxy'ler, depolama davranışı, gizlilik, güvenlik ve YouTube uyumluluğu teknik olarak incelenmeye devam eder.

## dev.15, dev.16 ve dev.17 aktarım notları

dev.15 dört bağımsız modül ekledi: Shorts Kartlarını Gizle, Yorumları Yan Sütuna Taşı, Topluluk Gönderilerini Gizle ve Akış Reklamlarını Gizle. dev.16 Otomatik Beğeni eşik işaretini ve hata ayıklama seçeneğini, Shorts yüzde HUD'ını, normalize abonelik adı eşleşmesini ve DOM taramasını, ek yorum temizliği seçicilerini ve Katıl rozeti algılama düzeltmesini ekledi. Proje sahibi dev.16 testinde panel açma/kapatma veya görsel kullanım sorunu bildirmedi; olumsuz bildirim almayan yeni işlevler çalışıyor kabul edildi. dev.17 bu geri bildirim üzerine Abonelik Ayarları modülünü, tarama/durdurma/TXT indirme kontrollerini, bağımlı modül kilidini, kompakt Otomatik Beğeni düzenini, bağımsız kaydırılan öneri sütununu, Premium tanıtım temizliğini, atlanabilir reklamda Skip tıklamasını ve Shorts menü girişini gizlemeyi ekler. Atlanamayan video reklamları engellenmez. Kalan işlerin tamamı [özellik envanteri](../docs/MODULES.tr.md) ve [yol haritası](../docs/ROADMAP.tr.md) içinde izlenir.
