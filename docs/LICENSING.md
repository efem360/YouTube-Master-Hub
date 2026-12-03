# Lisans ve Kaynak Atıf İncelemesi

## Temel kural

Kaynak klasöründe tek bir lisans bulunduğu varsayılmaz. Her userscript kendi başlığı, yazarı, lisans bildirimi ve bağımlılıklarıyla ayrı değerlendirilir. Kaynak dosyalar arşivde özgün halleriyle tutulur.

## İnceleme adımları

Her kaynak için aşağıdakiler kaydedilmelidir:

- Dosya adı ve kaynak URL'si.
- Yazar ve telif bildirimi.
- Açıkça belirtilmiş lisans; belirtilmemişse dağıtım izni varmış gibi davranılmaz.
- İçerdiği üçüncü taraf kod ve kütüphaneler.
- Harici polyfill, API, proxy, reklam atlama veya veri aktarım noktaları.
- Lisansın türev çalışma, dağıtım ve atıf yükümlülükleri.
- Eklentiye taşınan kodun kaynakla ilişkisi ve yapılan değişiklikler.

## Şu ana kadar görülen lisans bildirimleri

İlk kaynak başlığı incelemelerinde canlı sohbeti gizleme, oynatma hızı, otomatik oynatma ve Premium Logo betiklerinde GPL-3.0 bildirimi görülmüştür. Bu tespit diğer dosyaların lisansını belirlemez; 24 kaynağın her biri ayrı incelenmelidir.

## Dağıtım kararı

Lisans uyumluluğu tamamlanmadan kaynaklardan türetilmiş tüm kodu tek bir dağıtılabilir pakette birleştirmek doğru değildir. Lisansı belirsiz dosyalar dağıtım için temizlenmiş kabul edilmez. Gerekli lisans metinleri, telif ve atıf bildirimleri pakette korunmalıdır.

Bu belge hukuki görüş değildir; dağıtım öncesi lisans uyumluluğunun teknik kaydını tutar.


## Kaynak başlıklarından yapılan ilk envanter (2026-12-03)

Bu kontrol yalnızca userscript metadata başlıklarını ve başlıklarda açıkça görülen bağımlılık bildirimlerini kapsar; hukuki uygunluk onayı değildir.

- Ana 19 dosyadan 16'sında `@license GPL 3.0`, iki Master Hub dosyasında `@license MIT` bildirimi görülür. Ana havuzdaki `efem360 YouTube Sekmeli Görünüm.js` dosyasında lisans bildirimi yoktur.
- Beş ek dosyadan `Master-Hub.js` ve `Youtube Music Control paneli.js` MIT bildirimi taşır. `Youtube Otomatik Soru Sordur.js`, `Youtube Abone Kontrolü yap.js` ve `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` başlıklarında lisans bildirimi görülmez.
- Sekmeli Görünüm, uzaktaki GitHub CSS/JavaScript kaynaklarına ve GreasyFork üzerindeki Vanilla JS Dialog betiğine başvurur. Sabitleme ve lisans/atıf incelemesi olmadan taşınmamalıdır.
- Kullanıcı Engelleyici harici GM4 polyfill kullanır; eklentiye uzaktan çalıştırılabilir kod eklenmemelidir.
- Yapay Zeka İçerik Filtresi kaynak açıklamasında MIT lisanslı bir projeden fork edildiğini belirtir; upstream lisansı ve atıf yükümlülükleri ayrıca doğrulanmalıdır.
- Yaş Sınırı Atlama proxy/harici ağ davranışı içerir. Güvenlik ve gizlilik incelemesi tamamlanmadan dağıtım kapsamına alınmamalıdır.

Tamamlanması gerekenler: lisans metinlerinin ve upstream telif sahiplerinin doğrulanması, türetilmiş kod/bağımlılık lisanslarının incelenmesi, gerekli LICENSE/NOTICE kayıtlarının pakete eklenmesi. Metadata başlığındaki ifade tek başına lisans uyumluluğunu kanıtlamaz.


## Panel görsel dili atfı

YouTube Master Hub panelinin 0.1.0-dev.4 sürümündeki görsel düzen ve stil dili, kendi [efem360 Google Control Panel](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-Google-ControlPanel) v4.1.9 kaynağından uyarlanmıştır. Kaynak dosyanın başlığında GPL-3.0 lisansı ve Kemal Kalender yazarlığı belirtilir; kaynak depoda GPL lisans metni bulunur. Uyarlama YouTube Hub'ın panel sunumuyla sınırlıdır; Google panelinin işlev kodu kopyalanmamıştır. Kaynak atfı ve lisans koşulları korunmalıdır.


## dev.13 kaynak eşlemesi

- `hide-masthead`, `shorts-auto-skip` ve `auto-like-at-progress` davranışları `sources/efem360 Master-Hub.js` v2.2.0 dosyasındaki MIT lisanslı Master Hub kaynağına dayanır. Uygulamalar WebExtension mimarisi için bağımsız olarak yeniden yazılmıştır; kaynak dosya değiştirilmemiştir. MIT telif/lisans bildirimi dağıtım paketinde korunmalıdır.
- `hide-comments`, kullanıcının talebine göre bu depoda bağımsız yazılmış CSS tabanlı bir görünüm modülüdür; başka bir kaynak dosyadan kod kopyalamaz.
- `comments-layout-cleanup` için ayrı kaynak dosya GPL-3.0 bildirimi taşır. Master Hub içindeki yorumları yana taşıma işleviyle benzerlik bulunduğundan lisans/atıf değerlendirmesi tamamlanmadan bu modül taşınmayacaktır.
- `auto-like-at-progress`, GPL-3.0 bildirimi taşıyan ayrı `efem360 YouTube Akıllı Otomatik Beğeni.js` dosyasından değil, MIT lisanslı Master Hub 2.2.0 içindeki otomatik beğeni işlevinden yeniden uygulanmıştır.


## 0.1.0-dev.15 kaynak taşıma kaydı

dev.15'te eklenen `hide-shorts`, `comments-side`, `hide-community-posts` ve `hide-feed-ads` modülleri, başlığında MIT bildirimi bulunan `sources/efem360 Master-Hub.js` v2.2.0 içindeki CSS davranışlarından yeniden yazıldı. Dört modül de kaynak dosyadan ayrı WebExtension uygulamasıdır; kaynak arşivi değiştirilmedi. MIT lisansının telif ve lisans bildirimi yükümlülükleri dağıtımda korunmalıdır.

Canlı sohbeti gizleme ve otomatik oynatmayı kapatma için arşivde bulunan modül taslakları aktif manifestte değildir. Bu kaynakların lisans/uyumluluk ve canlı kabul engelleri çözülmeden dev.15 paketine alınmamıştır. GPL-3.0 lisanslı ayrı Yorum Sütunu ve Temizlik Düzeni kaynağı da taşınmamıştır.
