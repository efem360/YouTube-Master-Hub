# Proje Yol Haritası

**Belge durumu:** 2026-12-06 itibarıyla güncel. Bu belge geliştirme sırasını ve açık işleri tanımlar; geçmiş sürüm kayıtları için CHANGELOG.tr.md kullanılır.

## Güncel temel

- Sürüm: `0.1.0-dev.22`
- Çalışma dalı: `fix/dev20-stability`
- PR: [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5), `main` dalına açık ve henüz birleştirilmemiş.
- CI: [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) başarılı; 77/77 test, Chrome ve Firefox derlemeleri başarılı.
- Paket incelemesi: iki ZIP 51 dosya içeriyor; 21 PNG ikon ve yedi boyut doğrulandı.
- Canlı kabul: tamamlanmadı. Kullanıcının son testinde çapraz sekme senkronizasyonu, Diğer sekmesinin bağımsız bölümleri ve altı görsel yerleşim önizlemesi başarılı; toolbar ikonları ve yedek farkı işaretleri başarısız; üç Diğer kontrolünün Özellikler bölümünde de görünmesi yerleşim hatası olarak bildirildi.

CI veya paket üretimi canlı kabul yerine geçmez. PR #5, aşağıdaki canlı test hataları giderilmeden birleştirilmemelidir.

## Öncelik 0 — dev.21 kabul engelleri

1. **Araç çubuğu ikon durumu**
   - Panel görünür + Hub aktif: açık ikon.
   - Panel gizli + Hub aktif: kapalı ikon.
   - Hub pasif: pasif ikon.
   - Her YouTube sekmesi kendi panel görünürlüğünü yansıtmalı; sekme değişiminde başka sekmenin durumu kullanılmamalı.
   - Worker başlangıcı, sekme aktivasyonu, navigasyon ve panel açma/kapatma olayları gerçek durumla tutarlı olmalı.
   - Chrome ve Firefox'ta her durum ayrı ayrı kullanıcı tarafından doğrulanmalı.

2. **Yedek içe aktarma farkı işaretleri**
   - Yedek sürümü doğru ayrıştırılmalı.
   - Yalnızca yedek sürümünden sonra eklenmiş modül ve ayarlar kırmızı işaret almalı.
   - Normal kurulum, normal sürüm yükseltmesi veya sıradan panel kullanımı işaret üretmemeli.
   - İlk açılış, panel kapatma, sekme yenileme ve sekmeler arası senaryolar tanımlı davranışa göre test edilmeli.
   - Kullanıcının bildirdiği mevcut sonuç: işaretler görünmedi; sorun çözülmüş kabul edilmez.

3. **Diğer sekmesi kontrol yerleşimi**
   - Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe Aktar/İçe-Dışa Aktar yalnızca Diğer sekmesinde bulunmalı.
   - Özellikler sekmesinde aynı kontrollerin kopyası veya sızıntısı olmamalı.
   - Son kullanıcı geri bildirimi bu kontrollerin Özellikler alanında da göründüğünü belirtiyor.

4. **Çapraz sekme senkronizasyonu regresyonu**
   - Son kullanıcı testi başarılı; yavaş yayılım gözlemi mevcut.
   - Modül ve ayar senkronizasyonu korunmalı; başlangıç/sekme aktivasyonu sırasındaki gecikme ölçülmeli.
   - Yerel sekme panel görünürlüğü ile ortak modül/ayar depolaması birbirine karıştırılmamalı.

## Öncelik 1 — kısmi aktarımları bitir

Aşağıdaki başlıklar mevcut kaynak envanterinde kısmi olarak tanımlanmıştır. Her birinde kaynak davranışıyla karşılaştırma yapılmalı; tamamlanmış sayılmadan önce test ve kullanıcı kabulü kaydedilmelidir.

### Abonelik verisi ve senkronizasyon
- InnerTube browse continuation sayfalaması ve eksiksiz abonelik toplama.
- Yetkilendirme/başlık oluşturma ve istek yedeği.
- Iframe yedeği.
- Yalnızca abonelikten çıktığı kesin doğrulanan kanalların güvenli temizliği.
- Kaynakta tanımlanan periyodik tam senkronizasyon ve durum kontrolü.
- Geçerli kanal abonelik durumu izleme.
- Kayıtlı kanal listeleme, sıfırlama/yeniden senkronizasyon ve ilerleme bildirimi.
- Eski /c/ ve /user/ kimlikleri ile ID/handle/ad eşleştirmesi.
- Eksik DOM taraması veya belirsiz API yanıtı mevcut kayıtları silmemeli.

### Yalnızca abone olunan kanallar filtresi
- Tam payload çıkarımı, video ID indeksi ve continuation desteği.
- Kaynakta bulunan transliterasyon/normalizasyon varyantları.
- Desteklenen tüm sayfa türleri ve filtre kontrolleri.
- Bilinmeyen veya belirsiz kartlar gizlenmemeli.

### Katıl'a özel videolar
- Kaynak seçicileri ve rozet varyasyonlarıyla karşılaştırma.
- Ana sayfa, arama, izleme önerileri, oynatma listeleri, Shorts, masaüstü/mobil ve yerelleştirme.
- Dinamik içerik, SPA gezinmesi ve kapatıldığında geri yükleme.

### Yorumları video yanına taşıma
- Kaynak seçicileri ve responsive kurallar.
- Video/yorum/öneri genişlikleri, bağımsız kaydırma, dar ekran geri dönüşü.
- Kapatıldığında DOM ve stil temizliği.

### Otomatik Beğeni ve Shorts otomatik geçiş
- Eşik, video başına tek işlem, sayaç ve sıfırlama.
- Shorts HUD konumu, ilerleme, renk eşikleri, gecikme, SPA gezinmesi ve cleanup.
- Kullanıcı tarafından kaldırılması istenen hata ayıklama arayüzü geri eklenmemeli.

### Akış reklamları ve Shorts
- Statement banner, mealbar ve akış renderer kapsamı.
- Atla düğmesi yalnızca reklam aktif ve düğme etkin olduğunda tıklanmalı.
- Atlanamayan reklamların engellendiği iddia edilmemeli.
- Shorts kartları/rafları ve gezinme girişleri masaüstü/mobilde test edilmeli.

## Önerilen sonraki özellik paketi — dev.22 adayları

Aşağıdaki beş özellik kaynak arşivinde karşılığı bulunan, mevcut panel envanterinde tamamlanmamış ve ayrı modül olarak ele alınabilecek adaylardır. Bu bölüm planlama kaydıdır; uygulandıkları veya test edildikleri anlamına gelmez.

1. **Karaliste / Beyazliste Yöneticisi**
   - Kanal adı, @handle ve kanal kimliğiyle kayıt.
   - Tam eşleşme ve `*` jokerli kısmi eşleşme.
   - Video, Shorts ve yorumlarda filtreleme; isteğe bağlı oynatmayı durdurma.
   - Hızlı ekleme, dışa aktarma ve eşleşme istatistikleri.
   - Belirsiz kanal eşleşmesinde içeriği yanlışlıkla gizlememe.

2. **Return YouTube Dislike**
   - Beğenmeme sayısını desteklenen API üzerinden gösterme.
   - API hatası, kota ve yanıt yokluğu durumlarında YouTube arayüzünü bozmadan geri çekilme.
   - İstek/yanıt önbelleği ve gizlilik açısından gereksiz veri toplamama.
   - API anahtarı gerekiyorsa ortak ayarların yalnızca Diğer sekmesinde yönetilmesi.

3. **Canlı Sohbeti Varsayılan Gizleme**
   - Canlı yayın izleme sayfasında sohbeti varsayılan kapalı başlatma.
   - Kullanıcının elle açma/kapatma tercihine saygı.
   - SPA gezinmesi ve YouTube'un geç yüklenen sohbet bileşenleri.
   - Modül kapatıldığında sayfa davranışını geri yükleme.

4. **Yapay Zekâ İçerik Filtresi**
   - Kaynaktaki Made with AI etiketini ve ilgili renderer verisini tanıma.
   - Gizle/soluklaştır ve ters filtre modları.
   - Shorts kapsamı, önbellek süresi ve eşzamanlı istek sınırı.
   - Etiket bulunmayan içeriği varsayılan olarak yanlış sınıflandırmama.

5. **Otomatik Özet / Ask Otomasyonu**
   - Ask paneli etiketlerini Türkçe ve diğer dillerde tanıma.
   - Özel özet istemi ve dil seçimi.
   - Panel açma, composer/focus yönetimi ve gönderim doğrulaması.
   - Kaynak sürümleri arasındaki ek etiket eşleştirmelerini koruma.
   - Kullanıcı açıkça etkinleştirmedikçe otomatik sohbet/istem göndermeme.

### Bu paketin dışında tutulacak büyük kapsam

YouTube Music Kontrol Merkezi; EQ, IndexedDB ses önbelleği, Opus akış tercihi, reklam davranışı ve otomatik duraklatma müdahalesi nedeniyle ayrı bir büyük özellik paketi olarak ele alınmalıdır. Abonelik senkronizasyonunun eksikleri de Öncelik 1 altında bitirilmeden yeni bir abonelik filtresi varyantı eklenmemelidir.

## Öncelik 2 — henüz tamamlanmamış kaynak özellikleri

Aşağıdaki sıra, kaynak envanterindeki geçmiş plan sırasıdır; bir özellik başlamadan önce teknik uygulanabilirlik, gizlilik, izin ve YouTube uyumluluğu incelenmelidir:

1. Karaliste/beyazliste yönetimi.
2. Return YouTube Dislike.
3. Otomatik oynatmayı kapatma.
4. Canlı sohbeti varsayılan olarak gizleme.
5. Yapay zekâ içerik filtresi.
6. Otomatik özet / Ask otomasyonu.
7. YouTube Music kontrol özellikleri.
8. Yorumcu kanal adlarını gösterme.
9. Yaş kısıtlaması davranışı (proxy/ağ bağımlılıkları güvenlik ve gizlilik incelemesinden sonra).
10. Sekmeli izleme görünümü: arşivdeki ilgili dosyanın gövdesi yaş kısıtlaması kaynağıyla aynı olduğundan, gerçek bir uygulama bulunmadan bu özellik varmış gibi geliştirilmemeli.

Otomatik oynatma ve canlı sohbeti varsayılan gizleme, daha önce aktif panel kapsamından çıkarılmış/ertelenmiştir. Bu nedenle mevcut özellik olarak sunulmaz; yeniden ele alınmaları ayrı kapsam kararı gerektirir.

## Kapsam dışı

Bağımsız Tampermonkey betiği üretmek veya eski dört betiği ayrı bir Tampermonkey projesine entegre etmek bu projenin işi değildir. `sources/` arşivinin korunması, yeni userscript teslim edileceği anlamına gelmez.

## Nihai tamamlanma kapısı

- Her kaynak davranışı kaynak-modül eşlemesine sahip.
- Kısmi aktarımlar tamamlandı veya açıkça kapsam dışı bırakıldı.
- Otomatik testler geçiyor.
- Chrome ve Firefox paketleri üretiliyor.
- Her özellik iki tarayıcıda canlı test edildi.
- Yükseltme, depolama korunumu, cleanup ve performans doğrulandı.
- README, changelog, özellik envanteri, mimari, geliştirme, yol haritası, kaynak kataloğu ve yayın belgeleri gerçek kod ve kabul sonuçlarıyla eşleşiyor.

Bir CI başarısı veya arşivlenmiş kaynak dosyası tek başına özellik tamamlandı demek değildir.


## dev.22 sonrası öncelikler

1. CI testlerini çalıştır; başarısızsa eski test beklentileri ile gerçek regresyonları ayır.
2. Dört dev.22 modülünü Chrome ve Firefox'ta canlı test et: kara liste eşleşmeleri/temizleme, sekmeli DOM taşıma ve geri yükleme, yerel görsel kalıcılığı ve RYD API CORS/DOM yerleşimi.
3. Toolbar ikonları, içe aktarma farkı işaretleri ve Diğer sekmesi kontrollerinin yerleşimi için daha önce bildirilen dev.21 kabul hatalarını kapat.
4. Gelişmiş Panel denetimindeki düşük-orta karmaşıklık adaylarını tek tek taşı; mevcut modüllerle örtüşenleri çoğaltma.
5. Yaş Sınırı Atlama için üçüncü taraf proxy'ye oturum/yetkilendirme verisi göndermeyen bir tasarım bulunmadan modül oluşturma.
