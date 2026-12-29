## 0.1.3 — Bakım değerlendirme adayı

- DeArrow başlık, küçük resim ve özgün görünüm düğmesini en yakın uygun video kartına bağlar. Durdurulan veya ayrılan kartlar kendisine ait görselleri temizler ve sonradan gelen yerel görseli ezmeden özgün duruma döner.
- Shorts otomatik geçiş, geri sarma sonrasında bekleyen gezinmeyi iptal eder ve ilerlemeden hemen önce medya konumunu doğrular.
- Ctrl+Alt+Y odaklanmış paneli açıp kapatır; sayfanın düzenlenebilir alanlarına ve normal yazı girişine müdahale etmez.
- Kontrollü yerel düzenek ve sabitlenmiş 0.1.1 paketinin yeniden oluşturulmasıyla gerçek Chromium kurulumu ve aynı profil yükseltme denetimi eklendi. Aynı profil yükseltmesi için yayımlanan 0.1.2 Chrome ZIP dosyası da sağlama toplamıyla doğrulanır.

Doğrulama: birleşik 0.1.3 adayında 415 otomatik test ve iki tarayıcı derlemesi başarılıdır; Chromium ve Firefox kontrollü doğal regresyonları sınandı. Gerçek Chrome kurulumu ve yükseltme kanıtı yayın öncesinde ayrıca kaydedilir. Canlı oynatma, hesaba bağlı işlemler ve karşılaştırmalı CPU/fan profili [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamında açık kalmaktadır.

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
