# YouTube Master Hub

Chrome ve Firefox için geliştirdiğim, YouTube özelliklerini tek ve minimal bir kontrol panelinde birleştiren tarayıcı eklentisi.

> **Güncel geliştirme sürümü: 0.1.0-dev.16.** dev.16, kaynak aktarımını tamamlama aşamasını sürdürüyor. Otomatik Beğeni için eşik işareti ve hata ayıklama seçeneği, Shorts için yüzde HUD'ı, aboneliklerde normalize kanal adı eşleşmesi ve otomatik DOM taraması, yorum sütunu için kalan temizlik seçicileri ve Katıl rozeti algılama düzeltmesi eklendi. Abonelik taraması mevcut kayıtları birleştirir, eski kayıtları silmez. API/iframe tabanlı abonelik senkronizasyonu ve gelişmiş filtre payload çıkarımı gibi kaynak alt işlevleri hâlâ eksik. dev.15 ve dev.16, Chrome ve Firefox'ta ayrı ayrı canlı kabul testi gerektirir; CI sonuçları bundan ayrıdır.

## Projenin amacı

YouTube için geliştirdiğim veya uyarladığım yardımcı özellikleri tek bir tarayıcı eklentisinde topluyorum. Her özellik bağımsız açılıp kapanır, varsayılan olarak kapalıdır ve kapatıldığında kendi observer, timer, listener, stil ve DOM değişikliklerini temizlemelidir.

Önceliklerim:
- Minimal panel ve düşük boşta CPU tüketimi.
- Sürekli polling yerine olay odaklı çalışma.
- Kullanılmayan özelliklerin arka planda gereksiz işlem yapmaması.
- En az tarayıcı izni ve yerel kod.
- Chrome ve Firefox için ayrı paket ve kabul testleri.
- Kaynak, uygulama, test ve dokümantasyon eşleşmesinin izlenebilir olması.

## Mevcut özellikler

- **Panel:** Ctrl+Alt+Y veya tarayıcı araç çubuğundaki eklenti simgesiyle açma/kapatma.
- **Panel yönetimi:** Kategoriler, arama, ayrıntılı açıklamalar, sabitleme ve özel sıralama.
- **Oynatma hızı:** 0.5x–5.0x arasında 0.5x artışlarla kontrol.
- **Abonelikler:** Abone kanal vurgulama ve yalnızca aboneliklerdeki kanalları gösteren akış filtresi.
- **İçerik kontrolü:** Katıl'a özel video kartlarını gizleme.
- **Görünüm:** Kompakt izleme düzeni, Premium tarzı logo, Gökkuşağı Teması, yorumları gizleme ve üst çubuğu fare/klavye odağında gösterme.
- **Ek kontroller:** PiP engelleme, YouTube arayüz dili/bölgesi seçimi, İzleyici Modu, Shorts otomatik geçişi ve izlenme yüzdesinde otomatik beğeni ve sıfırlanabilir toplam sayaç.
- **dev.15:** Shorts kartlarını gizleme, yorumları yan sütuna taşıma, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme.

Otomatik oynatma ve canlı sohbeti varsayılan olarak gizleme özellikleri aktif pakette değildir; kaynakları korunmaktadır. Shorts otomatik geçişi bunlardan ayrı bir işlevdir ve yalnızca Shorts oynatımını sona yaklaşınca ilerletir. Tüm özellikler varsayılan olarak kapalıdır.

## Kaynak ve tamamlanma durumu

Kaynak arşivinde 28 JavaScript dosyası vardır: ana havuzda 23 dosya ve ayrıca sağlanan beş dosya. Şu anda 1. Fazdayız: kısmen aktarılmış özelliklerin eksik alt işlevleri tamamlanıyor. Hiç aktarılmamış özellikler ancak bu faz tamamlandıktan sonra sırayla eklenecek.

Proje; gerçek kaynaklarda bulunan tüm kullanıcıya dönük özellikler ve alt işlevler uygulanıp kaynakla eşleştirildiğinde, test edilip Chrome ve Firefox'ta kabul edildiğinde tamamlanmış sayılacak. Yalnızca derleme veya CI başarısı tamamlanma anlamına gelmez.

Proje sahibi çalışmanın kendisine ait olduğunu ve kaynak dosyalarındaki lisans başlıklarının hayali olarak girildiğini belirtmiştir; lisans başlıkları aktarım engeli değildir. Harici ağ istekleri, proxy'ler, gizlilik, güvenlik ve uyumluluk teknik olarak incelenmeye devam eder.

## Depo yapısı

- `src/`: Eklentinin çalıştırdığı kaynak kod.
- `sources/`: Özgün userscript referans arşivi; doğrudan çalıştırılmaz.
- `tests/`: Statik ve otomatik testler.
- `docs/`: Mimari, özellik envanteri, yol haritası, geliştirme ve yayın kayıtları.
- `manifest.chrome.json` / `manifest.firefox.json`: Tarayıcı yapılandırmaları.

## Geliştirme ve test

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

CI sonuçlarını otomatik kontrol ve paketleme kanıtı olarak kaydediyorum. Gerçek YouTube davranışını Chrome ve Firefox üzerinde ayrıca test ediyor, tarayıcı kabul sonuçlarını CI'dan ayrı tutuyorum.

## Belgeler

- [Yol haritası — Türkçe](docs/ROADMAP.tr.md)
- [Yol haritası — English](docs/ROADMAP.md)
- [Özellik envanteri — Türkçe](docs/MODULES.tr.md)
- [Feature inventory — English](docs/MODULES.md)

## Belgeler

- [Mimari](docs/ARCHITECTURE.md)
- [Geliştirme ve test](docs/DEVELOPMENT.md)
- [Özellik envanteri — Türkçe](docs/MODULES.tr.md)
- [Özellik envanteri — English](docs/MODULES.md)
- [Yol haritası — Türkçe](docs/ROADMAP.tr.md)
- [Yol haritası — English](docs/ROADMAP.md)
- [Sürümleme ve yayın](docs/RELEASE.md)
- [Sahiplik ve lisans metadata notu](docs/LICENSING.tr.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)
- [Kaynak arşivi rehberi](sources/README.tr.md)
- [Kaynak arşivi rehberi](sources/README.tr.md)
- [Sahiplik ve lisans metadata notu](docs/LICENSING.tr.md)

## Sahiplik ve lisans metadata'sı

Proje sahibi çalışmanın kendisine ait olduğunu ve kaynak dosyalarındaki lisans başlıklarını hayali olarak girdiğini belirtmiştir. Bu nedenle lisans başlıkları özellik aktarımını engellemez veya ertelemez. Harici ağ istekleri, proxy'ler, gizlilik, güvenlik ve uyumluluk teknik olarak incelenmeye devam eder. Ayrıntı: [sahiplik ve lisans metadata notu](docs/LICENSING.tr.md).
