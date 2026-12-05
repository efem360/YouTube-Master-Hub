# YouTube Master Hub

Chrome ve Firefox (Manifest V3) için geliştirilen kompakt ve modüler YouTube tarayıcı eklentisi.

> **Güncel geliştirme sürümü: 0.1.0-dev.21.** Kod, [#5 numaralı açık ve birleştirilmemiş PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) içindeki `fix/dev20-stability` dalındadır. Otomatik doğrulama başarılıdır (77/77 test; Chrome ve Firefox derlemeleri). İki ZIP paketi de incelenmiştir. Bu sonuç, canlı tarayıcı kabul testlerinin geçtiği anlamına gelmez.

## Projenin amacı ve kapsamı

YouTube Master Hub, YouTube arayüzü ve kullanımına yönelik bağımsız özellikleri tek bir tarayıcı eklentisinde birleştirir. Özellikler ayrı ayrı yönetilir ve varsayılan olarak kapalıdır. Modüller kapatıldığında kendi listener, observer, stil, timer ve DOM değişikliklerini temizlemelidir.

Bu depo bir **tarayıcı eklentisi projesidir**. Bağımsız Tampermonkey betikleri üretmez veya sürdürmez. `sources/` klasörü, kaynak-kod karşılaştırması ve eklentiye aktarım takibi için korunan referans arşividir; buradaki dosyalar eklenti tarafından userscript olarak enjekte edilmez veya çalıştırılmaz.

## Mevcut özellik grupları

- Kompakt kontrol paneli, Ctrl+Alt+Y kısayolu, araç çubuğu erişimi, arama, kategoriler, sabitlenen modüller ve sekme bazlı panel görünürlüğü.
- Hub aktif/pasif kontrolü, modül yaşam döngüsü yönetimi ve tarayıcı yerel ayarları.
- Oynatma hızı, abonelik ayarları ve abonelik verisine bağlı özellikler.
- Katıl'a özel içerik filtresi, Shorts, yorum, üst bar, topluluk gönderileri ve akış tanıtımları gibi YouTube görünüm/içerik kontrolleri.
- Resim İçinde Resim kontrolü, YouTube arayüz dili ve bölge tercihleri, İzleyici Modu.
- Belirlenen izlenme yüzdesinde otomatik beğeni.
- Video, yorum ve öneriler için altı görsel izleme yerleşimi.
- JSON ayar yedekleme ve geri yükleme.
- Modül durumu, modül ayarları ve seçili ortak panel tercihlerinin sekmeler arasında eşitlenmesi.

Kesin uygulama ve kabul durumu için [Özellik Envanteri](docs/MODULES.tr.md) belgesine bakın. Bir özelliğin panelde listelenmesi, kaynak davranışının veya YouTube sayfa türlerinin tamamının eksiksiz uygulandığını tek başına kanıtlamaz.

## dev.21 doğrulama ve kullanıcı kabulü

### Otomatik doğrulama

- GitHub Actions [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) başarılı.
- `npm run check` ve 77/77 otomatik test başarılı.
- Chrome ve Firefox paketleri üretildi.
- Chrome artifact [15954728526](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954728526), SHA-256: `5b1cb3128ef760181f4ba983de7004dc541ee61b3e8fc8f348d0e2466fa01285`.
- Firefox artifact [15954991346](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954991346), SHA-256: `db2db0b8afdeb35691a4329711cce4422960e3612b41d5854d418c6df6abb84b`.
- İki ZIP de incelendi: her birinde 51 dosya ve 21 PNG ikon var; manifest ikon yolları mevcut ve yedi ikon boyutunun tamamı pakette bulunuyor.

### Son canlı test geri bildirimi

Proje sahibi dev.21 paketini test ederek şu sonuçları bildirdi:

- **Başarılı:** Sekmeler arası modül ve ayar senkronizasyonu. Sekme açılışı veya bilgisayar performansına bağlı gecikme olabiliyor.
- **Başarılı:** Diğer sekmesindeki üç bağımsız bölüm artık ortak kart/balon içinde değil.
- **Başarılı:** Altı görsel izleme yerleşimi önizlemesi.
- **Başarısız:** Araç çubuğu ikonları panel açık/kapalı/pasif durumlarına doğru tepki vermiyor; kullanıcı ikonların çalışmadığını bildirdi.
- **Başarısız:** Eski yedek içe aktarıldığında daha yeni özellik/ayarları gösteren kırmızı işaretler görünmedi.
- **Yerleşim hatası:** Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe Aktar kontrolleri Özellikler alanında da görünüyordu; yalnızca Diğer sekmesinde bulunmalılar.

Bu sorunlar açık durumdadır. Otomatik test ve paket incelemesi, kullanıcının canlı testte bildirdiği başarısızlıkları geçersiz kılmaz. Hatalar düzeltilip Chrome/Firefox kabulü kaydedilmeden PR #5 birleştirilmemelidir.

## Yapılacak işler

1. Araç çubuğu ikonlarının durum eşitlemesini düzeltmek ve üç durumu sekme bazında doğrulamak.
2. İçe aktarma farkı işaretlerini düzeltmek; eski/yeni yedek, ilk panel açılışı, kapatma ve yenileme senaryolarını test etmek.
3. Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe Aktar kontrollerinin Özellikler bölümündeki tekrarlarını kaldırmak; yalnızca Diğer sekmesinde tutmak.
4. [Özellik Envanteri](docs/MODULES.tr.md) belgesinde listelenen kısmi kaynak aktarımlarını tamamlamak.
5. Henüz aktarılmamış eklenti özelliklerini [Yol Haritası](docs/ROADMAP.tr.md) sırasıyla ele almak.
6. Yükseltme ve kalıcılık testleri dahil Chrome ve Firefox canlı kabulünü tamamlamak.

Bağımsız Tampermonkey projesine dört betik entegre etme şeklindeki eski talep artık geçerli değildir; bu deponun kapsamına veya yapılacaklar listesine dahil değildir. Bağımsız Tampermonkey çıktısı planlanmamaktadır.

## Depo yapısı

- `src/`: Çalışan tarayıcı eklentisi kodu.
- `sources/`: Korunan JavaScript referans arşivi.
- `tests/`: Otomatik testler.
- `docs/`: Mimari, geliştirme, özellik envanteri, yol haritası ve yayın belgeleri.
- `scripts/`: Kontrol ve derleme betikleri.
- `manifest.chrome.json` / `manifest.firefox.json`: Tarayıcı yapılandırmaları.

Kaynak arşivinde 28 JavaScript dosyası bulunur (23 ana havuz dosyası ve beş ek girdi). Dosya sayısı özellik sayısı değildir; tek kaynak birden fazla kullanıcıya dönük davranış içerebilir. Kaynağın korunması ile eklentiye aktarılması ayrı durumlar olarak izlenir.

## Derleme ve test

Node.js 20 veya üzeri gerekir.

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

CI başarısı yalnızca ilgili iş akışında kaydedilen kontrollerin ve derlemelerin geçtiğini kanıtlar. YouTube'un değişebilen DOM/API yapısında veya gerçek tarayıcıda çalışma davranışını tek başına kanıtlamaz.

## Belgeler

- [Mimari](docs/ARCHITECTURE.tr.md)
- [Geliştirme ve test](docs/DEVELOPMENT.tr.md)
- [Özellik envanteri ve aktarım durumu](docs/MODULES.tr.md)
- [Yol haritası](docs/ROADMAP.tr.md)
- [Sürümleme ve yayın](docs/RELEASE.tr.md)
- [Lisans ve sahiplik notları](docs/LICENSING.tr.md)
- [Kaynak arşivi rehberi](sources/README.tr.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)
- [Ek kaynak girdileri](sources/ADDITIONAL-SOURCES.tr.md)
