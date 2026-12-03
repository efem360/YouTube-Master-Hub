# Değişiklik Günlüğü

Bu dosyada her geliştirme sürümünün kapsamını, kullanıcıya yansıyan değişiklikleri ve doğrulama durumunu kaydediyorum. Sürümler yeni tarihten eskiye doğru sıralanır. Bir sürümde değişiklik yoksa ilgili başlığı eklemiyorum; kaldırılan veya sonraki sürüme ertelenen özellikleri ayrıca belirtiyorum.

## 0.1.0-dev.15 — Panel hataları ve dört yeni kaynak özelliği

### Düzeltildi
- Kategori başlıklarının yalnızca simge değiştirmesine neden olan CSS çakışması giderildi. Gizli kategori ızgaralarına açık `display:none !important` kuralı eklendi.
- `[hidden]` niteliğinin `.new-dot { display:inline-block }` kuralıyla geçersiz kılınması düzeltildi. Artık yalnızca mevcut sürümde eklenen özelliklerin kırmızı işareti görünür.
- Sabit bölümünün açık kalması korundu; bu bölümde daraltma düğmesi bulunmaz.

### Değiştirildi
- Otomatik Beğeni ayarlarına **Sıfırla** düğmesi eklendi. Düğme hem paneldeki sayacı hem de tarayıcı depolamasındaki toplam değeri sıfırlar.
- Kısayollar alanında yalnızca **İzleme Geçmişi** bırakıldı. Abonelikler, oynatma listeleri, hesap bağlantıları, kimlik kopyalama kontrolleri ve çalışmayan Bilgi Kartları düğmesi kaldırıldı.
- Kategori başlıkları gerçek içerik görünürlüğünü ve `aria-expanded` durumunu birlikte günceller.

### Yeni özellikler
- **Shorts İçeriklerini Gizle:** Ana sayfa, arama ve öneri akışlarındaki Shorts kartlarını gizler.
- **Yorumları Yan Sütuna Taşı:** 1100 px ve üzeri ekranlarda yorum alanını video ile öneriler arasındaki sütuna yerleştirir.
- **Topluluk Gönderilerini Gizle:** Akışlardaki topluluk gönderisi alanlarını gizler.
- **Akış Reklamlarını Gizle:** Bilinen YouTube akış reklam kartlarını gizler.
- Dört yeni özellik de varsayılan olarak kapalıdır; kapatıldığında ekledikleri stil öğelerini kaldırır. MIT lisanslı `sources/efem360 Master-Hub.js` v2.2.0 davranışlarından bağımsız WebExtension modülleri olarak yeniden yazılmıştır.

### dev.14 canlı testinden gelen sonuç
- Kullanıcı, otomatik beğeni işlemini, beğeni anında sayaç artışını ve eşik/sayaç yan yana düzenini başarılı buldu.
- Kategori içeriklerinin gerçekte gizlenmediğini, kısayolların çoğunun yanlış olduğunu ve Bilgi Kartları düğmesinin yalnızca ayar sayfasını açtığını bildirdi. Bu sorunlar dev.15'te düzeltildi.
- dev.15 için otomatik CI ve Chrome/Firefox canlı kabul testleri bu kayıt oluşturulurken henüz tamamlanmamıştı.

---

## 0.1.0-dev.14 — Panel düzeni, hızlı erişim ve sayaç düzeltmesi

### Düzeltildi
- Otomatik Beğeni sayacı, özellik ayrıntısı açıkken beğeni gerçekleştiği anda ekranda güncellenir.
- Aynı videoya tekrar dönüldüğünde aynı oturum içinde ikinci kez sayılmasını önlemek için video kimliği bazında tekrar kontrolü ekledim.

### Değiştirildi
- Beğeni eşiği artık açılır listeden seçilmek yerine 1–100 arasında elle girilir ve Onayla düğmesiyle kaydedilir.
- Beğeni eşiği ve toplam sayaç daha dar, yatay bir düzende gösterilir.
- Oynatıcı ve Abonelikler dahil kategoriler için daraltma davranışı eklendi; ancak dev.14 canlı testinde içerik gizlenmediği ve yalnızca simgenin değiştiği görüldü. Bu hata dev.15'te düzeltildi.
- Kısayollar ve bilgi bölümüne çeşitli YouTube bağlantıları eklendi; dev.14 canlı testinde İzleme Geçmişi dışındaki bağlantılar hatalı bulundu ve dev.15'te kaldırıldı.
- Kullanıcı ve kanal kimliği kopyalama kontrolleri eklendi; dev.15'te hatalı kısayol alanının tamamıyla birlikte kaldırıldı.
- Bilgi Kartları kontrolünün YouTube ayarını gerçekten değiştirmediği, yalnızca ayar sayfasını açtığı kullanıcı testinde görüldü; düğme dev.15'te kaldırıldı.
- Özellik açıklamalarını teknik uygulama ayrıntılarından arındırıp daha anlaşılır Türkçeyle yeniden yazdım.

### Doğrulama
- GitHub Actions run [47197629409](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47197629409) başarılı.
- `npm run check` başarılı; 49 otomatik testin tamamı geçti.
- Chrome ve Firefox paketlemeleri ile iki artifact yüklemesi başarılı.
- Kullanıcı dev.14 canlı testini gerçekleştirdi; otomatik beğeni, anlık sayaç ve kompakt ayar düzeni başarılı bulundu. Kategori daraltma ve kısayol hataları dev.15'e aktarıldı.

---

