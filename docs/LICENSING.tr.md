# Kaynak Sahipliği ve Lisans Metadata'sı

> **Güncel geliştirme durumu (2026-12-06):** `0.1.0-dev.22` sürümü `fix/dev20-stability` dalında hazırlanıyor; [#5 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) açık ve henüz birleştirilmedi. Dal, `main` kaynak yüklemelerini ve dev.22 özellik paketini içeriyor. CI düzeltmeleri sürüyor; dev.22 Chrome/Firefox derlemesi ve canlı tarayıcı kabulü henüz doğrulanmadı. Yaş Sınırı Atlama kaynağı, Google yetkilendirme başlıklarını üçüncü taraf hesap proxy'sine ilettiği için kapsam dışında. [Gelişmiş Panel Denetimi](../docs/ADVANCED-PANEL-AUDIT.tr.md), [Özellik Envanteri](../docs/MODULES.tr.md) ve [Yol Haritası](../docs/ROADMAP.tr.md) belgelerine bakın.


## Proje sahibinin beyanı

Proje sahibi, çalışma ve kaynak materyallerinin kendisine ait olduğunu, arşivdeki JavaScript dosyalarının lisans başlıklarını ise hayali olarak girdiğini belirtmiştir. Bu proje talimatı kapsamında söz konusu başlıklar gerçek lisans beyanı olarak kabul edilmeyecek; özellik aktarımını engellemek, ertelemek veya sırasını değiştirmek için kullanılmayacaktır.

Bu kayıt proje sahibinin beyanını yansıtır. Yazarlık, sahiplik veya hukuki durumu bağımsız olarak doğrulamaz ve hukuki görüş değildir.

## Aktarım politikası

- Kaynak dosyadaki hayali lisans başlığını aktarım engeli olarak kullanma.
- Kaynak dosyalarını sağlandıkları biçimde koru; metadata'yı sessizce değiştirme.
- Yinelenen ve örtüşen kaynak uygulamalarını davranışlarına göre birleştir.
- Harici kütüphaneleri, uzak betikleri, polyfill'leri, API'leri, proxy uç noktalarını, ağ isteklerini ve veri işleme biçimlerini teknik/güvenlik bağımlılığı olarak incele.
- Eklentiye uzaktan çalıştırılabilir kod ekleme.
- Bir özellik açıkça belgelenmiş ağ isteği gerektirmedikçe kullanıcı verisini yerel tut.
- Kaynak-modül eşlemesini ve bilerek aktarılmayan davranışları belgele.

## Teknik inceleme zorunluluğu sürer

Lisans engelinin olmaması teknik riskleri ortadan kaldırmaz. Özellikle:
- Yaş Sınırı Atlama kaynağı alternatif proxy/ağ yolları kullanır; gizlilik, güvenilirlik ve veri aktarımı incelenmelidir.
- YouTube Music kaynağı oynatma/ses davranışını değiştirir, reklam geçişlerini yönetir ve ses parçalarını IndexedDB'de saklar; kaynak kullanımı ve önbellek temizliği incelenmelidir.
- Ask otomasyonu YouTube'un dahili paneli ve kuyruk kontrolleriyle etkileşir; odak, gezinme ve kısayollar test edilmelidir.
- Abonelik senkronizasyonları YouTube'un dahili uç noktalarını çağırabilir; sonuç kesin değilse kayıtları silme.
- Karaliste ve AI filtreleri büyük akışları tarayabilir; observer, CPU ve bellek maliyetini ölç.

## Tamamlanma kuralı

Hiçbir özellik, arşivdeki lisans başlığı nedeniyle dışarıda bırakılamaz veya ertelenemez. Özellikler teknik bağımlılık, doğruluk, güvenlik, gizlilik, performans veya kabul testleri nedeniyle sıralanabilir. Proje ancak gerçek kaynaklarda bulunan kullanıcıya dönük tüm özellikler ve alt işlevler uygulanıp Chrome ve Firefox'ta kabul edildiğinde tamamlanır.


## dev.22 kaynak ve teslimat kaydı

Yeni dört modül ve iki yeni bağımsız Tampermonkey betiği proje sahibinin GPL-3.0 lisanslı kaynak havuzuna eklenmiştir. `sources/incoming/` altındaki sekiz girdi değiştirilmeden korunur. Harici Return YouTube Dislike servisi ve sağlanan yaş atlatma kaynağı, kaynak kodunun lisansından bağımsız veri akışı/gizlilik incelemesine tabidir.


## dev.22 kaynak ve teslimat kaydı

Yeni dört modül ve iki yeni bağımsız Tampermonkey betiği proje sahibinin GPL-3.0 lisanslı kaynak havuzuna eklenmiştir. `sources/incoming/` altındaki sekiz girdi değiştirilmeden korunur. Harici Return YouTube Dislike servisi ve sağlanan yaş atlatma kaynağı, kaynak kodunun lisansından bağımsız veri akışı/gizlilik incelemesine tabidir.
