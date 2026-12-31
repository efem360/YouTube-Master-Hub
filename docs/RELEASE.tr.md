# Sürümleme ve Yayın Süreci

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](RELEASE.md)


**Güncel proje durumu — 31 Aralık 2026:** Firefox 0.1.2 [Mozilla Eklentileri mağazasında yayımlandı](https://addons.mozilla.org/addon/youtube-master-hub/). [GitHub Dev.30 ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlanmış geliştirme paketidir; Edge 0.1.2 [Microsoft Edge Eklentileri mağazasında yayımlandı](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap); Opera 0.1.2 mağaza incelemesindedir. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) ayrı ve birleştirilmemiş geliştirme adayıdır; [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) 628/628 otomatik test ve iki derlemeyi geçti. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) GitHub’da kapalı görünmektedir ancak listede 0/37 madde işaretlidir (35 özellik kontrolü, Edge masaüstü ve Android kabulü); kaydın kapanması teknik kabul değildir. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) açıktır. Sonraki kararlı yayın için tam kabul ve belgelenen yayın koşulları geçerlidir.

> **Tarihsel yayın kontrol noktası, 30 Aralık 2026:** `0.1.2-dev.30` [GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) yayımlandı; [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) main'e birleştirildi (yayın kaynağı `97b7c5d`). 518/518 otomatik test, iki derleme, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) ve [gerçek native Chrome kurulum/yaşam döngüsü](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) başarılıdır. Firefox 162.0.2'de geçici aynı sayısal dev.29→dev.30 değiştirme ve temiz kurulum, kayıtlı tercihler, sabitlemeler, fiziksel klavye ve doğal geri yükleme geçti. Bunlar gerçek kurulum ve kontrollü regresyon kanıtıdır; tam canlı YouTube kabulü değildir. Mozilla'ya sayısal 0.1.2, sürüm kaydı 6950611 ile gönderildi; bu kontrol noktasında inceleme bekliyordu ve [herkese açık Firefox mağazası](https://addons.mozilla.org/addon/youtube-master-hub/) henüz 0.1.1 gösteriyordu. #62–92 çözülmüş dar kapsamlı regresyonlar olarak kapatıldı; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) gerçek kapak sorunu ve [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) kapsamındaki 35 canlı kabul maddesi bu kontrol noktasında açıktı (0/35 işaretli).

Dev.41 PR #96 içindeki güncel yerel geliştirme adımıdır; GitHub/AMO yayını değildir. Dev.30 paket ve etiketleri değişmez. #95 dev.31 (521/521), #103 dev.32 (528/528, kontrollü doğal yanıt doğrulaması) ve #104 dev.33 (531/531, kontrollü sıralı öneri) ve #105 dev.34 (535/535, kontrollü katkı onayı) ve #106 dev.35 (539/539, kontrollü küçük resim eşzamanlılığı) ve #107 dev.36 (542/542, sentetik görsel çözülme sınırı) ve #108 dev.37 (547/547, kontrollü uygulama kökü yaşam döngüsü) ve #110 dev.38 (552/552, kontrollü ortak segment okuması) ve #111 dev.39 (557/557, kontrollü üst bar stil yaşam döngüsü) ve #112 dev.40 (561/561, kontrollü süre etiketi hidrasyonu), #113/#114 ve PR #109 dev.41 (587/587, kontrollü yerleşim/araç çubuğu/yorum sahipliği) #61 saha veya #29 tam canlı kabul yerine geçmez. [Geliştirme kaydı](DEVELOPMENT.tr.md).

## Geliştirme sürüm sırası ve yerel derleme

Hedef yayın düşünülmeden önce `0.1.2-dev.1`, `0.1.2-dev.2`, … `0.1.2-dev.10` veya daha ilerisi, ayrı ve test edilmiş geliştirme adımları olarak kullanılır. Bunlar SemVer ön sürümleridir; kararlı `0.1.2` kendi geliştirme sürümlerinden büyüktür. En az on gerçek geliştirme adımı gerekir; yalnızca sürüm numarası değişen on commit yeterli sayılmaz. Sürüm ancak gerçek değişiklik, kayıt ve başarılı doğrulama sonrasında artırılır. Özellik dondurma sonrasında RC isteğe bağlıdır; yayın izni değildir.

Paket, panel ve changelog tam geliştirme kimliğini taşır. İki tarayıcı manifesti projenin mevcut uygulamasıyla uyumlu olarak yerel yükleme için sayısal taban `0.1.2` kullanır. Chrome tam görünen kimlik için `version_name` kullanır; Firefox bu alanı desteklemez ve yöneticide sayısal sürümü, eklenti panelinde ise iki tarayıcıda da tam geliştirme kimliği gösterilir. [Chrome manifest sürümü](https://developer.chrome.com/docs/extensions/reference/manifest/version), [MDN sürüm](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/version) ve [Mozilla uyumluluk verisi](https://github.com/mdn/browser-compat-data/blob/main/webextensions/manifest/version_name.json). Değerlendirme paketiyle aynı sayısal manifest sürümüne sahip geliştirme yapısı mağaza güncellemesi değildir; izole paketlenmemiş/geçici kurulumda elle yeniden yüklenir. Ara geliştirme paketleri mağazaya gönderilmez. Ayrı yetkilendirilen, dondurulmuş kümülatif dev.30 adayı yalnızca kesin doğrulamadan sonra Firefox mağazasına sayısal 0.1.2 olarak gönderilebilir; mevcut GitHub değerlendirme paketinin yerel aynı-sayısal sürüm değiştirmesi değildir.

```sh
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Mevcut GitHub `v0.1.2` etiketi değerlendirme paketine işaret eder. Bu paketin içeriği veya etiketi değiştirilmez. Geliştirme ve canlı kabul kapıları geçildiğinde, mevcut yayını değiştirmeden kararlı pakete belgelenen yayın politikasına uygun yeni bir kimlik belirleyeceğim; Mozilla mağazası ayrı bir kanaldır. Gelecekte onaylı kaynak arşivi için `git archive` komutunda yeniden kullanılan etiket yerine test edilen kesin commit SHA'sı kullanılır.

Kümülatif [v0.1.2-dev.30 GitHub ön sürümü](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) doğrulanmış kaynak, iki paket ve SHA-256 toplamlarıyla yayımlandı. Mevcut `v0.1.2` etiketi/paketleri değişmedi. Sayısal Firefox 0.1.2 ayrıca Mozilla'ya gönderildi (6950611) ve ardından yayımlandı. Mağaza onayı ve herkese açık güncelleme ayrı aşamalardır; tarihsel kaynak arşivi değişmeden korunur. [Kabul matrisi](ACCEPTANCE.tr.md).

## SemVer

Paket sürümü, Git etiketi ve GitHub Release sürümü aynı olmalıdır. Proje Semantic Versioning kullanır: `MAJOR.MINOR.PATCH`.

- **MAJOR:** uyumsuz ayar şeması, modül sözleşmesi veya davranış değişikliği.
- **MINOR:** geriye uyumlu yeni özellik veya modül.
- **PATCH:** geriye uyumlu hata, güvenlik veya metadata düzeltmesi.

Ön sürüm etiketleri: `-dev.N`, `-alpha.N`, `-beta.N`, `-rc.N`. Örnekler: `0.1.0-dev.1`, `0.2.0-alpha.1`, `0.9.0-rc.1`, `1.0.0`.

## Sürüm yaşam döngüsü

1. **Development:** odaklı değişiklikler kısa ömürlü geliştirme dalında hazırlanır ve PR incelemesinden sonra `main` dalına birleştirilir. Test ve statik kontroller zorunludur.
2. **Alpha:** mimari ve temel akış vardır; eksikler bilinir; günlük kullanım için kararlı olduğu iddia edilmez.
3. **Beta:** hedef özellik kümesi büyük ölçüde tamamlanmıştır; regresyon ve tarayıcı uyumluluk testleri yapılır.
4. **Release Candidate:** özellik dondurma uygulanır; yalnızca yayın engelleyen hatalar düzeltilir.
5. **Stable:** tüm yayın kapıları geçilir, etiket ve paketler yayınlanır.
6. **Patch / Hotfix:** kararlı sürümdeki belirli hata için küçük, izole düzeltme hazırlanır.

## Yayın öncesi zorunlu kapılar

- Temiz kurulum ve mevcut sürümden yükseltme testi.
- Chrome ve Firefox manifest doğrulaması.
- Otomatik testler ve iki tarayıcı için başarılı paketleme.
- Gerçek tarayıcı kabul testlerinin kaydı.
- Modüller kapalıyken ve açıkken performans kontrolü.
- Kritik/yüksek güvenlik sorunu bulunmaması.
- İzinlerin ve dış ağ erişiminin belgelenmesi.
- Kaynak kökenini kaydet; aktarım öncesinde uygulanabilir lisans ve atıf koşullarını koru.
- İngilizce ve Türkçe changelog.
- Paket dosyaları ve SHA-256 checksum.
- Geri alma ve ayar şeması yükseltme notları.

## dev.21 kabul notları

dev.21; sekme bazlı araç çubuğu durumunun yeniden kurulmasını düzeltir, modül anahtarlarını ve ayarlarını açık sekmeler arasında senkronize eder, yedek sürümü ayrıştırma hatasını giderir ve modül/ayar içe aktarma işaretlerini birbirinden ayırır. Diğer bölümlerindeki ortak kart arka planı kaldırılır; izleme yerleşimi seçimleri görsel önizlemelerle sunulur. CI [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) 77/77 test ile Chrome/Firefox derlemelerini başarıyla tamamladı; iki ZIP de incelendi (her birinde 51 dosya ve ölçüleri doğru 21 ikon). Chrome/Firefox canlı testleri geçmeden dev.21 kabul edilmiş sayılmaz.

## dev.20 kabul notları

dev.20; Diğer sekmesinde bağımsız açılır-kapanır bölümleri, sekme bazlı araç çubuğu ikon durumunu, hizalanmış aktif/pasif başlık düğmesini, geçersizleşmiş eklenti bağlamı için anlaşılır hata yönetimini ve tek panel oturumluk içe aktarma farkı işaretlerini kapsar. Eklenti yeniden yüklendikten sonra eski content script bağlamı canlandırılamaz; desteklenen kurtarma yöntemi YouTube sekmesini yenilemektir.

CI iş akışı geçmeden, iki tarayıcı ZIP'i üretilip her ZIP'in manifest/kaynak/ikon içeriği incelenmeden ve Chrome ile Firefox üzerinde canlı kabul testi kaydedilmeden dev.20 yayınlanmaya hazır olarak tanımlanmamalıdır. Otomatik test ve paket oluşturma canlı tarayıcı kabul testinin yerine geçmez.

## Dal düzeni

- `main`: ana entegrasyon dalı; odaklı geliştirme dalları ve PR incelemesi ayrı tutulur.
- Geçici dallar ve PR'lar varsayılan iş akışı değildir; yalnızca zorunlu olduğunda açılır ve birleştirme sonrası kapatılır.

Kalıcı `develop` veya paralel özellik dalları tutulmaz.

## Changelog

Her kullanıcıya görünen değişiklik kaydedilir. Başlıklar: Added, Changed, Fixed, Security, Deprecated, Removed. Türkçe changelog aynı içeriği kullanıcı açısından anlaşılır biçimde sunar.

## İlk geliştirme sürümünün durumu

Mevcut `0.1.0-dev.1` deposu, ilk panel ve oynatma hızı modülünü içerir. Bu sürüm henüz tüm kaynak özelliklerini sunmaz; CI'nin güncel durumu ve tarayıcı kabul testleri tamamlanmamıştır. Bu nedenle stable veya tam özellikli ilk sürüm olarak etiketlenemez.

## İlk genel sürüm kapısı — 0.1.0

İlk genel sürümü hedefliyorum. Dev.7'de düzelttiğim autoplay ve canlı sohbet davranışlarını Chrome/Firefox üzerinde yeniden kabul testinden geçirmeli, kompakt görünümü gerçek izleme sayfasında doğrulamalı ve modüller açık/kapalı performans profili almalıyım. Bu kapılar tamamlanmadan kararlı etiket ve yayın paketi oluşturmayacağım.

## 0.1.0-dev.8 yayın kapıları

PiP, dil, ülke ve İzleyici Modu için gerçek Chrome/Firefox kabul testi gerekir. Dil/bölge çerez uygulaması, Chrome otomatik PiP koşulları ve İzleyici Modu DOM/rota seçicileri YouTube değişikliklerine duyarlıdır. İzleyici Modu hesap düzeyinde güvenlik kısıtlaması olarak sunulmamalıdır. Canlı sohbet ve otomatik oynatma aktif paketten çıkarılmıştır.

## 0.1.0-dev.13 durumu

Dört yeni modül eklendi: Yorumları Gizle, Üst Barı Gizle, Shorts'ları Otomatik Geç ve İzlenme Yüzdesinde Otomatik Beğeni. Hepsi varsayılan olarak kapalıdır. Otomatik beğeni YouTube hesabında gerçek etkileşim oluşturur; kullanıcı açıkça etkinleştirmedikçe çalışmaz. Yeni özellik kırmızı noktası yalnızca `introducedInVersion` değeri geçerli paket sürümüyle eşleşen modüllerde görünür. dev.12 düzeltmelerinin Chrome ve Firefox canlı kabulü kullanıcı tarafından başarılı olarak bildirildi; dev.13 için GitHub Actions run [47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209) başarılıdır: statik kontrol, 48 otomatik test, Chrome/Firefox paketlemeleri ve artifact yüklemeleri geçti. dev.13 özelliklerinin canlı kabulü ayrıca yapılmalıdır.

## 0.1.0-dev.15 yayın durumu

dev.15, kullanıcı tarafından dev.14 üzerinde bildirilen kategori daraltma, hatalı kısayollar ve yeni işaretleri görünürlük sorunlarını düzeltir. Otomatik Beğeni sayacı sıfırlama eylemi eklenmiştir. Kısayollar alanında yalnızca İzleme Geçmişi tutulur; Bilgi Kartları kontrolü kaldırılmıştır.

Dört yeni özellik varsayılan kapalı olarak eklendi: Shorts kartlarını gizleme, yorumları yan sütuna taşıma, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme. Bunlar Master Hub kaynak davranışlarından yeniden yazılmıştır. Özgün kaynaklar ve uygulanabilir lisans/atıf koşulları korunur. Chrome/Firefox CI ve canlı kabul sonuçları doğrulanmadan sürüm kararlı kabul edilmez.

GitHub Actions run [47202026124](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47202026124) dev.15 için başarılıdır: statik kontrol, 56 otomatik test, Chrome/Firefox paketlemeleri ve artifact yüklemeleri tamamlandı. Gerçek YouTube sayfasındaki canlı kabul henüz beklenmektedir; bu nedenle sürüm kararlı değildir.

## dev.16 ve projenin nihai tamamlanması

Proje şu anda 1. Fazda: kısmen aktarılmış kaynak özelliklerinin eksik alt işlevleri tamamlanıyor. Her kısmi aktarım bitmeden 2. Faz başlamayacak. Projenin tamamlanma ölçütü kararlı sürümden daha katıdır: kaynak arşivindeki gerçek kullanıcıya dönük her özellik ve alt işlev uygulanmalı, kaynakla eşleştirilmeli, test edilmeli ve Chrome ile Firefox'ta kabul edilmelidir. Sırada bekleyen hiçbir kaynak özelliği kalmamalıdır. Ayrıntı: [Yol Haritası](ROADMAP.tr.md) ve [Özellik Envanteri](MODULES.tr.md).

## 0.1.0-dev.17 — Abonelik kontrolü ve panel iyileştirmeleri

dev.17; Abonelik Ayarları modülünü, tarama/durdurma/TXT dışa aktarma kontrollerini ve abonelik verisine bağlı modüller için ön koşul yönetimini ekler. Otomatik Beğeni ayarları 1–99 aralığında daraltılır, sayaç ve küçük sıfırlama kontrolü aynı satıra alınır ve Hata Ayıklama kaldırılır. Yorumlar video yanına taşındığında öneri sütunu bağımsız dikey kaydırılır. Akış reklam modülü statement banner ve mealbar tanıtımlarını gizler, atlanabilir reklamda Skip düğmesine basar. Shorts gizleme sol menüdeki Shorts girişini de kapsar.

Atlanamayan video reklamları engellenmiş sayılmaz. Abonelik API/iframe senkronizasyonu ve gelişmiş filtre payload çıkarımı hâlâ 1. Fazda açıktır. dev.17 CI çalışması [47542325710](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47542325710) 66/66 test ve Chrome/Firefox derlemelerini başarıyla tamamladı. İki tarayıcıda canlı kabul bekleniyor.

## dev.22 yayın kapısı

[47592540094 numaralı CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094), `npm run check`, 90/90 test, Chrome ve Firefox derlemelerini geçti. Paketler: [Chrome artifact 15963132797](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963132797), SHA-256 `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; [Firefox artifact 15963212592](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963212592), SHA-256 `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. Bu sonuç yalnızca otomatik kontrolleri ve paketlemeyi doğrular; her iki tarayıcıda YouTube canlı kabul testi bekliyor. Toolbar durumu, içe aktarma fark işaretleri ve Diğer sekmesi yerleşimi için kod düzeltmeleri dala işlendi; kullanıcı tarafından yeniden test edilmelidir. Sağlanan kaynak Google oturum/yetkilendirme başlıklarını üçüncü taraf proxy'ye aktardığı için Yaş Sınırı Atlama modülü kapsam dışıdır.

## dev.41 yayın kapısı

PR #8 `main` dalına birleştirilmiştir. Son main CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) `npm run check`, 206/206 test, Chrome/Firefox derlemeleri ve iki artifact yüklemesini geçti.

Anti-Translate ses uygulaması artık iç içe track tanımlarını çözümler, oynatıcı tekil üst düzey işaret sunduğunda ters varsayılan işaretlerini düzeltir, tam track nesnesini kullanır, Shorts'u destekler ve video başına geri yükleme durumu tutar. Otomatik regresyon testleri başarılıdır. Bu tarihsel manuel test kaydında güncel Chrome/Firefox üzerinde canlı YouTube denemesi başarılı olarak bildirilmişti; bu kayıt CI sonucu değildir. Özgün kaynak ve bağımsız Tampermonkey karşılığı o kontrol noktasında doğrulanmamıştı.

GitHub Release henüz yayımlanmamıştır. CI başarısı tek başına kararlı/yayına hazır anlamına gelmez.

[CHANGELOG.tr.md](../CHANGELOG.tr.md) · [ROADMAP.tr.md](ROADMAP.tr.md)
