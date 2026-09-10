/**
 * AMOVE - Content Script Main Coordinator
 * Manages event delegation between Mouse Gestures and Radial Pie Menu.
 */

(() => {
  // Prevent duplicate execution if injected multiple times
  if (window.__AMOVE_INITIALIZED__) return;
  window.__AMOVE_INITIALIZED__ = true;

  // Initialize with full fallback configuration immediately
  let config = (typeof DEFAULT_CONFIG !== 'undefined') ? JSON.parse(JSON.stringify(DEFAULT_CONFIG)) : {
    enabled: true,
    mode: 'hybrid',
    triggerButton: 2,
    gestureEnabled: true,
    radialEnabled: true,
    gestureMinDistance: 14,
    gestureTrailColor: '#6366f1',
    gestureTrailWidth: 4,
    gestureShowArrow: true,
    gestureShowTooltip: true,
    radialLongPressMs: 260,
    radialRadius: 130,
    radialEffectsEnabled: true,
    radialSoundEnabled: true,
    gestures: [],
    radialItems: [],
    blacklist: []
  };

  let isMouseDown = false;
  let startX = 0;
  let startY = 0;
  let hasMovedSignificantly = false;
  let longPressTimer = null;
  let suppressContextMenu = false;
  let currentContext = {};
  let currentContextElements = {};

  let gestureEngine = new GestureEngine(config);
  let radialMenu = new RadialMenu(config);

  // Attach event listeners immediately
  attachEventListeners();
  fetchConfig();
  listenToStorageChanges();

  function resolveLinkUrl(el) {
    if (!el) return null;

    function toAbsUrl(raw) {
      if (!raw) return null;
      if (typeof raw === 'object' && raw !== null && 'baseVal' in raw) {
        raw = raw.baseVal;
      }
      if (typeof raw !== 'string') return null;
      raw = raw.trim();
      if (!raw || raw.startsWith('javascript:') || raw === '#' || raw.startsWith('about:blank')) return null;
      try {
        return new URL(raw, window.location.href).href;
      } catch {
        return (raw.startsWith('http://') || raw.startsWith('https://')) ? raw : null;
      }
    }

    // 1. Direct Anchor or closest anchor
    let a = (el instanceof HTMLAnchorElement) ? el : ((typeof el.closest === 'function') ? el.closest('a') : null);
    if (!a && el.parentElement && typeof el.parentElement.closest === 'function') {
      a = el.parentElement.closest('a');
    }
    if (!a && typeof el.querySelector === 'function') {
      a = el.querySelector('a[href]');
    }

    if (a) {
      const u = toAbsUrl(a.getAttribute('href') || a.href) ||
                toAbsUrl(a.getAttribute('data-href')) ||
                toAbsUrl(a.getAttribute('data-url')) ||
                toAbsUrl(a.getAttribute('data-link'));
      if (u) return u;
    }

    // 2. Search data-href / data-url up the DOM tree
    let cur = el;
    let depth = 0;
    while (cur && cur !== document.body && cur !== document.documentElement && depth < 6) {
      const dataLink = toAbsUrl(cur.getAttribute?.('data-href') || cur.getAttribute?.('data-url') || cur.getAttribute?.('data-link') || cur.getAttribute?.('data-permalink') || cur.getAttribute?.('data-share-url'));
      if (dataLink) return dataLink;
      cur = cur.parentElement;
      depth++;
    }

    return null;
  }

  function extractContext(eventOrTarget, clientX, clientY) {
    let linkUrl = null;
    let mediaUrl = null;
    let linkElement = null;
    let videoElement = null;

    try {
      const isEvent = eventOrTarget && typeof eventOrTarget.composedPath === 'function';
      const path = isEvent ? eventOrTarget.composedPath() : [];
      const target = isEvent ? eventOrTarget.target : eventOrTarget;
      const x = (typeof clientX === 'number') ? clientX : (isEvent ? eventOrTarget.clientX : null);
      const y = (typeof clientY === 'number') ? clientY : (isEvent ? eventOrTarget.clientY : null);

      // 1. Inspect full composedPath (handles Shadow DOM, YouTube, Reddit, custom web components)
      for (const node of path) {
        if (!node || !(node instanceof Element)) continue;

        if (!linkUrl) {
          const u = resolveLinkUrl(node);
          if (u) {
            linkUrl = u;
            linkElement = node;
          }
        }

        if (!videoElement) {
          if (node instanceof HTMLVideoElement) {
            videoElement = node;
            mediaUrl = node.currentSrc || node.src;
          } else if (typeof node.querySelector === 'function') {
            const vid = node.querySelector('video');
            if (vid) {
              videoElement = vid;
              mediaUrl = vid.currentSrc || vid.src;
            }
          }
        }

        if (!mediaUrl && node instanceof HTMLImageElement) {
          mediaUrl = node.currentSrc || node.src;
        }
      }

      // 2. Direct inspection from target
      if (!linkUrl && target instanceof Element) {
        linkUrl = resolveLinkUrl(target);
        if (linkUrl) linkElement = target;
      }

      // 3. Fallback: Elements from point
      if (!linkUrl && typeof document.elementsFromPoint === 'function' && typeof x === 'number' && typeof y === 'number') {
        const stack = document.elementsFromPoint(x, y) || [];
        for (const item of stack) {
          if (!item) continue;
          const u = resolveLinkUrl(item);
          if (u) {
            linkUrl = u;
            linkElement = item;
            break;
          }
        }
      }

      // 4. Video fallback from target or point
      if (!videoElement && target instanceof Element) {
        if (target instanceof HTMLVideoElement) {
          videoElement = target;
          mediaUrl = target.currentSrc || target.src;
        } else if (typeof target.closest === 'function') {
          const vid = target.closest('video') || (typeof target.querySelector === 'function' ? target.querySelector('video') : null);
          if (vid) {
            videoElement = vid;
            mediaUrl = vid.currentSrc || vid.src;
          }
        }
      }
    } catch (err) {
      console.warn('[AMOVE] extractContext error:', err);
    }

    return {
      contextData: {
        linkUrl: linkUrl || null,
        mediaUrl: mediaUrl || null,
        hasVideo: !!videoElement
      },
      contextElements: {
        linkElement: linkElement || null,
        videoElement: videoElement || null
      }
    };
  }

  async function fetchConfig() {
    try {
      if (chrome.runtime?.id) {
        const response = await chrome.runtime.sendMessage({ type: 'GET_CONFIG' });
        if (response && response.config) {
          updateAllConfigs(response.config);
          return;
        }
      }
    } catch (e) {
      // Background SW might still be spinning up
    }

    try {
      if (chrome.storage?.sync) {
        const stored = await chrome.storage.sync.get(null);
        if (stored && Object.keys(stored).length > 0) {
          updateAllConfigs(stored);
        }
      }
    } catch (e) {
      console.warn('[AMOVE] Storage access fallback:', e);
    }
  }

  function updateAllConfigs(newConfig) {
    config = { ...config, ...newConfig };
    if (gestureEngine) gestureEngine.updateConfig(config);
    if (radialMenu) radialMenu.updateConfig(config);
  }

  function isBlacklisted() {
    const currentUrl = window.location.href;
    if (!config.blacklist || !Array.isArray(config.blacklist)) return false;
    return config.blacklist.some(item => item && currentUrl.startsWith(item));
  }

  function listenToStorageChanges() {
    if (chrome.storage?.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync') {
          for (const [key, { newValue }] of Object.entries(changes)) {
            config[key] = newValue;
          }
          if (gestureEngine) gestureEngine.updateConfig(config);
          if (radialMenu) radialMenu.updateConfig(config);
        }
      });
    }
  }

  let draggedLinkUrl = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let suppressNextClick = false;

  function attachEventListeners() {
    window.addEventListener('mousedown', handleMouseDown, { capture: true, passive: false });
    window.addEventListener('mousemove', handleMouseMove, { capture: true, passive: false });
    window.addEventListener('mouseup', handleMouseUp, { capture: true, passive: false });
    window.addEventListener('click', handleClick, { capture: true, passive: false });
    window.addEventListener('auxclick', handleAuxClick, { capture: true, passive: false });
    window.addEventListener('contextmenu', handleContextMenu, { capture: true, passive: false });
    window.addEventListener('keydown', handleKeyDown, { capture: true, passive: false });

    // Super Drag (Drag & drop link to open in background)
    window.addEventListener('dragstart', handleDragStart, { capture: true, passive: true });
    window.addEventListener('dragover', handleDragOver, { capture: true, passive: false });
    window.addEventListener('drop', handleDrop, { capture: true, passive: false });
    window.addEventListener('dragend', handleDragEnd, { capture: true, passive: true });
  }

  function handleClick(e) {
    if (suppressNextClick) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      suppressNextClick = false;
      return false;
    }
  }

  function handleAuxClick(e) {
    if (suppressNextClick) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      suppressNextClick = false;
      return false;
    }
  }

  function handleDragStart(e) {
    if (!config.enabled || isBlacklisted()) return;
    const extracted = extractContext(e);
    draggedLinkUrl = extracted.contextData.linkUrl || null;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  }

  function handleDragOver(e) {
    if (draggedLinkUrl) {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'link';
      }
    }
  }

  function handleDrop(e) {
    if (draggedLinkUrl) {
      const dist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (dist > 15) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        suppressNextClick = true;
        suppressContextMenu = true;
        executeAction('LINK_OPEN_BG', { linkUrl: draggedLinkUrl });
      }
      draggedLinkUrl = null;
    }
  }

  function handleDragEnd() {
    draggedLinkUrl = null;
  }

  function handleMouseDown(e) {
    if (!config.enabled || isBlacklisted()) return;

    // Rocker Gesture: Holding Right Button (or Trigger Button) and clicking Left Button (Button 0)
    if (isMouseDown && e.button === 0) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      suppressContextMenu = true;
      suppressNextClick = true;
      clearTimeout(longPressTimer);

      if (radialMenu && radialMenu.isOpen) {
        radialMenu.close(false);
      }
      if (gestureEngine && gestureEngine.isActive) {
        gestureEngine.cancel();
      }

      const targetLink = currentContext.linkUrl || extractContext(e).contextData.linkUrl || resolveLinkUrl(e.target);
      if (targetLink) {
        executeAction('LINK_OPEN_BG', { linkUrl: targetLink });
      } else {
        executeAction('NAV_BACK');
      }
      isMouseDown = false;
      return;
    }

    if (e.button === config.triggerButton) {
      isMouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
      hasMovedSignificantly = false;

      // Extract contextual data (link, media, video element under cursor)
      const extracted = extractContext(e);
      currentContext = extracted.contextData;
      currentContextElements = extracted.contextElements;

      // Handle radial menu long-press trigger
      const allowRadial = config.radialEnabled && (config.mode === 'radial_only' || config.mode === 'hybrid');
      if (allowRadial) {
        clearTimeout(longPressTimer);
        longPressTimer = setTimeout(() => {
          if (isMouseDown && !hasMovedSignificantly && !gestureEngine.isActive) {
            const savedContext = currentContext;
            const savedElements = currentContextElements;
            radialMenu.open(startX, startY, (action) => {
              executeAction(action, savedContext, savedElements);
            });
            suppressContextMenu = true;
          }
        }, config.radialLongPressMs || 260);
      }
    }
  }

  let radialRafId = null;
  let lastRadialX = 0;
  let lastRadialY = 0;

  function handleMouseMove(e) {
    if (!isMouseDown) return;

    // 1. If Radial Menu is active: update hover locked to display frame rate (60/144 FPS)
    // Zero page DOM layout calculations or reflows.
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

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const distance = Math.hypot(dx, dy);

    if (distance > 8) {
      hasMovedSignificantly = true;
      clearTimeout(longPressTimer);

      const allowGesture = config.gestureEnabled && (config.mode === 'gesture_only' || config.mode === 'hybrid');
      if (allowGesture) {
        if (!gestureEngine.isActive) {
          gestureEngine.start(startX, startY);
          suppressContextMenu = true;
        }
        gestureEngine.addPoint(e.clientX, e.clientY);
      }
    }
  }

  function handleMouseUp(e) {
    if (radialRafId) {
      cancelAnimationFrame(radialRafId);
      radialRafId = null;
    }

    if (e.button === config.triggerButton && isMouseDown) {
      isMouseDown = false;
      clearTimeout(longPressTimer);

      if (radialMenu && radialMenu.isOpen) {
        suppressContextMenu = true;
        suppressNextClick = true;
        radialMenu.close(true);
        return;
      }

      if (gestureEngine && gestureEngine.isActive) {
        const action = gestureEngine.stop();
        if (action) {
          suppressContextMenu = true;
          suppressNextClick = true;
          executeAction(action, currentContext, currentContextElements);
        }
        suppressContextMenu = true;
        return;
      }

      // If user moved significantly without matching a gesture, still prevent context menu
      if (hasMovedSignificantly) {
        suppressContextMenu = true;
        suppressNextClick = true;
      }
    }
  }

  function handleContextMenu(e) {
    if (suppressContextMenu) {
      e.preventDefault();
      e.stopPropagation();
      suppressContextMenu = false;
      return false;
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      if (radialMenu && radialMenu.isOpen) {
        radialMenu.close(false);
        suppressContextMenu = true;
      }
      if (gestureEngine && gestureEngine.isActive) {
        gestureEngine.cancel();
        suppressContextMenu = true;
      }
    }
  }
})();
