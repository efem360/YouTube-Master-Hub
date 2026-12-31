# Gelişmiş Kontrol Paneli — 78 Eklenti Kaynak Denetimi

Bu tarihsel kaynak envanteri, kayıtlı 78 işlevi projenin geliştirme planıyla eşleştirir. Dev.29'un 514/514 yerel testi ve iki derlemesi, sınırlı gözlem, ayar kaydı ve doğal geri alma düzeltmelerini sınanan kapsamda doğruladı. [Güncel kabul ve ölçüm kapsamı](ACCEPTANCE.tr.md) ayrı tutulur; gerçek sayfa CPU/heap/console karşılaştırması bekler.

**Tarihsel temel (12.12.2026):** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) ile birleştirildi. CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) başarılıdır. Bu belgedeki önceki denetim/araştırma tarihsel kayıttır; güncel işler [ROADMAP.tr.md](ROADMAP.tr.md) içinde tutulur.


> İnceleme tarihi: 2026-12-06. Bu belge kaynak kodundaki kayıtları, `_runtime` fonksiyonlarını ve görünen sayfa kapsamlarını statik olarak envanterler. YouTube üzerinde canlı çalışma testi yapılmış anlamına gelmez.

## dev.23 genel performans denetimi notu

Gelişmiş panel kaynak envanterinden ayrı olarak WebExtension çalışma zamanı da statik performans incelemesine alındı. Bu incelemede şu yüksek maliyetli kalıplar bulundu ve düzeltildi:

- Karaliste ile abonelik filtreleri, her DOM değişiminde tam sayfa taraması yerine yeni eklenen renderer/link alt ağaçlarını işler.
- Premium logo özelliği tüm belgeyi yeniden sorgulamak yerine yeni eklenen logo alt ağaçlarını işler.
- Katıl'a özel içerik filtresinin belge-geneli yeniden bağlanma gözlemcisi kaldırıldı.
- Canlı sohbet gözlemcisi tüm belge yerine izleme alanı alt ağacına sınırlandı.
- Depolama senkronizasyonu değişen anahtara göre ilgili modüllerle sınırlandı.
- Panel klavye olaylarının belgeye yayılması engellendi.
- Beğenmeme API isteğine zaman aşımı ve sınırlı buton keşif döngüsü eklendi.

[CI 47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) önceki değişiklik setinde 101/101 test ve iki tarayıcı derlemesini geçti. Sonraki dev.23 güncellemelerinin sonuçları tarihsel CI kayıtlarında yer alır. Statik testler CPU kullanımını ölçmez; gerçek YouTube oturumunda profil ve tam kabul ayrı aşamalardır.

## Genel sonuç

- Kaynakta **78 eklenti kaydı** var; her kayıtta bir `_runtime` işlevi tanımlı. Bu, işlevlerin güncel YouTube arayüzünde çalıştığını kanıtlamaz.
- Eklentiler `NOVA` çalışma zamanı, `user_settings`, `NOVA.css`, `NOVA.waitSelector` ve ortak sayfa yaşam döngüsü altyapısına bağlı. Bunlar Master Hub'a doğrudan eklenemez; her özellik bağımsız modül olarak yeniden yazılmalı.
- Google/YouTube Data API anahtarı isteyen en az üç özellik tespit edildi: `comments-sort`, `channel-videos-count`, `video-date-format`.
- Return YouTube Dislike ayrı ve daha sınırlı bir okuma modülü olarak dev.22'ye taşındı. Kaynak dosyanın oy gönderme ve Shorts oy durumunu yöneten diğer kodu bu modüle aktarılmadı.
- Yaş/uygunsuz içerik uyarısı atlatma ve bölgesel engel aşma kodları; proxy, hesap/oturum verisi ve erişim kontrolü etkileri nedeniyle bu sürüme alınmadı.

## Önceliklendirme

**Düşük-orta karmaşıklık adayları:** DOM/CSS ağırlıklı, dar kapsamlı ve dış API gerektirmeyenler. Önce bunlar yeniden yazılıp Chrome/Firefox üzerinde test edilmeli.

**Orta-yüksek karmaşıklık:** API, oynatıcı kontrolü, DOM taşıma, hesap/kanal durumu, gelişmiş yorum veya liste etkileşimi içerir. Tek tek prototip ve kabul testi gerekir.

**Mevcut modülle çakışma:** Aynı davranışın ikinci bir kopyası eklenmemeli. Mevcut modül genişletilmeli veya iki özellik için karşılıklı dışlama uygulanmalı.

**Güvenlik/uyumluluk incelemesi:** Proxy, oturum, bölge/yaş kısıtlaması veya YouTube erişim kontrolü etkisi nedeniyle varsayılan entegrasyon kapsamı dışında.

## 78 eklentinin kaynak envanteri

| # | Kaynak kimliği | Kaynak başlığı | Bölüm | Sayfa kapsamı | API anahtarı | İlk karar |
|---:|---|---|---|---|---|---|
| 1 | `comments-sort` | Comments sort | comments | watch, -mobile | Evet | Orta-yüksek karmaşıklık; ayrıca incele |
| 2 | `comments-popup` | Comments section in popup | comments | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 3 | `comments-expand` | Expand comments | comments | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 4 | `square-avatars` | Square avatars | comments | *, -live_chat | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 5 | `comments-visibility` | Collapse comments section | comments | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 6 | `metadata-hide` | Hide metadata | details | watch | Hayır | Düşük-orta karmaşıklık; aday |
| 7 | `description-expand` | Expand description | details | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 8 | `description-timestamps-scroll` | No scroll to top when clicking timestamps | details | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 9 | `redirect-disable` | Clear links from redirect | details | watch, channel | Hayır | Düşük-orta karmaşıklık; aday |
| 10 | `details-buttons` | Buttons | details | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 11 | `description-popup` | Description section in popup | details | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 12 | `save-to-playlist` | Add sort/filter to  | details | home, feed, channel, results, watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 13 | `channel-videos-count` | Show channel videos count | details | watch, -mobile | Evet | Orta-yüksek karmaşıklık; ayrıca incele |
| 14 | `video-date-format` | Date format display | details | watch, -mobile | Evet | Orta-yüksek karmaşıklık; ayrıca incele |
| 15 | `return-dislike` | Show dislike count | details | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 16 | `transcript` | Show transcript | details | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 17 | `page-logo` | YouTube logo link | header | *, -embed, -mobile, -live_chat | Hayır | Düşük-orta karmaşıklık; aday |
| 18 | `search-query` | Search filter | header | results | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 19 | `header-compact` | Header compact | header | *, -embed, -mobile, -live_chat | Hayır | Düşük-orta karmaşıklık; aday |
| 20 | `header-unfixed` | Header unpinned | header | *, -embed, -mobile, -live_chat | Hayır | Düşük-orta karmaşıklık; aday |
| 21 | `subscriptions-home` | Redirect from home page to subscriptions page | header | home | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 22 | `scroll-to-top` | Add  | other | *, -embed, -mobile, -live_chat | Hayır | Düşük-orta karmaşıklık; aday |
| 23 | `thumbs-title-filter` | Block thumbnails by title | other | *, -embed, -mobile, -live_chat | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 24 | `pages-clear` | Clear pages of junk | other | results, watch, embed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 25 | `thumbnails-clear` | Clear thumbnails | other | home, feed, channel, watch | Hayır | Düşük-orta karmaşıklık; aday |
| 26 | `search-filter` | Blocked channels | other | results, feed, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 27 | `thumbs-hide` | Thumbnails filter | other | home, results, feed, channel, watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 28 | `thumbnails-watched` | Mark watched thumbnails | other | home, results, feed, channel, watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 29 | `default-miniplayer-disable` | Disable miniplayer | other | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 30 | `channel-trailer-stop-preload` | Stop play channel trailer | channel | channel, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 31 | `thumbnails-title-normalize` | Decapitalize thumbnails title | other | home, feed, channel, watch | Hayır | Düşük-orta karmaşıklık; aday |
| 32 | `collapse-navigation-panel` | Collapse navigation panel | other | *, -watch, -embed, -live_chat | Hayır | Düşük-orta karmaşıklık; aday |
| 33 | `shorts-redirect` | Redirect Shorts to regular (watch) URLs | player | shorts | Hayır | Düşük-orta karmaşıklık; aday |
| 34 | `rss-link` | Add RSS feed link | channel | channel, playlist, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 35 | `channel-default-tab` | Default tab on channel page | channel | channel | Hayır | Düşük-orta karmaşıklık; aday |
| 36 | `thumbnails-grid-count` | Thumbnails count in row | other | feed, channel, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 37 | `thumbs-preview-stop` | Autostop thumbnail playback on hover | other | home, feed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 38 | `player-control-below` | Control panel below the player | player | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 39 | `player-hide-elements` | Hide some player buttons/elements | player | watch, embed, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 40 | `player-resize-ratio` | Player force resize 16:9 | player | watch | Hayır | Düşük-orta karmaşıklık; aday |
| 41 | `player-hotkeys-focused` | Player shortcuts always active | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 42 | `disable-player-sleep-mode` | Disable the  | player | watch, -mobile | Hayır | Güvenlik/uyumluluk incelemesi |
| 43 | `embed-show-control-force` | Force enable control panel (for embed) | player | embed | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 44 | `time-jump` | Jump time/chapter | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 45 | `player-indicator` | Replace HUD (bezel) | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 46 | `theater-mode` | Theater mode | player | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 47 | `page-title-time` | Show time in tab title | player | watch | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 48 | `player-progress-bar-color` | Player progress bar color | player | watch, embed, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 49 | `embed-popup` | Open embedded to popup | player | embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 50 | `sponsor-block` | SponsorBlock | player | watch, embed | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 51 | `player-live-duration` | Show duration on live video | player | watch, embed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 52 | `player-disable-fullscreen-scroll` | Disable scrolling for fullscreen player | player | watch | Hayır | Düşük-orta karmaşıklık; aday |
| 53 | `player-control-autohide` | Hide player control panel if not hovered | player | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 54 | `scrollbar-hide` | Hide scrollbar (for watch page) | player | *, -embed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 55 | `player-loop` | Add repeat (loop) playback button | player | watch | Hayır | Düşük-orta karmaşıklık; aday |
| 56 | `video-unblock-warn-content` | Skip warn about inappropriate/offensive content | player | watch, embed, -mobile | Hayır | Güvenlik/uyumluluk incelemesi |
| 57 | `save-channel-state` | Add button  | player | watch, embed | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 58 | `time-remaining` | Remaining time | player | watch, embed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 59 | `player-float-progress-bar` | Float player progress bar | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 60 | `player-quick-buttons` | Custom player buttons | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 61 | `video-unblock-region` | Try unblock if video not available in your country | player | watch, -mobile | Hayır | Güvenlik/uyumluluk incelemesi |
| 62 | `subtitle-style` | Subtitles (captions) style | player | watch, embed, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 63 | `video-autostop` | Stop video preload | player | watch, embed | Hayır | Düşük-orta karmaşıklık; aday |
| 64 | `player-resume-playback` | Remember playback time | player | watch, embed | Hayır | Düşük-orta karmaşıklık; aday |
| 65 | `video-quality` | Video quality | player | watch, embed | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 66 | `player-pin-scroll` | Pin player while scrolling | player | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 67 | `video-volume` | Volume | player | watch, embed, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 68 | `video-rate` | Playback speed control | player | home, results, feed, channel, watch, embed, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 69 | `pause-background-tab` | Autopause when switching tabs | player | watch, embed | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 70 | `sidebar-thumbs-channel-link-patch` | Fix channel links in sidebar | sidebar | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 71 | `livechat-visibility` | Collapse live chat | sidebar | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 72 | `playlist-collapse` | Collapse playlist | sidebar | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 73 | `playlist-extended` | Extended playlist length | sidebar | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 74 | `playlist-toggle-autoplay` | Add playlist autoplay control button | sidebar | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |
| 75 | `playlist-reverse` | Add playlist reverse order button | sidebar | watch, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 76 | `playlist-duration` | Show playlist duration | sidebar | watch, playlist, -mobile | Hayır | Orta-yüksek karmaşıklık; ayrıca incele |
| 77 | `related-visibility` | Collapse related section | sidebar | watch, -mobile | Hayır | Düşük-orta karmaşıklık; aday |
| 78 | `move-to-sidebar` | Move to sidebar | sidebar | watch, -mobile | Hayır | Mevcut modülle çakışma/önce karşılaştır |

## İlk uygulanacak grup

1. **`comments-expand`** — açıklama/yorum alanı genişletme davranışı; mevcut yorum düzeniyle çakışma kontrolü gerekli.
2. **`metadata-hide`** — basit CSS görünürlük kontrolü.
3. **`description-expand`** — YouTube açıklama alanının genişletilmesi.
4. **`header-compact` / `header-unfixed`** — masthead düzeni; mevcut üst bar modülüyle birleştirilmeli.
5. **`scroll-to-top`** — sayfa kaydırma eylemi; hafif ve bağımsız.
6. **`thumbnails-title-normalize`** — başlık görünümü; DOM metnini değiştirmeden CSS ile uygulanabiliyorsa tercih edilmeli.
7. **`channel-default-tab` / `rss-link`** — kanal sayfası kontrolleri; SPA yönlendirmesi ve link davranışı test edilmeli.
8. **`thumbnails-grid-count`** — responsive CSS; YouTube grid sürümlerine göre test edilmeli.
9. **`player-loop`** — video `loop` davranışı; oynatıcı yeniden oluşturulmasında cleanup gerekli.
10. **`player-resume-playback`** — zaman bilgisinin depolanması; gizlilik ve aynı video/hesap kapsamı belirlenmeli.

## Önceki mevcut modüllerle birleştirilecekler

- `return-dislike`: dev.22'de yalnızca tahmini sayı okuyan, oy göndermeyen modül olarak eklendi.
- `comments-visibility`: mevcut `hide-comments` / izleme alanı görünürlüğü ile karşılaştırılmalı.
- `search-filter`: yeni Karaliste Oluştur modülüyle işlev envanteri birleştirilmeli.
- `video-rate`: mevcut `playback-speed` modülüyle aynı davranış; ikinci kez eklenmemeli.
- `livechat-visibility`: `hide-live-chat.js` dosyası mevcut olsa da aktif kayıt/manifest durumu ayrıca doğrulanmadan etkin özellik sayılmamalı.
- `playlist-toggle-autoplay`: mevcut otomatik oynatma modülüyle birleştirme ve çakışma testi gerekir.
- `move-to-sidebar`: Sekmeli Görünüm ve Yorumları Video Yanına Taşı ile aynı DOM alanlarını kullanabilir; birlikte etkinleştirilmemeli.
- `theater-mode`, `player-hide-elements`, `player-progress-bar-color`: mevcut izleme düzeni/tema modülleriyle birleştirme adayı.

## Şimdilik alınmayacaklar

- `video-unblock-warn-content`: içerik uyarısı ve erişim kontrolü davranışını değiştirir; yaş sınırı atlama özelliği olarak sunulmayacak.
- `video-unblock-region`: bölge engeli aşma/proxy davranışı içerir; proxy güvenliği, veri akışı ve kullanım koşulları ayrıca incelenmeden taşınmayacak.
- `disable-player-sleep-mode`: tarayıcı/oynatıcı güç ve otomatik duraklatma davranışını bozabilir; net kullanıcı ihtiyacı ve cleanup testi olmadan eklenmeyecek.
- API anahtarı isteyen eklentiler, anahtarın hangi servise gönderildiği ve kapsamı belgelenmeden eklenmeyecek.
- SponsorBlock benzeri dış API özellikleri ayrı izin, veri akışı ve servis bağımlılığı incelemesinden sonra değerlendirilecek.

## Doğrulama durumu

- [x] 78 kayıt ve kimlikleri kaynak dosyasından çıkarıldı.
- [x] Bölüm, sayfa kapsamı, `_runtime` varlığı ve API anahtarı uyarıları statik olarak incelendi.
- [ ] Her eklentinin tüm ayar ve alt işlevleri tek tek davranış testinden geçirildi.
- [ ] Seçilen adaylar Chrome ve Firefox'ta YouTube canlı sayfasında doğrulandı.
- [ ] Performans, SPA geçişi, devre dışı bırakma ve DOM cleanup testleri tamamlandı.

Statik kaynak kaydı, çalışır özellik kabulü değildir. Adaylar sırayla modüle dönüştürülecek; çalışmayan veya YouTube tarafından geçersiz kılınmış davranışlar kaynak kodda bulunsa bile yayın kapsamına alınmayacaktır.
