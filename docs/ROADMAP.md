# Yol Haritası

Bu yol haritası hedeflenen iş sırasını gösterir; tamamlanmış özellik beyanı değildir. Durumlar kod, test ve tarayıcı kabul kanıtıyla güncellenir.

## 0.1.x — Temel altyapı

- [x] GitHub deposunu ve ilk klasör yapısını oluştur.
- [x] 19 ana userscript kaynağını ve kaynak kataloglarını arşivle.
- [x] Beş ek kaynağı ayrı köken bilgisiyle arşivle.
- [x] Chrome ve Firefox Manifest V3 başlangıç yapılandırmalarını ekle.
- [x] Depolama adaptörü ve modül yaşam döngüsü yöneticisini ekle.
- [x] Minimal paneli, Ctrl+Alt+Y kısayolunu ve araç çubuğu simgesiyle açmayı ekle.
- [x] İlk oynatma hızı modülünü taşı ve Chrome üzerinde kullanıcı kabulünü tamamla.
- [x] Paneli efem360 Google Control Panel görsel diline göre yenile.
- [x] Özellikleri kategorilere ayır, ayrıntıları marka alanında göster ve aramayı bu alanın yanına taşı.
- [x] Sabit özellikler, kullanıcı sıralaması ve iki görüntülemeden sonra kaybolan yeni özellik işareti.
- [x] Paneli ve ilk özellikleri Chrome ve Firefox üzerinde kabul testinden geçirdim.
- [x] dev.12 görünüm, Premium logo, İzleyici Modu ve panel düzeltmelerini kullanıcı Chrome ve Firefox üzerinde başarıyla kabul etti.
- [x] dev.13 yorum gizleme, masthead gizleme, Shorts otomatik geçişi ve otomatik beğeni modüllerini ekledim; kullanıcı canlı testinde dört özellik de çalıştı, sayaç güncellemesi dev.14 kapsamına alındı.
- [x] dev.14 otomatik beğeni sayacı ve elle eşik girişini ekledim; kullanıcı canlı testinde ikisini doğruladı.
- [x] dev.14 kategori daraltma ve kısayol hatalarını kullanıcı canlı testinde tespit etti; dev.15 düzeltmesine aldım.
- [x] dev.15 kategori gizleme CSS çakışmasını, yeni işaretlerinin gizlenmesini, sayaç sıfırlama ve kısayol sadeleştirmesini düzelttim.
- [x] dev.15 dört MIT kaynak özelliğini ekledim: Shorts kartlarını gizleme, yorumları yan sütuna taşıma, topluluk gönderilerini gizleme ve akış reklam kartlarını gizleme.
- [x] dev.15 Chrome/Firefox otomatik CI tamamlandı: 56/56 test ve iki paketleme başarılı (run 47202026124).\n- [ ] dev.15 yeni özelliklerini Chrome/Firefox üzerinde canlı kabul testinden geçir.

## 0.2.x — Günlük kullanım özellikleri

- [x] İlk abonelik kanal vurgulama ve öneri filtresi uygulaması eklendi; Chrome ve Firefox kullanıcı kabul testleri başarılı olarak raporlandı.
- [x] Katıl'a özel video kartlarını gizleme (etiket metnine dayalı; farklı etiket biçimleri gözden kaçabilir).
- [ ] Canlı sohbet alanını gizleme — dev.8'de aktif paketten çıkarıldı; düzeltme bekliyor.
- [ ] Otomatik oynatmayı kapalı tutma — dev.8'de aktif paketten çıkarıldı; düzeltme bekliyor.
- [x] Yorumları tek anahtarla gizle/göster özelliğini dev.13'e ekle.
- [ ] Yorum sütunu ve yorumcu adı düzenlemeleri.
- [ ] Her modül için sade ayar yüzeyi ve kalıcı ayarlar.

## 0.3.x — Gelişmiş filtre ve otomasyon

- [ ] Karaliste / beyazliste ve Shorts kapsamı.
- [ ] Yapay zeka içerik filtresi.
- [x] İzlenme yüzdesine göre otomatik beğeniyi dev.13'e ekle; canlı kabul bekliyor.
- [ ] Ask paneli otomatik özetleme ve özel istem.
- [ ] Büyük feed ve kanal listelerinde performans profili.

## 0.4.x — YouTube Music ve görsel modüller

- [ ] Music kontrol merkezinin bağımsız yeteneklere ayrılması.
- [ ] EQ ve ses önayarlarının kaynak/CPU maliyeti ölçümü.
- [ ] Tekrar, otomatik duraklatma ve reklam geçişi davranışlarının ayrı değerlendirilmesi.
- [ ] Tema, Premium tarzı logo ve kompakt izleme düzeni.
- [ ] Erişilebilirlik ve reduced-motion kontrolleri.

## 1.0.0 — Kararlı sürüm kapısı

- [ ] Dahil edilen tüm özellikler için kaynak eşlemesi ve kabul kriterleri tamamlandı.
- [ ] Chrome ve Firefox test matrisi geçti.
- [ ] Panel ve modüller kapalıyken düşük boşta kaynak tüketimi ölçüldü.
- [ ] Yüksek öncelikli güvenlik ve lisans engeli kalmadı.
- [ ] Ayar yükseltme ve geri alma testleri geçti.
- [ ] Tekrarlanabilir paketler, SHA-256 checksum ve ayrıntılı sürüm notları üretildi.

## Kapsam kararı

Kaynakta bulunan her özellik otomatik olarak dağıtım kapsamına alınmaz. Güvenlik, lisans, platform politikası veya kaynağın doğruluğu nedeniyle bir özellik ertelenebilir ya da dışarıda bırakılabilir. Böyle bir karar modül envanterinde gerekçesiyle belirtilir.


## Sonraki geliştirme sırası

1. Abonelik altyapısına güvenli tam senkronizasyon ve ilerleme/iptal durumu eklemek; mevcut ilk vurgulayıcı sürümünü canlı Chrome/Firefox üzerinde doğrulamak.
2. Aynı kayıt deposunu kullanarak abonelik akışı filtresini eklemek. Filtre varsayılan kapalı kalmalı ve kimliği doğrulanamayan kartları gizlememelidir.
3. Master Hub 2.2.0 içindeki kalan işlevleri taşımak: Karaliste/beyazliste, Return YouTube Dislike ve yorumları yana taşıma. Her biri ayrı izin, lisans, performans ve geri alma incelemesinden geçecek.
4. Her modül için izin, performans, cleanup ve tarayıcı kabul kriterlerini tamamlamak.


## Süreç gereksinimi — sürekli dokümantasyon

- [x] Her anlamlı geliştirme etkileşiminde kararları ve kendi test sonuçlarımı ve proje kararlarımı Markdown kayıtlarına işleme kuralı tanımlandı.
- [x] Her yeni değişiklikte changelog, yol haritası ve etkilenen modül belgesini aynı teslimat içinde güncel tutma kuralı uygulandı.
- [x] Her özellik için gerekçe, artılar, eksiler, riskler, sınırlamalar ve doğrulama durumunu kaydetme kuralı uygulandı.
- [x] Kullanıcı bildirimi, otomatik test/CI sonucu ve bağımsız tarayıcı testi kanıtlarını birbirinden ayırma.

Bu dokümantasyon kapısı, kod değişikliği olmasa da yeni karar veya gereksinim oluşan proje oturumlarında geçerlidir. Doküman güncellemesi yapılmadan iş tamamlandı olarak raporlanmaz.


## 0.1.0-dev.6 — Test sonuçlarım ve yeni özellikler

- [x] Panel arama alanında klavye olaylarını YouTube oynatıcı kısayollarından ayır.
- [x] Paneldeki açıklamaları günlük Türkçeye yaklaştır; "modül" yerine "özellik" ifadesini kullan.
- [x] Katıl'a özel video kartlarını gizleme özelliğini ekle.
- [x] Canlı sohbeti gizleme özelliğini ekle.
- [x] Otomatik oynatmayı kapalı tutma özelliğini ekle.
- [ ] Yeni özellikleri Chrome ve Firefox üzerinde kullanıcı kabul testinden geçir.
- [ ] Arama alanında Space, L/J/K ve diğer YouTube kısayollarının tetiklenmediğini gerçek tarayıcıda doğrula.


## Sonraki kaynak taşıma sırası

1. Abonelik kontrol kaynağındaki daha kapsamlı kanal eşleştirme ve senkronizasyon davranışını mevcut `subscriptions.records` yapısına güvenli biçimde taşımak.
2. Eski Master Hub kaynağındaki bağımsız ve düşük riskli özellikleri ayırmak: üst barı gizleme, Shorts otomatik geçişi ve yorum düzeni.
3. Otomatik beğeni ve karaliste/beyazliste özelliklerini ayarları, geri alma davranışı ve performans sınırlarıyla taşımak.
4. YouTube Ask otomatik özetleme özelliğini kendi ayarları ve kısayollarıyla ayrı özellik olarak taşımak.
5. YouTube Music kaynağını ayrı host izni ve ayrı çalışma alanıyla ele almak. EQ, tema, tekrar, reklam ve cache özelliklerini birbirinden bağımsız değerlendirmek; ağ isteklerine müdahale ve cache davranışı güvenlik/perfomans incelemesinden geçmeden etkinleştirilmemeli.
6. Her taşıma öncesi kaynak lisansı, harici bağımlılık, izin ve veri davranışı incelenmeli. Kaynağın arşivde bulunması entegrasyon tamamlandı anlamına gelmez.


### Dev.6 otomatik doğrulama
- [x] GitHub Actions [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) başarılı: statik kontrol, 20 test, Chrome/Firefox paketleri ve artifact yüklemeleri.
- [ ] Panel arama düzeltmesi ve yeni üç özellik için canlı Chrome/Firefox kabul testi.


## 0.1.0-dev.7 — düzeltmeler ve eklenen görünüm

- [x] Otomatik oynatma modülüne player autonav anahtarını ekle ve manager keşif gözlemcisini sınırlı tut.
- [x] Canlı sohbet için geç DOM oluşturma durumunu polling olmadan yakala.
- [x] CSS-only kompakt izleme görünümünü ekle.
- [ ] Otomatik oynatma ve canlı sohbeti Chrome/Firefox'ta yeniden kabul testinden geçir.
- [ ] Kompakt görünümü canlı izleme sayfasında görsel olarak doğrula.
- [ ] İlk 0.1.0 yayınından önce modüller açık/kapalı performans profili al.

## İlk genel sürüm kararı

İlk paylaşım hedefini koruyorum. Dev.7 düzeltmeleri gerçek tarayıcıda doğrulanmadan kararlı 0.1.0 etiketi oluşturmayacağım. Kendi kabul testlerim, CI ve performans profili ayrı yayın kapılarıdır.

## 0.1.0-dev.8 — yeni istekler ve uygulama durumu

### Eklendi
- [x] PiP penceresini engelleyen bağımsız aç/kapat özelliği; video sekmede oynar.
- [x] Panelden YouTube arayüz dili seçimi.
- [x] Panelden YouTube ülke/bölge seçimi.
- [x] İzleyici Modu ile Oluştur/Yükle/Studio arayüz girişlerini gizleme.
- [x] Dört yeni kaynak JS dosyasını `sources/` içine ekleme.
- [x] Panel kartı ayrıntısında ayar seçicileri için genel altyapı.

### Ertelendi
- [ ] Canlı Sohbeti Varsayılan Olarak Gizle — yaptığım testlerde çalışmadı; aktif panel ve manifestten çıkardım, kaynağı korudum.
- [ ] Otomatik Oynatmayı Kapat — yaptığım testlerde çalışmadı; aktif panel ve manifestten çıkardım, kaynağı korudum.

### Kabul ve risk notları
- PiP kapatma yalnızca PiP çıkışını engellemeyi hedefler; Chrome'un otomatik PiP davranışı ayrıca doğrulanmalıdır.
- Dil/bölge seçimi PREF çerezine ve `hl`/`gl` parametrelerine bağlıdır; IP/hesap ülkesi değişmez.
- İzleyici Modu arayüz ve bilinen rotaları sınırlar; sunucu tarafı hesap yetkisini iptal etmez.
- Yeni özellikler Chrome ve Firefox gerçek tarayıcı kabul testi bekler.


## 0.1.0-dev.11 — Katıl rozeti algılama düzeltmesi

- [x] Türkçe ve İngilizce üyelik rozeti metinlerini Unicode/Türkçe dil kurallarına uygun normalize et.
- [x] Erişilebilirlik etiketleri ve YouTube araç ipuçlarını ek algılama kaynağı olarak kullan.
- [x] Üyelik etiketi eşleştirmesini bağımsız otomatik testlerle doğrula.
- [ ] Güncellenen Katıl filtresini YouTube üzerinde yeniden kabul testinden geçir.


## 0.1.0-dev.13 güncel çalışma sırası

1. [x] Yorumları Gizle, Üst Barı Gizle, Shorts'ları Otomatik Geç ve İzlenme Yüzdesinde Otomatik Beğeni modüllerini ekle.
2. [x] Yeni kırmızı işareti yalnızca mevcut sürümde eklenen özelliklere bağla.
3. [x] [CI run 47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209): `npm run check`, 48 otomatik test, Chrome/Firefox build ve artifact yüklemeleri başarılı.
4. [ ] Dört yeni modülü Chrome ve Firefox üzerinde canlı kabul testinden geçir.
5. [ ] Master Hub kaynak havuzundaki Karaliste ve Return YouTube Dislike işlevlerini güvenlik/perf değerlendirmesiyle taşı.
6. [ ] Yorum sütunu ve yorumcu adı kaynaklarını lisans/DOM uyumluluğu açısından değerlendir.
7. [ ] YouTube Music kaynak betiğini alt özelliklerine ayırarak incele.



## 0.1.0-dev.15 — kullanıcı testinden çıkan düzeltmeler ve kaynak taşıma

- [x] Kategori başlıklarının yalnızca simge değiştirmesine neden olan CSS `[hidden]` çakışmasını gider.
- [x] Sabit bölümünün bağımsız ve açık kalmasını koru.
- [x] Otomatik Beğeni sayacına Sıfırla düğmesi ekle.
- [x] Kısayolları yalnızca İzleme Geçmişi bağlantısına indir; Bilgi Kartları düğmesini kaldır.
- [x] Yeni özellik işaretlerinin gizlenmesini engelleyen CSS kuralını düzelt.
- [x] MIT Master Hub kaynağından dört bağımsız görünüm/akış özelliğini ekle.
- [ ] Yeni özellikleri Chrome ve Firefox'ta canlı kabul testinden geçir.
