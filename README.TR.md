# YouTube Master Hub

Chrome ve Firefox için geliştirdiğim, YouTube özelliklerini tek ve minimal bir kontrol panelinde birleştiren tarayıcı eklentisi.

 > **Güncel geliştirme sürümü: 0.1.0-dev.20.** dev.20; aktif/açık, aktif/kapalı ve pasif durumları için yedi farklı boyutta sekme bazlı araç çubuğu ikonları, Diğer sekmesinde birbirinden bağımsız açılır-kapanır üç bölüm ve hizalanmış aktif/pasif düğmesi ekler. Kırmızı işaretler yalnızca içe aktarılan eski yedekte bulunmayan yeni modül/ayar farkları için gösterilir; içe aktarma sonrasındaki ilk panel oturumu boyunca görünür ve panel ilk kez kapatıldığında kalıcı olarak temizlenir. Geçersizleşmiş eklenti bağlamı, YouTube sekmesini yenileme talimatıyla raporlanır; geçersizleşmiş eski content script sekme yenilenmeden yeniden bağlanamaz. dev.19 ile gelen altı sütun sıralaması ve JSON yedekleme/geri yükleme korunur. CI başarılı: `npm run check`, 76/76 test ve Chrome/Firefox derlemeleri geçti. Üretilen iki ZIP incelendi (her birinde 51 dosya, boyutları doğrulanmış 21 ikon ve manifestteki tüm ikon yolları mevcut). Canlı YouTube kabul testi henüz kaydedilmedi.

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
- **Panel yönetimi:** Kategoriler, arama, ayrıntılı açıklamalar, sabitleme ve özel sıralama. Panel içindeki oynat/duraklat düğmesi Hub’ı sayfayı yenilemeden durdurur/başlatır; araç çubuğu simgesi yalnızca panel görünürlüğünü değiştirir.
- **Oynatma hızı:** 0.5x–5.0x arasında 0.5x artışlarla kontrol.
- **Abonelikler:** Abonelik Ayarları altında tarama, durdurma, TXT dışa aktarma; Abone Kanal Vurgulayıcı ve abonelik filtresi için veri hazır olma koşulu.
- **İçerik kontrolü:** Katıl'a özel video kartlarını gizleme.
- **Görünüm:** Küçük Kenar Önerilenler, Premium tarzı logo, Gökkuşağı Teması, yorumları gizleme ve üst çubuğu fare/klavye odağında gösterme.
- **Ek kontroller:** PiP engelleme, YouTube arayüz dili/bölgesi seçimi, İzleyici Modu, Shorts otomatik geçişi ve izlenme yüzdesinde otomatik beğeni ve sıfırlanabilir toplam sayaç.
- **dev.15:** Shorts kartlarını gizleme, yorumları yan sütuna taşıma, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme.
- **dev.17:** Otomatik Beğeni 1–99 eşiği, Toplam Sayaç ve küçük sıfırlama; Hata Ayıklama kaldırıldı. Öneriler bağımsız kaydırılır; Shorts menü girişi gizlenir; Premium banner/mealbar gizlenir ve atlanabilir oynatıcı reklamında Atla tıklanır.
- **dev.19:** Yorum/video/öneri sırası altı kombinasyondan seçilir; Diğer bölümüne JSON ayar içe/dışa aktarma eklenir. Eski yedeklerde bulunmayan yeni modüller kapalı kalır; sürüm farkı yeni özellik işaretleriyle belirtilir.

Otomatik oynatma ve canlı sohbeti varsayılan olarak gizleme özellikleri aktif pakette değildir; kaynakları korunmaktadır. Atlanamayan oynatıcı reklamlarının engellendiği iddia edilmez. Abonelik verisine bağlı modüller, Abonelik Ayarları etkin ve liste hazır değilse açılamaz. Shorts otomatik geçişi bunlardan ayrı bir işlevdir ve yalnızca Shorts oynatımını sona yaklaşınca ilerletir. Tüm özellikler varsayılan olarak kapalıdır.

## Kaynak ve tamamlanma durumu

Kaynak arşivinde 28 JavaScript dosyası vardır: ana havuzda 23 dosya ve ayrıca sağlanan beş dosya. Şu anda 1. Fazdayız: kısmen aktarılmış özelliklerin eksik alt işlevleri tamamlanıyor. Hiç aktarılmamış özellikler bu faz bittikten sonra yol haritasındaki kesin sırayla eklenecek. Hiç aktarılmamış özellikler ancak bu faz tamamlandıktan sonra sırayla eklenecek.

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

- [Mimari](docs/ARCHITECTURE.tr.md) · [English](docs/ARCHITECTURE.md)
- [Geliştirme ve test](docs/DEVELOPMENT.tr.md) · [English](docs/DEVELOPMENT.md)
- [Özellik envanteri](docs/MODULES.tr.md) · [English](docs/MODULES.md)
- [Yol haritası](docs/ROADMAP.tr.md) · [English](docs/ROADMAP.md)
- [Sürümleme ve yayın](docs/RELEASE.tr.md) · [English](docs/RELEASE.md)
- [Sahiplik ve lisans metadata notu](docs/LICENSING.tr.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)
- [Kaynak arşivi rehberi](sources/README.tr.md)
- [Ek kaynak envanteri](sources/ADDITIONAL-SOURCES.tr.md)

## Sahiplik ve lisans metadata'sı

Proje sahibi çalışmanın kendisine ait olduğunu ve kaynak dosyalarındaki lisans başlıklarını hayali olarak girdiğini belirtmiştir. Bu nedenle lisans başlıkları özellik aktarımını engellemez veya ertelemez. Harici ağ istekleri, proxy'ler, gizlilik, güvenlik ve uyumluluk teknik olarak incelenmeye devam eder. Ayrıntı: [sahiplik ve lisans metadata notu](docs/LICENSING.tr.md).
