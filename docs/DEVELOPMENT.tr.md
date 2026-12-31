# Geliştirme, Test ve CI

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

**Güncel dev.41 geliştirme adayı:** üç ayrı incelenmiş değişiklik dev.40 geliştirme dalında birleştirildi. [#113](https://github.com/efem360/YouTube-Master-Hub/issues/113), Eski YouTube Arayüzü küçük oynatıcı CSS, gecikmiş resize/hizalama ve ana dünya yardımcısını yalnız güncel görünür Watch oynatıcısıyla sınırlar; Shorts'taki eski/gizli/sıfır boyutlu hedefleri reddeder. On başarısız baseline koşulu ve bir korunan koşul şimdi 11/11 geçti. Bu kontrollü yerleşim sızıntısı, bildirilen Shorts ilk kare donmasının kesin nedeni değildir. [#114](https://github.com/efem360/YouTube-Master-Hub/issues/114), sekme başına seri arka plan ikon yazımı ile eski görünürlük/depolama/kaldırılmış sekme yanıtlarını reddeder; yeni bilinmeyen belge için mevcut markalı pasif başlangıcı ve güncel ikon hatasında tek boyutlu fallback'i korur. Baseline 1/11 → 11/11; güncel gerçek araç çubuğu görseli henüz doğrulanmadı. İstenen isteğe bağlı Yorumlarda Kanal Adlarını Göster özelliği [PR #109](https://github.com/efem360/YouTube-Master-Hub/pull/109) kapsamındaki altı dosyalı kaynak farkı ve incelenmiş yaşam döngüsü düzeltmesiyle eklendi. Kimlik bilgisi göndermeden aynı kaynak YouTube kanalının herkese açık meta verisini kullanır, yasal ad çıkarımı yapmaz; hata durumunda kullanıcı adını korur, geri dönüştürülen/kapatılan öğede yalnız sahip olunan metni geri alır ve varsayılan kapalıdır. Dört izole yaşam döngüsü koşulu önce başarısız, sonra başarılı; özgün PR ayrı ve açık. Birleşik 26/26 odaklı regresyon, 587/587 otomatik test, kaynak kontrolü ve iki derleme geçti. SponsorBlock, DeArrow ve kayıtlı tercihler değişmedi. Gerçek hesap, medya oynatma, dış servis veya yeni gerçek tarayıcı testi yok. Hosted CI ve gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde, [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) ve gerçek simge kapsamı [#112](https://github.com/efem360/YouTube-Master-Hub/issues/112) açık.

**Dev.40 geliştirme kaydı ([#112](https://github.com/efem360/YouTube-Master-Hub/issues/112)):** kullanıcı Chrome ve Firefox'ta kapakların büyük çoğunluğunda DeArrow simgesinin görünmediğini bildirdi (sürüm, sayfa ve fallback ayarı doğrulanmadı). Varsayılan rastgele seçim, başarılı boş branding ve uygun özgün görsele sahip 12 kontrollü kartın yalnız iki süre etiketi başlangıçta hazırdı; 10 geç süre metni değişimi yeni simge oluşturmuyordu (2/12). Mevcut observer rastgele seçim için geçerli doğal süre metni oluştuğunda ve sahip olunan kapak yokken yalnız ilgili kartı tekrar taramaya alıyor. Aynı düzenek beklenen 30 saniyede 12/12 kontrol, her kartta tek düğme üretiyor. Özgün fallback, küçük resim kapalı, ilgisiz/geçersiz metin, mevcut kapak ve kabul edilmiş topluluk önerisi davranışı aynı. Önceden yalnız başlığı değişen kart yeni kapak bilgisi aldığında mevcut düğme ve açık özgün görünüm tercihi korunuyor. Dört odaklı test (üç baseline başarısız, bir başarılı davranış korundu), 561/561 otomatik test, kaynak kontrolü ve iki derleme geçti. Yeni gözlemci, ağ izni, endpoint veya diğer modül değişikliği yok; SponsorBlock aynı. Bu simge eksikliği için kontrollü bir nedendir; kullanıcının kesin saha koşullarının veya #61 çözümünün kanıtı değildir. [Dev.40 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52804443703) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.39 geliştirme kaydı ([#111](https://github.com/efem360/YouTube-Master-Hub/issues/111), #29 madde 35):** kontrollü yaşam döngüsü düzeneğinde Üst Barı Gizle modülü stilini eski head'de bırakıyor, doğrudan kaldırma sonrası geri getirmiyor ve kapatmada ilgisiz aynı kimlikli stili kaldırabiliyordu. Mevcut opacity/hover/focus-within CSS birebir aynı. Document/html/head doğrudan childList gözlemi, head ve belge kökü değişimi, gecikmeli head, klon ve aynı işlem adımında kapatma koşullarında sahip olunan stili koruyor; ilgili kopyalar temizleniyor, yabancı stil kalıyor. İkinci tüm-belge alt ağaç gözlemi veya polling yok. Beş senaryo dev.38 üzerinde başarısız, adayda başarılı; 557/557 otomatik test, kaynak kontrolü ve iki derleme geçti. Bu kontrollü stil kimliği/kapatma kanıtıdır; gerçek CSS motoru, fiziksel klavye, dar ekran veya canlı kabul değildir. Diğer modüller, DeArrow, SponsorBlock, arka plan ve ayarlar değişmedi. [Dev.39 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52801063428) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.38 geliştirme kaydı ([#110](https://github.com/efem360/YouTube-Master-Hub/issues/110)):** DeArrow rastgele kapak yordamı aynı video/mevcut süre anahtarı için eşzamanlı iki segment sorgusu gönderiyordu. Biri başarılı diğeri sentetik 503 yanıtında aynı 50 saniyelik aday için 20,5 ve 50 saniye gibi farklı sonuçlar oluştu. Bekleyen ortak okuma artık tek yanıt kullanıyor (ikisi de 20,5 saniye), başarılı boş/dolu aralıkları önbellekte tutuyor, hatayı yeniden denenebilir bırakıyor ve ayrılmış eski kuyruk işini göndermiyor. Geç eski yanıt güncel önbelleğe yazamaz; çalışan slot mevcut yanıtına kadar tutulur. Tekil başarılı isteklerde mevcut süre anahtarı, kategoriler, seçim, önbellek, kuyruk sınırı, arka plan ve SponsorBlock davranışı aynı. Beş kontrollü testin dördü dev.37 üzerinde başarısız; farklı anahtar ayrımı dahil beşi adayda geçti. Kaynak kontrolü, 552/552 yerel test ve iki derleme geçti. Harici sorgu, gerçek hesap, oynatma, oy veya yeni gerçek tarayıcı testi yok. #61 saha nedeni kanıtlanmadı; [Dev.38 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52798437512) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.37 geliştirme kaydı ([#108](https://github.com/efem360/YouTube-Master-Hub/issues/108)):** aynı URL içindeki dış uygulama kökü değişimi, kontrollü DOM olaylarında yeni tarama ve doğal görsel yükleme dinleyicisinin taşınmasını tetiklemiyordu. Ebeveyn zincirindeki yalnız doğrudan childList gözlemi mevcut kapsamı yeniden bağlıyor, gecikmeli app/body bağlanmasını sağlıyor ve eski kök boşaltılmış olsa bile ayrılmış kart sahipliğini geri alıyor. Aynı kökün ve bağlı kartın taşınması geçerli sahipliği koruyor. İkinci tüm-belge alt ağaç gözlemcisi veya polling yok; kapatmada iki kapsam ve yükleme dinleyicisi ayrılır. Beş yeni deterministik regresyon dev.36 üzerinde başarısız, adayda başarılı; 547/547 otomatik test, kaynak kontrolü ve iki derleme geçti. Mevcut test düzeneklerine tarayıcı gözlemci yeteneği eklendi, doğrulama koşulları değişmedi. SponsorBlock, arka plan, kuyruk ve başlık/küçük resim seçimi aynı. Yeni gerçek tarayıcı/canlı servis doğrulaması yapılmadı; #61 saha nedeni kanıtlanmadı. [Dev.37 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52669978340) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.36 geliştirme kaydı ([#107](https://github.com/efem360/YouTube-Master-Hub/issues/107)):** ağsız, kontrollü DOM olay düzeneğinde geçerli küçük resim yanıtına ne `load` ne `error` olayı geldiğinde sahip olunan bekleyen blob, iki dinleyici ve yükleme durumu sonuçlanmıyordu. 10 saniyelik görsel çözülme sınırı istenen görselin gerçekten görüntülenmesini kontrol ediyor; değilse mevcut hata/yeniden deneme akışı özgün kapağı geri getiriyor ve kaynakları temizliyor. Başarılı yükleme, hazır önbellek ve iptal süreyi temizliyor; bütün sessiz denemeler bittiğinde özgün görsel, bekleyen timer/blob veya yükleme durumu olmadan kalıyor. Üç davranış regresyonu, 542/542 otomatik test ve iki derleme geçti. Mevcut istek sınırı, yeniden deneme süreleri, kayıtlı ayarlar ve SponsorBlock değişmedi. Bu düzeltme için yeni gerçek tarayıcı/canlı servis doğrulaması yapılmadı; olay eksikliği düzeneği #61 saha nedeninin kanıtı değildir. [Dev.36 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52661713957) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.35 geliştirme kaydı ([#106](https://github.com/efem360/YouTube-Master-Hub/issues/106), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #19 taslağından yalnız ölçülebilir yararlı küçük resim istek sınırı düzeltmesi alındı. 125 sentetik kart (120 farklı video kimliği) ile gerçek Chromium 159 ve Firefox 162 localhost düzeneğinde başlık sorguları tekilleştirildi ve en fazla 3 çalıştı; küçük resim yanıtlarının 125'i aynı anda bekliyordu. Ayrı kuyruk artık içerik modülü örneği başına 3 küçük resim iletisine izin veriyor; başlık/segment okumalarından bağımsızdır. Açık kullanıcı seçimini, ardından kuyruğa alınırken görünür kartları, aynı öncelikte geliş sırasını kullanır; başlamış iş kesilmez. İptal edilen/eski sahiplerin bekleyen işleri gönderilmeden kaldırılır veya atlanır; çalışan slot mevcut yanıt/zaman aşımına kadar tutulur. İki gerçek tarayıcıda en fazla 3 ve başlık tekilleştirme korundu. Erken kapatmada yalnız 3 istek başladı, bekleyen 122 gönderilmeden iptal edildi. Ayrı tam boşaltmada 125/125 görsel çözümlendi, elle seçilen bekleyen kart sonraki sırayı aldı, dört sentetik özgün/topluluk düğme geçişi ek istek olmadan önbellekteki görseli kullandı; kapatmada 125 doğal görsel geldi, kontrol ve sahiplik işareti kalmadı. Dört yeni kuyruk testi ve mevcut yaşam döngüsü kontrolleri başarılı; 539/539 test ve iki derleme geçti. SponsorBlock, arka plan aktarımı, yeniden deneme süreleri ve kayıtlı tercihler aynı. Harici trafik, hesap veya gerçek YouTube içeriği yok. Bu modül örneği başına korumadır; sekmeler arası küresel sınır veya #61 gerçek saha nedeninin çözümü iddia edilmez. [Dev.35 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52647075511) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Eski taslak değerlendirmesi (#101):** beş inceleme maddesi değerlendirildi; bu tam canlı kabul anlamına gelmez. #103, #104, #105 ve #106 dar kapsamlı düzeltmeleri geliştirme serisinde. Eski #20'nin kart başına tanı sayacı/sıfırlama/kopyalama özelliği doğrulanmış hata veya bu iş için gerekli bulunmadı. Mevcut genel panel tanı ve kopyalama işlevi korunuyor; video kimliği toplama, telemetri veya otomatik paylaşım eklenmedi. Eski dallar tarihsel kayıt olarak korunur; geniş eski zamanlayıcı, metadata isteği veya gizli medya üretimi taşınmadı.

**Dev.34 geliştirme kaydı ([#105](https://github.com/efem360/YouTube-Master-Hub/issues/105), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #17/#18 taslaklarından yalnız yararlı katkı yanıtı bildirimi düzeltmesi alındı; çalışan otomatik/manuel atlama, ses kapatma, geri alma, zamanlama, segment işleme ve arka plan aktarımı değiştirilmedi. Gerçek Chromium 159 ve Firefox 162 kontrollü localhost testlerinde olumlu oy/kategori düğmeleri yanıt beklerken ve sentetik HTTP 503 reddinden sonra yanlış başarı işareti gösteriyordu. Ayrılan bildirimin gecikmiş kimlik işlemi sonraki videonun kimliğini kullanabiliyor, gecikmiş başarı yeni bildirimin yerine geçebiliyordu. Düzeltme onay gelene kadar bekleme durumunu, hatada düğme etiketini ve yeniden denemeyi koruyor; bildirimin video kimliğini yakalıyor ve eski istek/onayı engelliyor. Kontrollü gerçek tarayıcı testlerinde reddedilen/başarılı yanıtlar, aynı bekleyen düğmede tek istek, eski kimlikte sıfır istek ve yeni bildirimin korunması doğrulandı. Dört yeni davranış testi geçti; önceki kategori bağlantısı kontrolü onaylı işleyiciye uyumlandı. Kesin yerel aday 535/535 otomatik test ve iki derlemeyi geçti. Yalnız bildirim ve onay işlevleri değişti; diğer SponsorBlock mantığı ve arka plan dosyası birebir aynı. Gerçek oy, hesap, oynatma veya harici servis isteği yapılmadı. Eski otomatik yeniden atlama değişikliği bilerek taşınmadı; mevcut çalışan atlama/ses kapatma/geri alma korundu. [Dev.34 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.33 geliştirme kaydı ([#104](https://github.com/efem360/YouTube-Master-Hub/issues/104), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #16 taslağından yalnız yararlı sıralama düzeltmesi alındı. DeArrow'un [resmî küçük resim seçimi](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L57-L75) ve [başlık seçimi](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L156-L162) sıralamanın ilk kaydını değerlendirir. Sentetik kontrollü yanıtta kilitsiz eksi oylu ilk kayıt ile daha alttaki artı oylu kayıt bulunduğunda eski davranış, özgün görsel tercihi açıkken bile alttaki başlık ve zaman damgasını seçiyordu. Düzeltme mevcut güven kuralıyla yalnız ilk kaydı değerlendiriyor; kilitli ve geçerli ilk kaydı, özgün seçimleri, sıfır zaman damgasını ve ayarlı rastgele fallback'i koruyor. Gerçek Chromium 159 ve Firefox 162 sentetik localhost tam modül testlerinde önce alttaki başlık, mavi görsel, kontrol ve 42 zaman damgası görüldü; düzeltmeden sonra reddedilen kart özgün başlık yapısını ve kırmızı görseli korudu, işaret/kontrol veya küçük resim isteği oluşmadı. Kilitli ve geçerli ilk kayıtlar birebir başlık/görselle çalıştı; geçiş ve kapatma özgün değerleri geri getirdi. Rastgele fallback dahil üç yeni test, 531/531 otomatik test ve iki derleme geçti. Eski taslaktaki gizli medya/canvas üretimi, ek oynatıcı metadata istekleri ve başlık biçimlendirme taşınmadı; bunlar doğrulanmış hata değil, düzeltme kapsamının dışındaki isteğe bağlı özelliklerdir. Canlı servis örneği, hesap, oy, oynatma veya SponsorBlock değişikliği yok. [Dev.33 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800) geçti; gerçek kurulum ayrı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi açık.

**Dev.32 geliştirme kaydı ([#103](https://github.com/efem360/YouTube-Master-Hub/issues/103), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #15 taslağında yararlı ve çözülmemiş bir yanıt okuma farkı bulunuyordu. Mevcut video filtresi açıkken sentetik HAR biçimli `get_watch` JSON düzeneğinde `json()` mevcut etkisizleştirilmiş alanları döndürüyor; doğal gövde akışı, `arrayBuffer()` ve klonlanmış bayt okuyucu ise aynı sonucu vermiyordu. Sınırlandırılmış, dar kapsamlı doğal yanıt dönüşümü artık bu okuyucuları eşliyor. Yalnız başarılı JSON `get_watch` yanıtlarını işler; mevcut dönüşümü ve ayar politikasını korur, geçerliliğini yitirmiş istekte özgün yanıtı döndürür, sınırlandırılmış okuma güvenle gövdeyi değiştiremezse mevcut metot sarmalayıcısını korur. Gerçek Chromium 159 ve Firefox 162 kontrollü localhost HTTP düzeneğinde gövde, bayt ve klon önce başarısız, sonra başarılı; kapalı ve ilgisiz yanıtlar değişmedi. Sınanan arayüzde URL/type/redirected ve klon bilgileri korundu. Yedi yeni test bu yolları, metadata, sınırlı okuma ve ayar değişimlerini kapsıyor. Kesin yerel aday 528/528 otomatik test ve iki derlemeyi geçti. Canlı YouTube oynatma veya reklam örneği kullanılmadı; ağ kuralları/varsayılanlar ve SponsorBlock değişmedi, yeni yayın izni yok. [Dev.32 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52640302137) geçti; gerçek kurulum ayrı kapıdır. [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) geliştirme dalıdır; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi açık.

**Dev.31 geliştirme kaydı ([#95](https://github.com/efem360/YouTube-Master-Hub/issues/95)):** gerçek kontrollü Chromium 158 ve Firefox 162 motorlarında aynı videonun görünür kapağı kopyalandığında fiziksel geçişin yalnız ayrılan görseli geri yüklediği, güncel görünür kapağın topluluk piksellerinde kaldığı yeniden üretildi. Dar kapsamlı aday, geçiş ve kapatmadan önce aynı videonun güncel görünür görselini devralıyor; özgün `src`/`srcset` değerlerini koruyor, ayrılan görselin gecikmiş yanıtını reddediyor ve eski sahiplik işaretlerini temizliyor. Geliştirici ve bağımsız gerçek kontrollü piksel testleri aynı video geçişi, değiştirme, gecikmiş yanıt ve kapatmada başarılı oldu; izole işlevsel aday 521/521 otomatik test ve iki tarayıcı derlemesini geçti. Ayrı bir farklı video kontrollü senaryosunda hem dev.30 tabanı hem bu aday yaklaşık 2,18 saniye sonra yeni mor görsel gelmeden önce geçici mavi gösterdi; bu davranışın düzeldiği iddia edilmez. Birleşik yerel dev.31 kaynağı manifest/kaynak kontrolünü, 521/521 otomatik testi ve iki tarayıcı derlemesini geçti; gerçek Firefox 162 geçici değiştirme/temiz kurulum geçti; kullanıcı odaklı belge birleştirmesinde [PR #96 CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) geçti. Yayımlanmış dev.30 etiketi/paketleri değişmez; gerçek YouTube kapağı #61 ve #29'un 35 canlı kabul maddesi açık.

**Dev.31 kısmi canlı doğrulama:** Firefox 162.0.2 oturumsuz herkese açık aramada 14 doğal kart, 1280×814 ve 680×814 boyutlarında. #22 sesli arama düğmesi 40×40 → gizli 0×0 → doğal 40×40; #14 klasik 2013 logosu 123×56 → 102×66,05 → doğal 123×56; beş favicon bağlantısının href/rel/sizes değerleri birebir geri geldi. Hesap, mikrofon veya oynatma işlemi yapılmadı. Güncel Chrome ve oturumlu/Premium kapsamı açık; iki kabul maddesi de kapatılmadı.

**Dev.31 kısmi canlı DeArrow doğrulaması (30 Aralık 2026):** Firefox 162.0.2 oturumsuz herkese açık YouTube aramasında resmî DeArrow demo videosu QjjpDhHh_QI için çözümlenmiş görünür topluluk görseli bulundu. Başlık/kapak değiştirme açık ve katkı kapalıyken aynı kartta dört fiziksel fare tıklaması topluluk → özgün → topluluk → özgün → topluluk geçişini sağladı. Tekrarlanan topluluk ve özgün piksel örnekleri kendi önceki örnekleriyle eşleşti; özgün doğal URL ve önbellekteki topluluk blob'u korundu. İlk kapatma doğrulaması ayrılan tarayıcı öğesi referansı hatasına takıldı. 30 Aralık'taki ayrı gerçek Firefox çalışmasında aynı görünür 500×280 kart fiziksel tıklamalarla topluluk → özgün → topluluk geçişini sağladı; topluluk görseli 1280×720, özgün görsel 720×404 çözümlendi. Modül kapatılıp güncel doğal görsel yeniden seçildiğinde özgün URL ve özgün piksel özeti birebir geri geldi; kontrol ve original/applied sahiplik işaretleri kalmadı. Hesap, oynatma, oy veya katkı işlemi yapılmadı. Canlı Chrome, diğer yüzeyler, tekrar kapsamı ve aralıklı saha sorunu açık.

**Yayın sonrası durum, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla Firefox 0.1.2 (sürüm kaydı 6950611) herkese açık: [resmî mağaza](https://addons.mozilla.org/addon/youtube-master-hub/), [herkese açık API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) ve doğrulanan [imzalı XPI indirmesi](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) 35 canlı kabul maddesi açık (0/35 işaretli).

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](DEVELOPMENT.md)


**Güncel sürümler:** Firefox ve [Edge](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) 0.1.2 yayımlandı; Opera mağaza incelemesinde. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) ayrı geliştirme adayıdır (628/628 test, iki derleme). Ayrıntılar: [yayın kılavuzu](RELEASE.tr.md) ve [kabul matrisi](ACCEPTANCE.tr.md).

**Tarihsel yayın kontrol noktası, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; bu kontrol noktasında inceleme bekliyordu ve [herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) henüz 0.1.1 gösteriyordu. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi bu kontrol noktasında açıktı (0/35 işaretli).

**Önceki doğrulama kaydı, 29 Aralık 2026:** 0.1.2-dev.29 yerel dondurulmuş bütünleşik sürümünde 514/514 otomatik test ve iki tarayıcı derlemesi başarılıdır. Firefox 162.0.2'de geçici dev.28→dev.29 değiştirme ve temiz profil kurulumu, aynı eklenti kimliği, kayıtlı tercihler, sabitlenen modül ve fiziksel klavye kontrolleri geçti. Bu kayıt sırasında tam native Chrome kurulum kabulü ve 35 canlı YouTube maddesinin 34’ü açıktı. Sonraki tarihsel kontrol noktasında canlı kabul listesinde 35 madde işaretlenmemişti. [Canlı kabul matrisi](ACCEPTANCE.tr.md) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ayrı izlenir.

Her değişiklikte önce özgün hatayı kontrollü düzenekte yeniden üret; düzeltmeden sonra aynı senaryoyu, ilgili normal davranışı ve kapatma/geri alma adımlarını sınayıp iki paketi oluştur. `npm run check`, `npm test`, `npm run build:chrome`, `npm run build:firefox` kullanılır. Gerçek kurulum ile gerçek YouTube sayfası farklı kabul adımlarıdır; olmayan hedef B olarak kayıt edilir. [Kabul matrisi](ACCEPTANCE.tr.md) ve #29 birlikte güncellenir.

> **Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) ile birleştirildi. CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) statik kontrolleri, testleri ve Chrome/Firefox derlemelerini geçti. Canlı YouTube kabulü ayrıca izlenir.

## Geçmiş uygulama notları — dev.53 Redux çalışma maliyeti ve panel düzeni

- Yeni kurulumlarda `autoConfirm` ve `playlistsFirst` kapalıdır. Önceden kaydedilmiş kullanıcı tercihleri korunur.
- Otomatik onay 500 ms polling yerine `ytd-popup-container` alt ağacını izler. Gözlemci ve yardımcı timer SPA gezinmesinde cleanup listesine kaydedilir.
- Oynatma listesi sıralaması yalnızca ana sayfa kökünü izler; 6 saniyede sessizce sonlanır.
- Redux kategorileri yatay, kompakt gezinme baloncuklarıdır. Ayar kartları kullanıcı dilinde kısa açıklama gösterir.
- CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) 235/235 test, statik kontrol ve Chrome/Firefox derlemelerini geçti. Gerçek YouTube kabulü henüz yapılmadı.
- Uzantı yeniden yüklenip açık sekmenin content-script bağlamı geçersizleştiğinde SponsorBlock tek seferlik yenileme bildirimi gösterir; panel konumu yerel yedekle korunur ve yeni bağlamda uzantı deposuna taşınır.

## Araç çubuğu ikon yolu düzeltmesi — dev.44

Firefox'ta background betiği `src/background.js` konumunda çalışırken `action.setIcon()` çağrısına verilen `icons/...` göreli yolu bazı Firefox çözümleme davranışlarında `src/icons/...` konumuna göre yorumlanabilir. Dosyalar ise eklenti kökündeki `icons/` klasöründedir. Dinamik ikon haritası ve 16 px yedek yol bu nedenle `/icons/...` biçiminde kök dizine sabitlendi. Bu hata, dosyanın depoda bulunmasına rağmen yüklenememesiyle uyumludur. Otomatik test yol biçimini denetler; canlı tarayıcı kabulü ayrıca yapılmalıdır.

## Araç çubuğu, kalıcı sürüm işaretleri ve performans tanılaması — dev.43

Araç çubuğu ve panel-durum mesaj dinleyicileri background betiğinin başlangıcında, diğer alt sistemler başlatılmadan kaydedilir. Araç çubuğu tıklaması content script hazır değilken kaybolmaz: istek sıraya alınır; runtime mesajına yanıt gelmezse sekmeye özel token ile `storage.onChanged` üzerinden yedek teslim yapılır; diğer YouTube sekmeleri isteği uygulamaz. İkon değiştirme işlemi çoklu çözünürlük haritasını dener, başarısız olursa 16 px dosyaya düşer ve hata görünür biçimde loglanır.

Sabitlenen modüller kaydedilirken eklenti güncellemesi eski content-script bağlamını geçersiz kılabilir. Türkçe normalize edilmiş hata artık beklenen bağlam-geçersizleşme durumu olarak ele alınır; eski bağlamın kalıcı depolamaya yazması mümkün değildir. Konsola hata basmak yerine panelde YouTube sekmesini yenileme uyarısı gösterilir.

Kırmızı özellik işaretleri yalnızca `introducedInVersion` veya `highlightedInVersion` değeri çalışan sürümle eşleşen modül/ayar için görünür. Panelin kapatılması işaretleri temizlemez. Yeni sürümde metadata eşleşmediğinde önceki sürümün işaretleri kendiliğinden kaybolur. Yedek içe aktarma bu mekanizmadan ayrıdır.

Tanılama bölümü Diğer sekmesinde ayrı bir accordion'dur. 10 saniyelik ölçüm timer gecikmesi (her örnekte yeniden baz alınır), requestAnimationFrame aralıkları, en uzun beş long-task kaydı, desteklenen tarayıcılarda başlangıç/bitiş/tepe JS heap örnekleri, eklenti content-script dünyasındaki MutationObserver sayıları ve sekmeler arası ayar senkronizasyonu gecikmesini raporlar. Rapor kopyalanabilir JSON'dur; bu kullanıcı tetiklemeli işlem için iki manifestte `clipboardWrite` izni bulunur.

CPU yüzdesi standart WebExtension API'leriyle güvenilir şekilde ölçülemez. MutationObserver sayaçları da YouTube'nun MAIN world kapsamını içermez. Arka plan sekmesi zamanlayıcı kısıtlaması nedeniyle ölçümü etkileyebilir; rapor bu kapsam ve sınırlamaları açıkça taşır.


## Yeni özellik ve Tampermonkey teslimat standardı

Varsayılan hedef WebExtension modülüdür. Bağımsız Tampermonkey betiği yalnızca ayrıca istenirse veya kapsam bunu gerektirirse hazırlanır. Özgün betikler ayrı [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda korunur; kaynak eşlemesi doğrulanmadığında uygun durum kaydedilir.

Uygulama sırası, test zorunlulukları ve dosya adlandırma standardı için [Yeni Özellik Geliştirme ve Kaynak Taşıma](#feature-workflow) belgesini esas alın.

## Gereksinimler

- Node.js LTS
- npm
- Chrome ve Firefox'un güncel kararlı sürümleri (manuel kabul testi için)

## Komutlar

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Komutların gerçek çıktısı alınmadan başarılı oldukları varsayılmaz. Derleme çıktıları `.gitignore` kapsamındaki `dist/chrome/` ve `dist/firefox/` klasörlerinde oluşturulur.

## Eklenti bağlamının yaşam döngüsü

Eklenti güncellendiğinde veya yeniden yüklendiğinde açık YouTube sekmelerindeki eski content script yürütme bağlamı geçersizleşebilir. Geçersizleşmiş bir script, eklenti API bağlantılarını veya runtime listener'larını kendi başına yeniden kuramaz. Depolama hataları tek bir kurtarma mesajına dönüştürülür; yeni content script'in yüklenmesi için etkilenen YouTube sekmesi yenilenmelidir. Kalıcı olarak geçersizleşmiş bağlam üzerinde tekrar deneme döngüsü kurulmaz.

Panel durum mesajları sekme kapsamındadır: content script görünürlük ve aktiflik bilgisini gönderen sekmenin kimliğiyle bildirir; background worker ilgili sekmenin araç çubuğu ikonunu/başlığını günceller. Sekme değişiminde başka sekmenin görünürlük durumu kullanılmamalıdır. Background worker başladığında, sekme etkinleştiğinde veya gezinme tamamlandığında varsayılan ikonu varsaymak yerine ilgili sekmenin gerçek panel durumunu ister. Eklenti depolaması sekmeler arasında ortaktır: modül anahtarı değişiklikleri her sekmenin modül yöneticisine uygulanır. Modüller harici ayar anahtarlarını `storageKeys` ile bildirir; yalnızca etkilenen modüller ayarlarını yeniden yükler ve gerekiyorsa yeniden başlatılır. Panel konumu, sabitlenen modüller, ortak API anahtarı ve içe aktarma farkı işaretlerinin durumu da açık diğer sekmelere aktarılır.

## İçe aktarma farkı işaretleri

İçe aktarma farkı işaretleri sürüme özgü yeni özellik rozetlerinden ayrıdır. Eski bir yedek başarıyla içe aktarıldığında, yedek sürümünden sonra eklenen modül ve ayarlar çalışan sürüm kapsamında işaretlenir. Paneli kapatıp açmak bu işaretleri temizlemez; yeni bir sürüm veya içe aktarma işlemi kapsamı değiştirir. Yedekler taşınabilir ayar ve yerel verileri içerir; canlı araç çubuğu komutları, tanılama yoklamaları/yanıtları, önceki içe aktarma işaretleri ve tarayıcı tercihlerinin geri alma sahipliği taşınmaz. İçe aktarma sırasında fark işaretleri yedek sürümünden yeniden hesaplanır.

## Yeni özellik taşıma süreci

1. İlgili kaynak dosyanın tamamını ve kaynak katalog girdisini oku.
2. Sürüm, kaynak kökeni, @match, @grant, @connect, storage key, update URL ve teknik dış bağımlılıkları kaydet. Doğrulanmış kaynak kökenini, özgün lisans ve atıfları koru; üçüncü tarafların uygulanabilir koşullarına uy. Harici kod ve ağ davranışını teknik ve güvenlik açısından incele.
3. Kullanıcıya görünen davranışları ve tüm ayarları çıkar.
4. YouTube sayfa türlerini ve SPA geçişlerini belirle.
5. İzinleri ve ağ erişimini gerekçelendir; gereksiz erişim isteme.
6. Önce yaşam döngüsü ve cleanup tasarımını kur.
7. Özelliği bağımsız modül olarak uygula; ortak yardımcıları yalnızca gerçekten paylaşılıyorsa shared katmanına al.
8. Saf işlevlere birim testi, DOM davranışına entegrasyon testi ekle.
9. Kaynakla davranış farklarını ve bilinen sınırlamaları yaz.
10. Chrome ve Firefox üzerinde ayrı ayrı kabul testi yap; modül durumunu ve test kanıtını kaydet.

## Test katmanları

| Katman | Ne doğrular? | Tek başına neyi kanıtlamaz? |
|---|---|---|
| Statik kontrol | Sözdizimi, manifest ve kaynak bütünlüğü | YouTube sayfasında gerçek çalışma |
| Birim testi | Eşleştirme, durum, ayar ve yardımcı fonksiyonlar | Gerçek YouTube DOM davranışı |
| DOM entegrasyon testi | Temsilî renderer ve sayfa parçaları | Canlı YouTube değişikliklerine dayanıklılık |
| Tarayıcı kabul testi | Kurulum, gezinme, panel, modül ve depolama | Henüz test edilmemiş tarayıcı sürümleri |
| Performans testi | Gözlemci, CPU, bellek ve DOM maliyeti | Farklı donanım/ağ koşullarının tamamı |

## Kabul testi kontrol listesi

- Eklenti temiz profilde kuruluyor.
- Yalnızca gerekli izinleri istiyor.
- YouTube ana sayfa, izleme, Shorts ve desteklenen Music sayfalarında doğru kapsamda çalışıyor.
- Ctrl+Alt+Y paneli açıp kapatıyor.
- Panel görünümü dar ekranda taşmıyor ve klavyeyle kullanılabiliyor.
- Modül açma/kapama işlemi sayfayı yenilemeden doğru çalışıyor.
- Modül kapatılınca eklediği öğeler ve listener/observer/timer kaynakları temizleniyor.
- SPA ile videolar arasında geçişte çift kontrol veya çoğalan observer oluşmuyor.
- Ayarlar yeniden yüklemeden sonra korunuyor.
- Konsolda yakalanmamış hata bulunmuyor.
- Boşta ve modüller kapalıyken eklentinin ek maliyeti ihmal edilebilir düzeyde.

## CI doğrulaması

**Doğrulanan son CI commit'i:** `668e06fcda7229aece740166fb60442fb721f186bb94098bf16873951dfe044a`.

GitHub Actions run **47141896372** başarıyla tamamlandı. Aşağıdaki adımların tümü yeşil:
- `actions/checkout@v7`
- `actions/setup-node@v6`
- `npm run check`
- `npm test`
- `npm run build:chrome`
- `npm run build:firefox`
- Chrome ve Firefox build artifact yüklemeleri

Workflow, iki tarayıcı paketini ayrı artifact olarak yükler ve 14 gün saklar. Artifact'lar [GitHub Actions run 47141896372](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47141896372) sayfasından indirilebilir.

3 Aralık 2026 tarihli CI çalışması statik kontrol, otomatik testler, Chrome/Firefox paket üretimi ve iki artifact yüklemesini başarıyla tamamladı. Bu CI başarısı gerçek tarayıcı davranışını tek başına doğrulamaz. Bu belgede asistan tarafından yapılmış bir canlı tarayıcı testi iddia edilmiyor; canlı kabul yalnızca kullanıcı tarafından bildirilen sonuçlarla kaydediliyor.

## SHA-256 notu

Bu depo 64 karakterli SHA-256 commit/tree kimlikleri kullanır. GitHub bunu public preview olarak belgelendirir. Yerel Git kullanırken SHA-256 uyumlu, güncel Git sürümü gerekir. Bu durum yayın ZIP dosyalarının SHA-256 checksum üretme gereksiniminden ayrıdır.

Referans: [GitHub SHA-256 repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories#about-sha-256-repositories).

## Kullanıcı tarafından bildirilen kabul testi — 2026-12-03

Kullanıcı, 3 Aralık 2026 tarihinde Chrome paketinde panel erişimi, kısayol/toolbar davranışı, abonelik sayfasına yönlendirme, kırmızı kanal vurgusu, abonelik filtresi, filtre kapatıldığında kartların geri gelmesi, SPA gezinmesi, ayar kalıcılığı ve 0.5x–5.0x hız kontrolü gibi kontrollerin başarılı olduğunu bildirdi. Bu kayıt kullanıcı beyanıdır; asistan tarafından yapılmış test değildir. Bu rapor Firefox kabulünü kanıtlamaz.

Daha sonraki dev.14/dev.15 test geri bildiriminde Katıl'a özel video filtresinin çalışmadığı bildirildi. Bu nedenle üyelik filtresi başarılı kabul edilmiş sayılmaz; dev.16'da olası aria-hidden yanlış negatif nedeni düzeltildi, canlı kabul hâlâ bekleniyor.

## Panel görsel yenilemesi — 0.1.0-dev.4 (önceki tasarım)

Paneli, kendi efem360 Google Control Panel çalışmasındaki lacivert/mor başlık, altın vurgulu bilgilendirme kartı, koyu kart yüzeyleri, sekmeli gezinme, kompakt tipografi ve yuvarlatılmış köşe diline göre yeniden tasarlandı. İşlevsel modül yönetimi ve toolbar/kısayol erişimi korundu. Kaynak tasarım: https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-Google-ControlPanel

## Panel düzeni — 0.1.0-dev.5

Yeni panel; modülleri kategori başlıkları altında toplar. Kartlar yalnızca özellik adı, sabitleme kontrolü ve açma/kapama anahtarını gösterir. Kart seçimi, açıklamayı “efem360” alanında açar. Arama alanı bu marka satırının yanındadır. Sabitlenen modüller ayrı bölümde listelenir; yukarı/aşağı kontrolleri sıralamayı `panel.pinnedModules` anahtarıyla saklar. Yeni modül noktası yalnızca modül metadata alanında `isNew: true` olduğunda görünür ve ayrıntı kartı ikinci kez açıldığında kalıcı olarak kaybolur. Yeni modül eklerken `category`, `details` ve gerekirse `isNew: true` alanları tanımlanmalıdır.

## Karar ve dokümantasyon kaydı

`main` ana entegrasyon dalıdır. Değişiklikleri kısa ömürlü geliştirme dallarında hazırla, PR üzerinde incele ve gereken testlerin ardından birleştir. Kararlı yayın ve mağaza gönderimi ayrı kabul koşullarına tabidir.

Her anlamlı kod değişikliğinde yalnızca etkilenen mevcut belge güncellenir: modül davranışı değiştiyse `MODULES.tr.md`, açık işler değiştiyse `ROADMAP.tr.md`, sürüm kapsamı değiştiyse `CHANGELOG.tr.md`, geliştirme kuralı değiştiyse bu belge. Aynı bilgiyi tüm belgelere kopyalama. Yeni Markdown dosyası ancak mevcut belgelerde uygun bir yer yoksa ve bağımsız bir referans gerçekten gerekiyorsa oluşturulur.

Test kanıtı CI/otomatik test ve canlı tarayıcı kabulü olarak ayrı kaydedilir. Yapılmayan test başarılı gösterilmez; yapılmamış iş tamamlandı işaretlenmez.

## Panel arama alanı ve YouTube kısayolları

Panelin Shadow DOM içindeki arama alanı YouTube sayfasının parçası olarak görünse de klavye olayları composed event olarak sayfaya yayılabilir. Yalnızca input seviyesinde bubble listener eklemek, YouTube'un document capture dinleyicilerinden önce davranmayı garanti etmez. Kapalı Shadow DOM nedeniyle dışarıdan `composedPath()` ile arama input'u görülemez. Arama alanının focus/blur durumu Shadow DOM içinde izlenir; `window` capture dinleyicisinde odak arama alanındaysa ve olay yolu panel host'unu içeriyorsa klavye olayı durdurulur. `preventDefault()` çağrılmaz; böylece metin girişi korunur. Gerçek tarayıcı kabul testinde Space, L, J ve K tuşları arama alanına yazılmalı, oynatıcı davranışını değiştirmemelidir.

## 0.1.0-dev.6 doğrulama sınırı

Yeni Katıl'a özel içerik filtresi, canlı sohbet gizleme ve otomatik oynatmayı kapatma özellikleri statik test ve paketleme kapsamına eklenmiştir. YouTube'un güncel DOM yapısına bağlı olduklarından Chrome ve Firefox üzerinde gerçek kabul testi yapılmadan doğrulanmış sayılmazlar. Üyelik filtresi görünen rozet metinlerini kullandığı için dil/etiket varyasyonları ayrıca test edilmelidir.

## 0.1.0-dev.6 CI sonucu

GitHub Actions [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) commit `b7b951a53c19317099ac853c20d69baabe579e20d337fba0b109633628d85077` için başarılıdır. Statik kontrol, 20 otomatik test, Chrome paketi, Firefox paketi ve her iki artifact yüklemesi tamamlandı. Bu CI sonucu canlı YouTube sayfasında klavye, sohbet, üyelik rozeti veya autoplay davranışının tarayıcıda test edildiği anlamına gelmez.

## Dev.7 performans ve kabul kaydı

Chrome ve Firefox üzerinde yaklaşık 100 test gerçekleştirdim. Otomatik Oynatmayı Kapat ve Canlı Sohbeti Varsayılan Olarak Gizle dışındaki özellikleri sorunsuz doğruladım. İki özellik düzeltildi; yeniden kabul testi bekleniyor.

- Otomatik oynatma: sürekli interval yok. YouTube olayları, kısa debounce ve playlist manager bulunmuyorsa öğe bulunana kadar çalışan geçici gözlem kullanılır.
- Canlı sohbet: geç oluşturulan #chat öğesi DOM ekleme gözlemiyle bulunur; interval yoktur.
- Kompakt görünüm: tek stil öğesi kullanır; timer, polling veya MutationObserver yoktur.

CI sonucu gerçek YouTube davranışını veya fan/CPU tüketimini kanıtlamaz. Performans kabulü için modüller kapalı ve açıkken tarayıcı profili alınmalıdır.

## Panelden özellik ayarı

Özellik nesnesi `settings` tanımlarıyla kart ayrıntısında select kontrolleri sunabilir. `ModuleManager.list()` tanımları panele aktarır; `ModuleManager.configure(id,key,value)` modülün `setSetting` metodunu çağırır. Depolama ve uygulama davranışı ilgili modülün sorumluluğundadır. Sayfa yenilemesi gerekiyorsa modül açıklamasında belirtilmelidir.

## 0.1.0-dev.8 kabul testi

- PiP engelleme modülü açıkken sitenin desteklenen PiP düğmesi ve video API’si video için ayrı PiP penceresi açmamalı; oynatma sekmede sürmeli. Tarayıcının kendi elle açma komutları ayrı test edilmeli ve kullanılabilir kalabileceği belirtilmeli.
- PiP kapatılınca önceki PiP davranışı geri gelmeli.
- Dil değişince YouTube arayüz dili güncellenmeli; PREF içindeki diğer alanlar korunmalı.
- Ülke değişince bölgesel YouTube sonuçları değişmeli; IP/hesap ülkesi değişmediği doğrulanmalı.
- İzleyici Modu açıkken Oluştur/Yükle/Studio girişleri gizlenmeli; kapatılınca geri gelmeli.
- İzleyici Modu açıkken bilinen /studio ve /upload rotaları ana sayfaya yönlenmeli.
- Özellikler kapatıldığında observer, listener, style ve işaretler temizlenmeli.
- Canlı sohbet ve otomatik oynatma aktif manifestte bulunmamalı.

## 0.1.0-dev.10 doğrulama sınırları

Ortak API anahtarı panelin “Kısayollar ve bilgi” sekmesinden yönetilir ve `settings.apiKey` altında saklanır. Eklenti depolaması anahtarı şifrelemez. API kullanan her modül anahtarı yalnızca ortak `YTMH.storage.apiKey.get()` arayüzünden almalıdır; kaynak koduna sabit anahtar yazılmamalıdır.

Otomatik Özetleyici kaynak betiğinde Türkçe etiket algılama ve Türkçe istem düzeltmesi yaptım. Bu aşamada kaynak betik üzerinde sözdizimi ve statik kontroller yapılabilir; YouTube'un canlı DOM/Ask paneli davranışı yalnızca gerçek oturumda doğrulanabilir. Bu doğrulama tamamlanana kadar modülü eklentiye kaydetmiyorum.

## Sürüm kapsamlı yeni özellik göstergesi

Yeni bir özellik eklerken modül nesnesine `introducedInVersion: BUILD_VERSION` alanı eklenir. `src/content/entry.js` bütün modüllerin `isNew` değerini mevcut `BUILD_VERSION` ile karşılaştırarak hesaplar. Önceki sürümlerde eklenen modüllere `introducedInVersion` alanı eklenmez; eski `isNew: true` sabitleri bu hesaplamayla bastırılır. Yeni modül için test, doğru sürümde işaretin görünmesini ve sonraki sürümde eski modülün işaret almamasını doğrulamalıdır.

## dev.13 yeni modül testleri

- Yorum gizleme seçicileri ve kapatıldığında stilin kaldırılması.
- Üst barın hover/klavye odağında görünmesi ve stil temizliği.
- Shorts geçişinin yalnızca `/shorts/` rotasında, `timeupdate`/`ended` olaylarıyla çalışması; gecikme ayarı ve listener temizliği.
- Otomatik beğeninin eşik, video başına tek işlem, beğenmeme düğmesini dışlama ve yerel sayaç davranışı.
- Her iki manifestte dosya sırası ve entry kayıtları.

## 0.1.0-dev.15 doğrulama kapsamı

dev.14 canlı kullanım geri bildirimi:
- Otomatik Beğeni işlemi ve sayaç artışı başarılı; sayaç sıfırlama kontrolü eksikti.
- Eşik ve toplam sayaç yan yana görünümü kullanıcı tarafından uygun bulundu.
- Kategori başlıkları simgeyi değiştiriyor ancak içerik CSS `display:grid` nedeniyle gizlenmiyordu.
- İzleme Geçmişi dışındaki kısayollar hatalı bulundu; Bilgi Kartları düğmesi yalnızca `/account_playback` sayfasını açıyordu.

dev.15 otomatik testleri:
- Kategori ızgarası ve yeni özellik işareti için `[hidden]` CSS önceliği.
- Sabit bölümünde daraltma kontrolü bulunmaması.
- Otomatik Beğeni `resetTotal` eylemi ve depolama sıfırlaması.
- Yalnızca İzleme Geçmişi kısayolunun kalması.
- Dört yeni modülün entry kaydı, Chrome/Firefox manifest sırası, varsayılan kapalı durumu ve stil temizliği.

Otomatik test/CI sonucu YouTube canlı DOM davranışını doğrulamaz. Dört yeni özellik için Chrome ve Firefox canlı kabulü beklenir.

### dev.15 CI sonucu

GitHub Actions run [47202026124](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47202026124), commit `5451a988f9d7bfe60525f6f3f76257aa405ee8a6d0df28b72905b3eac8cf2e1d` için başarılıdır. `npm run check`, 56/56 otomatik test, Chrome ve Firefox paketlemeleri ve her iki artifact yüklemesi geçti. Bu sonuç YouTube üzerindeki canlı kabulün yerine geçmez; dev.15 özelliklerinin gerçek tarayıcı kabulü bekleniyor.

## Kaynak tamamlama kuralı — dev.16

Geliştirme sırası iki fazlıdır. Önce kısmen taşınmış özelliklerin kaynakta bulunan tüm alt işlevleri tamamlanır; bu faz bitmeden hiç taşınmamış özelliklere başlanmaz. Ardından kalan kaynak özellikleri yol haritasındaki sırayla eklenir. Proje ancak kaynak arşivindeki gerçek kullanıcıya dönük tüm özellikler ve alt işlevler eşleştirilip Chrome ve Firefox'ta kabul edildiğinde tamamlanır. Dosya sayısı özellik sayısı değildir; her JavaScript dosyasındaki birden fazla işlev ayrı ayrı envantere alınır.

dev.16 abonelik taraması mevcut kayıtları birleştirir ve silmez. Bu, kaynakta bulunan InnerTube continuation/iframe senkronizasyonunun tam aktarımı değildir. API pagination, iframe yedeği, kesin doğrulanmış kayıt temizliği ve zamanlanmış senkronizasyon açık iş olarak kalır.

### dev.16 CI sonucu

Kod commit'i `ced04497068b5cc7496fb638c0d7fd31b260379d7ec8c9a15ebc948d85121e26`, GitHub Actions [47280632833](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47280632833) çalışmasında başarılıdır. `npm run check`, 63/63 otomatik test, Chrome ve Firefox paketlemeleri ve iki artifact yüklemesi geçti. Chrome artifact: [15815910426](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15815910426/zip). Firefox artifact: [15815975252](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15815975252/zip). Bu CI sonucu canlı YouTube kabulü değildir; dev.15 ve dev.16'nın Chrome/Firefox canlı testleri beklenmektedir.

## dev.16 kullanıcı kabul kaydı

Dev.16 için kaydettiğim saha denemesinde panel açma/kapatma ve görsel kullanımda sorun gözlenmedi. Bu tarihsel kayıt yalnız denenen koşulları kapsar; geri bildirim olmaması, denenmemiş senaryolar için kabul ölçütü değildir. Tarayıcı ve sürüm kaydı bulunmadığından Chrome/Firefox tam kabulü ayrıdır.

## dev.17 doğrulama kapsamı

- Otomatik Beğeni: 1–99 sınırı, kompakt sayı alanı, Toplam Sayaç ve küçük sıfırlama kontrolü; Hata Ayıklama kaldırıldı.
- Abonelik Ayarları: modül anahtarı, tarama, durdurma, Abonelikler sayfasını açma, TXT dışa aktarma ve bağımlı modüllerin hazır veri olmadan kilitli kalması.
- Yorumları Video Yanına Taşı: öneri sütunu ekran yüksekliğiyle sınırlı, bağımsız dikey kaydırma.
- Akış Reklamlarını Gizle: statement banner, mealbar tanıtım pencereleri ve yalnızca aktif/atlanabilir oynatıcı reklamında Skip tıklaması.
- Shorts İçeriklerini Gizle: Shorts kartları/rafları yanında guide ve mini-guide girişi.
- Modül kapatıldığında observer, event listener, stil ve geçici durum temizliği.
- Chrome ve Firefox ayrı kurulum, mevcut ayarlardan yükseltme ve abonelik kayıtlarının korunması.

Atlanamayan pre-roll reklamları engellendi olarak kabul edilmez. DNR ağ katmanı engellemesi ayrı tasarım, dar kurallar ve Chrome/Firefox testleri gerektirir; geniş kapsamlı YouTube engellemesi oynatımı bozabilir. Abonelik DOM taraması mevcut kayıtları silmez; InnerTube continuation, iframe yedeği ve zamanlanmış senkronizasyon hâlâ 1. Faz işidir.

CI 47542325710 kod commit'i `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4` için başarılıdır: `npm run check`, 66/66 test, Chrome/Firefox derlemeleri ve iki artifact yüklemesi. Chrome artifact [15941817616](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941817616/zip); Firefox artifact [15941982500](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941982500/zip). Canlı kabul bekliyor.

## dev.22 test kapsamı

Yeni `dev22-feature-pack.test.mjs` dört modülün sözdizimini, kayıtlarını, manifest girdilerini, yerel görsel depolamasını, API'nin salt-okunur kullanımını ve kategori sunumunu kontrol eder. Bu testler YouTube DOM davranışını canlı olarak kanıtlamaz. CI bu commit için henüz çalıştırılmadı.

## dev.41 Anti-Translate incelemesi ve kabul sınırı

Modül beş bağımsız varsayılan kapalı seçenek sunar: başlık, açıklama, bölümler, küçük resim ve ses. Ses çözümleyicisi doğrudan/iç içe track descriptor'larını ele alır, tekil üst düzey işaret varsa ters `isDefault` durumunu düzeltir, otomatik dublaj olmayan kanalı tercih eder ve tam track nesnesini kullanır. Shorts player, video kimliği kontrolü ve kullanıcının sonradan seçtiği kanala müdahale etmeyen geri yükleme eklendi. CI [48575662433](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575662433) 206/206 testi ve Chrome/Firefox derlemelerini geçti.

Testler çözümleyici için odaklı birim kontrolleri ve diğer davranışlar için kaynak kontrolleri içerir; canlı YouTube DOM/oynatıcısını çalıştırmaz. Kabul öncesinde gerçek Chrome/Firefox'ta her seçenek, ters varsayılan işaretleri, Shorts, SPA video geçişi, eksik metadata, audio API yokluğu, modül stop/start ve observer/timer temizliği denenmelidir. Bağımsız userscript/kaynak eşlemesi hâlâ yoktur; özgün kaynak bulunmalı veya açık istisna kararı belgelenmelidir.

Sürüm geçmişi için [CHANGELOG.tr.md](../CHANGELOG.tr.md) belgesine bakın.

## Geçmiş uygulama notları — dev.53 panel geri bildirim düzeltmeleri

- Modül ayar kartlarının içindeki kısa/kırpılmış açıklamalar kaldırıldı. Kategori balonu seçildiğinde kategori açıklaması, ayar balonu seçildiğinde ilgili ayarın tam açıklaması yalnızca `by Robot efem360` bilgi alanında gösterilir.
- Eski YouTube Arayüzü kategori balonları iki sütuna alındı; ayar kartlarının minimum yüksekliği ve iç boşlukları azaltıldı.
- Panel sürüklemesinde panel/viewport geometrisi pointerdown sırasında bir kez ölçülür. Pointermove sırasında offset ölçümü ve zorunlu layout okuması yapılmaz; hareket `requestAnimationFrame` + `translate3d` ile uygulanır.
- CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) 235/235 testi, statik kontrolü ve Chrome/Firefox derlemelerini geçti.
- Bu değişiklikler canlı YouTube tarayıcı kabul testinin yerine geçmez. Gerçek kullanımda açıklama seçimi, dar panel genişliği ve sürükleme akıcılığı ayrıca doğrulanmalıdır.


<a id="feature-workflow"></a>

## Özellik geliştirme ve kaynak taşıma

### Zorunlu işlem sırası

1. Özgün kaynak sağlanmışsa [harici kaynak deposunda](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) ilgili betiği bulun ve inceleyin. Ham dosyayı bu depoya eklemeyin; kaynak yoksa yeni bir kaynak dosyası uydurmayın.
2. Özellikleri, alt işlevleri, ayarları, depolama anahtarlarını, olayları, seçicileri, ağ isteklerini, izinleri, bağımlılıkları ve SPA davranışını envantere alın.
3. Kaynak ile mevcut modülleri karşılaştırın; aynı işlevi yeniden yazmadan önce mevcut uygulamayı inceleyin.
4. Eklenti davranışını `src/modules/<module-id>.js` içinde uygulayın ve modül yöneticisine kaydedin. Arşivdeki userscript'i eklentiye uzaktan veya doğrudan enjekte etmeyin.
5. Bağımsız Tampermonkey teslimatını yalnızca ayrı teslimat olarak planlandığında veya kapsam açıkça gerektirdiğinde ayrı bir dosya olarak hazırlayın. Bu dosya WebExtension API'lerine veya eklenti çalışma zamanına bağımlı olamaz. Harici kaynak deposundaki eski dosyaları yeni teslimat gibi göstermeyin.
6. Kaynak dosyayı değiştirmeyin. Aktarılan, değiştirilen, ertelenen ve kapsam dışı bırakılan davranışları [özellik envanterinde](MODULES.tr.md) kaydedin.
7. Saf işlev testleri, DOM/regresyon testleri, statik kontroller ve Chrome/Firefox derlemelerini çalıştırın.
8. Gerçek tarayıcı ve YouTube kabul testlerini otomatik testlerden ayrı kaydedin. Yapılmayan test başarılı olarak işaretlenmez.
9. İlgili mevcut belgeleri ve [değişiklik günlüğünü](../CHANGELOG.tr.md) güncelleyin; yalnızca bilgi gerçekten yeni bir belge gerektiriyorsa yeni dosya oluşturun.

### Tamamlanma ölçütü

Bir özellik; kaynak kökeni, uygulama kapsamı, testleri, bilinen sınırlamaları ve canlı kabul durumu açıkça kaydedildiğinde izlenebilir durumdadır. Bağımsız Tampermonkey sürümü zorunlu bir teslimat olarak kararlaştırılmışsa o da ayrıca tamamlanmalıdır. CI başarısı canlı tarayıcı kabulinin yerine geçmez.
