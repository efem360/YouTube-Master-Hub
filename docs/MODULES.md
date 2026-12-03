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
| `efem360 Master-Hub.js` | `control-panel` | Eski userscript merkez paneli ve modül tanımları | Referans |
| `efem360 YouTube Abone Kanal Vurgulayıcı.js` | `subscribed-channel-highlighter` | Abone olunan kanalları vurgulama | Analiz bekliyor |
| `efem360 YouTube Abonelik Filtresi.js` | `subscriptions-only-feed` | Önerileri aboneliklerle sınırlama | Analiz bekliyor |
| `efem360 YouTube Akıllı Otomatik Beğeni.js` | `smart-auto-like` | Belirlenen izlenme yüzdesinde beğeni | Analiz bekliyor |
| `efem360 YouTube Canlı Sohbeti Varsayılan Olarak Gizle.js` | `hide-live-chat` | Canlı sohbeti varsayılan gizleme | Analiz bekliyor |
| `efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js` | `rainbow-theme` | Renk ve animasyon görünümü | Analiz bekliyor |
| `efem360 YouTube Hız Kontrol Paneli.js` | `playback-speed-panel` | 0.5x–5.0x hız kontrolü | İlk uygulama mevcut; doğrulama bekliyor |
| `efem360 YouTube Katıla Özel Videoları Gizle.js` | `hide-members-only` | Katıl özel içerik kartlarını gizleme | Analiz bekliyor |
| `efem360 YouTube Kompakt İzleme Görünümü.js` | `compact-watch-layout` | İzleme sayfası düzenini sıkıştırma | Analiz bekliyor |
| `efem360 YouTube Kullanıcı Engelleyici.js` | `channel-user-blocklist` | Kanal/video/yorum karaliste ve beyazliste | Analiz bekliyor |
| `efem360 YouTube Music Kontrol Merkezi.js` | `youtube-music-control` | Music kontrol paneli, EQ, tema, tekrar, cache ve ek kontroller | Analiz bekliyor |
| `efem360 YouTube Otomatik Oynatmayı Kapat.js` | `disable-autoplay` | Otomatik oynatmayı kapatma | Analiz bekliyor |
| `efem360 YouTube Otomatik Özetleyici.js` | `auto-summarize` | Ask paneline özet istemi gönderme | Analiz bekliyor |
| `efem360 YouTube Premium Logo.js` | `premium-style-logo` | Premium tarzı logo görünümü; Premium erişimi sağlamaz | Analiz bekliyor |
| `efem360 YouTube Sekmeli Görünüm.js` | `tabbed-view` | Sekmeli izleme arayüzü; üçüncü taraf CSS/JavaScript ve Vanilla JS Dialog bağımlılığı içerir | Engelli: bağımlılık ve lisans denetimi gerekli |
| `efem360 YouTube Yapay Zeka İçerik Filtresi.js` | `ai-content-filter` | AI etiketi taşıyan içerikleri filtreleme | Analiz bekliyor |
| `efem360 YouTube Yaş Sınırı Atlama.js` | `age-restriction-bypass` | Harici proxy üzerinden yaş kısıtlaması aşma girişimi | Güvenlik incelemesi gerekli |
| `efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js` | `comments-layout-cleanup` | Yorumları yan sütuna taşıma ve düzen temizliği | Analiz bekliyor |
| `efem360 YouTube Yorumcu İsimlerini Göster.js` | `show-commenter-channel-names` | Yorumlarda kanal adını gösterme | Analiz bekliyor |

## Ek kaynaklar

Aşağıdaki beş dosya ayrıca sağlanan kaynaklardır. Ana havuzdaki benzer isimli dosyalarla otomatik olarak birleştirilmemiştir.

| Kaynak dosya | Kaynaktaki işlev / kapsam | İnceleme notu |
|---|---|---|
| `Master-Hub.js` | YouTube Kontrol Merkezi v2.2.0; modül paneli, otomatik beğeni, karaliste, Shorts geçişi, üst bar gizleme, dislike, Premium logo ve yorum düzeni | Proje sahibinin sağladığı ayrı sürüm referansı |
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
