/**
 * Profile defaults and compatibility rules shared by the extension pages.
 */
const AMOVESettings = (() => {
  const DEFAULTS = {
    enabled: true,
    mode: 'hybrid', // 'hybrid' | 'gesture_only' | 'radial_only'
    triggerButton: 2, // 2: Right click, 1: Middle click
    gestureEnabled: true,
    radialEnabled: true,
    gestureMinDistance: 14,
    gestureTrailColor: '#6366f1',
    gestureTrailWidth: 4,
    gestureShowTooltip: true,
    radialLongPressMs: 260,
    radialRadius: 140,
    radialSoundEnabled: true,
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
    blacklist: ['chrome://', 'chrome-extension://', 'edge://', 'about:']
  };

  const MODES = ['hybrid', 'gesture_only', 'radial_only'];
  const NUMBER_LIMITS = {
    gestureMinDistance: [1, 200],
    gestureTrailWidth: [1, 32],
    radialLongPressMs: [1, 3000],
    radialRadius: [50, 400]
  };
  const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const isText = value => typeof value === 'string';
  const isId = value => isText(value) || Number.isFinite(value);

  function settingsForMode(mode) {
    return { mode, gestureEnabled: mode !== 'radial_only', radialEnabled: mode !== 'gesture_only' };
  }

  function legacyPages(items) {
    return [{ id: 'page-1', name: 'Ana Menü', items }];
  }

  function validGesture(item) {
    return isRecord(item) && isText(item.gesture) && /^[UDLR]+$/.test(item.gesture)
      && isText(item.action) && (item.name === undefined || isText(item.name))
      && (item.icon === undefined || isText(item.icon));
  }

  function validSlice(item) {
    return isRecord(item) && isId(item.id) && isText(item.label) && isText(item.action)
      && (item.icon === undefined || isText(item.icon))
      && (item.color === undefined || (isText(item.color) && HEX_COLOR.test(item.color)));
  }

  function validPage(page) {
    return isRecord(page) && isId(page.id) && isText(page.name)
      && Array.isArray(page.items) && page.items.every(validSlice);
  }

  function validValue(key, value) {
    if (Object.hasOwn(NUMBER_LIMITS, key)) {
      const [min, max] = NUMBER_LIMITS[key];
      return Number.isFinite(value) && value >= min && value <= max;
    }
    switch (key) {
      case 'mode': return MODES.includes(value);
      case 'triggerButton': return value === 1 || value === 2;
      case 'gestureTrailColor': return isText(value) && HEX_COLOR.test(value);
      case 'gestures': return Array.isArray(value) && value.every(validGesture);
      case 'radialPages': return Array.isArray(value) && value.every(validPage);
      case 'blacklist': return Array.isArray(value) && value.every(isText);
      default: return typeof value === 'boolean';
    }
  }

  function readPatch(raw, validateActions) {
    if (!isRecord(raw)) {
      if (validateActions) throw new Error('Yedek bir ayar nesnesi içermeli.');
      return {};
    }

    const patch = {};
    for (const key of Object.keys(DEFAULTS)) {
      if (!Object.hasOwn(raw, key)) continue;
      if (validValue(key, raw[key])) {
        patch[key] = raw[key];
      } else if (validateActions) {
        throw new Error(`Geçersiz ayar: ${key}`);
      }
    }

    if (!Object.hasOwn(patch, 'radialPages') && Object.hasOwn(raw, 'radialItems')) {
      if (Array.isArray(raw.radialItems) && raw.radialItems.every(validSlice)) {
        patch.radialPages = legacyPages(raw.radialItems);
      } else if (validateActions) {
        throw new Error('Geçersiz eski menü listesi.');
      }
    }

    if (Object.hasOwn(patch, 'mode')) {
      const flags = settingsForMode(patch.mode);
      patch.gestureEnabled ??= flags.gestureEnabled;
      patch.radialEnabled ??= flags.radialEnabled;
    }

    if (validateActions) {
      if (Object.keys(patch).length === 0) throw new Error('Yedekte tanınan ayar bulunamadı.');
      const actions = [
        ...(patch.gestures ?? []),
        ...(patch.radialPages ?? []).flatMap(page => page.items)
      ];
      if (actions.some(item => !validateActions(item.action))) {
        throw new Error('Yedekte bilinmeyen bir eylem var.');
      }
    }
    return patch;
  }

  function normalize(raw) {
    const config = { ...structuredClone(DEFAULTS), ...readPatch(raw) };
    if (config.radialPages.length === 0) config.radialPages = legacyPages([]);
    return config;
  }

  return { normalize, readPatch, settingsForMode };
})();
