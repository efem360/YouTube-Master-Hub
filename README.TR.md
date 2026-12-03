# YouTube Master Hub

Chrome ve Firefox için geliştirilen, YouTube deneyimini tek bir minimal kontrol panelinden yöneten tarayıcı eklentisi.

> **Durum: 0.1.0-dev.4 — erken geliştirme sürümü.** İlk WebExtension altyapısı, Ctrl+Alt+Y veya tarayıcı araç çubuğundaki eklenti simgesiyle açılan efem360 Google Control Panel görsel diline uyarlanmış panel ve üç çalışan modül bulunmaktadır. Hız kontrolü, abone kanal vurgulayıcı ve yalnızca abonelik kanallarını gösteren filtre Chrome üzerinde kullanıcı tarafından başarıyla test edilmiştir. Firefox manuel kabul testi henüz raporlanmamıştır.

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

- Ctrl+Alt+Y veya araç çubuğu eklenti simgesiyle açılıp kapanan, efem360 Google Control Panel tasarım diline uyarlanmış panel (YouTube sayfasında yüzen açma düğmesi yoktur).
- Modül yaşam döngüsü yöneticisi ve tarayıcı yerel depolama adaptörü.
- 0.5x–5.0x aralığında, 0.5 artışlı oynatma hızı kontrol modülü.
- Abonelik kanal kimliği/handle kayıt ve kırmızı vurgulama modülü.
- Abone olunmayan kanallara ait tanımlanabilen video kartlarını gizleyen filtre.
- Chrome ve Firefox Manifest V3 yapılandırmaları.
- Statik kontrol, otomatik test ve iki tarayıcı için paketleme akışı.

Üç modül de varsayılan olarak kapalıdır. Chrome kullanıcı kabul testinde hız kontrolü, kanal vurgulaması ve abonelik filtresi başarılı sonuç vermiştir. Firefox manuel kabul testi beklemektedir.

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

Chrome ve Firefox derlemeleri GitHub Actions üzerinde ayrı artifact olarak da üretilir. [Son başarılı CI çalıştırmasından](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47125152915) indirilebilir. Artifact'lar 14 gün saklanır. Paketleri ilgili tarayıcının uzantı yönetim ekranından geliştirici modu ile yükleyebilirsiniz.

Kısayol: **Ctrl+Alt+Y**.

## Lisans

Kaynak dosyaların her biri kendi yazar ve lisans bildirimini taşır. Projenin tüm kaynakları için tek bir lisans varsayılmaz. Lisans uyumluluğu tamamlanmadan tüm kaynaklardan türetilmiş tek bir paket dağıtılmayacaktır. Ayrıntı: [Lisans incelemesi](docs/LICENSING.md).
