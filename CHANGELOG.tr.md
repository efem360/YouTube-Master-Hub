# Değişiklik Günlüğü

<a href="./README.TR.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](./README.TR.md) · [Belgeler](./docs/SOURCE-CATALOG.tr.md) · [Güvenlik](./SECURITY.md) · [English](./CHANGELOG.md)

## 0.1.3-dev.10 — DeArrow kapak tutarlılığı ve doğal geri yükleme (geliştirme adayı)

- Geç gelen video süresiyle küçük resim oluşturmayı yeniden değerlendirir; geçerli kartlar için tek kontrolü korur ve kullanıcı seçimini bozmadan görüntüyü yeniler.
- Responsive kaynakta özgün `src` değerinin boş veya eksik olması, `srcset`, çözülmüş doğal kaynak ve modül kapatma durumlarında tam geri yüklemeyi kapsar.
- #61/#112 canlı çoklu kart kabulü, #113 gerçek ilk kare oynatımı, #114 fiziksel araç çubuğu ve #29 yayın kapısı ayrıca doğrulanmalıdır. SponsorBlock değişmez. Bu bir kararlı yayın değildir.

## 0.1.3-dev.9 — DeArrow ortak bölüm sorguları (geliştirme adayı)

- Aynı video için eşzamanlı bölüm sorgularını paylaşır; kart kaldırma, modül kapatma ve farklı kullanıcı seçimlerinde bekleyen sorguların sahipliğini ayırır.
- Ortak sorgu yaşam döngüsü, kullanıcı seçimi ve kök sınırı regresyonları kapsanır. SponsorBlock modülünün kendi kodu değişmez.

## 0.1.3-dev.8 — DeArrow kart kökü sınırı (geliştirme adayı)

- Aynı URL üzerinde dış kapsayıcı veya kart kökü değiştiğinde gözlemciyi yeni köke bağlar, eski kartların işaretlerini ve sahiplik durumunu temizler.
- Kök değişimi, kaldırılan kartlar, katkı yaşam döngüsü ve doğal yükleme regresyonları kapsanır. SponsorBlock değişmez.

## 0.1.3-dev.7 — DeArrow küçük resim çözümleme son süresi (geliştirme adayı)

- Görsel çözümleme tamamlanmazsa sınırlı süre sonunda kuyruk yuvasını serbest bırakır; geç biten ve iptal edilen işlemlerin eski küçük resmi geri getirmesini önler.
- Çözümleme zaman aşımı ve yerel küçük resim güncellemeleri regresyonlarla kapsanır. SponsorBlock değişmez.

## 0.1.3-dev.6 — DeArrow küçük resim kuyruğu (geliştirme adayı)

- Topluluk küçük resimleri için eşzamanlı yükleme sınırını üç işlemle sınırlar; bekleyen kartların sıraya girmesi, kart kimliği değiştiğinde iptal ve kuyruk temizliği regresyonlarla kapsanır.
- SponsorBlock değişmez; canlı küçük resim doğrulaması bekliyor.

## 0.1.3-dev.5 — DeArrow kart sahipliği ve sıralama (geliştirme adayı)

- Kopyalanmış küçük resim ve geri dönüş durumlarının doğru kart tarafından sahiplenilmesini sağlar; geçerli en yüksek sıralamalı topluluk markalamasını seçer.
- Kart sahipliği, kopya küçük resim ve sıralı seçim regresyonları eklendi. Canlı çoklu kart kabulü bekliyor; SponsorBlock değişmez.

## 0.1.3-dev.4 — Araç çubuğu simgesi durumu (geliştirme adayı)

- Sekme durum yazmalarını sıraya alır, eski yanıt ve gecikmiş simge yedeklerinin güncel durumu ezmesini engeller; gezinmede pasif durum kullanılır.
- Firefox ve Chromium varsayılan eylem simgeleri bilinmeyen sekmelerde pasif açılır. Özellik mantığı ve SponsorBlock değişmez. Gerçek fiziksel simge kabulü ayrıca yapılmalıdır.

## 0.1.3-dev.3 — Shorts oynatıcı yerleşimi (geliştirme adayı)

- Klasik küçük oynatıcı CSS ve gecikmeli boyutlandırmayı yalnızca görünür İzle sayfası oynatıcısıyla sınırlandırır; Shorts geçişlerinde eski yerleşim ve gecikmiş boyutlandırma çağrılarını temizler.
- İzle → Shorts → İzle ve saklı oynatıcı durumları regresyonlarla kapsanır. Gerçek ilk kare sorununun kullanıcı kabulü hâlâ gereklidir; SponsorBlock değişmez.

## 0.1.3-dev.2 — Shorts yaşam döngüsü (geliştirme adayı)

- Shorts kökü aynı URL içinde veya gecikmeli olarak değiştiğinde doğru medya öğesine yeniden bağlanır; eski gözlemciler ve kontroller temizlenir. Sınırlı kök keşfi ve doğal döngü ayarının geri yüklenmesi regresyon testleriyle kapsanır.
- DeArrow, SponsorBlock ve diğer çalışma mantığı değişmedi. Gerçek ilk kare donmasının kullanıcı tarafındaki kabulü ayrıca gereklidir.

## 0.1.3-dev.1 — Geliştirme adayı (yayın değildir)

- Sonraki geliştirme serisini mevcut 0.1.2 çalışma kodu ve [PR #133](https://github.com/efem360/YouTube-Master-Hub/pull/133) kapsamındaki gözden geçirilmiş 56 dilli yerel mağaza bilgileriyle başlatır. Varsayılan Türkçedir; Chromium paketlerinde 55 dil, Firefox paketinde ayrıca Khmer bulunur.
- Paket ve panel sürüm bilgileri bu geliştirme adayını gösterir. Özellik mantığı, izinler ve yayımlanmış mağaza paketleri değişmez. Taslak kararlı sürüm değildir ve mağazaya gönderime yetki vermez.

## 0.1.2-dev.30 — Kümülatif GitHub ön sürümü

- DeArrow doğal kart başlığı sahipliği ([#91](https://github.com/efem360/YouTube-Master-Hub/issues/91)): kontrollü gerçek Chromium ve Firefox düzeneklerinde başlık görünümü değiştirilince ya da modül kapatılınca özgün başlığın alt düğümleri ve işaretlemesinin kaybolduğu yeniden üretildi. Dar kapsamlı aday gerçek doğal başlık düğümleri ile güncel geç yükleme/değiştirme kimliğini koruyor, yalnız sahip olduğu içeriği geri yüklüyor ve küçük resim yolunu değiştirmiyor. Bağımsız incelemede etkin başlık kopyalandığında, kart özgün görünümüne döndüğü ya da modül kapatıldığı halde kopyada topluluk metni kaldığı yeniden üretildi. Güncellenen başlık katmanı, ayrılan doğal alt düğümlerin kimliğini koruyor; güncel başlığa karşılık gelen kopyalanmış doğal biçimi geri yüklüyor ve eski metni diriltmek yerine yeni gelen doğal alt öğeleri yakalıyor. İki gerçek kontrollü motor ve bağımsız fiziksel testler aynı işlemde kopyalama/tıklama/kapatma, özgün görünümde kopyalama, aynı metinli yeni biçim, ayrılan öğe temizliği ve değişmeyen çözümlenmiş kapak piksellerini doğruladı. İzleme başlığında Anti-Translate ile dört açma/kapatma sırası her iki motorda geçti. İzole işlevsel aday 516/516 test ve iki derlemeyi geçti. Kesin birleşik aday Chrome sürüm politikası testleri dahil 518/518 test ve iki derlemeyi geçti. İşlevsel modül kaynak ve iki pakette birebir aynı; gerçek Firefox 162.0.2 geçici dev.29→dev.30 değiştirme ve temiz kurulum, tercih/sabitleme/fiziksel klavye ve doğal geri yükleme başarılı. Yerel dondurma sırasında Chrome hazırlık/paket kontrolü geçti; daha sonra [gerçek Chrome kurulum ve yaşam döngüsü CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılı oldu. Bu kontrollü bir başlık düzeltmesidir; ayrı bildirilen canlı kapak sorununun [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) çözüldüğünün kanıtı değildir.

- Gerçek Chromium kurulum kontrolü ([#92](https://github.com/efem360/YouTube-Master-Hub/issues/92)): aynı sayısal 0.1.2 geliştirme yapısı yalnız farklı, geçerli geliştirme görünüm etiketiyle manuel paketlenmemiş değiştirme olarak kabul ediliyor. Gerçek yüksek sayısal yükseltme koşulu, çalışma zamanı manifest kimliği ve tarayıcı doğrulamaları korunuyor. Eski yalnız hazırlık raporu kaldırıldı, yeni üretilen rapor kaynak kontrolü dışında bırakıldı. İki politika testi ve bağımsız sınır kontrolleri geçti; daha sonra [gerçek Chrome kurulum CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) geçti.

**Güncel proje durumu — 31 Aralık 2026:** Firefox 0.1.2 [Mozilla Eklentileri mağazasında yayımlandı](https://addons.mozilla.org/addon/youtube-master-hub/). [GitHub Dev.30 ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlanmış geliştirme paketidir; Edge 0.1.2 [Microsoft Edge Eklentileri mağazasında yayımlandı](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap); Opera 0.1.2 mağaza incelemesindedir. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) ayrı ve birleştirilmemiş geliştirme adayıdır; [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) 628/628 otomatik test ve iki derlemeyi geçti. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) GitHub’da kapalı görünmektedir ancak listede 0/37 madde işaretlidir (35 özellik kontrolü, Edge masaüstü ve Android kabulü); kaydın kapanması teknik kabul değildir. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açıktır. Sonraki kararlı yayın için tam kabul ve belgelenen yayın koşulları geçerlidir.

**Tarihsel yayın kontrol noktası, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; bu kontrol noktasında inceleme bekliyordu ve [herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) henüz 0.1.1 gösteriyordu. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi bu kontrol noktasında açıktı (0/35 işaretli). Yayımlanan dondurulmuş kaynak ve eski v0.1.2 değerlendirme arşivi değişmeden korunur.

## 0.1.2-dev.29 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow ayar kaydı onay yarışı ([#62](https://github.com/efem360/YouTube-Master-Hub/issues/62)): kontrollü gerçek tarayıcı testlerinde gecikmiş kayıt onayının veya sonraki reddedilen yerel kaydın, bellekteki küçük resim tercihini başarıyla kaydedilmiş ayarla tutarsız bırakabildiği yeniden üretildi. Dar kapsamlı düzeltme her tercih için kayıtları sıraya alıyor, yarışan okumaları geçerli kayıtlı değerle uzlaştırıyor, reddedilen işlemde son doğrulanmış başarılı değeri koruyor ve etkin görünümü yalnız doğrulanmış tercih durumundan yeniliyor. Kontrollü gerçek Chromium ve Firefox geliştirici ve bağımsız testlerinde gecikmiş onay, eşzamanlı ve başarısız kayıtlar, özgün/topluluk görünümünün geri yüklenmesi geçti. İzole kesin aday 514/514 test ve iki derlemeyi geçti. Kesin birleşik aday 514/514 test ve iki derlemeyi geçti; işlevsel modül kaynak ve paketlerde birebir aynı. Gerçek Firefox 162.0.2 geçici dev.28→dev.29 değiştirme ve temiz kurulum geçti; ilgili kayıt public main birleştirmesi/yayın bekliyor. Ayrı bildirilen gerçek canlı DeArrow kapak davranışının ([#61](https://github.com/efem360/YouTube-Master-Hub/issues/61)) kesin nedeni veya kabulü doğrulanmadı. Gerçek hesap/medya işlemi ya da dev.29 yayını iddia edilmez. Kümülatif dev.30 yayını doğrulamalar bekleyen ayrı, yetkilendirilmiş adımdır.

## 0.1.2-dev.28 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Topluluk Gönderilerini Gizle (#29 kabul maddesi 5): kontrollü gerçek tarayıcı düzeneğinde bağımsız medyanın tanınan bir kart yerine geçerli kurallı izleme/canlı/oynatma listesi/Shorts bağlantısı kullandığı karma akış bölümünün gizlendiği yeniden üretildi. Dar kapsamlı CSS adayı bağımsız desteklenen YouTube medyası içeren bölümleri görünür tutuyor; topluluk gönderisinin kendisine ekli medyayı bundan ayırıyor ve harici benzer adres, sorgu veya bağlantı parçasına göre yanlış eşleşmiyor. Mevcut yaşam döngüsü ve sayfa davranışı değiştirilmedi. Kontrollü gerçek Chromium ve Firefox geliştirici ve bağımsız testleri geçti. Bağımsız testlerde her motor için 18 bölüm sınandı: 10 bağımsız medya içeren karma bölüm görünür, 8 yalnız gönderi/olumsuz bölüm gizli, akıştaki tüm gönderiler gizli kaldı; iç içe, yeniden kullanılan ve sonradan gelen medya, özel Gönderiler sayfası, geri dönüş ve kapatma beklenen doğal durumları gösterdi. İzole kesin aday 512/512 test ve iki derlemeyi geçti. Kesin birleşik aday 512/512 test ve iki derlemeyi geçti; işlevsel modül kaynak ve iki pakette birebir aynı. Gerçek Firefox geçici dev.27→dev.28 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek site, hesap veya medya etkileşimi yapılmadı. Ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı; yayın iddia edilmez.

## 0.1.2-dev.27 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Eski Yorum Görünümü (#29 kabul maddesi 24): kontrollü gerçek Chromium ve Firefox düzeneklerinde kapsamı sınırlandırılmamış üç yorum CSS kimliğinin, genel bir shadow kökü içindeki kontroller dahil ilgisiz video kontrol öğelerinin stilini değiştirdiği yeniden üretildi. Dar kapsamlı aday bu görünüm kurallarını gerçek doğal yorum yapısıyla sınırlandırıyor; amaçlanan eski yorum görünümü ve kapatmada özgün görünümün geri yüklenmesi korunuyor. Ön kontrollü gerçek tarayıcı testlerinde gerçek yorum öğeleri ve ilgisiz video kontrol örnekleri geçti. Bağımsız gerçek Chromium ve Firefox testleri ilgisiz video/izleme ve genel uygulama shadow kontrollerinde özgün sıra ve boşlukların korunduğunu, gerçek eski/güncel/yanıt ve iç içe yorum shadow kontrollerinde hedeflenen görünümün korunduğunu doğruladı. Aynı iç içe kontrol yorum kapsamından dışarı ve tekrar içeri taşındığında görünüm doğal olarak değişti; ayrılma ve kapatma sahip olunan stilleri kaldırdı ve görünür doğal öğeleri geri yükledi. İzole kesin aday 512/512 test ve iki derlemeyi geçti. Kesin birleşik aday 512/512 test ve iki derlemeyi geçti; işlevsel modül kaynak ve iki pakette birebir aynı. Gerçek Firefox geçici dev.26→dev.27 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek oy, oynatma veya hesap işlemi yapılmadı; ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı. Yayın iddia edilmez.

## 0.1.2-dev.26 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Eski Yükleme Simgesi (#29 kabul maddesi 23): kontrollü gerçek Chromium ve Firefox düzeneklerinde simge stilinin gerçek Oluştur/Yükle kontrolü yerine üst çubuktaki rastgele ilk düğmeye uygulandığı yeniden üretildi. Dar kapsamlı aday Türkçe ve İngilizce Oluştur/Yükle kontrollerini tam erişilebilir etiket veya başlık değerine göre hedefliyor; oturum açma, bildirimler ve ilgisiz düğmeleri değiştirmiyor. Ön kontrollü gerçek Chromium ve Firefox testlerinde amaçlanan hedef ve olumsuz örnekler geçti. Bağımsız kontrollü gerçek Chromium ve Firefox testlerinde aynı kapsayıcıdaki ilgisiz Bildirimler düğmesi ve gerçek ikinci Oluştur düğmesi, tanınan TR/EN etiketler, eski başlığa karşı erişilebilir etiket önceliği, boş etikette başlığa dönüş, oturum kapalı ve bilinmeyen düğmeler, yeniden kullanım, koyu/açık tema simge adresleri, açık shadow kapsamı, ayrılmış shadow stilinin kaldırılması ve doğal kimlik/geri yükleme doğrulandı. Bilinmeyen etiketler doğal görünümde kalır. İzole kesin aday 512/512 test ve iki derlemeyi geçti. Kesin birleşik aday 512/512 test ve iki derlemeyi geçti; işlevsel modül kaynak ve iki pakette birebir aynı. Gerçek Firefox geçici dev.25→dev.26 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Yükleme, hesap işlemi, canlı kapak sorununun kesin nedeni veya yayın iddia edilmez.

## 0.1.2-dev.25 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Kanal karaliste ve beyaz liste ayarları: kontrollü gerçek Chromium ve Firefox düzeneklerinde başarısız bir ayar kaydının, kayıtlı liste değişmediği halde etkin kart filtresini değiştirdiği yeniden üretildi. Temsili hızlı ekleme düğmesinde reddedilen kayıt sonrasında görünen durum da tutarsız kalabiliyordu. Dar kapsamlı aday kayıtları sıraya alıyor, yalnız doğrulanan kayıtlı durumu uyguluyor, sonraki veri okumaları ve onayları uzlaştırıyor; kayıt beklerken modül kapatıldığında doğal görünümün geri yüklenmesini koruyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde reddedilen kayıt, temsili hızlı ekleme işlemini yeniden deneme, sıralı kayıtlar, diğer veri okumalarıyla uzlaştırma ve kapatma davranışı geçti. Bağımsız gerçek Firefox çift sekmeli depolama testi, başka sekmede kayıt tamamlandığı halde okuması geciktiğinde veri kaybını yeniden üretti. Güncellenen hızlı ekleme güncel doğrulanmış listeyi esas alıyor, diğer sekmedeki kanalı ve beyaz listeyi koruyor, yinelenen veya başarısız okumada yazmıyor. Açıkça yapılan tam liste değişikliği aynı kalıyor. İki kontrollü gerçek motor ve bağımsız gerçek Firefox gecikmiş okuma, reddetme, birleştirme, yinelenen kayıt, başarısız okuma ve kapatma/yeniden başlatma davranışlarını doğruladı. İzole kesin aday 512/512 test ve iki derlemeyi geçti. İsteğe bağlı oynatma bölümü önceki sürümle birebir aynı. Kesin birleşik aday 512/512 test ve iki derlemeyi geçti; işlevsel modül kaynak ve iki pakette birebir aynı. Gerçek Firefox geçici dev.24→dev.25 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek hesap işlemi, canlı kapak sorununun kesin nedeni veya yayın iddia edilmez.

## 0.1.2-dev.24 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Shorts Videolarını Gizle: kontrollü gerçek Chromium ve Firefox düzeneklerinde bağlantının sorgusunda, parçasında veya harici benzer adresinde `/shorts/` metni bulunan ilgisiz sıradan video kartlarının kaybolduğu, bazı tam ve protokol göreli YouTube Shorts bağlantılarının ise gizlenmediği yeniden üretildi. Yalnız CSS ile sınırlı aday, desteklenen YouTube kaynaklarında gerçek Shorts yolunu eşleştiriyor ve doğal Shorts menüsü çeşitlerini kapsıyor; ilgisiz kartlar, karma raflar ve sıradan bağlantılar görünür kalıyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde doğal/tam/protokol göreli yollar, olumsuz URL örnekleri, yeniden kullanılan kart kimliği ve kapatmada doğal görünümün geri yüklenmesi geçti. Bağımsız inceleme normal karttaki ikincil Shorts bağlantısının yanlış gizlemeye yol açtığını yeniden üretti. Güncellenen CSS tanınan birincil başlık ve küçük resim bağlantılarını esas alıyor; çelişkili yeniden kullanılan kartları ve birincil bağlantısı belirsiz karma yolları görünür bırakırken birincil Shorts kartlarını ikincil normal bağlantı olsa da gizliyor. Kontrollü gerçek Chromium ve Firefox bağımsız olarak birincil/ikincil bağlantılar, karma yollar, yeniden kullanım ve geri yükleme dahil 26 senaryoyu geçti. İzole kesin aday 508/508 test ve iki derlemeyi geçti. Kesin birleşik aday 508/508 test ve iki derlemeyi geçti; işlevsel modül kaynak ve iki pakette birebir aynı. Gerçek Firefox geçici dev.23→dev.24 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Diğer modüllerin davranışı değişmedi; ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı. Yayın iddia edilmez.

## 0.1.2-dev.23 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Video, yorumlar ve önerilenlerin konumu (#29 kabul maddesi 10): kontrollü gerçek Chromium ve Firefox düzeneklerinde izleme sütunları veya yan yorum kapsayıcısı kopyalandığında eski sahiplik bilgisinin kalması ve dar görünüme geçişte ya da modül kapatıldığında yanlış yorum düğümünün geri yüklenmesi yeniden üretildi. Dar kapsamlı aday sahip olduğu kapsayıcıları işaretliyor, yerleşim kopyalandığında veya değiştirildiğinde güncel doğal yorum düğümünü devralıyor ve dar görünümde ya da kapatıldığında eski ayrılmış düğümü geri getirmeden doğal konumu geri yüklüyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde kopyalanan sütun ve yan kapsayıcı, güncel doğal kimlik, dar yerleşim ve kapatma ile geri alma geçti. İlgisiz reklam CSS'si, düzen ayarları ve diğer modüller değiştirilmedi. Bağımsız incelemede yalnız primary-inner kopyalandığında kayıtlı yer işaretinin eski ayrılmış ebeveynde kalması ve kapatmanın güncel yorumu eski öğeye taşıması da yeniden üretildi. Güncellenen geri alma güncel doğal ana içerik konumunu çözüyor ve yeni doğal yorum varsa onu devralıyor; eski ayrılmış yorum düğümünü geri getirmiyor. Kontrollü iki gerçek motor ve bağımsız karma kopyalama senaryoları dar/geniş görünüm, tüm sütun ve doğrudan yan kapsayıcı kopyalama, ana içerik geçişi, güncel yorumun önceliği, aynı işlemde kopyalama ve kapatma, özgün sıra/kimlik, sahip olunan eski işaret ve kapsayıcıların temizlenmesi ile ilgisiz öğelerin korunmasını doğruladı. İzole kesin aday 508/508 test ve iki derlemeyi geçti. Kesin birleşik aday 508/508 test ve iki derlemeyi geçti; işlevsel modül sınanan kaynak ile birebir aynı. Gerçek Firefox geçici dev.22→dev.23 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı; yayın iddia edilmez.

## 0.1.2-dev.22 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Üyelere özel rozetlerin dil desteği (#29): kontrollü gerçek Chromium ve Firefox düzeneklerinde İngilizce, Almanca ve İspanyolca büyük harfli üyelik rozetlerinin, bütün diller için tek bir Türkçeye özgü büyük/küçük harf dönüştürme kuralı kullanıldığı için tanınmadığı yeniden üretildi. Dar kapsamlı yardımcı işlev düzeltmesi desteklenen yerelleştirilmiş üyelik etiketlerini tanıyor; Türkçe eşleşmeleri ve olumsuz örnekleri koruyor. İlk gerçek Chromium ve Firefox testlerinde yerelleştirilmiş etiketler ve geç yüklenen rozetler doğrulandı; kart sahipliği veya DOM modülü değiştirilmedi. Bağımsız gerçek Chromium ve Firefox öncesi/sonrası düzeneklerinde her motorda 33 yapısal kart doğrulandı: 22 gerçek üyelik rozeti gizlendi, 11 ilgisiz/herkese açık olumsuz örnek görünür kaldı. Karışık ve büyük harfli EN/DE/ES, mevcut Türkçe noktalı/noktasız harfler, ayrılmaz boşluk/tam genişlik ve herkese açık başlık örnekleri korundu. Yalnız metin düğümünün geç değişimi ve kapatma doğal görünümü geri getirdi. Üyelik DOM modülü ve mevcut kalıplar değişmedi; yalnız dile uygun harf dönüştürme ve mevcut regresyonlar genişletildi. İzole aday 504/504 test ve iki derlemeyi geçti. Kesin birleşik aday 504/504 test ve iki derlemeyi geçti; yardımcı işlev bağımsız sınanan kaynak ile birebir aynı. Gerçek Firefox geçici dev.21→dev.22 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı; yayın iddia edilmez.

## 0.1.2-dev.21 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Canlı Sohbeti varsayılan olarak kapalı tutma tercihi: kontrollü gerçek Chromium ve Firefox düzeneklerinde kullanıcının bilinçli açma işleminin yaklaşık 80 ms gecikmeyle gelen doğal durum onayı sonrasında geri çevrildiği, aynı videodaki tekrar gezinme olayının da manuel seçimi yanlışlıkla sıfırladığı yeniden üretildi. Dar kapsamlı aday o videonun güncel doğal durumunu ve sınırlı süreli manuel işlem onayını takip ediyor. Varsayılan kapatma tercihini gerçekten yeni izleme/canlı video kimliğinde uyguluyor, aynı videoda bilinçli manuel seçimi geçersiz kılmıyor. İlk kontrollü gerçek Chromium ve Firefox senaryolarında gecikmeli onay, aynı video tekrar olayı ve yeni video varsayılan davranışı geçti. Bağımsız incelemede ayrıca önceki videonun gecikmiş onayının yeni videodaki sohbeti açması, geçersiz/izleme dışı verinin değiştirilmesi ve önceki kapatma ile güncel açma işleminin ters sırada tamamlanması yeniden üretildi. Güncellenen kaynak yalnız aynı doğal sohbet üzerinde, güncel seçimin yanında bir eski sınırlı onayı tutuyor; kendi yeni sayfa varsayılan yazısını ayırıyor ve ters gelen onayları özgün bir saniyelik sınır içinde fazladan tıklama olmadan uzlaştırıyor. Kontrollü iki gerçek motor ve bağımsız testler, fiziksel onayların iki sırasını, yeni video varsayılanını, güncel manuel seçimi, geçersiz/izleme dışı verileri ve önceki aynı video/kapama/geç yükleme senaryolarını doğruladı. Özgün süreyi aşan ayırt edilemeyen geç değişiklikler doğal veri olayına kadar sahiplenilmez veya otomatik düzeltilmez; süresiz gözlemci yoktur. İzole aday 504/504 test ve iki derlemeyi geçti. Kesin birleşik aday 504/504 test ve iki derlemeyi geçti; işlevsel modül bağımsız sınanan kaynak ile birebir aynı. Gerçek Firefox geçici dev.20→dev.21 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek sohbet, oynatma veya hesap etkileşimi yapılmadı. Ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı; yayın iddia edilmez.

## 0.1.2-dev.20 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- İzleyici Modu (#29 kabul maddesi 26): kontrollü gerçek Chromium ve Firefox düzeneklerinde üreticiye ait gezinme satırının kopyası sıradan gezinme satırı olarak yeniden yüklendiğinde gizleme sahiplik işaretinin üzerinde kaldığı yeniden üretildi. Aynı kaynaklı tam yükleme bağlantısı da üretici bağlantısı sınıflandırmasından kaçabiliyordu. Dar kapsamlı aday yalnız doğrulanmış üretici hedeflerini sınıflandırıyor, doğal satır yeniden yüklenirken kopya sahiplik işaretlerini temizliyor ve sıradan gezinme ile harici bağlantıları koruyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde sıradan satırın özgün görünümüne dönmesi, üretici hedefinin sınıflandırılması ve modülün kapatılınca temizlenmesi geçti. Bağımsız gerçek Chromium ve Firefox testlerinde yalnız aynı kaynaklı doğrulanmış üretici yolları ve Studio alan adı gizlendi; ilgisiz harici/benzer alan adı ve üreticiye benzeyen sıradan metinler görünür kaldı. Yeniden yüklenen normal kopya satırlar açıldı, bağımsız bağlantı doğal satıra taşınınca sahiplik aktarıldı; yeniden konumlandırma, ayrılma/eklenme, aynı işlemde kopyalama/kapatma ve yeniden başlatma boyunca doğal çocuk kimliği ve mevcut sınıflar korundu. Kapatınca sahip olunan tüm işaret ve stil kaldırıldı; gezinme veya hesap işlemi yapılmadı. İzole aday genişletilen mevcut regresyonlarla 498/498 test ve iki derlemeyi geçti. Bu bir görsel tercihtir, hesap güvenlik sınırı değildir. Kesin birleşik aday 498/498 test ve iki derlemeyi geçti; işlevsel modül sınanan kaynak ile birebir aynı. Gerçek Firefox geçici dev.19→dev.20 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek hesap işlemi, canlı kapak sorununun kesin nedeni veya yayın iddia edilmez.

## 0.1.2-dev.19 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- İzlenme yüzdesinde otomatik beğeni ayarları (#29 kabul maddesi 3): kontrollü gerçek Chromium ve Firefox düzeneklerinde modül kapalıyken eşik işaretinin görünmesi ve ayar kaydı başarısız olduğunda işaretin doğrulanmamış eşik değerine geçmesi yeniden üretildi. Yalnız ayara yönelik aday eşik işaretini etkin modülle sınırlandırıyor, ayar değişikliklerini sıraya alıyor ve görünen eşik değerini yalnız doğrulanmış kayıtlı durumdan güncelliyor. İlk kontrollü gerçek Chromium ve Firefox testleri duraklatılmış yerel video ile, herhangi bir beğeni veya oynatma etkileşimi olmadan geçti. Otomatik beğeniyi tetikleyen kod bloğu birebir aynı; değişiklik ayar ve görsel durumla sınırlı, tetikleme davranışı değiştirilmedi. Bağımsız incelemede ayrıca kopyalanan ilerleme işaretlerinin modül kapalıyken kalması ile gerçek Firefox eklenti depolamasında iki sekmeli 60→85 sonrasında gecikmiş 60 onayının doğrulanmış 85 eşiğini ezmesi yeniden üretildi. Güncellenen görsel sahiplik yalnız doğrudan çocuk değişimlerini gözlemliyor, kapatmada işaretli kopyaları temizliyor ve ilgisiz doğal öğeleri koruyor. Ayar okuması eski onay yerine doğrulanmış güncel kayıtlı eşiği koruyor. Kontrollü iki gerçek motor ve bağımsız inceleme kopyalama/taşıma, eşzamanlı kapatma, geciken/başarısız/sıralı kayıtlar, kapalı modülde işaret olmaması ve doğal öğe kimliğini doğruladı; geçici gerçek Firefox eklenti depolaması geç gelen 60 onayına rağmen 85 değerini korudu. Tüm videolar duraklatılmış, beğeni düğmesi ve etkileşim yoktu. İzole kesin aday 498/498 test ve iki derlemeyi geçti. Kesin birleşik aday 498/498 test ve iki derlemeyi geçti; doğrulanan işlevsel modül birebir aynı. Gerçek Firefox geçici dev.18→dev.19 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Ayrı bildirilen canlı kapak sorununun kesin nedeni doğrulanmadı; canlı hesap işlemi veya yayın iddia edilmez.

## 0.1.2-dev.18 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Otomatik Oynatmayı Engelle: kontrollü gerçek Chromium ve Firefox düzeneklerinde oynatıcı değişiminden sonra hatalı geri yükleme yeniden üretildi. Modül önce açık olan eski doğal otomatik oynatma kontrolünü kapatıyor, aynı izleme sayfasında zaten kapalı yeni bir kontrol gelince modülün kapatılması bu yeni kontrolü yanlışlıkla açıyordu. Dar kapsamlı aday güncel doğal kontrolü takip ediyor; yalnız kendi yaptığı değişikliği geri alıyor, ayrılmış eski kontrolün hatırlanan durumunu, bilinmeyen doğal durumu veya sonradan yapılan manuel seçimi geri yüklemiyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde oynatıcı değişimi, durumun geç yüklenmesi, manuel seçim, ayrılan/yeniden eklenen kontrol ve kapatma ile geri yükleme geçti. Mevcut oynatma listesi ve Shorts mantığı ayrı tutuluyor. Bağımsız incelemede gecikmeli doğal durum bildiriminin geri alma işlemini kaybettirdiği, doğal durum sıfırlandıktan sonra aynı düğmenin yeniden kullanılması ve başlatılmış gecikmeli geri alma sırasında hemen yeniden etkinleştirmenin yeni durumu yanlış bıraktığı da yeniden üretildi. Güncellenen kaynak yalnız aynı geçerli kontrol, özgün sayfa bağlamı ve yaşam döngüsüne bağlı sınırlı bir onay izliyor; kendi kapatma ve geri alma işlemlerini ayırıyor, bekleyen geri alma onayını yalnız geçerli yeniden başlatmada sahipleniyor. Manuel işlem, bilinmeyen durum, sayfa değişimi veya kontrol değişiminde iptal ediyor, tekrarlı veya ayrılmış öğeye tıklama yapmıyor. Bağımsız gerçek Chromium ve Firefox, dört zamanlı yeniden başlatma kombinasyonunu, doğal kontrolün yeniden kullanım/sıfırlanmasını ve geçerli aynı bağlam taşımasında gerçek geri alma işleminin korunmasını doğruladı; izole aday 494/494 test ve iki derlemeyi geçti. Önceki kontrollü senaryoların son tekrarı iki motorda başarılı: yalnız bağlı öğe tıklamaları, gecikmeli onay/kapatma/yeniden başlatma, sayfa ve bilinmeyen durum iptalleri, onaylanmış yeniden kullanım, geçerli taşıma ve bağımsız liste/Shorts/önizleme davranışı. Kesin birleşik aday 494/494 test ve iki derlemeyi geçti; doğrulanan işlevsel modül birebir aynı. Gerçek Firefox geçici dev.17→dev.18 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek oynatma veya hesap işlemi, canlı kapak sorununun kesin nedeni ya da yayın iddia edilmez.

## 0.1.2-dev.17 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Abonelik ayarları ve abone olunan kanalları belirginleştirme (#29 kabul maddesi 7 ve 8): kontrollü gerçek Chromium ve Firefox düzeneklerinde önceki bir kayıtlı liste okumasının daha yeni okumadan sonra tamamlanarak kartların güncel görünürlük ve belirginleştirme durumunu eskiye döndürdüğü yeniden üretildi. Dar kapsamlı aday yalnız en güncel geçerli okumayı kabul ediyor, kapatılınca bekleyen okumaları geçersiz kılıyor ve okuma hatasında son başarıyla doğrulanmış listeyi koruyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde sırası değişen güncellemeler, okuma hatasından sonra toparlanma ve güncel kartların temizlenmesi geçti. Bağımsız incelemede ilk okuma beklerken yeni kayıtlı liste olayının kaybolması da yeniden üretildi. Güncellenen kaynak ilk okumadan önce dinleyiciyi kaydediyor, en yeni okuma sonuçlanınca başlangıcı ilerletiyor, kapatırken bekleyen başlangıcı iptal ediyor, ilk okuma hatasında dinleyiciyi kaldırıyor ve etkin durumdaki doğrulanmış listeyi okuma hatasında koruyor. Kontrollü iki gerçek motor ve bağımsız inceleme, yeni Beta’nın eski Alpha’dan önce yanıtlandığı başlangıç güncellemelerini, geç eski yanıtları, kapatma/yeniden başlatmayı, etkin/başlangıç hatalarını, belgelenen boş listede kartları görünür bırakma ve bilinmeyen kanal görünürlüğünü, geç kart yükleme ve SPA, bağımsız modül kapatma ve doğal duruma dönüşü sıfır yazımla doğruladı. İzole güncellenmiş aday 487/487 test ve iki derlemeyi geçti. Kesin birleşik aday 487/487 test ve iki derlemeyi geçti; işlevsel modül baytları bağımsız doğrulanan kaynakla aynı. Gerçek Firefox geçici dev.16→dev.17 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Gerçek abonelik değişikliği, canlı kapak sorununun kesin nedeni veya yayın iddia edilmez.

## 0.1.2-dev.16 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- İzleme alanı görünürlüğü (#29 kabul maddesi 4) ve Sekmeli Görünüm (#29 kabul maddesi 11): kontrollü gerçek Chromium ve Firefox düzeneklerinde yorumlar kaldırılmış ve sekmeli görünüm etkinken YouTube belgesinin head öğesi değiştirildiğinde modüllere ait stillerin kaybolduğu yeniden üretildi. Modüller etkin görünmesine rağmen yorum sekmesine fiziksel tıklama kaldırılan paneli açıyor, sekme kapsayıcısı doğal görüntüleme biçimine dönüyordu. Dar kapsamlı aday, head ve doğrudan çocuk değişimlerinde sahip olunan gerçek stil düğümlerini koruyor, kopyalanmış çiftleri temizliyor ve kapatılınca özgün yerleşimi geri getiriyor; geniş öznitelik izleme eklemiyor. İlk kontrollü gerçek Chromium ve Firefox testlerinde stil geri yükleme, eklenti sekmesine fiziksel tıklama, sayfa geçişi, kopyalanan head ve modüllerin bağımsız kapatılmasıyla doğal üst öğelerin geri yüklenmesi geçti. Bağımsız incelemede aynı işlem içinde head kopyalama ve anında kapatma sonrasında kopya stillerin kalması, ayrıca aynı kimlikli ilgisiz stilin silinmesi yeniden üretildi. Güncellenen koruma özel modül sahiplik işaretlerini takip ediyor, kapatırken bekleyen doğrudan çocuk değişimlerini temizliyor, güncel/eski head içinden yalnız kendi işaretli kopyalarını kaldırıyor ve ilgisiz CSS’yi koruyor. Kontrollü iki gerçek motorda ve bağımsız üç ardışık kopyalama testinde kapatma sonrası sahip olunan stil kalmadı, doğal üst öğeler geri geldi, yalnız tekrar etkinleştirilen modülün stili onarıldı, ilgisiz aynı kimlikli çerçeve korundu, otomatik ayar yazımı veya kapatma sonrası yeniden etkinleşme olmadı. İzole güncellenmiş aday 485/485 testi ve iki derlemeyi geçti. Kesin birleşik aday 485/485 test ve iki derlemeyi geçti; doğrulanan işlevsel kaynak ve paket içeriği birebir aynı. Gerçek Firefox geçici dev.15→dev.16 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Canlı kapak sorununun kesin nedeni veya yeni yayın iddia edilmez.

## 0.1.2-dev.15 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Anti-Translate ve DeArrow izleme başlığı etkileşimi: kontrollü gerçek Chromium ve Firefox düzeneklerinde her iki modül aynı izleme başlığını yönetirken tekrarlanan başlık değişimleri ve modüller kapatıldığında özgün başlık işaretlemesinin kaybolması yeniden üretildi. Önerilen dar kapsamlı başlık sahipliği düzeltmesi iki modülün etkileşimini düzenliyor; topluluk başlığını sabit tutuyor, özgün/topluluk seçiminin çalışmasını ve yalnız hâlâ sahip olunan doğal başlık düğümlerinin geri yüklenmesini sağlıyor. Kontrollü Chromium adayı iki etkinleştirme ve iki kapatma sırasını, açık özgün/topluluk seçimini, doğal başlığın yeniden yüklenmesini ve SPA kimlik değişimini; boşta sabit değişim sayısı, iki temsili branding isteği ve hiç katkı yazımı olmadan geçti. Kontrollü gerçek Chromium ve Firefox, sekiz tarayıcı/sıra senaryosunun tamamını ve 48 fiziksel özgün/topluluk başlığı tıklamasını; aynı düğümde SPA değişimini ve özgün doğal düğümün birebir geri yüklenmesini doğruladı. Bağımsız inceleme ayrıca topluluk başlığıyla aynı metni taşıyan yeni doğal öğenin kimliğiyle tanındığını, fiziksel geçişlerde korunduğunu ve kapatma sırasında geri geldiğini doğruladı. Gözlemci çatışması, video başına fazladan branding isteği veya ayar yazımı kalmadı. İzole aday 483/483 testi ve iki derlemeyi geçti. Kontrollü iki motorda dört fiziksel kapak geçişi de başarılı; gerçek kurulu Firefox paketinde çözümlenen piksel, iki temsili küçük resim isteği ve gizli kardeş öğede işaret olmadığı doğrulandı, doğal görünüm geri geldi. Küçük resim yolu değiştirilmedi. Kesin birleşik aday 483/483 test ve iki derlemeyi geçti; doğrulanan işlevsel modüller birebir aynı. Gerçek Firefox geçici dev.14→dev.15 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Bu çalışma kontrollü izleme başlığı etkileşimiyle ilgilidir; ayrı bildirilen canlı kapak sorununun kesin nedeninin çözüldüğü anlamına gelmez. Yeni yayın veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.14 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Eski YouTube arayüzü (#29 kabul maddesi 25), otomatik oynatma kontrolünü taşıma (`moveAutoplay`): kontrollü gerçek tarayıcı düzeneğinde aynı URL'de doğal oynatıcı kontrolü değiştirildiğinde taşınan kontrolün eskidiği yeniden üretildi. Fiziksel tıklama güncel kontrol yerine ayrılmış eski doğal öğeyi çağırıyordu. Dar kapsamlı düzeltme taşınan kontrolü güncel doğal sahibine bağlıyor, eski sahiplik işaretlerini temizliyor ve bağımsız otomatik oynatma ayarını değiştirmiyor. Bağımsız incelemede yalnız doğal iç `aria-checked` öğesi değiştirildiğinde taşınan durumun eski kaldığı da yeniden üretildi. Güncellenen kaynak sadece güncel doğal kontrolün içindeki çocuk değişimlerini izliyor, bilinen durumu eşitliyor, durum belirsizse doğal kontrolü görünür bırakıyor ve geç yüklenme sonrasında tek taşınan kontrolü geri getiriyor. Kontrollü gerçek Chromium ve Firefox, güncel doğal kontrolü çağıran fiziksel tıklamaları ve klavyeyi, iç durum değişimini, uygulama kopyalama/taşıma, oynatma listesi ve normal SPA, doğal durumu kapatma/yenileme ile geri alma adımlarını fazladan tıklama veya ayar yazımı olmadan doğruladı. İzole güncellenmiş aday 480/480 test ve iki derlemeyi geçti; birebir aynı kaynakla bağımsız Chromium ve Firefox kontrolü iç durum değişimini, tam beş kullanıcı kaynaklı doğal çağrıyı, oynatma listesi ve normal görünüme dönüşü, otomatik tıklama/yazım olmadığını ve eski işaretlerin temizlendiğini doğruladı. Kesin birleşik aday 480/480 test ve iki derlemeyi geçti. Gerçek Firefox geçici dev.13→dev.14 değiştirme ve temiz kurulum aynı eklenti kimliği, kaydedilen tercihler, sabitlenen modül, fiziksel klavye kontrolleri ve doğal modül görünümünün geri yüklenmesiyle geçti. Canlı hesap/oynatma değişikliği veya yayın iddiası yok.

## 0.1.2-dev.13 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Eski YouTube arayüzü (#29 kabul maddesi 25), görüntüleme sayısını kısaltma (`trimViews`): kontrollü gerçek Chromium ve Firefox düzeneklerinde her iki yerleşim biçiminde iki hata yeniden üretildi. Zaten kısaltılmış Türkçe `1,2 Mn görüntüleme` ifadesinin birimi kaybolarak yalnız `1,2` görünüyordu; daha sonra doğal metin yüklenince gösterilen sayı güncellenmiyordu. Binlik gruplaması açık olan `1.250.000 görüntüleme` ifadesi ise belgelendiği gibi kısaltılmıyordu. Önerilen düzeltme yerel sayı biçimini güvenli sınırlar içinde dikkate alıyor, mevcut kısaltılmış ve bilinmeyen birimleri koruyor, sınırlı metin/sahip öğe ve SPA yaşam döngüsünü izliyor, kapatılınca özgün sayıyı geri getiriyor. Düzeltme belge köküne kadar yalnız doğrudan üst öğe çocuk değişimlerini izliyor. Bağımsız incelemede `#primary-inner` kopyalanınca eski `5,2 Mn` ifadesinin kaldığı, özgün `7.250.000` sayısının gizlendiği yeniden üretildi. Kontrollü gerçek Chromium ve Firefox, her iki yerleşimde de üst öğe kopyalama ve yeniden konumlandırma boyunca `7,2 Mn` → `8,2 Mn` → `9,2 Mn` değerlerini tek karşılıkla; eski işaret ve ayar yazımı olmadan doğru gösterdi. Türkçe/İngilizce gruplanmış değerler, belirsiz girdi, kaynak/metadata kopyalama, SPA güncelleme, doğal değeri kapatıp yenileme ile geri alma geçti. İzole işlevsel aday 477/477 testi ve iki derlemeyi geçti. Birebir aynı kaynakla bağımsız dört tarayıcı/yerleşim kombinasyonunda üst öğe kopyalama, taşıma, yeni üst öğe kopyalama ve kapatma/yenileme doğrulandı. Kesin birleşik aday 477/477 test ve iki derlemeyi geçti; gerçek Firefox geçici dev.12→dev.13 değiştirme ve temiz kurulum aynı eklenti kimliği, tercihler, sabitlemeler ve klavye kontrolleriyle geçti. Yayın veya canlı YouTube kabulü iddiası yok.

## 0.1.2-dev.12 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Eski YouTube arayüzü (#29 kabul maddesi 25): abone sayısını kısaltma (`trimSubs`) açık, bağımsız bilgi yerleşimi (`rearrangeInfo2`) kapalı iken gerçek Chromium ve Firefox düzeneklerinde özgün abone sayısının gizlendiği ancak kısaltılmış karşılığının görünmediği yeniden üretildi. Çalışma zamanı yalnız bağımsız yerleşim seçeneğinin oluşturduğu eski sayaç kabını bekliyor. Düzeltme seçili yerleşime uygun doğal/eski abone sayacı sahibini kullanıyor; özgün sayı yalnız görünür sahip olunan karşılık oluştuğunda gizleniyor. Yalnız güncel öğe ve doğrudan üst öğe zinciri izleniyor; eski ayrılmış veya kopyalanmış işaret/karşılık temizleniyor. Kontrollü gerçek iki motorda layout açık/kapalı, metin/öğe/SPA/tüm kanal sahibi/metadata değişimleri 125→250→375→500→625→750→875 ve tek görünür sayaçla, 0 ayar yazımıyla geçti. Kapatıp yenileyince özgün sayı geri geldi; bağımsız sekiz kök kopyalama geçişi başarılı. Kesin birleşik aday 474/474 otomatik test ve iki derlemeyi geçti. Gerçek Firefox geçici dev.11→dev.12 değiştirme ve temiz kurulum geçti; her iki yerleşim/kök kopyalama için bağımsız gerçek testlerde kullanılan Redux kaynağı kesin adayla birebir eşleşti, gerçek kapatma/yenileme özgün sayıyı geri getirdi. Yayın veya canlı kabul iddiası yok.

## 0.1.2-dev.11 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow görünür kapak hedeflemesi: gerçek geçici Firefox eklenti düzeneğinde daha önce kaydedilen eski arama kartı yapısı iki uygun sahip olunan görselle yeniden kuruldu. İlki bilinen bulanık katman olmayan, sınıflandırılmamış gizli 0×0 doğal kardeş görseldi; işaret ve topluluk blob'u buna bağlanırken çözümlenmiş öndeki kırmızı kapak dört fiziksel özgün/topluluk tıklamasında değişmedi. Düzeltme görüntülenen uygun adayları sınırlı biçimde önceliklendiriyor; gecikmeli, ekran dışı veya tek görselin sahiplik/geri alma davranışını koruyor.

Kontrollü gerçek Firefox ve Chromium önce/sonra testlerinde dört fiziksel tıklama boyunca öndeki görünür kapak doğru değişti, gizli kardeş özgün ve işaretsiz kaldı; temsili 204/200 sırası sonrasında ek küçük resim isteği oluşmadı. Geometri/görünürlük yalnız birden çok adayda kontrol ediliyor; tek/gecikmeli/ekran dışı görsel ve sahiplik/önbellek korunuyor. Bağımsız kapsam incelemesi yeni engel bulmadı. Kesin birleşik aday 471/471 otomatik test ve iki derlemeyi geçti. Gerçek Firefox geçici dev.10→dev.11 değiştirme ve temiz kurulum geçti; bağımsız doğrulanan tam gerçek görünür kapak düzeneğinde işlevsel dosyalar birebir eşleşti, dört fiziksel tıklama doğru çalıştı, gizli kardeş işaretsiz kaldı ve temsili küçük resim GET sayısı iki oldu. Gerçek kontrollü Firefox duvar kâğıdı dosya seçimi/önizleme, çözümlenen pikseller, iki sekme depolama eşzamanlaması, SPA/yenileme, görsel değiştirme ve kaldırarak özgün görünümü geri yükleme de kod değişmeden geçti. Gerçek oturumsuz Firefox arama (dev.10) ve izleme (dev.11) testleri yalnız kısmi arayüz kanıtıdır. Canlı kapak sorununun kesin nedeni henüz doğrulanmadı. Yayın izni yoktur; çalışan mevcut davranış korunmalıdır.

## 0.1.2-dev.10 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Ayrı pencere (PiP) kontrolü: gerçek Firefox eklentisinde modül etkinken oynayan yerel videonun PiP engelleme özniteliği korunuyor ve sitenin düğmesi gizleniyordu. Aynı belge içinde `head` değişimi modüle ait stil sayfasını ayırınca modül açık olmasına rağmen düğme görünür oldu. Düzeltme, çalışan gözlemci üzerinden mevcut sahip olunan stili yeniden bağlıyor; tarayıcının ayrı manuel PiP davranışını değiştirmiyor.

- Kanal karaliste/beyaz liste kimliği: gerçek kontrollü Chromium ve Firefox'ta mevcut kanal adı metin düğümünün `data` değeri veya kanal title özniteliği değiştiğinde güncelleme kaçırıldı. Yeni beyaz liste eşleşen kart gizli, yeni engellenen kart görünür kalabiliyor ve gösterilen kanal etiketi eski kalıyordu. Düzeltme yalnız ilgili kanal kimliğinin metin/title değişimini izleyip mevcut kullanıcı yönetimli veriyi yeniden değerlendiriyor; otomatik filtre kaydı veya ağ isteği oluşturmuyor.

Kontrollü gerçek Firefox ve Chromium, yerel sessiz oynatma sırasında PiP stilinin yeniden bağlanmasını ve kapatınca özgün durumun geri dönmesini doğruladı; oynatma ve doğal öznitelik korundu. İki gerçek motorda kanal metni/title değişimi, beyaz listenin önceliği, kapsayıcı temizleme, title kaldırma, tek hızlı ekleme düğmesi ve kapatma işlemi geçti; 20 ilgisiz değişimde 0 kart araması, 0 filtre yazımı. Bağımsız inceleme iki dar kapsamlı yamada yeni engel bulmadı. SponsorBlock kodu/davranışı değiştirilmedi; gerçek yedekleme/içe aktarma testleri değişiklik gerektirmeden geçti. Kesin birleşik dev.10 adayında 470/470 test ve iki derleme, gerçek Firefox geçici dev.9→dev.10 değiştirme ve temiz kurulumda tercihler, sabitlemeler ve klavye geçti. İki Firefox sekmesinde fiziksel panel tıklamaları ile sesli arama, indirme, Katıl ve beğenmeme düğmesi gerçek depolama bildirimleriyle eşitlendi; doğal DOM klon değişimi ve yenileme sonrasında korundu, ters tıklamalar iki sekmeyi geri yükledi. Bu kontrollü gerçek tarayıcı kanıtıdır, canlı kabul değildir. Onuncu geliştirme numarasına ulaşmak yayın izni değildir; [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kaydında 34 canlı kabul kontrolü açıktır. Yayın veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.9 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Return YouTube Dislike: gerçek Chromium düzeneğinde doğal düğme metni güncellendiğinde temsili 321 sayısı silindi; aynı URL'de izleme metadata kökü değişince rozet kayboldu ve API isteği birde kaldı. Düzeltme ilgili üst öğe değişimleri ve hedefli görünürlük gözlemiyle doğal düğme yazısı, CSS ile görünürlük, metadata ve tüm uygulama kökü değişimi/yeniden kullanımı sırasında önbellekteki sayıyı koruyor. Eski rozet kaldırılır, tek rozet kalır, modül kapanınca sıfıra iner ve ek istek oluşturulmaz.
- Hız Kontrol Paneli: gerçek Firefox'ta oynayan sessiz yerel videoda kullanıcı 1,5x hızını açıkça 1,0x değerine sıfırladı ve ayar kaydedildi. SPA video değişiminden sonra yeni videonun doğal hızı 2,0x, panelin değeri 1,0x olarak kaldı. Açıkça kaydedilmiş 1,0x ile tercihin olmaması ayrılır; tercih yoksa doğal hız zorlanmaz. Kayıt hatası/ayar silme sonrasında yalnız eklentiye ait önceki hız geri gelir, sonradan yapılan manuel seçim ve diğer sekmeden açıkça kaydedilen tercih korunur.

Beğenmeme sayacı gerçek kontrollü Chromium/Firefox bağımsız testlerinde 10/10: CSS ile görünür olma, düğme metni ve tüm kök yenilenmesi, eski kökte çift rozet/temizlik, ilgisiz değişimde 0 arama ve tek temsili GET. Gerçek Firefox eklenti paneli ile aynı senaryo doğrulandı. Hız modülü iki motorda 6/6 bağımsız kayıt/manuel/silme/açık1x testini, gerçek Firefox ürün paketi fiziksel reset, yenileme ve geri yüklemeyi geçti. Birleşik 467/467 otomatik test ve iki derleme başarılı. Kesin adayda gerçek Firefox geçici eklenti değiştirme, temiz kurulum, tercihler, sabitlemeler ve klavye geçti. İki gerçek motorda bağımsız doğrulanan beğenmeme sayacı 10/10 ve hız 6/6 düzenekleriyle işlevsel ürün dosyaları birebir eşleşti. Yayın veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.8 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Anti-Translate izleme kökü yaşam döngüsü: tam gerçek Firefox testinde aynı URL’de sayfa kökü değişince yeni yerelleştirilmiş başlık/açıklama oynatıcı olayı gelene kadar işlenmedi. Ayrılan eski kökte modül kapatıldığında veya kök tekrar kullanıldığında değişmiş metin ve sahiplik işaretleri kalıyordu. Düzeltme sınırlı üst öğe zincirini kök değişimi için izliyor; ayrılmış ve güncel öğelerde yalnız gerçekten sahip olunan değişiklikleri geri alıyor. Aynı metne sahip sonradan oluşturulan özgün düğümleri koruyor, bölüm başlığının özgün alt düğümünü ve olay işleyicisini geri getiriyor.

- DeArrow geçici branding hatası: ilk HTTP503 sonsuza dek başlık/kapağı değiştirmiyordu. Geçici sunucu/ağ hatasında en çok bir 1,2 saniyelik gecikmeli tekrar, 429/diğer 4xx için anında tekrar yok; tekilleştirme ve geçersizleşen bekleyen istek iptali. Gerçek izole Firefox eklenti paketiyle temsili 503→200 ve küçük resim204→WebP sonrasında 12/12 fiziksel tıklamada görünür kapak doğru değişti, iki branding/iki küçük resim GET.

Kontrollü gerçek Chromium ve Firefox Anti-Translate kök/üst öğe, ayrılan özgün düğüm geri yükleme, aynı metinli özgün düğüm koruma ve chapter işleyicisi dönüşü geçti; bağımsız testler iki motorda 5/5. Birleşik 457/457 otomatik test ve iki derleme başarılı. Kesin adayda gerçek Firefox geçici dev.7→dev.8 değiştirme ve temiz kurulum, eklenti kimliği, tercihler, sabitlemeler ve klavye geçti. DeArrow 503 ve Anti-Translate işlevsel dosyaları bağımsız doğrulanan gerçek tarayıcı düzenekleriyle birebir eşleşti; bağımsız 5/5 senaryo dahil. Bunlar kontrollü doğrulamalardır; canlı kapak sorununun kesin nedeni iddia edilmez. Yayın veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.7 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- YouTube dil ve bölge tercihleri: gerçek Firefox eklentisinde doğal `navigator.locks.request` callback'i çalışmasına rağmen dil/bölge onay kutuları geri kapanıyor. Farklı JavaScript dünyasından dönen promise beklenirken `Permission denied to access property 'then'` hatası oluşuyor. Firefox için doğrulanmış eklenti içi www/m.youtube.com ortak FIFO sırası ile izin verilen yaşam döngüsü kayıtları kullanılır. Doğal çerez işleminden önce kurtarılabilir kayıt tutulur; bağlantı kesilmesi veya doğrulama hatası sonrasında kayıt korunur, kullanıcının manuel tercihi ezilmez. Chromium doğal Web Locks davranışı değişmez.

Gerçek Firefox eklentisinde hata yeniden üretildi ve giderildi: dil/bölge açma-kapama, özgün çerez/URL geri yükleme, iki sekmede eşzamanlı ayar ve manuel tercih koruma geçti. www/m ortak sıra gerçek Firefox testinde doğrulandı; bağımsız 15/15 hata/kurtarma testi, gönderici sınırlandırması ve sıra iptali geçti. Birleşik 451/451 otomatik test ve iki derleme başarılı. Tam adayda gerçek Firefox geçici eklenti değiştirme, temiz kurulum, tercihler, sabitlemeler ve klavye kontrolü geçti. Bağımsız doğrulanan dil/bölge, iki sekme www/m ortak FIFO ve kurtarma düzenekleriyle işlevsel dosyalar birebir eşleşti. Yeni izin yok. Tarayıcı tamamen çökerse mutlak işlem bütünlüğü, farklı çerez alanlarının yalıtımı veya Chromium önceki origin bazlı kilit kısıtı için çözüm iddia edilmez. Bu sorun canlı DeArrow kapak hatasının doğrulanmış nedeni değildir. Yayın yapılmadı.

## 0.1.2-dev.6 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow gecikmeli kapak yükleme: gerçek Firefox düzeneğinde ekran dışı `loading="lazy"` ve yalnız `srcset` içeren doğal görselin başlangıçta `currentSrc` değeri boş olabiliyor. Başlık/düğme kuruluyor ancak görsel işareti oluşmuyor. Kaydırma sonrasında tarayıcı özgün kapağı öznitelik değişikliği olmadan çözümlüyor; eski görsel keşfi yeniden çalışmıyor ve gerçek kapak düğmesi tıklamalarında görünür piksel değişmiyor. Düzeltme uygun sahip olunan görselin doğal yükleme olayını yakalıyor, mevcut sınırlı keşif akışını tetikliyor ve modül kapanınca dinleyiciyi kaldırıyor.

Gerçek Chromium ve Firefox düzeneğinde hata yeniden üretildi ve giderildi; özgün görünüm tercihi görsel yüklenene kadar korunuyor. Gerçek Firefox eklenti arka planı/mesajlaşması, kaydedilmiş resmî branding JSON ve yerel 204 ardından WebP temsili yanıt ile sınandı: önce görsel işareti ve küçük resim isteği sıfır, düzeltme sonrası doğru işaret ve çözümlenmiş topluluk görseli oluştu; dört fiziksel tıklama kırmızı/mavi doğru değişti, toplam iki küçük resim GET isteği korundu. Birleşik 440/440 otomatik test ve iki derleme başarılı. Tam gerçek Firefox proxy düzeneği kaydedilmiş resmî yanıtla sınandı; yerel modül/arka plan dosyaları birebir eşleşti. Firefox’ta gerçek geçici dev.5→dev.6 değiştirme ve temiz kurulum, tercihler/sabitlemeler ve klavye geçti; iki gerçek motor gecikmeli srcset görselinin gerçek piksellerini çözdü. Canlı yapıdan yerelde yeniden kurulan eager kart DOM’u, ek DeArrow değişikliği olmadan tam yerel eklentide 12/12 fiziksel tıklamayı geçti. Canlı kapak kabulü açık: ilk herkese açık sayfa düzeneği modül etkinleşmeden önce hataya takıldı, ikinci sayfa başlangıcında zaman aşımı oluştu. Bu doğrulanmış gecikmeli yükleme mekanizması, kaydedilmemiş canlı sayfanın kesin nedeni olduğunu göstermez. Yayın veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.5 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow kapak değiştirme: modern kartta görünür küçük resim yerine bulanık dekoratif görsel seçilebiliyor. Gerçek Firefox düzeneğinde dört simge tıklaması gizli görseli değiştirdi fakat çözümlenmiş görünür kapak kırmızı kaldı; eski kartta renk değişimi doğru çalıştı. Ayrı gerçek Firefox düzeltmesi görünür kapağı hedefliyor; çözümlenmiş 160 piksel görsel mavi/kırmızı/mavi/kırmızı/mavi olarak değişti, gri bulanık görsel aynı kaldı, eski kart/Shorts ve izleme kapsamı kontrolleri geçti.
- Özgün/topluluk kapağı arasında art arda değişiklik, daha önce çözümlenmiş geçerli görseli kaybedip yeni küçük resim isteği başlatabiliyor. Kontrollü Chromium düzeneğinde ilk mavi topluluk kapağı yüklendi; ancak topluluk moduna dört geri dönüşte düğme durumu değişmesine rağmen kapak kırmızı kaldı. Beş temsili GET ile gecikmiş/204 yanıtlar kaydedildi. Düzeltme kart/video için geçerli çözümlenmiş görseli kapak değişimleri ve render yenilenmesi boyunca koruyor; modül kapatıldığında nesne adresini serbest bırakıyor. Ayrı gerçek Chromium ve Firefox testlerinde sekiz fiziksel fare tıklamasında görünür piksel değerleri doğru değişti, beş temsili istek bire düştü, yeni özgün görsel korunurken eski gecikmiş yanıt reddedildi.

Bu sonuçlar, temsili görsel/servis verileriyle gerçek kontrollü tarayıcıda yeniden üretilen saha bağlantılı belirtilerdir. İki ayrı düzeltme gerçek kontrollü Chromium ve Firefox testlerini geçti. Birleşik derlemede 439/439 otomatik test ve iki paket başarılı. İki motorda kontrollü fiziksel kapak tıklaması 32/32 geçti (motor başına eski kartta sekiz, modern kartta sekiz). Firefox’ta gerçek geçici eklenti değiştirme ve temiz kurulum, tercihler ve klavye kontrolü geçti; kontrollü Chromium klavye kontrolleri 7/7 başarılı. Herkese açık oturumsuz @YouTube sayfasında yalnız panel başlangıcı doğrulandı. Canlı örnek kartta bağımsız kabul edilen HTTP 200 yanıta rağmen çözümlenmiş kapak oluşmadı; neden kesinleşmedi ve canlı kapak kabulü açık kaldı. Yayın, gerçek servis gönderimi veya tam canlı YouTube kabulü iddia edilmez.

## 0.1.2-dev.4 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Shorts otomatik geçiş: gezinme olayı etkin oynatıcı özniteliğinin değişiminden önce gerçekleştiğinde eski videoda döngü kapalı kalabiliyor, yeni etkin video sürekli döngüye girip ilerlemeyebiliyor. Düzeltme etkin durum değişince güncel oynatıcıya bağlanıyor, önceki videonun özgün döngü ayarını geri yüklüyor ve yeni etkin videoyu izliyor.

- DeArrow başlık değişimi: aynı videonun başlık bağlantısı değiştiğinde tek özgün görünüm düğmesi gizlenmiş eski başlıkta kalabiliyor, klavye odağı düğmeyi atlıyor ve modül kapansa bile eski metinde topluluk işaretleri kalabiliyordu. Aynı düğmeyi yeni başlığın yanına taşı, eski özgün metni/işaretleri geri yükle ve sonraki değişimlerde özgün görünüm seçimini koru.

Gerçek yerel Shorts medyasıyla Chromium ve Firefox'ta geciken etkin oynatıcı değişimi yeniden üretildi; iki videonun döngü ayarları düzeltildi, HUD yeni oynatıcıya taşındı ve iki saniyelik gerçek oynatma bitişinde bir kez ilerledi. DeArrow başlık/düğme sorunu kontrollü gerçek Chromium ve Firefox'ta düzeltildi; Tab/Enter/Space, özgün görünüm tercihi ve eski metin/işaretlerin geri yüklenmesi doğrulandı. Birleşik 434/434 otomatik test ve iki derleme geçti. Firefox’ta aynı sayısal manifest sürümüyle gerçek geçici dev.3→dev.4 değiştirme, temiz kurulum, tercihler/sabitleme ve klavye kontrolü geçti. Her iki gerçek motorda tam derlenmiş kaynakla iki saniyelik sessiz yerel Shorts videosu (geciken etkin değişim, döngü/HUD aktarımı, bir kez ilerleme) ve DeArrow başlık taşıma (tek görünür düğme, Tab/Enter/Space ve özgün duruma dönüş) doğrulandı. Tam yerel gerçek Chrome eklenti kurulumu mevcut ortamda yapılamadı. Yayın veya canlı YouTube oynatma/hesap kabulü iddia edilmez.

## 0.1.2-dev.3 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- Katkı kontrolleri: eşzamansız hazırlık sürerken aynı gönderim birden fazla kez başlayabiliyor; rota değişimi, modülü kapatma veya oy durumunun değişmesi eski işlemi geçersiz bırakabiliyor. İşlem beklemeden önce kilitlenir; aynı video için form yeniden açıldığında bekleyen yanıt bitene kadar kilit korunur. Gönderimden önce güncel form/video ve açık kullanıcı tercihi kontrol edilir; geçerli işlem ve hata sonrası yeniden deneme korunur.
- Logo yaşam döngüsü: sayfa/kök tekrar değiştirildiğinde gözlemci sayısı artabiliyor, ayrılmış SVG öğeleri sonradan değiştirilebiliyor. Gözlem yalnız başlık alanına ve bağlı açık shadow root öğelerine sınırlandı; Premium modu dışında logo gözlemi kapatılır. Ayrılan hedefler temizlenir, özgün logo ve favicon geri yüklenebilir.

Kontrollü gerçek Chromium ve Firefox düzeneklerinde hatalar yeniden üretildi ve giderildi; çift temsili gönderim 2’den 1’e, eski işlemler 1’den 0’a, ölçülen logo gözlem kayıtları 414’ten 6’ya düştü. Birleşik 430/430 otomatik test ve iki derleme geçti. Firefox 162.0.2’de gerçek geçici eklenti değiştirme ve temiz kurulum kontrollerinde tercihler/sabitlemeler korundu ve kısayol çalıştı. Birleşik derlenmiş kaynak, kontrollü Chromium ve Firefox logo düzeneklerinde 10/10’ar; DeArrow temsili katkı kontrollerinde çift gönderimden korunmuş bir yazım, sıfır eski yazım, form yeniden açıldığında tek yazım ve hata sonrası toparlanma ile başarılı oldu. Kontrollü Chromium klavye kontrolleri 7/7 geçti; tam yerel gerçek Chrome eklenti kurulumu yapılmadı. Gerçek oy, gönderi, hesap işlemi, yayın ve tam canlı YouTube kabulü bu yerel geliştirme adımının kapsamı dışındadır.

## 0.1.2-dev.2 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow kart kimliği: harici alan adı bağlantılarını, video parametresi taşıyan video dışı rotaları ve geçersiz Shorts kimliklerini reddet. Yeniden kullanılan kartın başlık ve küçük resim bağlantıları uyuşmazsa özgün başlık/görseli geri yükle; ikisi aynı videoyu gösterene kadar yeni içerik isteği/uygulaması yapma.
- Firefox araç çubuğu başlangıcı: panel yüklenmeden kuyruğa alınan tıklama paneli açarken araç çubuğu kapalı durum gösterebiliyordu. Başlangıç tamamlanınca panelin gerçek görünürlüğünü bildirerek yerel simge/başlık durumunu eşitle.

Dört DeArrow kimlik hatası ve araç çubuğu başlangıç uyuşmazlığı kontrollü gerçek Chromium/Firefox düzeneklerinde yeniden üretildi ve giderildi. Birleşik derlemede 425/425 otomatik test ile iki paket başarılı. Firefox 162.0.2’de gerçek geçici eklenti değiştirme, temiz kurulum ve fiziksel araç çubuğu etkileşimi geçti. Kontrollü Chromium düzeneklerindeki iki grup 7/7 ve 8/8 başarılı; tam yerel gerçek Chrome eklenti kurulumu tamamlanmadı. Yayın veya canlı YouTube kabulü değildir.

## 0.1.2-dev.1 — Geliştirme yapısı (yalnızca yerel değerlendirme)

- DeArrow başlık, küçük resim ve özgün görünüm düğmelerini en yakın uygun video kartına bağlar; ayrılan veya durdurulan kartlar yeni yerel görseli ezmeden kendi değişikliklerini geri alır.
- Shorts otomatik geçiş, geri sarma sonrasında bekleyen gezinmeyi iptal eder ve ilerlemeden hemen önce medya konumunu doğrular.
- Ctrl+Alt+Y, panel odaklıyken açma ve kapatmayı sağlar; normal yazı girişi ve sitenin düzenlenebilir alanları engellenmez.
- DeArrow özgün görünümde sonradan yüklenen küçük resim adresi ve srcset değerlerini korur, kaldırılmış görsel işaretlerini temizler.
- Sürüklenebilir panel daralan ekranın görünür alanında kalır ve geniş ekran geri geldiğinde kayıtlı tercih edilen konumu yükler.
- Eski yorum görünümü sıradan metin/öğe değişimlerinde tüm shadow root listesini taramaz; ayrılan kökleri doğru temizler.
- Gerçek Chromium kurulum/yükseltme test altyapısı, sabitlenmiş önceki paket ve kontrollü aynı profil senaryolarını kapsar. Önceden yayımlanmış 0.1.2 değerlendirme paketi değiştirilmez.

Doğrulama: 421/421 otomatik test, iki derleme, gerçek geçici Firefox temiz kurulum ve 0.1.1→dev.1 yükseltme ile Chromium kontrollü klavye/ayar testleri geçti. Yerel ortamda tam Chrome kurulumu engellendi; canlı kabul açık.

Sürümleme: bu, hedef 0.1.2 mağaza sürümüne giden ilk gerçek geliştirme adımıdır. En az on ayrı, test edilmiş geliştirme adımı gereklidir; yapay sürüm kaydı oluşturulmaz ve geliştirme paketi yayımlanmaz. Canlı oynatma, hesaba bağlı işlemler ve karşılaştırmalı CPU/fan profili [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamında açık kalmaktadır.

## 0.1.2 — Bakım güncellemesi

- Oynatıcı, SPA gezinmesi ve modül temizliği: oynatıcı, kart ve belge kökü değiştiğinde yerel durumun geri yüklenmesi düzeltildi.
- Kanal filtresi, üyelik rozetleri, Shorts ve abonelik eşleştirmesi: yeniden kullanılan kartlarda kimlik ve görünürlük işlemleri iyileştirildi.
- Panel ve ayarlar: güvenli yedek aktarımı, başarısız depolama yazımlarında mümkün olan geri alma, sıralı sabitleme ve hız değişiklikleri, klavye/odak işlemleri ve daha doğru tanılama.
- SponsorBlock, DeArrow ve Return YouTube Dislike: gecikmiş yanıt, tekrar deneme, önbellek ve geri yükleme işlemleri düzeltildi. Topluluk işlemleri temsili yanıtlarla sınandı; gerçek oy veya gönderi yapılmadı.
- Paketleme: eklenti ve panel sürümleri eşitlendi, mevcut izinler korundu, LICENSE ve üçüncü taraf bildirimleri pakete eklendi.
- DeArrow rastgele kare süresini ve canlı yayın durumunu ilgili videoya bağlı tutar, eksik veya geçersiz zaman damgalarını reddeder ve izleme kökü içindeki önerilen videoların küçük resimlerini yanlışlıkla değiştirmez.
- Araç çubuğu kurtarması yenilemeden önce güncel YouTube sekmesini doğrular; adresi bilinmeyen veya ilgisiz sayfalara ve kaydedilmemiş çalışmaya dokunmaz.
- DeArrow aynı videonun dil/veri güncellemesinde özgün görünüm seçimini korur, tercihleri başarılı depolama yazımından sonra işler ve küçük resim hatasında özgün başlık düğmesini çalışır tutar.

Doğrulama: birleşik 0.1.2 aday paketi 409 otomatik testi ve iki tarayıcı derlemesini geçti; Mozilla web-ext sıfır hata ve önceden bulunan bir Android alt sürüm uyumluluk uyarısı verdi. [PR #58](https://github.com/efem360/YouTube-Master-Hub/pull/58) dahil kaynakta 398 otomatik test ve iki tarayıcı derlemesi geçti. Kontrollü Chromium ve Firefox regresyonları ile sınırlı oturumsuz canlı kontroller [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kaydındadır. Canlı oynatma, hesaba bağlı özellikler ve karşılaştırmalı CPU/fan ölçümü açık kalmaktadır. Bu güncelleme tam canlı kabul iddiası değildir.

## 0.1.0-dev.57 — YouTube bağlam kurtarma ve reklam filtresi

- Araç çubuğundan panel açma isteği content script'e doğrudan iletilemezse sekme başına depolama onayı istenir. Tamamlanmış YouTube sekmesi yanıt vermezse, yalnızca araç çubuğu tıklaması sonrasında sekme yenilenerek güncel eklenti bağlamı kurulur.
- uBlock tarzı dar bir Googlevideo GET/XHR reklam isteği kuralı eklendi. Kural medya kaynak türüne uygulanmaz; normal video medya isteklerini hedeflemez.
- Katıl üyelerine özel video filtresi, YouTube'un camelCase rozet sınıflarını ve üyelik yıldızının SVG yolunu da tanır.
- Otomatik testler ve Chrome/Firefox derlemeleri CI ile doğrulanmalıdır. Gerçek YouTube oturumunda canlı kabul testi ayrıca gereklidir.

## Main follow-up — 2026-12-12

- Premium logo detection now distinguishes the Premium wordmark from the shared default YouTube play-button path and applies the preserved Premium SVG.
- SponsorBlock submission now uses the local user ID, the server's required description field, the correct full-video/point-of-interest time ranges, and server-generated segment UUIDs. The extension ID and installed version are sent as the client identifier. Added a chapter-title input.
- DeArrow submissions and votes now use the local user ID and invalidate the video's cache after successful requests.
- Matched the official DeArrow Alea random-frame algorithm and thumbnail-cache request parameters. Thumbnail images are retrieved through the extension background and validated by content type and returned timestamp.
- Rewrote user-facing feature descriptions and all 78 legacy appearance-setting explanations in plain Turkish.
- Registered seven temporary legacy-interface timers for SPA cleanup.
- CI [48901941905](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48901941905) passed 257/257 tests, static checks, and Chrome/Firefox builds. Live YouTube acceptance and a real public SponsorBlock submission remain unperformed.


- Eski YouTube Arayüzü içindeki yedi geçici polling timer yolu SPA gezinmesinde merkezi cleanup listesine kaydedildi; timer temizliği için regresyon testi eklendi. Bu, gerçek CPU ölçümü veya canlı performans kabulü değildir.

## 0.1.0-dev.56 — Panel hataları ve kullanıcı açıklamaları

- Kontrol panelindeki `flattened is not defined` hatası giderildi.
- İndir seçeneği YouTube'un güncel video menüsü öğesi üzerinden de gizlenir.
- "Abone Avatarlarını Kare Yap" adı "Abone Olduklarının Avatarını Kare Yap" olarak düzeltildi.
- Yeni modül açıklamaları son kullanıcıya yönelik hale getirildi; teknik yaşam döngüsü ifadeleri kaldırıldı.
- Sürüm numarası dev.56 olarak eşitlendi.
- 76 eski ayarın hiçbiri silinmedi: 8 ayar bağımsız modüllere, logo ve favicon seçimleri tek Logo Değiştir modülüne taşındı; diğer ayarlar Eski YouTube Arayüzü modülünde tutuldu.
- Testler eklendi/güncellendi. Canlı YouTube kabul testi ayrıca yapılmalıdır.

## 0.1.0-dev.55 — YouTube logo seçeneklerini birleştirme

- Tarihsel YouTube logoları, Premium tarzı logo ve sekme simgesi tek "YouTube Logo Değiştir" modül kartında toplandı.
- Logo ve favicon seçimleri aynı modül menüsünde ayrı ayrı seçilebilir; değişiklikler anında uygulanır.
- Eski `classicLogoChoice`, `favicon` ve Premium tarzı logo etkinleştirme tercihleri yeni modül depolarına taşınır.
- Eski Redux runtime'ının aynı logo/favikon üzerinde ikinci kez işlem yapması engellendi.
- Modül kapatıldığında eklenen CSS, değiştirilen favicon bağlantıları ve Premium SVG değişiklikleri geri alınır.
- Gerçek YouTube canlı kabul testi henüz yapılmadı.

## 0.1.0-dev.54 — Bağımsız Redux modüllerine geçiş

- Eski YouTube Arayüzü içindeki 76 ayar için tam sınıflandırma envanteri eklendi.
- Katıl Düğmesini Gizle, dört avatar biçimi seçeneği, Beğenmeme Düğmesini Gizle, İndir Düğmesini Gizle ve Sesli Arama Düğmesini Gizle bağımsız modüllere taşındı; eski kullanıcı tercihleri yeni modül anahtarlarına ilk çalıştırmada aktarılır.
- Redux runtime'ının eski Katıl düğmesi CSS'ini uygulaması engellendi.
- Panelde aynı Redux modülüne bağlı sahte kategori kartları kaldırıldı.
- YouTube Dilini Değiştir'in mevcut bağımsız `youtube-language` modülü olduğu doğrulandı ve korundu.
- Bu sürüm ilk ayrıştırma dilimidir; kalan özelliklerin taşınması ve canlı YouTube kabul testleri tamamlanmamıştır.

## 0.1.0-dev.53 — Redux performans ve panel deneyimi

- Yeni kurulumlarda otomatik onay ve ana sayfa oynatma listesi sıralaması kapalıdır; mevcut kullanıcı tercihleri korunur.
- Otomatik onay 500 ms polling yerine yalnızca YouTube açılır pencere alanını izleyen MutationObserver kullanır; gözlemci SPA gezinmesinde temizlenir.
- Oynatma listesi sıralaması yalnızca ana sayfa alt ağacını izler, 6 saniyede sessizce vazgeçer.
- Panel içi ayar kartları açıklama gösterir; Eski YouTube Arayüzü kategori gezinmesi yatay baloncuklara, ayarlar açıklamalı iki sütunlu kartlara dönüştürüldü.
- Runtime, panel, entry ve package sürüm işaretleri dev.53 ile eşitlendi.
- Regresyon testleri eklendi; CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) 236/236 testi, statik kontrolü ve Chrome/Firefox derlemelerini geçti.
- Uzantı güncellemesi açık YouTube sekmesinin content-script bağlamını geçersiz kıldığında SponsorBlock artık tekrarlayan bağlantı hatası basmak yerine sekmenin yenilenmesi gerektiğini bir kez bildirir.
- Aynı durumda panel konumu uzantı depolaması kullanılamasa da YouTube origin'inde yerel yedekle korunur ve yeni content-script bağlamı açıldığında uzantı depolamasına taşınır.
- Eski YouTube Arayüzü'ndeki tek düğmeli gereksiz Başlangıç/Kurulum Rehberi kaldırıldı; etkisiz “Güncelleme günlüğünü göster” ayarı kullanıcı listesinden çıkarıldı.
- Kategori gezinmesi üç sütunlu, iki satırlı kompakt bir alan oldu; ayar kartları ayrı olarak iki sütunda kalır.
- Ayar kartına veya açıklama metnine tıklamak yalnızca açıklamayı gösterir. Anahtar yalnızca gerçek checkbox alanına tıklandığında değişir; reklam koruması ayarları da bu düzeltmeye dahildir.
- Kategori içerikleri ilk açılışta oluşturulup bellekte tutulur; kategori geçişlerinde DOM yeniden kurulmaz.
- Panel sürüklemesi son birleştirilmiş pointer konumunu animation frame içinde uygular; GPU katmanı yalnızca gerçek sürükleme başlayınca etkinleşir ve pointer capture kaybında temizlenir.
- Eski YouTube Arayüzü ayarları ana panel bölümlerine dağıtıldı: oynatıcı/video sayfası ayarları Oynatıcı'ya, abone avatarı/sayısı ve Katıl düğmesi ayarları Abonelik Ayarları'na, yerleşim ve bilgi sunumu Görünüm ve kişiselleştirme'ye, öğe gizleme/filtreleme ayarları İçerik kontrolü'ne taşındı. Kalan gelişmiş/filtre çubuğu seçenekleri Kişiselleştirme'de kaldı.
- Eski YouTube Arayüzü'nün ana etkinleştirme anahtarı tek yerde tutulur; diğer dört bölümdeki ayar kartları aynı modüle bağlanır ve ayrı/çakışan modül anahtarları oluşturmaz. İç içe kategori menüleri kaldırıldı.
- Ayar kartının metnine tıklamak yalnızca açıklamayı gösterir. Gerçek anahtarın rayı ve düğmesi birlikte tıklanabilir; yalnızca bu kontrol ayarı değiştirir.
- YouTube Reklam Koruması yeni kurulumlarda varsayılan açık hale getirildi. İlk güncellemede modül, video filtresi ve ağ kuralları bir kez yeniden etkinleştirilir; bu geçişten sonraki kullanıcı değişiklikleri korunur.
- Ana sayfa bağlamındaki reklam yanıt filtresi artık ana dünyadan etkinlik onayı gönderir. Panelde video filtresi ve dinamik ağ kurallarının gerçekten etkin olup olmadığı, yanıt sayaçlarından ayrı gösterilir. Bu bir reklam sayacı değildir.
- dev.49 için GitHub'da ayrı bir tag/dal bulunmuyor; sürüm changelog kaydı olarak mevcut. Reklam filtreleme dosyaları dev.41 tabanından dev.53 öncesine kadar değişmemişti; bu güncellemede filtre algoritması değil, etkinlik teyidi ve yeni kurulum varsayılanı değiştirildi.
- CI [48860901419](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48860901419) 236/236 testi, statik kontrolleri, Chrome/Firefox derlemelerini ve iki artifact yüklemesini geçti.
- Gerçek YouTube video başlangıç reklamı kabul testi henüz yapılmadı.
- Canlı YouTube kabulü henüz yapılmadı.

## 0.1.0-dev.52 — Harici beğenmeme uyumluluğu bekleme düzeltmesi

- Harici beğenmeme eklentisiyle uyumluluk seçeneği etkin olsa bile eklenti kurulu değilse 20 saniyelik bekleme artık gereksiz konsol uyarısı üretmez.
- Harici eklenti DOM hedefi gelmediğinde bekleme sessizce sonlanır; gerçek DOM/JavaScript hataları sessizleştirilmez.
- Beğenmeme uyumluluk başlatıcısı, YouTube işlem düğmeleri henüz oluşmamışsa MutationObserver üzerinde null hatası oluşturmaz.

## 0.1.0-dev.51 — Eski YouTube Arayüzü DOM ve eklenti yaşam döngüsü düzeltmeleri

- Alternatif metin ayarı artık yorum alanını değil, gerçek Kaydet/Ekle düğmesinin metin düğümünü bekler; düğüm henüz oluşmamışsa null erişimi yapmaz.
- Eklenti güncellemesi veya yeniden yüklenmesi sırasında geçersizleşen runtime/storage bağlamı entegrasyon callback'lerinde güvenli biçimde ele alınır.
- Abone ve görüntülenme sayısı işlevleri YouTube SPA geçişlerinde eksik veya yeniden oluşturulan DOM öğelerine karşı korumalıdır.
- Gerçek YouTube tarayıcı testi henüz yapılmamıştır.

## 0.1.0-dev.50 — Eski YouTube Arayüzü kontrol merkezi tasarımı

- Eski YouTube Arayüzü ayarları yatay ve sıkışık sekmeler yerine sabit, okunabilir bir kategori gezinmesine taşındı.
- Kategoriler kullanım akışına göre sıralandı: Başlangıç, Görünüm, Oynatıcı, Video bilgileri, İçerik filtreleri, Diğer ve Gelişmiş.
- Her kategoriye ikon ve ayar sayısı eklendi; seçili kategori görsel olarak belirginleştirildi.
- Ayar kartları, anahtarlar ve seçim alanları daha rahat tıklanabilir ve okunabilir hale getirildi.
- Dar ekranlarda kategori gezinmesi üstte sarılabilir düzene geçer.

## 0.1.0-dev.49 — Ayar kartı davranışı, rehber ve YouTube DOM hata düzeltmeleri

- Eski YouTube Arayüzü ayar kartına tıklamak artık ayarı değiştirmez; yalnızca açıklamasını gösterir. Ayar yalnızca kendi anahtarına/seçim alanına müdahale edildiğinde değişir.
- Ayar değişiklikleri otomatik sayfa yenilemesi yapmaz. Kaydedilen seçeneklerin uygulanması için gerekiyorsa kullanıcı sayfayı kendisi yeniler.
- Depolama senkronizasyonu, Eski YouTube Arayüzü'nü ayar değişiminde durdurup yeniden başlatmaz.
- Kurulum Rehberi düğmesi gerçek bir rehber içeriği açar; dahili kurulum bayrağı kullanıcı ayarlarından kaldırılmıştır.
- Kullanıcıya görünen Redux adlandırmaları Eski YouTube Arayüzü olarak güncellendi.
- Video metadata tooltip'i bulunmadığında null `innerText` hatası oluşmaz; video bilgi alanları mevcut değilse işlem güvenli biçimde ertelenir.
- `alignItems()` player/video öğelerini null kontrolünden önce okumaz; eksik YouTube DOM öğelerini olay tabanlı bekler.

## 0.1.0-dev.48 — Redux DOM bekleme ve kısa aralıklı döngü optimizasyonu

- Redux `waitForElement()` artık 10 ms aralıklarla sürekli `querySelector` çalıştırmak yerine MutationObserver ile DOM değişikliklerini bekler. Bekleme zaman aşımı ve modül gezinme temizliği korunur.
- Gözlemci beklemeleri, `clearStoredIntervals()` üzerinden kapatılabilir ve zaman aşımı gerçekleştiğinde temizlenir.
- Otomatik oynatma taşıma özelliğindeki 10 ms / 10 saniyelik polling kaldırıldı; gerekli düğme DOM'a eklendiğinde işlem tetiklenir.
- Beğeni metni düzeltme aralığı 20 ms'den 100 ms'ye, oynatıcı yeniden boyutlandırma kontrol aralığı 10 ms'den 50 ms'ye çıkarıldı.
- Bu düzenlemeler Redux kaynak kodundaki kısa aralıklı DOM sorgularını azaltmayı hedefler. Gerçek fan/CPU etkisi kullanıcı tarayıcısında yeniden ölçülmelidir.

## 0.1.0-dev.47 — Redux uyumluluğu ve panel ayar menüsü

- Paneldeki tanımsız `focusedPanelInputs` referansı tanımlandı; metin ve sayısal ayar alanlarının focus/blur olayları artık ReferenceError üretmez.
- YouTube Redux modülünün görünen adı **Eski YouTube Arayüzü** olarak değiştirildi; dahili modül kimliği ve kayıtlı ayarlar korundu.
- Eski YouTube Arayüzü; Sekmeli Görünüm, Video/Yorumlar/Öneriler Konumunu Değiştir ve İzleme Alanı Gizle-Kaldır modülleriyle aynı anda etkinleştirilemez. Her iki etkinleştirme yönünde de açıklayıcı uyumluluk hatası gösterilir.
- Redux ayarları SponsorBlock benzeri kategori sekmelerine ayrıldı. Ayarların açıklamaları, her seçeneğin gerçek işlevini anlatacak şekilde genişletildi; etkisiz olabilecek eski simge ayarı ve harici RYD görünüm uyumluluğu açıkça belirtildi.
- Bu sürümde fan/CPU sorununun tamamen giderildiği iddia edilmez. Yeni tanılama raporunda 3 long task / 946 ms toplam / 726 ms tepe ölçüldü; rapor görevlerin hangi betikten kaynaklandığını göstermiyor.

## 0.1.0-dev.46 — Redux başlatma hatası ve performans iyileştirmeleri

- Redux depolama köprüsü, ilk çalıştırmada veya eksik/eski ayar kaydında tüm varsayılanları birleştirerek gerçek bir `reduxSettings` nesnesi döndürür. `completedSettingsTutorial` başlatma hatası giderildi.
- Redux URL değişimini 100 ms aralıkla sürekli sorgulamak yerine YouTube SPA gezinme olaylarını dinler.
- Redux interval temizliği, dizideki tüm kayıtlı zamanlayıcıları atlamadan kapatacak şekilde düzeltildi.
- İzleyici Modu, tüm sayfadaki `[aria-label]` / `[title]` öğelerini taramak yerine YouTube gezinme kontrollerini tarar; `innerText` kaynaklı senkron layout okumaları kaldırıldı.
- Mevcut modüllerin davranışını korumak için değişiklikler hedefli tutuldu.

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("rainbow theme animates the visible player scrubber", async () => {
  const source = await read("src/modules/rainbow-theme.js");
  assert.match(source, /\.ytp-scrubber-button::before/);
  assert.match(source, /\.ytp-scrubber-button::after/);
  assert.match(source, /background-color:#ff3030;(?!\s*!important)/);
  assert.match(source, /animation:ytmh-rainbow-progress 10s linear infinite/);
  const reducedMotionRules = source.split("@media(prefers-reduced-motion:reduce)")[1] || "";
  assert.doesNotMatch(reducedMotionRules, /ytp-play-progress|ytp-scrubber-button/);
  new vm.Script(source);
});

test("Premium logo replaces and restores the original SVG", async () => {
  const source = await read("src/modules/premium-style-logo.js");
  assert.match(source, /SVG_MARKUP/);
  assert.match(source, /svg\.replaceChildren/);
  assert.match(source, /original\.children/);
  assert.doesNotMatch(source, /ytd-logo::after/);
  assert.match(source, /viewBox", "0 0 101 20/);
  new vm.Script(source);
});

test("viewer mode matches Studio label descendants and hides their row", async () => {
  const source = await read("src/modules/viewer-mode.js");
  assert.match(source, /yt-formatted-string#label/);
  assert.match(source, /youtube studio/);
  assert.match(source, /ytd-compact-link-renderer,ytd-guide-entry-renderer/);
  assert.match(source, /target\.classList\.add\("ytmh-viewer-hidden"\)/);
  new vm.Script(source);
});

test("panel keyboard events are intercepted before YouTube and safely forwarded", async () => {
  const source = await read("src/content/panel.js");
  assert.match(source, /handleKeydown: event =>/);
  assert.match(source, /shadow\.activeElement/);
  assert.match(source, /host\.addEventListener\(type, stopForwardedPanelKeys, false\)/);
  assert.match(source, /if \(!event\.isTrusted\) event\.stopPropagation\(\)/);
  assert.match(source, /apiPaste\.addEventListener\("click"/);
  assert.match(source, /navigator\.clipboard\?\.readText/);
  assert.match(source, /apiActions\.append\(apiSave, apiPaste, apiClear, apiReveal\)/);
  assert.match(source, /apiDescription\.hidden = true/);
  assert.match(source, /apiInfoButton\.addEventListener/);
  assert.match(source, /versionInfo\.textContent = "Sürüm " \+ version/);
  assert.match(source, /isInvalidExtensionContext/);
  const entry = await read("src/content/entry.js");
  assert.match(entry, /event\.composedPath\?\.\(\)\.some\(node => node\?\.id === "ytmh-panel-host"\)/);
  new vm.Script(source);
  new vm.Script(entry);
});

test("both browser manifests grant clipboard read for the explicit Paste button", async () => {
  for (const path of ["manifest.chrome.json", "manifest.firefox.json"]) {
    const manifest = JSON.parse(await read(path));
    assert.ok(manifest.permissions.includes("clipboardRead"), path);
  }
});

test("panel receives the complete development version", async () => {
  const pkg = JSON.parse(await read("package.json"));
  const entry = await read("src/content/entry.js");
  const panel = await read("src/content/panel.js");
  assert.equal(pkg.version, "0.1.0-dev.45");
  assert.ok(entry.includes('"0.1.0-dev.45"'));
  assert.ok(panel.includes('version = "0.1.0-dev.45"'));
});
