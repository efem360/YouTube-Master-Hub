# Proje Yol Haritası

Bu yol haritası zorunlu aktarım sırasını tanımlar. Bir kaynak dosyanın arşivlenmiş olması veya bir özelliğin kısmen bulunması, tamamlandığı anlamına gelmez.

## Tamamlanma sözleşmesi

Proje ancak arşivdeki 28 JavaScript kaynak dosyasında gerçekten bulunan kullanıcıya dönük her özellik ve alt işlev:
1. eklentiye aktarılıp kabul kriterlerini geçtiğinde veya
2. kaynak dosyanın gövdesinde gerçekte bulunmadığı doğrulandığında (örneğin dosya adı/gövde uyuşmazlığı) ve bu durum belgelendiğinde tamamlanmış sayılır.

Bu projede lisans kaynaklı bir dışlama veya erteleme yoktur. Proje sahibi çalışmanın kendisine ait olduğunu ve kaynak dosyalarındaki lisans başlıklarını hayali olarak girdiğini belirtmiştir. Bu nedenle bu başlıklar aktarım engeli olarak kullanılmayacaktır. Teknik doğruluk, güvenlik, gizlilik, YouTube uyumluluğu, performans ve tarayıcı kabul testleri zorunludur.

Başarılı derleme veya CI, YouTube üzerinde canlı davranışın kanıtı değildir. Tamamlanma için kaynak-özellik eşlemesi, otomatik kontroller, Chrome ve Firefox kabul testleri ve aktarılmamış hiçbir kaynak özelliği kalmadığının doğrulanması gerekir.

## Mevcut aşama — 0.1.0-dev.16

**Aşama: 1. Faz — kısmen aktarılmış özellikleri tamamlama. 1. Faz henüz tamamlanmadı.**

Ana dalda panele kayıtlı 19 özellik bulunuyor. Kaynak arşivinde 28 JavaScript dosyası var: ana havuzda 23 dosya ve ayrıca sağlanan beş dosya. Her dosya birden fazla bağımsız işlev içerebildiği için dosya sayısı ile özellik sayısı aynı ölçü değildir.

### dev.15 tabanı
- [x] Kategori daraltma, Sabit bölümünün davranışı, otomatik beğeni sayacı sıfırlama, kısayol temizliği ve yeni özellik işaretinin görünürlüğü için düzeltmeler kaydedildi.
- [x] Dört isteğe bağlı özellik eklendi: Shorts Kartlarını Gizle, Yorumları Yan Sütuna Taşı, Topluluk Gönderilerini Gizle ve Akış Reklamlarını Gizle.
- [x] Daha önce kaydedilen dev.15 CI çalışmasında 56 test ve Chrome/Firefox paketlemeleri başarılı oldu.
- [ ] dev.15'in YouTube üzerinde Chrome ve Firefox canlı kabul testi bekliyor.

### dev.16 değişiklikleri
- [x] Otomatik Beğeni: izlenme eşiğini gösteren kırmızı ilerleme işareti eklendi.
- [x] Otomatik Beğeni: kalıcı hata ayıklama kayıt seçeneği eklendi.
- [x] Shorts Otomatik Geçiş: yeşil/turuncu/kırmızı eşikli yüzen yüzde göstergesi ve kapatıldığında temizleme eklendi.
- [x] Abonelik kayıtları: kanal ID ve handle eşleşmesine ek olarak normalize edilmiş kanal adı eşleştirmesi eklendi.
- [x] Abonelik kayıtları: Abonelikler sayfasında otomatik DOM yükleme/tarama, görünür ilerleme ve iptal eklendi. Eski kayıtlar birleştirilir; tarama kayıtları silmez.
- [x] Abonelik filtresi: abonelik kayıtları güncellendiğinde bellekteki indeksini yeniler ve normalize edilmiş ad eşleşmesini temkinli biçimde kullanır.
- [x] Yorumları Yan Sütuna Taşı: kaynakta bulunan küçük resim boyutu, tanıtım/çip temizliği ve bilinen reklam alanı seçicileri eklendi.
- [x] Katıl'a Özel Videoları Gizle: rozetin üst öğesinde aria-hidden=true bulunması nedeniyle rozetin yok sayılması engellendi; canlı kabul testi hâlâ gerekli.
- [x] dev.16 CI 47280632833 başarılı: 63/63 test, Chrome/Firefox derlemeleri ve iki artifact yüklemesi.
- [ ] dev.16'nın YouTube üzerinde Chrome ve Firefox canlı kabul testi.
- [ ] dev.15 → dev.16 yükseltme yolunu ve mevcut ayarların korunmasını doğrula.

### 1. Faz — kısmi aktarımlarda kalan işler
Bunlar tamamlanmadan hiç aktarılmamış özelliklere başlanmayacak.

1. **Abone kanal kontrolü / senkronizasyon**
   - InnerTube browse continuation sayfalaması ve tüm sonuçların toplanması.
   - API yetkilendirme/başlık oluşturma ve yedek davranış.
   - Iframe üzerinden abonelik sayfası yedek yöntemi.
   - Yalnızca abonelikten çıktığı kesin doğrulanan kanalları güvenli biçimde silme.
   - Altı saatlik tam senkronizasyon, saatlik durum kontrolü ve güvenli iptal.
   - Geçerli kanalın abonelik durumunu izleme.
   - İlerleme/başlık durumu, kayıtlı kanalları listeleme, sıfırlama/yeniden eşitleme ve sürüm güncelleme bildirimi.
   - dev.16'daki DOM taraması bu kaynak işlevlerinin yerine geçmez.

2. **Gelişmiş yalnızca abonelik filtresi**
   - Eski /c/ ve /user/ kanal kimlikleri.
   - Tam transliterasyon varyantları ve sağlam kanal adı normalizasyonu.
   - Browse payload, InnerTube yanıtı ve izleme sayfası verisi çıkarımı.
   - Abone olunan video ID indeksleme ve continuation destekli kayıt toplama.
   - Kaynaktaki tüm sayfa kapsamı ve filtre kontrolleri.
   - Bilinmeyen/kararsız kartları koru; güvenilir kanıt olmadan hiçbir kartı gizleme.

3. **Katıl'a özel içerik filtresi**
   - Ana sayfa, arama, izleme önerileri, oynatma listeleri, Shorts, mobil düzen ve farklı arayüz dillerinde rozet algılamasını doğrula.
   - SPA gezinmesi ve dinamik rozet değişikliklerinden sonra gizleme ve geri yüklemeyi doğrula.

4. **Yorum sütunu / temizlik**
   - Kaynaktaki tüm kalan seçicileri ve responsive kuralları dev.16 uygulamasıyla karşılaştır.
   - Yorum konumu, kaydırma, dar ekran geri dönüşü ve kapatma temizliğini doğrula.

5. **Otomatik Beğeni ve Shorts Otomatik Geçiş**
   - dev.16 işaretini, hata ayıklama anahtarını, eşik işlemini, sayaç sıfırlamayı, HUD'ı, eşikleri, gezinmeyi ve temizliği canlı test et.
   - Bu aktarımlar tamamlandı olarak işaretlenmeden önce kaynak/eklenti davranış farklarını gider.

## 2. Faz — henüz entegre edilmemiş özellikler

Yalnızca 1. Fazdaki tüm işler tamamlandıktan sonra, henüz aktarılmamış kaynak özellikleri aşağıdaki sırayla tek tek eklenecek:

1. Karaliste ve beyazliste yöneticisi: kanal/video/yorum filtreleme, joker karakter eşleşmesi, hızlı ekleme kontrolleri, duraklatma davranışı, ayarlanabilir tarama ve istatistikler.
2. Return YouTube Dislike: API sorgusu, sayılar, oran/çubuk, biçimlendirme ve Shorts desteği.
3. Otomatik Oynatmayı Kapat: oynatma listesi sonraki video, kanal tanıtımları, ana sayfa önizlemeleri ve Shorts tekrarı.
4. Canlı Sohbeti Varsayılan Olarak Gizle: ilk açılışta kapatma, gecikmeli DOM işleme ve SPA durumunu koruma.
5. Yapay Zeka İçerik Filtresi: Made with AI algılama, gizle/soluklaştır modları, önbellek, sayaçlar ve kontroller.
6. Otomatik Özet / Ask otomasyonu: dil algılama, özel istemler, oynatma listesi modu, sohbet kontrolleri, kuyruk eylemleri, tanılama ve kısayollar.
7. YouTube Music Kontrol Merkezi: Opus tercihi, ses durumu, tekrar, otomatik duraklatma yönetimi, reklam geçişleri, beş bantlı EQ, önayarlar, preamp, temalar, yüzen arayüz, yerel ayar entegrasyonu ve IndexedDB önbelleği.
8. Yorumcu Kanal Adları: desteklenen yorum, canlı sohbet, Music ve Studio alanlarında @handle yerine kanal adını çözümleme.
9. Yaş Sınırı Atlama: kaynağın gerçek oynatma/yanıt yedek davranışlarını yalnızca proxy/ağ bağımlılıklarının teknik ve gizlilik incelemesinden sonra uygula.
10. Sekmeli İzleme Görünümü: arşivde Sekmeli Görünüm adlı dosyanın JavaScript gövdesi şu anda Yaş Sınırı Atlama kaynağıyla birebir aynı. Dosya adından sekme işlevi uydurma. Gerçek bir sekmeli görünüm kodu sağlanırsa veya ayrıca tanımlanırsa yeniden değerlendir.

Birbiriyle örtüşen kaynaklar ayrı ayrı kopyalanmayacak; davranışları birleştirilecek. Music ve Ask kaynak varyantları, abonelik kontrolü varyantları ve Master Hub görüntüleri aynı davranış için tek uygulamada birleştirilecek.

## 3. Faz — nihai tamamlama ve yayın

- [ ] Her kaynak dosya ve kullanıcıya dönük alt işlev için kaynak-modül eşlemesi var.
- [ ] Kısmen aktarılmış özellik kalmadı.
- [ ] Hiç aktarılmamış kaynak özelliği kalmadı.
- [ ] Tüm modüllerde yaşam döngüsü temizliği, depolama geçişi ve hata yönetimi var.
- [ ] Otomatik testler başarılı.
- [ ] Chrome ve Firefox paketlemeleri başarılı.
- [ ] Her özellik için Chrome ve Firefox canlı kabul testleri başarılı.
- [ ] dev.15 → dev.16 ve nihai sürüme yükseltme testi başarılı.
- [ ] Performans ve boşta kaynak tüketimi ölçüldü.
- [ ] Son changelog, kaynak kataloğu, özellik envanteri ve yayın notları dağıtılan kodla aynı.

Herhangi bir kaynak özelliği veya alt işlev eklenmeyi, test edilmeyi ya da eşleştirilmeyi bekliyorsa proje tamamlandı olarak adlandırılmayacak.
