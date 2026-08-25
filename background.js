/**
 * AMOVE - Background Service Worker
 * Handles tab management, browser commands, dynamic injection, and persistent settings.
 */

// Import DEFAULT_CONFIG or define fallback
const DEFAULT_CONFIG = {
  enabled: true,
  mode: 'hybrid', // 'hybrid' | 'gesture_only' | 'radial_only'
  triggerButton: 2, // 2: Right click, 1: Middle click
  gestureEnabled: true,
  radialEnabled: true,
  gestureMinDistance: 14,
  gestureTrailColor: '#6366f1',
  gestureTrailWidth: 4,
  gestureShowArrow: true,
  gestureShowTooltip: true,
  radialLongPressMs: 260,
  radialRadius: 130,
  radialTheme: 'dark',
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

// Initialize settings and inject into existing tabs
chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.sync.get(null);
  if (!current || Object.keys(current).length === 0) {
    await chrome.storage.sync.set(DEFAULT_CONFIG);
  } else {
    const merged = { ...DEFAULT_CONFIG, ...current };
    await chrome.storage.sync.set(merged);
  }

  // Inject content scripts into already open tabs
  await injectIntoOpenTabs();
});

// Inject content script into currently open tabs so users don't need manual reload
async function injectIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    for (const tab of tabs) {
      try {
        await chrome.scripting.insertCSS({
          target: { tabId: tab.id },
          files: ['content/content.css']
        });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: [
            'content/actions.js',
            'content/gesture-canvas.js',
            'content/radial-menu.js',
            'content/content.js'
          ]
        });
      } catch (e) {
        // Tab might be in chrome:// or restricted
      }
    }
  } catch (err) {
    console.warn('[AMOVE] Tab injection skipped:', err);
  }
}

// Handle incoming action execution requests from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'EXECUTE_ACTION') {
    handleAction(message.action, sender.tab)
      .then((res) => sendResponse({ success: true, result: res }))
      .catch((err) => {
        console.error('Error executing action:', message.action, err);
        sendResponse({ success: false, error: err.message });
      });
    return true; // Keep message channel open for async response
  }

  if (message && message.type === 'GET_CONFIG') {
    chrome.storage.sync.get(null).then((config) => {
      const result = (config && Object.keys(config).length > 0) ? config : DEFAULT_CONFIG;
      sendResponse({ config: result });
    });
    return true;
  }
});

/**
 * Executes browser-level action
 */
async function handleAction(actionType, senderTab) {
  let [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab && senderTab) activeTab = senderTab;
  if (!activeTab) return;

  switch (actionType) {
    case 'TAB_CLOSE': {
      await chrome.tabs.remove(activeTab.id);
      break;
    }
    case 'TAB_NEW': {
      await chrome.tabs.create({
        index: activeTab.index + 1,
        active: true
      });
      break;
    }
    case 'TAB_REOPEN': {
      try {
        await chrome.sessions.restore();
      } catch (e) {
        await chrome.tabs.create({});
      }
      break;
    }
    case 'TAB_RELOAD': {
      await chrome.tabs.reload(activeTab.id);
      break;
    }
    case 'TAB_RELOAD_HARD': {
      await chrome.tabs.reload(activeTab.id, { bypassCache: true });
      break;
    }
    case 'TAB_DUPLICATE': {
      await chrome.tabs.duplicate(activeTab.id);
      break;
    }
    case 'TAB_PREV': {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      if (tabs.length > 1) {
        const currentIndex = tabs.findIndex(t => t.id === activeTab.id);
        const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        await chrome.tabs.update(tabs[prevIndex].id, { active: true });
      }
      break;
    }
    case 'TAB_NEXT': {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      if (tabs.length > 1) {
        const currentIndex = tabs.findIndex(t => t.id === activeTab.id);
        const nextIndex = (currentIndex + 1) % tabs.length;
        await chrome.tabs.update(tabs[nextIndex].id, { active: true });
      }
      break;
    }
    case 'TAB_PIN': {
      await chrome.tabs.update(activeTab.id, { pinned: !activeTab.pinned });
      break;
    }
    case 'TAB_MUTE': {
      const isMuted = activeTab.mutedInfo?.muted || false;
      await chrome.tabs.update(activeTab.id, { muted: !isMuted });
      break;
    }
    case 'TAB_CLOSE_OTHERS': {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      const otherIds = tabs.filter(t => t.id !== activeTab.id).map(t => t.id);
      if (otherIds.length > 0) {
        await chrome.tabs.remove(otherIds);
      }
      break;
    }
    case 'TAB_CLOSE_RIGHT': {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      const rightIds = tabs.filter(t => t.index > activeTab.index).map(t => t.id);
      if (rightIds.length > 0) {
        await chrome.tabs.remove(rightIds);
      }
      break;
    }
    case 'ZOOM_IN': {
      const currentZoom = await chrome.tabs.getZoom(activeTab.id);
      await chrome.tabs.setZoom(activeTab.id, Math.min(currentZoom + 0.1, 3.0));
      break;
    }
    case 'ZOOM_OUT': {
      const currentZoom = await chrome.tabs.getZoom(activeTab.id);
      await chrome.tabs.setZoom(activeTab.id, Math.max(currentZoom - 0.1, 0.3));
      break;
    }
    case 'ZOOM_RESET': {
      await chrome.tabs.setZoom(activeTab.id, 1.0);
      break;
    }
  }
}
