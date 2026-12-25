/**
 * Shared action catalog and page-side command handling.
 */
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
  RADIAL_PAGE_NEXT: { name: 'Sonraki Sayfaya Geç', category: 'Dairesel Menü', icon: 'chevron-right', radialOnly: true },
  RADIAL_PAGE_PREV: { name: 'Önceki Sayfaya Geç', category: 'Dairesel Menü', icon: 'chevron-left', radialOnly: true },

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

function getActionDefinition(action) {
  return Object.hasOwn(ACTION_DEFINITIONS, action) ? ACTION_DEFINITIONS[action] : undefined;
}

function renderSvgIcon(iconName, size = 20, color = 'currentColor') {
  const path = Object.hasOwn(SVG_ICONS, iconName) ? SVG_ICONS[iconName] : SVG_ICONS['arrow-right'];
  const stroke = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : 'currentColor';
  return `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    (document.body || document.documentElement).append(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw new Error('Metin panoya kopyalanamadı.');
    } finally {
      field.remove();
    }
  }
}

async function executeAction(action, data = {}, elements = {}) {
  // A new-tab gesture over a real link opens that link in the background.
  if (action === 'TAB_NEW' && data.linkUrl) action = 'LINK_OPEN_BG';
  const definition = getActionDefinition(action);
  if (!definition || definition.radialOnly) return;

  try {
    if (definition.requiresLink && !data.linkUrl) throw new Error('İmleç altında bağlantı bulunamadı.');
    if (definition.requiresMedia && !data.mediaUrl) throw new Error('İmleç altında medya/video bulunamadı.');

    let message = definition.name;
    if (definition.isBackground) {
      const result = await chrome.runtime.sendMessage({
        type: 'EXECUTE_ACTION',
        action,
        contextData: { linkUrl: data.linkUrl, mediaUrl: data.mediaUrl }
      });
      if (!result?.success) throw new Error(result?.error || 'Tarayıcı komutu tamamlanamadı.');
      if (action === 'LINK_OPEN_BG') message = 'Bağlantı arka planda açıldı';
      if (action === 'MEDIA_OPEN_BG') message = 'Medya arka planda açıldı';
    } else {
      message = (await runPageAction(action, data, elements)) || message;
    }
    showActionToast(message, definition.icon);
  } catch (error) {
    showActionToast(error.message || 'Eylem tamamlanamadı.', 'alert-circle');
  }
}

async function runPageAction(action, data, elements) {
  switch (action) {
    case 'LINK_COPY':
      await copyTextToClipboard(data.linkUrl);
      return 'Bağlantı adresi kopyalandı';
    case 'MEDIA_COPY_URL':
      await copyTextToClipboard(data.mediaUrl);
      return 'Medya bağlantısı kopyalandı';
    case 'COPY_URL':
      await copyTextToClipboard(location.href);
      return 'Sayfa adresi kopyalandı';
    case 'COPY_TITLE':
      await copyTextToClipboard(document.title);
      return 'Sayfa başlığı kopyalandı';
    case 'COPY_SELECTION': {
      const text = window.getSelection()?.toString();
      if (!text) throw new Error('Seçili metin bulunamadı.');
      await copyTextToClipboard(text);
      return 'Seçili metin kopyalandı';
    }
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
      window.scrollTo({ top: (document.scrollingElement || document.documentElement).scrollHeight, behavior: 'smooth' });
      break;
    case 'SCROLL_PAGE_UP':
    case 'SCROLL_PAGE_DOWN':
      window.scrollBy({ top: window.innerHeight * (action === 'SCROLL_PAGE_UP' ? -0.8 : 0.8), behavior: 'smooth' });
      break;
    case 'FULLSCREEN':
      return toggleFullscreen(document.documentElement);
    case 'VIDEO_PIP':
    case 'VIDEO_PLAY_PAUSE':
    case 'VIDEO_MUTE':
    case 'VIDEO_FULLSCREEN':
      return runVideoAction(action, elements.videoElement || document.querySelector('video'));
  }
}

async function toggleFullscreen(element) {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return 'Tam ekrandan çıkıldı';
  }
  await element.requestFullscreen();
  return 'Tam ekran açıldı';
}

async function runVideoAction(action, video) {
  if (!video) throw new Error('Sayfada video bulunamadı.');
  switch (action) {
    case 'VIDEO_PIP':
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return 'Resim içinde resim kapatıldı';
      }
      await video.requestPictureInPicture();
      return 'Resim içinde resim açıldı';
    case 'VIDEO_PLAY_PAUSE':
      if (video.paused) {
        await video.play();
        return 'Video oynatılıyor';
      }
      video.pause();
      return 'Video duraklatıldı';
    case 'VIDEO_MUTE':
      video.muted = !video.muted;
      return video.muted ? 'Video sesi kapatıldı' : 'Video sesi açıldı';
    case 'VIDEO_FULLSCREEN':
      return toggleFullscreen(video);
  }
}

function showActionToast(text, icon) {
  let container = document.getElementById('amove-toast-host');
  if (!container) {
    container = document.createElement('div');
    container.id = 'amove-toast-host';
    (document.body || document.documentElement).append(container);
  }

  const toast = document.createElement('div');
  toast.className = 'amove-action-toast';
  if (icon === 'alert-circle') toast.dataset.tone = 'error';
  toast.innerHTML = `
    <span class="amove-toast-icon">${renderSvgIcon(icon, 17)}</span>
    <span class="amove-toast-text"></span>
  `;
  toast.querySelector('.amove-toast-text').textContent = text;
  container.append(toast);

  requestAnimationFrame(() => toast.classList.add('amove-toast-visible'));
  setTimeout(() => {
    toast.classList.remove('amove-toast-visible');
    setTimeout(() => toast.remove(), 250);
  }, 1100);
}
