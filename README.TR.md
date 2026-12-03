# YouTube Master Hub

Chrome ve Firefox için geliştirdiğim, YouTube özelliklerini tek ve minimal bir kontrol panelinde birleştiren tarayıcı eklentisi.

> **Güncel geliştirme sürümü: 0.1.0-dev.15.** dev.14 canlı testinde otomatik beğeni, anlık sayaç artışı ve eşik/sayaç yan yana görünümü başarılıydı. Kategori içeriklerinin gizlenmediği, kısayolların çoğunun yanlış olduğu ve Bilgi Kartları düğmesinin yalnızca ayar sayfasını açtığı görüldü. dev.15 bu sorunları düzeltiyor: kategori içerikleri gerçekten daraltılıp açılıyor, Sabit bölümü açık kalıyor, sayaç için Sıfırla düğmesi var, yalnızca İzleme Geçmişi kısayolu tutuldu ve Bilgi Kartları kontrolü kaldırıldı. Kırmızı yeni işareti CSS görünürlük çakışması da giderildi. Ayrıca MIT lisanslı Master Hub kaynağından dört isteğe bağlı özellik eklendi: Shorts kartlarını gizleme, yorumları geniş ekranda yan sütuna taşıma, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme. Otomatik test ve canlı tarayıcı kabul sonuçları ayrı tutulur.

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

- [Mimari](docs/ARCHITECTURE.md)
- [Geliştirme ve test](docs/DEVELOPMENT.md)
- [Özellik envanteri](docs/MODULES.md)
- [Yol haritası](docs/ROADMAP.md)
- [Sürümleme ve yayın](docs/RELEASE.md)
- [Lisans incelemesi](docs/LICENSING.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)

## Lisans

Kaynak dosyaların özgün yazar ve lisans bildirimlerini koruyorum. Tüm arşiv için tek bir lisans varsaymıyorum. Birleşik paketi yeniden dağıtmadan önce [lisans incelemesini](docs/LICENSING.md) esas alıyorum.
