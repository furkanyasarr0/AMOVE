# AMOVE eklenti akışı

AMOVE, Chrome Manifest V3 ile çalışan bir fare jesti ve dairesel menü eklentisi. Web sayfasındaki fare olayları sayfa betiğinde işlenir. Sekme ve pencere işlemleri kaynak sekmenin kimliğiyle arka plan işçisine gönderilir.

## Fare davranışı

| Giriş | Hibrit moddaki sonuç |
| --- | --- |
| Ctrl ve tetikleyici tuşla sürükleme | Yönleri tanı, tuş bırakılınca eşleşen komutu çalıştır |
| Ctrl ve sol tuşla sürükleme | Aynı çizim jestini çalıştır |
| Ctrl kullanmadan tetikleyici tuşla sürükleme | Geçici bir işaretçi çiz, tuş bırakılınca temizle |
| Hareketsiz basılı tutma | Menü açılır, tekerlek sayfa değiştirir, tuş bırakılınca dilim seçilir |
| Kısa sağ tık | Tarayıcının bağlam menüsü açılır |
| Escape veya odak kaybı | Bekleyen menüyü ve etkin etkileşimi iptal eder |

Varsayılan tetikleyici sağ tuştur. Kullanıcı orta tuşu da seçebilir. Jest modunda komut çizimi, menü modunda ise uzun basma kullanılabilir. İşaretçi, eklenti etkinken tetikleyici tuşla çizilir. Menüdeki **Sonraki Sayfaya Geç** ve **Önceki Sayfaya Geç** dilimleri menüyü açık bırakır. Kullanıcı yeni sayfada sol tıkla bir dilim seçebilir.

## Dosyalar

| Dosya | Sorumluluk |
| --- | --- |
| `manifest.json` | Giriş noktaları, izinler ve sayfa betiklerinin yükleme sırası |
| `shared/settings.js` | Profil varsayılanları, eski menü dönüşümü ve içe aktarma doğrulaması |
| `shared/gesture-pattern.js` | Ayar ekranı ile canlı jest motorunun ortak yön tanıması |
| `shared/radial-layout.js` | Menü ve önizleme için ortak dilim geometrisi |
| `shared/ui.css` | Popup ve kontrol paneli için ortak renkler ve arayüz bileşenleri |
| `content/content.js` | Girdi, basılı tutma, çizim, menü seçimi ve iptal |
| `content/gesture-canvas.js` | Çizim izi ve eşleşme ipucu |
| `content/radial-menu.js` | Shadow DOM menüsü, dilim seçimi ve sayfa geçişleri |
| `content/actions.js` | Eylem kataloğu, sayfa komutları ve sonuç bildirimleri |
| `content/sound-effects.js` | Menü sesleri ve ses bağlamı |
| `background.js` | Açık sekmeleri hazırlama ve tarayıcı komutlarını kaynak sekmede çalıştırma |
| `options/` | Profil, jest kaydedici, dilim editörü ve önizleme |
| `popup/` | Etkinlik durumu, mod ve tetikleyici tuş |

Sayfa betikleri manifest sırasıyla ve üst çerçevede yüklenir. Kurulum sırasında zaten açık olan uygun HTTP ve HTTPS sekmeleri de aynı manifest sırasıyla hazırlanır.

## Profil ve içe aktarma

- Popup ve ayarlar ekranı aynı `chrome.storage.sync` anahtarlarını kullanır. Normal bir ayar değişikliği yalnızca ilgili alanları kaydeder.
- Eski bir profilde yalnızca `radialItems` varsa bu öğeler tek bir menü sayfası olarak okunur. Boş jest listesi ve boş menü sayfası kullanıcı tercihi olarak korunur.
- JSON aktarımı desteklenen alanları ve atanan komutları kayıttan önce doğrular. Dilim etiketleri ve sayfa adları metin olarak gösterilir.
- Varsayılanlar yeni kurulumda okunur. Kullanıcı bir jest veya dilim sildiğinde ilk açılış davranışı o öğeyi geri eklemez.

## Fare olayları ve komutlar

- Etkileşimin başladığı fare tuşu ve bağlam oturum boyunca izlenir. Bağlantı ve medya yalnızca ilk basışta aranır. İmleç altındaki olay yolu ve medya öğeleri bağlamı belirler.
- Menü açıkken hareket bir ekran karesi başına işlenir. Tuş bırakıldığında son koordinat doğrudan değerlendirilir. Boş sayfa eski dilimleri temizler.
- Bir çizim uzadıkça yalnızca yeni çizgi parçaları çizilir. Jest ipucunun metni eşleşme değişince güncellenir.
- Sekme komutlarının hedefi jest mesajını gönderen sekmedir. Arka plan ve pano başarısızlıkları eylem bildirimine yansır.
- Menü gövdesi imleçte sabit kalır. Sayfa değişiminde yalnızca dış halka döner. Ayrıntılı görünüm kuralları [rules.md](rules.md) dosyasında bulunur.

## Yerel doğrulama

Chrome'da geliştirici modunu açıp bu klasörü paketlenmemiş eklenti olarak yükleyin. Kaynak dosyalar değiştiğinde eklentiyi yeniden yükleyin ve deneme sekmesini yenileyin.

PowerShell ile tüm JavaScript dosyalarının sözdizimini kontrol edin.

```powershell
Get-ChildItem -Path background.js, content/*.js, options/*.js, popup/*.js, shared/*.js |
  ForEach-Object { node --check $_.FullName }
```

Girdi kontrolünde normal sağ tık, sağ ve orta tuşla uzun basma, Ctrl ile sağa ardından aşağı çizme, hızlı dilim bırakma, boş sayfa ve Escape senaryolarını deneyin. Profil için tek listeli eski JSON, özel etiket, boş jest listesi ve ayar ekranı açıkken popup'tan değiştirme senaryolarını kullanın.
