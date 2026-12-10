# Özellik Envanteri ve Uygulama Durumu

> **Güncel temel (2026-12-10):** paket `0.1.0-dev.41`, dal `feature/dev33-compact-ai-panel`, [#8 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/8) açık ve birleştirilmemiştir. Dev.41 kod dalının son workflow'u [48559770509](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48559770509) başarılıdır: 200/200 test, Chrome ve Firefox derlemeleri geçti. Bu otomatik doğrulamadır; canlı YouTube kabulü değildir. Dokümantasyonun `main` dalına birleştirilmesi [48563380102](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48563380102) numaralı workflow'u tetikledi; `main` üzerindeki 85 testin 17'si başarısız oldu. Bu sonuç dev.41 dalındaki 200/200 sonucundan ayrıdır. Anti-Translate beş bağımsız seçenekle varsayılan kapalıdır; testleri statik kaynak kontrolleridir, canlı YouTube kabulü değildir. Sürüm hareketleri için [CHANGELOG.tr.md](../CHANGELOG.tr.md), açık işler için [ROADMAP.tr.md](ROADMAP.tr.md) esas alınmalıdır. Aşağıdaki eski durum başlıkları tarihsel kayıttır; güncel temel olarak okunmamalıdır.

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

Güncel dal `fix/dev20-stability`; [#5 numaralı PR](https://github.com/efem360/YouTube-Master-Hub/pull/5) `main` dalına açıktır ve henüz birleştirilmemiştir.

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

dev.21 canlı kabul edilmiş olarak tanımlanamaz. Yukarıdaki üç hata Chrome ve Firefox'ta düzeltilip yeniden test edilmeden PR #5 birleştirilmemelidir.

## Panel özellik envanteri

Panelde 20 özellik kayıtlıdır. Aşağıdaki tablo uygulama durumunu temkinli biçimde belirtir; "kodda mevcut" ifadesi tüm kaynak varyantlarının ve YouTube sayfa türlerinin canlı kabulden geçtiği anlamına gelmez.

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
| Resim İçinde Resmi Engelle | Desteklenen PiP başlatma yollarını engeller | Kodda mevcut; tarayıcı kabulü gerekli |
| YouTube Dilini Değiştir | YouTube arayüz dili tercihini değiştirir | Kodda mevcut; çerez/dil kabulü gerekli |
| YouTube Bölgesini Değiştir | YouTube bölge tercihini değiştirir | Kodda mevcut; IP veya hesap ülkesini değiştirmez |
| İzleyici Modu | Seçili içerik üretici/yükleme/Studio girişlerini ve tanımlı rotaları yönetir | Kodda mevcut; hesap güvenliği sınırı değildir |
| Yorumları Gizle | Yorum alanını gizler | Kodda mevcut |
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

Otomatik oynatmayı engelleme ve canlı sohbeti varsayılan gizleme aktif panel kapsamından çıkarılıp ertelenmiştir. Mevcut özellik olarak sunulmazlar.

## Ek kaynak dosyalarının karşılaştırma sonucu

2026-12-06 tarihinde `sources/` içindeki dört ek JS, efem360 kaynak karşılıklarıyla metadata hariç karşılaştırıldı. Abone Kontrolü / Abone Kanal Vurgulayıcı, Music Control / Music Kontrol Merkezi ve abonelik filtresi çiftlerinin JavaScript gövdeleri birebir aynıdır. Bu dosyalar yeni özellik sayılmaz; ilgili modüllerin kaynak referanslarıdır. Otomatik Soru Sordur ile efem360 Otomatik Özetleyici farklıdır: efem360 sürümünde ek `labelTexts` ve genişletilmiş Türkçe/İngilizce/Japonca arayüz etiketi eşleştirmeleri vardır. Bu farklar korunmalı ve kaynak işlevleriyle eşleştirilmelidir.

### Bu kaynaklardan panel modüllerine aktarılacak işlev kapsamı

- **Abonelik verisi:** Kanal ID/handle/ad normalizasyonu; renderer ve HTML/JSON payload çıkarımı; InnerTube continuation sayfalaması; Authorization başlığı; API ve iframe yedekleri; kayıt birleştirme/indeksleme; yalnızca kesin doğrulanmış abonelikten çıkışta temizleme; periyodik senkronizasyon ve kanal durumu izleme. Mevcut abonelik modülleri bu kapsamın tamamını karşılamıyor.
- **Abonelik filtresi:** Transliterasyon ve ad normalizasyonu; payload içinden kanal/video ID indeksi; browse payload taraması; izleme sayfası verisi; otomatik kaydırmayla senkronizasyon; belirsiz kayıtları gizlememe. Kaynak dosya mevcut efem360 filtre dosyasıyla aynı olsa da panel aktarımı kısmi.
- **YouTube Music:** Yüzen kontrol merkezi; açık/koyu ve özel renk temaları; otomatik duraklatma engeli; reklam atlama; 5 bantlı WebAudio EQ ve 6 hazır ayar; tek şarkı döngüsü ve kesintisiz geri sarma; IndexedDB ses önbelleği; Opus akış tercihi; yerel ayarlar entegrasyonu ve taşınabilir panel/FAB. Mevcut panelde bu Music kapsamı uygulanmış değildir.
- **Ask / Otomatik Özet:** Ask panelini bulma/açma/kapama; özel istem ve dil seçimi; gönderim doğrulama; sohbet paneli görünürlüğü/focus yönetimi; yinelenen composer temizliği; istemci arayüzü etiketlerini çok dilli eşleştirme. Kaynak sürümleri arasındaki etiket farkları ayrıca korunmalıdır.

Bu maddeler kaynakta bulunan işlev kapsamını tanımlar; henüz panelde tamamlandıkları anlamına gelmez.

## Çift teslimat standardı

Kabul edilen her özellik için ham/orijinal JS `sources/incoming/` altında korunur, bağımsız efem360 Tampermonkey betiği `sources/` kökünde tutulur ve ayrı WebExtension modülü `src/modules/` altında uygulanır. İki çalışma zamanı birbirine bağımlı değildir. Sağlanan Yaş Sınırı Atlama kaynağı üçüncü tarafa kimlik doğrulama verisi aktardığı için kapsam dışında kalır.

## Tamamlanma ölçütü

Kaynakta gerçekten bulunan her kullanıcı davranışı kaynakla eşleştirilmeli, uygulanmalı veya açıkça kapsam dışı bırakılmalı, test edilmeli ve Chrome ile Firefox'ta kabul edilmelidir. Otomatik test ve paket başarısı gerekli ama yeterli değildir. Kullanıcı testinde başarısız işler, kısmi kaynak aktarımları veya zorunlu tarayıcı kabulü açıkken proje tamamlanmış sayılmaz.

## dev.22 yeni modülleri

| Modül | Kategori | Durum | Açıklama |
|---|---|---|---|
| `blacklist-manager` | Güvenlik ve Gizlilik | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Kara/beyaz liste, joker eşleşme, hızlı ekleme, yorum/Shorts/video sahibi kontrolleri |
| `tabbed-watch-layout` | Görünüm ve kişiselleştirme | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Açıklama, yorumlar ve videoları sekmeli alanda sunar; yorum sütunu modülüyle karşılıklı dışlama |
| `custom-wallpaper` | Görünüm ve kişiselleştirme | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | Kullanıcının seçtiği görseli sıkıştırıp eklenti yerel depolamasında saklar |
| `return-dislike-display` | Oynatıcı | Kod eklendi; CI 90/90 ve Chrome/Firefox derlemeleri geçti; canlı kabul bekliyor | RYD API'den yalnızca tahmini sayı okur; oy göndermez |

Yaş Sınırı Atlama modülü eklenmedi. Sağlanan kaynak Google `Authorization` ve ilgili oturum başlıklarını yakalayıp üçüncü taraf hesap proxy'sine iletiyor. Bu veri aktarımı güvenli biçimde kaldırılmadan özellik etkinleştirilmeyecek. Gelişmiş Kontrol Paneli'nin 78 eklentilik statik denetimi [ayrı belgede](ADVANCED-PANEL-AUDIT.tr.md).

## Sekiz ham kaynak dosyasının eşlemesi ve farkları

- **Akıllı Otomatik Beğeni:** `auto-like-at-progress` modülüne eşlendi. Eklenti; eşik, ilerleme çubuğu işareti, video başına tek beğeni ve sayaç/sıfırlama davranışlarını içerir. Kaynak betikteki hata ayıklama anahtarı ve toplam izleme süresi istatistiği aktarılmadı; bu, paneli kompakt tutma yönündeki önceki kararla uyumlu, belgelenmiş bir parity farkıdır.
- **Beğenmeme Sayacı:** `return-dislike-display` modülüne salt okunur sayı gösterimi olarak eşlendi. 3.642 satırlık kaynakta oy geçişi/gönderimi ve kapsamlı Shorts kodu da var; oy gönderme yolları bilerek aktarılmadı. Eklenti oy göndermez ve kimlik bilgisi kaydetmez.
- **Gelişmiş Kontrol Paneli:** 78 eklenti kaydı [statik denetimde](ADVANCED-PANEL-AUDIT.tr.md) envanterlendi. Kayıt ve `_runtime` işlevinin varlığı, güncel YouTube uyumluluğunu kanıtlamaz; eklenti başına davranış testleri bekliyor. Üç kayıt API anahtarı gerektiriyor.
- **Kullanıcı Engelleyici:** `blacklist-manager` modülüne eşlendi; kara/beyaz liste, joker eşleşme, hızlı ekleme, yorum/Shorts filtreleme ve isteğe bağlı oynatma durdurma kapsamda.
- **Oynatma Ekranı Sekmeli Görünüm:** `tabbed-watch-layout` modülüne eşlendi; altı sıralama desteklenir ve taşınan DOM düğümleri cleanup sırasında geri yüklenir. Metadata başlığı hariç tutulduğunda ham kaynak ile mevcut bağımsız userscript gövdeleri aynıdır.
- **Yaş Sınırı Atlama:** kapsam dışında. Kaynak Google oturum/yetkilendirme başlıklarını yakalayıp üçüncü taraf proxy'ye iletiyor.
- **Yorum Sütunu ve Temizlik Düzeni:** CSS yerleşimi ve temizlik seçicileri `comments-side`, `hide-feed-ads` ve `hide-community-posts` modüllerine dağıtıldı; ikinci bir monolitik modül eklenmedi.
- **Arka Planı Değiştir:** özgün CSS uzaktaki bir görsel URL'sine bağlı. İstenen uygulama bunun yerine kullanıcının yüklediği görseli eklentinin yerel depolamasında tutar; uzak duvarkağıdı URL'si kullanılmaz.

Bunlar kaynak-modül eşlemesi ve statik bulgulardır. dev.22 CI, kodu ve paketlemeyi doğrular; her kaynak alt işlevinin veya bağımsız userscript'in canlı YouTube davranışını doğrulamaz.

## dev.41 yeni modül — Anti-Translate

- `anti-translate`: varsayılan kapalıdır. Başlık, açıklama, bölümler, küçük resim ve ses/otomatik dublaj için beş bağımsız seçenek de varsayılan kapalıdır. Özgün başlık/açıklama/küçük resim/bölüm verileri `ytInitialPlayerResponse.videoDetails` içinden okunur; ses için oynatıcının varsayılan ses kanalı API'si denenir. İncelenen modülde ağ isteği bulunmuyor.
- **Kabul:** Kod ve statik kaynak testleri mevcut; Chrome/Firefox gerçek YouTube kabulü kaydedilmemiştir.
- **Bilinen inceleme maddeleri:** Tek bir içerik seçeneği kapatıldığında o seçeneğin önceki DOM durumu geri yüklenmiyor; geri yükleme yalnızca modül tamamen durdurulunca yapılıyor. Küçük resim işlevi `srcset` niteliğini siliyor ancak yalnızca `src` değerini geri yüklüyor; özgün responsive kaynak listesi kayboluyor. Başlık/açıklama/bölüm/ses başlangıç durumları video kimliğine göre ayrıştırılmadan WeakMap içinde tutuluyor; YouTube SPA geçişlerinde oynatıcı/DOM düğümlerini yeniden kullandığında modül durdurulurken önceki videonun durumu geri yüklenebilir. Beş seçenek de kapalı olsa bile belge-geneli child-list observer kuruluyor; geniş kapsamlı DOM değişiklikleri gereksiz yeniden uygulama zamanlayabilir. Ses seçimi `default` işaretli kanalı seçiyor; bu işaret tek başına kanalın özgün dil olduğunu kanıtlamaz. Bunlar kaynak kodu inceleme bulgularıdır; tarayıcıdaki etkileri ayrıca yeniden üretilmelidir.
- **Teslimat eşitliği:** PR #8 değişen dosyalarında WebExtension modülü var; buna eşleşen `sources/incoming/` ham kaynak ve bağımsız Tampermonkey betiği görünmüyor. Kaynak kökeni ve çift teslimat durumu açık.

Dev.19–dev.41 ekleme, kaldırma, erteleme ve geri alma kayıtları [CHANGELOG.tr.md](../CHANGELOG.tr.md) içinde tutulur.
