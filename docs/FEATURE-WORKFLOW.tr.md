# Yeni Özellik Geliştirme ve Kaynak Taşıma Akışı

Bu belge yeni bir özelliğin kaynak incelemesinden çalışan eklenti modülüne ve gerekiyorsa bağımsız Tampermonkey betiğine nasıl taşınacağını tanımlar.

## Dal ve belge politikası

- `main` ana entegrasyon dalıdır. Değişiklikler kısa ömürlü geliştirme dallarında hazırlanır ve odaklı PR ile doğrulanır.
- Birleştirme, test ve inceleme tamamlandıktan sonra yapılır; mağaza yayını ayrı kararlı sürüm kapısına bağlıdır.
- Yeni Markdown dosyası varsayılan olarak oluşturulmaz. İlgili mevcut belge güncellenir; aynı karar README, roadmap, changelog ve modül envanterinde gereksiz yere tekrarlanmaz.
- Her değişiklikte yalnızca gerçekten etkilenen mevcut kayıtlar güncellenir. Salt kod düzeltmesi için yeni belge açılmaz.

## Dizinlerin görevleri

- Bağımsız Tampermonkey kaynakları: [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda tutulur. Ham UserScript dosyaları bu depoya kopyalanmaz.
- `src/`: Yalnızca Master Hub'ın çalışan WebExtension uygulaması.
- `src/modules/`: Eklentinin gerçekten çalıştırdığı bağımsız WebExtension modülleri.
- `src/shared/`: Birden fazla modülün kullandığı ortak altyapı. Tek modüle özgü kod burada tutulmaz.
- `tests/`: Kaynak eşlemesi, regresyon, modül yaşam döngüsü ve paket/manifest testleri.
- `scripts/`: Kontrol ve Chrome/Firefox derleme araçları.
- `docs/`: Mimari, kararlar, kaynak kökeni, eksikler ve doğrulama sonuçları.

## Zorunlu işlem sırası

1. Özgün kaynak sağlanmışsa [harici kaynak deposunda](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) ilgili betiği bulun ve inceleyin. Ham dosyayı bu depoya eklemeyin; kaynak yoksa yeni bir kaynak dosyası uydurmayın.
2. Özellikleri, alt işlevleri, ayarları, depolama anahtarlarını, olayları, seçicileri, ağ isteklerini, izinleri, bağımlılıkları ve SPA davranışını envantere alın.
3. Kaynak ile mevcut modülleri karşılaştırın; aynı işlevi yeniden yazmadan önce mevcut uygulamayı inceleyin.
4. Eklenti davranışını `src/modules/<module-id>.js` içinde uygulayın ve modül yöneticisine kaydedin. Arşivdeki userscript'i eklentiye uzaktan veya doğrudan enjekte etmeyin.
5. Bağımsız Tampermonkey teslimatını yalnızca ayrı teslimat olarak planlandığında veya kapsam açıkça gerektirdiğinde ayrı bir dosya olarak hazırlayın. Bu dosya WebExtension API'lerine veya eklenti çalışma zamanına bağımlı olamaz. Harici kaynak deposundaki eski dosyaları yeni teslimat gibi göstermeyin.
6. Kaynak dosyayı değiştirmeyin. Aktarılan, değiştirilen, ertelenen ve kapsam dışı bırakılan davranışları [özellik envanterinde](MODULES.tr.md) kaydedin.
7. Saf işlev testleri, DOM/regresyon testleri, statik kontroller ve Chrome/Firefox derlemelerini çalıştırın.
8. Gerçek tarayıcı ve YouTube kabul testlerini otomatik testlerden ayrı kaydedin. Yapılmayan test başarılı olarak işaretlenmez.
9. İlgili mevcut belgeleri ve [değişiklik günlüğünü](../CHANGELOG.tr.md) güncelleyin; yalnızca bilgi gerçekten yeni bir belge gerektiriyorsa yeni dosya oluşturun.

## Tamamlanma ölçütü

Bir özellik; kaynak kökeni, uygulama kapsamı, testleri, bilinen sınırlamaları ve canlı kabul durumu açıkça kaydedildiğinde izlenebilir durumdadır. Bağımsız Tampermonkey sürümü zorunlu bir teslimat olarak kararlaştırılmışsa o da ayrıca tamamlanmalıdır. CI başarısı canlı tarayıcı kabulinin yerine geçmez.

## Anti-Translate kaynak notu

`src/modules/anti-translate.js` mevcut bir WebExtension modülüdür. Eşleşen ham kaynak veya bağımsız userscript harici kaynak deposunda doğrulanmadığından bu modülün kaynak-parity teslimatı tamamlandı olarak gösterilmemelidir. Kaynak bulunursa yalnızca harici kaynak deposunda referans verilir; Master Hub deposuna kopyalanmaz.
