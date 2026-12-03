## 0.1.0-dev.10

- “Kısayollar ve bilgi” sekmesindeki “Panel kullanımı” bölümünü kaldırdım.
- Aynı sekmeye ortak API anahtarı alanı ekledim. API kullanan modüller anahtarı `YTMH.storage.apiKey.get()` üzerinden alacak; anahtar tek noktadan kaydedilecek veya temizlenecek.
- API anahtarını tarayıcının yerel eklenti depolamasında tutuyorum. Bu depolama şifreli değildir; anahtar hiçbir API modülüne kendiliğinden gönderilmez.
- Otomatik Özetleyici kaynak kodunda Türkçe “Yapay zekaya sor / Soru sor” ve “Videoyu özetle” etiketlerini tanımayı genişlettim. Özet düğmesi algılamasını yalnızca chip öğeleriyle sınırlı olmaktan çıkardım ve Türkçe arayüz için Türkçe özet istemi ekledim.
- Otomatik Özetleyici bu geliştirme sürümünde **eklentiye eklenmedi**. Gerçek YouTube arayüzünde Chrome ve Firefox kabul testi tamamlanmadan etkin modül listesine alınmayacak.
