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

  let gestureEngine = new GestureEngine(config);
  let radialMenu = new RadialMenu(config);

  // Attach event listeners immediately
  attachEventListeners();
  fetchConfig();
  listenToStorageChanges();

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

  function attachEventListeners() {
    window.addEventListener('mousedown', handleMouseDown, { capture: true, passive: false });
    window.addEventListener('mousemove', handleMouseMove, { capture: true, passive: false });
    window.addEventListener('mouseup', handleMouseUp, { capture: true, passive: false });
    window.addEventListener('contextmenu', handleContextMenu, { capture: true, passive: false });
    window.addEventListener('keydown', handleKeyDown, { capture: true, passive: false });
  }

  function handleMouseDown(e) {
    if (!config.enabled || isBlacklisted()) return;

    if (e.button === config.triggerButton) {
      isMouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
      hasMovedSignificantly = false;

      // Handle radial menu long-press trigger
      const allowRadial = config.radialEnabled && (config.mode === 'radial_only' || config.mode === 'hybrid');
      if (allowRadial) {
        clearTimeout(longPressTimer);
        longPressTimer = setTimeout(() => {
          if (isMouseDown && !hasMovedSignificantly && !gestureEngine.isActive) {
            radialMenu.open(startX, startY, (action) => {
              executeAction(action);
            });
            suppressContextMenu = true;
          }
        }, config.radialLongPressMs || 260);
      }
    }
  }

  function handleMouseMove(e) {
    if (!isMouseDown) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const distance = Math.hypot(dx, dy);

    if (radialMenu && radialMenu.isOpen) {
      radialMenu.updateHover(e.clientX, e.clientY);
      return;
    }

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
    if (e.button === config.triggerButton && isMouseDown) {
      isMouseDown = false;
      clearTimeout(longPressTimer);

      if (radialMenu && radialMenu.isOpen) {
        radialMenu.close(true);
        suppressContextMenu = true;
        return;
      }

      if (gestureEngine && gestureEngine.isActive) {
        const action = gestureEngine.stop();
        if (action) {
          executeAction(action);
        }
        suppressContextMenu = true;
        return;
      }

      // If user moved significantly without matching a gesture, still prevent context menu
      if (hasMovedSignificantly) {
        suppressContextMenu = true;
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
