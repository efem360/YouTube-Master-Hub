# YouTube Master Hub

Chrome ve Firefox için geliştirilen modüler YouTube kontrol merkezi.

> **Proje durumu:** `0.1.0-dev.1` geliştirme anlık görüntüsü. 19 upstream userscript, kaynak README dosyaları ve sohbette ayrıca yüklenen beş kaynak arşivlendi. İlk WebExtension iskeleti ve oynatma hızı modülü eklendi; diğer özelliklerin taşınması ve tarayıcı kabul testleri henüz tamamlanmadı.

## Hedefler

- Her orijinal userscript'i değiştirilmeyen bir geçiş referansı olarak korumak.
- Özellikleri davranış kaybı olmadan modüler WebExtension mimarisine taşımak.
- Chrome ve Firefox uyumluluğunu ayrı manifest ve API katmanlarıyla yönetmek.
- Minimal, klavye ile erişilebilir bir kontrol paneli ve kalıcı modül ayarları sağlamak.
- Geliştirici düzeyinde dokümantasyon, test, sürümleme ve yayın otomasyonu oluşturmak.

İlk taşınan işlev `src/modules/playback-speed.js` içindedir. Modül varsayılan olarak kapalıdır; **Ctrl+Alt+Y** ile açılan minimal panelden etkinleştirilir.

## Kaynakların aslı

Orijinal dosyalar [Tampermonkey-Scripts / efem360-YouTube-ControlPanel / Kaynaklar](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-YouTube-ControlPanel/Kaynaklar) klasöründen alınmıştır. Kopyalar `sources/original/` altında tutulur; taşınan kod bu dosyaların üzerine yazmamalıdır.

- [Kaynak eşleştirme tablosu](sources/migration/SOURCE-MAPPING.md)
- [Taşıma durumu](sources/migration/MIGRATION-STATUS.md)
- [Sürüm ve yayın süreci](docs/release/RELEASE-PROCESS.md)

## Geliştirme durumu

İlk kilometre taşı kaynakların kayıpsız korunması ve depo yapısının kurulmasıdır. Özelliklerin taşınması, tarayıcı kurulumu ve YouTube üzerinde canlı testler ayrı aşamalar olarak takip edilir. Statik kontrolün başarılı olması gerçek tarayıcı kabul testi yerine geçmez.

## Lisans ve atıf

Kaynak dosyalarının mevcut başlıkları ve lisans bildirimleri korunmuştur. Paketlenmiş sürümleri dağıtmadan önce her kaynağın lisans koşulları ayrıca incelenmelidir.
