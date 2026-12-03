# Geliştirme, Test ve CI

## Gereksinimler

- Node.js LTS
- npm
- Chrome ve Firefox'un güncel kararlı sürümleri (manuel kabul testi için)

## Komutlar

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Komutların gerçek çıktısı alınmadan başarılı oldukları varsayılmaz. Derleme çıktıları `.gitignore` kapsamındaki build klasörlerinde oluşturulur.

## Yeni özellik taşıma süreci

1. İlgili kaynak dosyanın tamamını ve kaynak katalog girdisini oku.
2. Sürüm, yazar, lisans, @match, @grant, @connect, storage key, update URL ve dış bağımlılıkları kaydet.
3. Kullanıcıya görünen davranışları ve tüm ayarları çıkar.
4. YouTube sayfa türlerini ve SPA geçişlerini belirle.
5. İzinleri ve ağ erişimini gerekçelendir; gereksiz erişim isteme.
6. Önce yaşam döngüsü ve cleanup tasarımını kur.
7. Özelliği bağımsız modül olarak uygula; ortak yardımcıları yalnızca gerçekten paylaşılıyorsa shared katmanına al.
8. Saf işlevlere birim testi, DOM davranışına entegrasyon testi ekle.
9. Kaynakla davranış farklarını ve bilinen sınırlamaları yaz.
10. Chrome ve Firefox üzerinde ayrı ayrı kabul testi yap; modül durumunu ve test kanıtını kaydet.

## Test katmanları

| Katman | Ne doğrular? | Tek başına neyi kanıtlamaz? |
|---|---|---|
| Statik kontrol | Sözdizimi, manifest ve kaynak bütünlüğü | YouTube sayfasında gerçek çalışma |
| Birim testi | Eşleştirme, durum, ayar ve yardımcı fonksiyonlar | Gerçek YouTube DOM davranışı |
| DOM entegrasyon testi | Temsilî renderer ve sayfa parçaları | Canlı YouTube değişikliklerine dayanıklılık |
| Tarayıcı kabul testi | Kurulum, gezinme, panel, modül ve depolama | Henüz test edilmemiş tarayıcı sürümleri |
| Performans testi | Gözlemci, CPU, bellek ve DOM maliyeti | Farklı donanım/ağ koşullarının tamamı |

## Kabul testi kontrol listesi

- Eklenti temiz profilde kuruluyor.
- Yalnızca gerekli izinleri istiyor.
- YouTube ana sayfa, izleme, Shorts ve desteklenen Music sayfalarında doğru kapsamda çalışıyor.
- Ctrl+Alt+Y paneli açıp kapatıyor.
- Panel görünümü dar ekranda taşmıyor ve klavyeyle kullanılabiliyor.
- Modül açma/kapama işlemi sayfayı yenilemeden doğru çalışıyor.
- Modül kapatılınca eklediği öğeler ve listener/observer/timer kaynakları temizleniyor.
- SPA ile videolar arasında geçişte çift kontrol veya çoğalan observer oluşmuyor.
- Ayarlar yeniden yüklemeden sonra korunuyor.
- Konsolda yakalanmamış hata bulunmuyor.
- Boşta ve modüller kapalıyken eklentinin ek maliyeti ihmal edilebilir düzeyde.

## CI durumu

Depo SHA-256 Git nesne biçimiyle oluşturulduğu için 40 karakterlik SHA-1 varsayımı yapılamaz. İlk workflow'daki checkout sürümü bu biçimde hata verdi; workflow daha yeni checkout/setup-node sürümlerine geçirildi. Sonraki bir çalıştırmada checkout ve statik kontrol geçti, test aşaması eski bir manifest beklentisi nedeniyle başarısız oldu; test beklentisi düzeltildi.

Ardından GitHub Actions bazı push'larda job oluşturmadan `startup_failure` döndürdü. Bu nedenle mevcut CI yeşil kabul edilmemelidir. Güncel `main` commit'i için başarılı bir CI çalıştırması doğrulanmadan test ve derleme aşamalarının geçtiği söylenemez.

## SHA-256 notu

Bu depo 64 karakterli SHA-256 commit/tree kimlikleri kullanır. GitHub bunu public preview olarak belgelendirir. Yerel Git kullanırken SHA-256 uyumlu, güncel Git sürümü gerekir. Bu durum yayın ZIP dosyalarının SHA-256 checksum üretme gereksiniminden ayrıdır.

Referans: [GitHub SHA-256 repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories#about-sha-256-repositories).
