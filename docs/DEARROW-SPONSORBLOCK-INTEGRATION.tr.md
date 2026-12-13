# SponsorBlock ve DeArrow Kaynak İncelemesi / Master-Hub Eşleme

**Tarihsel temel:** 0.1.0-dev.30  
**Güncel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) ile birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılıdır. Bu belgedeki önceki denetim/araştırma tarihsel kayıttır; güncel işler [ROADMAP.tr.md](ROADMAP.tr.md) içinde tutulur.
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

## Dev.61 kaynak denetimi — güncel uygulama ve açık kapsam

**Denetim tabanı:** `dev61/dearrow-sponsorblock-parity` (Dev.60 üzerine yığılmış geliştirme dalı).

### Dev.61'de düzeltilen işlevsel kusurlar

- DeArrow MutationObserver kuyruğunda bekleyen animation frame sırasında gelen yeni DOM düğümleri artık kaybolmaz.
- Aynı video kimliğiyle yeniden kullanılan kartlarda başlık veya thumbnail elementi değiştiğinde eski kayıt temizlenir ve yeni element işlenir.
- DeArrow orijinal/topluluk seçimi video kimliğine göre saklanır; YouTube kartı yeniden mount edildiğinde tercih korunur.
- DeArrow düğmesi, tıklama anında kartın güncel title/image elementlerini kullanır.
- SponsorBlock tam-video (`full`) ve önemli an (`poi`) segmentleri eylem türüne özgü zaman aralığı kurallarıyla doğrulanır. `[0,0]` ve `[t,t]` geçerli kayıtları reddedilmez.
- SponsorBlock otomatik atlama, video süresi hazır değilken segmenti atlandı olarak işaretlemez.
- Oy ve kategori düzeltme kontrolleri, başarı işaretini yalnızca API isteği başarılı olduğunda gösterir.
- SponsorBlock gözlemcisi SPA geçişinde oynatıcı geç eklense de video öğesini bulur.
- Segment sorgusundaki UUID kısaltması kaldırılmıştır; tam UUID, oy isteğinin doğrulamasıyla korunur.

### Bu dalda zaten bulunan SponsorBlock işlevleri

Kategori profilleri (sponsor/tümü/özel), kategori bazında açma-kapama, renk ve opaklık, otomatik/manuel atlama, bildirim ve geri alma, zaman çizelgesi önizlemesi, mute segmentleri, klavye kısayolları, segment oylama ve kategori düzeltme oyu, temel segment gönderimi (skip/mute/full/poi/chapter) mevcuttur. Bunların canlı YouTube DOM'unda ve gerçek API yanıtlarıyla kabul testi ayrıca yapılmalıdır.

### Bu dalda zaten bulunan DeArrow işlevleri

İlk API sonucunun güven kontrolü, topluluk başlığı ve thumbnail uygulama, orijinale dönme, deterministik rastgele kare seçimi, SponsorBlock aralıklarından kaçınma, thumbnail cache yanıtı beklemedeyken yerel kare üretimini deneme, başlık/thumbnail önerisi gönderme ve casual vote akışı mevcuttur.

### Hâlâ uygulanmamış upstream parity işleri

Bu güncelleme, upstream SponsorBlock ve DeArrow projelerinin tüm seçeneklerinin birebir taşındığı anlamına gelmez. Kaynak denetiminde ayrı kapsam olarak kalan başlıca işler:

- SponsorBlock: mevcut yayımlanmış segmenti zaman aralığıyla düzenleme/geri çekme, kullanıcıya ait segmentleri listeleme ve yönetme, kanal bazlı skip profilleri ve gelişmiş skip rules.
- DeArrow: gönderilmiş başlık/thumbnail katkısını düzenleme veya geri çekme, kanal bazlı override/allow/deny profilleri ve upstream'in tüm sayfa yüzeylerine özel selector/lifecycle eşitliği.

Bu işler, API'nin ilgili uç noktaları ve kullanıcı arayüzü ayrıca tasarlanıp test edilmeden tamamlanmış sayılmaz. Dev.61'in kabul kriteri önce mevcut temel işlevlerin veri akışı ve SPA yaşam döngüsünde güvenilir çalışmasıdır; CI başarısı canlı YouTube testi yerine geçmez.


## Dev.62 — kart işleme hattı ve tanılama

- Branding, metadata ve SponsorBlock sorguları ayrı kuyruklara ayrıldı; her kuyruk kendi eşzamanlılık sınırına sahip.
- Kart işleme hattı altı eşzamanlı kartla çalışır ve görünür viewport kartlarına öncelik verir.
- Modül yaşam döngüsü nesli, eski ağ yanıtlarının yeniden açılmış modülün DOM'una yazmasını engeller.
- Branding başarısızlığı rastgele kare fallback'ini durdurmaz. Segment sorgusu zaman aşımında aday kare korunur.
- Video süresi için kart rozeti önceliklidir; global oynatıcı yalnızca aynı video kimliği doğrulandığında kaynak kabul edilir.
- Tarama tanılaması globalThis.YTMH.DeArrowDiagnostics.snapshot() ile alınır. Son 200 kartın durum ve neden kayıtları tutulur.
- tests/dev62-dearrow-pipeline.test.mjs 125 sentetik kart, eşzamanlılık sınırı, kuyruk temizliği ve tanılama nedenlerini doğrular.
- Canlı YouTube ana sayfasında 100+ kart testi henüz çalıştırılmış sayılmaz. Bu aşama gerçek tarayıcı kabulü olarak ayrıca yapılmalıdır.
