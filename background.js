/**
 * Runs browser-level commands in the tab and window that sent the gesture.
 */
chrome.runtime.onInstalled.addListener(injectIntoOpenTabs);

async function injectIntoOpenTabs() {
  try {
    const [{ js, css }] = chrome.runtime.getManifest().content_scripts;
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    for (const tab of tabs) {
      const target = { tabId: tab.id };
      try {
        const [probe] = await chrome.scripting.executeScript({
          target,
          func: () => Boolean(globalThis.__AMOVE_INITIALIZED__)
        });
        if (probe?.result) continue;
        if (css.length) await chrome.scripting.insertCSS({ target, files: css });
        await chrome.scripting.executeScript({ target, files: js });
      } catch {
        // Existing tabs can close or navigate to a restricted page during installation.
      }
    }
  } catch (error) {
    console.warn('[AMOVE] Açık sekmeler hazırlanamadı:', error);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'EXECUTE_ACTION') return false;

  handleAction(message.action, sender.tab, message.contextData)
    .then(() => sendResponse({ success: true }))
    .catch(error => sendResponse({ success: false, error: error.message }));
  return true;
});

function actionUrl(value) {
  if (typeof value !== 'string' || !value) throw new Error('Açılacak adres bulunamadı.');
  const url = new URL(value);
  if (url.protocol === 'javascript:') throw new Error('Bu adres açılamıyor.');
  return url.href;
}

async function handleAction(action, tab, context = {}) {
  if (!Number.isInteger(tab?.id) || !Number.isInteger(tab.windowId)) {
    throw new Error('Komutun kaynak sekmesi bulunamadı.');
  }
  const { id, windowId, index } = tab;
  switch (action) {
    case 'LINK_OPEN_BG':
    case 'LINK_OPEN_NEW_TAB':
    case 'MEDIA_OPEN_BG':
    case 'MEDIA_OPEN_NEW_TAB': {
      const url = actionUrl(action.startsWith('LINK_') ? context?.linkUrl : context?.mediaUrl);
      return chrome.tabs.create({ url, windowId, index: index + 1, active: action.endsWith('_NEW_TAB') });
    }
    case 'LINK_OPEN_WINDOW':
    case 'LINK_OPEN_INCOGNITO':
      return chrome.windows.create({ url: actionUrl(context?.linkUrl), incognito: action === 'LINK_OPEN_INCOGNITO' });
    case 'TAB_CLOSE':
      return chrome.tabs.remove(id);
    case 'TAB_NEW':
      return chrome.tabs.create({ windowId, index: index + 1, active: true });
    case 'TAB_REOPEN':
      return chrome.sessions.restore();
    case 'TAB_RELOAD':
    case 'TAB_RELOAD_HARD':
      return chrome.tabs.reload(id, { bypassCache: action === 'TAB_RELOAD_HARD' });
    case 'TAB_DUPLICATE':
      return chrome.tabs.duplicate(id);
    case 'TAB_PREV':
    case 'TAB_NEXT': {
      const tabs = await chrome.tabs.query({ windowId });
      tabs.sort((first, second) => first.index - second.index);
      const position = tabs.findIndex(item => item.id === id);
      if (position < 0) throw new Error('Kaynak sekme artık açık değil.');
      if (tabs.length <= 1) throw new Error('Bu pencerede başka sekme yok.');
      const direction = action === 'TAB_NEXT' ? 1 : -1;
      return chrome.tabs.update(tabs[(position + direction + tabs.length) % tabs.length].id, { active: true });
    }
    case 'TAB_PIN': {
      const current = await chrome.tabs.get(id);
      return chrome.tabs.update(id, { pinned: !current.pinned });
    }
    case 'TAB_MUTE': {
      const current = await chrome.tabs.get(id);
      return chrome.tabs.update(id, { muted: !current.mutedInfo?.muted });
    }
    case 'TAB_CLOSE_OTHERS':
    case 'TAB_CLOSE_RIGHT': {
      const tabs = await chrome.tabs.query({ windowId });
      const source = tabs.find(item => item.id === id);
      if (!source) throw new Error('Kaynak sekme artık açık değil.');
      const ids = tabs.filter(item => item.id !== id
        && (action === 'TAB_CLOSE_OTHERS' || item.index > source.index)).map(item => item.id);
      if (ids.length) await chrome.tabs.remove(ids);
      return;
    }
    case 'ZOOM_IN':
    case 'ZOOM_OUT': {
      const zoom = await chrome.tabs.getZoom(id);
      const nextZoom = action === 'ZOOM_IN' ? Math.min(zoom + 0.1, 3) : Math.max(zoom - 0.1, 0.3);
      return chrome.tabs.setZoom(id, nextZoom);
    }
    case 'ZOOM_RESET':
      return chrome.tabs.setZoom(id, 1);
    default:
      throw new Error('Bilinmeyen tarayıcı komutu.');
  }
}
