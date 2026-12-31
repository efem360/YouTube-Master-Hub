# Mimari ve Proje Yapısı

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](ARCHITECTURE.md)


**Dev.35 DeArrow küçük resim kuyruğu:** içerik modülü örneği başına bağımsız üç doğal görsel isteği; kullanıcı seçimi, sonra kuyruğa alınırken görünür kart önceliği, aynı öncelikte geliş sırası; güncel sahiplik kontrolü ve abort bekleyen işi kaldırır. Gönderilmiş iş yanıt/zaman aşımına kadar slot tutar. Sekmeler arası sınır iddia edilmez. Mevcut decoded cache ve branding kuyruğu bağımsızdır. [Geliştirme kanıtı](DEVELOPMENT.tr.md). Dev.36 görsel çözülme süresi 10 saniye ile sınırlıdır; yükleme/iptal/hazır önbellek süreyi temizler, olay gelmezse mevcut yeniden deneme/özgün kapak akışına döner (kontrollü olay testi, gerçek tarayıcı değil). Dev.37 uygulama kökü ebeveyn zincirinde doğrudan childList değişimini izler, ikinci alt ağaç gözlemcisi veya polling yok; mevcut kapsam taşınır ve ayrılmış kartlar geri alınır (kontrollü olay testi). Dev.38 rastgele kapak için aynı mevcut video/süre anahtarındaki segment okumalarını beklerken tekilleştirir; ayrılmış sorgu yanıtı güncel önbelleği değiştirmez. Dev.40 rastgele kapak için geçerli geç süre metni oluşan ve henüz kapağı sahiplenilmemiş kartı mevcut tarama kuyruğuna alır; yeni gözlemci eklenmez.

Dev.39 Üst Barı Gizle mevcut CSS kurallarını değiştirmeden stilini doğrudan document/html/head yaşam döngüsünde korur. Sahip olunan kopyalar temizlenir; yabancı aynı kimlikli stil korunur. Kontrollü testtir.

Dev.41 Watch boyutlandırması yalnız görünür Watch oynatıcısında; araç çubuğu sekme başına güncel kimlik ve seri ikon yazımı kullanır. İsteğe bağlı yorum kanal adı, aynı kaynak YouTube kanal meta verisini kimlik bilgisi göndermeden okur ve yalnız sahip olunan metni geri alır. Kontrollü doğrulama.

Güncel yaşam döngüsü yaklaşımı: doğal DOM sahipliği ve sınırlı gözlem, güncel kimlik doğrulaması, tercihlerde seri kayıt ve doğrulanmış değer, ayrılan öğe/stil/işaretlerin geri alınması. Karaliste veya DeArrow ayar yazımında başarısız taslak etkin duruma uygulanmaz; tarayıcı depolama API'si işlemsel değildir. Bunlar yerel doğrulanan güncellemeler; [kabul matrisi](ACCEPTANCE.tr.md) canlı durumu ayrı gösterir.

> **Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) ile birleştirildi. Main CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) başarılı. Otomatik kontroller ve Chrome/Firefox derlemeleri geçti; canlı YouTube kabulü ayrıca doğrulanmalıdır.

## Amaç

YouTube Master Hub, YouTube arayüzüne eklenen bağımsız özellikleri tek, küçük ve yönetilebilir bir tarayıcı eklentisinde birleştirir. Mimari; düşük çalışma maliyeti, en az izin, modül izolasyonu, tarayıcılar arası uyumluluk ve geri alınabilir davranış üzerine kuruludur.

## Depo düzeni

```text
.
├── .github/workflows/       # Otomatik kontrol ve derleme
├── docs/                    # Mimari, geliştirme, modüller, yol haritası ve yayın belgeleri
├── scripts/                 # Derleme ve statik kontrol betikleri
├── src/
│   ├── content/              # YouTube sayfası entegrasyonu ve kontrol paneli
│   ├── modules/              # Bağımsız özellik modülleri
│   └── shared/               # Depolama, çalışma zamanı ve modül yöneticisi
├── tests/                   # Otomatik testler
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

## Çalışma zamanı katmanları

- **Content entry:** YouTube sayfasında bir kez başlatılır; paneli ve modül yöneticisini hazırlar.
- **Panel:** Ctrl+Alt+Y kısayoluyla açılıp kapanan kompakt arayüzdür. Özelliklerin kendisini uygulamaz; modül durumlarını yönetir.
- **Module manager:** Etkinleştirme, devre dışı bırakma, başlangıç durumunu geri yükleme ve hata izolasyonunu yönetir.
- **Feature modules:** Tek bir sorumluluğa sahip, bağımsız başlatılıp durdurulabilen özelliklerdir.
- **Storage adapter:** Tarayıcının yerel eklenti depolamasını kullanır; Tampermonkey GM API'lerine bağımlı değildir.

Yedek içe aktarmada yeni değerler yazıldıktan sonra eski anahtarlar silinemiyorsa önceki değerler geri yüklenmeye, yalnız içe aktarmayla gelen anahtarlar kaldırılmaya çalışılır. Diğer sekmelerin sonradan yaptığı değişiklikleri korumak için güncel depolama değerleri karşılaştırılır. Tarayıcı depolaması bu işlemler arasında atomik işlem garantisi vermez; geri alma tamamlanamazsa ayrı bir uyarı gösterilir.
- **Build layer:** Ortak kaynak kodunu Chrome ve Firefox için ayrı manifestlerle paketler.

## Eski YouTube Arayüzü entegrasyon sınırı — dev.53

YouTube Redux, lisansı ve kaynak atfı kayıtlı ayrı bir vendor runtime'dır. Ana modül kapalıyken runtime başlatılmaz. Yeni kurulumlarda sürekli çalışan veya geniş DOM alanı izleyen maliyetli alt özellikler varsayılan kapalı tutulur. Açık özellikler oluşturdukları observer, timer ve event listener kaynaklarını SPA gezinmesinde temizlemelidir. Popup izleme yalnızca `ytd-popup-container` köküne bağlanır; ana sayfa playlist beklemesi home subtree üzerinde ve 6 saniye ile sınırlıdır. Bu entegrasyonun vendor kodundan kaynaklanan istisnaları geliştirme belgesinde ayrıca tutulur.

## Modül sözleşmesi

Her modül şu kuralları izlemelidir:

1. Değişmeyen bir modül kimliği kullanır; görünen ad değişebilir.
2. Varsayılan olarak kapalıdır; güvenli olduğu ve açıkça istenildiği belgelenmedikçe otomatik etkinleşmez.
3. `start(context)` ve `stop(context)` yaşam döngüsüne sahiptir.
4. Başlattığı observer, timer, event listener, stil ve DOM öğelerini kapatırken temizler.
5. YouTube SPA gezinmesini dikkate alır; aynı sayfada tekrar tekrar başlatıldığında çoğalmaz.
6. Kendi hatasını izole eder; bir modülün hatası paneli veya diğer modülleri durdurmaz.
7. Kaynak dosya, desteklenen sayfalar, ayarlar, izinler ve bilinen sınırlamalarla belgelenir.

## Performans ilkeleri

- Sürekli çalışan kısa aralıklı polling yerine olay, tekil observer ve debounce kullanılır.
- Tam belge üzerinde her modül için ayrı MutationObserver açılmaz; hedefli izleme ve eklenen DOM alt ağaçlarında artımlı işleme tercih edilir.
- DOM taramaları yalnızca ilgili sayfa veya bileşen değiştiğinde yapılır; her değişimde tüm sayfa yeniden taranmaz.
- Görünmeyen sayfada veya kullanılmayan özellikte gereksiz işlem yapılmaz.
- Ağ çağrısı, önbellek, ses işleme veya arka plan işi yalnızca ilgili modül açıkken çalışır.
- Büyük veri kümeleri sınırlanır; önbellek için TTL ve üst boyut belirlenir.
- Animasyonlarda reduced-motion tercihi gözetilir.

## Güvenlik ve izinler

Manifest izinleri özellik gereksinimiyle gerekçelendirilir. Geniş `<all_urls>` erişimi, gereksiz host izni, uzaktan JavaScript, gizli veri aktarımı ve kaynağı belirsiz polyfill kullanılmaz. YouTube sayfasından alınan metin ve DOM verileri güvenilmeyen girdi kabul edilir.

## Depolama senkronizasyonu

Modüller harici depolama değişikliklerini `storageKeys` listesiyle tanımlar. Modül yöneticisi yalnızca değişen anahtarları bildiren modüllerin ayarlarını yeniden okur; ilgisiz modüller durdurulup yeniden başlatılmaz. Modül durumu anahtarları ayrı işlenir.

## Kaynak ve uygulama ayrımı

Bağımsız Tampermonkey betikleri [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposunda tutulur; bu depoda ham UserScript arşivi bulunmaz. Master Hub'ın çalıştırdığı kod `src/` ağacı ve bundan üretilen tarayıcı paketleridir. Harici betikler eklenti tarafından uzaktan yüklenmez veya çalışma zamanında enjekte edilmez. Bir özellik WebExtension'a uyarlanacaksa uygulama `src/modules/` altında bağımsız modül olarak geliştirilir.

## 0.1.0-dev.6 özellikleri

İçerik kontrolü ve oynatıcı gruplarında Katıl'a özel videoları gizleme, canlı sohbeti gizleme ve otomatik oynatmayı kapalı tutma özellikleri bulunur. Bunlar bağımsız yaşam döngüsüne sahiptir ve varsayılan olarak kapalıdır. Panel içindeki klavye olayları panel kontrolleri kendi olay işleyicilerini çalıştırdıktan sonra host sınırında durdurulur; Ctrl+Alt+Y kısayolu da panelin kendi alanlarında tetiklenmez.

## Dev.7 CSS-only görünüm

`compact-watch-layout` yalnızca bir stil öğesi ekler ve kapatıldığında kaldırır. Kaynak userscript'teki 5 saniyelik `setInterval` taraması taşınmamıştır. Yan sütun renderer sınıfları CSS ile hedeflenir; YouTube bu sınıfları değiştirirse stil etkisiz kalabilir.

## 0.1.0-dev.8 panel ayarları ve yeni modüller

Panel, seçili özellik nesnesinin `settings` tanımlarını ayrıntı alanında select olarak gösterir. Ayar yazımı `ModuleManager.configure` üzerinden ilgili modülün `setSetting` metoduna aktarılır.

PiP engelleme modülü video öğesi özelliğini ve PiP düğmesi stilini değiştirir; video akışını durdurmaz. Tarayıcının kendi kullanıcı komutlarını değiştirmez; Firefox gibi tarayıcılarda sağ tık menüsüyle elle açılan PiP penceresi site API’sini geçersiz kılabilir. Dil/bölge modülleri PREF çerezindeki hl/gl değerlerini değiştirip sayfayı yeniden yükler. İzleyici Modu hedefli DOM gözlemi ve istemci tarafı rota denetimi kullanır.

Canlı sohbet ve otomatik oynatma modülleri kaynak kodunda tutulur ancak aktif manifestten çıkarılır.

## dev.13 sürüm ve yeni özellik işaretleri

`src/content/entry.js`, `BUILD_VERSION` değerini panelde gösterilen paket sürümüyle aynı tutar. Her yeni özellik `introducedInVersion` alanında ilk eklendiği geliştirme sürümünü bildirir. Başlatma sırasında `isNew` yalnızca bu alan mevcut paket sürümüyle eşleştiğinde true olur. Panel, bu geçici yeni özellik işaretini kullanıcı ayrıntı kartını iki kez açana kadar gösterir. Böylece eski modüller her paket güncellemesinde tekrar yeni gibi görünmez.

Yorum gizleme modülü yalnızca CSS ekler; YouTube yorum verisini silmez veya değiştirmez. Üst bar gizleme modülü hover ve klavye odağıyla görünürlüğü geri getirir. Shorts otomatik geçiş ve otomatik beğeni modülleri video olaylarını dinler; sürekli kısa aralıklı polling kullanmaz. Otomatik beğeni gerçek hesap etkileşimi yaptığı için varsayılan kapalıdır.

## 0.1.0-dev.15 panel ve kaynak modülleri

Kategori ızgaralarında CSS `display:grid` kuralı, tarayıcının `[hidden]` davranışını geçersiz kılabiliyordu. `.module-grid[hidden]` ve `.new-dot[hidden]` için açık `display:none !important` kuralı eklendi. Böylece kategori içerikleri gerçekten gizlenir ve yalnızca mevcut derleme sürümüne ait yeni özellik işaretleri görünür. Sabit bölümünde daraltma kontrolü yoktur; bu alan açık kalır.

Otomatik Beğeni ayarlarına `resetTotal` eylemi eklendi; sayaç sıfırlama yerel depolamadaki toplamı da sıfırlar. Hızlı erişim alanında yalnızca `/feed/history` bağlantısı bulunur.

dev.15 ile harici [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) deposundaki Master-Hub betiğinde bulunan davranışlardan dört ayrı CSS modülü yeniden uygulandı: Shorts kartlarını gizleme, geniş ekranda yorum sütunu, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme. Hepsi varsayılan kapalıdır ve kapatıldığında ekledikleri stil öğelerini kaldırır. Yorum sütunu yalnızca 1100 px ve üzerindeki ekranlarda etkin düzen uygular.

## 0.1.0-dev.17 — Abonelik bağımlılıkları ve panel ayarları

Abonelik Ayarları ayrı bir modüldür. Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar, `requiresModule: "subscriptions-settings"` bağımlılığı ve abonelik listesi hazır olma koşuluyla korunur. Modül yöneticisi bu ön koşul sağlanmadığında etkinleştirmeyi reddeder; ana modül kapatıldığında bağlı modülleri de kapatır. Abonelik taraması mevcut kayıtları birleştirir; eksik tarama nedeniyle kayıt silmez. TXT dışa aktarımı yerel kayıtları UTF-8 olarak indirir.

Otomatik Beğeni ayarları 1–99 aralığında dar sayı alanı, toplam sayaç ve küçük sıfırlama eylemi kullanır. Hata ayıklama ayarı kaldırılmıştır. Yorum sütunu modülü öneri sütununu ekran yüksekliğiyle sınırlar ve bağımsız dikey kaydırma alanı yapar. Shorts gizleme, rehber/mini rehber girişini de kapsar. Akış reklam modülü statement banner/mealbar tanıtımlarını gizler ve yalnızca reklam aktifken etkin Atla düğmesine tıklar.

Atlanamayan oynatıcı reklamları bu CSS/DOM yaklaşımıyla engellenmez. Ağ katmanında engelleme ayrı DNR mimarisi ve tarayıcı doğrulaması gerektirir; geniş YouTube istek engellemesi oynatımı bozabilir.

## dev.22 modül mimarisi

- `blacklist-manager.js`: depolanan kara/beyaz liste ve olay tabanlı DOM taraması.
- `tabbed-watch-layout.js`: açıklama, yorum ve öneri düğümlerini placeholder ile taşıyıp geri yükler; `comments-side` ile karşılıklı dışlama kullanır.
- `custom-wallpaper.js`: sıkıştırılmış JPEG data URL'sini `storage.local` içinde tutar; ağ isteği yapmaz.
- `return-dislike-display.js`: Return YouTube Dislike uç noktasından salt-okunur sayı alır; manifestte yalnız bu API için host izni bulunur.

## Ortak DOM Mutation Bus — dev.25 başlangıcı

`src/shared/dom-mutation-bus.js`, aynı DOM kökü için tek bir `MutationObserver` paylaşan abonelik katmanıdır. Aboneler CSS seçicisi, callback ve isteğe bağlı attribute listesi verir. Child-list gözlemi varsayılandır; attribute gözlemi yalnızca en az bir abone talep ettiğinde açılır ve etkin abonelerin attribute adlarının birleşimiyle filtrelenir.

- Varsayılan davranış sığ eşlemedir: eklenen düğümün kendisi ve isteğe bağlı eşleşen üst kart değerlendirilir.
- Alt ağaç taraması yalnızca `deep: true` ile açılır.
- Aynı callback teslimatında aynı eşleşen öğe yinelenmez.
- Abonelik kapatıldığında observer seçenekleri yeniden yapılandırılır; son abone ayrıldığında observer disconnect edilir ve kök kaydı silinir.
- Hata veren abone diğer abonelerin işlenmesini durdurmaz.

Kullanım sözleşmesi: `YTMH.DOMMutationBus.subscribe({ root, selector, attributes, deep, includeAncestors, callback })` bir `unsubscribe` fonksiyonu döndürür. dev.25'in ilk migrasyonunda Abone Kanal Vurgulayıcı ve Yalnızca Abone Olunan Kanallar bu bus'ı kullanır. Diğer modüller ayrı testlerle kademeli taşınacaktır.

## dev.25–dev.41 mimari değişiklikleri

- **dev.25 DOM Mutation Bus:** kök başına tek ortak observer; varsayılan shallow eşleştirme, açık deep tarama, attribute filter ve unsubscribe. İlk geçiş yalnızca Abone Kanal Vurgulayıcı ve Yalnızca Abonelikler modüllerini kapsadı; tüm modüller taşınmış değildir.
- **dev.26 RYD taşıması:** API çağrıları sender/video doğrulaması, timeout ve eski yanıt korumasıyla background'a taşındı.
- **dev.27 başlangıç:** ayar okumaları paralel; modül başlatma sırası deterministik kaldı.
- **dev.28–30 SponsorBlock/DeArrow:** background API taşıması, sınırlı cache/concurrency, segment yaşam döngüsü, thumbnail hydration ve player kontrolleri.
- **dev.35–40 reklam koruması:** isteğe bağlı MAIN-world kancaları ve DNR kuralları, bilinen uç noktalar, sınırlı yanıt taraması ve ilk player response atamasını yakalama. Genel medya akışı engellenmez; tüm reklamları engelleme garantisi yoktur.
- **dev.41 Anti-Translate:** oynatıcı yanıtındaki özgün metadata'yı okur ve varsayılan ses kanalını seçmeyi dener. Mevcut uygulama documentElement alt ağacını gözlemler; seçenek bazlı DOM geri yükleme gözden geçirilmelidir.

Özgün kaynak kökeni ve bağımsız Tampermonkey karşılığı PR #8 değişen dosya listesinde görünmüyor. Kaynak-modül eşlemesi bulunana veya yokluğu açıkça belgelenene kadar tamamlanmış sayılmamalı.

Tam sürüm dökümü: [Sürüm Geçmişi](../CHANGELOG.tr.md).


## YouTube Redux 3.12.0 uyarlaması (dev.45 entegrasyon dalı)

Redux, `src/modules/youtube-redux.js` içinde bağımsız modül fabrikası olarak kayıtlıdır. Kaynak uzantının `browser.storage.sync` ayar nesnesi Master Hub depolamasındaki `youtubeRedux.settings` anahtarına köprülenir. Gerekli görsel dosyaları ve yeniden boyutlandırma yardımcısı `src/vendor/youtube-redux/` altında bulunur; derleme mevcut `src/` ağacını kopyaladığı için ek derleme adımı gerekmez. Kaynak kodda timer/listener temizleme sözleşmesi olmadığı için kapatma ve ayar yazımı sayfa yenilemesiyle temizlenir. Bu, güvenilir teardown sağlarken kullanıcıya görünür bir yenileme maliyeti getirir. Entegrasyon dalında canlı YouTube kabul testi tamamlanmadan ana dala birleştirilmemelidir.


## Sabitleme ve küçük resim yaşam döngüsü

Panelde sabitleme ve sıralama işlemleri arayüzü hemen günceller; `panel.pinnedModules` kayıtları tıklama sırasıyla yazılır. Son bekleyen işlem kayıtlı güncel değeri yeniden okur, hata durumunda arayüzü geri alır ve sonucu gösterir. Bu bir panel içi sıralamadır; sekmeler arasında atomik işlem garantisi değildir. DeArrow, asenkron servis yanıtından sonra ve görseli yazmadan önce isteğin, kartın, görselin, video kimliğinin ve görünüm tercihinin geçerliliğini tekrar kontrol eder. Modül durduğunda veya kayıt değiştiğinde bekleyen görsel dinleyicileri ve geçici nesne adresi temizlenir.

Sekmeli izleme düzeni, panel içindeki yeni doğal öğeyi mevcut yer tutucu üzerinden geri taşır; ayrılmış eski DOM öğesini yeniden eklemez. Ertelenen canlı sohbet kaynağı, kök izleme ve daraltma sahipliğini takip eder, kullanıcının doğal açma işlemini korur; etkin modül olarak kayıtlı değildir.

## Servis önbelleği ve izleme düzeni ayarları

Başarılı DeArrow önerisi veya oyu, ilgili videonun önbelleğiyle birlikte bekleyen marka bilgisi sorgusunu da geçersiz kılar. Arka plandaki isteğin kimliği yanıtı, önbelleğe yazmayı ve temizlemeyi korur; içerik modülü de geçersiz kalan çağrıları yok sayar, durdurmada bekleyen sorguları temizler. Başka video kimlikleri bağımsız kalır. Bir sorgunun geçersiz kılınması, topluluk yazımının otomatik tekrarlanmasına neden olmaz.

Yan yorum sütunu ve izleme alanı görünürlüğü, ayarı yalnız depolama yazımı başarılı olduğunda uygular; daha yeni ayar okuması gecikmiş işlemin sonucuna önceliklidir. Başlangıç sırasında durdurma eski işlemi geçersiz kılar; taşınmış yorumlar geri alınırken kopmuş eski öğe değil güncel doğal yorum öğesi kullanılır. Bu yerel yaşam döngüsü korumasıdır; eşzamanlı sekmeler arasında atomik işlem garantisi değildir.

Tanılama sekmeler arası yoklaması başka bir yoklamayla değiştirilir veya temizlenirse sekme sayısını ve gecikmeyi bilinmiyor olarak raporlar. Ölçüm depolamaya yazılmadan hemen önce başlar ve sekmedeki ayar eşitlemesi tamamlandığında biter; yalnız olay alım gecikmesi ya da CPU yüzdesi değildir.


## Redux modülerleştirme geçmişi

Dev.54–56 sınıflandırması 76 ayarı kapsadı: 8 eski anasayfa düzeni, 7 bağımlı parametre, 61 bağımsız özellik adayı. Bu tarihsel çalışmada 10 seçenek/özellik ayrıştırıldı; logo ve favikon aynı `youtube-logo-style` kartında birleştirildi. Dil ve küçük kenar önerilenler mevcut bağımsız modüller olarak korundu. Eski ayarların idempotent migration ile korunması, modüllerin bağımsız `init`/`cleanup` yaşam döngüsü ve SPA sırasında doğal DOM/CSS'in geri yüklenmesi mimari gerekliliklerdir. Tam 76 satırlık tarihsel sınıflandırma ve sonraki düzeltmeler [Dev.54–56 kayıtlarında](https://github.com/efem360/YouTube-Master-Hub/blob/522393715622890e06b2816d5edfa0b45843beda436419e828edcea475ed59a7/docs/DEV54-REDUX-MODULARIZATION.md) yer alır; güncel uygulama [modül envanterinde](MODULES.tr.md) açıklanır.
