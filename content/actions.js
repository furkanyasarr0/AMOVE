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
  radialRadius: 140, // px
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
    { gesture: 'LR', name: 'Sekmeyi Çoğalt', action: 'TAB_DUPLICATE', icon: 'copy' },
    { gesture: 'RD', name: 'Linki Arka Planda Aç', action: 'LINK_OPEN_BG', icon: 'external-link' }
  ],
  radialPages: [
    {
      id: 'page-1',
      name: 'Sekmeler & Gezinme',
      items: [
        { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
        { id: 2, label: 'Kapatılanı Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw', color: '#10b981' },
        { id: 3, label: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
        { id: 4, label: 'Link Arka Plan', action: 'LINK_OPEN_BG', icon: 'external-link', color: '#38bdf8' },
        { id: 5, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
        { id: 6, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
        { id: 7, label: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
        { id: 8, label: 'Sayfa Başı', action: 'SCROLL_TOP', icon: 'chevrons-up', color: '#06b6d4' }
      ]
    },
    {
      id: 'page-2',
      name: 'Bağlantı & Medya',
      items: [
        { id: 101, label: 'Link Arka Plan', action: 'LINK_OPEN_BG', icon: 'external-link', color: '#38bdf8' },
        { id: 102, label: 'Link Yeni Sekme', action: 'LINK_OPEN_NEW_TAB', icon: 'external-link', color: '#3b82f6' },
        { id: 103, label: 'Link Kopyala', action: 'LINK_COPY', icon: 'link', color: '#8b5cf6' },
        { id: 104, label: 'URL Kopyala', action: 'COPY_URL', icon: 'link', color: '#a855f7' },
        { id: 105, label: 'Video PiP', action: 'VIDEO_PIP', icon: 'airplay', color: '#ec4899' },
        { id: 106, label: 'Oynat/Duraklat', action: 'VIDEO_PLAY_PAUSE', icon: 'play-circle', color: '#f43f5e' },
        { id: 107, label: 'Tam Ekran', action: 'FULLSCREEN', icon: 'maximize', color: '#10b981' },
        { id: 108, label: 'Sayfa Sonu', action: 'SCROLL_BOTTOM', icon: 'chevrons-down', color: '#14b8a6' }
      ]
    }
  ],
  radialItems: [
    { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
    { id: 2, label: 'Kapatılanı Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw', color: '#10b981' },
    { id: 3, label: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
    { id: 4, label: 'Link Arka Plan', action: 'LINK_OPEN_BG', icon: 'external-link', color: '#38bdf8' },
    { id: 5, label: 'Çoğalt', action: 'TAB_DUPLICATE', icon: 'copy', color: '#a855f7' },
    { id: 6, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
    { id: 7, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
    { id: 8, label: 'URL Kopyala', action: 'COPY_URL', icon: 'link', color: '#8b5cf6' },
    { id: 9, label: 'Video PiP', action: 'VIDEO_PIP', icon: 'airplay', color: '#ec4899' },
    { id: 10, label: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
    { id: 11, label: 'Sayfa Başı', action: 'SCROLL_TOP', icon: 'chevrons-up', color: '#06b6d4' },
    { id: 12, label: 'Sayfa Sonu', action: 'SCROLL_BOTTOM', icon: 'chevrons-down', color: '#14b8a6' }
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

  // Link Actions (Contextual)
  LINK_OPEN_BG: { name: 'Linki Arka Planda Aç', category: 'Bağlantı (Link)', icon: 'external-link', isBackground: true, requiresLink: true },
  LINK_OPEN_NEW_TAB: { name: 'Linki Yeni Sekmede Aç', category: 'Bağlantı (Link)', icon: 'external-link', isBackground: true, requiresLink: true },
  LINK_OPEN_WINDOW: { name: 'Linki Yeni Pencerede Aç', category: 'Bağlantı (Link)', icon: 'layout', isBackground: true, requiresLink: true },
  LINK_OPEN_INCOGNITO: { name: 'Linki Gizli Pencerede Aç', category: 'Bağlantı (Link)', icon: 'eye-off', isBackground: true, requiresLink: true },
  LINK_COPY: { name: 'Link Adresini Kopyala', category: 'Bağlantı (Link)', icon: 'link', isBackground: false, requiresLink: true },

  // Media & Video Actions (Contextual)
  MEDIA_OPEN_BG: { name: 'Medyayı/Videoyu Arka Planda Aç', category: 'Medya & Video', icon: 'video', isBackground: true, requiresMedia: true },
  MEDIA_OPEN_NEW_TAB: { name: 'Medyayı/Videoyu Yeni Sekmede Aç', category: 'Medya & Video', icon: 'film', isBackground: true, requiresMedia: true },
  MEDIA_COPY_URL: { name: 'Medya/Video URL\'sini Kopyala', category: 'Medya & Video', icon: 'link', isBackground: false, requiresMedia: true },
  VIDEO_PIP: { name: 'Resim İçinde Resim (PiP)', category: 'Medya & Video', icon: 'airplay', isBackground: false },
  VIDEO_PLAY_PAUSE: { name: 'Videoyu Oynat / Duraklat', category: 'Medya & Video', icon: 'play-circle', isBackground: false },
  VIDEO_MUTE: { name: 'Video Sesini Kapat / Aç', category: 'Medya & Video', icon: 'volume-x', isBackground: false },
  VIDEO_FULLSCREEN: { name: 'Videoyu Tam Ekran Yap', category: 'Medya & Video', icon: 'maximize', isBackground: false },

  // Radial Menu Page Navigation
  RADIAL_PAGE_NEXT: { name: 'Sonraki Sayfaya Geç', category: 'Dairesel Menü', icon: 'chevron-right', isBackground: false },
  RADIAL_PAGE_PREV: { name: 'Önceki Sayfaya Geç', category: 'Dairesel Menü', icon: 'chevron-left', isBackground: false },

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
  'external-link': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  'video': '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>',
  'film': '<rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
  'airplay': '<path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/><polygon points="12 15 17 21 7 21 12 15"/>',
  'play-circle': '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
  'layout': '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
  'eye-off': '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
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

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    const dummy = document.createElement('textarea');
    dummy.value = text;
    dummy.style.position = 'fixed';
    dummy.style.opacity = '0';
    (document.body || document.documentElement).appendChild(dummy);
    dummy.select();
    const success = document.execCommand('copy');
    dummy.remove();
    return success;
  }
}

/**
 * Execute action directly in content script or delegate to background
 */
async function executeAction(actionKey, contextData = {}, contextElements = {}) {
  // Smart upgrade: If opening a new tab while cursor was on a link, open that link in background
  if (actionKey === 'TAB_NEW' && contextData && contextData.linkUrl) {
    actionKey = 'LINK_OPEN_BG';
  }

  const def = ACTION_DEFINITIONS[actionKey];
  if (!def) {
    console.warn('[AMOVE] Bilinmeyen eylem:', actionKey);
    return;
  }

  // Check link requirement
  if (def.requiresLink && !contextData.linkUrl) {
    showActionToast('İmleç altında bağlantı bulunamadı', 'alert-circle');
    return;
  }

  // Check media requirement for direct media background open
  if (def.requiresMedia && !contextData.mediaUrl) {
    showActionToast('İmleç altında medya/video bulunamadı', 'alert-circle');
    return;
  }

  // Background actions
  if (def.isBackground) {
    if (actionKey === 'LINK_OPEN_BG') {
      showActionToast('Bağlantı arka planda açıldı', 'external-link');
    } else if (actionKey === 'MEDIA_OPEN_BG') {
      showActionToast('Medya arka planda açıldı', 'video');
    } else {
      showActionToast(def.name, def.icon);
    }

    try {
      await chrome.runtime.sendMessage({
        type: 'EXECUTE_ACTION',
        action: actionKey,
        contextData: {
          linkUrl: contextData.linkUrl || null,
          mediaUrl: contextData.mediaUrl || null
        }
      });
    } catch (e) {
      console.error('[AMOVE] Arka plan eylem hatası:', e);
    }
    return;
  }

  // Client-side actions
  switch (actionKey) {
    case 'LINK_COPY': {
      if (contextData.linkUrl) {
        await copyTextToClipboard(contextData.linkUrl);
        showActionToast('Bağlantı adresi kopyalandı', 'link');
      } else {
        showActionToast('İmleç altında bağlantı bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'MEDIA_COPY_URL': {
      if (contextData.mediaUrl) {
        await copyTextToClipboard(contextData.mediaUrl);
        showActionToast('Medya bağlantısı kopyalandı', 'link');
      } else {
        showActionToast('İmleç altında medya/video bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'VIDEO_PIP': {
      const video = contextElements.videoElement || document.querySelector('video');
      if (video) {
        try {
          if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
            showActionToast('PiP Kapatıldı', 'airplay');
          } else {
            await video.requestPictureInPicture();
            showActionToast('Resim İçinde Resim (PiP)', 'airplay');
          }
        } catch (err) {
          console.warn('[AMOVE] PiP hatası:', err);
          showActionToast('PiP başlatılamadı', 'alert-circle');
        }
      } else {
        showActionToast('Sayfada video bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'VIDEO_PLAY_PAUSE': {
      const video = contextElements.videoElement || document.querySelector('video');
      if (video) {
        if (video.paused) {
          video.play().catch(() => {});
          showActionToast('Video Oynatılıyor', 'play-circle');
        } else {
          video.pause();
          showActionToast('Video Duraklatıldı', 'play-circle');
        }
      } else {
        showActionToast('Sayfada video bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'VIDEO_MUTE': {
      const video = contextElements.videoElement || document.querySelector('video');
      if (video) {
        video.muted = !video.muted;
        showActionToast(video.muted ? 'Video Sesi Kapatıldı' : 'Video Sesi Açıldı', 'volume-x');
      } else {
        showActionToast('Sayfada video bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'VIDEO_FULLSCREEN': {
      const video = contextElements.videoElement || document.querySelector('video');
      if (video) {
        if (!document.fullscreenElement) {
          const req = video.requestFullscreen || video.webkitRequestFullscreen || video.mozRequestFullScreen;
          if (req) {
            req.call(video).catch(() => {});
            showActionToast('Video Tam Ekran', 'maximize');
          }
        } else {
          document.exitFullscreen().catch(() => {});
          showActionToast('Tam Ekrandan Çıkıldı', 'maximize');
        }
      } else {
        showActionToast('Sayfada video bulunamadı', 'alert-circle');
      }
      break;
    }
    case 'NAV_BACK':
      showActionToast(def.name, def.icon);
      window.history.back();
      break;
    case 'NAV_FORWARD':
      showActionToast(def.name, def.icon);
      window.history.forward();
      break;
    case 'SCROLL_TOP':
      showActionToast(def.name, def.icon);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'SCROLL_BOTTOM':
      showActionToast(def.name, def.icon);
      window.scrollTo({ top: document.body?.scrollHeight || document.documentElement.scrollHeight, behavior: 'smooth' });
      break;
    case 'SCROLL_PAGE_UP':
      showActionToast(def.name, def.icon);
      window.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' });
      break;
    case 'SCROLL_PAGE_DOWN':
      showActionToast(def.name, def.icon);
      window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      break;
    case 'FULLSCREEN':
      showActionToast(def.name, def.icon);
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
      break;
    case 'COPY_URL':
      await copyTextToClipboard(window.location.href);
      showActionToast('Sayfa URL\'si Kopyalandı', 'link');
      break;
    case 'COPY_TITLE':
      await copyTextToClipboard(document.title);
      showActionToast('Sayfa Başlığı Kopyalandı', 'type');
      break;
    case 'COPY_SELECTION':
      const selection = window.getSelection()?.toString() || '';
      if (selection) {
        await copyTextToClipboard(selection);
        showActionToast('Seçili Metin Kopyalandı', 'copy');
      } else {
        showActionToast('Seçili metin bulunamadı', 'alert-circle');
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
