# Değişiklik Günlüğü

Bu günlük kullanıcıya görünen ve proje yapısını etkileyen önemli değişiklikleri kaydeder. En yeni kayıt en üstte tutulur.

## [Unreleased]

### Değiştirildi
- Kaynak arşivi tek bir düz `sources/` klasöründe birleştirildi. 19 ana kaynak ve 5 ek JavaScript dosyası artık aynı dizindedir.
- Kaynak dosyaların özgün içerikleri korunarak eski `original/` ve `incoming/` klasörlerinden taşındı.
- Proje belgeleri daha az sayıda, kapsamı net dokümanda toplandı.

### Eklendi
- Kaynak arşivi için tek giriş noktası ve kaynak köken açıklamaları.
- Mimari, geliştirme/test/CI, modül envanteri, yol haritası, yayın ve lisans belgelerinin birleştirilmiş sürümleri.

## [0.1.0-dev.1] — İlk altyapı

### Eklendi
- Chrome ve Firefox Manifest V3 yapılandırmaları.
- Modül yaşam döngüsü yöneticisi ve tarayıcı yerel depolama adaptörü.
- Ctrl+Alt+Y ile açılan kompakt kontrol paneli.
- 0.5x–5.0x oynatma hızı modülünün ilk WebExtension uygulaması.
- Statik kontrol, test iskeleti ve GitHub Actions workflow.

### Bilinen eksikler
- Kaynak havuzundaki diğer modüller henüz taşınmadı.
- Chrome/Firefox canlı tarayıcı kabul testleri yapılmadı.
- Güncel CI çalıştırması yeşil olarak doğrulanmadı.
- Lisans incelemesi tamamlanmadı.
