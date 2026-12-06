# Proje Yol Haritası

**Belge durumu:** 2026-12-06 itibarıyla güncel. Bu belge geliştirme sırasını ve açık işleri tanımlar; geçmiş sürüm kayıtları için CHANGELOG.tr.md kullanılır.

## Güncel temel

- Sürüm: `0.1.0-dev.24`
- Çalışma dalı: `fix/dev24-stability`
- CI: [47601885623](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199) başarılı; 103/103 test, Chrome ve Firefox derlemeleri başarılı.
- Paketler: [Chrome 15967243831](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15966927813), [Firefox 15967378412](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15967117786).
- PR: [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5), `main` dalına açık ve henüz birleştirilmemiş.
- CI: [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) başarılı; 101/101 test, Chrome ve Firefox derlemeleri başarılı.
- Artifact: [Chrome artifact 15964599867](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964599867) ve [Firefox artifact 15964879408](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964879408).
- Canlı kabul: tamamlanmadı. Kullanıcının son testinde çapraz sekme senkronizasyonu, Diğer sekmesinin bağımsız bölümleri ve altı görsel yerleşim önizlemesi başarılı; toolbar ikonları ve yedek farkı işaretleri başarısız; üç Diğer kontrolünün Özellikler bölümünde de görünmesi yerleşim hatası olarak bildirildi.

CI veya paket üretimi canlı kabul yerine geçmez. PR #5, dev.21 kullanıcı testinde bildirilen arayüz sorunları Chrome ve Firefox'ta yeniden denenmeden birleştirilmemelidir.

## Öncelik 0 — dev.24 düzeltmelerinin kabulü

İlk kod düzeltmeleri yapıldı; CI 102/102 test ve iki tarayıcı derlemesini geçti. Gerçek YouTube kabulü ve CPU profili bekleniyor.

1. Karaliste işaretleyicisinin ana sayfa, arama, yorum ve Shorts renderer'larında doğru gizlendiğini doğrula.
2. Yalnızca Abonelikler ve Abone Kanal Vurgulayıcı modüllerinde kaydırma sırasında mutation callback'lerinin tam tarama yapmadığını CPU profiliyle doğrula.
3. Klavye izolasyonunu Chrome/Firefox'ta metin, Enter, Space, K/J/L/M ve checkbox kontrolleriyle doğrula.
4. Premium logo için oturum açılmış/açılmamış, yavaş avatar yüklenmesi ve SPA navigasyonu testlerini yap.
5. Canlı sohbeti ilk yükleme, video geçişi, kullanıcı tarafından açma ve modülü kapatma senaryolarında doğrula.
6. Başlangıç, sayfa geçişi ve modül açma/kapatma sırasında observer/timer/listener sayısını ölç.
7. Sonuçlar kabul edilene kadar dev.24 kararlı kabul edilmemeli.

## Öncelik 1 — ortak DOM ve video yaşam döngüsü

1. YouTube Enhancer örneğinden esinlenen ortak DOM Mutation Bus geliştir; shallow eşleştirme varsayılan, deep tarama açıkça opt-in, attributeFilter ve unsubscribe zorunlu olsun.
2. Ortak route/video lifecycle yöneticisi geliştir; video ID değişimi, player DOM değişimi ve navigation ayrı olaylar olsun.
3. Karalisteyi UC channel ID + handle + alias modeline geçir; isim eşleşmesini zayıf fallback olarak tut.
4. Shorts için exact videoId-channelId öğrenilmiş eşlemesi ve belirsiz kimlikte fail-open politikası ekle.
5. Beğenmeme sayacına API bütçesi ve cache/dedupe ekle; native button replacement gözlemcisi dev.24'te eklendi.
6. Duvar kâğıdında storage quota, veri boyutu, decode, CSS kalıcılığı ve SPA yeniden uygulamasını ayrı test et.

Ayrıntılı dış proje karşılaştırması: [Harici Proje Araştırması ve Kararlılık Planı](EXTERNAL-RESEARCH-AND-STABILITY-PLAN.tr.md).

## Öncelik 0 — dev.23 performans ve davranış kabulü

Kod düzeyinde artımlı DOM taraması, modül bazlı depolama senkronizasyonu ve panel klavye izolasyonu düzeltildi. CI 101/101 test ve iki tarayıcı derlemesini geçti. Bu, canlı kabul veya CPU profili değildir.

1. YouTube ana sayfa, izleme, Shorts ve arama sayfalarında fan/CPU davranışını ölç.
2. Karalisteye eklenen kanalın video kartı, yorumları ve Shorts içeriklerinin yalnızca o kanala ait olanları gizlediğini doğrula.
3. Beyaz liste muafiyetini aynı kanalın farklı renderer türlerinde doğrula.
4. Paneldeki Karaliste metin alanlarına yazarken Space/K/J/L ve diğer YouTube kısayollarının oynatıcıyı etkilemediğini doğrula.
5. Beğenmeme sayısının normal video ve Shorts üzerinde API gecikmesi, zaman aşımı ve sayfa geçişlerinde doğru butona eklendiğini doğrula.
6. Her özelliği tek tek açıp kapatarak CPU kullanımındaki farkı ölç; özellik kaynaklı yükü ayır.
7. Chrome ve Firefox kabul sonuçlarını ayrı kaydet. CI başarısı canlı testin yerine geçmez.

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

## dev.22 özellik paketi ve sonraki adaylar

Karaliste Yöneticisi, Sekmeli Görünüm, yerel duvarkağıdı ve salt okunur Beğenmeme Sayısı dev.22 modülleri olarak eklendi. Aşağıdaki kalan kaynak adayları ayrı teknik/gizlilik değerlendirmesine tabidir.

1. **Canlı Sohbeti Varsayılan Gizleme**
   - Canlı yayın izleme sayfasında sohbeti varsayılan kapalı başlatma.
   - Kullanıcının elle açma/kapatma tercihine saygı.
   - SPA gezinmesi ve YouTube'un geç yüklenen sohbet bileşenleri.
   - Modül kapatıldığında sayfa davranışını geri yükleme.

2. **Yapay Zekâ İçerik Filtresi**
   - Kaynaktaki Made with AI etiketini ve ilgili renderer verisini tanıma.
   - Gizle/soluklaştır ve ters filtre modları.
   - Shorts kapsamı, önbellek süresi ve eşzamanlı istek sınırı.
   - Etiket bulunmayan içeriği varsayılan olarak yanlış sınıflandırmama.

3. **Otomatik Özet / Ask Otomasyonu**
   - Ask paneli etiketlerini Türkçe ve diğer dillerde tanıma.
   - Özel özet istemi ve dil seçimi.
   - Panel açma, composer/focus yönetimi ve gönderim doğrulaması.
   - Kaynak sürümleri arasındaki ek etiket eşleştirmelerini koruma.
   - Kullanıcı açıkça etkinleştirmedikçe otomatik sohbet/istem göndermeme.

### Bu paketin dışında tutulacak büyük kapsam

YouTube Music Kontrol Merkezi; EQ, IndexedDB ses önbelleği, Opus akış tercihi, reklam davranışı ve otomatik duraklatma müdahalesi nedeniyle ayrı bir büyük özellik paketi olarak ele alınmalıdır. Abonelik senkronizasyonunun eksikleri de Öncelik 1 altında bitirilmeden yeni bir abonelik filtresi varyantı eklenmemelidir.

## Öncelik 2 — kalan kaynak özellikleri

Dev.22 ile Karaliste Yöneticisi, Sekmeli Görünüm, yerel duvarkağıdı ve salt okunur Return YouTube Dislike eklendi. Kalan adaylar; teknik uygulanabilirlik, gizlilik, izin ve YouTube uyumluluğu incelemesiyle sıralanmalıdır:

1. Yapay zekâ içerik filtresi.
2. Otomatik özet / Ask otomasyonu.
3. YouTube Music kontrol özellikleri (ayrı büyük paket).
4. Yorumcu kanal adlarını gösterme.
5. Yalnızca üçüncü taraf hesap/oturum kimlik bilgisi aktarımı olmadan güvenli yaş kısıtlaması davranışı.

Otomatik oynatma ve canlı sohbeti varsayılan gizleme, daha önce aktif panel kapsamından çıkarılmış/ertelenmiştir. Bu nedenle mevcut özellik olarak sunulmaz; yeniden ele alınmaları ayrı kapsam kararı gerektirir.

## Kapsam dışı

Bağımsız Tampermonkey betikleri çift teslimat standardının parçasıdır; ancak WebExtension tarafından enjekte edilmez veya çalıştırılmaz. Ham kaynaklar, bağımsız userscript'ler ve eklenti modülleri ayrı teslimatlardır.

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

1. Dört dev.22 modülünü Chrome ve Firefox'ta canlı test et: kara liste eşleşmeleri/temizleme, sekmeli DOM taşıma ve geri yükleme, yerel görsel kalıcılığı ve RYD API CORS/DOM yerleşimi.
2. Toolbar ikonları, içe aktarma fark işaretleri ve Diğer sekmesi yerleşimini dev.22 kod düzeltmelerinden sonra yeniden dene.
3. Gelişmiş Panel denetimindeki 78 eklentiyi fayda, örtüşme, izin ve risk bakımından sınıflandır; yalnızca seçilenleri tek tek aktar.
4. Her iki tarayıcıda yükseltme, depolama korunumu, cleanup ve performansı doğrula.
5. Üçüncü tarafa hesap/oturum kimlik bilgisi aktarımı tamamen kaldırılmadıkça Yaş Sınırı Atlama'yı kapsam dışında tut.
