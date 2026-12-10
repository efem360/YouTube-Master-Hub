# Kaynak Arşivi

> **Güncel temel:** dev.41 · dal `feature/dev33-compact-ai-panel` · PR #8 açık ve birleştirilmemiş. Sürüm geçmişi için [CHANGELOG.tr.md](../CHANGELOG.tr.md) dosyasına bakın.

Bu klasör, YouTube Master Hub için incelenen özgün userscript kaynaklarını ve bağımsız efem360 betiklerini korur. Eklenti bu dosyaları doğrudan çalıştırmaz; WebExtension kodu `src/` altındadır.

## Kaynak grupları

- Ana kaynak havuzu: 23 dosya; [Türkçe katalog](SOURCE-CATALOG.tr.md) ve [English catalog](SOURCE-CATALOG.md).
- Ek kaynak girdileri: [Türkçe ek kaynak kaydı](ADDITIONAL-SOURCES.tr.md) ve [English record](ADDITIONAL-SOURCES.md).
- Ham girdiler: `incoming/` altında değiştirilmeden korunur.

## dev.41 Anti-Translate kaynak eşlemesi

`src/modules/anti-translate.js` WebExtension modülü PR #8 içinde mevcut. Ancak PR'ın değişen dosya listesinde eşleşen `sources/incoming/` ham kaynak veya `sources/` kökünde bağımsız Tampermonkey betiği bulunmuyor. Kaynak kökeni doğrulanmalı ve çift teslimat açığı kapatılmalı ya da açık bir istisna kararı kaydedilmelidir.

## Koruma ve güvenlik

Özgün kaynak dosyaları değiştirilmez. Harici istekler, API anahtarları, proxy'ler, depolama, izinler ve kimlik bilgisi akışı teknik olarak incelenir. Kaynağın arşivde bulunması güncel YouTube uyumluluğu veya canlı çalışma kanıtı değildir.

## Geliştirme akışı

Ham kaynak `sources/incoming/` altına eklenir; kaynak davranışları çıkarılır; WebExtension modülü `src/modules/` içine, bağımsız userscript `sources/` köküne eklenir; Türkçe/İngilizce MD belgeleri ve test kayıtları güncellenir. Ayrıntılar: [Yeni Özellik Geliştirme ve Kaynak Taşıma](../docs/FEATURE-WORKFLOW.tr.md).
