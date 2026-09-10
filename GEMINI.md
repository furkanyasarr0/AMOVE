# AMOVE - Geliştirme ve Performans Kuralları (rules.md)

Bu belge, AMOVE projesinde dairesel menü (Radial Menu), fare hareketleri (Mouse Gestures) ve ses efektleri üzerinde yapılacak tüm geliştirmelerde uyulması **zorunlu** olan mimari ve performans kurallarını tanımlar.

---

## 1. Dairesel Menü (Radial Menu) Kuralları

### 🎯 Açılış Davranışı (Opening Behavior)
- **Sabit ve Animasyonsuz Açılış**: Menü ana gövdesi (`.radial-wrapper`), açılış anında **kesinlikle dönme (rotate) veya ölçeklenme (scale) yapamaz**. Tıklanan/imlecin bulunduğu koordinatta doğrudan sabit olarak belirir (`transform: translate3d(-50%, -50%, 0)`).
- **Saat Yönünde Akıcı Kısayol Belirmesi**: Kısayol dilimleri ve ikonları, daima saat 12 (tepe) yönünden başlayarak **saat yönünde sırayla (staggered delay: 12ms)** açılmalıdır. Tüm açılış en fazla 100-120ms içinde tamamlanmalıdır.
- **Kalıcı DOM Mimarisi (Persistent Shadow DOM)**: Menü her açılıp kapandığında DOM veya ShadowRoot sıfırdan oluşturulup yok edilmez (`host.remove()` yapılmaz). Bunun yerine `container.style.display = 'none'` / `'block'` ile gizlenip gösterilir. Bu kural 0ms açılış tepkiselliğini garanti eder.

### 🔄 Sayfa Geçişleri (Page Switching)
- **Merkez Göbeği Sabit Kalır**: Fare tekerleğiyle sayfa değiştirildiğinde merkez rozeti (`.radial-center-hub`) **kesinlikle hareket etmez veya dönmez**. Sayfa gösterge sayısı merkezde sabit kalır.
- **Sadece Dış Halka Döner**: Sayfa değiştiğinde yalnızca dıştaki kısayol halkası (`.radial-ring-group`), merkezin etrafında 140ms'lik GPU-accelerated hafif bir yaylanma açısı (`ringSpinNext` / `ringSpinPrev`) ile yeni sayfaya kayar.

### 🎵 Ses Efektleri (Web Audio API)
- **Samsung Smart Hub Açılış Sesi**: Menü açıldığında harici ses dosyası kullanılmadan doğrudan Web Audio API osilatörleriyle sentezlenen 4 notalı yükselen kristal melodi (Eb5 - Ab5 - C6 - Eb6) çalmalıdır.
- **Samsung Smart Hub Kapanış / Kaybolma Sesi**: Menü eylem seçilmeden kapandığında, dışarı tıklandığında veya iptal edildiğinde açılışın ayna karşılığı olan 3 notalı zarif kristal iniş melodisi (C6 - Ab5 - Eb5) çalmalıdır.
- **Dokunsal Hover Tıkırtısı**: Dilimler arasında gezinirken yalnızca dilim değiştiğinde (`newIndex !== this.selectedIndex`) ultra kısa (~20ms) dokunsal tıkırtı çalmalıdır.
- **Onay Sesi**: Eylem seçildiğinde iki tonlu pozitif akor çalmalıdır.
- **Ayar Uyumluluğu**: Tüm sesler `config.radialSoundEnabled !== false` kontrolüne tabi tutulmalı, ayarlar sayfasından kapatılabilmelidir.

---

## 2. Kritik Performans ve 60+ FPS Kuralları (No-Lag Rules)

### ⛔ Zorunlu Senkron Düzenleme (Forced Reflow) Yasağı
- **`handleMouseMove` İçinde DOM Araması Kesinlikle Yasaktır**: Fare hareket olayı (`mousemove`) saniyede 120 ila 1000 kez tetiklenebilir. Bu olay içerisinde asla `document.elementsFromPoint()`, `getBoundingClientRect()` veya derin DOM dolaşması yapılmamalıdır.
- **Bağlam Taraması (Context Extraction)**: Sayfadaki link ve medya tespiti (`extractContext`) yalnızca `mousedown` anında yapılmalı; fare hareket ederken asla çalıştırılmamalıdır.

### ⚡ `requestAnimationFrame` (rAF) Kilidi
- Dairesel menü açıkken fare hareketleri doğrudan ekranın yenileme hızına (60Hz / 144Hz) eşitlenmelidir:
  ```javascript
  if (radialMenu && radialMenu.isOpen) {
    lastRadialX = e.clientX;
    lastRadialY = e.clientY;
    if (!radialRafId) {
      radialRafId = requestAnimationFrame(() => {
        radialRafId = null;
        if (radialMenu && radialMenu.isOpen) {
          radialMenu.updateHover(lastRadialX, lastRadialY);
        }
      });
    }
    return;
  }
  ```
- Fare tuşu bırakıldığında (`handleMouseUp`) bekleyen herhangi bir rAF varsa `cancelAnimationFrame` ile iptal edilmelidir.

### 🎨 GPU ve CSS Kuralları
- **Ağır Filtreler Yasaktır**: Sık yeniden çizim (repaint) gerektiren SVG dilimlerinde dinamik çok katmanlı `drop-shadow(...)` veya tam ekranı bulanıklaştıran `backdrop-filter: blur(...)` kullanılmamalıdır.
- **Donanım Hızlandırması**: Hareketli elementlerde daima GPU kompozitörü tetikleyen özellikler tercih edilmelidir:
  - `transform: translate3d(...)` veya `transform: rotate(...)`
  - `opacity`
  - `will-change: transform`
- **Anında Kapanış**: Menü kapatıldığında veya eylem seçildiğinde yapay bekleme süreleri koyulmamalı, eylem ve kapatma işlemi anında yürütülmelidir.
