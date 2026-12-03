# YouTube Master Hub

Chrome ve Firefox için geliştirilen, YouTube deneyimini tek bir minimal kontrol panelinden yöneten tarayıcı eklentisi.

> **Durum: 0.1.0-dev.7 — ilk paylaşım öncesi geliştirme sürümü.** Panel, abonelik yönetimi, oynatma hızı, içerik filtreleme ve görünüm kontrollerini tek noktada toplar. Dev.7; otomatik oynatma ve canlı sohbet düzeltmelerini, ayrıca CSS tabanlı kompakt izleme görünümünü içerir. İki düzeltmenin gerçek tarayıcı kabul testi henüz tamamlanmamıştır.

## Projenin amacı

Master Hub, farklı userscript'lerde bulunan YouTube yardımcı özelliklerini tek bir tarayıcı eklentisinde birleştirir. Amaç yalnızca özellik sayısını artırmak değil; her özelliği bağımsız açılıp kapanabilen, düşük kaynak tüketen ve gerektiğinde tamamen temizlenebilen bir yapı içinde sunmaktır.

Öncelikler:
- Minimal panel ve düşük boşta CPU tüketimi.
- Sürekli polling yerine olay odaklı çalışma.
- Kullanılmayan özelliklerin hiçbir arka plan işi yapmaması.
- Her özelliğin kapatıldığında listener, observer, timer, stil ve DOM değişikliklerini temizlemesi.
- En az tarayıcı izni ve yerel kod.
- Chrome ve Firefox için ayrı paket ve kabul testleri.

## Mevcut özellikler

### Panel ve kontrol
- **Ctrl+Alt+Y** veya araç çubuğu simgesiyle paneli açma/kapatma.
- Kategorilere ayrılmış kompakt özellik kartları.
- Arama, ayrıntı alanı, sabitleme ve özel sıralama.
- Ayarların tarayıcı yerel depolamasında saklanması.

### Oynatıcı
- 0.5x–5.0x arasında, 0.5x artışlı oynatma hızı.
- Otomatik oynatmayı kapatma: oynatma listesi ilerlemesi ve oynatıcı autonav kontrolü.
- Shorts döngüsünü ve bazı önizleme videolarını engelleme.

### Abonelikler
- Abone olunan kanalları kanal kimliği/handle ile kaydetme ve kırmızı vurgulama.
- Ana sayfa ve önerilerde yalnızca kayıtlı abonelere ait kanalları gösterme.
- Kimliği belirlenemeyen kartları güvenli tarafta kalmak için gizlememe.

### İçerik kontrolü
- Katıl'a özel video kartlarını gizleme.

### Görünüm ve kişiselleştirme
- Canlı sohbeti varsayılan kapalı başlatma.
- İzleme sayfasındaki yan sütun küçük resimlerini küçültme ve başlıkları okunaklı tutma.

Tüm özellikler varsayılan olarak kapalıdır. Kullanıcı, Chrome ve Firefox'ta yaklaşık 100 test yaptığını; son bildiriminde otomatik oynatma ve canlı sohbet dışındaki özelliklerin sorunsuz çalıştığını bildirmiştir. Bu iki özellik için dev.7 düzeltmeleri yapılmıştır ve yeniden kullanıcı testi beklenmektedir.

## Performans yaklaşımı

Kompakt izleme görünümü yalnızca CSS kullanır; timer veya MutationObserver başlatmaz. Canlı sohbet özelliği sohbet öğesinin geç eklenmesini DOM ekleme olayıyla yakalar; polling yapmaz. Otomatik oynatma özelliği YouTube olaylarıyla yeniden kontrol edilir ve playlist manager keşif gözlemcisini öğe bulunduğunda kapatır. Performans ilkesi, panelin veya kapalı özelliklerin sürekli CPU tüketmemesidir.

## Depo yapısı

- `src/`: Eklentinin çalıştırdığı kaynak kod.
- `sources/`: Özgün userscript arşivi; doğrudan çalıştırılmaz.
- `tests/`: Statik ve otomatik testler.
- `docs/`: Mimari, modüller, yol haritası, geliştirme ve yayın kayıtları.
- `manifest.chrome.json` / `manifest.firefox.json`: Tarayıcı yapılandırmaları.

24 kaynak dosyasının tamamı doğrudan [sources/](sources/) klasöründedir.

## Geliştirme derlemesi

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

CI paketleri GitHub Actions üzerinden ayrı Chrome ve Firefox artifact'ları olarak üretir. CI başarısı YouTube üzerinde gerçek çalışma veya CPU tüketimi ölçümü yerine geçmez.

## İlk genel sürüm

İlk 0.1.0 paylaşımı hedeflenmektedir. Ancak dev.7'de düzeltilen otomatik oynatma ve canlı sohbet özellikleri Chrome/Firefox üzerinde yeniden doğrulanmalı; kompakt görünüm kontrol edilmeli ve açık/kapalı özellik performansı incelenmelidir. Bu kapılar geçmeden kararlı sürüm etiketi yayımlanmayacaktır.

## Belgeler

- [Mimari](docs/ARCHITECTURE.md)
- [Geliştirme ve test](docs/DEVELOPMENT.md)
- [Özellik envanteri](docs/MODULES.md)
- [Yol haritası](docs/ROADMAP.md)
- [Sürümleme ve yayın](docs/RELEASE.md)
- [Lisans incelemesi](docs/LICENSING.md)
- [Kaynak kataloğu](sources/SOURCE-CATALOG.tr.md)

## Lisans

Kaynak dosyaların her biri kendi lisans ve yazar bildirimini taşır. Tüm arşiv için tek bir lisans varsayılmaz. Dağıtım öncesi [lisans incelemesi](docs/LICENSING.md) dikkate alınmalıdır.

## 0.1.0-dev.8 — yeni kontroller

- **Arka Plan PiP Penceresini Kapat:** Resim İçinde Resim penceresini engeller; video oynatımı YouTube sekmesinde sürer.
- **YouTube Dilini Değiştir:** Panel kartı ayrıntısından arayüz dili seçilir.
- **YouTube Ülkesini Değiştir:** Panel kartı ayrıntısından bölgesel ülke seçilir.
- **İzleyici Modu:** Oluştur/Yükle/Studio arayüz girişlerini gizler ve bilinen üretici rotalarını ana sayfaya yönlendirir. Sunucu tarafı hesap yetkilerini iptal etmez.
- Canlı sohbet ve otomatik oynatma özellikleri çalışmadıkları kullanıcı tarafından bildirildiği için aktif paketten çıkarıldı; kaynakları korundu.
- Yeni özellikler gerçek Chrome/Firefox kabul testini bekliyor.
