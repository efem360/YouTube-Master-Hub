# BrowserStack OSS ve gerçek tarayıcı kontrolleri (taslak, etkin değil)

Sponsorluk teyidi tek başına hesabın çalıştığı, kalan kullanımın yeterli olduğu, uzak testin tamamlandığı veya ek ücret oluşmayacağı anlamına gelmez. Bu kaynakta API anahtarı, token veya hesap/ödeme bilgisi yoktur. İlk gerçek smoke ve kota/ek ücret ayarları doğrulanmadan düzenli uzak test etkinleştirilmez.

| Tarayıcı / servis | Otomatik yöntem | Güncel sınır |
|---|---|---|
| Firefox MV3 | GitHub Ubuntu 24.04 üzerinde gerçek Firefox/Geckodriver, Selenium BiDi, birebir XPI geçici kurulumu | Yerel izole Firefox 162.0.2 laboratuvarında 5 kontrol ve 12 saniye bekleme geçti. GitHub runner sonucu bekliyor. BrowserStack Firefox Playwright yalnız MV2 destekliyor; ürünü eski manifeste dönüştürmeyin. |
| Chrome for Testing | BrowserStack Automate Playwright 1.64, ZIP yükleme, tek Windows 11 oturumu | Gerçek hesap/anahtar/kota ve uzak oturum bekliyor; plan API yalnız paralel kapasiteyi gösterir. |
| Microsoft Edge | Gerçek Edge + eşleşen EdgeDriver, resmi paketli CRX başlatma özelliği | Yalnız binary/driver ön kontrolü; geliştirme adayının kabul edilen yöntemle gerçekten kurulduğu doğrulanmadan BLOCKED. Chromium testi Edge değildir. |
| Opera | Gerçek Opera + uyumlu resmi OperaChromiumDriver | Binary/driver ön kontrolü; gerçek Opera ve eklenti kurulumu doğrulanmadan BLOCKED. Sıradan web testi eklenti kabulü değildir. |
| Percy on Automate | Ayrı izin, gerçek kontrollü Chrome panelinin bir görseli | Web/Automate tipi proje, ayrı token, ekran görüntüsü kotası ve görsel baseline incelemesi gerekir. Bir görselin gönderilmesi görsel kabul değildir. |
| BrowserStack Live | Ayrı etkileşimli ürün | Bu taslak kullanıcıdan manuel test istemez; Live kullanımı iddia edilmez. |

Yalnız onaylanmış kaynak SHA'sından paket üretilir ve özgün sentetik HTML ile test edilir; diğer sayfa istekleri engellenir. Gerçek YouTube, kullanıcı hesabı, oynatma, oy, yorum, reklam veya korunan medya kullanılmaz. Geçici Firefox kurulumu mağaza yükseltme testi değildir. Dört tarayıcının sonuçları birbirinden ayrıdır.

## Güvenli ilk kurulum

Main dalı korumalı olmalı; GitHub'da korumalı `browserstack-oss` ortamı oluşturularak gerekli onaylar uygulanmalı. `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY` ve ayrı Percy projesi için `PERCY_TOKEN` yalnız bu ortamın Secrets bölümünde tutulmalı; sohbet, issue, log veya belgeye yazılmamalıdır. **Depo değişkeni** `YTMH_TEST_APPROVED_SHA` tam onaylı aday commit SHA'sıdır. Uzak çalışma için önce gerçek panelde mevcut kullanım ve ek ücretin kapalı olduğu doğrulanır; sonra `BROWSERSTACK_SMOKE_ENABLED=true` ve 24 saati aşmayan ISO zaman damgası `BROWSERSTACK_QUOTA_VERIFIED_UNTIL` tanımlanır. Percy için ayrıca `PERCY_VISUAL_ENABLED=true` ve `PERCY_QUOTA_VERIFIED_UNTIL` gerekir. Bu değişkenler operatörün kota teyididir, sağlayıcıdan otomatik faturalandırma garantisi değildir.

İnceleme ve ayrı birleştirme onayından sonra GitHub workflow'u manuel çalıştırın. `plan` ayrı, yalnız main dalı/ilk deneme ve onaycı korumalı Environment işiyle yalnız iki Automate kimlik bilgisini kullanır; tek GET paralel kapasite sorgusu yapar. Aday kod, paket yükleme, Percy token veya oturum yok. Dal koruması paket, yerel ve uzak oturumlarda zorunlu olmaya devam eder. `native` tam SHA ile Firefox ve Edge/Opera ön kontrolünü yapar. `chrome` ilk gerçek tek Chrome for Testing oturumu; `percy` ayrı izin ve tek görsel anlık görüntü. Pull request, yeniden çalıştırma, korumasız dal ve zamanlanmış tetikleme uzak oturum başlatamaz. Kaynak paketleme ve secret kullanılan iş ayrı tutulur. Sonuç raporunda private oturum bağlantısı, token, medya kimliği ve ham hata basılmaz. Mağaza/sürüm yayını yapılmaz.

Resmî kaynaklar: [İngilizce teknik rehber](BROWSERSTACK-OSS.md#official-references).
