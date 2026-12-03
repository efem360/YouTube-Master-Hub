# YouTube Master Hub

Chrome ve Firefox için geliştirilen, YouTube deneyimini tek bir minimal kontrol panelinden yöneten tarayıcı eklentisi.

> **Durum: 0.1.0-dev.6 — erken geliştirme sürümü.** Önceki üç özellik Chrome ve Firefox üzerinde kullanıcı tarafından başarıyla test edilmiştir. Bu sürümde üç yeni özellik ve panel arama alanı klavye düzeltmesi eklendi; yeni değişiklikler için tarayıcı kabul testi beklenmektedir. Yeni panelde özellikler kategorilere ayrılır; kartlar kompakt ad/anahtar görünümündedir, ayrıntılı tanıtım “by Robot efem360” alanında açılır. Arama bu başlığın yanında yer alır; özellikler sabitlenebilir ve sıralanabilir.

## Hedef

Master Hub; farklı userscript'lerde dağınık halde bulunan YouTube yardımcı özelliklerini tek bir eklenti altında toplamak için geliştirilmektedir. Hedef yalnızca özellikleri bir araya getirmek değil, bunları düşük kaynak tüketimiyle, birbirinden bağımsız açılıp kapanabilen ve tarayıcıyla uyumlu modüller olarak sunmaktır.

Temel ilkeler:
- Minimal arayüz ve az sayıda kullanıcı etkileşimi.
- Varsayılan olarak kapalı modüller; yalnızca kullanılan özellik çalışır.
- Gereksiz polling, tekrar eden MutationObserver ve sürekli arka plan işi yok.
- En az izin ve mümkün olduğunca yerel kod.
- Chrome ve Firefox için ayrı paket doğrulaması.
- Her modül için kapatma sırasında eksiksiz kaynak temizliği.
- Kaynak kod, test ve dokümantasyon arasında izlenebilirlik.

## İlk geliştirme sürümünde bulunanlar

- Ctrl+Alt+Y veya araç çubuğu eklenti simgesiyle açılan kompakt panel; kategoriler, ayrıntı alanı, minimal arama, sabitlenmiş özellikler ve sıralama.
- Modül yaşam döngüsü yöneticisi ve tarayıcı yerel depolama adaptörü.
- 0.5x–5.0x aralığında, 0.5 artışlı oynatma hızı kontrol modülü.
- Abonelik kanal kimliği/handle kayıt ve kırmızı vurgulama modülü.
- Abone olunmayan kanallara ait tanımlanabilen video kartlarını gizleyen filtre.
- Katıl'a özel video kartlarını gizleme.
- Canlı sohbet alanını gizleme.
- Otomatik oynatmayı kapalı tutma.
- Chrome ve Firefox Manifest V3 yapılandırmaları.
- Statik kontrol, otomatik test ve iki tarayıcı için paketleme akışı.

Tüm özellikler varsayılan olarak kapalıdır. Kullanıcı, hız kontrolü, kanal vurgulaması, abonelik filtresi ve panel davranışlarını hem Chrome hem Firefox üzerinde başarılı olarak test ettiğini bildirmiştir.

## Depo yapısı

```text
.
├── .github/workflows/   # CI ve tarayıcı paketlerinin artifact olarak sunulması
├── docs/                # Mimari, geliştirme, modül envanteri, yol haritası, yayın ve lisans
├── scripts/             # Kontrol ve paketleme betikleri
├── sources/             # 24 özgün JavaScript kaynak dosyası; hepsi aynı klasörde
├── src/                 # Eklentinin gerçek çalışma kodu
├── tests/               # Otomatik testler
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

### Kaynak dosyalar

24 JavaScript kaynak dosyasının tamamı doğrudan [sources/](sources/) klasöründedir; 19 ana kaynak ve ayrıca sağlanan 5 kaynak aynı dizinde tutulur. Alt klasör veya ayrı bir incoming/original havuzu yoktur. Dosyalar arşiv niteliğindedir, değiştirilmeden korunur ve eklenti tarafından doğrudan çalıştırılmaz.

- [Kaynak klasörü](sources/)
- [Kaynakların açıklaması](sources/README.md)
- [Ana kaynak kataloğu](sources/SOURCE-CATALOG.md)
- [Ek beş kaynağın köken bilgisi](sources/ADDITIONAL-SOURCES.md)

### Belgeler

- [Mimari ve klasör yapısı](docs/ARCHITECTURE.md)
- [Geliştirme, test ve CI](docs/DEVELOPMENT.md)
- [Özellik envanteri ve taşıma durumu](docs/MODULES.md)
- [Yol haritası](docs/ROADMAP.md)
- [Sürümleme ve yayın süreci](docs/RELEASE.md)
- [Lisans ve atıf incelemesi](docs/LICENSING.md)

## Kurulum ve geliştirme

Henüz kararlı bir mağaza paketi yayımlanmamıştır. Geliştirme sürümünü derlemek için:

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Chrome ve Firefox derlemeleri GitHub Actions üzerinde ayrı artifact olarak da üretilir. [Son başarılı CI çalıştırmasından](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) indirilebilir. Artifact'lar 14 gün saklanır. Paketleri ilgili tarayıcının uzantı yönetim ekranından geliştirici modu ile yükleyebilirsiniz.

Kısayol: **Ctrl+Alt+Y**.

## Lisans

Kaynak dosyaların her biri kendi yazar ve lisans bildirimini taşır. Projenin tüm kaynakları için tek bir lisans varsayılmaz. Lisans uyumluluğu tamamlanmadan tüm kaynaklardan türetilmiş tek bir paket dağıtılmayacaktır. Ayrıntı: [Lisans incelemesi](docs/LICENSING.md).
