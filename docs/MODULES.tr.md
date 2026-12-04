# Özellik Envanteri ve Kaynak Aktarım Durumu

## Durum tanımları

- **Entegre:** Kaynaktaki davranışın eklenti uygulaması var.
- **Kısmi:** Kullanıcıya dönük bir veya daha fazla kaynak alt işlevi eksik.
- **Otomatik kontroller bekliyor:** Kod mevcut ancak güncel değişiklik henüz CI'dan geçmedi.
- **Canlı kabul bekliyor:** Otomatik kontroller, YouTube üzerinde Chrome ve Firefox testinin yerine geçmez.
- **Entegre edilmedi:** Kaynak davranışının aktif panel uygulaması yok.
- **Kaynak uyuşmazlığı:** Dosya adı bir özelliği tarif ediyor ancak JavaScript gövdesi o özelliği uygulamıyor.

## Proje sahipliği ve lisans metadata'sı

Proje sahibi kaynak/çalışmanın kendisine ait olduğunu ve lisans başlıklarının hayali olarak girildiğini belirtmiştir. Bu nedenle lisans başlıkları bir özelliği dışarıda bırakma veya erteleme gerekçesi olarak kullanılmayacaktır. Bu proje kaydı sahipliği bağımsız olarak doğrulamaz ve hukuki görüş değildir. Harici ağ istekleri, proxy'ler, uzak bağımlılıklar, gizlilik, güvenlik ve YouTube uyumluluğu teknik inceleme konuları olmaya devam eder.

## Mevcut uygulama envanteri

Ana dalda panele kayıtlı 19 özellik bulunuyor:

| Panel özelliği | Kaynak / köken | Aktarım durumu |
|---|---|---|
| Oynatma Hızı | efem360 oynatma hızı kaynağı | Entegre; önceki canlı davranış kabul edildi |
| Abone Kanal Vurgulayıcı | abone kanal vurgulayıcı ve kontrol kaynakları | **Kısmi:** dev.16 normalize ad eşleşmesi ve otomatik DOM taraması ekler; API continuation, iframe yedeği, güvenli kayıt temizliği ve zamanlanmış senkronizasyon eksik |
| Yalnızca Abone Olunan Kanallar | abonelik filtresi kaynak varyantları | **Kısmi:** dev.16 ad eşleşmesi ve senkronizasyon sonrası indeks yenileme ekler; payload çıkarımı, transliterasyon varyantları, eski kanal kimlikleri ve kalan filtre kontrolleri eksik |
| Katıl'a Özel Videoları Gizle | üyelik filtresi kaynağı | dev.16 yanlış negatif düzeltmesiyle entegre; farklı düzen/dillerde canlı kabul bekliyor |
| Kompakt İzleme Görünümü | kompakt izleme kaynağı | CSS uygulaması mevcut; canlı kabul bekliyor |
| Premium Tarzı Logo | Premium logo kaynağı | Entegre |
| Gökkuşağı Teması | gökkuşağı tema kaynağı | Entegre |
| Resim İçinde Resmi Engelle | PiP kaynağı | Entegre |
| YouTube Dilini Değiştir | dil kaynağı | Entegre |
| YouTube Bölgesini Değiştir | bölge kaynağı | Entegre |
| İzleyici Modu | izleyici modu kaynağı | Entegre |
| Yorumları Gizle | kullanıcı talebiyle yazılan modül | Entegre |
| Üst Barı Gizle | Master Hub kaynağı | Entegre |
| Shorts'ları Otomatik Geç | Master Hub kaynağı | **dev.16 canlı kabuline kadar kısmi:** HUD ve renk eşikleri eklendi; davranışın tamamı doğrulanmalı |
| İzlenme Yüzdesinde Otomatik Beğeni | Master Hub kaynağı | **dev.16 canlı kabuline kadar kısmi:** eşik işareti ve hata ayıklama ayarı eklendi; doğrulanmalı |
| Shorts Kartlarını Gizle | Master Hub kaynağı | Entegre; dev.15 canlı kabul bekliyor |
| Yorumları Yan Sütuna Taşı | Master Hub ve yorum temizliği kaynakları | **Kısmi:** dev.16 kalan bilinen temizlik seçicilerini ekler; kaynak karşılaştırması ve canlı kabul sürüyor |
| Topluluk Gönderilerini Gizle | Master Hub kaynağı | Entegre; dev.15 canlı kabul bekliyor |
| Akış Reklamlarını Gizle | Master Hub kaynağı | Entegre; dev.15 canlı kabul bekliyor |

## 1. Faz — kısmen aktarılmış özelliklerde kalan işler

Bu faz bitmeden hiç aktarılmamış özelliklere başlanmayacak.

### Abone kanal kontrolü ve senkronizasyon

Kaynak varyantları:
- Youtube Abone Kontrolü yap.js
- efem360 YouTube Abone Kanal Vurgulayıcı.js
- YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js
- efem360 YouTube Abonelik Filtresi.js

Tamamlanması gereken kaynak alt işlevleri:
- InnerTube browse continuation sayfalaması ve tüm aboneliklerin alınması.
- API yetkilendirme başlığı oluşturma ve istek yedek yöntemi.
- Iframe üzerinden abonelik sayfası yedek yöntemi.
- Yalnızca abonelikten çıktığı kesin doğrulanan kanalları güvenli biçimde silme.
- Altı saatlik tam senkronizasyon ve saatlik durum kontrolleri.
- Geçerli kanalın abonelik durumunu izleme.
- İlerleme/başlık bildirimi, kayıtlı kanalları listeleme, sıfırlama/yeniden eşitleme ve sürüm güncelleme bildirimi.
- Eski /c/ ve /user/ URL kimlikleri.
- Tam transliterasyon varyantları ve sağlam kanal adı eşleşmesi.
- Browse/InnerTube payload çıkarımı ve izleme sayfası veri toplama.
- Abone olunan video ID indeksleme ve continuation destekli toplama.
- Kaynaktaki kalan sayfa kapsamı ve filtre kontrolleri.

dev.16'daki otomatik kaydırma taraması yalnızca DOM'a yüklenmiş kanal kartlarını toplar, kayıtları birleştirir ve iptal sunar. Eski kayıtları silmez. Kaynaktaki API/iframe senkronizasyonunun eşdeğeri değildir.

### Diğer kısmi aktarımlar

- **Katıl'a özel:** Tüm kart türlerini, mobil/masaüstü düzenlerini, dilleri, dinamik rozet değişikliklerini ve SPA sonrası geri yüklemeyi doğrula.
- **Yorumları Yan Sütuna Taşı:** Kaynaktaki tüm seçici ve responsive kurallarını karşılaştır; yorum yerleşimi, kaydırma, dar ekran geri dönüşü ve temizliği test et.
- **Otomatik Beğeni:** Eşik işareti konumu, hata ayıklama anahtarı, sayaç, sıfırlama ve video başına tek beğenme davranışını test et.
- **Shorts Otomatik Geçiş:** HUD konumu, yüzde güncellemesi, renk eşikleri, otomatik geçiş zamanı ve temizliği test et.

## 2. Faz — henüz aktarılmamış kaynak özellikleri, zorunlu sıra

Yalnızca 1. Faz tamamlandıktan sonra aşağıdaki özellikler sırayla tek tek eklenecek:

1. **Karaliste / beyazliste yöneticisi** — kanal, video, yorum, oynatma listesi ve kart filtreleme; joker karakter; beyazliste istisnaları; duraklatma; hızlı ekleme; ayarlanabilir tarama; liste yönetimi ve içerik türüne göre istatistik.
2. **Return YouTube Dislike** — API sorgusu, beğenmeme sayısı, oran, oran çubuğu, sayı biçimlendirme, Shorts ve gezinme yenilemesi.
3. **Otomatik Oynatmayı Kapat** — oynatma listesi sonraki video, kanal tanıtımları, ana sayfa önizlemeleri ve Shorts tekrarı.
4. **Canlı Sohbeti Varsayılan Olarak Gizle** — ilk açılışta kapatma, gecikmeli DOM işleme ve SPA durumunu koruma.
5. **Yapay Zeka İçerik Filtresi** — Made with AI etiketi algılama, gizle/soluklaştır/ters filtre modları, Shorts davranışı, sayaçlar, karar önbelleği, süre sonu/yeniden kontrol ve önbellek kontrolleri.
6. **Otomatik Özet / Ask otomasyonu** — Ask paneli algılama, çok dilli istemler, özel istem, oynatma listesi modu, canlı sohbet kontrolleri, kuyruk öğesi kaldırma, tanılama ve kaynak kısayolları.
7. **YouTube Music Kontrol Merkezi** — Opus tercihi, oynatma durumu, kesintisiz tekrar, otomatik duraklatma yönetimi, reklam geçişleri, beş bantlı EQ, önayarlar, preamp, temalar, yüzen kontroller, yerel ayar entegrasyonu ve IndexedDB ses önbelleği.
8. **Yorumcu Kanal Adları** — yorum, canlı sohbet, Music yorumları ve Studio'da @handle yerine kanal adını çözümleme.
9. **Yaş Sınırı Atlama** — kaynağın alternatif oynatma/yanıt yolları; proxy ve ağ davranışları gizlilik ve güvenilirlik açısından açıkça incelenmeli.
10. **Sekmeli İzleme Görünümü** — dosya adından sekme işlevi çıkarma. Arşivdeki Sekmeli Görünüm JavaScript gövdesi Yaş Sınırı Atlama gövdesiyle aynıdır; doğrulanmış sekmeli görünüm kodu yoktur.

Ek Music, Ask ve abonelik betikleri mevcut kaynak ailelerinin varyantlarıdır. Benzersiz alt işlevleri paralel uygulamalar olarak çoğaltmak yerine ilgili özellikte birleştirilecek.

## Kaynak arşivi envanteri

Arşivde 28 JavaScript dosyası var: ana havuzda 23 dosya ve ayrıca sağlanan beş dosya. Ana havuz kataloğu 22 özellik betiği ve bir Master Hub görüntüsü içerir. Ek girdiler ayrıca belgelenmiştir. Bazı dosyalar aynı kaynağın görüntüsü veya örtüşen varyanttır; dosya sayısı benzersiz özellik sayısı değildir.

## dev.16 uygulama notları

- Otomatik Beğeni: ayarlanan izlenme yüzdesinde kırmızı işaret; isteğe bağlı kalıcı hata ayıklama kayıtları.
- Shorts Otomatik Geçiş: yüzen yüzde HUD; %95 altı yeşil, %95'ten itibaren turuncu, %98'den itibaren kırmızı; özellik durduğunda kaldırılır.
- Abone Kanal Vurgulayıcı: ID/handle ve normalize edilmiş kanal adı eşleşmesi; Abonelikler sayfasını kaydırarak DOM taraması; mevcut kayıtlar birleştirilir ve bu taramayla silinmez.
- Yalnızca Abone Olunan Kanallar: ortak kayıtlar güncellendiğinde indeksi yeniler ve temkinli ad eşleşmesi kullanır.
- Yorumları Yan Sütuna Taşı: ek küçük resim boyutu ve kaynak tabanlı tanıtım/çip/reklam alanı temizliği.
- Katıl'a Özel: rozetler artık yalnızca aria-hidden üst öğesi bulunduğu için yok sayılmaz.

dev.16 kod commit'i CI 47280632833 çalışmasını geçti: 63/63 test, Chrome/Firefox derlemeleri ve artifact yüklemeleri başarılı. Canlı kabul hâlâ gereklidir. Yalnızca bu uygulama notuna dayanarak bir özellik tamamlandı işaretlenmemelidir.

## Nihai tamamlanma ölçütü

Proje ancak kaynaktaki kullanıcıya dönük tüm gerçek özellikler ve alt işlevler uygulanıp kaynakla eşleştirildiğinde, test edildiğinde ve Chrome ile Firefox'ta kabul edildiğinde tamamlanır. Dosya adı/gövde uyuşmazlığı uydurma bir özelliğe dönüştürülmez; belgelenir. Kısmi veya hiç aktarılmamış kaynak davranışı kalmamalıdır.
