# Bağımsız Kaynakların Konumu

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](SOURCES.md)


YouTube Master Hub deposu yalnızca eklentinin çalışması için gereken WebExtension kodunu ve geliştirme/doğrulama dosyalarını içerir. Bağımsız Tampermonkey betikleri bu depoda saklanmaz.

**Kaynakların temin edileceği yer:**

[efem360 / Tampermonkey-Scripts — YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube)

Bu konumda her bağımsız betik kendi proje klasöründe tutulur. YouTube Master Hub içinde bir özelliği araştırırken ilgili betiği bu depodan bulun; sürüm, metadata, izinler, ağ erişimi, depolama anahtarları ve lisans bildirimlerini ayrıca inceleyin.

## Çalışma zamanı sınırı

- Master Hub'ın çalıştırdığı kod `src/` altındadır.
- Chrome ve Firefox manifestleri, çalıştırılacak modülleri açıkça listeler.
- Harici Tampermonkey betikleri Master Hub tarafından uzaktan yüklenmez veya otomatik çalıştırılmaz.
- Bir betiğin kaynak deposunda bulunması, onun Master Hub ile uyumlu veya güvenli olduğu anlamına gelmez.
- WebExtension'a aktarım gerekiyorsa davranışlar incelenerek `src/modules/` altında ayrı bir modül olarak uygulanır; ham UserScript bu depoya kopyalanmaz.

Bu ayrım, Master Hub deposunu çalışma kodu odaklı tutar ve bağımsız betiklerin tek bir kaynak deposundan bulunmasını sağlar.
