document.addEventListener('DOMContentLoaded', async () => {
  const enabled = document.getElementById('toggle-enabled');
  const status = document.getElementById('enabled-label');
  const trigger = document.getElementById('select-trigger');
  const modes = document.querySelectorAll('input[name="app-mode"]');
  const modeHint = document.getElementById('mode-hint');
  const error = document.getElementById('popup-error');
  const hints = {
    hybrid: 'Ctrl ile jest çiz. Menü için tuşa basılı tut.',
    gesture_only: 'Komut çalıştırmak için Ctrl ile fareyi sürükle.',
    radial_only: 'Tuşa basılı tut, seçtiğin dilimde bırak.'
  };

  async function syncControls() {
    const config = AMOVESettings.normalize(await chrome.storage.sync.get(null));
    enabled.checked = config.enabled;
    status.textContent = config.enabled ? 'Etkin' : 'Kapalı';
    trigger.value = String(config.triggerButton);
    modes.forEach(mode => { mode.checked = mode.value === config.mode; });
    modeHint.textContent = hints[config.mode];
  }

  async function save(update) {
    error.hidden = true;
    try {
      await chrome.storage.sync.set(update);
      await syncControls();
    } catch {
      error.textContent = 'Ayar kaydedilemedi.';
      error.hidden = false;
      await syncControls().catch(() => {});
    }
  }

  try {
    await syncControls();
  } catch {
    error.textContent = 'Ayarlar okunamadı.';
    error.hidden = false;
  }

  enabled.addEventListener('change', () => save({ enabled: enabled.checked }));
  trigger.addEventListener('change', () => save({ triggerButton: Number(trigger.value) }));
  modes.forEach(mode => {
    mode.addEventListener('change', () => {
      if (!mode.checked) return;
      modeHint.textContent = hints[mode.value];
      save(AMOVESettings.settingsForMode(mode.value));
    });
  });
  document.getElementById('btn-open-options').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
});
