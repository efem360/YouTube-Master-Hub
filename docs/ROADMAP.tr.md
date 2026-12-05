# Proje Yol Haritası

Bu yol haritası zorunlu kaynak aktarım sırasını tanımlar. Bir dosyanın arşivlenmiş veya bir özelliğin kısmen uygulanmış olması tamamlandığı anlamına gelmez.

## Tamamlanma sözleşmesi

Proje ancak arşivdeki 28 JavaScript dosyasında gerçekten bulunan kullanıcıya dönük her özellik ve alt işlev uygulanıp kaynağıyla eşleştirildiğinde, test edildiğinde ve Chrome ile Firefox'ta kabul edildiğinde tamamlanmış sayılır. Dosya adı/gövde uyuşmazlığı, doğrulanmış kaynak uyuşmazlığı olarak belgelenir; dosya adından hareketle özellik uydurulmaz.

Lisans kaynaklı dışlama veya erteleme yoktur. Proje sahibi kaynak/çalışmanın kendisine ait olduğunu ve lisans başlıklarını hayali olarak girdiğini belirtmiştir. Bu başlıklar aktarım engeli değildir. Teknik doğruluk, gizlilik, güvenlik, YouTube uyumluluğu, performans ve tarayıcı kabulü zorunludur.

Başarılı derleme veya CI canlı kabul değildir. Projenin tamamlanması; aktarılmamış kaynak özelliği, kısmi aktarım, eksik alt işlev veya çözümlenmemiş kaynak-modül eşlemesi kalmaması demektir.

## Mevcut aşama — 0.1.0-dev.17

**1. Faz: kısmen aktarılmış tüm özellikleri tamamlama. 1. Faz hâlâ açık.**

Panelde yeni **Abonelik Ayarları** kontrolü dâhil 20 kayıtlı özellik bulunuyor. Kaynak arşivinde 28 JavaScript dosyası var: ana havuzda 23, ayrıca sağlanan beş dosya. Bir dosya birden fazla kullanıcıya dönük özellik içerebildiğinden dosya sayısı özellik sayısı değildir.

### dev.16 kullanıcı kabulü

- [x] Proje sahibi dev.16'yı test etti; açma/kapatma veya görsel kullanım sorunu bildirmedi.
- [x] Proje sahibinin açık kabul kuralı gereği dev.16'da yeni eklenen ve olumsuz bildirim almayan işlevler bu testte çalışıyor olarak kaydedildi.
- [x] Geri bildirimde belirtilmeyen tarayıcı veya sürüm bilgisi varsayılmadı.
- [ ] Ayrı test sonucu kaydedilmedikçe dev.15 bağımsız olarak kabul edildi sayılmayacak.

### dev.17 değişiklikleri ve doğrulama

Kod commit'i `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4` CI'dan geçti. Bu sonuç canlı YouTube kabulü değildir.

- [x] **Kompakt İzleme Görünümü**, **Küçük Kenar Önerilenler** olarak yeniden adlandırıldı.
- [x] Otomatik Beğeni eşik girişi 1–99 aralığında daraltıldı; **Toplam Sayaç** ve sayı aynı satıra alındı, yanına küçük sıfırlama kontrolü eklendi, Hata Ayıklama tamamen kaldırıldı.
- [x] **Yorumları Yan Sütuna Taşı**, **Yorumları Video Yanına Taşı** olarak yeniden adlandırıldı.
- [x] Öneri sütunu ekran yüksekliğiyle sınırlandı ve bağımsız dikey kaydırma alanına dönüştürüldü.
- [x] Akış Reklamlarını Gizle, statement banner tanıtımlarını ve Premium mealbar açılır pencerelerini de gizleyecek şekilde genişletildi.
- [x] Oynatıcıda reklam etkinken ve Atla düğmesi etkin olduğunda otomatik tıklama eklendi. Atlanamayan video reklamlarının engellendiği iddia edilmiyor.
- [x] Shorts gizleme, sol gezinme menüsündeki Shorts girişini de kapsayacak şekilde genişletildi.
- [x] Abonelikler kategorisine ayrı **Abonelik Ayarları** aç/kapat kontrolü eklendi.
- [x] Abonelik tarama, durdurma, Abonelikler sayfasını açma ve TXT dışa aktarma işlemleri bu bölüme taşındı.
- [x] Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar, Abonelik Ayarları açık ve en az bir abonelik kaydı hazır olmadan etkinleştirilemez.
- [x] Abonelik Ayarları kapatıldığında ona bağlı abonelik modülleri de kapatılır.
- [x] CI 47542325710 başarılı: `npm run check`, 66/66 test, Chrome/Firefox derlemeleri ve artifact yüklemeleri.
- [ ] dev.17'nin Chrome ve Firefox'ta kullanıcı canlı kabulü.

### 1. Faz — kısmi aktarımlarda kalan işler

1. **Abonelik verisi ve senkronizasyon**
   - dev.17 DOM taraması, yüklenmiş kanal kartlarını toplar, kayıtları birleştirir, iptal edilebilir ve UTF-8 TXT olarak dışa aktarabilir.
   - Kaynakta bulunan InnerTube browse continuation sayfalaması, tüm abonelikleri alma, yetkilendirme/başlık oluşturma ve istek yedeği, iframe yedeği, yalnızca kesin doğrulanan abonelikten çıkış kayıtlarını silme, altı saatlik tam senkronizasyon, saatlik durum kontrolü, geçerli kanal abonelik durumu izleme, kayıtlı kanalları listeleme, sıfırlama/yeniden eşitleme, ilerleme/başlık bildirimi ve sürüm güncelleme bildirimi hâlâ aktarılmalıdır.
   - Eski /c/ ve /user/ kimlikleri eklenmeli; kanal ID, handle ve normalize ad eşleşmesi birlikte ele alınmalıdır.
   - Eksik DOM taraması veya belirsiz API yanıtı nedeniyle mevcut kayıtlar silinmemelidir.

2. **Gelişmiş yalnızca abonelik filtresi**
   - Tam transliterasyon varyantları ve normalizasyon tamamlanmalı.
   - Browse/InnerTube payload ve izleme sayfası verisi çıkarımı tamamlanmalı.
   - Abone olunan video ID indeksi ve continuation destekli toplama eklenmeli.
   - Kaynaktaki tüm sayfa türleri ve filtre kontrolleri karşılanmalı.
   - Bilinmeyen veya eşleşmesi belirsiz kartlar görünür kalmalı.

3. **Katıl'a özel filtre**
   - dev.16 yanlış negatif düzeltmesi kullanıcı tarafından olumsuz bildirilmedi.
   - Kaynakla kalan farklar karşılaştırılmalı; masaüstü/mobil, arama, ana sayfa, izleme önerileri, oynatma listeleri, Shorts, yerelleştirilmiş rozetler, dinamik güncelleme ve geri yükleme test edilmeli.

4. **Yorumları video yanına taşıma / temizlik**
   - dev.17 öneri listesini ekran yüksekliğiyle sınırlar ve bağımsız dikey kaydırma sağlar.
   - Kaynaktaki kalan seçiciler ve responsive kuralları karşılaştırılmalı; video/yorum/öneri genişlikleri, fare tekerleği, dar ekran davranışı ve kapatma temizliği doğrulanmalı.

5. **Otomatik Beğeni ve Shorts Otomatik Geçiş**
   - dev.17 Hata Ayıklama seçeneğini kaldırır ve sayaç tasarımını değiştirir; 1–99 girişi, eşik işareti, video başına tek beğeni, toplam sayaç ve sıfırlama doğrulanmalı.
   - Shorts HUD konumu, yüzde güncellemesi, renk eşikleri, geçiş gecikmesi, SPA gezinmesi ve temizliği doğrulanmalı.

6. **Akış Reklamlarını Gizle ve Shorts gizleme**
   - Statement banner, mealbar pencereleri ve akış reklam renderer'ları doğrulanmalı.
   - Oynatıcı Atla otomasyonu yalnızca reklam aktif ve düğme etkin olduğunda tıklamalı.
   - Atlanamayan video öncesi reklamlar mevcut CSS/content-script yaklaşımıyla güvenilir biçimde engellenemez. Ağ katmanında engelleme ayrı Manifest V3 declarativeNetRequest tasarımı, izinler, dikkatle sınırlandırılmış kurallar ve iki tarayıcıda test gerektirir; YouTube isteklerini geniş kapsamlı engellemek video oynatımını bozabilir.
   - Shorts rafları/kartları ile sol ve mini gezinme menüsündeki Shorts girişi masaüstü/mobil düzenlerde doğrulanmalı.

### 2. Faz — henüz aktarılmamış kaynak özellikleri, kesin sıra

1. **Karaliste / beyazliste yöneticisi** — kanal, video, yorum, oynatma listesi ve kart filtreleme; joker karakter; beyazliste istisnaları; duraklatma; hızlı ekleme; ayarlanabilir tarama; liste düzenleme ve içerik türü istatistikleri.
2. **Return YouTube Dislike** — API sorgusu, beğenmeme sayısı, oran, oran çubuğu, sayı biçimlendirme, Shorts ve gezinme yenilemesi.
3. **Otomatik Oynatmayı Kapat** — oynatma listesi sonraki video, kanal tanıtımları, ana sayfa önizlemeleri ve Shorts tekrarı.
4. **Canlı Sohbeti Varsayılan Olarak Gizle** — ilk açılışta kapatma, gecikmeli DOM işleme ve SPA durumunu koruma.
5. **Yapay Zeka İçerik Filtresi** — Made with AI algılama, gizle/soluklaştır/ters filtre modları, Shorts, sayaç, karar önbelleği, süre sonu/yeniden kontrol ve önbellek kontrolleri.
6. **Otomatik Özet / Ask otomasyonu** — Ask paneli, çok dilli istemler, özel istem, oynatma listesi modu, canlı sohbet kontrolleri, kuyruk kaldırma, tanılama ve kaynak kısayolları.
7. **YouTube Music Kontrol Merkezi** — Opus tercihi, oynatma durumu, kesintisiz tekrar, otomatik duraklatma, reklam geçişleri, beş bant EQ, önayarlar, preamp, temalar, yüzen kontroller, yerel ayar entegrasyonu ve IndexedDB ses önbelleği.
8. **Yorumcu Kanal Adları** — yorum, canlı sohbet, Music yorumları ve Studio'da @handle yerine kanal adını çözümleme.
9. **Yaş Sınırı Atlama** — kaynak oynatma/yanıt yedek davranışları; proxy/ağ bağımlılıkları teknik, gizlilik ve güvenilirlik incelemesinden sonra.
10. **Sekmeli İzleme Görünümü** — arşivde bu adı taşıyan dosyanın JavaScript gövdesi Yaş Sınırı Atlama kaynağıyla aynıdır. Dosya adından sekme özelliği uydurulmayacak; gerçek uygulama bulunursa yeniden değerlendirilecek.

Örtüşen kaynak varyantları paralel modüller olarak çoğaltılmayacak; davranışları birleştirilecek. Music, Ask, abonelik ve Master Hub varyantları buna dahildir.

### 3. Faz — nihai doğrulama ve tamamlanma

- [ ] Her kaynak dosya ve kullanıcıya dönük alt işlev kaynak-modül eşlemesine sahip.
- [ ] 1. Fazda kısmi aktarım kalmadı.
- [ ] 2. Fazda aktarılmamış özellik kalmadı.
- [ ] Her modülün yaşam döngüsü temizliği, depolama geçişi, hata yönetimi ve izin gerekçesi belgelendi.
- [ ] Otomatik testler başarılı.
- [ ] Chrome ve Firefox paketleri üretildi.
- [ ] Her özellik Chrome ve Firefox'ta canlı kabul edildi.
- [ ] dev.16'dan nihai sürüme yükseltme testinde ayarlar ve abonelik verileri korundu.
- [ ] Performans ve boşta kaynak tüketimi ölçüldü.
- [ ] İngilizce/Türkçe README, changelog, yol haritası, özellik envanteri, kaynak kataloğu ve yayın notları dağıtılan kodla aynı.

Herhangi bir kaynak özelliği veya alt işlev uygulanmayı, test edilmeyi, eşleştirilmeyi veya kabul edilmeyi bekliyorsa proje tamamlandı denmeyecek.
