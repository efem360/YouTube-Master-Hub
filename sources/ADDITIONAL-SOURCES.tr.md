# Ek Kaynak Girdileri

> **Güncel geliştirme durumu (2026-12-06):** `0.1.0-dev.22` sürümü `fix/dev20-stability` dalında hazırlanıyor; [#5 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) açık ve henüz birleştirilmedi. Dal, `main` kaynak yüklemelerini ve dev.22 özellik paketini içeriyor. CI düzeltmeleri sürüyor; dev.22 Chrome/Firefox derlemesi ve canlı tarayıcı kabulü henüz doğrulanmadı. Yaş Sınırı Atlama kaynağı, Google yetkilendirme başlıklarını üçüncü taraf hesap proxy'sine ilettiği için kapsam dışında. [Gelişmiş Panel Denetimi](../docs/ADVANCED-PANEL-AUDIT.tr.md), [Özellik Envanteri](../docs/MODULES.tr.md) ve [Yol Haritası](../docs/ROADMAP.tr.md) belgelerine bakın.


Bu beş dosya ayrıca sağlanmış ve ana havuzdaki 23 dosyanın yanında korunmuştur. Benzer isimli ana kaynakların yerine geçmezler.

| Dosya | Başlık metadata'sı | Özellik ailesi | Aktarım notları |
|---|---|---|---|
| Master-Hub.js | 2.2.0 / Kemal Kalender | Ek Master Hub görüntüsü | JavaScript gövdesi efem360 Master-Hub.js ile birebir aynıdır; yalnızca metadata başlığı farklıdır. |
| Youtube Music Control paneli.js | 7.0.0 / başlıkta Berumic yazıyor | YouTube Music kontrol paketi | Proje sahibi çalışmanın kendisine ait olduğunu belirtmiştir. Birleştirmeden önce benzersiz oynatma, EQ, tema, yüzen arayüz ve önbellek işlevlerini ana Music kaynağıyla karşılaştır. |
| Youtube Otomatik Soru Sordur.js | 0.19 / incelenen başlıkta yazar alanı belirlenemedi | Otomatik Özet / Ask otomasyonu | Proje sahibi çalışmanın kendisine ait olduğunu belirtmiştir. İstemleri, oynatma listesi yönetimini, sohbet kontrollerini, kuyruk eylemlerini ve kısayolları ana Özetleyici kaynağıyla karşılaştır. |
| Youtube Abone Kontrolü yap.js | 36.19 / başlıkta nagomi yazıyor | Abonelik kontrolü ve senkronizasyonu | Proje sahibi çalışmanın kendisine ait olduğunu belirtmiştir. API sayfalamasını, iframe yedeğini, senkronizasyon zamanlamasını ve kayıt temizliğini vurgulayıcı kaynakla karşılaştır. |
| YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js | 3.0 / başlıkta Nyvronis yazıyor | Yalnızca abonelik öneri filtresi | Proje sahibi çalışmanın kendisine ait olduğunu belirtmiştir. Transliterasyonu, ad eşleşmesini, sayfa kapsamını ve abonelik payload çıkarımını ana filtre kaynağıyla karşılaştır. |

## Sahiplik ve metadata

Proje sahibi tüm çalışma/kaynak materyalinin kendisine ait olduğunu ve lisans başlıklarını hayali olarak girdiğini belirtmiştir. Başlıklardaki yazar adları ve lisans etiketleri kaynak metadata'sı olarak korunur; bağımsız sahiplik kanıtı veya aktarım engeli sayılmaz. Bu kayıt proje sahibinin beyanıdır, bağımsız hukuki doğrulama değildir.

## Teknik inceleme kuralları

- Sağlanan her kaynak dosyayı değiştirmeden koru.
- Örtüşen betikleri birleştirmeden önce davranışları ve bağımlılıkları karşılaştır.
- Harici istekleri, API uç noktalarını, depolama anahtarlarını, izinleri, güncelleme adreslerini, proxy kullanımını, gizlilik ve güvenliği incele.
- Eklentiye uzaktan çalıştırılabilir kod kopyalama.
- Seçilen temel sürümü ve bilerek aktarılmayan davranışları docs/MODULES.tr.md içinde kaydet.

## Kod gövdesi karşılaştırması — 2026-12-06

Dört ek JS dosyası, aynı depodaki efem360 karşılıklarıyla metadata bloğu hariç karşılaştırıldı:

| Ek dosya | Karşılaştırılan efem360 dosyası | Sonuç |
|---|---|---|
| `Youtube Abone Kontrolü yap.js` | `efem360 YouTube Abone Kanal Vurgulayıcı.js` | Metadata dışında JavaScript gövdesi birebir aynı. Yeni özellik veya yeni kod farkı yok. |
| `Youtube Music Control paneli.js` | `efem360 YouTube Music Kontrol Merkezi.js` | Metadata dışında JavaScript gövdesi birebir aynı. Yeni özellik veya yeni kod farkı yok. |
| `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` | `efem360 YouTube Abonelik Filtresi.js` | Metadata dışında JavaScript gövdesi birebir aynı. Yeni özellik veya yeni kod farkı yok. |
| `Youtube Otomatik Soru Sordur.js` | `efem360 YouTube Otomatik Özetleyici.js` | Gövdeler farklı. efem360 sürümünde ek `labelTexts` tanımı ve daha geniş Türkçe/İngilizce/Japonca Ask/özet etiket eşleştirmeleri bulunuyor. |

Bu karşılaştırma kaynak dosyalarının mevcut depo kopyaları arasında yapılmıştır; canlı YouTube davranışının aynı olduğunu kanıtlamaz. Üç birebir kopya ayrı özellik olarak tekrar geliştirilmemelidir. Otomatik Özetleyici için iki sürümün farklı davranışları kaynak bazında eşleştirilmeli; mevcut efem360 sürümündeki ek etiket kapsamı kaybedilmemelidir.

## Master Hub görüntü karşılaştırması

Master-Hub.js ve efem360 Master-Hub.js dosyalarının userscript metadata bloklarından sonraki JavaScript gövdeleri birebir aynıdır. Dosyalar metadata başlık alanları ve uzunluk bakımından farklıdır. Aktarımda ana kataloglanmış temel olarak efem360 Master-Hub.js kullanılır; ek görüntü değiştirilmeden korunur.

## dev.16 aktarım notu

Abonelik kontrolü ve filtre varyantları 1. Fazda kalır; kaynak alt işlevlerinin bir kısmı henüz eklentide yoktur. Music ve Ask varyantları 2. Fazdadır ve tüm kısmi aktarımlar tamamlandıktan sonra eklenecektir.


## sources/incoming — 2026-12-06

`main/sources/incoming/` altında sekiz yeni ham JavaScript girdisi korunur: Akıllı Otomatik Beğeni, Beğenmeme Sayacı, Gelişmiş Kontrol Paneli, Kullanıcı Engelleyici, Oynatma Ekranı Sekmeli Görünüm, Yaş Sınırı Atlama, Yorum Sütunu ve Temizlik Düzeni, Youtube Arka Planı Değiştir. Bu dosyalar özgün girdi olarak bırakılır; uygulama karşılıkları ayrı modüllerde hazırlanır. Dört dev.22 modülünün durumu [Özellik Envanteri](../docs/MODULES.tr.md) içindedir.


## sources/incoming — 2026-12-06

`main/sources/incoming/` altında sekiz yeni ham JavaScript girdisi korunur: Akıllı Otomatik Beğeni, Beğenmeme Sayacı, Gelişmiş Kontrol Paneli, Kullanıcı Engelleyici, Oynatma Ekranı Sekmeli Görünüm, Yaş Sınırı Atlama, Yorum Sütunu ve Temizlik Düzeni, Youtube Arka Planı Değiştir. Bu dosyalar özgün girdi olarak bırakılır; uygulama karşılıkları ayrı modüllerde hazırlanır. Dört dev.22 modülünün durumu [Özellik Envanteri](../docs/MODULES.tr.md) içindedir.
