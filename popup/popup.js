/**
 * AMOVE - Popup Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  const toggleEnabled = document.getElementById('toggle-enabled');
  const toggleTrail = document.getElementById('toggle-trail');
  const selectTrigger = document.getElementById('select-trigger');
  const modeRadios = document.querySelectorAll('input[name="app-mode"]');
  const btnOpenOptions = document.getElementById('btn-open-options');

  // Load config
  const config = await chrome.storage.sync.get(null);

  if (toggleEnabled) toggleEnabled.checked = config.enabled !== false;
  if (toggleTrail) toggleTrail.checked = config.gestureShowArrow !== false;
  if (selectTrigger) selectTrigger.value = String(config.triggerButton ?? 2);

  const currentMode = config.mode || 'hybrid';
  modeRadios.forEach(radio => {
    radio.checked = radio.value === currentMode;
  });

  // Save changes
  toggleEnabled?.addEventListener('change', async (e) => {
    await chrome.storage.sync.set({ enabled: e.target.checked });
  });

  toggleTrail?.addEventListener('change', async (e) => {
    await chrome.storage.sync.set({ gestureShowArrow: e.target.checked });
  });

  selectTrigger?.addEventListener('change', async (e) => {
    await chrome.storage.sync.set({ triggerButton: parseInt(e.target.value, 10) });
  });

  modeRadios.forEach(radio => {
    radio.addEventListener('change', async (e) => {
      if (e.target.checked) {
        const mode = e.target.value;
        const gestureEnabled = mode === 'hybrid' || mode === 'gesture_only';
        const radialEnabled = mode === 'hybrid' || mode === 'radial_only';
        await chrome.storage.sync.set({ mode, gestureEnabled, radialEnabled });
      }
    });
  });

  btnOpenOptions?.addEventListener('click', () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('options/options.html'));
    }
  });
});
