/**
 * AMOVE - Shared Action Definitions, Default Config & Client Executor
 */

const DEFAULT_CONFIG = {
  enabled: true,
  mode: 'hybrid', // 'hybrid' | 'gesture_only' | 'radial_only'
  triggerButton: 2, // 2: Right click, 1: Middle click
  gestureEnabled: true,
  radialEnabled: true,
  gestureMinDistance: 14, // Minimum pixel movement to record direction
  gestureTrailColor: '#6366f1', // Indigo primary
  gestureTrailWidth: 4,
  gestureShowArrow: true,
  gestureShowTooltip: true,
  radialLongPressMs: 260, // ms to open radial menu when holding still
  radialRadius: 130, // px
  radialTheme: 'dark', // 'dark' | 'light' | 'auto'
  gestures: [
    { gesture: 'L', name: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left' },
    { gesture: 'R', name: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right' },
    { gesture: 'DR', name: 'Sekmeyi Kapat', action: 'TAB_CLOSE', icon: 'x' },
    { gesture: 'D', name: 'Yeni Sekme Aç', action: 'TAB_NEW', icon: 'plus' },
    { gesture: 'UD', name: 'Sayfayı Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw' },
    { gesture: 'U', name: 'Sayfa Başına Git', action: 'SCROLL_TOP', icon: 'chevrons-up' },
    { gesture: 'DU', name: 'Sayfa Sonuna Git', action: 'SCROLL_BOTTOM', icon: 'chevrons-down' },
    { gesture: 'UL', name: 'Önceki Sekmeye Geç', action: 'TAB_PREV', icon: 'chevron-left' },
    { gesture: 'UR', name: 'Sonraki Sekmeye Geç', action: 'TAB_NEXT', icon: 'chevron-right' },
    { gesture: 'RL', name: 'Kapatılan Sekmeyi Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw' },
    { gesture: 'LR', name: 'Sekmeyi Çoğalt', action: 'TAB_DUPLICATE', icon: 'copy' }
  ],
  radialItems: [
    { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
    { id: 2, label: 'Kapatılanı Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw', color: '#10b981' },
    { id: 3, label: 'İleri', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
    { id: 4, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
    { id: 5, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
    { id: 6, label: 'URL Kopyala', action: 'COPY_URL', icon: 'link', color: '#8b5cf6' },
    { id: 7, label: 'Geri', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
    { id: 8, label: 'Yukarı Kaydır', action: 'SCROLL_TOP', icon: 'arrow-up', color: '#06b6d4' }
  ],
  blacklist: [
    'chrome://',
    'chrome-extension://',
    'edge://',
    'about:'
  ]
};

const ACTION_DEFINITIONS = {
  // Browser & Tab Actions (Sent to background)
  TAB_CLOSE: { name: 'Sekmeyi Kapat', category: 'Sekme', icon: 'x', isBackground: true },
  TAB_NEW: { name: 'Yeni Sekme Aç', category: 'Sekme', icon: 'plus', isBackground: true },
  TAB_REOPEN: { name: 'Kapatılan Sekmeyi Aç', category: 'Sekme', icon: 'rotate-ccw', isBackground: true },
  TAB_RELOAD: { name: 'Sayfayı Yenile', category: 'Sekme', icon: 'refresh-cw', isBackground: true },
  TAB_RELOAD_HARD: { name: 'Önbelleksiz Yenile', category: 'Sekme', icon: 'refresh-cw', isBackground: true },
  TAB_DUPLICATE: { name: 'Sekmeyi Çoğalt', category: 'Sekme', icon: 'copy', isBackground: true },
  TAB_PREV: { name: 'Önceki Sekmeye Geç', category: 'Sekme', icon: 'chevron-left', isBackground: true },
  TAB_NEXT: { name: 'Sonraki Sekmeye Geç', category: 'Sekme', icon: 'chevron-right', isBackground: true },
  TAB_PIN: { name: 'Sekmeyi Sabitle / Kaldır', category: 'Sekme', icon: 'pin', isBackground: true },
  TAB_MUTE: { name: 'Sesi Kapat / Aç', category: 'Sekme', icon: 'volume-x', isBackground: true },
  TAB_CLOSE_OTHERS: { name: 'Diğer Sekmeleri Kapat', category: 'Sekme', icon: 'x-circle', isBackground: true },
  TAB_CLOSE_RIGHT: { name: 'Sağdaki Sekmeleri Kapat', category: 'Sekme', icon: 'arrow-right-circle', isBackground: true },

  // Navigation & Page Actions (Content Script level)
  NAV_BACK: { name: 'Geri Git', category: 'Gezinme', icon: 'arrow-left', isBackground: false },
  NAV_FORWARD: { name: 'İleri Git', category: 'Gezinme', icon: 'arrow-right', isBackground: false },
  SCROLL_TOP: { name: 'Sayfa Başına Git', category: 'Sayfa', icon: 'chevrons-up', isBackground: false },
  SCROLL_BOTTOM: { name: 'Sayfa Sonuna Git', category: 'Sayfa', icon: 'chevrons-down', isBackground: false },
  SCROLL_PAGE_UP: { name: 'Sayfa Yukarı Kaydır', category: 'Sayfa', icon: 'arrow-up', isBackground: false },
  SCROLL_PAGE_DOWN: { name: 'Sayfa Aşağı Kaydır', category: 'Sayfa', icon: 'arrow-down', isBackground: false },
  ZOOM_IN: { name: 'Yakınlaştır', category: 'Görünüm', icon: 'zoom-in', isBackground: true },
  ZOOM_OUT: { name: 'Uzaklaştır', category: 'Görünüm', icon: 'zoom-out', isBackground: true },
  ZOOM_RESET: { name: 'Yakınlaştırmayı Sıfırla', category: 'Görünüm', icon: 'maximize-2', isBackground: true },
  FULLSCREEN: { name: 'Tam Ekran Modu', category: 'Görünüm', icon: 'maximize', isBackground: false },
  COPY_URL: { name: 'Sayfa URL\'sini Kopyala', category: 'Pano', icon: 'link', isBackground: false },
  COPY_TITLE: { name: 'Sayfa Başlığını Kopyala', category: 'Pano', icon: 'type', isBackground: false },
  COPY_SELECTION: { name: 'Seçili Metni Kopyala', category: 'Pano', icon: 'copy', isBackground: false }
};

// SVG Icon templates
const SVG_ICONS = {
  'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
  'arrow-up': '<path d="M12 19V5M5 12l7-7 7 7"/>',
  'arrow-down': '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  'chevrons-up': '<path d="M17 11l-5-5-5 5M17 18l-5-5-5 5"/>',
  'chevrons-down': '<path d="M7 13l5 5 5-5M7 6l5 5 5-5"/>',
  'chevron-left': '<path d="M15 18l-6-6 6-6"/>',
  'chevron-right': '<path d="M9 18l6-6-6-6"/>',
  'x': '<path d="M18 6L6 18M6 6l12 12"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'refresh-cw': '<path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'rotate-ccw': '<path d="M1 4v6h6M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  'copy': '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'link': '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  'pin': '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  'volume-x': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
  'x-circle': '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
  'arrow-right-circle': '<circle cx="12" cy="12" r="10"/><polyline points="12 16 16 12 12 8"/><line x1="8" y1="12" x2="16" y2="12"/>',
  'maximize': '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  'maximize-2': '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
  'zoom-in': '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',
  'zoom-out': '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>',
  'type': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
  'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};

function renderSvgIcon(iconName, size = 20, color = 'currentColor') {
  const path = SVG_ICONS[iconName] || SVG_ICONS['arrow-right'];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}

/**
 * Execute action directly in content script or delegate to background
 */
async function executeAction(actionKey) {
  const def = ACTION_DEFINITIONS[actionKey];
  if (!def) {
    console.warn('[AMOVE] Bilinmeyen eylem:', actionKey);
    return;
  }

  // Visual feedback toast
  showActionToast(def.name, def.icon);

  if (def.isBackground) {
    try {
      await chrome.runtime.sendMessage({ type: 'EXECUTE_ACTION', action: actionKey });
    } catch (e) {
      console.error('[AMOVE] Arka plan eylem hatası:', e);
    }
    return;
  }

  // Client-side actions
  switch (actionKey) {
    case 'NAV_BACK':
      window.history.back();
      break;
    case 'NAV_FORWARD':
      window.history.forward();
      break;
    case 'SCROLL_TOP':
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'SCROLL_BOTTOM':
      window.scrollTo({ top: document.body?.scrollHeight || document.documentElement.scrollHeight, behavior: 'smooth' });
      break;
    case 'SCROLL_PAGE_UP':
      window.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' });
      break;
    case 'SCROLL_PAGE_DOWN':
      window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      break;
    case 'FULLSCREEN':
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
      break;
    case 'COPY_URL':
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch (err) {
        const dummy = document.createElement('textarea');
        dummy.value = window.location.href;
        document.body.appendChild(dummy);
        dummy.select();
        document.execCommand('copy');
        dummy.remove();
      }
      break;
    case 'COPY_TITLE':
      try {
        await navigator.clipboard.writeText(document.title);
      } catch (err) {
        const dummy = document.createElement('textarea');
        dummy.value = document.title;
        document.body.appendChild(dummy);
        dummy.select();
        document.execCommand('copy');
        dummy.remove();
      }
      break;
    case 'COPY_SELECTION':
      const selection = window.getSelection()?.toString() || '';
      if (selection) {
        try {
          await navigator.clipboard.writeText(selection);
        } catch (err) {
          const dummy = document.createElement('textarea');
          dummy.value = selection;
          document.body.appendChild(dummy);
          dummy.select();
          document.execCommand('copy');
          dummy.remove();
        }
      }
      break;
  }
}

/**
 * Shows an unobtrusive floating confirmation badge on the screen
 */
function showActionToast(text, icon) {
  let container = document.getElementById('amove-toast-host');
  if (!container) {
    container = document.createElement('div');
    container.id = 'amove-toast-host';
    (document.body || document.documentElement).appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'amove-action-toast';
  toast.innerHTML = `
    <span class="amove-toast-icon">${renderSvgIcon(icon, 18, '#ffffff')}</span>
    <span class="amove-toast-text">${text}</span>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('amove-toast-visible');
  });

  setTimeout(() => {
    toast.classList.remove('amove-toast-visible');
    setTimeout(() => {
      toast.remove();
    }, 250);
  }, 1100);
}
