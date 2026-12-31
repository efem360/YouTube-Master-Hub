# Özellik Envanteri ve Uygulama Durumu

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

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](MODULES.md)


**Güncel sürümler:** Firefox ve [Edge](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) 0.1.2 yayımlandı; Opera mağaza incelemesinde. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) ayrı geliştirme adayıdır (628/628 test, iki derleme). Ayrıntılar: [yayın kılavuzu](RELEASE.tr.md) ve [kabul matrisi](ACCEPTANCE.tr.md).

**Tarihsel yayın kontrol noktası, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; bu kontrol noktasında inceleme bekliyordu ve [herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) henüz 0.1.1 gösteriyordu. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi bu kontrol noktasında açıktı (0/35 işaretli).

**Önceki doğrulama kaydı, 29 Aralık 2026:** 0.1.2-dev.29 yerel dondurulmuş bütünleşik sürümünde 514/514 otomatik test ve iki tarayıcı derlemesi başarılıdır. Firefox 162.0.2'de geçici dev.28→dev.29 değiştirme ve temiz profil kurulumu, aynı eklenti kimliği, kayıtlı tercihler, sabitlenen modül ve fiziksel klavye kontrolleri geçti. Bu kayıt sırasında tam native Chrome kurulum kabulü ve 35 canlı YouTube maddesinin 34’ü açıktı. Sonraki tarihsel kontrol noktasında canlı kabul listesinde 35 madde işaretlenmemişti. [Canlı kabul matrisi](ACCEPTANCE.tr.md) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ayrı izlenir.

37 açık kabul koşulu ve hata kayıtları [kabul matrisinde](ACCEPTANCE.tr.md) tek yerde izlenir. Aşağıdaki eski kayıtlar geçmiş kanıtlardır; canlı doğrulama ayrı kalır.

> **Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) ile birleştirildi. Main CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) başarılı. Otomatik kontroller ve Chrome/Firefox derlemeleri geçti; canlı YouTube kabulü ayrıca doğrulanmalıdır.

## PR #30 kapsamındaki dev.57 regresyon kontrolleri

[PR #30](https://github.com/efem360/YouTube-Master-Hub/pull/30), #22–#28 numaralı sorunların ve aşağıda listelenen ek hataların düzeltmelerini içeriyor.

| Modül | Doğrulanan davranış |
|---|---|
| Resim içinde resmi engelle | Modül durdurulduktan sonra yeniden kullanılan video öğesinde özgün PiP ayarı geri yükleniyor. Chromium 156’da oynatılan gerçek video, tarayıcının PiP API’siyle modül açılmadan önce ayrı pencerede açıldı ve modül açılınca kapandı. Video öğesi değiştiğinde ve PiP özniteliği sıfırlandığında engel sürdü. Modül kapanınca PiP yeniden açıldı. Test yerel video sayfasında yapıldı. YouTube menüsü kontrolü açık. Main `0de1950` sürümünde Chromium 158.0.8127.0 ve Firefox 162.0.2 ile yerel üretilmiş sessiz videoda desteklenen video PiP API’si, engelleme, kesintisiz oynatma, video değişimi/SPA ve geri yükleme doğrulandı. Firefox’un tarayıcıya ait sağ tık menüsü etkin kaldı ve video özelliği devre dışıyken bile ayrı PiP penceresi açtı; kullanıcının bu tarayıcı komutu site API’sinin kapsamı dışındadır. Chromium tarayıcı menüsü ve canlı YouTube oynatma doğrulanmadı. |
| Sekmeli izleme düzeni | Sayfa yenilenmeden başka videoya geçildiğinde sekmede yalnızca yeni yorum dizisi kalıyor. Modül kapatılınca yeni yorum dizisi özgün konumuna dönüyor. |
| Yan yorum sütunu | YouTube aynı sütunları yeniden kullandığında yeni yorum dizisi eskisinin yerini alıyor. Pencere genişliği değişimleri ve güncelleme sıradayken modülü durdurma da kontrol edildi. |
| Shorts otomatik geçiş | Etkin bir oynatıcı varken arka planda biten Shorts geçişi tetiklemiyor. Elle video değiştirildiğinde önceki videonun bekleyen geçişi uygulanmıyor. İki kontrol de temsili oynatıcıyla otomatik testte geçti. Chromium’daki yerel 0,6 saniyelik videoda, tarayıcının döngüsü %98 kontrolüne denk gelmedi ve bitiş olayını engelledi. Modül izlediği videoda döngüyü geçici olarak kapatıyor ve video değişince veya modül kapanınca eski döngü ayarını geri yüklüyor. Video bitimi, döngülü klip ve otomatik geçiş beklerken Aşağı Ok ile gezinme yerel sayfada başarıyla doğrulandı. |
| Otomatik beğeni | Beğeni düğmesi devre dışıyken sayaç artmıyor ve düğme etkinleşince işlem tekrar denenebiliyor. Temsili oynatıcı testinde eşik, video başına tek tıklama ve sayacı sıfırlama da doğrulandı. Chromium’da yerel video ve temsili düğmeyle %60 eşiği, sayacın bir kez artması, sıfırın kaydedilmesi ve video tekrar oynatıldığında ikinci tıklamanın yapılmaması doğrulandı. Düzeltmeden önce modül açıldıktan sonra eklenen video izlenmiyordu. Modül artık etkin oynatıcı videosunun meta verileri yüklendiğinde bağlanıyor. YouTube bağlantı kontrolü HTTP 403 döndürdü. |
| Duvarkağıdı | Modül etkinken görsel silinince arka plan stili hemen kaldırılıyor. Sıradaki sayfa geçişi güncellemesi duvarkağıdını geri getirmiyor. Temsili sayfada doğrulandı. Aynı adres üzerinde head veya sayfa kökü değişse de yerel duvarkağıdı stili yeniden uygulanıyor; modül kapatılınca stil ve bekleyen iş temizleniyor. Head değişimi iki gerçek kontrollü motorda; başlangıçta head olmaması ve tüm kök değişimi ayrıca Chromium’da doğrulandı. Canlı kabul bekliyor. |
| Abonelik taraması ve TXT dışa aktarma | Kaydırma beklemesi sırasında tarama durdurulursa o ana kadar toplanan kanallar kaydediliyor ve ilk kaydırma konumuna dönülüyor. Tarama dışında dışa aktarma son kayıtlı listeyi okuyor. Otomatik testte dosya adı ve UTF-8 BOM doğrulandı. |
| Abone olunan kanalları belirginleştirme | Kanal kimliği veya kullanıcı adı varsa eşleşme buna göre yapılıyor. Yeniden kullanılan bağlantılardaki eski vurgu siliniyor ve aynı görünen ada sahip farklı kanallar vurgulanmıyor. Temsili kartlarla doğrulandı. |
| Anti-Translate | Aynı videoda yinelenen güncellemeler elle seçilen ses kanalını koruyor. Sonraki videoda özgün ses tercihi yeniden uygulanıyor. |
| SponsorBlock | Başlangıç ve bitişi aynı olan önemli anlar işaret olarak kabul ediliyor. Sıfır uzunluklu atlama bölümleri reddediliyor ve video değişince eski işaretler kaldırılıyor. |
| DeArrow | Kart güncellenmeden önce küçük resim seçiminin tamamlanması bekleniyor. Gezinme veya kartın yeniden kullanılması videoyu değiştirmişse geç gelen yanıt uygulanmıyor. Temsili Chromium sayfasında izleme başlığının değiştirilmesi, geç gelen görselde özgün ve topluluk görünümleri arasında iki yönlü geçiş, HTTP 204 sonrası yeniden deneme, gezinmede özgün içeriğin geri gelmesi, öneri doğrulaması ve temsili başlık, görsel ve video oyları geçti. Gerçek DeArrow servisinden salt okunur istekler HTTP 200 ile öneri verisi ve WebP görseli döndürdü. Gerçek topluluk gönderimi ve oturumlu YouTube doğrulaması açık. Tarayıcı regresyon testinde akış ve izleme önerilerinde 40 uygun kart işlendi. Aynı çizim karesi öncesinde eklenen birden fazla kart grubu, geç gelen video bağlantısı ve önerisi olmayan başka bir video için yeniden kullanılan kart da kontrol edildi. `b26a26d` ile canlı Chromium testinde izleme sayfası ilk açılışta 23 öneri gösterdi. Beş kaydırmada iki grup halinde 40 yeni kart geldi. DeArrow 40 kartın tamamı için sorgu yaptı ve gözlem bitene kadar 15 kartta değişiklik gösterdi. Oturumsuz ana sayfa hiç video kartı sunmadığı için ana sayfada kaydırma doğrulaması açık. [Canlı çalıştırma](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52418224822) Kullanıcının oturumlu ana sayfa testinde başlangıçta 48, beş kaydırma sonrasında 118 yeni video sayıldı. DeArrow ilk grupta bir, yeni videolarda sekiz görünür değişiklik yaptı. Konsol betiği sayfadaki değişiklikleri saydı. Sorgu kapsamı ve kurulu sürüm bu çıktıda doğrulanmadı. |
| YouTube Reklam Koruması | Koruma kapatılınca akış stili ve yerel sayfa filtresi ayarı kaldırılıyor. Ağ kurallarından geç gelen yanıt güncel durumu değiştirmiyor. |
| YouTube Logo Değiştir | Yerel simge değişiklikleri ve head yenilenmesi takip edilir; kapatınca son doğal sekme simgesi geri yüklenir. Premium görünüm geri alınırken özgün SVG alt öğeleri ve dinleyicileri korunur; etkin durumdaki yeni doğal SVG güncellemesi de sınandı. Kontrollü gerçek Chromium/Firefox; oturumlu Premium kabulü açıktır. |
| Gökkuşağı Teması | Head değişince stil ve ilerleme animasyonu yeniden uygulanır; kapatınca kalkar. Kontrollü gerçek Chromium/Firefox düzenekleri; hareket azaltma daha önce sınandı. Canlı kabul açık. |
| Eski YouTube Arayüzü | Satır başına video sayısı, eski ayarlarda metin olarak saklanan sayılar dahil, 1–10 arasındaki tam sayıları kabul ediyor. Geçersiz kayıtlı değerlerde varsayılan altı sütun kullanılıyor. Aynı URL içindeki sinema katmanı, izleme alanı, sayfa yöneticisi ve uygulama kökü değişimlerinde ambiyans arka planı yeniden bağlanıyor. Açık tema, rota çıkışı ve durdurmada özgün stil önceliğiyle geri yükleniyor. Kontrollü gerçek Chromium ve Firefox testleri; canlı kabul bekliyor. |
| İzleme Alanı Gizle-Kaldır ve Sekmeli Görünüm | Chromium’da yorumlar veya öneriler sekmesi gizlenip kaldırıldığında diğer sekmelerin içeriği korunuyor. Sekmeli Görünüm etkinse video sayfası dışında da yan yorum sütunu açılamıyor. |
| Topluluk Gönderilerini Gizle | Chromium’da karma akış bölümündeki topluluk gönderisi gizlenirken normal video görünür kaldı. Yalnızca gönderi içeren bölüm gizlendi ve modül kapatılınca içerik geri geldi. |
| İzleyici Modu | Doğrudan YouTube Studio bağlantıları ve etiketi sonradan yüklenen gezinme satırları gizleniyor. Satır normal gezinme için yeniden kullanılırsa veya modül kapatılırsa görünürlük geri geliyor. Chromium’da doğrulandı. |
| Dil ve ülke | Kontrollü gerçek Chromium/Firefox motorlarında panelden dil ve ülkeyi bağımsız etkinleştirme/geri alma, yenileme ve sonradan elle değiştirilen PREF tercihini koruma sınandı; ilgisiz çerez alanları ve adres parametreleri korundu. Firefox fikstüründe eklenti depolama API’si taklit edildi; canlı YouTube sunucu davranışı ve oturumlu kabul bu ölçümün dışındadır. |

Yerelde ayrıca Katıl, sesli arama, beğenmeme, indirme ve topluluk gönderisi görünürlüğü, dört avatar biçimi, kompakt izleme düzeni, üst çubuğun klavye odağı, yorum gizleme, eski yorum ve yükleme görünümleri, izleyici modu, gökkuşağı ilerleme çubuğu ve temsili dil ile bölge tercihleri kontrol edildi.

Son doğrulanan kod sürümü `b67c532`. 271 otomatik test geçti, iki eklenti paketi derlendi ve GitHub doğrulaması başarılı oldu. 29 Aralık 2026'da Cloud’dan YouTube bağlantısı yine HTTP 403 döndürdü. Sıradaki ilk canlı kontrol, resim içinde resmin modülü açmadan önce, açtıktan sonra, başka videoya geçildiğinde ve modül kapatıldığında sınanması. Kalan maddeler takip listesinde açık. [Sorun #29](https://github.com/efem360/YouTube-Master-Hub/issues/29)

Cloud ağ ilkesi zaten kısıtlamasız görünüyor. Buna rağmen çıkış proxy’si masaüstü ve mobil YouTube için bağlantı tünelini kurarken, YouTube’dan HTTP yanıtı gelmeden önce 403 döndürdü. Aynı ortamda GitHub HTTP 200 döndürdü. `ead2a54` sürümünün otomatik testleri GitHub’da geçti. Canlı kontroller için YouTube’a erişebilen bir tarayıcı ortamı gerekiyor. [GitHub doğrulaması](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52415560900)

Ayrı GitHub Actions çalıştırıcısındaki Chromium, canlı ana sayfa, izleme sayfası ve Shorts için HTTP 200 aldı. Dev.57 paneli üç sayfada da açıldı. Oturumsuz çalıştırıcıda YouTube izleme sayfası için `LOGIN_REQUIRED` döndürdü ve video yüklenmedi. Oynatma ve hesap gerektiren #29 senaryoları açık. [Canlı tarayıcı çalıştırması](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52416189009) Oturumsuz Chromium ana sayfasında üst çubuğun fareyle ve klavye odağıyla açılması, dar ve geniş ekran, sekmeler arası eşitleme ve kapatınca geri alma geçti. Sekme simgesini değiştirme, sayfayı yenileme ve özgün simgeyi geri yükleme de geçti. Premium logo, Firefox ve hesap kontrolleri açık. [Canlı kontroller](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52416664413)

### 29 Aralık kontrollü regresyon kontrolleri

- Hız Kontrol Paneli: ayar yazılamadığında son doğrulanan hızı ve göstergeyi geri yükler. Gecikmiş okuma veya eski yazım hatası, yeni tercihin ya da yeniden başlatılmış modülün üzerine yazmaz.
- Katıl’a özel video filtresi gerçek üyelik rozetlerini tanır; başlığında üyelik sözcükleri geçen normal videoları gizlemez. Yeni sayfa köküne bağlanır ve ayrılan kartlardaki işaretleri temizler.
- Bunlar kontrollü Chromium/Firefox koşullarında doğrulanmıştır; oturumlu canlı YouTube kabulü değildir. [Canlı kabul listesi](https://github.com/efem360/YouTube-Master-Hub/issues/29) ayrıca izlenir.

## Eski YouTube Arayüzü — güncel temel (dev.57)

- Modül varsayılan olarak kapalı kalır. Yeni kurulumlarda otomatik onay ve ana sayfa oynatma listesi sıralaması da kapalıdır; daha önce kaydedilmiş tercihler korunur.
- Otomatik onay açılırsa popup alanına bağlı MutationObserver kullanır; 500 ms sürekli sorgulama yapmaz.
- Oynatma listesi sıralaması yalnızca ana sayfada, 6 saniyelik sınırlı beklemeyle çalışır.
- Kategori gezinmesi yatay ve kompakt; ayar kartları kullanıcı dilinde kısa açıklamalıdır.
- Durum: **Kod ve regresyon testleri main içindedir; main CI başarılıdır. Canlı YouTube kabulü ayrıca beklemektedir.**

## dev.54–dev.57 bağımsız modüllere ayrılan özellikler

Güncel `main` sürümü 76 eski Redux ayarını korur ve ilk ayrıştırma dilimindeki kontrolleri bağımsız modüllere taşır:

| Modül | Kullanıcıya görünen işlev |
|---|---|
| `hide-join-button` | Katıl düğmesini gizler |
| `square-subscriber-avatars` | Abone olunan kanalların avatarlarını kare yapar |
| `square-own-avatar` | Kendi avatarını kare yapar |
| `square-search-avatars` | Arama sonuçlarındaki avatarları kare yapar |
| `square-comment-avatars` | Yorumlardaki avatarları kare yapar |
| `hide-dislike-button` | Beğenmeme düğmesini gizler |
| `hide-download-button` | Video menüsündeki güncel İndir seçeneği dahil İndir işlevini gizler |
| `hide-voice-search` | Sesli arama düğmesini gizler |
| `youtube-logo-style` | Tarihsel logoları, gerçek YouTube Premium logosunu ve tarayıcı sekmesi simgesini seçer |
| `legacy-upload-icon` | Eski Oluştur/Yükle simgesini bağımsız olarak uygular |
| `legacy-comment-view` | Eski yorum görünümünün stilini bağımsız olarak uygular |

Logo modülünün paneldeki adı **YouTube Logo Değiştir** olarak düzeltildi. Eski yükleme simgesi (`altUploadIcon`) ve eski yorum görünümü (`extraComments`) ayrı modüllere taşındı; önceki Redux tercihleri, eski arayüz modülü etkinse ilk açılışta yeni modül anahtarlarına aktarılır. Sekiz eski ayar bağımsız modüllere, logo/favikon seçimi bir ek modüle taşınmıştır. Kalan Redux ayarları Eski YouTube Arayüzü içinde durur; 76 ayarın tamamının bağımsız modüle dönüştüğü iddia edilmez.

### 2026-12-12 kaynak düzeltmeleri

- Premium logo değişimi artık tek bir SVG yolundan kimlik çıkarmak yerine Master Hub'a ait bir SVG işaretiyle yinelenebilir biçimde uygulanır. Modül kapatıldığında özgün SVG geri yüklenir; sekme simgesi dosyası yüklenemese de logo araması kesilmez.
- SponsorBlock gönderimi resmi sunucu doğrulamasıyla eşleştirildi: kullanıcı kimliği yerel kimlik olarak gönderilir; tam video için `[0,0]`, önemli an için `[zaman,zaman]` kullanılır; her gönderiye açıklama alanı eklenir. Sunucu gerçek bölüm kimliğini kendisi üretir. Bölüm başlığı girme alanı eklendi.
- DeArrow resmi istemcisiyle eşleştirildi: kullanıcı kimliği yerel kimliktir; rastgele kare seçimi resmi `seedrandom.alea(videoID)` algoritmasını kullanır; küçük resim isteğinde başlık, resmi zaman, canlı yayın ve yalnızca izleme sayfasında anında üretim bilgileri gönderilir. Görsel isteği sayfa içinden değil uzantı arka planından yapılır.
- DeArrow başlık/görsel önerisi ve oylaması sonrasında ilgili video önbelleği temizlenir. Kullanıcıya görünen açıklamalar ve 78 eski arayüz ayarının açıklamaları sade Türkçeyle yeniden yazıldı.
- Katıl'a özel video filtresi güncel camelCase rozet işaretlerini ve üyelik yıldızının SVG yolunu da tanır.
- Araç çubuğu tıklamasında eski YouTube content script yanıt vermezse depolama onayı aranır; yalnızca tamamlanmış ve yanıt vermeyen sekme yenilenir.
- Googlevideo için üçüncü taraf GET/XHR kuralı eklendi; `media` kaynak türünü hedeflemez. Bu, tam uBlock Origin entegrasyonu değildir.
- CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) tüm testleri ve iki tarayıcı derlemesini geçti. Canlı YouTube reklam kaldırma ve oynatma bütünlüğü henüz doğrulanmadı; gerçek SponsorBlock topluluk gönderimi de yapılmadı.

## dev.23 performans hotfix durumu

[CI 47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) başarılı: 101/101 test, Chrome ve Firefox derlemeleri tamamlandı. Bu yalnızca otomatik doğrulamadır; gerçek YouTube performansı ve işlev kabulü kullanıcı tarafından henüz yeniden test edilmedi.

- Karaliste, abonelik filtresi ve abone kanal vurgulama: yeni eklenen renderer/link alt ağaçları üzerinde artımlı tarama.
- Premium tarzı logo: her DOM değişiminde belgeyi yeniden taramak yerine eklenen logo alt ağaçlarını işleme.
- Katıl'a özel içerik: gereksiz belge-geneli gözlemci kaldırıldı.
- Depolama: yalnızca değişen anahtarı tanımlayan modüller yeniden yüklenir.
- Panel klavyesi: panel içi olaylar kendi kontrolleri işlendikten sonra belgeye yayılmaz.
- Beğenmeme sayacı: 7 saniyelik istek sınırı, 15 dakikalık önbellek ve sınırlı buton keşif denemesi.

**Kullanıcı testinde başarısız olarak kayıtlı konular kapanmış sayılmaz:** Karaliste eşleştirmesi, Shorts kapsamı, panelde yazarken YouTube kısayolları, beğenmeme API gecikmesi ve genel CPU/fan yükü canlı test bekliyor.

## Durum tanımları

- **Kodda mevcut:** Uygulaması vardır; kaynakta bulunan tüm alt işlevlerin tamamlandığı anlamına gelmez.
- **Kısmi:** Kaynak davranışının veya sayfa kapsamının eksikleri vardır.
- **Kullanıcı testinde başarılı:** Kullanıcı davranışı açıkça test edip çalıştığını bildirmiştir.
- **Kullanıcı testinde başarısız:** Kullanıcı test edip hata bildirmiştir; iş açık kalır.
- **Yalnızca otomatik test:** Statik/birim/CI kontrolleri geçmiştir ancak canlı tarayıcı kabulü yoktur.
- **Ertelendi:** Şimdilik aktif paketin kapsamı dışındadır.
- **Uygulanmadı:** Kabul edilmiş bir uygulama yoktur.

## dev.21 sürüm ve kabul durumu

Tarihsel dev.21 kabul kaydı: `fix/dev20-stability` dalı; [#5 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) birleştirilmeden kapatılmıştır.

[47572762068 numaralı CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) `npm run check`, 77/77 test, Chrome ve Firefox derlemelerini başarıyla tamamladı. İki ZIP artifact incelendi: paket başına 51 dosya, 21 PNG ikon, tüm manifest ikon referansları ve yedi ikon boyutu mevcut. SHA-256 değerleri README ve yayın belgesinde kayıtlıdır.

### Kullanıcının son test sonuçları

| Alan | Sonuç | Açıklama |
|---|---|---|
| Sekmeler arası modül ve ayar senkronizasyonu | **Kullanıcı testinde başarılı** | Değişiklikler yayılıyor; gecikme sekme açılışına ve bilgisayar performansına göre değişiyor. |
| Diğer sekmesindeki bağımsız bölümler | **Kullanıcı testinde başarılı** | Üç bölüm artık ortak kart/balon içinde değil. |
| Altı görsel izleme yerleşimi önizlemesi | **Kullanıcı testinde başarılı** | Altı önizleme beklendiği gibi çalıştı. |
| Araç çubuğu ikon durumları | **Kullanıcı testinde başarısız** | Açık, kapalı ve pasif durumlarında ikonlar doğru çalışmadı. |
| İçe aktarma farkı kırmızı işaretleri | **Kullanıcı testinde başarısız** | Eski yedek içe aktarıldığında işaretler görünmedi. |
| Hızlı Erişim / Ortak API Anahtarı / Ayarları İçe Aktar yerleşimi | **Kullanıcı testinde başarısız** | Kontroller Özellikler alanında da görünüyordu; yalnızca Diğer sekmesinde bulunmalılar. |

Dev.21 tarihsel kontrolünde PR #5 kapalıydı; araç çubuğu ve içe aktarma yerleşimi için canlı yeniden test tamamlanmamıştı. Güncel doğrulama kapsamı kabul matrisinde izlenir.

## Panel özellik envanteri

Güncel geliştirme sürümünün içerik girişinde 39 modül kayıtlıdır. Aşağıdaki tablo önceki özellik envanterini korur; güncel canlı kabul kapsamı için [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) ve #22–#28 kayıtlarına bakın. Aşağıdaki tablo uygulama durumunu temkinli biçimde belirtir; "kodda mevcut" ifadesi tüm kaynak varyantlarının ve YouTube sayfa türlerinin canlı kabulden geçtiği anlamına gelmez.

| Özellik | Mevcut uygulama / bağımlılık | Durum |
|---|---|---|
| Oynatma Hızı | 0.5x–5.0x oynatıcı hız kontrolü | Kodda mevcut; tarayıcı regresyon kabulü gerekli |
| Abonelik Ayarları | DOM tarama, iptal, Abonelikler kısayolu ve TXT dışa aktarma | Kısmi; kaynak senkronizasyonu tamamlanmadı |
| Abone Kanal Vurgulayıcı | Yerel abonelik kayıtlarını kullanır; Abonelik Ayarları ve hazır veriye bağlıdır | Kısmi |
| Yalnızca Abone Olunan Kanallar | Abonelik verisiyle filtreleme | Kısmi; payload/sayfa kapsamı eksik |
| Katıl'a Özel Videoları Gizle | Katıl üyelikli kartları filtreler | Kodda mevcut; tüm sayfa/dil kapsamı kabul edilmedi |
| Küçük Kenar Önerilenler | Kompakt izleme sayfası öneri düzeni | Kodda mevcut; canlı regresyon kabulü gerekli |
| Premium Tarzı Logo | YouTube Premium tarzı logo görünümü | Kodda mevcut |
| Gökkuşağı Teması | Sayfa tema stilleri | Kodda mevcut |
| Resim İçinde Resmi Engelle | Desteklenen video/site PiP başlatma yollarını engeller; tarayıcının elle açma komutu kullanılabilir kalabilir | Yerel Chromium/Firefox video API’si doğrulandı; canlı YouTube ve Chromium tarayıcı menüsü kabulü açık |
| YouTube Dilini Değiştir | YouTube arayüz dili tercihini değiştirir | Kodda mevcut; çerez/dil kabulü gerekli |
| YouTube Bölgesini Değiştir | YouTube bölge tercihini değiştirir | Kodda mevcut; IP veya hesap ülkesini değiştirmez |
| İzleyici Modu | Seçili içerik üretici/yükleme/Studio girişlerini ve tanımlı rotaları yönetir | Kodda mevcut; hesap güvenliği sınırı değildir |
| Yorumları Gizle | Yorum alanını gizler | Kodda mevcut |
| Yorumlarda Kanal Adlarını Göster | İsteğe bağlı, varsayılan kapalı. Desteklenen yorumdaki kullanıcı adının yerine aynı kaynak YouTube kanal meta verisindeki herkese açık görünen adı gösterir; gerçek kimlik veya yasal ad çıkarımı yapmaz. Kapatmada veya kimlik değişiminde hâlâ modüle ait metni geri getirir. | Kaynak adayı; dört izole deterministik sahiplik testi geçti; gerçek YouTube/Firefox kabulü açık (ilk canlı erişim kontrolü HTTP 403). |
| Üst Barı Gizle | Etkileşime göre üst barı gizler/gösterir | Kodda mevcut |
| Shorts'ları Otomatik Geç | Shorts bitimine yaklaşınca sonraki videoya geçer | Kodda mevcut; canlı regresyon kabulü gerekli |
| İzlenme Yüzdesinde Otomatik Beğeni | Seçili yüzdeye ulaşınca beğenir; toplam sayaç/sıfırlama | Kodda mevcut; açıldığında gerçek hesap etkileşimi oluşturur |
| Shorts İçeriklerini Gizle | Shorts kartlarını ve gezinme girişlerini gizler | Kodda mevcut; masaüstü/mobil kabulü gerekli |
| Yorumları Video Yanına Taşı | Altı sıralı üç sütun düzeni ve bağımsız alanlar | Kodda mevcut; görsel seçici kullanıcı testinde başarılı, responsive kabulü sürüyor |
| Topluluk Gönderilerini Gizle | Topluluk gönderisi alanlarını gizler | Kodda mevcut |
| Akış Reklamlarını Gizle | Seçili akış tanıtımlarını gizler; yalnızca aktif ve atlanabilir oynatıcı reklamında Atla'ya basar | Sınırlı uygulama; atlanamayan reklamları engellemez |

## Ortak davranışlar

- Özellikler modül yöneticisi üzerinden ayrı ayrı kontrol edilir.
- Modül tanımında aksi belirtilmedikçe özellikler varsayılan olarak kapalıdır.
- Abonelik verisine bağlı modüller için Abonelik Ayarları ve boş olmayan doğrulanmış yerel liste gerekir.
- Abonelik Ayarları kapatıldığında bağlı modüller de kapatılır.
- Ayarlar tarayıcının eklenti yerel depolamasında tutulur.
- Modül durumu ve ayarları açık YouTube sekmeleri arasında senkronize edilir. Kullanıcı bunu başarılı test etti; yayılım gecikmesi değişken olabilir.
- Panel görünürlüğü sekme bazlıdır; ortak modül/ayar değerleri sekmeler arasında paylaşılır.
- Araç çubuğu ikonu etkin sekmenin panel görünürlüğünü ve Hub pasif durumunu yansıtmalıdır. Bu davranış son canlı testte başarısız oldu.
- Yedek içe aktarma işaretleri yalnızca yedek sürümünden sonra eklenen modül/ayarlar için görünmelidir. Bu davranış son canlı testte başarısız oldu.
- Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe/Dışa Aktar yalnızca Diğer sekmesinde bulunmalıdır. Özellikler alanında da görünmeleri bilinen yerleşim hatasıdır.
- Altı görsel yerleşim önizlemesi ve Diğer sekmesindeki bağımsız bölümler son kullanıcı testinde başarılıdır.

## Abonelik Ayarları sözleşmesi ve kalan işler

Mevcut DOM taraması yüklenmiş kanal kartlarını okur, kayıtları birleştirir, iptali destekler ve TXT dışa aktarır. Kaynaktaki tam senkronizasyonun eşdeğeri değildir.

Kaynak eşitliği için continuation destekli InnerTube toplama, yetkilendirme/başlık ve istek yedeği, iframe yedeği, yalnızca kesin doğrulanmış kaydı silme, zamanlanmış senkronizasyon, geçerli kanal durumu izleme, eski kanal kimlikleri, tam ID/handle/ad normalizasyonu ve tüm sayfa türlerinin kapsamı tamamlanmalıdır.

Eksik DOM taraması veya belirsiz API yanıtıyla abonelik kayıtları silinmemelidir. Filtrelerde bilinmeyen/eşleşmesi belirsiz içerik görünür kalmalıdır.

## Kısmi kaynak aktarımları

1. **Abonelik senkronizasyonu:** Eksiksiz toplama, continuation sayfalaması, istek yedeği, iframe yedeği, güvenli silme, zamanlanmış yenileme, durum izleme ve eski kimlikler.
2. **Yalnızca abonelik filtresi:** Tam payload çıkarımı, video ID indeksi, normalizasyon/transliterasyon ve sayfa kapsamı.
3. **Katıl filtresi:** Kaynak seçicileriyle karşılaştırma; masaüstü/mobil, arama, ana sayfa, izleme önerileri, oynatma listeleri, Shorts, yerelleştirme, dinamik güncelleme ve geri yükleme.
4. **Yorumları video yanına taşıma:** Seçici/responsive karşılaştırması, dar ekran davranışı, bağımsız kaydırma ve temizleme doğrulaması.
5. **Otomatik Beğeni / Shorts Otomatik Geçiş:** Eşik, video başına tek işlem, sayaç/sıfırlama, HUD, gecikme, SPA gezinmesi ve cleanup.
6. **Akış Reklamları / Shorts:** Desteklenen renderer, tanıtım, aktif-atlanabilir reklam davranışı ve Shorts girişleri. Atlanamayan video reklamları garanti kapsamında değildir.

## Ertelenen veya henüz uygulanmayan eklenti özellikleri

Kalan kaynak-türevli eklenti işleri [Yol Haritası](ROADMAP.tr.md) içinde izlenir: yapay zekâ içerik filtresi; Ask/özet otomasyonu; YouTube Music kontrolleri; yorumcu kanal adlarını çözümleme ve gizlilik/güvenlik incelemesinden sonra güvenli yaş kısıtlaması davranışı. Karaliste Yöneticisi, Return YouTube Dislike ve Sekmeli Görünüm dev.22 içinde modül olarak eklendi. Bağımsız Tampermonkey karşılıkları WebExtension modüllerinden ayrı izlenir.

Otomatik oynatmayı engelleme ve canlı sohbeti varsayılan gizleme aktif panel kapsamından çıkarılıp ertelenmiştir. Mevcut özellik olarak sunulmazlar. Kayıtlı olmayan otomatik oynatma kaynak modülünde kontrollü Chromium/Firefox regresyonu: değişen Shorts videosunun döngü özelliği geri yüklenir, gözlemcisi kaldırılır; ayrılan kanal önizlemesinin oynatma dinleyicisi değişimde ve durdurmada temizlenir. Bu testler modülü etkinleştirmez.

## Ek kaynak dosyalarının karşılaştırma sonucu

2026-12-06 tarihinde o tarihte bu depoda bulunan dört ek JS, efem360 kaynak karşılıklarıyla metadata hariç karşılaştırıldı. Kaynak dosyaları daha sonra [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposuna taşındı. Abone Kontrolü / Abone Kanal Vurgulayıcı, Music Control / Music Kontrol Merkezi ve abonelik filtresi çiftlerinin JavaScript gövdeleri birebir aynıdır. Bu dosyalar yeni özellik sayılmaz; ilgili modüllerin kaynak referanslarıdır. Otomatik Soru Sordur ile efem360 Otomatik Özetleyici farklıdır: efem360 sürümünde ek `labelTexts` ve genişletilmiş Türkçe/İngilizce/Japonca arayüz etiketi eşleştirmeleri vardır. Bu farklar korunmalı ve kaynak işlevleriyle eşleştirilmelidir.

### Bu kaynaklardan panel modüllerine aktarılacak işlev kapsamı

- **Abonelik verisi:** Kanal ID/handle/ad normalizasyonu; renderer ve HTML/JSON payload çıkarımı; InnerTube continuation sayfalaması; Authorization başlığı; API ve iframe yedekleri; kayıt birleştirme/indeksleme; yalnızca kesin doğrulanmış abonelikten çıkışta temizleme; periyodik senkronizasyon ve kanal durumu izleme. Mevcut abonelik modülleri bu kapsamın tamamını karşılamıyor.
- **Abonelik filtresi:** Transliterasyon ve ad normalizasyonu; payload içinden kanal/video ID indeksi; browse payload taraması; izleme sayfası verisi; otomatik kaydırmayla senkronizasyon; belirsiz kayıtları gizlememe. Kaynak dosya mevcut efem360 filtre dosyasıyla aynı olsa da panel aktarımı kısmi.
- **YouTube Music:** Yüzen kontrol merkezi; açık/koyu ve özel renk temaları; otomatik duraklatma engeli; reklam atlama; 5 bantlı WebAudio EQ ve 6 hazır ayar; tek şarkı döngüsü ve kesintisiz geri sarma; IndexedDB ses önbelleği; Opus akış tercihi; yerel ayarlar entegrasyonu ve taşınabilir panel/FAB. Mevcut panelde bu Music kapsamı uygulanmış değildir.
- **Ask / Otomatik Özet:** Ask panelini bulma/açma/kapama; özel istem ve dil seçimi; gönderim doğrulama; sohbet paneli görünürlüğü/focus yönetimi; yinelenen composer temizliği; istemci arayüzü etiketlerini çok dilli eşleştirme. Kaynak sürümleri arasındaki etiket farkları ayrıca korunmalıdır.

Bu maddeler kaynakta bulunan işlev kapsamını tanımlar; henüz panelde tamamlandıkları anlamına gelmez.

## Çift teslimat standardı

Kabul edilen her özellik için bağımsız efem360 Tampermonkey betiği [harici kaynak deposunda](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) tutulur; WebExtension karşılığı bu depoda `src/modules/` altında uygulanır. Ham UserScript arşivi Master Hub deposuna eklenmez. İki çalışma zamanı birbirine bağımlı değildir. Sağlanan Yaş Sınırı Atlama kaynağı üçüncü tarafa kimlik doğrulama verisi aktardığı için kapsam dışında kalır.

## Tamamlanma ölçütü

Kaynakta gerçekten bulunan her kullanıcı davranışı kaynakla eşleştirilmeli, uygulanmalı veya açıkça kapsam dışı bırakılmalı, test edilmeli ve Chrome ile Firefox'ta kabul edilmelidir. Otomatik test ve paket başarısı gerekli ama yeterli değildir. Kullanıcı testinde başarısız işler, kısmi kaynak aktarımları veya zorunlu tarayıcı kabulü açıkken proje tamamlanmış sayılmaz.

## dev.22 yeni modülleri

| Modül | Kategori | Durum | Açıklama |
|---|---|---|---|
| `blacklist-manager` | Güvenlik ve Gizlilik | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Kara/beyaz liste, joker eşleşme, hızlı ekleme, yorum/Shorts/video sahibi kontrolleri |
| `tabbed-watch-layout` | Görünüm ve kişiselleştirme | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Açıklama, yorumlar ve videoları sekmeli alanda sunar; yorum sütunu modülüyle karşılıklı dışlama |
| `custom-wallpaper` | Görünüm ve kişiselleştirme | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Kullanıcının seçtiği görseli sıkıştırıp eklenti yerel depolamasında saklar |
| `return-dislike-display` | Oynatıcı | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | RYD API'den yalnızca tahmini sayı okur; oy göndermez |

Yaş Sınırı Atlama modülü eklenmedi. Sağlanan kaynak Google `Authorization` ve ilgili oturum başlıklarını yakalayıp üçüncü taraf hesap proxy'sine iletiyor. Bu veri aktarımı güvenli biçimde kaldırılmadan özellik etkinleştirilmeyecek. Gelişmiş Kontrol Paneli'nin 78 eklentilik statik denetimi [ayrı belgede](#advanced-panel-source-history).

## Sekiz ham kaynak dosyasının eşlemesi ve farkları

- **Akıllı Otomatik Beğeni:** `auto-like-at-progress` modülüne eşlendi. Eklenti; eşik, ilerleme çubuğu işareti, video başına tek beğeni ve sayaç/sıfırlama davranışlarını içerir. Kaynak betikteki hata ayıklama anahtarı ve toplam izleme süresi istatistiği aktarılmadı; bu, paneli kompakt tutma yönündeki önceki kararla uyumlu, belgelenmiş bir parity farkıdır.
- **Beğenmeme Sayacı:** `return-dislike-display` modülüne salt okunur sayı gösterimi olarak eşlendi. 3.642 satırlık kaynakta oy geçişi/gönderimi ve kapsamlı Shorts kodu da var; oy gönderme yolları bilerek aktarılmadı. Eklenti oy göndermez ve kimlik bilgisi kaydetmez.
- **Gelişmiş Kontrol Paneli:** 78 eklenti kaydı [statik denetimde](#advanced-panel-source-history) envanterlendi. Kayıt ve `_runtime` işlevinin varlığı, güncel YouTube uyumluluğunu kanıtlamaz; eklenti başına davranış testleri bekliyor. Üç kayıt API anahtarı gerektiriyor.
- **Kullanıcı Engelleyici:** `blacklist-manager` modülüne eşlendi; kara/beyaz liste, joker eşleşme, hızlı ekleme, yorum/Shorts filtreleme ve isteğe bağlı oynatma durdurma kapsamda.
- **Oynatma Ekranı Sekmeli Görünüm:** `tabbed-watch-layout` modülüne eşlendi; altı sıralama desteklenir ve taşınan DOM düğümleri cleanup sırasında geri yüklenir. Metadata başlığı hariç tutulduğunda ham kaynak ile mevcut bağımsız userscript gövdeleri aynıdır.
- **Yaş Sınırı Atlama:** kapsam dışında. Kaynak Google oturum/yetkilendirme başlıklarını yakalayıp üçüncü taraf proxy'ye iletiyor.
- **Yorum Sütunu ve Temizlik Düzeni:** CSS yerleşimi ve temizlik seçicileri `comments-side`, `hide-feed-ads` ve `hide-community-posts` modüllerine dağıtıldı; ikinci bir monolitik modül eklenmedi.
- **Arka Planı Değiştir:** özgün CSS uzaktaki bir görsel URL'sine bağlı. İstenen uygulama bunun yerine kullanıcının yüklediği görseli eklentinin yerel depolamasında tutar; uzak duvarkağıdı URL'si kullanılmaz.

Bunlar kaynak-modül eşlemesi ve statik bulgulardır. dev.22 CI, kodu ve paketlemeyi doğrular; her kaynak alt işlevinin veya bağımsız userscript'in canlı YouTube davranışını doğrulamaz.

## dev.41 yeni modül — Anti-Translate

- `anti-translate`: varsayılan kapalıdır. Başlık, açıklama, bölümler, küçük resim ve ses/otomatik dublaj için beş bağımsız seçenek sunar. Özgün metadata `ytInitialPlayerResponse.videoDetails` alanından okunur; modülün kendisi ağ isteği yapmaz.
- **Otomatik kabul:** CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) 206/206 testi ve iki tarayıcı derlemesini geçti. Chrome/Firefox canlı YouTube kabul kaydı yoktur.
- **Ses uygulaması:** iç içe/non-enumerable track tanımları çözülür; tekil üst düzey varsayılan işareti ters descriptor işaretlerini düzeltebilir; otomatik dublaj olmayan kanal tercih edilir; `setAudioTrack` tam kanal nesnesi alır; Shorts için `#shorts-player` kullanılır; durum video kimliğine bağlıdır ve kullanıcı sonradan kanal değiştirirse geri yükleme müdahale etmez.
- **Observer ve geri yükleme:** tekil seçenekler kendi değişikliklerini geri alır; küçük resmin `src`, `srcset`, `sizes` nitelikleri korunur; observer izleme/Shorts kökleriyle sınırlıdır ve tüm seçenekler kapalıyken kurulmaz.
- **Teslimat eşitliği:** Güncel [harici kaynak deposunda](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) eşleşen ham girdi veya bağımsız userscript doğrulanmamıştır. Kaynak kökeni ve çift teslimat durumu açıktır.

Dev.19–dev.41 ekleme, kaldırma, erteleme ve geri alma kayıtları [CHANGELOG.tr.md](../CHANGELOG.tr.md) içinde tutulur.


## YouTube Redux — entegrasyon dalı dev.45

`feature/youtube-redux-integration` dalında `omnidevZero/YouTubeRedux` 3.12.0 sürümü bağımsız `youtube-redux` modülü olarak entegre edilmektedir. Kaynak ayarları panelde 78 kontrolle sunulur; yapılandırma `youtubeRedux.settings` anahtarında saklanır. Özgün kaynakta kalıcı SPA zamanlayıcısı ve anonim olay dinleyicileri için stop/cleanup API'si bulunmadığından ayar kaydetme ve modül kapatma YouTube sekmesini yeniler. Harici RYD uyumluluğu varsayılan kapalıdır. Bu entegrasyon dalı henüz ana dala alınmış veya canlı YouTube'da kabul edilmiş değildir.


## Ek kontrollü regresyon kontrolleri — 29 Aralık 2026

- **DeArrow:** Yerel doğal görseller ve geciktirilmiş temsili servis yanıtıyla durdurma, özgün görseli elle seçme ve kartın yeniden kullanılması sonrasında üç eski yanıt hatası üretildi. Chromium ve Firefox düzeltme sonrası üçünde de geçti; yeni kartın geçerli görseli yüklendi, doğru özgün görsel geri geldi. Harici yazım veya oturumlu YouTube kabulü yapılmadı.
- **Panel sabitleme:** Başarısız depolama yazımı yanlış sabitlenmiş görünümü bırakıyor; geciken çakışan yazımlar son seçimi kaybedebiliyordu. Kontrollü Chromium ve Firefox panelinde hatalı değişiklik geri alınıyor, hata gösteriliyor ve iki hızlı seçim korunuyor. Depolama yanıtları temsili; sekmeler arası atomiklik iddia edilmiyor.
- **Sekmeli izleme düzeni:** 640 piksel genişlikte taşınan sekmenin içindeki öneri veya yorum öğesi doğal olarak değiştiğinde seçili sekme görünür kalıyor; modül kapatılınca kopmuş eski öğe değil son doğal öğe geri taşınıyor. Kontrollü Chromium ve Firefox testleri.
- **Ertelenen canlı sohbet kaynağı:** Elle açma eşzamanlı sayfa verisi olayında korunuyor, geç gelen izleme kökü değişiminde eski sohbet geri alınıp yenisi izleniyor, durdurmada modülün gerçekleştirdiği daraltma geri alınıyor. Kontrollü Chromium ve Firefox motorlarında etkin sekmeli görünümle birlikte sınandı; canlı sohbet modülü iki manifestte de ve giriş noktasında da kayıtlı değil.

- **DeArrow marka bilgisi:** Başarılı temsili servis yazımı, aynı video için bekleyen eski sorguları içerik ve arka plan katmanlarında geçersiz kılıyor; durdurma ve yeniden başlatma eski sorguları kullanmıyor. Chromium ve Firefox doğal motorlarında mesajlar ve servis çağrıları temsiliydi; gerçek topluluk yazımı veya canlı kabul yapılmadı.
- **Yan yorum sütunu ve izleme alanı görünürlüğü:** Kontrollü doğal Chromium ve Firefox testlerinde depolama hatası, başarılı yeniden deneme, daha yeni harici ayar, gecikmeli başlangıcın iptali ve doğal yorum öğesinin değişmesi sınandı. Başarısız ayar düzeni değiştirmiyor; kapatma güncel doğal yorum öğesini geri taşıyor.
- **Tanılama:** Kontrollü doğal panellerde normal yoklama ile değiştirilmiş veya temizlenmiş yoklama ayrılıyor; ikincisinde sayılar ve gecikme sıfır değil bilinmiyor olarak gösteriliyor. Kopyalanan JSON raporla eşleşiyor. Bu düzenek gerçek CPU veya canlı YouTube performans ölçümü değildir.


<a id="advanced-panel-source-history"></a>

## Gelişmiş panel kaynak geçmişi

2026-12-06 tarihli kaynak envanteri 78 NOVA eklenti kaydını ve bağımlılıklarını sınıflandırdı. Bağımsız WebExtension modülleri, ortak NOVA çalışma zamanını kopyalamadan uygulanır; çakışan özellikler mevcut modüllerde birleştirilir. `comments-sort`, `channel-videos-count` ve `video-date-format` API anahtarı gerektirir. Oturum başlığı/proxy aktarımı veya erişim kısıtını aşma içeren işlevler varsayılan kapsama alınmaz. RYD yalnız salt okunur sayaç olarak eklendi. Tarihsel kaynak envanteri, 78 satırın tümü ve dev.23 performans düzeltmeleri [sürüm geçmişine sabitlenmiş kayıtta](https://github.com/efem360/YouTube-Master-Hub/blob/522393715622890e06b2816d5edfa0b45843beda436419e828edcea475ed59a7/docs/ADVANCED-PANEL-AUDIT.tr.md) korunur. Güncel doğrulama [kabul matrisinde](ACCEPTANCE.tr.md) tutulur.
