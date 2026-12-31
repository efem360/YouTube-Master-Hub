# Dev.54 — Eski YouTube Arayüzü modülerleştirme envanteri

> Tarihsel uygulama kaydı (12.12.2026): Dev.54–Dev.56 kaynak değişiklikleri PR #13 ile `main` dalına birleştirildi; güncel sürüm `0.1.0-dev.56`. Main CI [#48890063174](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48890063174) başarılıdır.
> Bu belge hem tarihsel sınıflandırmayı hem de Dev.56'ya kadar tamamlanan ilk ayrıştırma dilimini kaydeder. 76 ayarın tamamı bağımsız modüllere taşınmış değildir: sekiz seçenek bağımsız modüllere, logo/favikon tek modüle ayrıldı; kalan ayarlar Redux modülünde tutulur.
> Kaynak: `src/modules/youtube-redux.js` ve `src/modules/` içindeki güncel modüller (`main`).
> Kapsam: Kullanıcıya sunulan 76 ayar. `completedSettingsTutorial` ve `showChangelog` kullanıcı özelliği değil, yardımcı kayıtlar olduğundan sayım dışıdır.

## Hedef mimari

- `youtube-redux` tek ve zorunlu bir üst anahtar olmayacak.
- Eski YouTube Arayüzü yalnızca eski YouTube **anasayfa düzenini** oluşturan sekiz ayarı barındıracak.
- Diğer özellikler kendi modül kimliklerine ve ayrı etkinleştirme anahtarlarına taşınacak.
- Bağımlı değerler (ör. genişlik, yazı tipi adı) ayrı modül yapılmayacak; ilgili modülün ayarı olarak kalacak.
- Eski `youtubeRedux.settings` deposu kaynak kabul edilerek yeni anahtarlara geçiş yapılacak. Eski değerler silinmeyecek; migration idempotent olacak.
- Modül yaşam döngüsü `init()` / `cleanup()` olacak. Her modül kendi observer, listener, timer ve eklediği DOM/CSS etkilerini kaydedecek.
- Aç/kapat işlemi sayfa yenilemeyecek. SPA gezinmesi için ortak route yaşam döngüsü veya modülün kendi route hook'u kullanılacak.
- Modül başlatma/hata yakalama sınırları birbirinden bağımsız olacak.
- Eski YouTube Arayüzü kapatıldığında bağımsız modüller çalışmaya devam edecek.

## Sınıflandırma ölçütü

1. **Eski YouTube Arayüzü:** Tek başına bir eski anasayfa düzeni oluşturan ve birlikte anlamlı olan seçenekler.
2. **Bağımsız modül:** Tek başına açılıp kapatılması anlamlı olan davranış.
3. **Bağımlı ayar:** Başka bir özelliğin parametresi veya alt seçeneği; kendi modül anahtarı yok, üst modül içinde korunur.

## 76 ayarın tam envanteri

| Ayar anahtarı | Panel adı | Sınıf | Hedef modül kimliği | Karar / bağımlılık |
|---|---|---|---|---|
| `gridItems` | Satır başına video küçük resmi | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `hideAutoplayButton` | Otomatik oynat düğmesini gizle | Bağımsız modül | `hide-autoplay-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideCastButton` | TV'ye aktar düğmesini gizle | Bağımsız modül | `hide-cast-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `darkPlaylist` | Oynatma listelerinde koyu tema | Bağımsız modül | `dark-playlist` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `smallPlayer` | Küçük video oynatıcısı kullan | Bağımsız modül | `small-player` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `smallPlayerWidth` | Oynatıcı genişliği (px) | Bağımlı ayar | `small-player` | Bağımlı ayar: `smallPlayer` açıkken oynatıcı genişliğini belirler. |
| `showRawValues` | Beğeni ve beğenmeme sayılarını tam göster | Bağımsız modül | `full-engagement-counts` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `classicLikesColors` | Beğeni çubuğunda yeşil/kırmızı renkler | Bağımlı ayar | `classic-likes` | Aynı beğeni görünümü modülünün yapılandırması; bağımsız yaşam döngüsü gerektirmez. |
| `autoConfirm` | Video duraklatıldı penceresini otomatik onayla | Bağımsız modül | `auto-confirm-playback` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `disableInfiniteScrolling` | Sonsuz kaydırmayı devre dışı bırak | Bağımsız modül | `disable-infinite-scroll` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `blackBars` | Video kenarlarına siyah şerit ekle | Bağımsız modül | `video-black-bars` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `rearrangeInfo2` | Eski video sayfası düzenini geri getir | Bağımsız modül | `classic-watch-layout` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `classicLogoChoice` | YouTube logosu tasarımı | Bağımsız modül | `youtube-logo-style` | Tarihsel ve Premium tarzı logo seçenekleri tek Logo Değiştirici menüsünde seçilir. |
| `filterMainRe` | Ana sayfa filtrelerini küçült | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `filterVideo` | Video sayfası filtrelerini küçült | Bağımsız modül | `video-filter-layout` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `filterMiniRe` | Mini filtreleri etkinleştir | Bağımlı ayar | `video-filter-layout` | Filtre düzeni alt seçeneği; `filterMainRe` / `filterVideo` ile ilişkisi uygulama taşınırken kesinleştirilecek. |
| `extraLayout` | Ek klasik düzen değişiklikleri | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `darkerRed` | Daha koyu kırmızı kullan | Bağımsız modül | `youtube-accent-color` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `immersiveFullscreen` | Tam ekranda sürükleyici görünüm | Bağımsız modül | `immersive-fullscreen` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `trueFullscreen` | Gerçek tam ekran modu | Bağımsız modül | `true-fullscreen` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `favicon` | Favicon tasarımı | Bağımsız modül | `youtube-logo-style` | Üst logo seçimiyle aynı Logo Değiştirici menüsünde sunulur; ayrı seçenek ve depolama değeri olarak korunur. |
| `squareAvatar` | Kendi avatarını kare yap | Bağımsız modül | `square-own-avatar` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `squareSubs` | Abone olduklarının avatarını kare yap| Bağımsız modül | `square-subscriber-avatars` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `noHomeScalingRe` | Ana sayfa ölçeklendirmesini kapat | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `squareSearch` | Arama sonuçlarındaki avatarları kare yap | Bağımsız modül | `square-search-avatars` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `squareComments` | Yorumlardaki avatarları kare yap | Bağımsız modül | `square-comment-avatars` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `extraSidebarStyles` | Ek kenar çubuğu stilleri | Bağımsız modül | `sidebar-style-tweaks` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altVideoLayout` | Alternatif video sayfası düzeni | Bağımsız modül | `alternative-watch-layout` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altVideoLayoutExtra` | Beğeni/beğenmeme düğmelerini de taşı | Bağımlı ayar | `alternative-watch-layout` | Bağımlı ayar: `altVideoLayout` açıkken ek düğme taşıma davranışını açar. |
| `playlistsFirst` | Ana sayfada oynatma listelerini öne al | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `sortFoundPlaylists` | Oynatma listelerini kesin gruplandır | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `customTitleFont` | Özel video başlığı yazı tipi | Bağımsız modül | `custom-title-font` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `titleFontValue` | Video başlığı yazı tipi adı | Bağımlı ayar | `custom-title-font` | Yapılandırma: `customTitleFont` modülünün yazı tipi değeridir. |
| `hideVoiceSearch` | Sesli arama düğmesini gizle | Bağımsız modül | `hide-voice-search` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `subBorder` | Abone sayısının çevresine kenarlık ekle | Bağımsız modül | `subscriber-count-border` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `classicLikesStyle` | Eski beğeni simgelerini kullan | Bağımsız modül | `classic-likes` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `classicLikesIconColors` | Beğeni simgelerinde yeşil/kırmızı renkler | Bağımlı ayar | `classic-likes` | Aynı beğeni görünümü modülünün yapılandırması; bağımsız yaşam döngüsü gerektirmez. |
| `hideJoinButton` | Katıl düğmesini gizle | Bağımsız modül | `hide-join-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `trimSubs` | Abone sayısını kısalt | Bağımsız modül | `compact-subscriber-count` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `trimViews` | Görüntülenme sayısını kısalt | Bağımsız modül | `compact-view-count` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altStrings` | Alternatif video sayfası metinleri | Bağımsız modül | `alternative-watch-text` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `extraChannel` | Ek kanal sayfası değişiklikleri | Bağımsız modül | `channel-page-tweaks` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `noPlayerActionAnimations` | Oynatıcı işlem animasyonlarını kapat | Bağımsız modül | `disable-player-action-animations` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altLoader` | Alternatif video yükleyicisi | Bağımsız modül | `alternative-player-loader` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altLoaderSmaller` | Daha küçük yükleyici | Bağımlı ayar | `alternative-player-loader` | Bağımlı ayar: `altLoader` ile birlikte anlamlıdır; tek başına ayrı modül anahtarı yapılmaz. |
| `oldIcons` | Eski simgeleri geri getir | Bağımsız modül | `classic-youtube-icons` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `extraComments` | Eski yorum görünümünü geri getir | Bağımsız modül | `classic-comments-view` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `collapseSidebar` | Ana sayfada kenar çubuğunu tamamen daralt | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `hideShorts` | Shorts kartlarını gizle | Bağımsız modül | `hide-shorts-shelf` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideRelatedVideoAgeRe` | Önerilen videolardaki yaş bilgisini gizle | Bağımsız modül | `hide-related-video-age` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideVideoCategory` | Video kategorilerini gizle | Bağımsız modül | `hide-video-categories` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideDescriptionExtras` | Açıklamadaki ek öğeleri gizle | Bağımsız modül | `hide-description-extras` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `moveAutoplay` | Otomatik oynatmayı önerilen videolara taşı | Bağımsız modül | `move-autoplay-control` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `disableMiniplayer` | Mini oynatıcıyı devre dışı bırak | Bağımsız modül | `disable-miniplayer` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideCountryCode` | Ülke kodunu gizle | Bağımsız modül | `hide-country-code` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `disableVideoPreview` | Küçük resim önizlemesini devre dışı bırak | Bağımsız modül | `disable-video-preview` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `autoExpandSidebarSections` | Kenar çubuğu bölümlerini otomatik genişlet | Eski YouTube Arayüzü | `legacy-home-layout` | Yalnızca eski anasayfa düzeninin parçası. |
| `compatibleDislikesRe` | Harici RYD görünüm uyumluluğu | Bağımsız modül | `ryd-visual-compatibility` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideDislikes` | Beğenmeme düğmesini gizle | Bağımsız modül | `hide-dislike-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideDownload` | İndir düğmesini gizle | Bağımsız modül | `hide-download-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideChaptersInSearch` | Aramada bölüm işaretlerini gizle | Bağımsız modül | `hide-search-chapters` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideChaptersInDescription` | Açıklamada bölüm işaretlerini gizle | Bağımsız modül | `hide-description-chapters` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideHeatmap` | Oynatıcı ısı haritasını gizle | Bağımsız modül | `hide-player-heatmap` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideSurveys` | Anketleri gizle | Bağımsız modül | `hide-surveys` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideHomeChannelAvatars` | Ana sayfa kanal avatarlarını gizle | Bağımsız modül | `hide-home-channel-avatars` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideMixTopStack` | Mix küçük resim yığınını gizle | Bağımsız modül | `hide-mix-thumbnail-stack` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `ignoreAmbientAdjustment` | Ambiyans moduna uyarlamayı engelle | Bağımsız modül | `disable-ambient-adjustment` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideClickAnimations` | Tıklama animasyonlarını gizle | Bağımsız modül | `hide-click-animations` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideHashtags` | Hashtag'leri gizle | Bağımsız modül | `hide-hashtags` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `altUploadIcon` | Eski yükleme simgesini kullan | Bağımsız modül | `classic-upload-icon` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideTicketShelf` | Etkinlik bilet alanını gizle | Bağımsız modül | `hide-ticket-shelf` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideAISummary` | Yapay zekâ özetini gizle | Bağımsız modül | `hide-ai-summary` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideEndScreen` | Bitiş ekranı öğelerini gizle | Bağımsız modül | `hide-end-screen` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideExtraSearchCategories` | Arama ek kategorilerini gizle | Bağımsız modül | `hide-extra-search-categories` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `redirectShorts` | Shorts bağlantılarını normal videoya yönlendir | Bağımsız modül | `redirect-shorts-to-watch` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |
| `hideThanks` | Teşekkür düğmesini gizle | Bağımsız modül | `hide-thanks-button` | Tek başına etkinleştirilebilir; kendi modül anahtarı ve cleanup sahibi olacak. |

## Sınıflandırma özeti

- Eski YouTube Arayüzü: **8** ayar.
- Bağımlı ayar: **7** ayar.
- Bağımsız modül adayı: **61** ayar (10 ayar/özellik ayrıştırıldı; logo tasarımı ve favicon aynı `youtube-logo-style` kartında iki ayrı seçici olarak birleştirildi; kalan 51).
- Toplam: **76** ayar.

Bağımlı ayarlar daima korunacak; yalnızca kendi başlarına modül anahtarı almayacaklar.

## Kaynakta bulunmayan istekler

Aşağıdaki iki örnek, bu 76 ayarlık kayıt listesinde tanımlı değil:
- **YouTube Dilini Değiştir:** 76 Redux ayarı arasında yer almıyor; ancak projede zaten `youtube-language` kimliğiyle bağımsız bir modül olarak mevcut (`src/modules/youtube-language.js`). Bu modül mevcut bağımsız modül olarak korunacak, Redux'tan yeniden üretilmeyecek.
- **Küçük Kenar Önerilenler:** Bu özellik 76 Redux ayarının dışında, projede zaten `compact-watch-layout` kimliğiyle bağımsız modül olarak mevcut (`src/modules/compact-watch-layout.js`). Yeniden oluşturulmayacak; mevcut modül korunacak.

YouTube Dilini Değiştir ve Küçük Kenar Önerilenler, 76 Redux ayarının dışında zaten bağımsız modüllerdir; ikisi de korunacaktır.

## Taşıma öncesi kritik teknik borç

Mevcut `createYouTubeReduxModule()` içinde `stop()` doğrudan `location.reload()` çağırıyor. Ayrıca `runYouTubeReduxRuntime()` bütün upstream davranışları tek çalışma alanında başlatıyor. Bu nedenle yalnızca panel kartlarını ayırmak yeterli değil. CSS ve DOM etkilerinin hangi ayar tarafından üretildiği, observer/listener/timer sahipliğiyle birlikte ayrıştırılmalı.

### Uygulama sırası

1. Envanter ve bağımlılık kararlarını sabitle.
2. Eski depodan modül depolarına değerleri kayıpsız taşıyan migration ekle.
3. Modül registry ve güvenli yaşam döngüsü yöneticisini ekle.
4. Önce yan etkisi sınırlı bağımsız özellikleri ayır; her biri için aç/kapat/SPA/cleanup testi yaz.
5. Anasayfa düzeni ayarlarını `youtube-redux` altında tut.
6. Kalan video/oynatıcı/kanal/arama özelliklerini bağımsızlaştır.
7. Eski `youtubeRedux.settings` anahtarını geriye uyumluluk süresi boyunca oku; doğrulama olmadan silme.
8. Testler ve gerçek YouTube kabul testleri tamamlanmadan PR'ı birleştirme.

## Kabul kriterleri

- 76 ayarın her biri bu envanterde tam bir kez yer alır.
- Hiçbir kayıtlı kullanıcı tercihi kaybolmaz.
- Modül açma/kapatma sayfayı yenilemez.
- Kapatma yalnızca ilgili modülün etkilerini geri alır.
- YouTube SPA gezinmesinde özellikler tekrar doğru hedeflere uygulanır.
- Bir modülün hatası diğer modüllerin başlatılmasını/çalışmasını engellemez.
- Eski YouTube Arayüzü kapalıyken bağımsız modüller açık kalabilir.
- Her modül için otomatik test ve en az bir gerçek YouTube kabul senaryosu bulunur.

## Dev.54 ilk uygulama dilimi

- `hide-join-button`, dört avatar biçimi modülü, `hide-dislike-button`, `hide-download-button` ve `hide-voice-search` bağımsız modül dosyaları eklendi.
- Eski `youtubeRedux.settings` içindeki sekiz arayüz tercihi kendi yeni modül anahtarlarına ilk yüklemede taşınır. Yeni anahtar mevcutsa kullanıcının yeni tercihi korunur. `squareSubs` için upstream varsayılanı da korunur.
- Eski Redux runtime'ına `hideJoinButton=false` verilir; böylece eski modül aynı CSS etkisini uygulamaz.
- Katıl düğmesi ayarı Eski YouTube Arayüzü ayar listesinden çıkarıldı.
- Chrome ve Firefox manifestlerine ve modül kayıt listesine eklendi.
- Paneldeki sahte Redux kategori kartları kaldırıldı; artık bu kategoriler aynı modülün kopya anahtarları olarak gösterilmiyor.
- YouTube Dilini Değiştir mevcut `youtube-language` modülü olarak korunuyor.

Bu ilk modül yalnızca CSS ekleyip kaldırır; YouTube SPA içeriği değiştiğinde stil seçicileri yeni DOM üzerinde de geçerli olur. Bu modülün tarayıcıda canlı kabul testi henüz yapılmadı.

- İki bağımsız modül için ayrı aç/kapat, migration ve manifest kayıt testleri eklendi.
- Kendi avatarı, arama avatarları ve yorum avatarları için de bağımsız modüller eklendi.
- Beğenmeme, İndir ve Sesli Arama düğmesi gizleme seçenekleri de bağımsız modüllere taşındı.


## Dev.55 logo modülü birleştirmesi

- `classicLogoChoice` ve `favicon` aynı `youtube-logo-style` modül kartına alındı; tek modül düğmesi altındaki iki seçim menüsünden ayrı ayrı değiştirilebilir.
- Tarihsel logo seçenekleri (XL, 2005, 2005 alternatif, 2011, 2013, 2015, 2015 alternatif, 2017) ve mevcut Premium tarzı logo aynı logo seçicisinde sunulur.
- Önceki `premium-style-logo` modülünün açık tercihi `module.youtube-logo-style.enabled` ve `classicLogoChoice=premium` değerine taşınır.
- Eski Redux runtime'ı logo ve favicon değerlerini uygulamaz; yeni modül eski `youtubeRedux.settings` değerlerini kendi anahtarlarına taşır.
- Logo/favikon değişimi sayfa yenilemesi olmadan uygulanır; modül kapatıldığında önceki favicon bağlantıları ve Premium SVG içeriği geri yüklenir.
- Gerçek YouTube üzerinde görünüm doğrulaması henüz yapılmadı.


## Dev.56 düzeltmeleri

- Panelin Redux ayar görünümünde kullanılan `flattened` değişkeni yeniden tanımlandı; panel açılışındaki ve modül durum güncellemelerindeki ReferenceError giderildi.
- İndir seçeneği güncel YouTube menü öğesi `ytd-menu-service-item-download-renderer` üzerinden de hedeflenir.
- Abone avatarı modülünün kullanıcıya görünen adı ve açıklaması düzeltildi.
- Yeni modül kartlarının açıklamaları yalnızca özelliğin kullanıcıya sağladığı sonucu anlatır.
- 76 eski ayarın hiçbirinin silinmediği teyit edildi: sekiz seçenek bağımsız modüllere, logo/favikon seçenekleri tek “YouTube Logo Değiştir” modülüne taşındı; kalan ayarlar eski arayüz modülünde tutulur.
