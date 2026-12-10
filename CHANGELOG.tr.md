## 0.1.0-dev.45 — YouTube Redux 3.12.0 entegrasyonu

- MIT lisanslı YouTube Redux 3.12.0 motoru Master Hub'a bağımsız `youtube-redux` modülü olarak eklendi.
- Özgün Redux ayarları modül menüsünde 78 seçenek olarak sunulur; yapılandırma Master Hub yerel eklenti depolamasında tutulur.
- Redux logo, favicon, beğeni simgesi ve oynatıcı yeniden boyutlandırma kaynakları vendored olarak eklendi.
- Ayar değişikliği ve modül kapatma, upstream motorun temizleme API'si bulunmadığından YouTube sekmesini yeniler.
- Harici Return YouTube Dislike uyumluluğu varsayılan kapalıdır; Master Hub'ın ayrı beğenmeme modülüyle etkileşim önlenir.
- Entegrasyon Chrome/Firefox manifestlerine kaydedildi. Otomatik test ve canlı YouTube kabulü bu dalda ayrıca doğrulanmalıdır.

## 0.1.0-dev.44 — Firefox araç çubuğu ikon yolu düzeltmesi

- `action.setIcon()` için dinamik ikon yolları `/icons/...` biçiminde eklenti köküne sabitlendi. Firefox'ta `src/background.js` içinden verilen göreli `icons/...` yolu `/src/icons/...` olarak çözümlenebildiğinden dosya bulunamıyor ve `Failed to fetch` hatası üretiyordu.
- Çoklu çözünürlüklü ikon haritası ve 16 px yedek ikon aynı kök mutlak yol kuralını kullanır. Böylece yedek yolun da aynı hatayı vermesi önlenir.
- Otomatik test, dinamik ikon yollarının kök dizine sabitlendiğini doğrular.
- Canlı Firefox/Chrome araç çubuğu kabul testi bu kod değişikliğinden sonra henüz yapılmadı; CI sonucu gerçek tarayıcı testinin yerine geçmez.

## 0.1.0-dev.43 — araç çubuğu, kalıcı sürüm işaretleri ve ölçümlü tanılama

- Araç çubuğu ve panel-durum dinleyicileri background başlangıcında diğer alt sistemlerden önce kaydedilir. Araç çubuğu tıklaması artık içerik betiğinin hazır olmasını bekleyen onaylı mesaj kullanır; panel henüz oluşturulmadıysa tıklama sıraya alınır. Mesaj yanıtı alınamazsa sekmeye özel token ile storage olayı üzerinden ikinci teslim yolu denenir; diğer YouTube sekmeleri etkilenmez.
- Sekme ikonları çoklu çözünürlüklü dosya haritasıyla güncellenir; tarayıcı haritayı reddederse 16 px tek dosya yedeği kullanılır. İkon güncelleme hataları sessizce yutulmaz.
- Sabitlenen modül kaydında Türkçe bağlam-geçersizleşme mesajı doğru tanınır. Kalıcı kayıt yapılamazsa konsola sahte hata basmak yerine panelde yenileme uyarısı gösterilir.
- Tanılama raporunun kullanıcı tıklamasıyla panoya kopyalanabilmesi için Chrome ve Firefox manifestlerine `clipboardWrite` izni eklendi.
- Kırmızı özellik işaretleri artık yedek içe aktarma durumuna bağlı değildir. Yalnızca modül/ayarın `introducedInVersion` veya `highlightedInVersion` değeri mevcut sürümle eşleşirse görünür; panel kapatılıp açıldığında silinmez. Eski yedeklerin işaretleri bu sürüm duyurusunu değiştirmez.
- Performans ölçümü Diğer sekmesinde Ortak API Anahtarı gibi ayrı, açılır-kapanır bir başlığa taşındı.
- Tanılama 10 saniyelik örnekleme raporu üretir: sıfırlanan timer gecikmesi örnekleri, kare aralıkları, en uzun beş long-task, başlangıç/bitiş/tepe JS heap örnekleri, eklenti dünyasındaki MutationObserver sayaçları ve sekmeler arası ayar senkronizasyonu. Rapor JSON olarak kopyalanabilir.
- GitHub Actions CI #48609973811; statik kontrol, tüm Node testleri, Chrome/Firefox derlemeleri ve artifact yüklemelerini geçti. Canlı tarayıcı kabulü ayrıca gerekir.
- Genel CPU yüzdesi ve YouTube sayfa dünyasının MutationObserver sayısı tarayıcı API'leriyle güvenilir biçimde alınamadığından raporlanmaz; kapsam sınırlamaları rapora dahil edilir.

## 0.1.0-dev.42 — toolbar, yedek farkları ve performans tanılaması

- Araç çubuğu durumu sekme URL'sine göre ayrıştırıldı. Eklentinin içerik betiğinin çalışmadığı sayfalarda pasif ikon gösterilir; gezinmede önceki belgenin görünürlük durumu sıfırlanır.
- Yedek içe aktarımı dışında sürüm yükseltmesi artık fark rozeti üretmez. Kırmızı işaret yalnızca `introducedInVersion` değeri yedek sürümünden yeni olan ayarlara uygulanır; modül kartlarında fark işareti gösterilmez.
- Hızlı Erişim, Ortak API Anahtarı ve yedek kontrolleri yalnızca Diğer sekmesindeki içerikte tutulur.
- Diğer sekmesine isteğe bağlı tanılama eklendi: açık YouTube sekmelerinde `storage.onChanged` olayından modül ayarlarının uygulanmasına kadar geçen süre örneklenir; aktif MutationObserver sayısı, DOMMutationBus abonelikleri, uzun görev ölçümleri ve tarayıcı destekliyorsa JS heap bilgisi gösterilir.
- Uzun görev oranı CPU yüzdesi olarak sunulmaz. `performance.memory` desteklenmeyen tarayıcılarda bellek ölçümü açıkça kullanılamaz olarak gösterilir.
- GitHub Actions CI #48604109502; statik kontrol, tüm Node testleri, Chrome/Firefox derlemeleri ve artifact yüklemelerini geçti. Canlı Chrome/Firefox kabulü ayrıca gerekir.

## 0.1.0-dev.41 — Anti-Translate / özgün içeriği koruma

- `anti-translate` modülü eklendi. Başlık, açıklama, video bölümleri, küçük resim ve ses/otomatik dublaj için beş bağımsız seçenek bulunur; modül ve seçenekler varsayılan olarak kapalıdır.
- Özgün başlık/açıklama/küçük resim/bölüm verileri YouTube oynatıcı yanıtındaki `videoDetails` alanından okunur. Özgün veri bulunamazsa tahmin yapılmaz.
- Upstream karşılaştırması sonrası ses seçimi iyileştirildi: doğrudan ve iç içe/non-enumerable track tanımları çözülür; tekil üst düzey işaret gerçek varsayılan kanalı belirliyorsa ters `isDefault` işaretleri düzeltilir; otomatik dublaj olmayan kanal tercih edilir ve `setAudioTrack` metoduna tam kanal nesnesi gönderilir.
- Shorts oynatıcısı, video başına ses durumu, eski asenkron işlemleri engelleyen generation kontrolü eklendi. Önceki kanal yalnızca mevcut kanal hâlâ modülün seçtiği kanalsa geri yüklenir.
- Tekil seçenek geri yüklemesi, responsive küçük resim nitelikleri ve izleme/Shorts köküyle sınırlı observer korunur. Tüm seçenekler kapalıyken observer kurulmaz.
- Ters işaretler, iç içe tanımlar, placeholder, dublajsız fallback ve Shorts entegrasyonu için regresyon testleri eklendi.
- CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) `npm run check`, 206/206 test, Chrome/Firefox derlemeleri ve iki artifact yüklemesini geçti. Canlı YouTube kabulü bekliyor; bu kararlı sürüm değildir.
- Ses kanalı çözümleyicisi, MIT lisanslı YouTube-Enhancer projesinin parsing/varsayılan işaret yaklaşımından uyarlanmıştır; atıf ve lisans bildirimi `docs/GITHUB-FEATURE-RESEARCH.tr.md` içinde kayıtlıdır. Anti-Translate özgün girdisi ve bağımsız Tampermonkey karşılığı kaynak arşivinde hâlâ yoktur.

## 0.1.0-dev.34 — panel açıklığı ve abonelik kontrollerinin geri getirilmesi

- Modül kategorileri varsayılan kapalı duruma alındı; panel genişliği artırıldı ve ayar/kategori açıklamaları geliştirildi. Abonelik Ayarları etiketi ve işlem kontrolleri görünür biçimde geri getirildi.
- SponsorBlock kontrollerinin tipografisi ve açıklamaları iyileştirildi. Ayar açıklamalarının yalnızca fare üzerine gelme olayına bağlı olması kaldırıldı; bilgiler panelin içerik üreticisi bilgi alanından sunulur.
- Çalışma zamanı ve servis user-agent sürüm tanımlayıcıları dev.34 ile eşitlendi. Bu sürüm ağırlıklı olarak panel kullanılabilirliği ve tutarlılık düzeltmesidir.

## 0.1.0-dev.33 — kompakt modül kontrolleri ve katkı akışlarının onarımı

- Kompakt, AI tarzı modül kontrol kartları eklendi. Abonelik Ayarları kategorisi varsayılan açık bırakıldı; kategori düğmeleri üç sütunlu daha sıkı bir düzene geçirildi.
- SponsorBlock ve DeArrow katkı araçları ayar alanına satır içi taşındı. Açıklamalar netleştirildi; başlangıç işaretlenmeden bitiş işaretinin gönderilmesi engellendi.
- DeArrow küçük resim üretim parametreleri eklendi; SponsorBlock gönderim doğrulaması ortak kategori listesini kullanacak şekilde güncellendi. Servis user-agent sürümleri eşitlendi.

---

## 0.1.0-dev.35 — isteğe bağlı reklam koruması ve panel/performans düzenlemeleri

- İsteğe bağlı reklam koruması, hedefli player/get_watch/resolve_url/Shorts yanıt filtreleme ve koşullu DNR kancaları eklendi. Modül kapalıyken ağ kancaları başlatılmaz.
- SponsorBlock/DeArrow ayar açıklamaları, abonelik kartı/işlem düzeni, Katıl rozeti seçicileri ve kompakt panel düzeni geliştirildi.
- Genel medya akışı engellenmez; tüm reklamları engelleme garantisi yoktur. CI başarısı canlı reklam kabulü değildir.

---

## 0.1.0-dev.40 — kullanıcı testlerinden gelen reklam ve DeArrow düzeltmeleri

- DeArrow thumbnail API yanıtı artık doğrudan `img.src` olarak kullanılmıyor. Cache sunucusunun HTTP 204 (henüz hazır değil / üretim kuyruğunda) yanıtı geçerli görsel sanılmıyor.
- Thumbnail yalnızca HTTP 200, görsel MIME türü, dolu binary içerik ve istenen zaman damgasıyla eşleşen `X-Timestamp` başlığı doğrulandıktan sonra Object URL olarak uygulanıyor.
- Cache kuyruğu için sınırlı tekrar denemeleri eklendi. Sunucu rastgele zaman damgalı thumbnail üretemezse DeArrow'un otomatik kare yaklaşımına yakın YouTube `hq1.webp` karesi yedek olarak deneniyor; topluluk tarafından gönderilmiş zaman damgası için görsel üretilemezse kırık resim yerine özgün görsel korunuyor.
- Orijinal thumbnail kaydedilirken YouTube'un lazy-load `currentSrc` değeri öncelikli kullanılıyor; geçici placeholder `src` değerinin özgün görsel olarak saklanması engelleniyor. İptal edilen/eski isteklerin sonradan görseli ezmesi engelleniyor.
- Ana sayfa kartlarında API isteği sürerken eklenen/lazy-load edilen thumbnail için istek sonrası DOM yeniden sorgulanıyor; ilk taramada görsel henüz yok diye kartın kalıcı olarak atlanması engelleniyor. DeArrow kart seçicileri güncel YouTube rich-grid/movies/playlist öğeleriyle genişletildi.
- MAIN-world reklam filtresi, ilk HTML yüklemesinde atanan `ytInitialPlayerResponse` ve `ytInitialData` değerlerini setter üzerinden yakalıyor. İç içe player reklam alanları ve ana sayfanın rich-grid `adSlotRenderer` öğeleri ilk player/browse tüketiminden önce temizleniyor.
- Reklam alanı listesine `adBreakHeartbeatParams` ve `adBreakParams` eklendi. Oynatıcıdaki Atla düğmelerini gizleyebilecek genel `.video-ads` / `.ytp-ad-module` gizlemesi kullanılmıyor.
- İzleme sayfası sağ sütununda `#player-ads`, eski player companion renderer'ı, engagement-panel reklamı ve reklam içeren sidebar item-section kapsayıcıları hedefleniyor.
- Abonelik Ayarları içindeki dört işlem kartı 48px yerine 34px minimum yüksekliğe, daha küçük ikon ve düğmelere indirildi.
- Yeni regresyon testleri: başlangıç player/browse atamaları, DeArrow cache 204/200 doğrulaması, özgün lazy-load görselinin korunması, companion reklam kapsayıcıları ve abonelik kart ölçüleri.

### CI doğrulaması
- GitHub Actions #48472661964 başarılı: `npm run check`, `npm test` (198/198), Chrome build ve Firefox build.
- [Chrome paketi](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48472661964/artifacts/16366981295) · [Firefox paketi](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48472661964/artifacts/16367190841). Paketler 24 Aralık 2026'ya kadar saklanır.

### Canlı tarayıcı doğrulama sınırı
- Gerçek YouTube pre-roll/mid-roll reklamları, companion reklamın güncel DOM yapısı ve DeArrow thumbnail üretimi tarayıcıda ayrıca doğrulanmalıdır.
- DeArrow'un tam yerel video-kare üretim altyapısı upstream'den henüz port edilmedi. Cache yanıtı gelmezse rastgele fallback için YouTube otomatik kare görseli denenir; bu, topluluk timestamp'inin birebir render edildiği anlamına gelmez.

---

## 0.1.0-dev.39

- Modül kartlarında yeni ara satır kaldırıldı; önceki sürümdeki doğrudan flex yerleşimi geri getirildi. Sabitleme yıldızı, aktif/pasif anahtarı ve sabitlenmiş kartların sıralama düğmeleri aynı satırda kalır.
- Abonelik Ayarları kategorisi varsayılan kapalıdır. Yeni özellik rozeti kategoriyi kendiliğinden açmaz. Dört abonelik işlemi kart üzerinde sürekli görünmek yerine modül seçildiğinde kendi ayarlarında gösterilir.
- SponsorBlock video içi bildirim/oylama araçları daraltıldı; kontroller artık tek satıra zorlanmaz, küçük düğmelerle oyuncu alanına sığacak biçimde sarılır.
- YouTube reklam filtresi, hedefli player/get_watch/resolve_url yanıtlarında bilinen reklam alanlarını derinliği ve düğüm sayısı sınırlı biçimde tarar; API yanıtındaki taşınmış iç içe pre-roll/mid-roll işaretleri de temizlenir.
- DeArrow küçük resim üretimi, izlenen video dışındaki kartlarda kuyruğa bırakılır; yalnızca açık izleme sayfasındaki video için anında üretim istenir. Geçici thumbnail-cache 204/başarısız yanıtları sınırlı aralıklarla tekrar denenir ve YouTube lazy-load görsel URL değişiklikleri izlenir.
- DeArrow API hash prefix'i upstream dokümantasyonundaki ilk dört SHA-256 karakteri olarak korunmuştur. Resmî uzantının yerel video-kare üretim fallback'i bu sürümde henüz port edilmemiştir.

### Doğrulama sınırı
- GitHub Actions CI #48470230079 başarılı: `npm run check`, `npm test` (192/192), Chrome build ve Firefox build.
- [Chrome paketi](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48470230079/artifacts/16365574969) · [Firefox paketi](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48470230079/artifacts/16365492720). Paketler 24 Aralık 2026'ya kadar saklanır.
- Gerçek YouTube pre-roll/mid-roll reklam davranışı ve DeArrow thumbnail değişimi tarayıcıda ayrıca kabul testinden geçmelidir.

## 0.1.0-dev.38

- Abonelik işlemleri artık ayrı bir kategori alt başlığı değildir; dört işlem doğrudan **Abonelik Ayarları** kartının içinde yer alır. Kart sabitlendiğinde de işlemler kaybolmaz.
- Ayar satırındaki `insertBefore(icon, caption)` çağrısı kaldırıldı. Simge, açıklama ve işlem düğmesi tek seferde doğru sırayla eklenir. Bu hata, modül durum dinleyicisi ve sekmeler arası ayar senkronizasyonunda görülen aynı `NotFoundError` kaynağıydı.
- DeArrow küçük resim seçicileri upstream maze-utils ile eşleştirildi. YouTube'un bulanık placeholder görseli yerine görünür thumbnail seçilir.
- İzleme sayfasındaki companion/sidebar reklamları için ek YouTube kapsayıcı seçicileri eklendi.
- Etkin reklam filtresi yapılandırması hassas olmayan üç boolean olarak sayfa yerel depolamasında tutulur; MAIN-world kancaları yenilemede YouTube'un ilk player isteğinden önce kurulur.
- Reklam durum sayacının reklam adedini değil, yanıt filtresinin değiştirdiği yanıt sayısını gösterdiği açıkça belirtildi.
- Panel sürükleme sırasında her pointer olayında `left/top` yerleşimi değiştirilmez; hareket `requestAnimationFrame` ile birleştirilip geçici `translate3d` üzerinden uygulanır. Kalıcı konum yalnızca sürükleme bitince yazılır.

### Doğrulama
- GitHub Actions CI başarılı: `npm run check`, `npm test` (185/185), Chrome ve Firefox derlemeleri.
- Chrome/Firefox paketleri Actions artifact olarak üretildi.
- Companion reklam seçicileri, DeArrow görselinin gerçekten değişmesi ve oynatıcı reklamlarının engellenmesi gerçek YouTube oturumunda ayrıca doğrulanmalıdır. Reklam yanıtı sayacı engellenen reklam adedini ölçmez.

## 0.1.0-dev.37

- SponsorBlock öneri gönderme alanının Shadow DOM tıklamaları ana ayar kartına sızmaz; form içindeki düğmeler artık kendi işlevlerini çalıştırır.
- Abonelik Ayarları kategorisi varsayılan açık gelir ve Tümünü Tara, Durdur, TXT İndir, Abonelikler sayfası işlemleri bağımsız, görünür düğmeler olarak sunulur.
- DeArrow, upstream'in güncel video kartı/thumbnail link seçicileriyle eşleştirildi; küçük resim bağlantısının üst öğe olduğu yeni akış kartları da çözülür. Özgün değer düğmesi durumuna göre yön değiştirir.
- DeArrow API hash algoritması upstream'in gerçek `getHash(videoID, 1)` çağrısıyla eşleşir; video başına sonuç cache edilir.
- Reklam akış kartının dış grid öğesi de gizlenir; reklam kaldırılınca sonraki video kartları boşluğu doldurabilir.
- Reklam yanıt filtresine uBlock Origin filtrelerinde kullanılan `get_watch` `adPlacements/adSlots -> no_ads` anahtar nötrleştirmesi eklenir; fetch ve XHR JSON/text yanıtları kapsanır.
- Toolbar simgesi üç açık duruma ayrılır: panel görünür, panel etkin ama gizli, panel pasif. Özellikler ve Diğer sekmeleri farklı aktif renkler kullanır; Sabit başlığı pin simgesine dönüştürülür.
- Yeni/güncellenen modül rozeti sürüm yükseltmesinde otomatik tetiklenir; SponsorBlock, DeArrow, Abonelik Ayarları ve Reklam Koruması bu sürümde kırmızı rozet alır.

### Doğrulama
- `npm run check`, `npm test`, Chrome ve Firefox derlemeleri GitHub Actions üzerinde başarılıdır.
- Gerçek YouTube tarayıcı davranışları henüz kullanıcı tarayıcısında kabul testinden geçmemiştir. Özellikle reklamların tamamının engellenmesi garanti edilmez.

## 0.1.0-dev.36

- Panel ayar güncellemelerinde modül kartları yeniden oluşturulmaz; seçili alt grup ve ayar açıklaması korunur.
- Abonelik Ayarları kategorisinin adı görünür biçimde geri getirildi; işlem satırları geçerli etkileşimli HTML yapısına taşındı.
- SponsorBlock ve reklam koruması alt gruplarına ayrı açıklamalar eklendi; Hızlı Erişim ve Ortak API akordeonları açıldığında açıklama gösterir.
- DeArrow, güncel YouTube lockup başlık/görsel seçicileriyle genişletildi.
- Reklam otomatik atlama, modern ve yerelleştirilmiş atlama düğmelerini tanır.
- YouTube oynatıcı yanıtı temizliği, bilinen iç içe playerResponse alanlarını da kapsar; hedefli initplayback reklam isteği kuralı eklendi.

## 0.1.0-dev.32
- SponsorBlock zaman çizelgesi ipuçları ve atlama bildirimlerinde kategori adları ayrı gösterilir; Giriş ve Bitiş birbirinden ayırt edilir.
- SponsorBlock bildirimlerine kategori rengini kullanan etiket eklendi.
- DeArrow akış kartı seçicileri ve orijinal değer simgesinin satır içi konumu iyileştirildi; küçük resim hatasında özgün src/srcset geri yüklenir.
- Master Hub modül ayarları daha görsel sekme/kart kontrollerine dönüştürüldü; ayar açıklamaları oluşturucu bilgi alanında gösterilir.
- Diğer sekmesi ve abonelik işlemlerinin görsel hiyerarşisi iyileştirildi; izleme alanı kontrolü “İzleme Alanı Gizle-Kaldır” olarak adlandırıldı.

# Değişiklik Günlüğü

Bu dosyada her geliştirme sürümünün kapsamını, kullanıcıya yansıyan değişiklikleri ve doğrulama durumunu kaydediyorum. Sürümler yeni tarihten eskiye doğru sıralanır. Bir sürümde değişiklik yoksa ilgili başlığı eklemiyorum; kaldırılan veya sonraki sürüme ertelenen özellikleri ayrıca belirtiyorum.

> **Güncel yayın temeli (10.12.2026):** `main`, [#8 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/8) ile birleştirilen `0.1.0-dev.41` sürümünü içeriyor. Son main CI'ı [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) `npm run check`, 206/206 test ve Chrome/Firefox derlemelerini geçti. Bu bir geliştirme ön sürümüdür; güncel Chrome ve Firefox'ta canlı YouTube kabulü henüz tamamlanmadı.

## [Yayınlanmamış]

## 0.1.0-dev.31 — SponsorBlock ve DeArrow kontrollerinin Master Hub'a entegrasyonu

- SponsorBlock ve DeArrow modülleri merkezi panele, gruplanmış ayarları ve isteğe bağlı katkı araçlarıyla entegre edildi.
- Her iki servis için ayrı yerel/genel kimlik yönetimi eklendi; genel kimlik hesaplama arka plan bağlamında yapılır ve depolama önbelleği kullanılır.
- İzleme düzeni, sekmeli görünüm ve duvarkağıdı seçenekleri için panelin görsel ayar kontrolleri ve önizlemeleri genişletildi.
- Modül yöneticisinin başlangıç akışı ve sekmeler arası depolama senkronizasyonu geliştirildi; bağımlı modüller başlatılmadan önce ayarlar yüklenir.
- SponsorBlock observer davranışı, DeArrow istek kuyruğu, isteğe bağlı katkı kontrolleri ve ortak modül durumu için regresyon testleri eklendi. Otomatik CI, canlı YouTube kabul testi değildir.


## 0.1.0-dev.30 — SponsorBlock / DeArrow kapsam genişletmesi

- SponsorBlock zaman çizelgesine kategori renkli segment işaretleri, üzerine gelindiğinde zaman aralığı bilgisi, kategori bazlı renk/opaklık ve bağımsız atlama anahtarları eklendi.
- SponsorBlock ses kapatma segmentleri ve modül durdurulduğunda önceki ses durumunu geri yükleme eklendi.
- Olumlu/olumsuz segment oylaması ile başlangıç/bitiş işaretleyip SponsorBlock API'ye gönderme kontrolleri eklendi. Temel tam video, POI ve bölüm gönderim türleri bulunur.
- DeArrow rastgele küçük resim yedeği, SponsorBlock atlama segmentlerinin kapsadığı zaman damgalarından kaçınır. Özgün görseli geri yükleme kontrolü başlığın hemen yanına taşındı.
- Shorts ilerleme yüzdesi siyah metin ve "İlerleme" açıklamasıyla gösterilir. Karaliste İçerik Kontrolü kategorisine taşındı.
- Bu sürüm upstream tam eşitliği değildir: segment düzenleme/geri çekme, kategori oylaması, gelişmiş profiller, tüm POI/bölüm/tam video akışları, DeArrow katkı/oylama ve yerel thumbnail yakalama eksiktir.

## 0.1.0-dev.29 — DeArrow, SponsorBlock kapsamı ve Shorts Remix değişimi

### Eklendi
- DeArrow entegrasyonu: kabul edilmiş topluluk başlıkları ve küçük resimleri yaygın YouTube video kartlarına/watch metadata alanına uygular; her değişen kartta ↺ düğmesiyle orijinal başlık ve küçük resme dönülebilir.
- Başlık ve küçük resim değiştirme ayarları birbirinden bağımsızdır. Küçük resim için topluluk önerisi bulunmadığında rastgele zaman damgası fallback'i veya orijinal küçük resim seçilebilir.
- SponsorBlock için manuel Atla modu ve otomatik atlama sonrası 5 saniyelik Geri al bildirimi eklendi; atlanabilir kategori listesine hook ve music_offtopic dahil edildi.
- SponsorBlock ve DeArrow için birbirinden bağımsız kullanıcı kimliği yönetimi Diğer sekmesine eklendi. Her servisin Public User ID değeri görüntülenip kopyalanabilir; ilgili özel yerel kimlik içe aktarılabilir veya yenilenebilir. Her servis upstream ile aynı 36 karakterlik yerel kimlik / 5000 tur SHA-256 public hash modelini kullanır. Hash yalnızca kimlik akordiyonu açıldığında uzantı arka planında hesaplanır ve cache edilir; YouTube sayfasının ana iş parçacığında çalışmaz.

### Düzeltildi ve optimize edildi
- SponsorBlock video sorgusu ham video kimliği içeren query yerine upstream'in tek turlu SHA-256 önek endpoint'ine taşındı.
- DeArrow branding sorgusu uzantı arka planından yapılır; video başına eşzamanlı istekler birleştirilir, 30 dakika cache uygulanır ve cache boyutu sınırlandırılır.
- DeArrow DOM gözlemcisi eklenen kart alt ağaçlarını işler; her mutation'da tam sayfa taraması yapmaz.
- Shorts yüzde göstergesi artık Remix düğmesinin içine eklenmeye çalışılmaz. Remix kontrolü aynı DOM yuvasında devre dışı bir yüzde kontrolüyle değiştirilir; Shorts modülü kapatıldığında orijinal Remix düğmesi geri yüklenir.
- Shorts yüzde kontrolü pointer-events kapalı ve disabled durumdadır; Remix işlevi tetiklenmez.

### Kapsam dışı / açık işler
- SponsorBlock oy verme, segment gönderme, mute/full/POI/chapter action type'ları ve gelişmiş skip profilleri henüz taşınmadı.
- DeArrow katkı gönderme, oylama, casual voting, kanal override profilleri ve tüm upstream sayfa türleri henüz taşınmadı.
- Public User ID yönetimi hazırdır; salt-okunur segment/branding sorguları kullanıcı kimliğini API'ye göndermez. Oy/katkı akışları bu sürümde bulunmaz.
- Kaynak eşleme ve açık parity listesi: docs/DEARROW-SPONSORBLOCK-INTEGRATION.tr.md.

### Doğrulama durumu
- DeArrow, kimlik servisi, SponsorBlock manuel/otomatik atlama ve Remix yerine yüzde kontrolü için regresyon testleri eklendi.
- GitHub Actions Run #943 başarılı: npm run check, npm test, Chrome/Firefox derlemeleri ve iki artifact yüklemesi tamamlandı.
- Gerçek Chrome/Firefox YouTube ekranında Remix yerleşimi, DeArrow başlık/küçük resim ve SponsorBlock manuel/geri alma kabul testi henüz yapılmadı.
- CPU/Long Task/heap profili kaydedilmedi; performans iyileştirmeleri kod düzeyinde ve ölçülmüş kazanım olarak sunulmuyor.
- PR #5 açık kalacak; main dalına birleştirme yapılmayacak.


## 0.1.0-dev.28 — Shorts yaşam döngüsü, SponsorBlock ve görsel uyum

### Düzeltildi
- Shorts ilerleme yüzdesi artık ekranın sağ altına sabitlenen bağımsız HUD yerine Remix düğmesinin `.ytSpecTouchFeedbackShapeStroke` alanında gösterilir; yüzde etiketi Remix tıklamasını engellemez.
- Return YouTube Dislike entegrasyonu Shorts'tan tamamen çıkarıldı; Shorts kimliği için API isteği yapılmaz ve Shorts arayüzüne beğenmeme sayısı eklenmez.
- Shorts modülü artık YouTube SPA olaylarında ve Shorts oynatıcı alt ağacındaki video değişimlerinde video öğesini yeniden bağlar.
- Aynı video öğesi yeni Shorts için tekrar kullanıldığında `loadedmetadata`, `durationchange`, `emptied` ve `loadstart` olayları medya durumunu sıfırlar; yüzde göstergesi yeni videoda 0'dan başlar.
- Aynı Shorts videosunda bitiş tetiklemesi yalnızca bir kez yapılır; eski videonun %98+ durumunun tekrar tekrar atlama tetiklemesi engellenir.
- Yüzde HUD'u her `timeupdate` olayında DOM yazmak yerine değişen değerlerde ve sınırlı sıklıkta güncellenir; sürekli görsel efekt maliyeti kaldırıldı.
- Return YouTube Dislike düğme keşfi için yedek polling 100×200 ms yerine 20×250 ms ile sınırlandı; ilgili watch/Shorts kökünde MutationObserver yedek mekanizma olarak kalır.
- Beğenmeme sayacı, YouTube'un `ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent` metin sınıflarını kullanır ve font ölçülerini native düğmeden devralır.

### Yeni işlev
- SponsorBlock topluluk segmentlerini atlayan yeni modül eklendi. Sponsor-only veya desteklenen tüm kategoriler seçilebilir; sonuçlar video/kategori bazında 10 dakika önbelleğe alınır.
- SponsorBlock isteği içerik betiğinden değil, YouTube kaynağı doğrulanan uzantı arka planından yapılır. Video ID ve kategori listesi doğrulanır; kimlik bilgisi gönderilmez, 6 saniye zaman aşımı uygulanır.
- Bu entegrasyon yalnızca segment atlama işlevini içerir; SponsorBlock oy verme/raporlama işlemi yapmaz.

### Doğrulama
- Shorts yaşam döngüsü, yeni modül kaydı, background API taşıması ve dislike tipografisi için regresyon testleri eklendi.
- GitHub Actions [Run #892](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492) başarılı: `npm run check`, `npm test`, Chrome/Firefox derlemeleri ve iki artifact yüklemesi tamamlandı. Chrome artifact [16329559142](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329559142), SHA-256 `6e2f74d7bae672dfcb5f3fd2ec6ab136151dc7764f8b28aa0d1619e1ab55a1b8`; Firefox artifact [16329324137](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329324137), SHA-256 `33c9cd9fdd4a6ad06b3b6be429a30970b1f43990c1347d804ee7b54303ed31e0`.
- Gerçek YouTube Chrome/Firefox kabul testi ve CPU profili yapılmış değildir.
- PR #5 açık kalacak; main dalına birleştirme yapılmayacak.


## 0.1.0-dev.27 — Başlangıç yükleme optimizasyonu

- Birbirinden bağımsız modül ayarları restore aşamasında eşzamanlı okunur; ardından modüller mevcut kayıt sırasıyla başlatılır. Böylece modül bağımlılıklarının sırası korunur.
- Ayar okumalarının paralel yürütüldüğünü ve tüm ayarlar yüklenmeden hiçbir modülün başlatılmadığını doğrulayan regresyon testi eklendi.
- CI; kontrol, test ve Chrome/Firefox derlemelerini doğrular. Bu değişiklik başlangıç sıralamasını optimize eder; canlı tarayıcı açılış süresi ölçülmüş değildir.

## 0.1.0-dev.26 — Beğenmeme API taşıması ve Shorts görüntüleme

### Düzeltildi
- Return YouTube Dislike API isteği içerik betiğinden çıkarıldı; YouTube sayfasındaki CORS kısıtını aşmak için doğrulanan video kimliğiyle uzantı arka planına taşındı.
- Arka plan isteği yalnızca YouTube sayfasından gelen, geçerli 11 karakterli video kimliğine sahip mesajları kabul eder; kimlik bilgisi göndermez ve 8 saniye zaman aşımı uygular.
- İçerik betiği API yanıtını istenen video kimliği ve istek nesliyle eşleştirir; SPA gezinmesinden kalan eski yanıtlar yok sayılır.
- Shorts için yerel dislike düğmesi bulunmadığında sayaç göstermek üzere ayrı, devre dışı görüntüleme kontrolü eklendi. Bu kontrol oy göndermez.
- Watch sayfasında dislike kontrolü artık yalnızca aria-label metnine bağlı değildir; YouTube'un güncel segmented button/view-model yapıları ve görünür aktif kontrol grubu üzerinden çözülür. Shorts tarafında etkin reel, video kimliği/link eşleşmesiyle seçilir; ilk DOM eşleşmesine körlemesine bağlanılmaz.

### Doğrulama
- Yeni testler arka plan API taşımasını, içerik betiğinde doğrudan fetch bulunmamasını, eski yanıtların elenmesini ve Shorts kontrolünün varlığını denetler.
- Gerçek YouTube sayfasında Chrome/Firefox kabul testi henüz yapılmadı; Shorts yerleşimi ve API erişimi canlı testte doğrulanmalıdır.
- İlk CI denemesinde eski sürüm sabitleri ve API taşımasıyla değişen test beklentileri düzeltildi; son test/derleme sonucu ayrı CI çalışmasında doğrulanacaktır.

## 0.1.0-dev.25 — Ortak DOM Mutation Bus ve ilk modül migrasyonu

### Eklendi
- Aynı DOM kökü için ortak MutationObserver abonelik altyapısı.
- Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar modüllerinin ortak bus'a taşınması.
- Abonelik iptali, attribute filtreleri ve observer temizliği testleri.


## 0.1.0-dev.24 — Kararlılık ve DOM işleme düzeltmeleri

### Düzeltildi
- Karaliste işaretleyicisinin CSS seçicisi, JavaScript'in oluşturduğu boş değerli attribute ile eşleştirildi. Kanal ID'si (`UC...`) eşleşmesi eklendi; geç yüklenen href/kanal kimliği değişiklikleri hedefli olarak yeniden taranır ve hızlı ekleme kararlı kanal ID'sini tercih eder.
- Yalnızca Abonelikler ve Abone Kanal Vurgulayıcı modüllerinin MutationObserver callback'leri artık tam sayfa taraması yerine eklenen kart/link alt ağaçlarını işler; gerekli `href` ve kanal kimliği değişiklikleri de ilgili öğeyi yeniden değerlendirir.
- Premium tarzı logo, geçici avatar/hesap DOM koşulundan bağımsız uygulanır; YouTube aynı SVG öğesini yeniden kullandığında veya gezinmede logo tekrar uygulanır.
- Duvar kâğıdı YouTube SPA gezinmesinde tekrar uygulanır; beğenmeme etiketi native buton yeniden oluşturulduğunda ilgili watch/Shorts kökünde yeniden bağlanır.
- Canlı sohbet modülü YouTube'un ilk açık sohbet durumunu kendi varsayılan tercihi sanmaz; yeni veya yeniden kullanılan sohbet öğesine kapalı varsayılanı uygular.
- Panel klavye izolasyonu erken yüklenen pencere yakalama dinleyicisine taşındı; panelin odaklı kontrolüne sentetik keydown aktarımı eklendi. Manifestler `document_start` kullanır ve modül başlatma DOMContentLoaded sonrasına alınır.

### Araştırma
- YouTube Enhancer, FilterTube, BlockTube, SponsorBlock, ImprovedTube, Return YouTube Dislike ve YouTube Live Chat Filter projeleri incelendi.
- Ortak DOM Mutation Bus, UC kanal kimliği/handle/video eşlemesi ve video/player lifecycle yönetimi sonraki mimari işler olarak belirlendi.


### Doğrulama
- GitHub Actions [47602002277](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277) başarılı: `npm run check`, 103/103 test, Chrome ve Firefox derlemeleri geçti.
- Chrome artifact [15966764721](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277/artifacts/15966927813); Firefox artifact [15967735275](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277/artifacts/15967117786).
- Bu CI sonucu gerçek YouTube kabul testi veya ölçülmüş CPU kazanımı değildir. Chrome/Firefox canlı testleri ve CPU profili henüz yapılmadı.


## 0.1.0-dev.23 — Performans ve etkileşim düzeltmeleri

### Düzeltildi
- Karaliste taraması tam sayfa yeniden taraması yerine yeni eklenen renderer alt ağaçlarını işler; hızlı ekleme, kanal handle'ını tercih eder.
- Abonelik kanal vurgulama ve yalnızca abone olunan kanallar filtresi yeni eklenen kart/link'leri artımlı işler.
- Premium tarzı logo gözlemcisi her DOM değişiminde tüm belgeyi taramaz; yalnızca eklenen logo alt ağaçlarını işler.
- Katıl'a özel içerik filtresindeki gereksiz belge-geneli gözlemci kaldırıldı.
- Modül yöneticisi depolama değişiminde yalnızca değişen anahtarları bildiren modülleri yeniden yükler; ilgisiz modüller durdurulup başlatılmaz.
- Panel klavye olayları panelin kendi kontrol işleyicileri çalıştıktan sonra belgeye yayılmaz; Ctrl+Alt+Y kısayolu panelin kendi alanlarında tetiklenmez.
- Beğenmeme sayacı API isteğini 7 saniyede sınırlar; native buton değiştirildiğinde yalnızca ilgili watch/Shorts kökünde gözlemciyle etiketi yeniden bağlar, polling ve önbelleği sınırlar.

### Doğrulama
- GitHub Actions [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) başarılı: npm run check, 101/101 test, Chrome ve Firefox derlemeleri geçti.
- Chrome artifact [15964599867](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964599867); Firefox artifact [15964879408](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964879408).
- Bu doğrulama otomatik test ve paket üretimidir. YouTube üzerinde gerçek tarayıcı/CPU profili ve kullanıcı kabul testi henüz yapılmadı; performans sorununun tamamen çözüldüğü iddia edilmez.


## 0.1.0-dev.22 — Karaliste, sekmeli görünüm, yerel duvarkağıdı ve beğenmeme sayısı

- Karaliste/beyaz liste, joker karakter, hızlı ekleme, yorum/Shorts denetimi ve video sahibi kontrolü içeren Karaliste Oluştur modülü eklendi.
- Açıklama, yorumlar ve önerilen videolar için altı sıralama önizlemeli Sekmeli Görünüm eklendi. Yorumları Video Yanına Taşı ile aynı anda etkinleştirilemez.
- Görseli küçültüp sıkıştırarak eklentinin yerel depolamasına kaydeden Duvarkağıdı Oluştur eklendi; uzak görsel sunucusu kullanılmaz.
- Yalnızca Return YouTube Dislike API'den sayı okuyan, oy göndermeyen Beğenmeme Sayılarını Göster eklendi.
- Gelişmiş Kontrol Paneli kaynağındaki 78 eklenti için statik denetim belgesi oluşturuldu.
- Sağlanan Yaş Sınırı Atlama kaynağı, Google yetkilendirme başlıklarını üçüncü taraf hesap proxy'sine ilettiği için entegre edilmedi.
- [47592540094 numaralı CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094) `npm run check`, 90/90 test, Chrome ve Firefox derlemelerini geçti. İş akışındaki artifact eylemi `actions/upload-artifact@v7.0.2` sürümüne yükseltildi; Node 20 / `punycode` / `url.parse()` deprecation uyarıları giderildi. Artifact'ler: [Chrome 15963132797](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963132797), SHA-256 `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; [Firefox 15963212592](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963212592), SHA-256 `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. YouTube canlı kabulü bekliyor.

## 0.1.0-dev.21 — Sekmeler arası senkronizasyon ve görsel ayar geri bildirimi

### Düzeltildi
- Yedek dosyasındaki uygulama sürümünü doğru ayrıştır; geçersiz sürüm ifadesi nedeniyle karşılaştırmanın yanlışlıkla `0.0.0` sürümüne düşmesi engellendi.
- Modülün yeni olma işareti ile ayarın yeni olma işaretini ayır; kırmızı işaret yalnızca içe aktarılan yedekten sonra eklenen ilgili modül veya ayarda görünür.
- Background worker başladığında, sekme etkinleştiğinde veya gezinme tamamlandığında araç çubuğu ikonunu gerçek panel görünürlüğüyle eşleştir.
- Modül anahtarlarını, kayıtlı modül ayarlarını, panel konumunu, sabitlenmiş modülleri, ortak API anahtarını ve içe aktarma farkı işaretlerinin durumunu açık YouTube sekmeleri arasında eşitle.

### Değiştirildi
- Altı izleme düzeni seçeneği, metin etiketli kutular yerine küçük görsel sütun önizlemeleriyle sunulur.
- Diğer sekmesindeki üç bağımsız bölümün ortak kart/balon görünümü kaldırıldı.
- Sağlanan 21 araç çubuğu PNG dosyası ve yedi ikon boyutu korunur.

### Doğrulama
- GitHub Actions [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) başarılı: `npm run check`, 77/77 test, Chrome ve Firefox derlemeleri geçti.
- Chrome paketi [15954728526](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954728526) — SHA-256 `5b1cb3128ef760181f4ba983de7004dc541ee61b3e8fc8f348d0e2466fa01285`.
- Firefox paketi [15954991346](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954991346) — SHA-256 `db2db0b8afdeb35691a4329711cce4422960e3612b41d5854d418c6df6abb84b`.
- İki ZIP incelendi: her birinde 51 dosya ve 21 PNG ikon var; manifestteki tüm ikon yolları mevcut ve yedi ikon boyutunun ölçüleri doğru. Chrome ve Firefox canlı kabul testleri hâlâ gereklidir.

## 0.1.0-dev.20 — Panel iletişimi, Diğer akordeonları ve içe aktarma farkları

### Düzeltildi
- `Extension context invalidated` depolama hatası, tek ve uygulanabilir bir kullanıcı mesajına dönüştürüldü. Eklenti güncellendiğinde/yeniden yüklendiğinde açık YouTube sekmesindeki eski content script bağlamı geçersizleşirse sekmenin yenilenmesi gerekir; geçersiz bağlam kendi listener'larını yeniden kaydedemez.
- Aktif/pasif düğmesinin panel başlığındaki diğer düğmelerle dikey hizası sabitlendi.
- Tıklama sayısına bağlı kırmızı işaretler kaldırılarak tek seferlik içe aktarma farkı işaretleri kullanıldı.

### Değiştirildi
- Diğer sekmesinde üç bağımsız açılır-kapanır bölüm bulunur: Hızlı Erişim, Ortak API Anahtarı ve Ayarları İçe-Dışa Aktar.
- Kırmızı işaretler yalnızca bir yedek içe aktarıldıktan sonra ve yedek dosyasının uygulama sürümünden daha yeni modül/ayarlar için üretilir. İlk panel oturumu boyunca görünür; panel o oturumda ilk kez kapatıldığında kalıcı olarak temizlenir.
- Her iki tarayıcı manifestinde yedi ikon boyutu ve sekme bazlı araç çubuğu durumu korunur.

### Doğrulama
- GitHub Actions [47565002839](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839) başarılı: `npm run check`, 76/76 test, Chrome ve Firefox derlemeleri geçti.
- Chrome paketi [15952110352](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839/artifacts/15952110352) — SHA-256 `ae4c4b756d88798fd41c49e691a02446134a977797e16dc8110d570ded3fb098`.
- Firefox paketi [15951801291](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839/artifacts/15951801291) — SHA-256 `67c5608c50840cf2ccb6a2c5486334c89987b6235212d681c951e497ab28b2d9`.
- İki ZIP de incelendi: her birinde 51 dosya ve 21 PNG ikon var; manifestteki ikon yollarının tamamı mevcut ve yedi ikon boyutunun ölçüleri doğru. Chrome/Firefox üzerinde canlı YouTube kabul testi henüz yapılmadı.

## 0.1.0-dev.19 — Aktif/pasif akışı, sütun sıralaması ve ayar yedekleme

### Düzeltildi
- Panel içindeki aktif/pasif düğmesi artık Chrome eklenti görselini kullanmaz; YouTube oynat/duraklat kontrolüne benzer **Ⅱ / ▶** simgesi kullanır.
- Aktif/pasif değişikliği modüllerin lifecycle işlemleriyle aynı sekmede uygulanır; sayfa yenilenmez. Pasif modda panel açık kalır ve yalnızca başlıktaki etkinleştirme düğmesi çalışır.
- Araç çubuğu simgesi yalnızca panel görünürlüğünü değiştirir; aktif/pasif durumunu değiştirmez. Aktif/açık, aktif/kapalı ve pasif durumları ZIP içindeki doğru PNG dosyalarıyla gösterilir.
- Yorum/video/öneri sütunları CSS Grid ile yerleştirilir. Video oynatıcı ve kontrol çubuğunun öneri sütununun arkasında kalmaması için sütun genişlikleri ve katman sırası ayrıştırılır.

### Eklendi
- **Yorumları Video Yanına Taşı** ayarına altı sütun sıralaması eklendi: Yorumlar, Video ve Öneriler için tüm olası sıralar.
- **Diğer** sekmesi eklendi. Bu bölümde **Hızlı Erişim**, **Ortak API anahtarı** ve **Ayarları İçe-Dışa Aktar** bulunur.
- Ayarlar JSON biçiminde dışa aktarılır. İçe aktarma mevcut yerel ayarların tamamını dosyadaki değerlerle değiştirir ve yeni ayarların uygulanması için sekmeyi yeniler.
- Yedek dosyası uygulama sürümünü taşır. Eski sürüm yedeği içe aktarıldığında dosyada bulunmayan yeni modüller varsayılan kapalı kalır; yeni modüller ve yeni ayarlar kırmızı işaretle belirtilir. Eski yedek biçimi olarak düz anahtar/değer JSON nesnesi de kabul edilir.
- ZIP içindeki **Panel Açık**, **Panel Kapalı** ve **Panel Pasif** ikonlarının 16px/32px sürümleri eklenti paketlerine dahil edilir.

### Performans
- Aktif/pasif kontrolü mevcut modüllerin start/stop yaşam döngüsünü kullanır; yeni sürekli polling veya arka plan taraması eklenmedi.
- JSON yedekleme yalnızca kullanıcı düğmeye bastığında çalışır. Video başlangıcı reklamlarına agresif müdahale eklenmedi.

### Doğrulama
- GitHub Actions [47554597222](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47554597222) başarılı: `npm run check`, 72/72 test, Chrome/Firefox paketlemeleri ve artifact yüklemeleri geçti. Canlı YouTube kabul testi henüz yapılmadı.
- Chrome paketi: [15947013131](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15947013131/zip); Firefox paketi: [15947595741](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15947595741/zip).


## 0.1.0-dev.18 — Sürüklenebilir panel, aktif/pasif modu ve izleme sayfası düzenlemesi

### Eklendi
- Panel başlığından sürükleyerek taşıma eklendi; panel konumu yerel depoya kaydedilir ve sonraki ziyaretlerde geri yüklenir.
- Sürüm bilgisinin yanına kalıcı Master Hub aktif/pasif düğmesi eklendi. Pasif modda modüller oluşturulmaz, geri yüklenmez ve panel başlatılmaz. Tarayıcı araç çubuğu simgesi sağlanan pasif görsele geçer; simgeye tıklamak Hub'ı yeniden etkinleştirir.
- Sağlanan aktif/pasif simge görselleri panel kontrolünde ve tarayıcı araç çubuğu durumunda kullanılır.

### Değiştirildi
- **Yorumları Video Yanına Taşı** yeniden düzenlendi: yorumlar videonun soluna, öneriler sağına alınır; yorum sütunu için video oynatıcı daraltılmaz.
- Üç sütunlu yorum düzeni yalnızca geniş ekranlarda (1280px ve üzeri) etkinleşir; daha dar ekranlarda YouTube'un normal düzeni korunur.
- Video başlangıcı reklamlarını engelleme davranışı değiştirilmedi. Atlanamayan reklamlar, gereksiz CPU/ağ yükü ve oynatma sorunları oluşturmamak için agresif biçimde engellenmez.

### Doğrulama
- CI başarılı: 70/70 test, manifest/kaynak kontrolleri, Chrome ve Firefox derlemeleri.
- Tarayıcıda canlı kabul testi bekliyor.


## 0.1.0-dev.17 — Abonelik kontrolü, kompakt panel ve reklam/Shorts temizliği

### Değiştirildi
- **Kompakt İzleme Görünümü**, **Küçük Kenar Önerilenler** olarak yeniden adlandırıldı.
- **Yorumları Yan Sütuna Taşı**, **Yorumları Video Yanına Taşı** olarak yeniden adlandırıldı.
- Otomatik Beğeni, 1–99 aralığında dar eşik alanı ve yanında küçük sıfırlama düğmesi bulunan **Toplam Sayaç** düzenine alındı. Hata Ayıklama ayarı ve kayıtları kaldırıldı.
- Öneri sütunu ekran yüksekliğiyle sınırlandı ve fare tekerleğiyle bağımsız dikey kaydırılır hale getirildi.

### Eklendi
- Abonelikler kategorisine ayrı **Abonelik Ayarları** modülü eklendi.
- Tümünü Tara, Durdur, Abonelikler sayfasını aç ve UTF-8 TXT indir işlemleri bu bölüme taşındı.
- Abonelik verisini kullanan modüller, Abonelik Ayarları etkin ve boş olmayan abonelik listesi hazır olmadan açılamaz. Abonelik Ayarları kapatıldığında bağlı modüller de kapatılır.
- Shorts gizleme, masaüstü sol menü ve mini menüdeki Shorts girişini de gizler.
- Akış Reklamlarını Gizle, statement banner tanıtımlarını ve Premium mealbar tanıtım pencerelerini de gizler.
- Oynatıcı reklamı etkinken ve Atla düğmesi etkin olduğunda otomatik tıklama yapılır.

### Sınırlamalar
- Atlanamayan video öncesi reklamların engellenmesi garanti edilmez. Ağ katmanında engelleme ayrı Manifest V3 declarativeNetRequest tasarımı, dikkatli kurallar ve tarayıcı bazında doğrulama gerektirir; geniş YouTube istek engellemesi oynatımı bozabilir.
- Abonelik DOM taraması kayıtları birleştirir, mevcut kayıtları silmez. InnerTube continuation sayfalaması, iframe yedeği, kesin doğrulanmış kayıt temizliği ve zamanlanmış eşitleme 1. Fazda açık iştir.

### Doğrulama
- GitHub Actions [47542325710](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47542325710), kod commit'i `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4` için başarılı: `npm run check`, 66/66 test, Chrome/Firefox paketlemeleri ve iki artifact yüklemesi. Chrome artifact [15941817616](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941817616/zip); Firefox artifact [15941982500](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941982500/zip).
- dev.17 Chrome ve Firefox canlı kabul testleri bekleniyor.

---

## 0.1.0-dev.16 — Kaynak aktarımını tamamlama, 1. bölüm

### Eklendi
- Otomatik Beğeni, ayarlanan izlenme eşiğinde kırmızı bir işaret gösterir.
- Otomatik Beğeni için varsayılan olarak kapalı, kalıcı hata ayıklama kayıt seçeneği eklendi.
- Shorts Otomatik Geçiş, anlık izlenme yüzdesini yüzen HUD üzerinde gösterir. Çerçeve %95'te turuncuya, %98'de kırmızıya döner; özellik durduğunda HUD kaldırılır.
- Abone Kanal Vurgulayıcı, kanal ID ve handle yanında normalize edilmiş kanal adı eşleşmesini de destekler.
- Abone Kanal Vurgulayıcı'ya Abonelikler sayfasını otomatik kaydırarak kanal kartlarını yükleyen, ilerleme gösteren ve iptal edilebilen DOM taraması eklendi.
- Yalnızca Abone Olunan Kanallar, ortak abonelik kayıtları güncellendiğinde bellekteki indeksini yeniler ve temkinli kanal adı yedeği kullanır.
- Yorumları Yan Sütuna Taşı'ya kaynakta bulunan ek küçük resim boyutu, tanıtım/çip temizliği ve bilinen reklam alanı temizleme seçicileri eklendi.

### Düzeltildi
- Katıl'a özel rozet algılaması, üst öğede aria-hidden=true bulunması nedeniyle rozeti artık yok saymaz.
- Paneldeki eylem ayarları, otomatik beğeniye özel sabit mesaj yerine özelliğe ait başarı/hata mesajını gösterir.

### Güvenlik ve sınırlamalar
- Abonelik DOM taraması kayıtları birleştirir ve mevcut kayıtları silmez. Henüz kaynağın tam InnerTube/iframe senkronizasyonunun eşdeğeri değildir.
- API continuation sayfalaması, iframe yedeği, kesin doğrulanmış kayıt temizliği, zamanlanmış senkronizasyon, geçerli kanal durum izleme ve gelişmiş abonelik payload çıkarımı hâlâ eksiktir.
- Kaynak tamamlama fazı sürmektedir. Kısmi aktarımlar tamamlanmadan hiç aktarılmamış özelliklere başlanmayacaktır.

### Doğrulama
- Kod commit'i `ced04497068b5cc7496fb638c0d7fd31b260379d7ec8c9a15ebc948d85121e26`, [CI 47280632833](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47280632833) çalışmasını geçti: `npm run check`, 63/63 test, Chrome ve Firefox derlemeleri ve iki artifact yüklemesi başarılı.
- Proje sahibi dev.16'yı test etti; panel açma/kapatma ve görsel kullanım sorunu bildirmedi. Olumsuz bildirim almayan yeni dev.16 işlevleri çalışıyor olarak kabul edildi; tarayıcı/sürüm ayrıntısı belirtilmedi.
- dev.15'in bağımsız kabulü ayrıca kaydedilmedi.
- Başarılı paket derlemesi proje tamamlandı anlamına gelmez.

---

## 0.1.0-dev.15 — Panel hataları ve dört yeni kaynak özelliği

### Düzeltildi
- Kategori başlıklarının yalnızca simge değiştirmesine neden olan CSS çakışması giderildi. Gizli kategori ızgaralarına açık `display:none !important` kuralı eklendi.
- `[hidden]` niteliğinin `.new-dot { display:inline-block }` kuralıyla geçersiz kılınması düzeltildi. Artık yalnızca mevcut sürümde eklenen özelliklerin kırmızı işareti görünür.
- Sabit bölümünün açık kalması korundu; bu bölümde daraltma düğmesi bulunmaz.

### Değiştirildi
- Otomatik Beğeni ayarlarına **Sıfırla** düğmesi eklendi. Düğme hem paneldeki sayacı hem de tarayıcı depolamasındaki toplam değeri sıfırlar.
- Kısayollar alanında yalnızca **İzleme Geçmişi** bırakıldı. Abonelikler, oynatma listeleri, hesap bağlantıları, kimlik kopyalama kontrolleri ve çalışmayan Bilgi Kartları düğmesi kaldırıldı.
- Kategori başlıkları gerçek içerik görünürlüğünü ve `aria-expanded` durumunu birlikte günceller.

### Yeni özellikler
- **Shorts İçeriklerini Gizle:** Ana sayfa, arama ve öneri akışlarındaki Shorts kartlarını gizler.
- **Yorumları Yan Sütuna Taşı:** 1100 px ve üzeri ekranlarda yorum alanını video ile öneriler arasındaki sütuna yerleştirir.
- **Topluluk Gönderilerini Gizle:** Akışlardaki topluluk gönderisi alanlarını gizler.
- **Akış Reklamlarını Gizle:** Bilinen YouTube akış reklam kartlarını gizler.
- Dört yeni özellik de varsayılan olarak kapalıdır; kapatıldığında ekledikleri stil öğelerini kaldırır. `sources/efem360 Master-Hub.js` v2.2.0 kaynağındaki davranışlardan bağımsız WebExtension modülleri olarak yeniden yazılmıştır.

### dev.14 canlı testinden gelen sonuç
- Kullanıcı, otomatik beğeni işlemini, beğeni anında sayaç artışını ve eşik/sayaç yan yana düzenini başarılı buldu.
- Kategori içeriklerinin gerçekte gizlenmediğini, kısayolların çoğunun yanlış olduğunu ve Bilgi Kartları düğmesinin yalnızca ayar sayfasını açtığını bildirdi. Bu sorunlar dev.15'te düzeltildi.
- GitHub Actions run [47202026124](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47202026124) başarılı: `npm run check`, 56/56 otomatik test, Chrome/Firefox paketlemeleri ve iki artifact yüklemesi geçti. Canlı Chrome/Firefox kabulü bekliyor.

---

## 0.1.0-dev.14 — Panel düzeni, hızlı erişim ve sayaç düzeltmesi

### Düzeltildi
- Otomatik Beğeni sayacı, özellik ayrıntısı açıkken beğeni gerçekleştiği anda ekranda güncellenir.
- Aynı videoya tekrar dönüldüğünde aynı oturum içinde ikinci kez sayılmasını önlemek için video kimliği bazında tekrar kontrolü ekledim.

### Değiştirildi
- Beğeni eşiği artık açılır listeden seçilmek yerine 1–100 arasında elle girilir ve Onayla düğmesiyle kaydedilir.
- Beğeni eşiği ve toplam sayaç daha dar, yatay bir düzende gösterilir.
- Oynatıcı ve Abonelikler dahil kategoriler için daraltma davranışı eklendi; ancak dev.14 canlı testinde içerik gizlenmediği ve yalnızca simgenin değiştiği görüldü. Bu hata dev.15'te düzeltildi.
- Kısayollar ve bilgi bölümüne çeşitli YouTube bağlantıları eklendi; dev.14 canlı testinde İzleme Geçmişi dışındaki bağlantılar hatalı bulundu ve dev.15'te kaldırıldı.
- Kullanıcı ve kanal kimliği kopyalama kontrolleri eklendi; dev.15'te hatalı kısayol alanının tamamıyla birlikte kaldırıldı.
- Bilgi Kartları kontrolünün YouTube ayarını gerçekten değiştirmediği, yalnızca ayar sayfasını açtığı kullanıcı testinde görüldü; düğme dev.15'te kaldırıldı.
- Özellik açıklamalarını teknik uygulama ayrıntılarından arındırıp daha anlaşılır Türkçeyle yeniden yazdım.

### Doğrulama
- GitHub Actions run [47197629409](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47197629409) başarılı.
- `npm run check` başarılı; 49 otomatik testin tamamı geçti.
- Chrome ve Firefox paketlemeleri ile iki artifact yüklemesi başarılı.
- Kullanıcı dev.14 canlı testini gerçekleştirdi; otomatik beğeni, anlık sayaç ve kompakt ayar düzeni başarılı bulundu. Kategori daraltma ve kısayol hataları dev.15'e aktarıldı.

---

## 0.1.0-dev.13 — Yeni kaynak özellikleri ve yorum kontrolü

### Eklendi
- **Yorumları Gizle:** YouTube yorum kapsayıcılarını ve yorum renderer'larını tek anahtarla gizler; kapatıldığında CSS'i kaldırıp yorumları geri getirir.
- **Üst Barı Gizle:** Kaynak Master Hub 2.2.0 içindeki davranışı taşır. Masthead normal durumda saydamdır; fare üzerine geldiğinde veya klavye odağı aldığında görünür.
- **Shorts'ları Otomatik Geç:** Kaynak Master Hub 2.2.0 içindeki Shorts geçişini olay odaklı biçimde yeniden uygular. %98 izlenme veya video sonu sonrası ayarlanabilir gecikmeyle sonraki Shorts'a geçer.
- **İzlenme Yüzdesinde Otomatik Beğeni:** Kaynak Master Hub 2.2.0 içindeki otomatik beğeni davranışını yeniden uygular. Varsayılan %50 eşiğinde, video başına bir kez beğeni gönderir; eşik panelden değiştirilebilir.
- Yeni özellik kırmızı işareti artık introducedInVersion değeri mevcut geliştirme sürümüyle eşleşen özelliklerde görünür. Önceki sürümlerde eklenmiş özelliklerde işaret gösterilmez.

### Tasarım ve güvenlik
- Dört özellik varsayılan olarak kapalıdır. Otomatik beğeni YouTube hesabında gerçek beğeni işlemi yaptığı için yalnızca açıkça etkinleştirildiğinde çalışır.
- Shorts geçişi 150 ms interval taraması yerine video timeupdate ve ended olaylarını kullanır.
- Yorum gizleme yalnızca görünümü etkiler; yorumları silmez veya hesap verisini değiştirmez.
- Yeni özellikler için manifestlere ek izin eklenmedi.

### Doğrulama
- GitHub Actions run [47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209) başarılı.
- `npm run check` başarılı; 48 otomatik testin tamamı geçti.
- Chrome ve Firefox paketlemeleri ile iki artifact yüklemesi başarılı.
- dev.12 düzeltmelerinin Chrome ve Firefox canlı kabul testleri kullanıcı tarafından başarıyla tamamlandı. dev.13'te eklenen dört yeni özelliğin canlı kabulü ayrıca bekleniyor.

---

## 0.1.0-dev.12 — 2026-12-03

### Düzeltildi
- **Gökkuşağı Teması:** Oynatıcı ilerleme çubuğu ve scrubber animasyonunu daha doğrudan hedefledim; scrubber'ın görünür renk/parlama katmanlarını da kapsama aldım. Kaynak betikteki ana renk döngüsünün işletim sistemi hareket azaltma tercihi nedeniyle devre dışı kalmasını önledim; hover ve küçük resim animasyonları bu tercihe uymaya devam eder.
- **Premium Tarzı Logo:** Yanına ayrıca “Premium” yazısı ekleyen CSS yaklaşımını kaldırdım. Kaynak Premium Logo betiğindeki SVG tasarımını YouTube logosunun yerine uygulayacak şekilde yeniden düzenledim. Özellik kapatıldığında orijinal SVG niteliklerini ve içeriğini geri yükler.
- **İzleyici Modu:** “YouTube Studio” metnini ve `yt-formatted-string#label` gibi iç etiketleri tanımayı ekledim. Eşleşen menü satırını/bağlantı kapsayıcısını gizler.
- **Panel depolaması:** Eklenti yeniden yüklenirken veya bağlam geçersizleşirken oluşabilen `Extension context invalidated` hatasını normal depolama hatalarından ayırdım; bu durumda gereksiz “seen state save failed” uyarısı üretmez.

### Panel ve API alanı
- Başlığa tıklanınca tam geliştirme sürümünü gösteren küçük bilgi düğmesi ekledim: `0.1.0-dev.12`.
- Ortak API anahtarı açıklamasını başlangıçta gizledim; API alanındaki küçük bilgi düğmesine basılınca açılır.
- API anahtarı girişine odaklanıldığında klavye olaylarını YouTube kısayollarından ayırdım.
- API kontrollerini küçülttüm ve **Kaydet / Yapıştır / Temizle / Göster-Gizle** düzenine aldım. Yapıştır düğmesi için Chrome ve Firefox manifestlerine pano okuma izni ekledim.

### Doğrulama
- GitHub Actions run [47178774187](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47178774187) başarılı.
- `npm run check` başarılı; 38 otomatik testin tamamı geçti.
- Chrome ve Firefox paketlemeleri ile iki artifact yüklemesi başarılı.
- Bu sonuçlar otomatik test/derleme doğrulamasıdır. Ardından Chrome ve Firefox üzerinde canlı kabul testleri kullanıcı tarafından başarıyla tamamlandı.

---

## 0.1.0-dev.11 — 2026-12-03

### Düzeltildi
- **Katıl'a Özel Videoları Gizle:** Rozet algılamasını birkaç sabit metin biçimine bağlı olmaktan çıkardım. Türkçe büyük/küçük harf dönüşümünü, Unicode normalizasyonunu, farklı apostrof ve boşluk karakterlerini dikkate alan ortak bir eşleştirici ekledim.
- İngilizce `Members only` / `Join to watch` ifadelerinin yanı sıra Türkçe `Üyelere özel`, `Katıl'a özel`, `Katıla özel` ve benzer etiketleri tanıyacak şekilde algılamayı genişlettim.
- Rozet metninin yanında `aria-label`, `title`, `aria-description` ve YouTube araç ipucu metinlerini de kontrol edecek şekilde düzenledim.
- Erişilebilirlik etiketi kullanan rozet varyantlarını ve mobil rozet öğelerini algılama kapsamına aldım. Gizli veya erişilebilirlik ağacından çıkarılmış rozetler eşleşme sayılmaz.

### Test kapsamı
- Üyelik rozeti metinleri için bağımsız otomatik testler ekledim; Türkçe karakter, farklı apostrof, boşluk, Unicode normalizasyonu ve İngilizce varyantları kapsıyor.
- Chrome ve Firefox manifestlerinde ortak eşleştiricinin özellik modülünden önce yüklendiğini kontrol eden test ekledim.
- YouTube rozetinin erişilebilirlik/araç ipucu nitelikleri sonradan güncellendiğinde de kartın yeniden taranmasını sağlayan attribute observer kapsamını genişlettim.

### Otomatik doğrulama
- GitHub Actions run [47174822153](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47174822153) başarılı.
- `npm run check` başarılı; 32 otomatik testin tamamı geçti.
- Chrome ve Firefox paketlemeleri ile iki artifact yüklemesi başarılı.
- Canlı tarayıcıda daha önce başarısız olan Katıl filtresi davranışını bu düzeltme sonrasında yeniden kabul testinden geçirmek üzere bıraktım.

---

## 0.1.0-dev.10 — 2026-12-03

### Eklendi
- **Ortak API anahtarı ayarı:** “Kısayollar ve bilgi” sekmesine tek bir API anahtarı alanı ekledim. API kullanan modüller anahtarı ortak depolamadan `YTMH.storage.apiKey.get()` üzerinden alacak; her modül için ayrı anahtar alanı oluşturulmayacak.
- API anahtarı için göster/gizle, kaydet ve temizle kontrollerini ekledim.

### Değiştirildi
- Otomatik Özetleyici kaynağında Türkçe YouTube arayüzü etiketlerini tanımayı genişlettim. “Yapay zekâya sor”, “Soru sor”, “Videoyu özetle” ve benzeri ifadeler algılama listesine eklendi.
- Özet düğmesi aramasını yalnızca chip türündeki öğelerle sınırlı olmaktan çıkardım; görünür panel kontrollerini de tarayacak şekilde genişlettim.
- Türkçe arayüz için Türkçe özet istemi ekledim.

### Kaldırıldı
- “Kısayollar ve bilgi” sekmesindeki “Panel kullanımı” açıklama bölümünü kaldırdım.

### Güvenlik ve saklama notu
- API anahtarını tarayıcının yerel eklenti depolamasında tutuyorum. Bu depolama şifreli değildir. Anahtar, yalnızca onu kullanan bir modül tarafından açıkça istendiğinde okunur; YouTube'a kendiliğinden gönderilmez.

### Ertelenen özellik
- Otomatik Özetleyici bu sürümde etkin modül listesine eklenmedi. Türkçe algılama ve düğme bulma kodunu iyileştirdim; ancak YouTube'un gerçek Ask panelinde canlı kabul testi tamamlanmadan modül olarak sunmayacağım.

### Otomatik doğrulama
- GitHub Actions run [47172159109](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47172159109) başarılı.
- Statik kontrol, 30 otomatik test ve Chrome/Firefox paketlemeleri başarılı; iki tarayıcı için artifact üretildi.
- Bu CI sonucu gerçek YouTube arayüzündeki canlı kabul testinin yerine geçmez.

---

## 0.1.0-dev.9 — 2026-12-03

### Eklendi
- **Premium Tarzı Logo:** YouTube arayüzüne kozmetik Premium tarzı logo etiketi ekledim. Bu özellik Premium aboneliği veya Premium erişimi sağlamaz.
- **Gökkuşağı Teması:** Oynatıcı ilerleme çubuğu, düğme üzerine gelme ve küçük resim efektleri için hedefli CSS tabanlı tema ekledim.

### Değiştirildi
- Her iki özelliği de mevcut modül yaşam döngüsüne bağladım. Özellik kapatıldığında eklediği stiller temizlenir.
- Hareket azaltma tercihini dikkate alan tema davranışını korudum.

### Varsayılan durum
- İki özellik de varsayılan olarak kapalıdır.

### Doğrulama durumu
- Kaynak kontrolleri, otomatik testler ve Chrome/Firefox derlemeleri CI kapsamında doğrulandı.
- Bu iki yeni özelliğin canlı tarayıcı kabul durumu, benim Chrome ve Firefox üzerinde yaptığım gerçek kullanım testleriyle ayrıca belirlenir.

---

## 0.1.0-dev.8 — 2026-12-03

### Eklendi
- **Arka Plan PiP Penceresini Kapat:** Video oynatımını durdurmadan YouTube'un PiP özelliğini devre dışı bırakma ve PiP düğmesini gizleme kontrolü ekledim.
- **YouTube Dilini Değiştir:** Paneldeki özellik ayrıntısına dil seçicisi ekledim. YouTube'un `hl` tercihini ve ilgili URL parametrelerini kullanır.
- **YouTube Ülkesini Değiştir:** Panelde ayrı ülke/bölge seçicisi ekledim. YouTube'un `gl` tercihini ve ilgili URL parametrelerini kullanır.
- **İzleyici Modu:** Standart Oluştur/Yükle/Studio girişlerini gizleyen ve bilinen Studio/Yükleme rotalarını ana sayfaya yönlendiren görünüm kontrolü ekledim.
- Panel için genel özellik ayarı seçicisinin altyapısını ve dört ek kaynak userscript dosyasını ekledim.

### Kaldırıldı / ertelendi
- **Otomatik Oynatmayı Kapat** ve **Canlı Sohbeti Gizle** özelliklerini etkin panel ve manifest kayıtlarından çıkardım. Kaynak dosyalarını silmedim; düzeltme ve yeniden kabul testi için arşivde bıraktım.

### Davranış ve sınırlamalar
- İzleyici Modu, YouTube hesabının sunucu tarafındaki yetkilerini iptal etmez. Doğrudan API veya alternatif yollarla içerik üretimini kesin olarak engellemez.
- Dil ve ülke tercihleri YouTube'un PREF çerezi ile `hl`/`gl` parametrelerinin kabulüne bağlıdır; IP adresini veya hesap ülkesini değiştirmez.
- PiP kontrolü video oynatımını durdurmaz; yalnızca PiP davranışını engellemeyi hedefler.

### Doğrulama durumu
- Yeni özelliklerin otomatik kontrolleri ve Chrome/Firefox paketlemeleri CI ile doğrulanır. YouTube üzerindeki gerçek davranış için kendi canlı tarayıcı kabul testim esas alınır.

---

## 0.1.0-dev.7 — 2026-12-03

### Eklendi
- **Kompakt İzleme Görünümü:** İzleme sayfasındaki yan sütun küçük resim ve başlık düzenini CSS ile daha kompakt hale getiren özellik ekledim.

### Düzeltildi
- **Otomatik oynatma:** Oynatma listesi yöneticisinin yanında oynatıcıdaki autonav anahtarını da kontrol edecek şekilde düzelttim. Oynatıcı yeniden oluşturulduğunda önceki durumun geri yüklenmesini sağladım ve gereksiz gözlem süresini azalttım.
- **Canlı sohbet:** İlk sayfa yüklemesinden sonra DOM'a eklenen sohbet öğesinin de yakalanmasını ve YouTube SPA gezinmelerinde açık/kapalı durumunun korunmasını sağladım.

### Doğrulama durumu
- Bu sürümdeki otomatik oynatma ve canlı sohbet düzeltmeleri için gerçek YouTube davranışı ayrıca kabul testine tabidir.
- Önceki sürümdeki panel ve özellik davranışlarını Chrome ve Firefox üzerinde kendim test ettim. Bu kabul, dev.7 ile değişen iki özelliğin test edildiği anlamına gelmez.

---

## 0.1.0-dev.6 — 2026-12-03

### Eklendi
- **Katıl'a Özel Videoları Gizle:** Üyelere özel içerik rozetini taşıyan video kartlarını gizleyen özellik ekledim.
- **Canlı Sohbeti Gizle:** Canlı yayın sohbetini sayfa yüklenirken kapalı başlatan ve gezinmelerde kullanıcının durumunu korumayı hedefleyen özellik ekledim.
- **Otomatik Oynatmayı Kapat:** Oynatma listesi otomatik geçişini, ana sayfa önizlemesini, kanal tanıtım videosunu ve Shorts tekrarını kontrol eden özellik ekledim.

### Düzeltildi
- Paneldeki “Özellik ara” alanına yazılan Space, L, J ve benzeri tuşların YouTube oynatıcı kısayollarını tetiklemesi sorununu giderdim. Panel araması odaktayken klavye olaylarını sayfa kısayollarından ayırdım; metin girişinin normal davranışını korudum.
- Kapalı Shadow DOM içindeki odak takibini dikkate alacak şekilde klavye olaylarının yakalanmasını düzelttim.
- Kullanıcıya dönük açıklamalarda teknik “modül” ifadesi yerine “özellik” dilini kullandım.

### Teknik iyileştirmeler
- Oynatma listesi ve Shorts otomatik oynatma durumunun özellik kapatıldığında geri yüklenmesini sağladım.
- Canlı sohbet ve otomatik oynatma davranışlarını kaynak userscript'lerin gerçek kapsamına daha yakın hale getirdim.
- Gözlem ve DOM tarama davranışlarını gereksiz arka plan işini azaltacak şekilde düzenledim.

### Risk ve sınırlamalar
- Katıl filtresi YouTube'un rozet metnine ve diline bağlıdır; her yerel ayarda aynı kapsama sahip olduğu garanti edilmez.
- Canlı sohbet ve otomatik oynatma seçicileri YouTube arayüz değişikliklerinden etkilenebilir.
- YouTube'un otomatik oynatma anahtarı bulunamazsa ilgili durum değiştirilemeyebilir.

### Otomatik doğrulama
- GitHub Actions run [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) başarılı: statik kontrol, 20 otomatik test, Chrome/Firefox derlemeleri ve artifact yüklemeleri tamamlandı.
- Otomatik testler, gerçek YouTube arayüzündeki canlı davranışın yerine geçmez.

---

## 0.1.0-dev.5 — 2026-12-03

### Değiştirildi
- Kontrol panelini kategori başlıkları altında gruplanan, daha kompakt bir düzene geçirdim.
- Özellik kartlarını sadeleştirdim. Kartlarda özellik adı, sabitleme kontrolü ve açma/kapama anahtarı bulunur; uzun açıklamaları kartlardan kaldırdım.
- “Master Hub Bilgilendirme” alanını “efem360” olarak düzenledim. Bir özellik kartı seçildiğinde o özelliğin ayrıntılı açıklaması bu alanda gösterilir.
- Arama alanını marka başlığının yanına taşıdım ve boyutunu küçülttüm.
- Kategori yapısını Oynatıcı ve Abonelikler başlıklarıyla düzenledim; Görünüm ve kişiselleştirme, İçerik kontrolü ve Müzik kategorileri için altyapı hazırladım.
- Kaynak arşivini tek bir `sources/` klasöründe topladım. 19 ana kaynak ve 5 ek JavaScript dosyasını aynı dizine taşıdım; özgün kaynak içeriklerini korudum.
- Proje belgelerini kapsamları daha net olacak şekilde birleştirdim.
- Oynatma hızı modülünün DOM gözlem alanını tüm belge yerine YouTube oynatıcı köküyle sınırladım; eski video referanslarının modül değişiminde bırakılmasını sağladım.

### Eklendi
- **Sabit Özellikler:** Özellikleri yıldızla sabitleme, sabitler bölümünde yukarı/aşağı taşıyarak sıralama ve tercihi tarayıcı depolamasında koruma desteği ekledim.
- **Yeni özellik göstergesi:** Yeni işareti yalnızca yeni olarak tanımladığım özelliklerde görünür. Özellik ayrıntısı ilk kez açıldığında işaret kalıcı olarak kaldırılır.
- Özellik kategorileri ve ayrıntılı açıklama metadata'sı ekledim.
- Kaynak arşivi için giriş noktası ve kaynak köken açıklamaları ekledim.
- Mimari, geliştirme/test/CI, özellik envanteri, yol haritası, yayın ve lisans belgelerini birleştirilmiş sürümleriyle düzenledim.
- GitHub Actions üzerinden Chrome ve Firefox paketlerini artifact olarak üretme ve yükleme akışını ekledim.

### Düzeltildi
- YouTube sayfasındaki yüzen “YouTube Hub” açma düğmesini kaldırdım. Paneli Ctrl+Alt+Y kısayolu veya tarayıcı araç çubuğundaki eklenti simgesiyle açılacak şekilde düzenledim.
- Abone Kanal Vurgulayıcı işaretini yeşil yerine daha belirgin kırmızı metin, arka plan ve çerçeve vurgusuna çevirdim.
- Abonelik kaydı bulunamadığında doğrudan Abonelikler sayfasına yönlendiren düğme ekledim.

### Kaynak ve lisans denetimi
- Sekmeli Görünüm kaynağına ilişkin katalog bilgisini düzelttim; kaynağın üçüncü taraf Tabview kodu ve Vanilla JS Dialog bağımlılığı kullandığını belgeledim.
- Lisans bildirimlerinin ilk envanterini çıkardım. Lisans bildirimi bulunmayan kaynakları ve doğrulanması gereken upstream/üçüncü taraf bileşenleri işaretledim. Bu aşamada lisans incelemesini tamamlanmış saymadım.

### Kendi canlı kabul testim
- Panelin yeni düzenini ve o tarihe kadar mevcut işlevleri Chrome ve Firefox üzerinde kendim test ettim.
- Panel kısayolu ve kapatma davranışı, araç çubuğu simgesi, 0.5x–5.0x hız kontrolü, kırmızı abone vurgusu, abonelik yönlendirmesi, filtre geri yükleme, SPA gezinmesi ve ayar kalıcılığını doğruladım.
- Bu kabul kaydı dev.5 kapsamındaki testler içindir; sonraki sürümlerde eklenen özelliklerin test edildiği anlamına gelmez.

### Otomatik doğrulama
- CI üzerinde statik kontrol, otomatik testler, Chrome/Firefox paketlemeleri ve artifact yüklemeleri başarılı oldu.
- Bu sürümde kaynak arşivinin taşınması veya belgelerin düzenlenmesi, kaynakların tümünün eklenti modülü olarak etkinleştirildiği anlamına gelmez.

---

## 0.1.0-dev.4 — 2026-12-03

### Eklendi
- Panelin açılıp kapanması için tarayıcı araç çubuğu eklenti simgesini ekledim.

### Değiştirildi
- İlk basit paneli efem360 Google Control Panel görsel diline uyarladım.
- Paneli kategori ve özellik kartları kullanan daha kapsamlı bir düzene dönüştürdüm.
- YouTube sayfasındaki yüzen açma düğmesini kaldırdım; paneli Ctrl+Alt+Y kısayolu veya tarayıcı araç çubuğu simgesiyle açılacak şekilde düzenledim.
- Panelde özelliklerin bağımsız açılıp kapatılması ve kayıtlı ayarlarla çalışması için entegrasyonu geliştirdim.

### Sürüm kapsamı
- Bu sürümde yeni bir YouTube özellik modülü eklemedim. Oynatma Hızı, Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar özellikleri önceki geliştirme adımlarından gelen mevcut modüllerdi.

### Canlı kabul testi
- Oynatma hızı, abone kanal vurgulama ve yalnızca abonelik kanallarını gösterme özelliklerini Chrome üzerinde kendim test edip onayladım.
- Firefox manuel kabul testi bu sürüm kaydında henüz raporlanmamıştı.

---

## 0.1.0-dev.2 — 2026-12-03

### Eklendi
- **Abone Kanal Vurgulayıcı:** Abonelikler sayfasında görünen kanal kimliği ve handle bilgilerini yerel depolamaya kaydeden ilk modülü ekledim.
- Abone olunan kanalların kimliklerini kullanarak sayfalardaki kanal bağlantılarını tanıma ve vurgulama altyapısını oluşturdum.
- **Yalnızca Abone Olunan Kanallar** filtresinin ilk sürümünü ekledim. Filtre, abonelik kaydındaki kanal kimlikleri ve handle bilgileriyle eşleşen içerikleri korur.
- Modül kayıtlarını panel ve tarayıcı paketlerine bağladım.

### Teknik iyileştirmeler
- Abonelik kaydını yalnızca ilgili kanal renderer öğelerinden toplamaya odakladım.
- Kanal kimliği ve handle eşleştirmesini ortak abonelik kaydı üzerinden yürüttüm.
- Özelliklerin kapatılmasında gözlemcilerin, olay dinleyicilerinin ve eklenen işaretlerin temizlenmesini sağlayan yaşam döngüsü davranışını ekledim.

---

## 0.1.0-dev.1 — İlk altyapı

### Eklendi
- Chrome ve Firefox için Manifest V3 yapılandırmalarını oluşturdum.
- Modül yaşam döngüsü yöneticisini ve tarayıcı yerel depolama adaptörünü ekledim.
- Ctrl+Alt+Y kısayoluyla açılan kompakt kontrol panelini oluşturdum.
- **Oynatma Hızı:** YouTube oynatıcısında 0.5x–5.0x aralığında, 0.5 artışlı hız kontrolünün ilk WebExtension uygulamasını ekledim.
- Statik kontrol, otomatik test iskeleti ve GitHub Actions paketleme akışını oluşturdum.

### İlk sürümdeki sınırlamalar
- Kaynak havuzundaki diğer özellikler henüz eklentiye taşınmamıştı.
- Gerçek Chrome/Firefox kabul testleri henüz yapılmamıştı.
- Kaynak başlıklarındaki lisans metadata'sı o tarihte net değildi; proje sahibinin sonraki açıklamasına göre bu başlıklar hayalidir ve aktarım engeli değildir.

---

## Sürüm geçmişi hakkında not

Git geçmişinde 0.1.0-dev.3 için ayrı bir sürüm numarası/artış kaydı bulamadım. Bu nedenle dev.3 için özellik veya değişiklik uydurup ayrı bir sürüm bölümü oluşturmadım.


### Canlı kabul geri bildirimi — 2026-12-06

Kullanıcı dev.21 paketini CI sonrasında test etti. Sekmeler arası modül/ayar senkronizasyonu (değişken yayılım gecikmesiyle), Diğer sekmesindeki üç bağımsız bölüm ve altı görsel izleme yerleşimi önizlemesi başarılı oldu. Araç çubuğu ikonları canlı kullanımda başarısız; içe aktarma farkı kırmızı işaretleri görünmedi; Hızlı Erişim / Ortak API Anahtarı / Ayarları İçe Aktar kontrolleri yalnızca Diğer sekmesinde olmaları gerekirken Özellikler alanında da göründü. Bunlar açık hatalardır, kabul edilmiş düzeltmeler değildir. PR #5, düzeltilip Chrome ve Firefox'ta yeniden test edilmeden birleştirilmemelidir.


## [0.1.0-dev.25] — Ortak DOM Mutation Bus altyapısı

### Eklendi
- Aynı DOM kökü için tek MutationObserver paylaşan `YTMH.DOMMutationBus` eklendi.
- CSS seçici abonelikleri, attribute filtrelerinin birleşimi, varsayılan sığ eşleme, isteğe bağlı `deep: true`, callback hata izolasyonu ve unsubscribe/cleanup desteği eklendi.
- Chrome ve Firefox manifestlerine ortak altyapı dosyası eklendi.
- Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar ortak bus'a taşındı; bağımsız observer yerine abonelik/unsubscribe yaşam döngüsünü kullanıyor.
- Paylaşılan observer, attribute filtreleme, sığ/derin eşleme ve abonelik temizliği için testler eklendi.

### Kapsam notu
- Diğer feature modülleri henüz bus'a taşınmadı; migrasyonlar ayrı regresyon testleriyle kademeli yapılacak.
