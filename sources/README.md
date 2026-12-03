# Kaynak Dosyaları

Bu klasör, YouTube Master Hub projesinde değerlendirilen tüm özgün userscript kaynaklarını tek yerde toplar. Alt klasör yoktur; 24 JavaScript dosyasının tamamı doğrudan bu dizindedir.

## Kaynak grupları

- **Ana kaynak havuzu:** 19 JavaScript dosyası. İçindekiler ve kaynak notları için [SOURCE-CATALOG.md](SOURCE-CATALOG.md) ve [SOURCE-CATALOG.tr.md](SOURCE-CATALOG.tr.md).
- **Ek kaynak havuzu:** 5 JavaScript dosyası. Kaynakların kimden ve hangi dosya adlarıyla alındığını görmek için [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md).

## Kullanım ilkesi

Bu dosyalar özgün userscript kaynaklarıdır; eklenti tarafından doğrudan yüklenmez veya çalıştırılmaz. Eklentinin tarayıcıda çalışan kodu `src/` dizinindedir. Bir özellik eklentiye taşınırken kaynak dosyanın davranışı incelenir, gerekli uyarlama ayrı bir modül olarak geliştirilir ve kaynak dosya değiştirilmeden bırakılır.

## Bütünlük ve lisans

Kaynak dosyaların başlıkları, yazar bilgileri ve mevcut lisans bildirimleri özgün halleriyle korunur. Her kaynak için lisans uyumluluğu doğrulanmadan bu kaynakların kodunu tek bir dağıtılabilir pakette birleştirdiğimiz varsayılmaz. Lisans incelemesi tamamlanana kadar kaynak arşivi ile eklenti uygulaması ayrı tutulur.


## dev.15 migration note

Four optional modules were reimplemented from the MIT-licensed Master Hub source: Shorts card hiding, comments side column, community post hiding and feed ad hiding. Their source-to-module mapping and live acceptance status are recorded in [docs/MODULES.md](../docs/MODULES.md).
