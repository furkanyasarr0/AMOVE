# AMOVE - Chrome Web Store Listing & Documentation

**Extension Name:** AMOVE - Fare Kısayolları ve Dairesel Menü  
**Version:** 1.0.0  
**Manifest Version:** 3  
**Developer:** Furkan Yaşar  
**GitHub Profile:** [github.com/furkanyasarr0](https://github.com/furkanyasarr0)  
**Last Updated:** 2026-08-25  

---

## 1. Short Description (max 132 chars)
Vivaldi tarzı akıcı fare çizim jestleri ve sağ tuşla açılan dairesel kısayol çarkı (Radial Pie Menu) ile webde hız kazanın.

---

## 2. Detailed Description

AMOVE, web tarayıcınızda gezinirken fare hareketleriyle tüm tarayıcı komutlarını ve klavye kısayollarını anında çalıştırmanızı sağlayan yeni nesil bir verimlilik eklentisidir.

### ✨ Öne Çıkan Özellikler

- ✏️ **Vivaldi / Opera Tarzı Fare Çizim Jestleri (Mouse Gestures):**
  - Sağ fare tuşuna basılı tutup kaydırarak yön okları ve canlı görsel iz eşliğinde eylemleri anında tetikleyin.
  - Canlı yön rozeti ve algılanan eylem adı imlecin yanında şık bir şekilde gösterilir.
  - Örnek: `←` (Geri), `→` (İleri), `↓→` (Sekmeyi Kapat), `↓` (Yeni Sekme), `↑↓` (Yenile), `↑` (Sayfa Başına Git).

- 🎯 **Dairesel Kısayol Menüsü (Radial / Pie Menu):**
  - Sağ fare tuşuna basılı tuttuğunuzda imlecinizin etrafında açılan pürüzsüz ve dairesel bir kısayol çarkı.
  - Cam efekti (Glassmorphism), renkli SVG ikonlar ve etiketlerle hızlı seçim.
  - Dilim üzerine gelip fareyi bıraktığınızda atanmış eylem anında çalışır.

- 🔗 **Bağlamsal Link & Video Kısayolları (Contextual Actions):**
  - İmleç bir link üzerindeyken linki arka planda açma, yeni sekmede açma, gizli pencerede açma veya linki panoya kopyalama.
  - İmleç bir video veya medya üzerindeyken medyayı yeni sekmede/arka planda açma, PiP (Resim içinde resim) moduna alma, duraklatma/oynatma, sessize alma ve medya linkini kopyalama.

- ⚙️ **Üç Farklı Çalışma Modu:**
  - **Hibrit Mod:** Fareyi kaydırırsanız jest çizimi, hareketsiz basılı tutarsanız dairesel menü açılır.
  - **Yalnızca Çizim Jestleri:** Klasik Vivaldi jest deneyimi.
  - **Yalnızca Dairesel Menü:** Pie menu deneyimi.

- 🎨 **Gelişmiş Özelleştirme:**
  - Kendi jestlerinizi canlı çizim pedi üzerinden kolayca tanımlayın ve istediğiniz eyleme atayın.
  - Dairesel menü dilimlerini, renklerini ve ikonlarını istediğiniz gibi düzenleyin.
  - Çizgi rengi, kalınlığı, açılma gecikmesi ve tetikleyici fare tuşunu (Sağ tık / Tekerlek tık) ayarlayın.
  - Profilinizi JSON olarak dışa/içe aktarın.

---

## 3. Permissions Justifications

| İzin (Permission) | Gerekçe (Justification) |
|---|---|
| `storage` | Kullanıcının özel jest atamalarını, dairesel menü dilimlerini, renk ve gecikme tercihlerini cihazlar arasında senkronize saklamak için gereklidir. |
| `tabs` | Jest ve dairesel menü eylemleriyle sekmeleri kapatmak, çoğaltmak, yeni sekme açmak, sekmeler arası geçiş yapmak ve yakınlaştırma düzeyini ayarlamak için gereklidir. |
| `scripting` | Web sayfalarında jest çizim tuvali ve dairesel menü arayüzünü izole bir şekilde çalıştırmak için gereklidir. |
| `activeTab` | Geçerli aktif sekmede kaydırma, kopyalama ve gezinme işlemlerini gerçekleştirmek için gereklidir. |
| `sessions` | "Kapatılan Son Sekmeyi Yeniden Aç" jesti tetiklendiğinde son kapatılan sekmeyi geri getirmek için gereklidir. |
| `host_permissions: ["<all_urls>"]` | Kullanıcının ziyaret ettiği tüm normal web sayfalarında fare jestlerinin ve dairesel menünün sorunsuz çalışabilmesi için gereklidir. |

---

## 4. Privacy & Data Use
- **Kişisel Veri Toplanmaz:** AMOVE hiçbir kullanıcı verisini, geçmişini, tuş vuruşunu veya kişisel bilgisini toplamaz, kaydetmez veya uzak sunuculara iletmez.
- **Yerel ve Senkron Depolama:** Tüm ayarlar doğrudan kullanıcının kendi Chrome profili (`chrome.storage.sync`) içinde güvenle saklanır.
