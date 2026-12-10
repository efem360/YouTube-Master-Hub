# Yeni / Ham Kaynak Dosyaları

Yeni özellik eklenmesi için sağlanan orijinal JavaScript dosyalarını bu klasöre yükleyin.

- Dosyanın özgün adını ve metadata başlığını koruyun.
- Kaynak dosyanın üzerine yazmayın; yeni sürüm geldiyse sürüm veya tarih bilgisiyle ayrı dosya olarak ekleyin.
- Bu klasördeki dosyalar geliştirme girdisidir; panel tarafından doğrudan çalıştırılmaz.
- Özellik tamamlandığında bağımsız efem360 Tampermonkey betiği `../` (yani `sources/` kökü) altına, eklenti modülü ise depo kökündeki `src/modules/` altına eklenir.

İşlem sırası: [Yeni Özellik Geliştirme ve Kaynak Taşıma](../../docs/FEATURE-WORKFLOW.tr.md).


## 2026-12-06 kaynak yüklemeleri

Bu klasörde sekiz ham JS girdisi bulunur:

- `efem360 YouTube Akıllı Otomatik Beğeni.js`
- `efem360 YouTube Beğenmeme Sayacı.js`
- `efem360 YouTube Gelişmiş Kontrol Paneli.js`
- `efem360 YouTube Kullanıcı Engelleyici.js`
- `efem360 YouTube Oynatma Ekranı Sekmeli Görünüm.js`
- `efem360 YouTube Yaş Sınırı Atlama.js`
- `efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js`
- `efem360 Youtube Arka Planı Değiştir.js`

Orijinaller değiştirilmeden korunur. Yaş Sınırı Atlama kaynağı, üçüncü taraf proxy'ye oturum/yetkilendirme başlığı aktarımı nedeniyle doğrudan modüle taşınmaz.


## dev.41 kaynak kontrolü

Anti-Translate WebExtension modülü `src/modules/anti-translate.js` içinde bulunuyor; ancak PR #8 değişen dosyalarında buna karşılık gelen ham/orijinal JS girdisi görünmüyor. Özgün kaynak sağlandığında bu klasöre ayrı dosya olarak eklenmeli; mevcut dosyaların üzerine yazılmamalı. Kaynak bulunana kadar Anti-Translate kaynak parity tamamlandı olarak işaretlenmemelidir.
