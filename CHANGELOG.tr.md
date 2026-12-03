## 0.1.0-dev.10

- “Kısayollar ve bilgi” sekmesindeki “Panel kullanımı” bölümünü kaldırdım.
- Aynı sekmeye ortak API anahtarı alanı ekledim. API kullanan modüller anahtarı `YTMH.storage.apiKey.get()` üzerinden alacak; anahtar tek noktadan kaydedilecek veya temizlenecek.
- API anahtarını tarayıcının yerel eklenti depolamasında tutuyorum. Bu depolama şifreli değildir; anahtar hiçbir API modülüne kendiliğinden gönderilmez.
- Otomatik Özetleyici kaynak kodunda Türkçe “Yapay zekaya sor / Soru sor” ve “Videoyu özetle” etiketlerini tanımayı genişlettim. Özet düğmesi algılamasını yalnızca chip öğeleriyle sınırlı olmaktan çıkardım ve Türkçe arayüz için Türkçe özet istemi ekledim.
- Otomatik Özetleyici bu geliştirme sürümünde **eklentiye eklenmedi**. Gerçek YouTube arayüzünde Chrome ve Firefox kabul testi tamamlanmadan etkin modül listesine alınmayacak.

---

## 0.1.0-dev.9 — 2026-12-03

- Kaynak klasöründeki Premium Logo davranışı, Premium erişimi sağlamayan kozmetik bir logo etiketi olarak taşındı.
- Gökkuşağı Teması'nın oynatıcı ilerleme çubuğu, düğme hover ve küçük resim efektleri hedefli CSS ile taşındı.
- İki modül de varsayılan kapalıdır; durdurulduklarında stillerini temizler.
- Her iki modül Chrome ve Firefox manifestlerine ve panel kayıt listesine eklendi.
- Canlı tarayıcı kabul testi bekleniyor.

# Değişiklik Günlüğü

Bu günlük kullanıcıya görünen ve proje yapısını etkileyen önemli değişiklikleri kaydeder. En yeni kayıt en üstte tutulur.

## [Unreleased]

### Panel ve kullanıcı kabul testi — 0.1.0-dev.5
- Panel kartları minimal hale getirildi: kartlarda özellik adı, sabitleme kontrolü ve açma/kapama anahtarı bulunur; uzun açıklamalar karttan kaldırıldı.
- “Master Hub Bilgilendirme” alanını “efem360” olarak değiştirdim. Bir özellik kartına tıklanınca o özelliğin ayrıntılı tanıtımı bu alanda görüntülenir.
- Arama alanı marka başlığının hemen yanına alındı ve boyutu küçültüldü.
- Modüller kategori başlıkları altında gruplanır. Mevcut kategoriler: Oynatıcı ve Abonelikler; yeni modüller için Görünüm ve kişiselleştirme, İçerik kontrolü ve Müzik kategorileri hazırdır.
- “Sabit” bölümü eklendi. Özellikler yıldızla sabitlenebilir, sabit bölümünde yukarı/aşağı düğmeleriyle sıralanabilir; tercih tarayıcı depolamasında korunur.
- Yeni özellik noktası yalnızca isNew: true olarak işaretlenen modüllerde görünür; açıklama kartı ikinci kez açıldığında işaret kalıcı olarak kaybolur.
- Üç modüle kategori ve ayrıntılı açıklama metadata'sı eklendi. Yeni modül ekleme yönergesi geliştirme dokümantasyonuna işlendi.
- Paneli ve o tarihe kadar mevcut tüm işlevleri Chrome ve Firefox üzerinde kendim test ettim; kabul testlerim başarılı oldu.

### Testlerimde tespit ettiğim ve düzelttiğim noktalar
- YouTube sayfasındaki yüzen "YouTube Hub" açma düğmesi kaldırıldı. Panel artık Ctrl+Alt+Y veya tarayıcı araç çubuğundaki eklenti simgesiyle açılır.
- Abone Kanal Vurgulayıcı'nın bağlantı işareti yeşilden daha belirgin kırmızı metin/arka plan/çerçeve vurgusuna çevrildi.
- Abonelik kaydı bulunamadığında hata durumuna doğrudan Abonelikler sayfasına giden düğme eklendi.
- Test kaydım: panel kısayolu ve kapatma davranışı, araç çubuğu simgesi, 0.5x–5.0x hız kontrolü, kırmızı vurgu, yönlendirme, filtre geri yükleme, SPA gezinmesi ve ayar kalıcılığını Chrome ve Firefox üzerinde başarıyla doğruladım.

### Kaynak denetimi düzeltmeleri
- Sekmeli Görünüm kaynağının Yaş Sınırı Atlama ile aynı olduğu yönündeki katalog notu düzeltildi; gerçek dosyanın üçüncü taraf Tabview kaynaklarına ve Vanilla JS Dialog bağımlılığına başvurduğu kaydedildi.
- Lisans metadata başlıklarının ilk envanteri çıkarıldı. Lisans bildirimi bulunmayan kaynaklar ve doğrulanması gereken upstream/üçüncü taraf bileşenler belgelendi; lisans incelemesi henüz tamamlanmış sayılmıyor.
- Bu değişiklikler henüz yeni özellik modülü taşındığı veya canlı tarayıcı kabul testi yapıldığı anlamına gelmez.

### Değiştirildi
- Kaynak arşivi tek bir düz `sources/` klasöründe birleştirildi. 19 ana kaynak ve 5 ek JavaScript dosyası artık aynı dizindedir.
- Kaynak dosyaların özgün içerikleri korunarak eski `original/` ve `incoming/` klasörlerinden taşındı.
- Proje belgeleri daha az sayıda, kapsamı net dokümanda toplandı.
- Oynatma hızı modülünün DOM gözlem alanı tüm belge yerine YouTube oynatıcı köküyle sınırlandırıldı; eski video referansları modül değişiminde serbest bırakılır.

### Eklendi
- Kaynak arşivi için tek giriş noktası ve kaynak köken açıklamaları.
- Mimari, geliştirme/test/CI, modül envanteri, yol haritası, yayın ve lisans belgelerinin birleştirilmiş sürümleri.
- GitHub Actions üzerinden Chrome ve Firefox build artifact yüklemesi.

### Doğrulama
- Önceki CI run 47124677229 ve 47125152915, commit `9b11ca7621d47edf6f497f8df6cd49c91c3b108b6f46b34ae2191cdb3bcfe7db; son kod doğrulaması: 2c17f70194d077ea94ceec295a32699c1372f2c8784f4515d5fb3811310076ed` için check, test, Chrome build, Firefox build ve artifact yüklemelerini başarıyla tamamladı.
- Bu eski CI kaydı sırasında canlı tarayıcı kabul testi henüz yapılmamıştı; güncel kendi kabul testi durumum yukarıdaki 0.1.0-dev.5 notunda kayıtlıdır.

## [0.1.0-dev.1] — İlk altyapı

### Eklendi
- Chrome ve Firefox Manifest V3 yapılandırmaları.
- Modül yaşam döngüsü yöneticisi ve tarayıcı yerel depolama adaptörü.
- Ctrl+Alt+Y ile açılan kompakt kontrol paneli.
- 0.5x–5.0x oynatma hızı modülünün ilk WebExtension uygulaması.
- Statik kontrol, test iskeleti ve GitHub Actions workflow.

### Bilinen eksikler
- Kaynak havuzundaki diğer modüller henüz taşınmadı.
- Chrome/Firefox canlı tarayıcı kabul testleri yapılmadı.
- Lisans incelemesi tamamlanmadı.

### Süreç ve dokümantasyon kuralı
- Proje kararlarımın ve yaptığım işlerin Markdown belgelerine düzenli ve gecikmeden kaydedilmesi zorunlu teslim kriteri olarak tanımlandı.
- Her anlamlı değişiklikte eklenen/değiştirilen/kaldırılan/ertelenen kapsam; gerekçe; artılar; eksiler; riskler; sınırlamalar ve doğrulama durumu ilgili belgelere işlenecek.
- `CHANGELOG.tr.md`, `docs/ROADMAP.md`, `docs/MODULES.md` ve gerektiğinde `docs/DEVELOPMENT.md` güncel tutulacak. Kod değişikliği olmayan ama yeni karar içeren oturumlar da bu kapsamdadır.
- Kullanıcı bildirimi ile asistanın çalıştırdığı otomatik test/CI veya tarayıcı testi birbirinden açıkça ayrılacak; doğrulanmayan iş tamamlandı olarak yazılmayacak.
- **Fayda:** kararların oturumlar arasında kaybolmasını önler, kapsam ve gerekçeyi izlenebilir kılar.
- **Maliyet/dezavantaj:** her değişiklikte ek dokümantasyon ve tutarlılık kontrolü gerekir; küçük değişikliklerin teslim süresi ve bakım yükü artar. Bu maliyet, karar kaybını ve tekrar iş yapmayı azaltmak için kabul edilmiştir.


## [0.1.0-dev.6] — Arama alanı düzeltmesi ve üç yeni özellik

### Düzeltildi
- Paneldeki "Özellik ara" alanına yazılan Space, L, J ve benzeri tuşların YouTube oynatıcı kısayollarını da tetiklemesi sorunu ele alındı. Arama alanı odaktayken klavye olayları window capture aşamasında sayfa kısayollarından ayrılıyor. Kapalı Shadow DOM nedeniyle odak içeride izleniyor; metin girişinin varsayılan davranışı engellenmiyor.
- Panelin kullanıcıya dönük açıklamalarında teknik "modül" dili yerine "özellik" ve günlük Türkçe tercih edildi.

### Eklendi
- **Katıl'a Özel Videoları Gizle:** Üyelere özel içerik rozetini taşıyan video kartlarını gizler.
- **Canlı Sohbeti Gizle:** Canlı yayın sohbetini sayfa verisi yüklenirken kapalı başlatır ve YouTube gezinmelerinde kullanıcının açık/kapalı durumunu korur.
- **Otomatik Oynatmayı Kapat:** Oynatma listesi otomatik geçişini kapatır, ana sayfa önizlemesini gizler, kanal tanıtım videosunu durdurur ve Shorts tekrarını devre dışı bırakır.

### Artılar
- Arama alanı ile video oynatıcı klavye kontrollerinin birbirine karışması önlenir.
- Üyelik gerektiren içerik, canlı sohbet ve otomatik oynatma ayrı ayrı yönetilebilir.
- Her özellik bağımsız açılıp kapatılır; varsayılan olarak kapalıdır.

### Eksiler ve riskler
- Katıl filtresi YouTube'un rozet metnine ve diline bağlıdır; tüm yerel ayarlarda aynı kapsama sahip olduğu garanti edilmez.
- Canlı sohbet ve otomatik oynatma seçicileri YouTube arayüz güncellemelerinden etkilenebilir.
- Otomatik oynatma anahtarı bulunamazsa özellik bunu değiştiremez.
- Kapalı Shadow DOM'daki odak takibi ve klavye olay izolasyonu otomatik testlerle kontrol edilir; gerçek tuş davranışı için Chrome ve Firefox kabul testi gerekir.

### Test durumu
- Yeni testler, manifest kayıtları ve kaynak sözdizimi kontrolleri eklendi.
- GitHub Actions run [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) başarılı: statik kontrol, 20 otomatik test, Chrome/Firefox build ve iki artifact yüklemesi tamamlandı.
- Yeni üç özellik ve arama alanı düzeltmesi gerçek tarayıcıda henüz kendi kabul testimden geçmedi.


### Kendi kabul testi kaydım — önceki panel düzeltmeleri
Dev.5 panel yenilemesinde istediğim önceki düzeltmeleri ve mevcut işlevleri kendim kontrol ettim; sorunsuz çalıştıklarını doğruladım. Bu kabul yalnızca o tarihe kadar test ettiğim özellikleri kapsar; dev.6 ile eklenen modüller ve arama klavye düzeltmesi bu test kapsamına dahil değildir.


### CI sonucu
- Run: [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241)
- Commit: `b7b951a53c19317099ac853c20d69baabe579e20d337fba0b109633628d85077`
- Sonuç: başarılı — statik kontrol, 20 test, Chrome ve Firefox paketleri ve artifact yüklemeleri.
- Gerçek tarayıcı kabul testi: bekliyor.


## 0.1.0-dev.7 — 2026-12-03

### Düzeltildi
- Otomatik oynatma: oynatma listesi yöneticisine ek olarak oynatıcı autonav anahtarı da kapatılır. Manager keşif observer'ı öğe bulunduğunda kaldırılır; sürekli polling yoktur.
- Canlı sohbet: ilk sayfa verisinden sonra eklenen #chat öğesi de yakalanır; SPA geçişlerinde mevcut durum korunur.

### Eklendi
- Kompakt İzleme Görünümü: yan sütun küçük resim ve başlık düzeni yalnızca CSS ile değiştirilir.

### Test ve yayın durumu
- Chrome ve Firefox'ta yaklaşık 100 test yaptım; bu iki özellik dışındaki işlevleri sorunsuz doğruladım.
- Dev.7 düzeltmeleri için gerçek tarayıcı kabul testi henüz yoktur. İlk kararlı 0.1.0 etiketi, iki düzeltme yeniden test edilip kompakt görünüm doğrulanmadan oluşturulmayacaktır.

## [0.1.0-dev.8] — 2026-12-03

### Test sonuçlarım ve kapsam kararı
- Son testlerimde otomatik oynatma ve canlı sohbet dışındaki özelliklerin çalıştığını doğruladım.
- Otomatik Oynatmayı Kapat ve Canlı Sohbeti Varsayılan Olarak Gizle aktif panel/manifest listesinden çıkarıldı. Kaynak dosyaları silinmedi; sonraki düzeltme turuna ertelendi.
- YouTube Music Kontrol Merkezi kaynağında PiP kontrolü bulunmuyor. Kaynaktaki otomatik duraklatma engeli YouTube Music içindir; normal YouTube video PiP davranışıyla aynı özellik değildir.

### Eklendi
- Arka Plan PiP Penceresini Kapat: `disablePictureInPicture` ve YouTube PiP düğmesi gizleme; video oynatımı durdurulmaz.
- YouTube Dilini Değiştir ve YouTube Ülkesini Değiştir: panel kartı ayrıntılarında ayrı seçiciler; PREF çerezindeki `hl`/`gl` ve URL parametreleri kullanılır.
- İzleyici Modu: standart Oluştur/Yükle/Studio girişlerini gizler, bilinen Studio/Upload rotalarını ana sayfaya yönlendirir.
- Panel için genel ayar seçicisi altyapısı ve dört yeni kaynak userscript dosyası eklendi.

### Risk ve doğrulama
- İzleyici Modu sunucu tarafı hesap yetkilerini iptal etmez; doğrudan API veya alternatif yollarla içerik üretimini kesin olarak engelleyemez.
- Dil/bölge tercihi YouTube PREF çerezi ve `hl`/`gl` parametrelerinin kabulüne bağlıdır; IP veya hesap ülkesini değiştirmez.
- Yeni özellikler Chrome/Firefox gerçek tarayıcı kabul testini bekliyor. CI sonucu gerçek YouTube davranışını kanıtlamaz.
