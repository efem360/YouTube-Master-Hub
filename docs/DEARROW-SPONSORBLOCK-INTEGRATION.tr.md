# SponsorBlock ve DeArrow Kaynak İncelemesi / Master-Hub Eşleme

**Tarihsel 29 Aralık 2026 doğrulama kaydı:** Dev.29 yerel adayında DeArrow görünür resim seçimi, gecikmeli yükleme, decoded cache, geçici branding hatası, başlık sahipliği ve ayar kaydı onayı gerçek kontrollü Chromium/Firefox düzeneklerinde doğrulandı. Gerçek YouTube kapağının aralıklı değişmemesi [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) ayrı açık saha sorunudur; kesin neden bilinmiyor. [#62](https://github.com/efem360/YouTube-Master-Hub/issues/62) doğrulanmış yerel ayar kaydı düzeltmesidir. SponsorBlock'un çalışan davranışı değiştirilmedi; gerçek oy/katkı yapılmadı. [Kabul matrisi](ACCEPTANCE.tr.md).

**Güncel dev.39 geliştirme adayı ([#111](https://github.com/efem360/YouTube-Master-Hub/issues/111), #29 madde 35):** kontrollü yaşam döngüsü düzeneğinde Üst Barı Gizle modülü stilini eski head'de bırakıyor, doğrudan kaldırma sonrası geri getirmiyor ve kapatmada ilgisiz aynı kimlikli stili kaldırabiliyordu. Mevcut opacity/hover/focus-within CSS birebir aynı. Document/html/head doğrudan childList gözlemi, head ve belge kökü değişimi, gecikmeli head, klon ve aynı işlem adımında kapatma koşullarında sahip olunan stili koruyor; ilgili kopyalar temizleniyor, yabancı stil kalıyor. İkinci tüm-belge alt ağaç gözlemi veya polling yok. Beş senaryo dev.38 üzerinde başarısız, adayda başarılı; 557/557 otomatik test, kaynak kontrolü ve iki derleme geçti. Bu kontrollü stil kimliği/kapatma kanıtıdır; gerçek CSS motoru, fiziksel klavye, dar ekran veya canlı kabul değildir. Diğer modüller, DeArrow, SponsorBlock, arka plan ve ayarlar değişmedi. Hosted CI ve gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.38 geliştirme kaydı ([#110](https://github.com/efem360/YouTube-Master-Hub/issues/110)):** DeArrow rastgele kapak yordamı aynı video/mevcut süre anahtarı için eşzamanlı iki segment sorgusu gönderiyordu. Biri başarılı diğeri sentetik 503 yanıtında aynı 50 saniyelik aday için 20,5 ve 50 saniye gibi farklı sonuçlar oluştu. Bekleyen ortak okuma artık tek yanıt kullanıyor (ikisi de 20,5 saniye), başarılı boş/dolu aralıkları önbellekte tutuyor, hatayı yeniden denenebilir bırakıyor ve ayrılmış eski kuyruk işini göndermiyor. Geç eski yanıt güncel önbelleğe yazamaz; çalışan slot mevcut yanıtına kadar tutulur. Tekil başarılı isteklerde mevcut süre anahtarı, kategoriler, seçim, önbellek, kuyruk sınırı, arka plan ve SponsorBlock davranışı aynı. Beş kontrollü testin dördü dev.37 üzerinde başarısız; farklı anahtar ayrımı dahil beşi adayda geçti. Kaynak kontrolü, 552/552 yerel test ve iki derleme geçti. Harici sorgu, gerçek hesap, oynatma, oy veya yeni gerçek tarayıcı testi yok. #61 saha nedeni kanıtlanmadı; [Dev.38 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52798437512) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.37 geliştirme kaydı ([#108](https://github.com/efem360/YouTube-Master-Hub/issues/108)):** aynı URL içindeki dış uygulama kökü değişimi, kontrollü DOM olaylarında yeni tarama ve doğal görsel yükleme dinleyicisinin taşınmasını tetiklemiyordu. Ebeveyn zincirindeki yalnız doğrudan childList gözlemi mevcut kapsamı yeniden bağlıyor, gecikmeli app/body bağlanmasını sağlıyor ve eski kök boşaltılmış olsa bile ayrılmış kart sahipliğini geri alıyor. Aynı kökün ve bağlı kartın taşınması geçerli sahipliği koruyor. İkinci tüm-belge alt ağaç gözlemcisi veya polling yok; kapatmada iki kapsam ve yükleme dinleyicisi ayrılır. Beş yeni deterministik regresyon dev.36 üzerinde başarısız, adayda başarılı; 547/547 otomatik test, kaynak kontrolü ve iki derleme geçti. Mevcut test düzeneklerine tarayıcı gözlemci yeteneği eklendi, doğrulama koşulları değişmedi. SponsorBlock, arka plan, kuyruk ve başlık/küçük resim seçimi aynı. Yeni gerçek tarayıcı/canlı servis doğrulaması yapılmadı; #61 saha nedeni kanıtlanmadı. [Dev.37 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52669978340) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.36 geliştirme kaydı ([#107](https://github.com/efem360/YouTube-Master-Hub/issues/107)):** ağsız, kontrollü DOM olay düzeneğinde geçerli küçük resim yanıtına ne `load` ne `error` olayı geldiğinde sahip olunan bekleyen blob, iki dinleyici ve yükleme durumu sonuçlanmıyordu. 10 saniyelik görsel çözülme sınırı istenen görselin gerçekten görüntülenmesini kontrol ediyor; değilse mevcut hata/yeniden deneme akışı özgün kapağı geri getiriyor ve kaynakları temizliyor. Başarılı yükleme, hazır önbellek ve iptal süreyi temizliyor; bütün sessiz denemeler bittiğinde özgün görsel, bekleyen timer/blob veya yükleme durumu olmadan kalıyor. Üç davranış regresyonu, 542/542 otomatik test ve iki derleme geçti. Mevcut istek sınırı, yeniden deneme süreleri, kayıtlı ayarlar ve SponsorBlock değişmedi. Bu düzeltme için yeni gerçek tarayıcı/canlı servis doğrulaması yapılmadı; olay eksikliği düzeneği #61 saha nedeninin kanıtı değildir. [Dev.36 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52661713957) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.35 geliştirme kaydı ([#106](https://github.com/efem360/YouTube-Master-Hub/issues/106), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #19 taslağından yalnız ölçülebilir yararlı küçük resim istek sınırı düzeltmesi alındı. 125 sentetik kart (120 farklı video kimliği) ile gerçek Chromium 159 ve Firefox 162 localhost düzeneğinde başlık sorguları tekilleştirildi ve en fazla 3 çalıştı; küçük resim yanıtlarının 125'i aynı anda bekliyordu. Ayrı kuyruk artık içerik modülü örneği başına 3 küçük resim iletisine izin veriyor; başlık/segment okumalarından bağımsızdır. Açık kullanıcı seçimini, ardından kuyruğa alınırken görünür kartları, aynı öncelikte geliş sırasını kullanır; başlamış iş kesilmez. İptal edilen/eski sahiplerin bekleyen işleri gönderilmeden kaldırılır veya atlanır; çalışan slot mevcut yanıt/zaman aşımına kadar tutulur. İki gerçek tarayıcıda en fazla 3 ve başlık tekilleştirme korundu. Erken kapatmada yalnız 3 istek başladı, bekleyen 122 gönderilmeden iptal edildi. Ayrı tam boşaltmada 125/125 görsel çözümlendi, elle seçilen bekleyen kart sonraki sırayı aldı, dört sentetik özgün/topluluk düğme geçişi ek istek olmadan önbellekteki görseli kullandı; kapatmada 125 doğal görsel geldi, kontrol ve sahiplik işareti kalmadı. Dört yeni kuyruk testi ve mevcut yaşam döngüsü kontrolleri başarılı; 539/539 test ve iki derleme geçti. SponsorBlock, arka plan aktarımı, yeniden deneme süreleri ve kayıtlı tercihler aynı. Harici trafik, hesap veya gerçek YouTube içeriği yok. Bu modül örneği başına korumadır; sekmeler arası küresel sınır veya #61 gerçek saha nedeninin çözümü iddia edilmez. [Dev.35 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52647075511) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Eski taslak değerlendirmesi (#101):** beş inceleme maddesi değerlendirildi; bu tam canlı kabul anlamına gelmez. #103, #104, #105 ve #106 dar kapsamlı düzeltmeleri geliştirme serisinde. Eski #20'nin kart başına tanı sayacı/sıfırlama/kopyalama özelliği doğrulanmış hata veya bu iş için gerekli bulunmadı. Mevcut genel panel tanı ve kopyalama işlevi korunuyor; video kimliği toplama, telemetri veya otomatik paylaşım eklenmedi. Eski dallar tarihsel kayıt olarak korunur; geniş eski zamanlayıcı, metadata isteği veya gizli medya üretimi taşınmadı.

**Dev.34 geliştirme kaydı ([#105](https://github.com/efem360/YouTube-Master-Hub/issues/105), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #17/#18 taslaklarından yalnız yararlı katkı yanıtı bildirimi düzeltmesi alındı; çalışan otomatik/manuel atlama, ses kapatma, geri alma, zamanlama, segment işleme ve arka plan aktarımı değiştirilmedi. Gerçek Chromium 159 ve Firefox 162 kontrollü localhost testlerinde olumlu oy/kategori düğmeleri yanıt beklerken ve sentetik HTTP 503 reddinden sonra yanlış başarı işareti gösteriyordu. Ayrılan bildirimin gecikmiş kimlik işlemi sonraki videonun kimliğini kullanabiliyor, gecikmiş başarı yeni bildirimin yerine geçebiliyordu. Düzeltme onay gelene kadar bekleme durumunu, hatada düğme etiketini ve yeniden denemeyi koruyor; bildirimin video kimliğini yakalıyor ve eski istek/onayı engelliyor. Kontrollü gerçek tarayıcı testlerinde reddedilen/başarılı yanıtlar, aynı bekleyen düğmede tek istek, eski kimlikte sıfır istek ve yeni bildirimin korunması doğrulandı. Dört yeni davranış testi geçti; önceki kategori bağlantısı kontrolü onaylı işleyiciye uyumlandı. Kesin yerel aday 535/535 otomatik test ve iki derlemeyi geçti. Yalnız bildirim ve onay işlevleri değişti; diğer SponsorBlock mantığı ve arka plan dosyası birebir aynı. Gerçek oy, hesap, oynatma veya harici servis isteği yapılmadı. Eski otomatik yeniden atlama değişikliği bilerek taşınmadı; mevcut çalışan atlama/ses kapatma/geri alma korundu. [Dev.34 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068) geçti; gerçek kurulum ayrı. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 madde ve [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açık.

**Dev.33 geliştirme kaydı ([#104](https://github.com/efem360/YouTube-Master-Hub/issues/104), [eski taslak incelemesi #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** eski #16 taslağından yalnız yararlı sıralama düzeltmesi alındı. DeArrow'un [resmî küçük resim seçimi](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L57-L75) ve [başlık seçimi](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L156-L162) sıralamanın ilk kaydını değerlendirir. Sentetik kontrollü yanıtta kilitsiz eksi oylu ilk kayıt ile daha alttaki artı oylu kayıt bulunduğunda eski davranış, özgün görsel tercihi açıkken bile alttaki başlık ve zaman damgasını seçiyordu. Düzeltme mevcut güven kuralıyla yalnız ilk kaydı değerlendiriyor; kilitli ve geçerli ilk kaydı, özgün seçimleri, sıfır zaman damgasını ve ayarlı rastgele fallback'i koruyor. Gerçek Chromium 159 ve Firefox 162 sentetik localhost tam modül testlerinde önce alttaki başlık, mavi görsel, kontrol ve 42 zaman damgası görüldü; düzeltmeden sonra reddedilen kart özgün başlık yapısını ve kırmızı görseli korudu, işaret/kontrol veya küçük resim isteği oluşmadı. Kilitli ve geçerli ilk kayıtlar birebir başlık/görselle çalıştı; geçiş ve kapatma özgün değerleri geri getirdi. Rastgele fallback dahil üç yeni test, 531/531 otomatik test ve iki derleme geçti. Eski taslaktaki gizli medya/canvas üretimi, ek oynatıcı metadata istekleri ve başlık biçimlendirme taşınmadı; bunlar doğrulanmış hata değil, düzeltme kapsamının dışındaki isteğe bağlı özelliklerdir. Canlı servis örneği, hesap, oy, oynatma veya SponsorBlock değişikliği yok. [Dev.33 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800) geçti; gerçek kurulum ayrı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi açık.

**Dev.32 notu:** #103 yalnız mevcut reklam yanıtı okuyucularının tutarlılığını ele alır; DeArrow ve SponsorBlock işlevsel kaynakları dev.31 ile birebir aynıdır. [Geliştirme kaydı](DEVELOPMENT.tr.md).

**Dev.31 geliştirme kaydı ([#95](https://github.com/efem360/YouTube-Master-Hub/issues/95)):** gerçek kontrollü Chromium 158 ve Firefox 162 motorlarında aynı videonun görünür kapağı kopyalandığında fiziksel geçişin yalnız ayrılan görseli geri yüklediği, güncel görünür kapağın topluluk piksellerinde kaldığı yeniden üretildi. Dar kapsamlı aday, geçiş ve kapatmadan önce aynı videonun güncel görünür görselini devralıyor; özgün `src`/`srcset` değerlerini koruyor, ayrılan görselin gecikmiş yanıtını reddediyor ve eski sahiplik işaretlerini temizliyor. Geliştirici ve bağımsız gerçek kontrollü piksel testleri aynı video geçişi, değiştirme, gecikmiş yanıt ve kapatmada başarılı oldu; izole işlevsel aday 521/521 otomatik test ve iki tarayıcı derlemesini geçti. Ayrı bir farklı video kontrollü senaryosunda hem dev.30 tabanı hem bu aday yaklaşık 2,18 saniye sonra yeni mor görsel gelmeden önce geçici mavi gösterdi; bu davranışın düzeldiği iddia edilmez. Birleşik yerel dev.31 kaynağı manifest/kaynak kontrolünü, 521/521 otomatik testi ve iki tarayıcı derlemesini geçti; gerçek Firefox 162 geçici değiştirme/temiz kurulum geçti; kullanıcı odaklı belge birleştirmesinde [PR #96 CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) geçti. Yayımlanmış dev.30 etiketi/paketleri değişmez; gerçek YouTube kapağı #61 ve #29'un 35 canlı kabul maddesi açık.

**Dev.31 kısmi canlı DeArrow doğrulaması (30 Aralık 2026):** Firefox 162.0.2 oturumsuz herkese açık YouTube aramasında resmî DeArrow demo videosu QjjpDhHh_QI için çözümlenmiş görünür topluluk görseli bulundu. Başlık/kapak değiştirme açık ve katkı kapalıyken aynı kartta dört fiziksel fare tıklaması topluluk → özgün → topluluk → özgün → topluluk geçişini sağladı. Tekrarlanan topluluk ve özgün piksel örnekleri kendi önceki örnekleriyle eşleşti; özgün doğal URL ve önbellekteki topluluk blob'u korundu. İlk kapatma doğrulaması ayrılan tarayıcı öğesi referansı hatasına takıldı. 30 Aralık'taki ayrı gerçek Firefox çalışmasında aynı görünür 500×280 kart fiziksel tıklamalarla topluluk → özgün → topluluk geçişini sağladı; topluluk görseli 1280×720, özgün görsel 720×404 çözümlendi. Modül kapatılıp güncel doğal görsel yeniden seçildiğinde özgün URL ve özgün piksel özeti birebir geri geldi; kontrol ve original/applied sahiplik işaretleri kalmadı. Hesap, oynatma, oy veya katkı işlemi yapılmadı. Canlı Chrome, diğer yüzeyler, tekrar kapsamı ve aralıklı saha sorunu açık.

**30 Aralık 2026 yayın sonrası:** [dev.30 GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı, #62–92 dar kapsamlı düzeltmeler tamamlandı. #61 gerçek DeArrow kapak sorunu ve #29 canlı kabul açık, Mozilla Firefox 0.1.2 (sürüm kaydı 6950611) herkese açık: [resmî mağaza](https://addons.mozilla.org/addon/youtube-master-hub/), [herkese açık API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) ve doğrulanan [imzalı XPI indirmesi](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). [Güncel kabul](ACCEPTANCE.tr.md).

**Tarihsel temel:** 0.1.0-dev.30  
**Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) ile birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılıdır. Bu belgedeki önceki denetim/araştırma tarihsel kayıttır; güncel işler [ROADMAP.tr.md](ROADMAP.tr.md) içinde tutulur.
**Sürüm hareketleri:** [CHANGELOG.tr.md](../CHANGELOG.tr.md).  
**Kaynaklar:** https://github.com/ajayyy/SponsorBlock, https://github.com/ajayyy/DeArrow, https://github.com/ajayyy/maze-utils

Bu belge dev.30 kaynak incelemesini tarihsel kayıt olarak korur. dev.29–dev.40 arasındaki sonraki SponsorBlock/DeArrow düzeltmeleri bu kaydı silmez; [CHANGELOG.tr.md](../CHANGELOG.tr.md) ayrı izlenir.

## İnceleme kapsamı ve sınır

Bu incelemede iki upstream projenin Master-Hub entegrasyonunu belirleyen veri akışları, kimlik üretimi, API çağrıları, başlık/küçük resim değiştirme, segment işleme, atlama bildirimi, geri alma ve oy/katkı uçları incelendi. İncelenen temel kaynak dosyaları:

- SponsorBlock: src/types.ts, src/utils/segmentData.ts, src/utils/pageUtils.ts, src/background.ts, src/content.ts, src/config.ts, src/components/SkipNoticeComponent.tsx, src/render/SkipNotice.tsx, src/components/SponsorTimeEditComponent.tsx.
- DeArrow: src/dataFetching.ts, src/videoBranding/videoBranding.ts, src/thumbnails/thumbnailRenderer.ts, src/titles/titleRenderer.ts, src/config/config.ts, src/options.ts, src/submission/submitButton.tsx, src/submission/SubmissionComponent.tsx.
- Ortak kimlik altyapısı: maze-utils/src/hash.ts, maze-utils/src/setup.ts.

Bu, upstream depolarındaki her arayüz bileşeninin, çeviri dosyasının, testin ve bütün platform adaptörlerinin satır satır denetimi değildir. Aşağıdaki kapsam, Master-Hub'ın YouTube Chrome/Firefox WebExtension mimarisine alınan ilgili davranışların ve henüz taşınmayan özelliklerin açık dökümüdür. Tam upstream özellik eşitliği iddia edilmemektedir.

## SponsorBlock — upstream davranış haritası

### Veri sorgulama ve mahremiyet

Upstream segmentData.ts, video kimliğinin tek SHA-256 turundan ilk beş hex karakteri alarak /api/skipSegments/<hash-prefix> uç noktasını kullanır. İstek; kategori listesini, action type listesini ve UUID kısaltma tercihini taşır. Master-Hub dev.29 sorguyu aynı hash-prefix modeline taşıdı. İçerik betiği API'ye doğrudan erişmez; YouTube kaynaklı mesajı arka plan betiği doğrular ve kimlik bilgisi göndermeden isteği yapar.

### Segment/action modeli

Upstream veri modeli yalnızca skip değildir. skip, mute, chapter, full ve poi action type'ları vardır. Kategori desteği de kategoriye göre değişir. Örneğin sponsor/self-promo skip, mute ve full-video davranışlarını; interaction/intro/outro/preview/hook/filler skip ve mute davranışlarını; POI ve chapter ise kendi action type'larını kullanır.

Master-Hub dev.30 skip ve mute action type'larını uygular; kategori seçimi tek tek açılıp kapatılabilir. Sponsor-only veya skip destekli kategoriler seçilebilir: sponsor, self-promo, interaction, intro, outro, preview, hook, filler ve music_offtopic. Mute, full-video, POI ve chapter davranışları bu sürümde uygulanmış değildir.

### Bildirim, geri alma ve manuel atlama

Upstream SkipNotice bileşenleri atlama bildirimi, segmenti geri alma/yeniden atlama ve oy verme eylemlerini birlikte ele alır. Master-Hub dev.30 otomatik atlama ve manuel Atla düğmesini destekler. Otomatik atlamadan sonra 5 saniyelik Geri al eylemi sunulur. Segment bildiriminde olumlu/olumsuz oy düğmeleri vardır; oy isteği SponsorBlock API'sine uzantı arka planından, yerel servis kimliğiyle gönderilir. Bu bildirimler uzantı tarafından oluşturulur; SponsorBlock'un React bileşenleri kopyalanmamıştır.

### Henüz taşınmayan SponsorBlock işlevleri

- Kategori değiştirme oyu ve oy sonrası upstream bildirim/istatistik akışının tam eşleştirilmesi.
- Var olan segmentin zaman aralığını düzenleme/geri çekme, gelişmiş zaman düzenleyici ve tam upstream gönderim izin akışı. Basit başlangıç/bitiş işaretleme, full/POI/chapter segment üretimi ve POST /api/skipSegments gönderimi dev.30'a eklendi.
- Mute, full-video, POI ve chapter action type'larının tam upstream davranışı; temel mute/skip ve full/POI/chapter segment alımı, zaman çizelgesi işaretleri ve basit gönderim dev.30'a eklendi.
- Yerel segmentler, downvote listesi ve UUID tamlığına bağlı segment yönetimi.
- Kategori başına ayrı davranış profilleri, kanal bazlı skip profiles ve gelişmiş skip rules.
- Bildirim görünümü, klavye kısayolları, otomatik/manuel davranışın tüm upstream seçenekleri.

Bu işlevler varmış gibi gösterilmez; sonraki parity çalışmasının açık listesidir.

## DeArrow — upstream davranış haritası

### Branding sorgusu

Upstream DeArrow, video kimliğini bir SHA-256 turuyla hash'leyip hash öneki üzerinden /api/branding/<prefix>?fetchAll=true sorgusu yapar. Yanıtta başlıklar, küçük resimler, randomTime, videoDuration ve casual vote verileri bulunur. Master-Hub arka planı bu endpoint'i çağırır, yanıtı video kimliğine göre ayrıştırır ve kısa süreli cache uygular.

### Başlık/küçük resim ve orijinale dönme

Upstream title renderer ve thumbnail renderer; farklı YouTube yüzeyleri için ayrı selector, lifecycle, cache, render kuyruğu ve orijinale dönme kontrolü uygular. Master-Hub dev.30, yaygın video kartlarında ve watch metadata alanında kabul edilmiş topluluk başlığını/küçük resmini uygular; her değişen kartta başlığın hemen yanındaki ↺ düğmesiyle orijinal değerleri geri getirir. Rastgele zaman damgası fallback'i, SponsorBlock skip segment verisi alınabildiğinde bu aralıkların dışından seçim yapar. Küçük resim sunucusu /api/v1/getThumbnail?videoID=...&time=... uç noktası kullanılır. Başlık ve küçük resim bağımsız ayarlardır; küçük resim gönderisi yoksa rastgele zaman damgası fallback'i açılıp kapatılabilir.

### Henüz taşınmayan DeArrow işlevleri

- Başlık/küçük resim katkısı gönderme, düzenleme ve geri çekme.
- Başlık/küçük resim oylama ve casual voting.
- Tam kanal override profilleri, kanal allow/deny listeleri ve kapsamlı başlık biçimlendirme seçenekleri.
- Thumbnail cache sunucusunun yerel render kuyruğu, thumbnail pre-render/cache yönetimi ve live-video özel davranışları.
- DeArrow popup/options sayfalarının tamamı, katkı geçmişi ve kullanıcı uyarı/itiraz akışları.
- Upstream'in bütün YouTube sayfa türleri (endcards, notifications, embeds, channel trailers, autoplay, miniplayer vb.) için özel selector/lifecycle davranışları.

## Ortak kullanıcı kimliği

Upstream maze-utils generateUserID() ile 36 karakterlik yerel rastgele kimlik oluşturur. getHash() varsayılan olarak 5000 SHA-256 turu uygular; bu sonuç Public User ID'dir. Yerel kimlik özel veridir, Public User ID ise servislerde kullanıcıyı tanımlayan herkese açık hash'tir.

Master-Hub bu modeli src/shared/service-identity.js içinde servis bazında ayrı tutar. SponsorBlock ve DeArrow için her servisin kendi yerel kimliğinden türetilen Public User ID gösterilir. Diğer sekmesinde:
- İki servisin Public User ID'si görüntülenir ve kopyalanır.
- Yerel kimlik gizli alan üzerinden içe aktarılabilir/değiştirilebilir.
- Yeni yerel kimlik üretilebilir.
- Kimlik yenilemenin eski katkıları yeni kimliğe taşımayacağı uyarılır.

Public User ID hash olduğu için doğrudan elle düzenlenemez. Kimliği değiştirmek, kaynak yerel kimliği değiştirmek anlamına gelir. dev.29'daki salt-okunur DeArrow ve SponsorBlock segment sorguları kullanıcı kimliğini API'ye göndermez; kimlik alanları katkı/oylama parity'si için hazırdır, henüz vote/submit uçlarına bağlanmış değildir.

## Performans ve güvenlik kararları

- API çağrıları içerik betiğinden değil uzantı arka planından yapılır.
- YouTube sender origin ve 11 karakterli video ID doğrulanır; kimlik bilgisi gönderilmez ve zaman aşımı uygulanır.
- SponsorBlock video hash öneki kullanır; segment yanıtı 10 dakika önbelleğe alınır.
- DeArrow sorguları aynı video için in-flight istekleri birleştirir, 30 dakika cache uygular ve cache boyutunu sınırlar.
- DeArrow DOM gözlemcisi eklenen alt ağaçları işler; her mutation'da tüm sayfayı taramaz.
- Shorts ilerleme göstergesi için sürekli interval veya sabit HUD kullanılmaz; video timeupdate olayları ve sınırlı DOM yazımı kullanılır.
- 5000 turluk Public User ID hash'i içerik betiğinin ana iş parçacığını meşgul etmemesi için uzantı arka planında hesaplanır; sonuç yerel depoda kimlik ile eşleştirilerek cache edilir. Arka plan tarafında da sınırlı bellek cache'i bulunur.
- Bu optimizasyonlar kod düzeyindedir. Chrome Performance trace, CPU/Long Task ve heap ölçümü henüz kaydedilmemiştir; gerçek performans kazanımı ölçülmüş gibi sunulmaz.

## Shorts Remix ve yüzde kontrolü

Önceki uygulama yüzde göstergesini Remix düğmesinin içindeki .ytSpecTouchFeedbackShapeStroke alanına bağlamıştı. YouTube DOM'unda Remix kontrolü bulunamayınca gösterge de kaldırılıyordu. dev.29 yaklaşımı, Remix kontrolünü label/tooltip ve yakın button wrapper'larından bulur; mevcut kontrolü aynı DOM yuvasında klonlanmış, devre dışı ve pointer-events kapalı bir yüzde kontrolüyle değiştirir. Böylece Remix işlevi kaldırılır, yüzde aynı konumda kalır ve kullanıcı tıklaması almaz. Shorts modülü kapatıldığında orijinal Remix kontrolü geri yüklenir.

Canlı YouTube ekranında bu DOM değişiminin Chrome ve Firefox üzerinde görsel kabul testi henüz yapılmadı. Regresyon testleri kaynak kod yapısını ve lifecycle temizliğini denetler; YouTube'un güncel DOM'unda hedefin gerçekten bulunduğunu tek başına kanıtlamaz.


## Lisans notu

SponsorBlock ve DeArrow upstream depoları GPL-3.0 lisansını kullanır. dev.29 uygulaması upstream kaynak dosyalarını birebir kopyalamaz; API sözleşmeleri, veri modeli ve gözlemlenen davranışlar WebExtension mimarisine özgün biçimde uyarlanmıştır. İleride upstream kaynak kodundan doğrudan modül taşınırsa GPL-3.0 yükümlülükleri ve Master-Hub deposunun dağıtım lisansı ayrıca değerlendirilmelidir.


## dev.30 güncelleme notu

Dev.30'da SponsorBlock zaman çizelgesi önizlemesi, kategori başına renk/opaklık ve atlama ayarları, mute, olumlu/olumsuz segment oyu ve temel segment gönderme eklendi. DeArrow random thumbnail fallback'i SponsorBlock skip segmentlerini dikkate alır. Bu eklemeler tam upstream özellik eşitliği anlamına gelmez; yukarıdaki açık maddeler hâlâ tamamlanmamıştır.
