# Özellik Envanteri ve Taşıma Durumu

## Durum tanımları

- **Arşivlendi:** Özgün kaynak depoda bulunur; eklentiye taşındığı anlamına gelmez.
- **Analiz bekliyor:** Kaynak davranışları, izinleri ve riskleri henüz tam çıkarılmadı.
- **Geliştiriliyor:** WebExtension uygulaması var ancak kabul kriterleri tamamlanmadı.
- **Doğrulandı:** Otomatik test ve ilgili tarayıcı kabul testleri başarıyla kaydedildi.
- **Engelli:** Kaynak belirsizliği, lisans, güvenlik veya platform kısıtı çözülmeden ilerlenmez.

## Ana kaynak havuzu

| Kaynak dosya | Hedef modül | İşlev | Durum |
|---|---|---|---|
| `efem360 Master-Hub.js` | `control-panel` | Eski userscript merkez paneli ve modül tanımları | Referans; v2.2.0 içindeki Shorts, masthead ve otomatik beğeni işlevlerinden üçü dev.13'te ayrı modüllere taşındı |
| `efem360 YouTube Abone Kanal Vurgulayıcı.js` | `subscribed-channel-highlighter` | Abonelikler sayfasında yüklenen kanal kimliği/handle kayıtlarını saklar ve eşleşen bağlantıları kırmızı vurgular | Chrome ve Firefox üzerinde kendi kabul testlerimde başarılı |
| `efem360 YouTube Abonelik Filtresi.js` | `subscriptions-only-feed` | Ana sayfa ve izleme önerilerinde kimliği eşleşen abone dışı video kartlarını gizleme | Chrome ve Firefox üzerinde kendi kabul testlerimde başarılı |
| `efem360 YouTube Akıllı Otomatik Beğeni.js` | — | Ayrı GPL-3.0 userscript; kendi sayaç/ayar uygulaması | Taşınmadı; Master Hub MIT sürümünden bağımsız kaynak incelemesi bekliyor |
| `efem360 Master-Hub.js` (MIT, v2.2.0) | `auto-like-at-progress` | Seçilen izlenme yüzdesinde video başına bir kez otomatik beğeni | dev.13 beğeni işlemi canlı testte çalıştı; dev.14 panel sayacını anlık güncelliyor |
| `efem360 YouTube Canlı Sohbeti Varsayılan Olarak Gizle.js` | `hide-live-chat` | Canlı sohbeti gizleme | Ertelendi: dev.8 aktif paketinden çıkarıldı; kaynak korundu |
| `efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js` | `rainbow-theme` | Oynatıcı ilerleme çubuğu, düğme hover efektleri ve küçük resim animasyonları | dev.12 düzeltmesi Chrome ve Firefox canlı kabulünden geçti |
| `efem360 YouTube Hız Kontrol Paneli.js` | `playback-speed-panel` | 0.5x–5.0x hız kontrolü | Chrome ve Firefox üzerinde kendi kabul testlerimde başarılı |
| `efem360 YouTube Katıla Özel Videoları Gizle.js` | `hide-members-only` | Katıl özel içerik kartlarını gizleme | dev.11 rozeti algılama düzeltmesi kullanıcı tarafından dev.12 canlı kabulinde başarılı olarak doğrulandı |
| `efem360 YouTube Kompakt İzleme Görünümü.js` | `compact-watch-layout` | İzleme sayfası yan sütun küçük resimlerini küçültme ve başlık tipografisini düzenleme | CSS-only ilk taşıma eklendi; canlı kabul testi bekliyor |
| `efem360 YouTube Kullanıcı Engelleyici.js` | `channel-user-blocklist` | Kanal/video/yorum karaliste ve beyazliste | Analiz bekliyor |
| `efem360 YouTube Music Kontrol Merkezi.js` | `youtube-music-control` | Music kontrol paneli, EQ, tema, tekrar, cache ve ek kontroller | Analiz bekliyor |
| `efem360 YouTube Otomatik Oynatmayı Kapat.js` | `disable-autoplay` | Otomatik oynatmayı kapatma | Ertelendi: dev.8 aktif paketinden çıkarıldı; kaynak korundu |
| `efem360 YouTube Otomatik Özetleyici.js` | `auto-summarize` | Ask paneline özet istemi gönderme | Analiz bekliyor |
| `efem360 YouTube Premium Logo.js` | `premium-style-logo` | Oturum açmış masaüstü YouTube'da orijinal SVG logoyu Premium tarzı SVG ile değiştirme | dev.12 düzeltmesi Chrome ve Firefox canlı kabulünden geçti |
| `efem360 YouTube Sekmeli Görünüm.js` | `tabbed-view` | Sekmeli izleme arayüzü; üçüncü taraf CSS/JavaScript ve Vanilla JS Dialog bağımlılığı içerir | Engelli: bağımlılık ve lisans denetimi gerekli |
| `efem360 YouTube Yapay Zeka İçerik Filtresi.js` | `ai-content-filter` | AI etiketi taşıyan içerikleri filtreleme | Analiz bekliyor |
| `efem360 YouTube Yaş Sınırı Atlama.js` | `age-restriction-bypass` | Harici proxy üzerinden yaş kısıtlaması aşma girişimi | Güvenlik incelemesi gerekli |
| `efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js` | `comments-layout-cleanup` | Yorumları yan sütuna taşıma ve düzen temizliği | Analiz/lisans uyumluluğu bekliyor; GPL-3.0 kaynağı |
| `efem360 YouTube Yorumcu İsimlerini Göster.js` | `show-commenter-channel-names` | Yorumlarda kanal adını gösterme | Analiz bekliyor |
| Kullanıcı isteği (dev.13) | `hide-comments` | YouTube yorum kapsayıcılarını ve desteklenen yorum renderer'larını gizle/göster | dev.13 eklendi; canlı testte çalıştığı doğrulandı |
| `efem360 Master-Hub.js` (MIT, v2.2.0) | `hide-masthead` | Üst çubuğu saydamlaştır; hover/klavye odağında göster | dev.13 eklendi; canlı testte çalıştığı doğrulandı |
| `efem360 Master-Hub.js` (MIT, v2.2.0) | `shorts-auto-skip` | Shorts %98'e ulaştığında veya bittiğinde sonraki videoya geç | dev.13 eklendi; kullanıcı canlı testinde çalıştığı doğrulandı |\n| `efem360 Master-Hub.js` (MIT, v2.2.0) | `hide-shorts` | Akışlardaki Shorts kartlarını gizle | dev.15 eklendi; otomatik test var, canlı kabul bekliyor |\n| `efem360 Master-Hub.js` (MIT, v2.2.0) | `comments-side` | Geniş ekranda yorumları yan sütuna taşı | dev.15 eklendi; otomatik test var, canlı kabul bekliyor |\n| `efem360 Master-Hub.js` (MIT, v2.2.0) | `hide-community-posts` | Akışlardaki topluluk gönderilerini gizle | dev.15 eklendi; otomatik test var, canlı kabul bekliyor |\n| `efem360 Master-Hub.js` (MIT, v2.2.0) | `hide-feed-ads` | YouTube akış reklam kartlarını gizle | dev.15 eklendi; otomatik test var, canlı kabul bekliyor |

## İlk taşınan abonelik modülü — geliştirme kapsamı

`src/modules/subscribed-channel-highlighter.js` eklentiye eklendi ve iki tarayıcı manifestine bağlandı. Modül etkinleştirildiğinde `/feed/channels` sayfasında DOM'a yüklenmiş `ytd-channel-renderer` ve `ytd-grid-channel-renderer` öğelerinden kanal kimliği/handle ve görünen adı toplar; kayıtları `browser.storage.local`/`chrome.storage.local` altında `subscriptions.records` anahtarıyla saklar. Daha sonra eşleşen kanal bağlantılarına kırmızı vurgu uygular (kırmızı metin, arka plan ve çerçeve).

**Sınırlar:** Bu ilk taşıma otomatik tüm sayfaları dolaşmaz; kullanıcı `/feed/channels` sayfasında aşağı kaydırdıkça yüklenen kanal öğelerini kaydeder. Kayıtları otomatik silmez; yanlış eksik yükleme nedeniyle abonelik listesinin topluca boşaltılması önlenir. Eski userscript'in InnerTube continuation/otomatik tam senkronizasyonu ve isim transliterasyon eşleştirmesi taşınmadı. Yalnızca tam kanal ID'si veya handle eşleşmesi kullanılır. Bu nedenle tam abonelik filtresi değildir. 3 Aralık 2026 tarihinde Chrome ve Firefox üzerinde kendi kabul testlerimde başarıyla doğruladım.

### Abonelik akışı filtresi — ilk WebExtension taşıması

`src/modules/subscriptions-only-feed.js` aynı `subscriptions.records` deposunu kullanır. Ana sayfa, Keşfet, Trendler, Gaming, Podcast ve izleme sayfası yan önerilerinde tanımlı video kartlarını tarar. Kanal kimliği veya handle kayıtlı aboneliklerle eşleşiyorsa kartı bırakır; kimliği belirlenebilen ancak abonelikte bulunmayan kartı gizler. Kanal kimliği bulunamayan kartı **gizlemez**. Modül, abonelik kaydı yoksa etkinleşmeyi reddeder.

Bu, özgün userscript'in tüm eşleştirme ve InnerTube payload analizinin birebir taşınması değildir. İsim benzerliği/transliterasyon, video ID payload indeksi, otomatik devam yükleme ve öneri akışını otomatik doldurma henüz yoktur. Gözlemci ve gizlenen kart işaretleri modül kapatıldığında temizlenir. 3 Aralık 2026 tarihinde Chrome ve Firefox üzerinde kendi kabul testlerimde başarıyla doğruladım.

## Ek kaynaklar

Aşağıdaki beş dosya ayrıca sağlanan kaynaklardır. Ana havuzdaki benzer isimli dosyalarla otomatik olarak birleştirilmemiştir.

| Kaynak dosya | Kaynaktaki işlev / kapsam | İnceleme notu |
|---|---|---|
| `Master-Hub.js` | YouTube Kontrol Merkezi v2.2.0; modül paneli, otomatik beğeni, karaliste, Shorts geçişi, üst bar gizleme, dislike, Premium logo ve yorum düzeni | Kendi sağladığım ayrı sürüm referansı |
| `Youtube Music Control paneli.js` | YouTube Music için tema, EQ, otomatik duraklatma, reklam geçişi, tekrar ve yerel cache | Çok kapsamlı; alt özelliklere ayrılarak taşınmalı |
| `Youtube Otomatik Soru Sordur.js` | YouTube Ask paneline otomatik özet istemi; kısayollar ve playlist davranışı | Ask arayüzü ve selector dayanıklılığı incelenmeli |
| `Youtube Abone Kontrolü yap.js` | Abonelik listesini kanal kimlikleriyle eşleştirme, senkronizasyon ve kanal vurgulama | Senkronizasyon süresi, DOM taraması ve veri saklama incelenmeli |
| `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` | Önerileri kayıtlı abonelik listesine göre filtreleme | Büyük feed performansı ve kimlik eşleştirmesi incelenmeli |

## Bilinen kaynak riskleri

1. **Sekmeli Görünüm:** Kaynak, başka bir projeden alınmış transpile edilmiş kod olduğunu açıkça belirtiyor; ayrıca uzaktaki CSS/JavaScript kaynaklarına ve üçüncü taraf Vanilla JS Dialog betiğine referans veriyor. Önceki katalogdaki “Yaş Sınırı Atlama ile byte-byte aynı” notu yanlıştı. Bağımlılıkların sabitlenmesi, lisanslarının doğrulanması ve uzaktan kod çalıştırma gereksiniminin kaldırılması değerlendirilmeden taşınmayacak.
2. **Yaş Sınırı Atlama:** Proxy uç noktaları, veri aktarımı ve platform kuralları güvenlik incelemesi gerektirir. Bu davranış varsayılan kapsamda etkinleştirilmeyecek.
3. **Kullanıcı Engelleyici:** Eski sürümde harici GM4 polyfill bağımlılığı bulunduğu bildirilmiştir. Uzaktan çalıştırılabilir kod kullanılmadan yeniden tasarlanmalıdır.
4. **Otomatik Özetleyici:** YouTube Ask panelinin dinamik DOM yapısına bağlıdır; arayüz değişikliklerine karşı test gerekir.
5. **YouTube Music:** Ses işleme ve cache gibi özellikler CPU, bellek, izin ve veri saklama etkileriyle ayrı ayrı ölçülmelidir.

## Tamamlanma ölçütü

Bir modül ancak kaynak davranışı incelenmiş, ayarları belgelenmiş, izinleri gerekçelendirilmiş, cleanup uygulanmış, otomatik testleri eklenmiş ve hedef tarayıcılarda kabul testleri geçmişse **doğrulandı** olarak işaretlenir. Kaynak dosyanın arşivlenmiş olması taşıma kanıtı değildir.


## 3 Aralık 2026 — Kendi kabul testim

Son geliştirme paketindeki paneli ve mevcut üç modülün tüm işlevlerini Chrome ve Firefox üzerinde kendim test ettim; testlerim başarılı oldu.

- Panelin Ctrl+Alt+Y ve araç çubuğu simgesiyle açılması/kapanması; X ile kapatma.
- YouTube içinde yüzen açma düğmesinin bulunmaması.
- Hız Kontrol Paneli'nin 0.5x–5.0x aralığında 0.5x adımlarla çalışması.
- Abone Kanal Vurgulayıcı'nın kırmızı vurgusu ve abonelik listesi kaydı.
- Yalnızca Abone Olunan Kanallar filtresi, kayıt yokken yönlendirme, filtre kapatıldığında kartların geri yüklenmesi.
- SPA gezinmesi ve ayarların yeniden yükleme sonrasında korunması.

Bu sonuçlar kendi manuel tarayıcı kabul testlerimdir; otomatik test veya CI sonucu değildir.

## Panel tasarımı

Panelin görsel dili, kendi [efem360 Google Control Panel](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-Google-ControlPanel) çalışmasından uyarlanmıştır: lacivert/mor degradeli başlık, altın vurgulu bilgilendirme alanı, koyu kart yüzeyleri, sekmeler, kompakt tipografi ve yumuşak kenarlar. Google panelinin arama/çeviri/OSINT işlevleri taşınmamıştır; yalnızca YouTube Hub'ın modül yönetimi için uygun sunum dili uygulanmıştır. YouTube Hub paneli sayfa içi açma düğmesi üretmez.


## Panel kategorileri ve metadata sözleşmesi

Yeni modüller aşağıdaki metadata alanlarını sağlamalıdır:

- `category`: Özelliğin ait olduğu grup. Mevcut gruplar Oynatıcı, Abonelikler, Görünüm ve kişiselleştirme, İçerik kontrolü, Müzik ve Diğer.
- `details`: Panelde özellik kartına tıklandığında “efem360” alanında gösterilecek ayrıntılı açıklama.
- `introducedInVersion`: Özelliğin ilk eklendiği geliştirme sürümünü belirtir. `entry.js`, yalnızca bu değer mevcut paket sürümüyle aynıysa `isNew` işaretini etkinleştirir. Böylece önceki sürümlerde eklenen özellikler sonraki güncellemelerde yeniden kırmızı işaret almaz. Yeni işaret, ayrıntı kartı ikinci kez açıldığında kalıcı olarak kaybolur.

Kullanıcı modülü yıldızla Sabit bölümüne alabilir. Sabitlenen öğelerin sırası yukarı/aşağı kontrolleriyle değiştirilir ve `panel.pinnedModules` anahtarında saklanır. Modülün kategori ve sabitleme tercihleri, işlevsel modül etkinlik ayarlarından bağımsızdır.

## Modül kayıt standardı

Yeni bir modül eklendiğinde veya mevcut modülün davranışı değiştirildiğinde bu envanter aynı çalışma kapsamında güncellenir. Her kayıt mümkün olduğunda şu bilgileri içermelidir: kaynak dosya ve köken, hedef modül, kullanıcıya görünen davranış, ayarlar ve varsayılanlar, gerekli izinler/harici bağımlılıklar, eklenme veya değişiklik gerekçesi, beklenen faydalar, dezavantajlar ve riskler, bilinen sınırlamalar, test kapsamı ve doğrulama kaynağı.

Bir özellik ertelenirse veya kapsam dışı bırakılırsa yalnızca durum etiketi değiştirilmez; gerekçe ve yeniden değerlendirme koşulu da yazılır. Kaynakta bulunan ancak ürüne taşınmayan davranışlar taşınmış gibi gösterilmez. Kullanıcı kabulü, otomatik test ve CI kanıtları ayrı tanımlanır.


## 0.1.0-dev.7 ile eklenen ve düzeltilen özellikler

| Özellik | Kaynak / uygulama | Davranış | Gerekçe ve fayda | Dezavantaj / risk | Doğrulama |
|---|---|---|---|---|---|
| Katıl'a Özel Videoları Gizle | Yeni WebExtension uygulaması; özgün userscript kaynaklarından doğrudan kod kopyalanmadı | YouTube video kartlarındaki "Üyelere özel"/"Members only" etiketlerini arar ve eşleşen kartı gizler | Üyelik gerektiren içeriklerin önerilerde yer kaplamasını önler | YouTube'un etiket metnine ve DOM yapısına bağlıdır; farklı dil/etiket varyasyonları kaçabilir. Etiket eşleşmesi yanlış pozitif üretebilir | CI statik testleri ve Chrome/Firefox paketleri başarılı; canlı tarayıcı kabulü bekliyor |
| Canlı Sohbeti Gizle | `Youtube Otomatik Soru Sordur.js` içindeki sohbet gizleme davranışından bağımsız, küçük CSS tabanlı uygulama | YouTube sayfa verisindeki canlı sohbet başlangıç durumunu kapalı yapar; gezinme sırasında kullanıcının mevcut durumunu korur | İzleme alanını sadeleştirir | Sohbet DOM hedefleri YouTube tarafından değiştirilebilir; sohbet mesajlarını veya yorumları silmez | CI statik testleri ve Chrome/Firefox paketleri başarılı; canlı tarayıcı kabulü bekliyor |
| Otomatik Oynatmayı Kapat | Yeni WebExtension uygulaması | Oynatıcıdaki otomatik oynatma anahtarını açık bulursa kapatır; SPA gezinmesinde tekrar kontrol eder | Video bitince başka videonun kendiliğinden başlamasını önler | YouTube kontrolünün bulunmasına ve durum bilgisinin DOM'da sunulmasına bağlıdır; bulunamazsa sessizce işlem yapmaz | Statik test eklendi; Chrome/Firefox canlı kabulü bekliyor |

### Panel arama alanı klavye izolasyonu

Arama alanında yazılan Space, L, J, K gibi tuşlar YouTube oynatıcı kısayollarını tetiklememelidir. Kapalı Shadow DOM nedeniyle dışarıdaki olay yolunda input öğesi görünmez. Arama alanının focus/blur durumu içeride izlenir; alan odaktayken panel host'una ulaşan keydown/keyup/keypress olayları window capture aşamasında durdurulur. Tarayıcının metin girişine yönelik varsayılan davranışı engellenmez. Böylece arama kutusuna yazı yazılabilirken olayların YouTube'un document seviyesindeki kısayol dinleyicilerine ulaşması önlenir. Bu düzeltmenin gerçek Chrome ve Firefox üzerinde ayrıca doğrulanması gerekir.


## Test kaydım — dev.5 kabulü ve dev.6 kapsamı

Dev.5 panel yenilemesinde istediğim düzeltmeleri ve o tarihteki tüm işlevleri kendim kontrol ettim; önceki panel ve üç özellik için kabul testlerim başarılı oldu. Dev.6 ile eklenen arama klavye izolasyonu ve üç yeni özellik bu kabul beyanının kapsamına dahil değildir; ayrı test bekler.

Sağlanan beş ek JavaScript kaynağının tamamı henüz eklentiye taşınmış değildir. Özellikle `Youtube Music Control paneli.js` içindeki ses akışına müdahale, IndexedDB cache ve AudioContext işlemleri; `Youtube Otomatik Soru Sordur.js` içindeki Ask paneli otomasyonu; `Youtube Abone Kontrolü yap.js` içindeki gelişmiş senkronizasyon ve eski `Master-Hub.js` içindeki kalan özellikler ayrı inceleme/taşıma işidir. Kaynak arşivinde bulunmaları, çalışan eklenti özelliği oldukları anlamına gelmez.


## CI doğrulaması — 0.1.0-dev.6

GitHub Actions run [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) commit `b7b951a53c19317099ac853c20d69baabe579e20d337fba0b109633628d85077` üzerinde başarılı tamamlandı. `npm run check`, `npm test` (20 test), Chrome build, Firefox build ve iki artifact yüklemesi başarılıdır. Bu sonuçlar kod/test/paket doğrulamasıdır; YouTube üzerinde gerçek Chrome/Firefox kullanıcı kabul testinin yerine geçmez.


## 0.1.0-dev.7 — test sonuçlarım ve yeni özellik

Chrome ve Firefox üzerinde yaklaşık 100 test yaptım. Otomatik Oynatmayı Kapat ve Canlı Sohbeti Varsayılan Olarak Gizle dışındaki işlevleri sorunsuz doğruladım. Bu iki özellik için düzeltme yapıldı; yeniden tarayıcı kabulü bekleniyor.

| Özellik | Değişiklik | Performans / risk | Durum |
|---|---|---|---|
| Otomatik Oynatmayı Kapat | Oynatma listesi yöneticisi ve oynatıcı autonav anahtarı kontrol edilir. Manager keşfi tamamlanınca geçici observer kaldırılır. | Sürekli polling yok; YouTube olayları ve kısa debounce. Platform selector değişiklikleri risktir. | Düzeltildi; Chrome/Firefox yeniden testi bekliyor |
| Canlı Sohbeti Gizle | Geç oluşturulan #chat öğesi DOM ekleme gözlemiyle yakalanır; sayfa geçişlerinde sohbet durumu taşınır. | Interval yok; DOM ekleme observer'ı. | Düzeltildi; Chrome/Firefox yeniden testi bekliyor |
| Kompakt İzleme Görünümü | Yan sütun küçük resimleri %33 genişliğe çekilir, başlık tipi düzenlenir. | CSS-only; timer/observer yok. YouTube sınıf değişimi riski var. | Eklendi; canlı kabul bekliyor |

## 0.1.0-dev.8 — yeni özellikler

| Kaynak dosya | Hedef modül | İşlev | Durum |
|---|---|---|---|
| `efem360 YouTube Resim İçinde Resim Kontrolü.js` | `disable-picture-in-picture` | PiP penceresini engeller; video sekmede oynar | İlk taşıma eklendi; kabul testi bekliyor |
| `efem360 YouTube Dil Seçimi.js` | `youtube-language` | Panelden YouTube arayüz dili seçimi | İlk taşıma eklendi; PREF/hl testi bekliyor |
| `efem360 YouTube Ülke Seçimi.js` | `youtube-region` | Panelden YouTube ülke/bölge seçimi | İlk taşıma eklendi; bölgesel sonuç testi bekliyor |
| `efem360 YouTube İzleyici Modu.js` | `viewer-mode` | Oluştur/Yükle/Studio girişlerini gizleme | dev.12 düzeltmesi Chrome ve Firefox canlı kabulünden geçti |

### PiP kontrolü
Video öğelerinin `disablePictureInPicture` özelliği ve `disablepictureinpicture` niteliği kullanılır. Dinamik video öğeleri tek DOM gözlemcisiyle yakalanır. PiP düğmesi gizlenir. Kapatıldığında önceki video ayarları geri yüklenir. Video oynatımı durdurulmaz. Chrome otomatik PiP davranışı ayrıca test edilmelidir.

### Dil ve ülke seçimi
Ayrı modüllerdir. Paneldeki select kontrolleri `hl` veya `gl` tercihini günceller; PREF çerezindeki diğer parçalar korunmaya çalışılır ve sayfa yeniden yüklenir. Google hesabının genel dili, gerçek ülke veya IP konumu değişmez. Tarayıcı çerez politikaları ve YouTube'un PREF biçimi risk oluşturur.

### İzleyici Modu
Oluştur/Yükle/Studio bağlantılarını DOM değişimlerinde gizler; bilinen `/studio`, `/upload` ve `/create` rotalarını ana sayfaya yönlendirir. İstemci tarafı arayüz kısıtlamasıdır; sunucu tarafı yetkileri iptal etmez ve içerik üretimini kesin olarak engelleme garantisi vermez.

### Ertelenen özellikler
`hide-live-chat` ve `disable-autoplay` kaynakları korunmuştur ancak dev.8 aktif panel/manifest yükleme listesinden çıkarılmıştır. Yaptığım testlerde beklenen şekilde çalışmadıkları için sonraki düzeltme turuna erteledim.


## 0.1.0-dev.9 — görünüm modülleri

| Kaynak | Modül | Taşınan davranış | Bilinçli kapsam farkı |
|---|---|---|---|
| `efem360 YouTube Premium Logo.js` | `premium-style-logo` | Oturum açmış masaüstü YouTube logosunun SVG içeriği kaynak Premium tasarımıyla değiştirilir; kapatıldığında orijinal SVG geri yüklenir. | Kaynaktaki SVG içeriği doğrudan değiştirilmedi; YouTube logosunun SVG'sini bozma ve Trusted Types uyumluluk riski yerine CSS etiketi kullanıldı. Premium aboneliği/özellikleri sağlamaz. |
| `efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js` | `rainbow-theme` | Oynatıcı ilerleme çubuğu renk döngüsü, bazı oynatıcı düğmelerinde hover parıltısı ve küçük resim büyütme efekti. | Kaynağın tüm sayfaya yayılan scrollbar ve genel stil kuralları taşınmadı. Yalnızca hedefli CSS kullanıldı; `prefers-reduced-motion` dikkate alınır. |

Her iki modül varsayılan olarak kapalıdır. Stil etiketleri modül kapatıldığında kaldırılır. CI statik kontrolleri ve Chrome/Firefox paket üretimi canlı YouTube kabul testinin yerine geçmez.


## 0.1.0-dev.10 — ortak API ayarı ve Otomatik Özetleyici düzeltmesi

- “Kısayollar ve bilgi” sekmesindeki “Panel kullanımı” açıklamasını kaldırdım; ortak API anahtarı alanını aynı sekmeye taşıdım.
- Ortak anahtar `settings.apiKey` depolama anahtarında tutulur. Modüller `YTMH.storage.apiKey.get()`, `set(value)` ve `clear()` arayüzünü kullanmalıdır. Anahtar eklenti yerel depolamasında düz metin olarak saklanır; modüller dışında hiçbir yere otomatik gönderilmez.
- Otomatik Özetleyici kaynak kodunda Türkçe Ask/Soru ve özet düğmesi etiketlerini genişlettim. Türkçe arayüz dili için Türkçe istem ekledim. Bu kaynak değişikliği henüz WebExtension modülü değildir; canlı YouTube kabul testi yapılmadan `src/modules/` altına taşınmayacak ve manifestlere eklenmeyecektir.


## 0.1.0-dev.13 — yeni işlevler

- `hide-comments`: İstek üzerine geliştirilen bağımsız CSS modülü. Watch, yorum dizileri, yanıtlar ve desteklenen mobil/Studio yorum renderer'larını hedefler. Kapatıldığında yalnızca kendi stilini kaldırır; yorum verisini değiştirmez.
- `hide-masthead`: `efem360 Master-Hub.js` v2.2.0 (MIT) içindeki Üst Bar Gizle işlevinin bağımsız WebExtension uyarlaması.
- `shorts-auto-skip`: Aynı Master Hub kaynağındaki Shorts otomatik geçiş işlevinin olay odaklı uyarlaması. Kaynaktaki 150 ms polling yerine video `timeupdate` ve `ended` olaylarını kullanır; gecikme ayarı eklenti depolamasında tutulur.
- `auto-like-at-progress`: Aynı MIT Master Hub kaynağındaki otomatik beğeni işlevinin bağımsız uyarlaması. Varsayılan eşik %50, elle girilen eşik %1–%100; video başına tek işlem ve yerel toplam sayaç.
- Bu dört yeni modül Chrome ve Firefox manifestlerine eklendi. Ek host/clipboard/ağ izni gerektirmez.
- Yeni kırmızı nokta yalnızca `introducedInVersion === BUILD_VERSION` olan modüllerde görünür. Önceki özelliklerin eski `isNew: true` tanımları artık sürüm karşılaştırmasıyla bastırılır.
- dev.12 düzeltmelerinin Chrome ve Firefox canlı kabul testleri kullanıcı tarafından başarılı olarak doğrulandı. dev.13 modüllerinin canlı kabulü bekleniyor.

### Master Hub v2.2.0 kaynak havuzundan henüz taşınmayan ana işlevler

| Kaynak işlevi | Durum / sonraki işlem |
|---|---|
| Karaliste / beyazliste | Ayrı veri modeli, kullanıcı arayüzü, eşleştirme ve kaynak temizliği gerekiyor; kaynakta yoğun DOM taraması var. |
| Return YouTube Dislike | Harici Return YouTube Dislike API çağrısı, istek sınırları, hata/önbellek davranışı ve izinler incelenmeden taşınmayacak. |
| Yorumları Yana Taşı | Ana kaynak GPL-3.0 yorum sütunu betiğiyle benzer davranış içeriyor; lisans ve CSS çakışması çözülmeden taşınmayacak. |
| Premium Logo | dev.9/dev.12 hattında ayrı modül olarak taşındı; dev.12 canlı Chrome/Firefox kabulü başarılı. |

### Diğer kaynak havuzundaki önemli bekleyen işler

- YouTube Music Kontrol Merkezi: tema, EQ, tekrar, reklam geçişi, otomatik duraklatma ve cache birbirinden ayrı alt özellikler olarak incelenecek. Ses akışına müdahale ve IndexedDB davranışı ayrı güvenlik/perf ölçümü gerektirir.
- Otomatik Özetleyici: ortak API anahtarı ve Ask paneliyle ilişkili kaynak düzeltmeleri var; canlı işlev doğrulaması ve izin gereksinimi tamamlanmadan etkin modül yapılmayacak.
- Abone Kontrolü: tam sayfalama, ilerleme, iptal ve kısmi hata korumalı senkronizasyon sonraki abonelik altyapısı işi.
- AI içerik filtresi: kaynak davranışı ve upstream MIT atfı/lisansı doğrulanacak.
- Yorumcu isimlerini göster: kaynakta sabit API anahtarı yer tutucusu ve çoklu YouTube host kapsamı bulunuyor; anahtar/host ve API tasarımı çözülmeden taşınmayacak.


CI run [47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209) \\`npm run check\\`, 48 otomatik test, Chrome/Firefox build ve iki artifact yüklemesini başarıyla tamamladı. dev.13 yeni özellikleri için canlı tarayıcı kabulü henüz yapılmadı.


## dev.14 panel iyileştirmeleri

- Otomatik Beğeni sayacı panelde açıkken anlık güncellenecek şekilde bağlandı; aynı video kimliği aynı oturumda tekrar sayılmaz.
- Beğeni eşiği 1–100 arası elle girilir ve Onayla düğmesiyle kaydedilir.
- Oynatıcı ve Abonelikler dahil kategori başlıkları daraltılıp açılabilir; ilk açılışta kapalıdır. Sabit bölümü ayrı ve açık kalır.
- Kısayollar ve bilgi alanına YouTube sayfa bağlantıları, hesap ayarları ve kimlik kopyalama düğmeleri eklendi.
- Özellik açıklamalarını günlük kullanıcı diline sadeleştirdim.
- GitHub Actions run [47197629409](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47197629409) başarılı; `npm run check`, 49/49 test ve Chrome/Firefox paketlemeleri geçti. Canlı kabul bekliyor.


## 0.1.0-dev.15 — panel düzeltmeleri ve dört yeni özellik

| Modül | Kaynak | Davranış | Durum |
|---|---|---|---|
| `hide-shorts` | `sources/efem360 Master-Hub.js` (MIT) | Ana sayfa/arama/öneri kartlarındaki Shorts alanlarını CSS ile gizler | Varsayılan kapalı; stil temizliği ve kaynak eşlemesi otomatik testli; canlı kabul bekliyor |
| `comments-side` | `sources/efem360 Master-Hub.js` (MIT) | 1100 px ve üzeri ekranlarda yorumları öneri sütunundan önceki yan alana yerleştirir | Varsayılan kapalı; stil temizliği otomatik testli; canlı kabul bekliyor |
| `hide-community-posts` | `sources/efem360 Master-Hub.js` (MIT) | Akışlardaki topluluk gönderisi renderer'larını gizler | Varsayılan kapalı; stil temizliği otomatik testli; canlı kabul bekliyor |
| `hide-feed-ads` | `sources/efem360 Master-Hub.js` (MIT) | Bilinen YouTube akış reklam renderer'larını gizler | Varsayılan kapalı; stil temizliği otomatik testli; canlı kabul bekliyor |

Bu dört modül eski Master Hub kaynak davranışından bağımsız WebExtension modülleri olarak yeniden yazıldı. Kaynak userscript dosyaları değiştirilmedi. Yorum sütunu için ayrıca arşivlenen GPL-3.0 lisanslı “Yorum Sütunu ve Temizlik Düzeni” kaynağı kopyalanmadı; bu modül MIT lisanslı Master Hub 2.2.0 içindeki ayrı CSS davranışına dayanır.

Panel tarafında kategori ızgarasının `display:grid` kuralının `hidden` niteliğini geçersiz kılması düzeltildi. Yeni özellik işaretindeki `display:inline-block` / `hidden` çakışması da giderildi. Otomatik Beğeni sayacı için kalıcı depolamayı da sıfırlayan Sıfırla eylemi eklendi. Hızlı erişim alanında yalnızca İzleme Geçmişi kaldı.

Kullanıcı dev.14 canlı testinde otomatik beğeniyi, anlık sayaç artışını ve kompakt eşik/sayaç düzenini doğruladı; kategori daraltma ve kısayol hatalarını bildirdi. dev.15'in canlı kabulü henüz yapılmadı.
