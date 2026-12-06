# YouTube Master Hub

Chrome ve Firefox (Manifest V3) için geliştirilen kompakt ve modüler YouTube tarayıcı eklentisi.

> **Güncel geliştirme durumu (2026-12-06):** `0.1.0-dev.24`, `fix/dev24-stability` dalında. [#5 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) `main` dalına açık ve henüz birleştirilmedi. [47601885623 numaralı CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199) `npm run check`, 103/103 test ve Chrome/Firefox derlemelerini geçti. Chrome artifact [15967243831](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15966927813), Firefox artifact [15967378412](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15967117786). Canlı YouTube kabulü ve CPU profili hâlâ yapılmadı. [47596982810 numaralı CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) `npm run check`, 101/101 test ve Chrome/Firefox derlemelerini geçti. Chrome artifact [15964599867](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964599867), Firefox artifact [15964879408](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964879408). Bu sonuç canlı YouTube kabul testi veya ölçülmüş CPU kazanımı değildir. Son kullanıcı bildirimindeki performans, Karaliste ve klavye sorunları için artımlı DOM taraması, depolama senkronizasyonu ve panel klavye izolasyonu düzeltmeleri eklendi. Yaş Sınırı Atlama kaynağı üçüncü taraf proxy'ye Google oturum/yetkilendirme başlıkları aktardığı için kapsam dışında.

## dev.24 kararlılık turu

- Kullanıcı kabul testinde görülen Karaliste CSS hatası düzeltildi; UC kanal ID'si eşleşmesi ve geç yüklenen href/kimlik değişiklikleri eklendi.
- Abonelik filtreleri ve vurgulayıcı, mutation callback'lerinde ilgili eklenen kart/link'leri işler; her değişiklikte tam sayfa taraması yapmaz.
- Premium logo aynı SVG yeniden kullanıldığında tekrar uygulanır; canlı sohbetin kullanıcı tarafından seçilen açık/kapalı durumu SPA geçişlerinde korunur.
- Klavye izolasyonu YouTube sayfa dinleyicilerinden önce çalışan yakalama katmanına taşındı; manifestler `document_start` kullanıyor.
- Harici proje araştırması ve sonraki mimari işler [araştırma belgesine](docs/EXTERNAL-RESEARCH-AND-STABILITY-PLAN.tr.md) kaydedildi.
- CI 102/102 test ve iki tarayıcı derlemesini geçti; gerçek Chrome/Firefox kabul testleri henüz tamamlanmadı.

## Projenin amacı ve kapsamı

YouTube Master Hub, YouTube arayüzü ve kullanımına yönelik bağımsız özellikleri tek bir tarayıcı eklentisinde birleştirir. Özellikler ayrı ayrı yönetilir ve varsayılan olarak kapalıdır. Modüller kapatıldığında kendi listener, observer, stil, timer ve DOM değişikliklerini temizlemelidir.

Bu depo hem Chrome/Firefox tarayıcı eklentisini hem de her yeni özelliğin bağımsız Tampermonkey karşılığını birlikte geliştirir. Ham/orijinal JS kaynakları `sources/incoming/` altında korunur; tamamlanmış efem360 userscript dosyaları `sources/` köküne, eklenti modülleri `src/modules/` altına eklenir. Eklenti, userscript dosyalarını doğrudan çalıştırmaz. Ayrıntılı akış: [Yeni Özellik Geliştirme ve Kaynak Taşıma](docs/FEATURE-WORKFLOW.tr.md).

## Mevcut özellik grupları

- Kompakt kontrol paneli, Ctrl+Alt+Y kısayolu, araç çubuğu erişimi, arama, kategoriler, sabitlenen modüller ve sekme bazlı panel görünürlüğü.
- Hub aktif/pasif kontrolü, modül yaşam döngüsü yönetimi ve tarayıcı yerel ayarları.
- Oynatma hızı, abonelik ayarları ve abonelik verisine bağlı özellikler.
- Katıl'a özel içerik filtresi, Shorts, yorum, üst bar, topluluk gönderileri ve akış tanıtımları gibi YouTube görünüm/içerik kontrolleri.
- Resim İçinde Resim kontrolü, YouTube arayüz dili ve bölge tercihleri, İzleyici Modu.
- Belirlenen izlenme yüzdesinde otomatik beğeni.
- Video, yorum ve öneriler için altı görsel izleme yerleşimi.
- JSON ayar yedekleme ve geri yükleme.
- Beyaz liste, joker eşleşme, hızlı ekleme ve içerik kontrolleriyle Karaliste Oluştur.
- Açıklama, yorumlar ve önerilen videolar için Sekmeli Görünüm.
- Kullanıcının yüklediği ve eklentinin yerel depolamasında tutulan duvarkağıdı.
- Oy göndermeyen, yalnızca tahmini beğenmeme sayısını gösteren modül.
- Modül durumu, modül ayarları ve seçili ortak panel tercihlerinin sekmeler arasında eşitlenmesi.

Kesin uygulama ve kabul durumu için [Özellik Envanteri](docs/MODULES.tr.md) belgesine bakın. Bir özelliğin panelde listelenmesi, kaynak davranışının veya YouTube sayfa türlerinin tamamının eksiksiz uygulandığını tek başına kanıtlamaz.

## dev.23 performans hotfix doğrulaması

- Karaliste, abonelik filtresi ve abone kanal vurgulama taramaları tam sayfa tekrar taraması yerine eklenen DOM alt ağaçlarıyla sınırlandırıldı.
- Premium logo ve Katıl'a özel içerik modüllerindeki gereksiz belge-geneli izleme azaltıldı.
- Depolama değişiklikleri yalnızca ilgili modüllere yönlendiriliyor.
- Panel içindeki klavye olayları kontrol işleyicilerinden sonra YouTube belge kısayollarına yayılmıyor.
- Beğenmeme sayacı istek zaman aşımı ve düğme keşif sınırıyla yeniden düzenlendi.
- CI: 101/101 test; Chrome ve Firefox paketleri üretildi.
- Canlı tarayıcı kabulü ve CPU profili henüz yapılmadı. Bu nedenle performans sorununun tamamen çözüldüğü kabul edilmez.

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

Her yeni özellik için eklenti modülüyle birlikte bağımsız Tampermonkey betiği de teslim edilir. Kaynak ve hedef dizinleri [geliştirme akışında](docs/FEATURE-WORKFLOW.tr.md) tanımlanmıştır.

## Depo yapısı

- `src/`: Çalışan tarayıcı eklentisi kodu.
- `sources/incoming/`: Yeni özellikler için ham/orijinal JS kaynakları.\n- `sources/`: Tamamlanmış efem360 Tampermonkey betikleri ve kaynak katalogları.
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

- [Gelişmiş Kontrol Paneli kaynak denetimi — 78 eklenti](docs/ADVANCED-PANEL-AUDIT.tr.md)

- [Mimari](docs/ARCHITECTURE.tr.md)
- [Geliştirme ve test](docs/DEVELOPMENT.tr.md)\n- [Yeni özellik geliştirme ve kaynak taşıma](docs/FEATURE-WORKFLOW.tr.md)
- [Özellik envanteri ve aktarım durumu](docs/MODULES.tr.md)
- [Yol haritası](docs/ROADMAP.tr.md)
- [Sürümleme ve yayın](docs/RELEASE.tr.md)
- [Lisans ve sahiplik notları](docs/LICENSING.tr.md)
- [Kaynak arşivi rehberi](sources/README.tr.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)
- [Ek kaynak girdileri](sources/ADDITIONAL-SOURCES.tr.md)


## dev.22 yenilikleri

- Karaliste Oluştur: kara/beyaz liste, joker eşleşme, hızlı ekleme, yorum ve Shorts denetimi.
- Açıklama, yorumlar ve videolar için Sekmeli Görünüm.
- Eklentinin yerel depolamasında tutulan kullanıcı duvarkağıdı.
- Oy göndermeyen, tahmini beğenmeme sayısını okuyan modül.
- Gelişmiş Kontrol Paneli'ndeki 78 eklentinin [statik denetimi](docs/ADVANCED-PANEL-AUDIT.tr.md).
- CI 90/90 test ve iki tarayıcı derlemesini geçti. Chrome ZIP SHA-256: `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; Firefox ZIP SHA-256: `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. Canlı tarayıcı kabulü bekliyor. [Yayın kapılarına](docs/RELEASE.tr.md) bakın.
