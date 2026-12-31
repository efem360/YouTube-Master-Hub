# YouTube Master Hub — Gizlilik Politikası

<a href="./README.TR.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](./README.TR.md) · [Belgeler](./docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](./CHANGELOG.tr.md) · [Güvenlik](./SECURITY.md) · [English](./PRIVACY.md)


**Yürürlük tarihi:** 10 Aralık 2026

YouTube Master Hub, [efem360/YouTube-Master-Hub](https://github.com/efem360/YouTube-Master-Hub) deposunda geliştirilen bir tarayıcı eklentisidir. Bu politika, eklentinin işlediği verileri açıklar.

## 1. Tarayıcıda yerel olarak saklanan veriler

Eklenti; tercihleri ve özellik verilerini tarayıcının yerel eklenti depolama alanında tutar. Bunlar şunları içerebilir:

- Etkin/devre dışı modül durumları ve modül ayarları.
- Kullanıcının oluşturduğu filtreler, kara listeler, beyaz listeler ve diğer yapılandırmalar.
- SponsorBlock ve DeArrow katkı özellikleri için yerel olarak oluşturulan rastgele kimlikler.
- Önbelleğe alınan özellik sonuçları ve diğer çalışma verileri.

İsteğe bağlı ortak API anahtarını girerseniz, anahtar tarayıcının eklenti yerel depolamasında ayrıca şifrelenmeden saklanır. Ayar yedeği yerel bir JSON dosyası olarak kaydedilir ve bu anahtarı, yerel servis kimliklerini, abonelik verilerini ve diğer kayıtlı ayarları içerebilir. Dosyayı gizli ve güvenli saklayın; proje bu dosyanın bir kopyasını almaz. Yalnızca güvendiğiniz dosyaları dışa veya içe aktarın.

SponsorBlock ve DeArrow için ayrı rastgele servis kimlikleri cihazda oluşturulur. Bir katkı veya oy gönderildiğinde ilgili servis yerel takma kullanıcı kimliğini alır. Panelde görünen Public User ID, yerel kimlikten SHA-256 kullanılarak türetilir. Bu kimlikler kullanıcının adı veya e-posta adresi değildir; aynı kurulumdan gelen katkıları ilişkilendirebilir.

## 2. Üçüncü taraf servislere gönderilen veriler

Eklentinin kendi analiz veya veri toplama sunucusu yoktur. Bazı isteğe bağlı modüller, etkinleştirildiklerinde veya kullanıcı bir katkı işlemi başlattığında aşağıdaki üçüncü taraf servislerle doğrudan iletişim kurar:

### Return YouTube Dislike
- Servis: `returnyoutubedislikeapi.com`
- Eklenti, o anda görüntülenen YouTube videosunun beğenmeme istatistiklerini ister.
- İstek, videonun YouTube video kimliğini içerir.

### SponsorBlock
- Servis: `sponsor.ajay.app`
- Segment araması sırasında video kimliğinin SHA-256 hash'inin kısaltılmış bir öneki ile seçili segment kategorileri/işlem türleri gönderilir. Bu arama isteğinde tam video kimliği gönderilmez.
- Kullanıcı bir segmente oy verdiğinde istek; video kimliğini, segment UUID değerini, oyu veya kategori düzeltmesini ve yerel takma kullanıcı kimliğini içerebilir.
- Kullanıcı segment katkısı gönderdiğinde video kimliği, segment zaman damgaları, kategori/işlem türü, video süresi ve yerel takma kullanıcı kimliği gönderilebilir.

### DeArrow
- Servis: `sponsor.ajay.app`
- Marka/veri araması sırasında video kimliğinin SHA-256 hash'inin kısaltılmış bir öneki gönderilir. Dönen sonuç video kimliğiyle yerel olarak eşleştirilir.
- Kullanıcı başlık/küçük resim önerisi veya hızlı oylama gönderdiğinde istek; video kimliğini, önerilen başlığı, küçük resim zaman damgasını/orijinal küçük resim tercihini, video süresini, oy/kategori bilgilerini ve yerel takma kullanıcı kimliğini içerebilir.
- Küçük resim dosyaları `dearrow-thumb.ajay.app` adresinden video kimliği, zaman damgası ve varsa başlık ile küçük resim oluşturma seçenekleri kullanılarak istenebilir.
- SponsorBlock segment gönderimleri ve DeArrow katkı istekleri eklenti kimliğini ve sürümünü içerebilir.

Bu isteklerde tarayıcı çerezleri veya YouTube hesap kimlik bilgileri eklenmez (`credentials: omit`). Üçüncü taraf servisler ağ isteğini alır ve istek IP adresi gibi teknik bağlantı verilerini kendi politikalarına göre işleyebilir.

## 3. Proje tarafından toplanmayan veriler

Projenin kullanıcı hesabı sistemi yoktur; kullanıcıların adını, e-posta adresini, parolasını, ödeme bilgilerini veya kesin konumunu istemez/toplamaz. Projenin kendi kullanım analitiği veya telemetri servisi bulunmaz.

Bu açıklama proje tarafından işletilen servislerle ilgilidir. YouTube ve yukarıda listelenen üçüncü taraf servisler bağımsız işletilir ve kendi gizlilik politikalarına tabidir.

## 4. Kullanıcı kontrolü

- Üçüncü taraf servisleri kullanan modüller eklenti panelinden kapalı tutulabilir.
- SponsorBlock ve DeArrow katkı işlemleri kullanıcı tarafından başlatılır; yalnızca video açıldığı için katkı gönderilmez.
- İlgili modül kapatıldığında o modülün normal özellik istekleri durur.
- Yerel eklenti verileri tarayıcının eklenti verisi kontrollerinden veya eklenti kaldırılarak silinebilir.

## 5. Saklama ve üçüncü tarafların işlemesi

Eklenti ayarları, oluşturulan kimlikleri ve önbellekleri tarayıcının yerel depolama alanında tutar. Proje sahibi bu yerel verilerin bir kopyasını almaz.

Return YouTube Dislike, SponsorBlock ve DeArrow'a gönderilen veriler ilgili bağımsız servisler tarafından işlenir. Saklama süreleri, sunucu günlükleri ve verilerin sonraki kullanımı ilgili servislerin işletmecileri tarafından belirlenir; proje sahibi bu uygulamaları belirleyemez veya doğrulayamaz. Ağ bağlantısı gerektiren özellikleri kullanmadan önce sağlayıcıların güncel gizlilik bilgilerini inceleyin.

## 6. Değişiklikler ve iletişim

Eklentinin veri işleme biçimi değişirse bu politika güncellenebilir. Güncel metin herkese açık depoda tutulur.

Gizlilik soruları ve bildirimleri için [GitHub Issues](https://github.com/efem360/YouTube-Master-Hub/issues) sayfasını kullanın.

