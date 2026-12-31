# GitHub YouTube Eklenti Araştırması ve Master-Hub Entegrasyon Planı

**Tarihsel araştırma:** 2026-12-09  
**Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) ile birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılıdır. Bu belgedeki önceki denetim/araştırma tarihsel kayıttır; güncel işler [ROADMAP.tr.md](ROADMAP.tr.md), doğrulama kapsamı [ACCEPTANCE.tr.md](ACCEPTANCE.tr.md) içinde tutulur.
**Hedef depo:** https://github.com/efem360/YouTube-Master-Hub  
**Sürüm hareketleri:** [CHANGELOG.tr.md](../CHANGELOG.tr.md) · **Açık işler:** [ROADMAP.tr.md](ROADMAP.tr.md)

> Bu belge kaynak araştırması ve teknik önceliklendirmedir. Her projenin tüm kodu denetlenmiş veya Master-Hub'a aktarılmış değildir. GitHub yıldızları ve mağaza kullanıcı sayıları araştırma günündeki herkese açık göstergelerdir; mağaza sayıları yuvarlanır ve aktif kullanıcı sayısı değildir. Lisans bu değerlendirmede eleme ölçütü yapılmamıştır.

## 1. Öncelikli sonuç

Yeni modül geliştirmeden önce iki kalite kapısı zorunlu olmalı:

1. **Performans:** Hub kapalıyken YouTube'un ilk render'ına müdahale edilmemeli. Modül kapalıyken o modüle ait observer, timer, listener, fetch ve DOM değişikliği bulunmamalı.
2. **Kaynak eşitliği:** Aynı işi yapan, güncel ve kapsamlı testleri olan açık kaynak uygulama varsa selector/lifecycle sıfırdan tahmin edilmemeli. Önce upstream kod incelenmeli; yalnızca WebExtension adaptasyonu gerekiyorsa o yapılmalı.

**İlk teknik öncelik Return YouTube Dislike.** Kullanıcının Tampermonkey betiği çalışırken Master-Hub sayıyı gösteremiyor. Upstream RYD 4.0.5 sürüm notlarında Shorts kontrol keşfi, SPA yaşam döngüsü, gecikmeli DOM ve kapsamlı Playwright senaryoları bulunuyor. Ana dalda 2026-12-09 tarihinde de güncel geliştirme var. Bizim modülde buton bulunana kadar 250 ms aralıkla en çok 20 deneme, ayrıca MutationObserver ve tekrarlı selector taramaları bulunuyor. Upstream'in güncel kontrol keşfi/lifecycle mimarisi temel alınmalı; yalnızca sayı gösterimi aktarılmalı, istenmeyen oy gönderimi eklenmemeli.

Kaynaklar:
- https://github.com/Anarios/return-youtube-dislike
- https://github.com/Anarios/return-youtube-dislike/releases
- https://github.com/Anarios/return-youtube-dislike/tree/main/Extensions/combined
- https://github.com/Anarios/return-youtube-dislike/tree/main/Extensions/UserScript

## 2. Araştırma adayları

| Öncelik | Proje | Popülerlik sinyali (09.12.2026) | İşlev farkı | Önerilen entegrasyon |
|---|---|---:|---|---|
| P0 | [Return YouTube Dislike](https://github.com/Anarios/return-youtube-dislike) | ~13.9K GitHub yıldızı (API: 13.887); Chrome mağazasında 5M kullanıcı / 25K değerlendirme | Tahmini dislike/like sayıları, oran çubuğu, Shorts, güncel DOM yaşam döngüsü ve testler | Mevcut modülü upstream tabanlı yeniden ele al. Salt okunur sayım; oy gönderimi yok. |
| P1 | [SponsorBlock](https://github.com/ajayyy/SponsorBlock) | ~14.3K yıldız (API: 14.303) | Sponsor, self-promo, interaction, intro/outro ve preview segmentlerini topluluk verisiyle atlama; geri alma ve kategori ayarı | Yeni modül: Sponsor ve Segment Atlayıcı. Video ID cache, kategori seçimi, undo ve API limit yönetimi. |
| P1 | [ImprovedTube](https://github.com/code-charity/youtube) | ~4.7K yıldız / ~1.05K fork | 100'lerce ayar: kalite, codec, player, tema, görünüm, kısayol, keşif ve Shorts | Tümünü kopyalama; eksik olan varsayılan kalite/ses seviyesi, codec tercihi ve player kontrollerini seçerek aktar. |
| P1 | [BlockTube](https://github.com/amitbl/BlockTube) | ~1.44K yıldız | Video başlığı/ID, kanal adı/ID, yorumcu ve yorum metni filtresi; regex; render öncesi filtreleme; mobil kapsam | Karaliste modülünü parity açısından tamamla: regex, video ID, yorum metni ve render öncesi davranış. |
| P1 | [DeArrow](https://github.com/ajayyy/DeArrow) | ~2.39K yıldız; mağazada ~80K kullanıcı | Topluluk oylamalı doğru başlık ve küçük resim; orijinale dönme | Yeni modül: Başlık/Küçük Resim İyileştirici. Başlık ve thumbnail ayrı ayrı açılabilmeli. |
| P1 | [Unhook](https://unhook.app/) / [Unhook NG](https://github.com/TheArchons/unhookng) | Unhook mağazada 1M kullanıcı / ~4.7K değerlendirme | Ana sayfa, öneriler, Shorts, yorum, canlı sohbet, bitiş kartları, otomatik oynatma ve abonelik yönlendirme kontrolleri | Mevcut gizleme modüllerinin kapsam denetimi; eksikler bağımsız modül olarak eklenmeli. |
| P2 | [PocketTube](https://github.com/NabokD/pockettube) | ~361 yıldız; GitHub deposu tam uygulama kaynağı değil | Abonelik klasörleri/koleksiyonları, konu etiketleri, grup akışı, toplu abonelik yönetimi, CSV | Yeni modül: Abonelik Koleksiyonları. Önce mevcut abonelik senkronizasyonu tamamlanmalı. |
| P2 | [YouTube Music Companion](https://github.com/benesmartin/youtube-music-companion) | ~11 yıldız | Mini player, arama, albüm, playlist, queue, history, lyrics, uyku zamanlayıcısı, tema, kısayollar | Music modülü için işlev ve UX referansı; yıldız sayısı tek başına popülerlik kanıtı değil. |
| P2 | [YTM Enhanced Player](https://github.com/LeakFlood/youtube-music-enhanced-player) | 0 yıldız (küçük/yeni proje) | Floating player, Chrome Side Panel, lyrics, queue, seek/repeat/shuffle/like | Mevcut Music kaynak betiğiyle fark analizi; eksik ve güvenli davranışları aktar. |
| P2 | [CommentBlock](https://github.com/xenova/commentblock) | ~36 yıldız | Spam/scam yorumlarını otomatik tespit ve gizleme | Yeni modül adayı: Spam Yorum Filtresi. Yerel ve mahremiyet odaklı. |
| P2 | [YouTube Comment Filter](https://github.com/099popovB2c/YouTube-Comment-Filter) | Popülerlik verisi doğrulanmadı | Kelime, kullanıcı, link, emoji yoğunluğu, tekrar ve kopya yorum filtreleme; sayaç | CommentBlock ile tek gelişmiş yorum filtresinde birleştirilecek işlev referansı. |
| P2 | [AI Slop Blocker](https://github.com/mrlancelot/ai-slop-blocker) | 0 yıldız; küçük/yeni proje | YouTube'un kendi AI açıklama rozetini kullanarak video/Shorts/kart maskesi | Mevcut Slopout kaynağıyla karşılaştır; yalnızca kaynakta olmayan davranış ekle. |
| P3 | [Stop the Slop](https://github.com/Deaeath/stop-the-slop) | Popülerlik verisi doğrulanmadı | Kanal düzeyinde AI-slop puanlama, eşik ve özel regex | Slopout'tan farklı kanal skoru/özel pattern işlevleri incelenebilir; yanlış pozitif riski yüksek. |
| P3 | [YouTube Redux mağaza listesi](https://chromewebstore.google.com/detail/youtube-redux/mdgdgieddpndgjlmeblhjgljejejkikf) | Mağazada 100K kullanıcı sinyali | Klasik YouTube görünümü, video sayfa düzeni, satır/kolon, fullscreen ve eski tasarım | Görünüm modüllerine referans; Compact/Tabbed/Comments-side ile çakışanlar eklenmemeli. |

### Benimsenme sinyali bağlantıları

- SponsorBlock: https://github.com/ajayyy/SponsorBlock
- RYD Chrome mağazası: https://chromewebstore.google.com/detail/return-youtube-dislike/gebbhagfogifgggkldgodflihgfeippi
- ImprovedTube: https://github.com/code-charity/youtube
- Enhancer for YouTube mağazası: https://chromewebstore.google.com/detail/enhancer-for-youtube/ponfpcnoihfmfllpaingbgckeeldkhle — 1M kullanıcı ve 17K+ değerlendirme olarak listeleniyor.
- Unhook mağazası: https://chromewebstore.google.com/detail/unhook-remove-youtube-rec/khncfooichmfjbepaaaebmommgaepoid
- DeArrow mağazası: https://chromewebstore.google.com/detail/dearrow-better-titles-and/enamippconapkdmgfgjchkhakpfinmaj
- PocketTube mağazası: https://chromewebstore.google.com/detail/pockettube-youtube-subscr/kdmnjgijlmjgmimahnillepgcgeemffb

## 3. Mevcut modüllerle örtüşme

Aşağıdakiler yeni modül diye tekrar eklenmemeli; var olan uygulama kaynak projelerle kıyaslanıp eksikleri tamamlanmalı:

- Video hız kontrolü: playback-speed-panel var (0.5x–5x).
- Katıl üyeliği videolarını gizleme: hide-members-only var; sayfa/renderer kapsamı ve canlı kabul testi gerekli.
- Shorts gizleme/otomatik geçiş: hide-shorts ve shorts-auto-skip var.
- Yorum gizleme/taşıma: hide-comments, comments-side ve tabbed-watch-layout var.
- Karaliste: blacklist-manager var; BlockTube regex, video ID, yorum metni ve render öncesi filtreleme davranışlarıyla kıyaslanmalı.
- Abonelik filtresi: subscriptions-only-feed var fakat kısmi; önce abonelik senkronizasyonu ve veri çıkarımı tamamlanmalı.
- AI filtresi: kaynak betiği mevcut; Slopout ve AI Slop Blocker ile karşılaştırılmalı.
- YouTube Music: kaynak betiği var fakat panel WebExtension modülü olarak uygulanmış değil.
- Otomatik Ask/Özet: kaynak betiği var; otomatik mesaj gönderimi varsayılan kapalı olmalı.

## 4. Yeni kullanıcı işlevi adayları

1. **Sponsor/Segment Atlayıcı:** SponsorBlock kategorileri, atla/hızlandır, geri al, kategori bazlı ayar.
2. **Başlık ve Thumbnail İyileştirici:** DeArrow topluluk başlığı/küçük resmi, orijinali göster, iki davranışı ayrı aç/kapat.
3. **Gelişmiş Yorum Spam Filtresi:** kullanıcı/kanal, kelime, regex, link, emoji spam, tekrar, kopya yorum, cevaplar, filtre sayacı ve manuel göster.
4. **Abonelik Koleksiyonları:** kanal klasörleri, ikon/renk, koleksiyona göre akış, CSV, pasif kanal raporu.
5. **Oynatıcı Varsayılanları:** kalite, çözünürlük, ses seviyesi, player boyutu, hız ve codec tercihi. Mevcut hız modülüyle ayar çakışması olmamalı.
6. **Video Yer İmleri ve Notlar:** zaman damgasına not, etiket, yerel arama ve dışa aktarma.
7. **Gelişmiş İzleme Kuyruğu:** linkleri sıraya alma, sıralama, tekrar/karıştır ve sekmeler arası yerel kuyruk.
8. **Otomatik kalite/ses/altyazı profili:** kanal veya video türüne göre kullanıcı tanımlı varsayılanlar.
9. **Yorumcu kanal kimliği çözümleme:** görünen adın gerçek kanal ID'siyle eşleştirilmesi; belirsiz eşleşmede işlem yapılmaması.
10. **Kanal/video güvenlik filtreleri:** yerel etiket ve engel sebebi; doğrulanamayan otomatik güven puanı üretilmemeli.

## 5. YouTube Music entegrasyon kapsamı

Mevcut Music kaynak betiği aşağıdaki sırayla aktarılmalı:

- Mini/floating player ve kompakt görünüm.
- Oynatma, önceki/sonraki, seek, ses, shuffle, repeat, like/dislike.
- Queue görüntüleme, sıralama, çıkarma, play-next ve add-to-queue.
- Şarkı/albüm/sanatçı/playlist arama ve içerik ayrıntısı.
- Zaman eşlemeli lyrics; LRCLIB sorgusu yalnızca açık opt-in ile.
- 5/10 bant EQ ve preset; WebAudio gain clipping/limiter testi.
- Tema, accent ve album-art renk çıkarımı.
- Uyku zamanlayıcısı ve kısayollar.
- Yerel cache ve kullanıcı verisi dışa/içe aktarma.

**Ertelenecek:** Opus stream tercihi, ses akışını yeniden yönlendirme, reklam atlama ve otomatik duraklatma müdahalesi. Bunlar iç API'lere bağımlı ve kırılgan; önce temel player/queue/EQ güvenilirliği kanıtlanmalı.

Kaynaklar:
- https://github.com/benesmartin/youtube-music-companion
- https://github.com/LeakFlood/youtube-music-enhanced-player
- https://github.com/tekkeon/YTM-Plus

## 6. Otomatik Ask/Özet modülü

Kaynak betikteki işlevler:
- Ask düğmesi/panelinin çok dilli keşfi.
- Özel özet istemi ve hedef dil.
- Playlist modu (her video / liste başına bir kez).
- Composer hazır olma ve gönderim doğrulaması.
- Panel görünürlüğü, focus ve klavye çakışmasını yönetme.
- Live chat kısayolları ve playlist queue eylemleri.

Uygulama şartları:
- Varsayılan kapalı.
- Otomatik prompt gönderimi varsayılan kapalı; açılırsa kullanıcı prompt ve dil belirler.
- Space/K/J/L player kısayolları korunur.
- Scroll pozisyonu değiştirilmez.
- Video içeriği üçüncü taraf AI API'sine otomatik gönderilmez; YouTube'un kendi Ask UI'si kullanılır.
- Panel bulunamazsa tekrarlı belge-geneli polling yapılmaz; olay bazlı ve sınırlı tekrar denenir.

## 7. Performans incelemesi

Bu bölüm statik kaynak incelemesidir. Chrome Performance Profiler kaydı alınmadı; ikon gecikmesinin kesin sebebi henüz kanıtlanmış değil.

### Kaynakta gözlenen riskler

1. **Tüm modül dosyaları her YouTube sayfasında document_start'ta yükleniyor.** Manifestler 20'den fazla modül dosyasını www.youtube.com ve m.youtube.com üzerinde koşulsuz içerik betiği olarak yüklüyor. Modül kapalı olsa bile dosyaların parse edilmesi ve factory kayıtlarının çalışması gerekiyor.
2. **Modül bootstrap'ı DOMContentLoaded bekliyor.** entry.js erken klavye yakalayıcısını kuruyor; modüller ve manager.restore() DOMContentLoaded sonrasında başlıyor.
3. **Modül geri yüklemesi seri.** ModuleManager.restore() her modül için loadSettings(), ardından etkin modül için start() çağrısını sırayla await ediyor.
4. **Mutation Bus abonelik başına mutation kayıtlarını geziyor.** Birden fazla selector aboneliğinde her DOM batch'i her aboneliğe ayrı işleniyor. deep:true alt ağaçlarda querySelectorAll çalıştırıyor.
5. **RYD anchor araması polling yapıyor.** watchForButton() buton bulunamazsa 200 ms aralıkla en çok 100 deneme yapıyor; buna ek olarak MutationObserver var.
6. **RYD selector taraması geniş.** Her denemede document seviyesinde çoklu root araması, root içi querySelector ve getBoundingClientRect görünürlük kontrolleri var.
7. **Abonelik tam taraması scroll/bekleme döngüsü kullanıyor.** Kullanıcı tarafından başlatılmalı; sayfa açılışında otomatik başlamamalı.

### Düzeltme planı

- **A. Ölç:** eklenti kapalı / Hub pasif / tüm modüller kapalı / yalnız RYD açık / mevcut konfigürasyon. Performance trace, DOMContentLoaded, FCP, Long Tasks, scripting time ve CPU karşılaştır.
- **B. RYD'yi izole et:** RYD kapalıyken observer/timer/listener sayısı sıfır. Açıkken tek API isteği/video ID, tek aktif observer ve gereksiz polling olmamalı.
- **C. Upstream RYD taban al:** buttons.js, initialization-cycle.js, shorts-control-readiness.js ve ryd.content-script.js ile bizim modülü karşılaştır. Sadece sayı gösterimi al; oy gönderme ve diğer özellikleri ekleme.
- **D. Başlangıç işini böl:** document_start'ta yalnız küçük klavye izolasyonu/bootstrap kalsın. Factory ve ağır modül kodlarının ilk render sonrasında yüklenmesi yaklaşımını test et; Chrome/Firefox manifest davranışı korunmalı.
- **E. Restore'u bağımlılık grafiğiyle paralelleştir:** bağımsız modüllerin ayar yüklemesi paralel; bağımlı abonelik modülleri sıralı. Bir modül hatası diğer modüllerin açılışını engellememeli.
- **F. Mutation Bus maliyetini azalt:** root bazlı observer'ları birleştir, selector aboneliklerini mutation türüne göre indeksle, deep taramayı yalnızca gerektiğinde kullan, aynı batch adaylarını ortak Set ile tekilleştir.
- **G. DOM tarama bütçesi:** batch başına node sınırı, idle/raf dilimleme, geniş senkron taramadan kaçınma.
- **H. Regresyon:** start/stop sonrası observer, listener, timer, DOM node ve network request sayısı; 5 dakikalık CPU/heap karşılaştırması.

**Önemli:** Content script'ler izole JavaScript dünyasında çalışsa da aynı renderer ana thread'ini paylaşır. Yoğun DOM taraması YouTube'nun kendi ikon/renderer işlerini geciktirebilir. Ancak mevcut statik inceleme gecikmenin hangi modülden kaynaklandığını kanıtlamıyor; A/B Performance trace gerekiyor.

## 8. Tampermonkey kodunu değiştirmeden bağlama

Basit userscript'ler WebExtension content script olarak olduğu gibi çalışabilir; Master-Hub için genel olarak bu varsayılamaz:

- GM_* API'leri WebExtension ortamında bulunmaz.
- Userscript çalışma zamanı/izolasyon bağlamı content script ve background worker'dan farklıdır.
- @grant, @connect, @run-at, update URL ve metadata manifest karşılığı değildir.
- Global değişkenler, CSS/DOM ID çakışmaları ve cleanup sorunları doğabilir.
- Modül aç/kapat, storage, panel ayarları, hata raporu ve SPA lifecycle için adaptör gerekir.

**Güncel kaynak düzeni:** Orijinal JS dosyalarını ayrı [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda koru. İş mantığını mümkün olduğunca aynen koru; GM/storage/network/lifecycle çağrılarını ince adaptörle karşıla. Upstream zaten WebExtension paketi sağlıyorsa (RYD, SponsorBlock) onun content/background ayrımını referans al. Orijinal kaynak ile adaptör değişiklikleri ayrı ve açık tutulmalı.

## 9. Geliştirme sırası

| Sıra | İş | Kabul koşulu |
|---:|---|---|
| 0 | Performans ölçüm altyapısı | A/B trace ve modül bazlı observer/timer/listener sayacı |
| 1 | Return YouTube Dislike | Upstream tabanlı watch + Shorts keşfi, doğru sayı, stale-response koruması, Chrome/Firefox canlı test |
| 2 | Başlangıç/Mutation Bus optimizasyonu | İlk render/ikon gecikmesinde regresyon yok; kapalı modüller sıfır iş |
| 3 | SponsorBlock | Kategori, cache, geri alma, API hata/rate-limit testleri |
| 4 | BlockTube parity | Regex, video ID, kanal ID, yorum filtresi, mobil ve render öncesi test |
| 5 | DeArrow | Orijinal başlığa dönüş, fallback ve API hata senaryoları |
| 6 | Gelişmiş yorum filtresi | Yerel filtre, yanlış pozitif kontrolü, manuel reveal |
| 7 | Ask/Özet | Opt-in gönderim, focus/scroll/player kısayolu regresyonu |
| 8 | Music kontrol merkezi | Player/queue/lyrics/EQ testleri, cache ve WebAudio cleanup |
| 9 | Abonelik koleksiyonları | Güvenilir abonelik senkronizasyonu, klasör/grup/CSV |

Her modül ayrı sürüm notu, test raporu, Chrome/Firefox artifact ve canlı kabul listesiyle teslim edilmeli. CI başarısı canlı YouTube testinin yerine geçmez. Sürüm raporu yeni kullanıcı işlevi, performans, hata sayısı ve kabul edilen testleri belirtmeli.

## 10. Kaynak kataloğu

- https://github.com/ajayyy/SponsorBlock
- https://github.com/Anarios/return-youtube-dislike
- https://github.com/code-charity/youtube
- https://github.com/amitbl/BlockTube
- https://github.com/ajayyy/DeArrow
- https://github.com/NabokD/pockettube
- https://github.com/benesmartin/youtube-music-companion
- https://github.com/LeakFlood/youtube-music-enhanced-player
- https://github.com/xenova/commentblock
- https://github.com/099popovB2c/YouTube-Comment-Filter
- https://github.com/mrlancelot/ai-slop-blocker
- https://github.com/Deaeath/stop-the-slop
- https://github.com/TheArchons/unhookng
- https://github.com/Frosty-09/Unhook
- https://github.com/tekkeon/YTM-Plus
- https://chromewebstore.google.com/detail/youtube-redux/mdgdgieddpndgjlmeblhjgljejejkikf


## 11. dev.28 uygulama durumu ve önceki talimatların takibi

**Son araştırma kontrolü:** 2026-12-09. GitHub repository API üzerinden yıldız/fork ve son güncelleme bilgileri tekrar kontrol edildi. Bunlar anlık GitHub sayaçlarıdır; kalite veya güvenlik puanı değildir.

| Proje | GitHub yıldızı | Son güncelleme (API) | Master-Hub kararı |
|---|---:|---|---|
| SponsorBlock | 14,303 | 2026-12-09 | dev.28'de ilk segment atlama entegrasyonu |
| Return YouTube Dislike | 13,887 | 2026-12-09 | Mevcut salt okunur sayaç; upstream lifecycle/DOM eşitliği sürüyor |
| ImprovedTube | 4,710 | 2026-12-09 | Player kalite/ses/codec ve kısayol fark analizi |
| BlockTube | 1,438 | 2026-12-08 | Karaliste regex/video ID/yorum filtreleme parity |
| DeArrow | 2,393 | 2026-12-09 | Başlık/thumbnail ayrı aç-kapat, community fallback |
| CommentBlock | 36 | 2026-10-21 | Gelişmiş yerel spam filtresi adayı |
| Unhook NG | 18 | 2026-12-08 | Kaynak ve işlev referansı; küçük fork tek başına popülerlik kanıtı değil |

Mağaza benimsenme sinyalleri için güncel genel taramada SponsorBlock yaklaşık 2M, Return YouTube Dislike yaklaşık 5M, Unhook yaklaşık 1M, Enhancer for YouTube 1M+ kullanıcı olarak listeleniyor. Mağaza verileri yayıncı/indeks sayfalarının anlık beyanlarıdır; aktif kullanıcı veya kalite ölçümü değildir. Karşılaştırma kaynakları: https://www.chromeextensions.org/best/youtube/ ve https://browsers.to/extensions/youtube

### Önceki kullanıcı talimatları — uygulama durumu

- **Her sürümde 1–4 yeni kullanıcı işlevi:** dev.27 bu şartı karşılamadı. dev.28'e bir yeni işlev eklendi: Sponsor ve Segment Atlayıcı. Yeni sürümde bu sınır korunacak; bir sürümde 4'ten fazla yeni kullanıcı işlevi duyurulmayacak.
- **PiP / arka plan davranışı:** mevcut `disable-picture-in-picture` modülü sitenin desteklenen PiP yollarını engeller (tarayıcının kendi elle açma komutları çalışabilir); arka planda oynatma izni veya YouTube Premium kısıtlarını aşma işlevi değildir. Bu ayrım kullanıcı arayüzünde açık tutulmalı.
- **YouTube dili ve ülke seçimi:** `youtube-language` ve `youtube-region` modülleri mevcut.
- **İzleyici Modu:** `viewer-mode` modülü mevcut; Studio/Yükle/Oluştur girişlerini gizler ve bu sayfalara doğrudan gezinmeyi ana sayfaya yönlendirir.
- **Kaynak JS'ler:** özgün userscript'ler ayrı [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda saklanır; WebExtension modülleri `src/modules/` altında tutulur. Kaynak ile adaptör ayrımı korunur.
- **Çalışmayan Canlı Sohbeti Varsayılan Gizle ve Otomatik Oynatmayı Kapat:** bunlar mevcut aktif modül listesinde kayıtlı değildir; harici kaynak deposundaki betiklerin varlığı, bu modüllerin eklentide etkin olduğu anlamına gelmez.
- **GitHub araştırma MD'si:** `docs/GITHUB-FEATURE-RESEARCH.tr.md` daha önce oluşturulmuştu; bu bölümle yıldız/fork snapshot'ı, uygulanmış/eksik modüller ve sürüm başına yeni işlev şartı güncellendi.

### dev.28'de uygulanan kapsam

1. Shorts yaşam döngüsü: aynı video öğesi yeni Shorts için yeniden kullanıldığında medya kimliği, yüzde ve geçiş durumu sıfırlanır; yeni video öğesi oluştuğunda oynatıcı köküne bağlı observer yeniden bağlanır. Aynı medya kimliği için otomatik geçiş tekrarlanmaz.
2. Shorts HUD: her `timeupdate` olayında gereksiz DOM yazımı ve sürekli blur/shadow efekti kaldırıldı; metin/değer güncellemesi sınırlandırıldı. RYD fallback düğme araması 20×250 ms ile sınırlandı.
3. Return YouTube Dislike: kullanıcının sağladığı `ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent` sınıfları kullanılır; sayaç fontu native butondan devralır.
4. SponsorBlock: sponsor-only ve tüm desteklenen kategoriler seçeneği; video/kategori bazında 10 dakika cache; background transport, sender/video/category doğrulaması ve 6 saniye timeout.

### dev.28 açık doğrulama kapıları

- GitHub Actions [Run #892](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492) başarılı: check, 119 test, Chrome/Firefox derlemeleri ve artifact yüklemeleri. Chrome [16329559142](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329559142), SHA-256 `6e2f74d7bae672dfcb5f3fd2ec6ab136151dc7764f8b28aa0d1619e1ab55a1b8`; Firefox [16329324137](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329324137), SHA-256 `33c9cd9fdd4a6ad06b3b6be429a30970b1f43990c1347d804ee7b54303ed31e0`.
- YouTube'da canlı Shorts akış testi yapılmadı. Özellikle video elementi yeniden kullanımı, Next kontrolünün tıklanması ve yüzdelik göstergenin yeni videoda sıfırlanması doğrulanmalı.
- SponsorBlock API gerçek video ID'leriyle Chrome/Firefox'ta denenmedi. Segment bulunmayan 404 yanıtı boş liste olarak ele alınır.
- CPU/Long Task/heap profili alınmadı. HUD yazımları azaltıldı ancak fan sesinin kaynağının tamamen giderildiği iddia edilmez.
- PR #5 açık kalır; main'e merge yok.



## 8. dev.29 SponsorBlock / DeArrow entegrasyon durumu

dev.29 kapsamında SponsorBlock ve DeArrow kaynaklarının entegrasyonla ilgili ana veri akışları incelendi; ayrıntılı dosya/işlev eşlemesi ve parity backlog'u [DEARROW-SPONSORBLOCK-INTEGRATION.tr.md](DEARROW-SPONSORBLOCK-INTEGRATION.tr.md) belgesine taşındı.

- SponsorBlock: hash-prefix segment sorgusu, sponsor-only/all skip-supported category, auto/manual skip ve undo notice entegre edildi. Oy verme, segment gönderme, mute/full/POI/chapter action type'ları ve gelişmiş skip profilleri henüz entegre değil.
- DeArrow: topluluk başlığı/küçük resmi uygulama, orijinale dönme kontrolü, random-time fallback ve servis bazında ayrı kullanıcı kimliği yönetimi eklendi. Submission, voting, casual voting, channel overrides ve upstream'in bütün YouTube yüzeyleri henüz entegre değil.
- SponsorBlock ve DeArrow için ayrı Public User ID değerleri, her servisin kendi 36 karakterlik yerel kimliğinden ve 5000 tur SHA-256 modelinden üretilir. Her değer görüntülenip kopyalanabilir; ilgili özel yerel kimlik ayrı ayrı içe aktarılabilir veya yenilenebilir. Salt-okunur sorgular user ID göndermez.
- Remix düğmesi Shorts modülü aktifken aynı DOM yuvasında devre dışı yüzde kontrolüyle değiştirilir; modül kapandığında orijinal Remix düğmesi geri yüklenir.
- Kod düzeyindeki cache, istek birleştirme ve scoped observer düzenlemeleri CPU kazanımı ölçülmüş anlamına gelmez. Canlı Chrome/Firefox kabul testi ve Performance trace beklemededir.


## 2026-12-10 güncel upstream kontrolü — Anti-Translate ve RYD

YouTube-Enhancer 1.37.0/1.37.1 kaynaklarında `defaultToOriginalAudioTrack` için ters `isDefault` bayraklarını düzeltme, Shorts oynatıcısında çalışma ve tam track nesnesini `setAudioTrack` metoduna gönderme düzeltmeleri bulunuyor. Kaynaklar: [upstream changelog](https://github.com/YouTube-Enhancer/extension/blob/main/CHANGELOG.md), [özellik uygulaması](https://github.com/YouTube-Enhancer/extension/blob/main/src/features/defaultToOriginalAudioTrack/index.ts), [track çözümleyicisi](https://github.com/YouTube-Enhancer/extension/blob/main/src/features/defaultToOriginalAudioTrack/utils.ts). Depo MIT lisanslıdır; bu denetimde kaynak kodu kopyalanmadı, davranış farkı araştırma bulgusu olarak kaydedildi.

Master-Hub'da bu araştırma bulgularına karşı kod düzeltmesi uygulandı: nested descriptor çözümleme, ters varsayılan bayrak düzeltmesi, tam track nesnesi, Shorts player, video başına state ve manuel değişiklik koruması eklendi. CI 206/206 testi ve iki tarayıcı build'ini geçti. Canlı YouTube kabulü hâlâ gerekli.

Return YouTube Dislike 4.1.7 sürümü 7 Kasım 2026'da yayımlandı. Firefox sürüm geçmişi Shorts ve gezinme düzeltmelerini de belgeliyor. Master-Hub'ın `return-dislike-display.js` kodu Shorts sayfasında boş video ID döndürüyor; bu nedenle Shorts kapsamı upstream ile aynı değildir. Bu ayrı parity işi açık kalır. Kaynaklar: [Firefox sürüm geçmişi](https://addons.mozilla.org/en-US/firefox/addon/return-youtube-dislikes/versions/), [Chrome Web Store kaydı](https://chromewebstore.google.com/detail/return-youtube-dislike/gebbhagfogifgggkldgodflihgfeippi).


### YouTube-Enhancer MIT lisans bildirimi

Anti-Translate ses kanalı çözümleyicisindeki descriptor ayrıştırma ve varsayılan işaret düzeltme yaklaşımı, YouTube-Enhancer/extension projesinin `defaultToOriginalAudioTrack` yardımcılarından uyarlanmıştır. Upstream depo: https://github.com/YouTube-Enhancer/extension · Kaynak dosyalar: `src/features/defaultToOriginalAudioTrack/index.ts` ve `utils.ts`.

```text
The MIT License (MIT)

Copyright (c) 2023 Nathaniel Farley

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
