# Kaynak Arşivi

Bu klasör, YouTube Master Hub için değerlendirilen özgün userscript referanslarını içerir. Bu dizinde doğrudan bulunan toplam 28 JavaScript dosyası vardır.

## Kaynak grupları

- **Ana kaynak havuzu:** 23 JavaScript dosyası. [SOURCE-CATALOG.md](SOURCE-CATALOG.md) ve [SOURCE-CATALOG.tr.md](SOURCE-CATALOG.tr.md) dosyalarına bakın.
- **Ek kaynak girdileri:** ayrıca sağlanan beş JavaScript dosyası. Köken bilgileri [ADDITIONAL-SOURCES.tr.md](ADDITIONAL-SOURCES.tr.md) ve [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md) içinde tutulur.

## Kullanım

Bu dosyalar özgün userscript referanslarıdır; eklenti bunları doğrudan yüklemez veya çalıştırmaz. Tarayıcı eklentisinin kodu src/ altındadır. Bir özellik aktarılırken davranışı ve alt işlevleri eşleştirilir, bağımsız bir WebExtension modülü geliştirilir ve arşivdeki kaynak değiştirilmeden korunur.

## Bütünlük ve sahiplik

Proje sahibi kaynak/çalışmanın kendisine ait olduğunu ve arşivdeki lisans başlıklarının hayali olarak girildiğini belirtmiştir. Bu nedenle lisans metadata'sı aktarım engeli değildir. Bu ifade proje sahibinin beyanı olarak kaydedilmiştir; bağımsız hukuki doğrulama değildir. Harici bağımlılıklar, ağ istekleri, proxy'ler, depolama davranışı, gizlilik, güvenlik ve YouTube uyumluluğu teknik olarak incelenmeye devam eder.

## dev.15 ve dev.16 aktarım notları

dev.15 dört bağımsız modül ekledi: Shorts Kartlarını Gizle, Yorumları Yan Sütuna Taşı, Topluluk Gönderilerini Gizle ve Akış Reklamlarını Gizle. dev.16 Otomatik Beğeni eşik işareti/hata ayıklama seçeneğini, Shorts yüzde HUD'ını, normalize abonelik adı eşleşmesini ve DOM taramasını, ek yorum temizliği seçicilerini ve Katıl rozeti algılama düzeltmesini ekler. Kalan işlerin tamamı [özellik envanteri](../docs/MODULES.tr.md) ve [yol haritası](../docs/ROADMAP.tr.md) içinde izlenir.
