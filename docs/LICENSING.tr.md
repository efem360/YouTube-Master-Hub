# Lisans ve Kaynak Kökeni

<a href="../README.TR.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Proje ana sayfası](../README.TR.md) · [Belgeler](../docs/SOURCE-CATALOG.tr.md) · [Değişiklikler](../CHANGELOG.tr.md) · [Güvenlik](../SECURITY.md) · [English](LICENSING.md)


> Denetim durumu: 10.12.2026. Bu belge depo düzeyinde kaynak kökeni incelemesidir; hukuki görüş veya tüm dosyaların sahipliğinin doğrulandığı anlamına gelmez.

## Kapsam

Depoda iki ayrı kapsam vardır:

1. **Dağıtılan WebExtension:** `scripts/build.mjs` tarafından `src/`, `icons/` ve oluşturulan manifest dosyalarından derlenir.
2. **Kaynak arşivi:** `sources/` ve `sources/incoming/`. Bu dosyalar referans girdileridir; WebExtension paketine kopyalanmaz.

Kaynak başlığı incelenmesi gereken bir delildir; tek başına sahiplik veya lisansın kesin kanıtı değildir. Bir başlığın hayali olduğu yönündeki beyan da üçüncü taraf telif ve lisans yükümlülüklerini ortadan kaldırmaz. Bu denetim depo geneli için tek bir lisans seçmez. [Çözümlenmemiş Kaynak Kökeni](UNRESOLVED-SOURCES.tr.md) maddeleri çözülmeden kök `LICENSE` eklenmemelidir.

## Tespit edilen üçüncü taraf kodları

- `src/modules/anti-translate.js`, `src/page/anti-translate-bridge.js`: ses parçası ayrıştırma/varsayılan işaret stratejisinin YouTube-Enhancer projesinden uyarlandığı belirtiliyor. Copyright (c) 2023 Nathaniel Farley, MIT. MIT bildirimi [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) içindedir ve derlenen paketlere kopyalanır.
- `sources/efem360 YouTube Yaş Sınırı Atlama.js` ve aynı gövdeyi içeren `sources/efem360 YouTube Sekmeli Görünüm.js`: Simple YouTube Age Restriction Bypass, MIT. Yalnızca arşivdedir; derlemeye girmez.
- `sources/efem360 YouTube Yapay Zeka İçerik Filtresi.js`: kendisini Weedout for YouTube tabanlı Slopout fork'u olarak tanımlar; MIT atfı korunmalıdır. Yalnızca arşivdedir.
- `sources/incoming/efem360 YouTube Kullanıcı Engelleyici.js`: MIT lisanslı GM4 Polyfill harici `@require` bağımlılığı içerir. Yalnızca arşivdedir; polyfill derlemeye dahil değildir.
- `sources/incoming/efem360 YouTube Beğenmeme Sayacı.js`: Return YouTube Dislike 3.2.2 ile eşleşen kod ve GPL-3.0 kökeni içerir. Yalnızca arşivdedir; mevcut derlemeye girmez.
- `sources/incoming/efem360 YouTube Gelişmiş Kontrol Paneli.js`: Nova YouTube yapıları içerir; kesin upstream diff'i tamamlanana kadar muhtemel Apache-2.0 türevi arşiv girdisi olarak ele alınır. Yalnızca arşivdedir.

WebExtension kaynak incelemesinde ilgili modüllerde SponsorBlock veya DeArrow kaynak kodunun doğrudan kopyalandığı tespit edilmedi. API/veri koşulları yazılım lisanslarından ayrıdır. Arşiv girdileri için [arşiv girdilerinin lisans bildirimleri](../THIRD-PARTY-NOTICES.md#archived-source-inputs-not-included-in-the-webextension-build) ve RYD kaynağının kullandığı GPL-3.0 metni eklenmiştir.

## API ve servis atıfları

Return YouTube Dislike API, GPL lisanslı RYD userscript'inden ayrı bir harici servistir. API'nin kullanıldığı yerlerde https://returnyoutubedislike.com adresine atıf korunmalı ve güncel kullanım koşullarına/sınırlarına uyulmalıdır.

SponsorBlock API/veri kullanımı, CC BY-NC-SA 4.0 atıf, ticari olmayan kullanım ve aynı lisansla paylaşım koşulları dahil yayımlanmış veri koşullarına tabidir. Bu koşulların DeArrow verisine otomatik uygulandığı varsayılmamalı; DeArrow koşulları ayrıca doğrulanmalıdır.

## Dağıtım kuralları

- Üçüncü taraf bildirimlerini kapsadıkları kodla birlikte tutun; üçüncü taraf kodunu bütünüyle proje sahibinin yazdığı şeklinde tanımlamayın.
- Gerekli telif, lisans, atıf ve değişiklik bildirimlerini koruyun.
- Arşiv girdilerini ayrıca incelenip bilinçli olarak dahil edilmedikçe eklenti paketine almayın.
- Kod kopyalandığında, uyarlandığında veya vendored olarak eklendiğinde köken denetimini tekrarlayın.
- İkon çizimleri ile YouTube/Premium logo varlıklarının haklarını ayrıca değerlendirin; Git commit yazarı olmak görsel haklarını veya marka iznini kanıtlamaz.
- Başarılı derleme veya mağaza gönderimi lisans uygunluğu kanıtı değildir.

## Henüz verilmemiş karar

Bu denetim depo geneli için MIT, GPL-3.0, Apache-2.0 veya All Rights Reserved seçmez. Kaynak arşivinde farklı ve çözümlenmemiş kökenler vardır. Dağıtılan eklentide en az bir MIT türevi kod uyarlaması belirlenmiştir ve bildiriminin pakette bulunması gerekir. Depo lisansı seçilmeden önce [Çözümlenmemiş Kaynak Kökeni](UNRESOLVED-SOURCES.tr.md) maddelerini çözün; ikon ve görsel haklarını doğrulayın.


## Proje sahibinin lisans tercihi

Kemal Kalender (efem360), haklarına sahip olduğu özgün proje kodu için GPL-3.0-only standardını seçmiştir. Bu tercih üçüncü taraf kaynaklarının yeniden lisanslandığı veya çözümlenmemiş kaynak kökeni maddelerinin kapatıldığı anlamına gelmez. Kök LICENSE dosyası proje sahibine ait kodu kapsar; üçüncü taraf kaynak ve görsel hakları ayrıca değerlendirilir.


**Güncel lisans:** [GPL-3.0-only](../LICENSE) — Copyright © 2026 Kemal Kalender (efem360). Proje sahibinin özgün kodu kapsamındadır; mevcut üçüncü taraf bildirimleri ve önceki lisans hakları korunur.
