<p align="center">
  <img src="icons/icon-128.png" width="96" height="96" alt="AMOVE Logo" />
</p>

<h1 align="center">AMOVE - Fare Kısayolları ve Dairesel Menü</h1>

<p align="center">
  <strong>Vivaldi tarzı akıcı fare çizim jestleri (Mouse Gestures) ve sağ tuşla açılan dairesel kısayol menüsü (Radial / Pie Menu).</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-6366f1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Version-1.0.0-8b5cf6?style=for-the-badge" alt="Version 1.0.0" />
  <img src="https://img.shields.io/badge/License-MIT-34d399?style=for-the-badge" alt="License MIT" />
  <a href="https://github.com/furkanyasarr0"><img src="https://img.shields.io/badge/Developer-Furkan%20Yaşar-38bdf8?style=for-the-badge&logo=github" alt="Developer Furkan Yaşar" /></a>
</p>

---

## 📖 Genel Bakış

**AMOVE**, web sayfalarında gezinirken elinizi klavyeye götürmeden fare hareketleriyle tüm tarayıcı komutlarını anında çalıştırmanızı sağlayan hafif, güçlü ve modern bir Chrome eklentisidir.

### ✨ Öne Çıkan Özellikler

- ✏️ **Vivaldi / Opera Tarzı Çizim Jestleri (Mouse Gestures):**
  - Sağ fare tuşuna basılı tutup kaydırarak yön okları ve canlı neon izi eşliğinde tarayıcı eylemlerini anında çalıştırın.
  - Canlı yön rozeti ve algılanan eylem adı imlecin yanında şık bir şekilde görünür.
- 🎯 **Dairesel Kısayol Menüsü (Radial / Pie Menu):**
  - Sağ fare tuşuna basılı tuttuğunuzda imlecinizin etrafında açılan pürüzsüz ve dairesel bir kısayol çarkı.
  - Cam efekti (*Glassmorphism*), SVG ikonlar ve etiketlerle hızlı seçim.
  - Dilim üzerine gelip fareyi bıraktığınızda atanmış eylem anında çalışır.
- 🔗 **Bağlamsal Link & Video Kısayolları (Contextual Actions):**
  - İmleç bir linkin üzerindeyken: **Linki Arka Planda Aç**, **Yeni Sekmede Aç**, **Gizli Pencerede Aç**, **Link Adresini Kopyala**.
  - İmleç bir video/medyanın üzerindeyken: **Medyayı Arka Planda/Yeni Sekmede Aç**, **Resim İçinde Resim (PiP)**, **Oynat/Duraklat**, **Sesi Kapat/Aç**, **Tam Ekran**, **Medya URL'sini Kopyala**.
- ⚡ **Üç Farklı Çalışma Modu:**
  - **Hibrit Mod:** Fareyi kaydırırsanız jest çizimi, basılı tutarsanız dairesel menü açılır.
  - **Yalnızca Çizim Jestleri:** Klasik Vivaldi jest deneyimi.
  - **Yalnızca Dairesel Menü:** Radial menü deneyimi.
- 🎨 **Gelişmiş Kontrol Paneli:**
  - Canlı çizim pedi ile fareyle çizerek yeni jestler oluşturma.
  - Dairesel menü dilimlerini, renklerini ve ikonlarını özelleştirme.
  - Hazır şablonlar (4, 6, 8 dilim), neon çizgi rengi/kalınlığı ve bekleme süresi (ms) ayarları.
  - Yapılandırmaları JSON olarak dışa/içe aktarma (Profil yedekleme).

---

## 🕹️ Varsayılan Jest Kısayolları

| Çizim Deseni | Yön Oku | Eylem | Açıklama |
| :---: | :---: | :--- | :--- |
| `L` | `←` | **Geri Git** | Önceki sayfaya gider |
| `R` | `→` | **İleri Git** | Sonraki sayfaya gider |
| `DR` | `↓ →` | **Sekmeyi Kapat** | Aktif sekmeyi kapatır |
| `D` | `↓` | **Yeni Sekme Aç** | Yeni bir sekme açar |
| `UD` | `↑ ↓` | **Sayfayı Yenile** | Sayfayı yeniler |
| `U` | `↑` | **Sayfa Başına Git** | Sayfanın en üstüne yumuşak kaydırır |
| `DU` | `↓ ↑` | **Sayfa Sonuna Git** | Sayfanın en altına yumuşak kaydırır |
| `UL` | `↑ ←` | **Önceki Sekme** | Solundaki sekmeye geçer |
| `UR` | `↑ →` | **Sonraki Sekme** | Sağındaki sekmeye geçer |
| `RL` | `→ ←` | **Kapatılan Sekmeyi Aç** | Son kapatılan sekmeyi geri yükler |
| `LR` | `← →` | **Sekmeyi Çoğalt** | Aktif sekmeyi çoğaltır |

---

## 🛠️ Kurulum (Geliştirici Modu)

1. Bu depoyu bilgisayarınıza klonlayın veya ZIP olarak indirip çıkartın:
   ```bash
   git clone https://github.com/furkanyasarr0/AMOVE.git
   ```
2. Google Chrome (veya Chromium tabanlı Brave, Edge, Opera vb.) tarayıcınızı açın.
3. Adres çubuğuna **`chrome://extensions/`** yazıp Enter'a basın.
4. Sağ üst köşedeki **"Geliştirici modu" (Developer mode)** anahtarını açın.
5. Sol üstteki **"Paketlenmemiş öğe yükle" (Load unpacked)** butonuna tıklayın.
6. Proje klasörünü seçin.
7. Eklenti yüklendi! Herhangi bir web sitesinde (örn. Google, Wikipedia, GitHub) sağ fare tuşuyla hemen deneyebilirsiniz.

> [!NOTE]
> Chrome güvenlik kuralları gereği, dahili `chrome://` sayfalarında (Ayarlar, Uzantılar vb.) eklentilerin çalışması tarayıcı tarafından engellenmektedir. Lütfen normal web sitelerinde test edin.

---

## 📁 Proje Dosya Yapısı

```
AMOVE/
├── manifest.json              # Chrome Manifest V3 yapılandırması
├── background.js              # Service Worker (Sekme & Tarayıcı yönetimi)
├── content/
│   ├── actions.js             # Eylem tanımları & istemci çalıştırıcısı
│   ├── gesture-canvas.js      # Vivaldi vektör çizim ve yön tanıma motoru
│   ├── radial-menu.js         # Shadow DOM tabanlı dairesel menü bileşeni
│   ├── content.js             # Olay koordinatörü (mousedown, move, up)
│   └── content.css            # Tuval, ipucu ve bildirim stilleri
├── popup/
│   ├── popup.html             # Açılır hızlı ayarlar menüsü
│   ├── popup.js               # Hızlı mod & durum yöneticisi
│   └── popup.css              # Popup koyu tema stilleri
├── options/
│   ├── options.html           # Kapsamlı yönetim & ayarlar paneli
│   ├── options.js             # Jest kaydedici, canlı önizleme & yedekleme
│   └── options.css            # Glassmorphism kontrol paneli stilleri
├── icons/                     # 16px, 32px, 48px, 128px eklenti simgeleri
├── LICENSE                    # MIT Lisansı
└── README.md                  # Proje dökümantasyonu
```

---

## 👤 Geliştirici

**Furkan Yaşar**
- GitHub: [@furkanyasarr0](https://github.com/furkanyasarr0)

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.
