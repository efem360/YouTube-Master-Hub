# Kaynak Arşivi

Bu klasör **çalışan eklenti kodu değildir**; geçmiş userscript kaynaklarını, bağımsız betik referanslarını ve kaynak inceleme kayıtlarını korur. Eklenti bu JavaScript dosyalarını yüklemez veya çalıştırmaz. Çalışan WebExtension kodu `src/` altındadır.

## İçerik

- Klasör kökündeki JavaScript dosyaları: 23 dosyalık ana kaynak havuzu ve beş ek kaynak girdisi.
- `incoming/`: Ayrı olarak sağlanan sekiz ham/orijinal JavaScript girdisi.
- `SOURCE-CATALOG.tr.md`: Ana havuzdaki kaynakların envanteri ve karşılaştırmaları.
- `ADDITIONAL-SOURCES.tr.md`: Ek kaynakların kökeni, tekrarları ve farkları.
- İngilizce kataloglar aynı bilgilerin İngilizce kayıtlarıdır.

## Önemli ayrım

Arşivde bulunması bir betiğin güncel, güvenli, YouTube ile uyumlu veya bağımsız teslimat olarak tamamlanmış olduğu anlamına gelmez. Kaynak dosyaları topluca Tampermonkey'e kurmayın. Her dosyanın durumu ve aktarım farkları katalogda ve [özellik envanterinde](../docs/MODULES.tr.md) belirtilir.

## Yeni kaynak ekleme

Yeni sağlanan özgün dosyayı değiştirmeden `incoming/` altına koyun. Kaynak incelemesi, WebExtension modülü ve varsa bağımsız Tampermonkey teslimatı ayrı işlerdir. İzlenecek süreç: [Yeni Özellik Geliştirme ve Kaynak Taşıma](../docs/FEATURE-WORKFLOW.tr.md).

## Koruma

Kaynak dosyaları, metadata ve köken bilgileri karşılaştırma/geriye dönük inceleme amacıyla korunur. Aynı kod gövdesine sahip veya metadata dışında farklılaşan kopyalar, ayrı sağlanmış girdilerin izini kaybetmemek için arşivde tutulabilir. Gereksiz oldukları kanıtlanmadan silinmezler.
