# Harici Proje Araştırması ve dev.24 Kararlılık Planı

**Tarihsel inceleme:** 2026-12-06 · temel sürüm dev.23/dev.24.  
**Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.56` · [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13) ile birleştirildi. CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılıdır. Bu belgedeki önceki denetim/araştırma tarihsel kayıttır; güncel işler [ROADMAP.tr.md](ROADMAP.tr.md), doğrulama kapsamı [ACCEPTANCE.tr.md](ACCEPTANCE.tr.md) içinde tutulur.
**Durum:** Bu belge tarihsel mimari araştırmasını korur; dev.41 kabulü veya güncel CPU profilinin tamamlandığını iddia etmez. Güncel açık işler [ROADMAP.tr.md](ROADMAP.tr.md), sürüm hareketleri [CHANGELOG.tr.md](../CHANGELOG.tr.md) içindedir.

## dev.53 — Redux vendor runtime performans notu

Statik kaynak incelemesinde otomatik onayın 500 ms aralıkla çalışan timer kullandığı, ana sayfa playlist sıralamasının genel `waitForElement` varsayılanı nedeniyle 60 saniye bekleyebildiği görüldü. Yeni kurulumlarda iki ayar varsayılan kapalıya alındı. Otomatik onay popup köküne scoped MutationObserver ile taşındı; playlist beklemesi home subtree ve 6 saniye ile sınırlandı. Bu değişiklikler regresyon testleriyle denetlenir; CPU kazanımı canlı YouTube profilinde ölçülmeden kanıtlanmış sayılmaz.

## 1. Araştırma ölçütü

Harici projeler şu ölçütlerle incelendi:

- YouTube SPA gezinmesi ve player/renderer yeniden oluşturulmasına dayanıklılık
- DOM MutationObserver kapsamı, tekrar tarama maliyeti ve abonelik yaşam döngüsü
- Kanal/video kimliği doğruluğu ve farklı YouTube yüzeylerinde filtreleme
- Ayarların kalıcılığı, modül açma/kapatma ve cleanup davranışı
- Otomatik testlerin gerçek davranışı ne ölçüde kanıtladığı
- Güncellik, lisans ve doğrudan kod aktarımının riski

Repo yıldız sayısı veya özellik sayısı tek başına kalite kanıtı sayılmadı.

## 2. En yüksek değerli projeler

### 2.1 YouTube Enhancer — DOM Mutation Bus ve özellik yaşam döngüsü

Repo: https://github.com/YouTube-Enhancer/extension  
Lisans: MIT  
Gözlenen son güncelleme: 2026-12-05

İncelenen dosyalar:
- `src/utils/dom/observers/domMutationBus.ts`
- `src/utils/dom/observers/domMutationBus.test.ts`
- `src/features/_registry/featureNavigationPipeline.ts`
- `src/features/_registry/featureNavigationPipeline.test.ts`
- `src/utils/config/storage.ts`

Önemli tasarım kararları:
- Tek bir ortak MutationObserver, farklı modüllere CSS seçici bazlı abonelik dağıtıyor.
- Aynı seçiciye abone olan modüller birleştiriliyor.
- Yeni eklenen düğüm varsayılan olarak yalnızca kendisiyle eşleştiriliyor. Alt ağacı tarama (`deep`) açıkça istenirse yapılıyor.
- Geniş seçicilerde (`[href]`, `*`) alt ağaç taramasının sayfayı takılttığı belgelenmiş.
- Nitelik değişiklikleri yalnızca ilgili `attributeFilter` üzerinden izleniyor.
- `once` abonelikleri ilk eşleşmeden sonra otomatik kalkıyor.
- Abonelikten çıkma fonksiyonu her modülün cleanup aşamasında çağrılıyor.
- Ana belge dışında kalan/shadow/frame kökleri ayrı gözlemci ve referans sayımıyla yönetiliyor.
- Ayrı feature-navigation pipeline ve lifecycle testleri var.

**Master Hub için karar:** En yüksek öncelikli mimari yatırım, benzer bir JavaScript DOM Mutation Bus geliştirmek. Tüm modülleri bir defada taşımak yerine önce Karaliste, Abonelik Vurgulama, Yalnızca Abonelikler, Premium Logo ve Sekmeli Görünüm modüllerinde pilot yapılmalı. Her abonelikte selector, root, attributeFilter, deep/once seçenekleri ve unsubscribe zorunlu olmalı.

Doğrudan TypeScript kodu kopyalanmayacak; mevcut vanilla JavaScript/Manifest V3 yapısına uygun, bağımsız test edilebilir bir uygulama yazılacak.

### 2.2 FilterTube — güvenilir kanal kimliği ve yüzey bazlı filtreleme

Repo: https://github.com/varshneydevansh/FilterTube  
Lisans: MIT  
Gözlenen son güncelleme: 2026-11-27

İncelenen belgeler:
- `docs/CHANNEL_BLOCKING_SYSTEM.md`
- `docs/LOCAL_SEMANTIC_FILTERING_DESIGN_2026-09-23.md`
- `docs/POST_337_FILTERING_REGRESSION_DIAGNOSIS_AND_ALIGNMENT_2026-09-02.md`

Önemli tasarım kararları:
- Kanal adı tek başına benzersiz kimlik değildir.
- Öncelik kalıcı UC kanal ID'sine verilir; handle ve eski `/c/`, `/user/` URL'leri alias olarak saklanır.
- `videoId -> channelId` öğrenilmiş eşlemesi Shorts ve zayıf DOM kimliği olan yüzeylerde kullanılır.
- Kimlik kaynağı sırası: Main World YouTube JSON/InnerTube verisi, sayfa başlangıç verisi, öğrenilmiş eşleştirmeler, DOM çıkarımı, en son sınırlı arka plan çözümleyicisi.
- Kimliğin nereden geldiği ile o kimliğin hangi eyleme izin verdiği ayrıdır.
- Home, Search, Channel, Watch ve Shorts için ayrı kabul/kimlik politikaları tanımlanır.
- Kimlik geç yüklenirse yalnızca ilgili kart sınırlı biçimde yeniden değerlendirilir.
- 15k+ kural listesi, renderer türü, import ve gerçek tarayıcı senaryoları için ayrı regresyon dokümanları tutulur.
- Kaynak testlerinin gerçek YouTube kabulünün yerine geçmediği açıkça belirtilir.

**Master Hub için karar:** Karaliste veri modeli UC ID + handle + görünen ad olacak şekilde genişletilmeli. Ad eşleşmesi yalnızca zayıf fallback olmalı; aynı adlı farklı kanalların yanlışlıkla gizlenmesi engellenmeli. Shorts için video ID eşlemesi eklenmeli. Main World JSON interception ilk adım olmayacak; önce DOM üzerinden UC ID/handle toplama ve route/renderer testleri tamamlanmalı. Ağ kancası ancak ayrı güvenlik, gizlilik ve performans incelemesinden sonra değerlendirilmeli.

### 2.3 BlockTube — erken filtreleme ve kanal/video kuralları

Repo: https://github.com/amitbl/blocktube  
Lisans: GPL-3.0  
Gözlenen son güncelleme: 2026-02-07

İncelenen dosyalar:
- `README.md`
- `platform/chrome/manifest.json`
- `src/scripts/content_script.js`

Önemli noktalar:
- Kanal ID, kanal adı, video ID, başlık ve yorum kullanıcı/metni üzerinden filtreleme.
- Proje filtrelemenin DOM render öncesinde yapılmasını hedefliyor.
- Manifestte content script ve Main World seed/inject dosyaları `document_start` aşamasında çalışıyor.
- Chrome manifestinde `all_frames: true` kullanılıyor; bu bizim için otomatik olarak kopyalanacak bir karar değil.

**Master Hub için karar:** Erken başlatma ve kimlik temelli filtreleme prensipleri değerlendirilecek. GPL-3.0 kodu doğrudan taşınmayacak. all_frames ve Main World enjeksiyonu ancak gereklilik kanıtlanırsa uygulanacak.

### 2.4 SponsorBlock — video/player yaşam döngüsü

Repo: https://github.com/ajayyy/SponsorBlock  
Lisans: GPL-3.0  
Gözlenen son güncelleme: 2026-12-02

İncelenen dosya: `src/content.ts` ve `maze-utils/src/video.ts` referansları.

Önemli noktalar:
- Video ID değişimi, player DOM değişimi ve player başlangıcı birbirinden ayrı yaşam döngüsü olaylarıdır.
- Video değişiminde önceki videoya ait zamanlayıcılar, listener'lar ve UI nesneleri temizlenir.
- Player değişimi video ID değişiminden bağımsız ele alınır.
- Ortak cleanup kayıt mekanizması kullanılır.

**Master Hub için karar:** Modüller için ortak route/video lifecycle katmanı tasarlanmalı. Her video değişiminde generation/token artırılmalı; önceki API istekleri, timer'lar ve DOM referansları iptal edilmeli. GPL-3.0 kodu kopyalanmayacak.

### 2.5 ImprovedTube — Polymer verisi ve dinamik thumbnail

Repo: https://github.com/code-charity/youtube  
Lisans: GitHub metadata'sında NOASSERTION; lisans uygunluğu doğrulanmadı.  
Gözlenen son güncelleme: 2026-11-16

İncelenen dosyalar:
- `manifest.json`
- `js&css/web-accessible/www.youtube.com/blocklist.js`

Önemli noktalar:
- Bazı renderer'larda `__dataHost` içindeki Polymer/YouTube verisinden kanal ve video kimliği çıkarılıyor.
- Thumbnail anchor'ları YouTube tarafından yeniden kullanıldığı için `href` niteliği `attributeFilter: ['href']` ile izleniyor.
- Dinamik olarak yeniden oluşturulan butonlar için sınırlı ve ilgili köke bağlı gözlemci kullanılıyor.

**Master Hub için karar:** YouTube JSON/Polymer alanları sadece kontrollü fallback olarak incelenecek. Lisans açıklığa kavuşmadan kod alınmayacak. Çok sayıda bağımsız observer açma örneği ortak Mutation Bus mimarisine taşınmadan benimsenmeyecek.

### 2.6 Return YouTube Dislike — API semantiği ve oran sınırları

Repo: https://github.com/Anarios/return-youtube-dislike  
Lisans: GPL-3.0  
Gözlenen son güncelleme: 2026-11-30

README'de belirtilen API sınırları: 100 istek/dakika ve 10.000 istek/gün. Proje, kaldırılmış resmi dislike sayısı yerine kullanıcı verisi ve tahmin/çıkarım kombinasyonu kullandığını açıklıyor.

**Master Hub için karar:** Sayı tahmini olarak etiketlenmeli. Video ID başına cache, eşzamanlı istek birleştirme, abort ve global istek bütçesi olmalı. Her SPA olayı yeni API çağrısı oluşturmamalı. UI, gerçek native dislike kontrolü değiştirildiğinde yeniden bağlanmalı.

### 2.7 YouTube Live Chat Filter — dar kapsamlı chat gözlemcisi

Repo: https://github.com/fiahfy/youtube-live-chat-filter  
Lisans: MIT  
Gözlenen son güncelleme: 2023-05-03

İncelenen `src/content-script.ts` dosyasında mesaj listesi için childList observer ve yeni mesajları tek tek işleme örneği var. Chat liste kökü değiştiğinde observer yeniden bağlanıyor.

**Master Hub için karar:** Sohbet içi özelliklerde yalnızca ilgili chat kökünü izle. Tam liste taraması yalnızca kök değişimi veya açık ayar değişimi gibi seyrek olaylarda yapılmalı. Proje eski olduğu için YouTube'un bugünkü DOM seçicileri doğrudan alınmamalı.

## 3. İncelenen ancak doğrudan temel alınmayacak projeler

| Proje | Neden |
|---|---|
| ParticleCore/Particle | Son güncelleme 2018; güncel YouTube DOM/lifecycle için eski |
| lightbeam24/StarTube | V3 adlı ayrı/kapalı kaynak istemciye bağımlı; normal YouTube eklentisiyle aynı hedef değil |
| samyk/ImprovedTube-for-YouTube | 2023'te güncellenmiş eski fork; yalnızca tarihsel referans |
| YouTube Redux arama sonuçları | İlgili aktif ve doğrulanabilir çekirdek proje bulunamadı |

## 4. Master Hub kaynak kodunda doğrulanan ilk sorunlar

### 4.1 Karaliste CSS işaretleyicisi
`blacklist-manager.js` işaretleyiciyi `toggleAttribute()` ile var/yok biçiminde oluşturuyor. CSS ise `[data-ytmh-blacklisted=true]` arıyor. Boş değerli attribute ile `=true` eşleşmediği için gizleme kuralı çalışmıyor. CSS seçicisi attribute varlığına göre düzeltiliyor.

### 4.2 Abonelik modüllerinde artımlı tarama kullanılmıyordu
`subscriptions-only-feed.js` ve `subscribed-channel-highlighter.js` içinde `scanAdded()` tanımlıydı; MutationObserver callback'i `scheduleScan` çağırarak bütün ilgili sayfayı yeniden tarıyordu. Yeni sürümde observer callback'i eklenen düğüm ve belirli kimlik niteliği değişikliklerini ilgili kart/link'e yönlendiriyor. Tam tarama navigasyon ve abonelik listesi değişimi gibi seyrek olaylarda kalıyor.

### 4.3 Premium logo oturum kontrolü
Logo uygulaması `#avatar-btn` varlığına ve Google hesap bağlantısı yokluğuna bağlanmıştı. Bu DOM koşulu sayfa yenilemesinde geçici/yanlış olabiliyor. Kozmetik logo özelliği için oturum şartı kaldırıldı; aynı SVG düğümünün YouTube tarafından yeniden kullanılması durumunda custom path kontrolüyle tekrar uygulanır ve SPA gezinmesinde kök yeniden bağlanır.

### 4.4 Canlı sohbet tercihi
`yt-page-data-fetched` anında mevcut `chat.collapsed` değeri varsayılan tercihin üzerine yazılıyordu. YouTube sohbeti açık oluşturduğunda modül kendi kapalı varsayılanını kaybedebiliyordu. Yeni sürümde modül varsayılan olarak kapalı başlar; kullanıcı toggle'a tıklarsa tercih requestAnimationFrame sonrasında okunur ve yeni/yenilenen chat elementine SPA geçişlerinde uygulanır.

### 4.5 Klavye izolasyonu
Panel kapalı Shadow DOM kullanıyor. Dış dünyada keyboard event hedefi panel host olarak retarget ediliyor; YouTube gerçek INPUT/textarea hedefini göremeyip player kısayolu çalıştırabiliyor. Önceki bubble aşaması dinleyicisi geç kalıyordu. Yeni sürümde manifest `document_start` kullanıyor, erken window-capture dinleyicisi orijinal panel olayını YouTube'a ulaşmadan durduruyor ve panelin kendi kontrol davranışı için odaklı öğeye sentetik keydown iletiyor. Bu yaklaşımın gerçek tarayıcıda doğrulanması şarttır; test ve kullanıcı kabulü olmadan kesin çözüldü denmeyecek.

### 4.6 Beğenmeme sayacı
Native dislike butonu YouTube tarafından yeniden oluşturulursa eski modülde sayım etiketi detached butonda kalabiliyor; 15 saniyelik keşif penceresi sonrasında yeniden bağlanma garantisi yoktu. Yeni sürüm yalnızca watch metadata veya Shorts renderer kökünde childList gözlemcisi kullanır; buton değiştiğinde etiketi yeniden bağlar. Keşif polling'i 100ms/150 denemeden 200ms/100 denemeye çekildi ve önbellek 200 video ile sınırlandı. Gözlemci tüm belgeyi izlemez.

### 4.7 Duvar kâğıdı SPA kalıcılığı
Duvarkağıdı modülünde CSS yalnızca `body` üzerine uygulanıyor ve YouTube SPA gezinmesinde yeniden uygulama olayı bulunmuyordu. Yeni sürüm arka planı `html` köküne taşır, body ve uygulama yüzeylerini şeffaflaştırır; `yt-navigate-finish`, `yt-page-data-updated` ve `popstate` sonrasında tek bir requestAnimationFrame ile tekrar uygular. Depolama kalıcılığı hâlâ ayrı bir gerçek tarayıcı yenileme testi gerektirir.

## 5. Kaynak arşivi statik güvenlik ve performans taraması

Tarihsel çalışma dalında, o tarihte `sources/` kökünde 30 ve `sources/incoming/` altında sekiz kaynak olmak üzere 38 JavaScript dosyası statik desen taramasından geçirildi. Bu eski dizinler güncel depoda bulunmaz; bağımsız betikler [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda tutulur. Arama kapsamı: `fetch`, XHR, GM request API'leri, `MutationObserver`, interval/timeout, eval/Function, `unsafeWindow`, localStorage ve uzak URL'ler. Bu işlem kod çalıştırma veya tarayıcı testi değildir.

Öne çıkan sonuçlar:

- **Gelişmiş Kontrol Paneli (11.065 satır):** 5 fetch çağrısı, 3 MutationObserver, 10 interval, 3 `unsafeWindow` erişimi. Gist üzerinden üçüncü taraf YouTube API key listesi alıyor; YouTube Data API, SponsorBlock ve Return YouTube Dislike gibi dış servislerle çalışıyor. Monolitik ve harici servis bağımlılığı yüksek; ham entegrasyon yapılmamalı.
- **Yaş Sınırı Atlama (1.349 satır):** 7 XHR, `window.eval` ile Main World enjeksiyonu, Request/XHR prototiplerine müdahale ve iki üçüncü taraf proxy. Proxy'ye oturum/yetkilendirme bağlamı aktarımı riski nedeniyle kapsam dışı kalmalı.
- **YouTube Music Kontrol Merkezi (yaklaşık 3.940 satır):** global `fetch` ve `XMLHttpRequest` davranışını sararak ses akışı önbelleklemesi yapıyor. Bu, YouTube Music dışındaki modüllerin ağ davranışına da etki edebilecek bir müdahale. Ayrı origin/host ve izole test olmadan ana YouTube eklentisine alınmamalı.
- **Yapay Zeka İçerik Filtresi:** aynı-origin `/youtubei/v1/next` POST isteğiyle video başına etiket doğrulaması yapıyor; concurrency, queue ve backoff var. Çok sayıda video kartında ağ isteği ve kuyruk maliyeti oluşabilir. Opt-in, cache, eşzamanlı istek sınırı ve iptal mekanizması zorunlu.
- **Yorumcu İsimlerini Göster:** YouTube `youtubei/v1/navigation/resolve_url` iç endpoint'ini kullanıyor; kaynakta API key yer tutucusu bulunuyor. Ana modüle alınmadan kimlik doğrulama/anahtar gereksinimi ve rate limit çözülmeli.
- **Otomatik Özetleyici ve Otomatik Soru Sordur:** kaynaklarda çok sayıda timeout/observer bulunuyor. Her biri ayrı lifecycle ve cleanup testinden geçmeden entegre edilmemeli.
- **Beğenmeme sayacı:** eski 124 KB webpack kaynakta çoklu observer ve interval bulunuyor. Güncel 71 satırlık efem360 adaptörü ayrı tutulmalı; eski bundle doğrudan eklenmemeli.
- **Abonelik filtresi/vurgulayıcı:** kaynakların birden fazla varyantı ve büyük payload/API çağrıları var. Mevcut modül ile karşılaştırma yapılmadan iki sürüm aynı anda çalıştırılmamalı.
- **Duvar kâğıdı, dil/ülke seçimi, kompakt düzen ve yorum sütunu:** daha düşük ağ bağımlılığı; ancak DOM cleanup, SPA geçişi ve CSS çakışması testleri gerekli.

### Yüklenen ikon arşivi

`efem360 icons.zip` dosyası doğrulandı: 22 ZIP girdisi, bunlardan 21 PNG (Panel Açık/Kapalı/Pasif durumlarının her biri için 16, 24, 32, 64, 128, 256 ve 512 px). Bu dosya kaynak kod değil, görsel varlık arşividir. Mevcut manifest zaten bu üç durumun yedi boyutunu kullanıyor; bu turda ikon dosyaları değiştirilmedi.

## 6. dev.24 ilk düzeltme turu

- [x] Karaliste CSS attribute seçicisini düzelt.
- [x] Yalnızca abonelikler modülünde artımlı mutation işleme kullan.
- [x] Abone kanal vurgulayıcıda artımlı mutation işleme kullan.
- [x] Premium logoda oturum DOM kontrolünü kaldır.
- [x] Canlı sohbetin varsayılan kapalı durumunu koru ve yeniden kullanılan chat elementini zorla senkronize et.
- [x] Klavye izolasyonunu erken yüklenen event boundary yaklaşımıyla yeniden tasarla.
- [x] Test beklentilerini uygulama davranışına yaklaştır.
- [x] CI'da test/check/Chrome/Firefox build doğrulaması: [47601168199](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199), 102/102 test; Chrome [15966927813](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15966927813), Firefox [15967117786](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15967117786).
- [ ] Chrome ve Firefox'ta gerçek YouTube kabulü.
- [ ] CPU/Long Task/heap profilini karşılaştırmalı al.

## 7. Bir sonraki mimari işler

1. Ortak DOM Mutation Bus tasarla ve birim testleri yaz.
2. Ortak YouTube route/video lifecycle yöneticisi tasarla.
3. Karalisteye UC ID + handle + ad eşleşmesi eklendi; alias birleştirme ve kanal/video öğrenme tablosu sonraki aşama.
4. Shorts için exact videoId-channelId eşleştirmesi ekle; belirsiz kimlikte fail-open davran.
5. Beğenmeme sayacına API istek bütçesi, dedupe ve route generation ekle; native-button replacement observer dev.24'te eklendi.
6. Duvar kâğıdında depolama kota/başarısızlık, base64 boyutu, görsel decode ve SPA CSS kalıcılığını ayrı test et.
7. Her modül için start/stop/start, navigation, DOM replacement ve error rollback testleri yaz.
8. CPU profili: modül kapalı, tek modül, tüm modüller; Home/Watch/Search/Shorts; 60 saniyelik idle ve scroll senaryoları.
9. Chrome ve Firefox sonuçlarını ayrı tut. Node statik testleri browser acceptance yerine geçmez.

## 8. Kabul kriterleri

- Her etkin modül için aktif observer, timer, listener ve fetch sayısı ölçülebilir olmalı.
- Modül kapatıldığında kendi observer/listener/timer/request kaynakları kalmamalı.
- SPA video değişiminde önceki videoya ait UI ve istekler kalmamalı.
- DOM mutation başına tam sayfa taraması yapılmamalı.
- Bilinmeyen kanal kimliği, başka kanalların içeriklerini yanlışlıkla gizlememeli.
- Ayar anahtarı, paneldeki açık durum ve modülün gerçek çalışma durumu aynı kaynaktan doğrulanmalı.
- Testler yalnızca fonksiyon adını aramamalı; observer callback'in doğru işleyiciyi çağırdığını ve davranış çıktısını sınamalı.
- Chrome ve Firefox'ta canlı kabul kaydı olmadan kararlılık iddiası verilmemeli.

## 9. Kaynak bağlantıları

- https://github.com/YouTube-Enhancer/extension
- https://github.com/varshneydevansh/FilterTube
- https://github.com/amitbl/blocktube
- https://github.com/ajayyy/SponsorBlock
- https://github.com/code-charity/youtube
- https://github.com/Anarios/return-youtube-dislike
- https://github.com/fiahfy/youtube-live-chat-filter
- https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver/observe
