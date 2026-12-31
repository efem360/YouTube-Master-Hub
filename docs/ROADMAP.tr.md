# Proje Yol Haritası

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](ROADMAP.md)


**Güncel sürümler:** Firefox ve [Edge](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) 0.1.2 yayımlandı; Opera mağaza incelemesinde. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) ayrı geliştirme adayıdır (628/628 test, iki derleme). Ayrıntılar: [yayın kılavuzu](RELEASE.tr.md) ve [kabul matrisi](ACCEPTANCE.tr.md).

**Tarihsel yayın kontrol noktası, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; bu kontrol noktasında inceleme bekliyordu ve [herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) henüz 0.1.1 gösteriyordu. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi bu kontrol noktasında açıktı (0/35 işaretli).

**Önceki doğrulama kaydı, 29 Aralık 2026:** 0.1.2-dev.29 yerel dondurulmuş bütünleşik sürümünde 514/514 otomatik test ve iki tarayıcı derlemesi başarılıdır. Firefox 162.0.2'de geçici dev.28→dev.29 değiştirme ve temiz profil kurulumu, aynı eklenti kimliği, kayıtlı tercihler, sabitlenen modül ve fiziksel klavye kontrolleri geçti. Bu kayıt sırasında tam native Chrome kurulum kabulü ve 35 canlı YouTube maddesinin 34’ü açıktı. Sonraki tarihsel kontrol noktasında canlı kabul listesinde 35 madde işaretlenmemişti. [Canlı kabul matrisi](ACCEPTANCE.tr.md) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ayrı izlenir.

Öncelik: #61 tüm yüzeylerde kapak doğrulaması ve 37 açık kabul koşulu (Edge masaüstü ve Android dahil); hesap/oynatma koşulları ve gerçek sayfa performansı. #22–28 ve #62–92 dar kapsamlı düzeltmeleri tamamlandı; Dev.30 GitHub ön sürümü ve Firefox 0.1.2 yayımlandı. Edge 0.1.2 yayımlandı; Opera incelemesi ve sonraki kararlı yayının kabul koşulları açık.

**Son eşitleme:** 2026-12-29. Bu belge geliştirme sırasını ve açık işleri tanımlar; geçmiş sürüm kayıtları için CHANGELOG.tr.md kullanılır.

[PR #57](https://github.com/efem360/YouTube-Master-Hub/pull/57) sonrasında main `fc3ee7f` üzerinde 383 otomatik test geçti, Chrome ve Firefox paketleri derlendi ([main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52539595770)). PR #30 sonuçları ve Cloud HTTP 403 kaydı tarihsel bağlamdır. Sonraki oturumsuz canlı ve kontrollü tarayıcı sonuçları #29’da kayıtlıdır; o tarihsel kontrol noktasında 34 kabul kutusu açıktı; güncel listede hesap ve oynatma koşulları dahil 37 kabul maddesi açıktır. [Modül doğrulaması](MODULES.tr.md#pr-30-kapsamındaki-dev57-regresyon-kontrolleri) · [Sorun #29](https://github.com/efem360/YouTube-Master-Hub/issues/29)

## Tarihsel temel — dev.57 / main

dev.53–dev.56 geliştirme zinciri [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) ile `main` dalında birleştirildi. CI [#48901941905](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48901941905) başarılıdır. Tek aktif geliştirme tabanı `main`; eski geliştirme PR'ları kapalıdır.

Tamamlanan kaynak kodu düzeltmeleri:
- Premium logosunun yanlışlıkla varsayılan YouTube logosu olarak algılanmasına neden olan ortak oynat simgesi kontrolü değiştirildi. Artık Premium yazı işareti aranıyor; eski Premium betiğinin kullandığı logo hedefi de kapsanıyor.
- SponsorBlock gönderim gövdesi resmi sunucu kurallarına uyarlandı: yerel kullanıcı kimliği, doğru tam video/önemli an zaman aralıkları, zorunlu açıklama alanı ve sunucunun oluşturduğu gerçek bölüm kimliği. Bölüm başlığı yazma alanı eklendi.
- DeArrow resmi istemcisiyle uyumlu hale getirildi: yerel kullanıcı kimliği, resmi Alea rastgele kare algoritması, küçük resim önbelleği parametreleri, arka plan üzerinden görsel indirme ve gönderim/oylama sonrası önbellek temizliği.
- Eski yükleme simgesi ve eski yorum görünümü bağımsız modüllerdir. Eski arayüzdeki 78 ayar tanımının açıklamaları ve paneldeki özellik açıklamaları sade Türkçeyle yeniden yazıldı.
- Eski YouTube Arayüzü içindeki yedi geçici zamanlayıcı SPA gezinmesinde temizlenir; regresyon testleri eklendi.

Canlı kabul ve kalan işler:
- Premium logosunu güncel YouTube sayfasında Chrome ve Firefox'ta doğrula.
- SponsorBlock için gerçek bir gönderim yapmadan önce kontrollü test videosunda uçtan uca doğrulama yap. Bu çalışma sırasında gerçek bir topluluk gönderimi yapılmadı; yalnızca resmi API sözleşmesi ve gönderim kodu denetlendi.
- DeArrow başlık, görsel, rastgele kare, canlı yayın ve oy akışlarını gerçek YouTube sayfasında test et.
- CPU/fan yükünü gerçek tarayıcı profiliyle ölç; kod değişikliği tek başına bilgisayardaki donma/ısınmanın çözüldüğünü kanıtlamaz.
- Kalan bağımsız görünüm ayarlarını kayıtlı tercihleri koruyarak ayır.
- Kalan dosya temizliğini bağımlılık/test kanıtıyla yap. Eski geliştirme dalları kaldırılmadan önce güncel commit ve açık PR kapsamına göre ayrı değerlendirilir.
- YouTube SPA gezinmesi ve modül cleanup için canlı kabulü tamamla. CI, gerçek tarayıcı testinin yerine geçmez.

## Geçmiş kabul notları — dev.53

1. Eski YouTube Arayüzü modülünü açıp otomatik onay kapalıyken popup gözlemcisi kurulmadığını doğrula.
2. Otomatik onayı açıp gerçek YouTube popup'ında yalnızca hedef onay penceresinin işlendiğini test et.
3. Ana sayfa playlist sıralamasını aç; hedef seçici bulunmazsa 6 saniye sonunda observer kalmadığını doğrula.
4. Redux kategorileri ve tüm modül kontrol kartlarında açıklama okunabilirliğini, dar panelde taşma olmadan test et.
5. SPA geçişlerinde observer/timer sayılarının artmadığını performans tanılamasıyla doğrula.

- Anti-Translate beş varsayılan kapalı seçeneğe sahiptir. Bu tarihsel kayıtta kontroller statikti. Daha sonra [PR #37](https://github.com/efem360/YouTube-Master-Hub/pull/37) ile sayfa verisi köprüsü kontrollü gerçek Chromium ve Firefox’ta, başlık geri yüklemesi oturumsuz Firefox’ta doğrulandı. Canlı dublajlı oynatma kabulü hâlâ açıktır.
- Dev.21 araç çubuğu ve içe aktarma işaretleri tarihsel manuel testte başarısızdı. Sonraki tarayıcı regresyonları ve oturumsuz testler #29’da kayıtlıdır; tam yeniden kabul ayrı tutulur.
- Açık işler bu yol haritasında izlenir. Sürüm hareketleri [CHANGELOG.tr.md](../CHANGELOG.tr.md) içinde kayıtlıdır.
Aşağıdaki dev.21–dev.24 öncelik kayıtları tarihsel kabul bağlamı olarak korunur.

## Geçmiş kabul kaydı — dev.41 Anti-Translate

İnceleme sırasında bulunan kod düzeyi sorunlar dev.41 dalında düzeltildi:
- Tekil seçenek kapatıldığında yalnızca kendi DOM/ses değişikliklerini hemen geri yükler.
- Küçük resim geri yüklemesi özgün `src`, `srcset` ve `sizes` niteliklerini korur.
- Observer izleme sayfasına bağlanır; beş seçenek de kapalıyken kurulmaz ve cleanup sırasında kaldırılır.
- Ses değişikliği için açık `audioIsDefault` işareti ve bilinen mevcut ses kanalı gerekir. Kullanıcının sonradan seçtiği ses kanalı zorla değiştirilmez.

Son dal CI'ı [48575662433](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575662433) 202/202 otomatik testi ve iki tarayıcı derlemesini geçti. Testler kaynak düzeyinde regresyon kontrolleri içerir; tam DOM simülasyonu veya canlı YouTube kabul testi değildir.

Kalan kabul kapıları:
1. Beş seçeneği güncel Chrome ve Firefox'ta özgün/otomatik çevrilmiş metadata, bölüm değişimi, küçük resim varyantları ve çoklu ses kanallarıyla canlı test et.
2. Canlı YouTube'da `audioIsDefault` işaretinin özgün dil kanalını güvenilir biçimde gösterdiğini doğrula. Doğrulamıyorsa tahmin ederek ses değiştirme.
3. Seçenek geri alma, SPA video geçişi, yeniden kullanılan/değişen player düğümleri, eksik metadata ve cleanup için davranış düzeyinde DOM testleri ekle.
4. Anti-Translate'in bilinçli olarak yalnızca WebExtension modülü mü kalacağına, yoksa sağlanacak ham kaynak ve bağımsız userscript karşılığı mı gerektirdiğine karar ver. Eşleşen özgün kaynak henüz sağlanmadı; kaynak eşitliği uydurulamaz.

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

Dış proje karşılaştırmaları ve araştırma referansları bu yol haritası ile mevcut kaynak kataloğunda tutulur.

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
   - Tarihsel manuel test: işaretler görünmedi; düzeltme ve yeniden kabul gerekliydi.

3. **Diğer sekmesi kontrol yerleşimi**
   - Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe Aktar/İçe-Dışa Aktar yalnızca Diğer sekmesinde bulunmalı.
   - Özellikler sekmesinde aynı kontrollerin kopyası veya sızıntısı olmamalı.
   - Tarihsel manuel testte bu kontroller Özellikler alanında da görünüyordu.

4. **Çapraz sekme senkronizasyonu regresyonu**
   - Tarihsel manuel test başarılıydı; yayılım gecikmesi gözlendi.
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
3. Mevcut [özellik envanterini](MODULES.tr.md) ve kaynak kataloğunu incele; yeni özellik seçmeden önce fayda, örtüşme, izin ve risk sınıflandırması yap ve yalnızca seçilenleri tek tek aktar.
4. Her iki tarayıcıda yükseltme, depolama korunumu, cleanup ve performansı doğrula.
5. Üçüncü tarafa hesap/oturum kimlik bilgisi aktarımı tamamen kaldırılmadıkça Yaş Sınırı Atlama'yı kapsam dışında tut.


## 2026-12-10 tarihsel depo ve dal envanteri

- Bu kontrol noktasındaki ana dal commit'i: `9b89eecd01fb90641bf4eeb4899288af3d8dfd0e1c52bfa37446645e2b37a8e1`.
- Bu kontrol noktasında açık PR yoktu. `main` dışındaki 10 dalın tamamı yeniden karşılaştırıldı.
- PR #2, #3, #8 ve #9 birleştirildi. PR #1'in baş commit'i PR #2 ile birebir aynı.
- PR #4'ün 11 değişen dosya yolunun tamamı PR #8'in birleştirilmiş değişikliklerinde yer alıyor.
- PR #5 ve #6'nın değişen dosya yollarından sırasıyla 67/77 ve 70/80 tanesi PR #8'de; kalan 10 dokümantasyon yolu PR #9'da yer alıyor.
- PR #7'nin 20 değişen dosya yolunun tamamı PR #8'de yer alıyor.
- `dev/0.1.0-dev.20` dalındaki 11 ve `fix/dev24-stability` dalındaki 68 değişen dosya yolunun tamamı PR #8 veya #9'un birleştirilmiş dosya kapsamıyla örtüşüyor.
- Bu karşılaştırma, dallarda main dışında kalan benzersiz dosya yolu bulunmadığını gösteriyor; eski dallardaki her satırın byte düzeyinde aynı olduğunu iddia etmiyor. Sonraki PR'ların aynı dosyalardaki daha güncel uygulamaları esas alınmalı.
- Bu tarihsel kontrolde main dışındaki on dalda korunması gereken benzersiz dosya yolu tespit edilmedi. Dal saklama veya kaldırma kararı güncel commit ve aktif PR kapsamına göre ayrı değerlendirilir. [GitHub Branches](https://github.com/efem360/YouTube-Master-Hub/branches).

## Kalıcı geliştirme kuralı

- `main` ana entegrasyon dalıdır; odaklı değişiklikler kısa ömürlü geliştirme dallarında hazırlanır ve PR üzerinde incelenir.
- Gereken kontroller ve inceleme sonrasında birleştirilir; kararlı dağıtım ayrı yayın koşullarına tabidir.
- Yeni Markdown dosyası varsayılan olarak oluşturulmaz. Yalnızca etkilenen mevcut belge güncellenir; aynı bilgi farklı belgelerde çoğaltılmaz.
- Bağımsız Tampermonkey betiği varsayılan teslimat değildir; ayrıca istenirse veya kapsam açıkça gerektirirse hazırlanır.

## Öncelik sırası

1. **P0 — canlı kabul:** Anti-Translate, Katıl filtresi, RYD, SponsorBlock/DeArrow, reklam koruması ve panel davranışlarını güncel Chrome/Firefox'ta test et.
2. **P1 — kaynak parity:** Anti-Translate özgün kaynak dosyasını bul veya açık istisna kararı ver.
3. **P1 — özellik eşitliği:** abonelik senkronizasyonu, yalnızca abonelik filtresi ve SponsorBlock/DeArrow eksiklerini mevcut envantere göre tamamla.
4. **P1 — performans:** Home/Watch/Search/Shorts üzerinde CPU, long-task, heap ve observer ölçümü yap.
5. **P2 — yayın:** canlı kabul, checksum ve kullanıcıya dönük paketler tamamlanmadan GitHub Release oluşturma.


## Kullanıcı tarafından belirlenen uygulama sırası

Öncelik 0 — YouTube Redux 3.12.0'ı bağımsız modül olarak eksiksiz entegre et; tüm özelleştirmeleri modül ayar menüsüne taşı ve mevcut Master Hub işlevlerini koru. Ardından aşağıdaki sırayı değiştirmeden uygula:

1. DeArrow düzeltmesi — mevcut kararsızlığın kök nedenini bul ve SPA/thumbnail yaşam döngüsünü doğrula.
2. Anti-Translate doğrulaması — yaptığı işlemleri, desteklediği metadata türlerini ve gerçek çalışma oranını testlerle netleştir.
3. SponsorBlock geliştirmeleri — kategori, kanal istisnaları, zaman çizelgesi ve atlama davranışlarını genişlet.
4. Kanal bazlı hız ve ses — kanal başına bağımsız varsayılan hız ve ses seviyesi.
5. Otomatik kalite — tercih edilen video çözünürlüğünü oynatıcıya uygula.
6. A-B Loop ve ekran görüntüsü — oynatıcıda döngü aralığı ve kare yakalama kontrolleri.
7. Anahtar kelime/Regex filtreleri — başlık, kanal ve içerik metni için kullanıcı tanımlı filtreler.
8. İzleme geçmişi ve yer imleri — yerel geçmiş araçları ve zaman damgalı işaretler.
9. Mini oynatıcı ve dinamik ızgara — görünüm ve liste yoğunluğu kontrolleri.
10. AI ve Playables filtreleri — yeni YouTube yüzeyleri için hedefli gizleme seçenekleri.

Her aşamada önce mevcut davranış ve testler sabitlenir; yeni özellik mevcut modüllerle çakışma ve performans regresyonu açısından doğrulanmadan ana dala alınmaz.


## Teknik araştırma ve tasarım ilkeleri

Önceki araştırmalar ortak DOM gözlemcisi ve özellik yaşam döngüsünde YouTube Enhancer, kanal kimliği ve filtreleme için FilterTube/BlockTube, oynatıcı yaşam döngüsü için SponsorBlock, dinamik kartlar için ImprovedTube, sayaç semantiği ve oran sınırı için RYD, dar sohbet gözlemcisi için YouTube Live Chat Filter örneklerini değerlendirdi. Hedef: devre dışı modülde observer/timer/fetch kalmaması, seçici kapsamının sınırlanması, kimliğin doğrulanması, önbellek ve geri yükleme güvenliği. Çalışan davranışlar yeniden yazılmaz; ölçülmemiş CPU kazancı iddia edilmez. Araştırma kaynakları ve tarihsel dev.24–29 ayrıntıları [harici proje kaydında](https://github.com/efem360/YouTube-Master-Hub/blob/522393715622890e06b2816d5edfa0b45843beda436419e828edcea475ed59a7/docs/EXTERNAL-RESEARCH-AND-STABILITY-PLAN.tr.md) ve [özellik araştırması kaydında](https://github.com/efem360/YouTube-Master-Hub/blob/522393715622890e06b2816d5edfa0b45843beda436419e828edcea475ed59a7/docs/GITHUB-FEATURE-RESEARCH.tr.md) korunur. Güncel öncelikler ve kabul koşulları bu yol haritası ile [kabul matrisinde](ACCEPTANCE.tr.md) tutulur.
