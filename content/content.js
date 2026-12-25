/**
 * Routes a single mouse press to a gesture, pointer trail or radial menu.
 */
(() => {
  if (window.__AMOVE_INITIALIZED__) return;
  window.__AMOVE_INITIALIZED__ = true;

  let stored = {};
  let config = AMOVESettings.normalize();
  let press = null;
  let consumedRelease = null;
  let holdTimer = null;
  let hoverFrame = null;
  let hoverPoint = null;
  let menuContext = null;
  let ready = false;

  const gesture = new GestureEngine();
  const menu = new RadialMenu(config);
  const BUTTON_MASKS = [1, 4, 2];

  initialize();

  async function initialize() {
    const pending = [];
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      if (!ready) pending.push(changes);
      else applyChanges(changes);
    });
    try {
      stored = await chrome.storage.sync.get(null);
    } catch (error) {
      console.warn('[AMOVE] Ayarlar okunamadı:', error);
    }

    for (const changes of pending) mergeChanges(changes);
    pending.length = 0;
    updateConfig();
    ready = true;
    attachEventListeners();
  }

  function mergeChanges(changes) {
    for (const [key, { newValue }] of Object.entries(changes)) {
      if (newValue === undefined) delete stored[key];
      else stored[key] = newValue;
    }
  }

  function applyChanges(changes) {
    mergeChanges(changes);
    updateConfig();
    if (!isEnabled()) cancelInteraction();
  }

  function updateConfig() {
    config = AMOVESettings.normalize(stored);
    menu.updateConfig(config);
  }

  function isEnabled() {
    return config.enabled && !config.blacklist.some(prefix => prefix && location.href.startsWith(prefix));
  }

  function attachEventListeners() {
    const capture = { capture: true, passive: false };
    window.addEventListener('mousedown', handleMouseDown, capture);
    window.addEventListener('mousemove', handleMouseMove, capture);
    window.addEventListener('mouseup', handleMouseUp, capture);
    window.addEventListener('contextmenu', handleContextMenu, capture);
    window.addEventListener('click', handleClick, capture);
    window.addEventListener('auxclick', handleClick, capture);
    window.addEventListener('keydown', handleKeyDown, capture);
    window.addEventListener('blur', cancelInteraction);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelInteraction();
    });
  }

  function extractContext(event) {
    const path = event.composedPath();
    let linkUrl = null;
    let mediaUrl = null;
    let videoElement = null;

    for (const element of path) {
      if (!(element instanceof Element) || element === document.body || element === document.documentElement) continue;
      linkUrl ||= linkFromElement(element);

      if (!videoElement && element instanceof HTMLVideoElement) videoElement = element;
      if (!mediaUrl && (element instanceof HTMLVideoElement || element instanceof HTMLImageElement)) {
        mediaUrl = element.currentSrc || element.src || null;
      }
    }

    if (!videoElement && typeof document.elementsFromPoint === 'function') {
      videoElement = document.elementsFromPoint(event.clientX, event.clientY)
        .find(element => element instanceof HTMLVideoElement) ?? null;
      if (!mediaUrl && videoElement) mediaUrl = videoElement.currentSrc || videoElement.src || null;
    }
    return { data: { linkUrl, mediaUrl }, elements: { videoElement } };
  }

  function linkFromElement(element) {
    const attributes = ['data-href', 'data-url', 'data-link', 'data-permalink', 'data-share-url'];
    if (element.matches('a, area')) attributes.unshift('href', 'xlink:href');
    for (const name of attributes) {
      const raw = element.getAttribute(name)?.trim();
      if (!raw || raw === '#') continue;
      try {
        const url = new URL(raw, document.baseURI);
        if (url.protocol !== 'javascript:' && url.href !== 'about:blank') return url.href;
      } catch {
        // Try the next supported link attribute.
      }
    }
    return null;
  }

  function handleMouseDown(event) {
    consumedRelease = null;
    if (!isEnabled() || press) return;

    if (menu.isOpen) {
      if ((event.button === 0 || event.button === config.triggerButton)
          && menu.containsPoint(event.clientX, event.clientY)) {
        press = { button: event.button, kind: 'menu' };
        suppress(event);
      } else {
        closeMenu();
      }
      return;
    }

    const trigger = event.button === config.triggerButton;
    const willDrawGesture = event.ctrlKey && (trigger || event.button === 0)
      && config.gestureEnabled && config.mode !== 'radial_only';
    if (!willDrawGesture && (!trigger || event.ctrlKey)) return;

    const willOpenMenu = !event.ctrlKey && config.radialEnabled && config.mode !== 'gesture_only';
    press = {
      button: event.button,
      kind: willDrawGesture ? 'pending-gesture' : 'pending-pointer',
      x: event.clientX,
      y: event.clientY,
      config,
      context: willDrawGesture || willOpenMenu ? extractContext(event) : null
    };

    if (willOpenMenu) {
      holdTimer = setTimeout(() => {
        holdTimer = null;
        if (!press || press.kind !== 'pending-pointer' || !isEnabled()) return;
        menuContext = press.context;
        if (menu.open(press.x, press.y)) {
          press.kind = 'menu';
        } else {
          menuContext = null;
        }
      }, config.radialLongPressMs);
    }
  }

  function handleMouseMove(event) {
    if (press && !(event.buttons & BUTTON_MASKS[press.button])) {
      cancelInteraction();
      return;
    }
    if (menu.isOpen) {
      hoverPoint = { x: event.clientX, y: event.clientY };
      if (hoverFrame === null) {
        hoverFrame = requestAnimationFrame(() => {
          hoverFrame = null;
          if (menu.isOpen) menu.updateHover(hoverPoint.x, hoverPoint.y);
        });
      }
      return;
    }
    if (!press || press.kind === 'cancelled') return;

    if (press.kind === 'pending-gesture' || press.kind === 'pending-pointer') {
      const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y);
      if (distance > 8) stopHoldTimer();
      const isGesture = press.kind === 'pending-gesture';
      if (isGesture && !event.ctrlKey) {
        press.kind = 'cancelled';
        return;
      }
      if (distance < (isGesture ? press.config.gestureMinDistance : 15)) return;
      press.kind = isGesture ? 'gesture' : 'pointer';
      gesture.start(press.x, press.y, press.kind, press.config);
    }

    event.preventDefault();
    gesture.addPoint(event.clientX, event.clientY);
  }

  function handleMouseUp(event) {
    if (!press || event.button !== press.button) return;
    const finished = press;
    press = null;
    stopHoldTimer();
    stopHoverFrame();

    if (finished.kind === 'menu') {
      suppressRelease(event);
      const action = menu.selectAt(event.clientX, event.clientY);
      if (action) {
        const context = menuContext;
        closeMenu(true);
        executeAction(action, context?.data, context?.elements);
      } else if (!menu.isOpen) {
        menuContext = null;
      }
    } else if (finished.kind === 'gesture' || finished.kind === 'pointer') {
      suppressRelease(event);
      gesture.addPoint(event.clientX, event.clientY);
      const action = gesture.stop();
      if (action) executeAction(action, finished.context?.data, finished.context?.elements);
    } else if (finished.kind === 'cancelled') {
      suppressRelease(event);
    }
  }

  function suppress(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function suppressRelease(event) {
    suppress(event);
    consumedRelease = { button: event.button, timeStamp: event.timeStamp };
  }

  function followsConsumedRelease(event) {
    return consumedRelease && event.button === consumedRelease.button
      && event.timeStamp - consumedRelease.timeStamp <= 500;
  }

  function handleClick(event) {
    if (followsConsumedRelease(event)) suppress(event);
  }

  function handleContextMenu(event) {
    const rightPressConsumed = press?.button === 2
      && ['menu', 'gesture', 'pointer', 'cancelled'].includes(press.kind);
    if ((event.button === 2 && rightPressConsumed) || followsConsumedRelease(event)) suppress(event);
  }

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || (!press && !menu.isOpen)) return;
    suppress(event);
    stopHoldTimer();
    closeMenu();
    gesture.cancel();
    if (press) press.kind = 'cancelled';
  }

  function stopHoldTimer() {
    if (holdTimer !== null) clearTimeout(holdTimer);
    holdTimer = null;
  }

  function stopHoverFrame() {
    if (hoverFrame !== null) cancelAnimationFrame(hoverFrame);
    hoverFrame = null;
    hoverPoint = null;
  }

  function closeMenu(selected = false) {
    stopHoverFrame();
    menu.close(selected);
    menuContext = null;
  }

  function cancelInteraction() {
    stopHoldTimer();
    closeMenu();
    gesture.cancel();
    press = null;
    consumedRelease = null;
  }
})();
