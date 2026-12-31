# Çözümlenmemiş Kaynak Kökeni Listesi

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](UNRESOLVED-SOURCES.md)


> Denetim tarihi: 10.12.2026. Kaynak betikler bu depodan çıkarılmıştır; bağımsız betikler [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) konumunda tutulur. Depo geneli lisans veya sınırsız yeniden dağıtım beyanı yapılmadan önce bu maddeler için kanıt ya da bilinçli dışlama kararı gerekir. “Çözümlenmemiş” ifadesi ihlal tespit edildiği anlamına gelmez.

| Öğe | Kaynak / varlık | Mevcut bulgu | Gerekli çözüm |
|---|---|---|---|
| Nagomi abonelik vurgulayıcı kökeni | `Tampermonkey-Scripts/YouTube/efem360 YouTube Abone Kanal Vurgulayıcı/`; `Tampermonkey-Scripts/YouTube/Youtube Abone Kontrolü yap/` | Güncelleme URL'si/ayar tanımlayıcıları ve katalog Nagomi kökenine işaret ediyor; kesin upstream kaynak ve lisans/izin belirlenmedi. | Kesin upstream URL/sürümünü belirle; lisans/izin kanıtı edin veya üçüncü taraf türevi içeriği yeniden dağıtımdan çıkar. |
| Berumic YouTube Music kökeni | `Tampermonkey-Scripts/YouTube/efem360 YouTube Music Kontrol Merkezi/`; `Tampermonkey-Scripts/YouTube/Youtube Music Control paneli/` | Ek kaynak başlığında Berumic adı var; depodaki iki kopyanın JavaScript gövdeleri eşleşiyor. Sahiplik/lisans kanıtı yetersiz. | Kaynağı ve lisans/izni belirle; değişiklikleri belgele ve gerekli bildirimleri koru. |
| Nyvronis abonelik filtresi kökeni | `Tampermonkey-Scripts/YouTube/efem360 YouTube Abonelik Filtresi/`; `Tampermonkey-Scripts/YouTube/YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın/` | Ek kaynak başlığında Nyvronis adı var; depodaki kopyaların JavaScript gövdeleri eşleşiyor. Kesin upstream lisansı/izni belirlenmedi. | Kaynağı ve lisans/izni belirle veya yeniden dağıtımdan çıkar. |
| Otomatik Ask/Özet kaynağı | `Tampermonkey-Scripts/YouTube/Youtube Otomatik Soru Sordur/` | İncelenen metadata'dan yazar/kaynak belirlenemedi; gövdesi ana özetleyici kaynağından farklı. | Yazarı, kökeni ve lisans/izni belirle; kaynak sürümünü ve değişiklikleri kaydet. |
| Nova YouTube kesin eşlemesi | `Tampermonkey-Scripts/YouTube/efem360-YouTube-ControlPanel/incoming/efem360 YouTube Gelişmiş Kontrol Paneli.js` | Nova'ya özgü yapılar Apache-2.0 kökenini düşündürüyor; tam upstream diff'i ve kesin sürüm eşlemesi tamamlanmadı. | Upstream depo/sürümünü doğrula; Apache-2.0 lisansını, telif, NOTICE ve değişiklik bildirimlerini koru. |
| Return YouTube Dislike arşiv bildirimleri | `Tampermonkey-Scripts/YouTube/efem360-YouTube-ControlPanel/incoming/efem360 YouTube Beğenmeme Sayacı.js` | Kod RYD 3.2.2 kökeniyle eşleşiyor; kesin upstream dosya eşlemesi ve tam lisans metninin korunması doğrulanmalı. | Kopyalanan bölümleri upstream kaynakla eşleştir; tam GPL-3.0 metnini ve telif/değişiklik bildirimlerini ekle. Ayrı denetlenmedikçe WebExtension derlemesinin dışında tut. |
| Arka plan görseli | `Tampermonkey-Scripts/YouTube/efem360-YouTube-ControlPanel/incoming/efem360 Youtube Arka Planı Değiştir.js` | `i.hizliresim.com/qp4gsji.png` görseline başvuruyor; üretici ve yeniden kullanım hakları bilinmiyor. | Üreticiyi, kaynağı, lisansı/izni belirle; aksi halde görseli çıkar/dışla. |
| Eklenti ikonları | `icons/` (21 dosya) | Commit yazarı metadata'sı özgün üretimi veya hakları tek başına kanıtlamaz. | Özgün yazarlığı doğrula veya lisans/izin edin; üçüncü taraf ikon seti varsa bildirimini kaydet. |
| YouTube / Premium logo çizimleri | `src/modules/premium-style-logo.js` ve ilişkili varlıklar | Marka ve görsel hakları yazılım lisansından ayrıdır. | Resmi marka, değiştirilmiş çizim veya bağımsız tasarım olup olmadığını incele; kullanım ve ilişki/bağlılık izlenimi riskini belgele. |
| Anti-Translate upstream eşlemesi | `src/modules/anti-translate.js`, `src/page/anti-translate-bridge.js` | Kaynakta YouTube-Enhancer MIT türevi ses parçası ayrıştırma/varsayılan işaret stratejisi belirtiliyor; kesin upstream dosya/sürüm kanıtı kaydedilmeli. | Upstream URL, sürüm ve uyarlanan kapsamı kaydet; paketteki MIT bildirimini koru. |
| DeArrow veri koşulları | DeArrow entegrasyonu/API kullanımı | SponsorBlock CC BY-NC-SA koşullarının DeArrow için de geçerli olduğu varsayılmamalı. | DeArrow güncel koşullarını ve atıf gerekliliklerini ayrıca doğrula. |

## İşleme kuralı

Çözümlenmemiş bir satırı yalnızca proje sahibi beyanı, Git commit yazarı veya doğrulanmamış dosya başlığıyla sahiplik iddiasına dönüştürme. Kanıt kaydedilene kadar ilgili kaynağı kapsamı açık biçimde arşivde tut veya yeniden dağıtımdan çıkar. Bağımsız kaynak betikleri harici depoda tutulur ve bu WebExtension derlemesine dahil edilmez.
