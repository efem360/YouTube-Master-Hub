# Yeni Özellik Geliştirme ve Kaynak Taşıma Akışı

**Güncel temel:** dev.41 · [CHANGELOG.tr.md](../CHANGELOG.tr.md) · [ROADMAP.tr.md](ROADMAP.tr.md)


Bu belge yeni özelliklerin kaynak dosyadan panele ve bağımsız Tampermonkey betiğine taşınması için esas süreçtir.

## Dizinlerin görevleri

- `sources/incoming/`: Yeni eklenmek üzere sağlanan ham/orijinal JavaScript kaynaklarını buraya koyun. Bu dosyalar inceleme ve geliştirme girdisidir; değiştirilmeden korunur.
- `sources/` kökü: Tamamlanmış, efem360 adlandırma ve metadata biçiminde hazırlanmış bağımsız Tampermonkey `.js` dosyaları burada bulunur. Yeni özellik için oluşturulan son kullanıcı betiği bu dizine eklenir.
- `src/modules/`: Aynı özelliğin tarayıcı eklentisi içindeki modül uygulaması burada bulunur. Panel bu modülleri yönetir; `sources/` içindeki betikleri doğrudan çalıştırmaz.
- `docs/`: Kaynak kökeni, davranış eşlemesi, kararlar, eksikler, bağımlılıklar ve test sonuçları ilgili Markdown belgelerinde tutulur.

## Zorunlu işlem sırası

1. Kullanıcının sağladığı yeni/orijinal JS dosyasını `sources/incoming/` dizinine ekleyin. Dosya adı ve özgün metadata mümkün olduğunca korunur.
2. Kaynağı bütünüyle inceleyin: tüm özellikler, alt işlevler, ayarlar, depolama anahtarları, olaylar, seçiciler, ağ istekleri, izinler, bağımlılıklar ve SPA davranışı envantere alınır.
3. Kaynağın davranışını `src/modules/<module-id>.js` içinde WebExtension mimarisine uygun şekilde uygulayın ve panele kaydedin. Kaynak betiği eklentiye doğrudan enjekte etmeyin.
4. Aynı özelliği bağımsız Tampermonkey betiği olarak `sources/efem360 YouTube <Özellik Adı>.js` konumunda oluşturun. Başlık, yazar, namespace ve açıklama mevcut efem360 betiklerinin biçimini izler. Betik, WebExtension API'lerine veya eklenti çalışma zamanına bağımlı olamaz.
5. Eklenti modülü ve Tampermonkey betiği mümkün olduğunca aynı kullanıcı davranışını ve ayarları sunmalıdır. Ortam farkları nedeniyle ayrışan noktalar ilgili Markdown kaydında açıkça belirtilir.
6. Kaynak dosyayı değiştirmeyin; kaynak ile iki uygulama arasındaki davranış farklarını belgelerde izlenebilir tutun.
7. Birim/DOM testlerini ve statik kontrolleri çalıştırın. Ardından Chrome, Firefox ve Tampermonkey kurulumlarını ayrı ayrı gerçek kullanımda doğrulayın. Yapılmayan test yapılmış gibi yazılmaz.
8. `docs/MODULES.tr.md`, `docs/ROADMAP.tr.md`, `CHANGELOG.tr.md` ve gerektiğinde mimari/geliştirme belgelerini aynı değişiklik kapsamında güncelleyin.

## Yeni JS dosyasını nereye yüklemelisiniz?

Yeni özellik için elinizdeki ham/orijinal JS dosyasını şu klasöre yükleyin:

`sources/incoming/`

Örnek: `sources/incoming/youtube-feature-original.js`

Bu kaynak incelenip özellik tamamlandığında ben:
- eklenti modülünü `src/modules/` altına,
- efem360 biçimindeki bağımsız Tampermonkey betiğini `sources/` köküne,
- gerekli açıklama ve durum kayıtlarını `docs/` altına eklerim.

Tamamlanmış Tampermonkey dosyasını sizin ayrıca hazırlamanız veya `src/modules/` içine koymanız gerekmez.

## Tamamlanma ölçütü

Bir özellik ancak kaynak davranış eşlemesi, panel entegrasyonu, bağımsız Tampermonkey dosyası, dokümantasyon ve ilgili testler tamamlandığında teslim edilmiş sayılır. CI başarısı canlı tarayıcı testinin yerine geçmez. Bilinen sınırlamalar ve test edilmeyen ortamlar açıkça belirtilir.


## dev.22 teslimat örneği

- `blacklist-manager`: `src/modules/blacklist-manager.js` ve `sources/efem360 YouTube Kullanıcı Engelleyici.js`.
- `tabbed-watch-layout`: `src/modules/tabbed-watch-layout.js` ve `sources/efem360 YouTube Sekmeli Görünüm.js`.
- `return-dislike-display`: `src/modules/return-dislike-display.js` ve `sources/efem360 YouTube Beğenmeme Sayılarını Göster.js`.
- `custom-wallpaper`: `src/modules/custom-wallpaper.js` ve `sources/efem360 YouTube Duvarkağıdı Oluştur.js`.
- Yaş Sınırı Atlama, üçüncü taraf proxy'ye Google yetkilendirme başlıkları aktardığı için bu sürümde taşınmadı.


## dev.41 teslimat denetimi

Anti-Translate modülü `src/modules/anti-translate.js` içinde mevcut; ancak PR #8 değişen dosya listesinde eşleşen ham kaynak `sources/incoming/` ve bağımsız userscript `sources/` dosyası görünmüyor. Kaynak kökeni ve çift teslimat tamamlanmadan modül kaynak parity tamamlandı olarak işaretlenmemelidir.
