/**
 * Edits the synchronized profile and previews its gestures and radial pages.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const byId = id => document.getElementById(id);
  const nav = document.querySelector('.nav-list');
  const mode = byId('setting-mode');
  const trigger = byId('setting-trigger-btn');
  const pageTabs = byId('radial-page-tabs');
  const pageName = byId('input-page-name');
  const sliceList = byId('radial-slices-list');
  const preview = byId('radial-preview-stage');
  const hoverInfo = byId('stage-hover-info');
  const gestureTable = byId('gestures-table-body');
  const status = byId('save-status');
  const sounds = new RadialSoundEffects();
  const controls = [
    ['mode', 'setting-mode'],
    ['triggerButton', 'setting-trigger-btn'],
    ['gestureTrailColor', 'setting-trail-color'],
    ['gestureTrailWidth', 'setting-trail-width', 'val-trail-width', 'px'],
    ['gestureShowTooltip', 'setting-show-tooltip'],
    ['radialLongPressMs', 'setting-radial-delay', 'val-radial-delay', ' ms'],
    ['radialRadius', 'setting-radial-radius', 'val-radial-radius', ' px'],
    ['radialSoundEnabled', 'setting-radial-sound']
  ];

  let stored = {};
  let config;
  let pageIndex = 0;
  let statusTimer;
  let writes = Promise.resolve();
  const pendingChanges = [];

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    if (config) applyStorageChanges(changes);
    else pendingChanges.push(changes);
  });

  try {
    stored = await chrome.storage.sync.get(null);
  } catch (error) {
    showStatus('Ayarlar okunamadı.', true);
  }
  for (const changes of pendingChanges) mergeStorageChanges(changes);
  pendingChanges.length = 0;
  config = AMOVESettings.normalize(stored);

  initNavigation();
  initGestureEditor();
  initRadialEditor();
  initSettings();
  initBackup();
  renderSettings();
  renderGestures();
  renderRadial();

  function mergeStorageChanges(changes) {
    for (const [key, { newValue }] of Object.entries(changes)) {
      if (newValue === undefined) delete stored[key];
      else stored[key] = newValue;
    }
  }

  function applyStorageChanges(changes) {
    mergeStorageChanges(changes);
    refreshConfig();
  }

  function refreshConfig() {
    const previous = config;
    config = AMOVESettings.normalize(stored);
    if (JSON.stringify(previous.gestures) !== JSON.stringify(config.gestures)) renderGestures();
    if (JSON.stringify(previous.radialPages) !== JSON.stringify(config.radialPages)) {
      pageIndex = Math.min(pageIndex, config.radialPages.length - 1);
      renderRadial();
    } else if (previous.radialRadius !== config.radialRadius) {
      renderPreview();
    }
    renderSettings(previous);
  }

  function save(update) {
    writes = writes.then(async () => {
      const patch = typeof update === 'function' ? update(config) : update;
      await chrome.storage.sync.set(patch);
      Object.assign(stored, patch);
      refreshConfig();
      showStatus('Değişiklikler kaydedildi.');
      return true;
    }).catch(error => {
      console.warn('[AMOVE] Ayarlar kaydedilemedi:', error);
      renderSettings();
      renderGestures();
      renderRadial();
      showStatus('Ayarlar kaydedilemedi.', true);
      return false;
    });
    return writes;
  }

  function showStatus(message, error = false) {
    status.querySelector('span').textContent = message;
    status.classList.toggle('error', error);
    status.classList.add('visible');
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status.classList.remove('visible'), error ? 4500 : 1400);
  }

  function colorInputValue(color) {
    return color.length === 4 ? '#' + Array.from(color.slice(1), char => char.repeat(2)).join('') : color;
  }

  function initNavigation() {
    const titles = {
      'tab-radial': ['Dairesel menü', 'Tetikleyici tuşa hareketsiz basılı tutarak menüyü aç.'],
      'tab-gestures': ['Çizim jestleri', 'Ctrl ile tetikleyici tuşu veya sol tuşu basılı tutarak jest çiz.'],
      'tab-settings': ['Davranış', 'Fare tuşunu, çalışma modunu ve görsel geri bildirimi ayarla.'],
      'tab-advanced': ['Profil', 'Ayarlarını yedekle ve AMOVE’un çalışacağı siteleri yönet.']
    };
    nav.addEventListener('click', event => {
      const button = event.target.closest('[data-tab]');
      if (!button) return;
      const selected = button.dataset.tab;
      nav.querySelectorAll('[data-tab]').forEach(item => {
        item.classList.toggle('active', item === button);
        if (item === button) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.toggle('active', pane.id === selected));
      const [title, description] = titles[selected];
      byId('page-title').textContent = title;
      byId('page-subtitle').textContent = description;
      if (selected === 'tab-radial') renderPreview();
    });
  }

  function setActionOptions(select, selected = '', forGesture = false) {
    select.replaceChildren();
    const groups = new Map();
    for (const [key, definition] of Object.entries(ACTION_DEFINITIONS)) {
      if (forGesture && definition.radialOnly && key !== selected) continue;
      let group = groups.get(definition.category);
      if (!group) {
        group = document.createElement('optgroup');
        group.label = definition.category;
        groups.set(definition.category, group);
        select.append(group);
      }
      const option = new Option(definition.name, key, false, key === selected);
      option.disabled = forGesture && Boolean(definition.radialOnly);
      group.append(option);
    }
    if (selected && !getActionDefinition(selected)) {
      const option = new Option(selected, selected, false, true);
      option.disabled = true;
      select.append(option);
    }
  }

  function renderGestures() {
    const rows = config.gestures.map((gesture, index) => {
      const row = document.createElement('tr');
      row.dataset.index = index;
      row.innerHTML = `
        <td><span class="pattern-pill"></span></td>
        <td><span class="arrow-seq"></span></td>
        <td><select class="field row-action-select" aria-label="Jest eylemi"></select></td>
        <td><span class="category-badge"></span></td>
        <td><button type="button" class="delete-button" title="Jesti sil" aria-label="Jesti sil">${renderSvgIcon('x', 16)}</button></td>
      `;
      row.querySelector('.pattern-pill').textContent = gesture.gesture;
      row.querySelector('.arrow-seq').textContent = GesturePattern.arrows(gesture.gesture);
      row.querySelector('.category-badge').textContent = getActionDefinition(gesture.action)?.category || 'Özel';
      setActionOptions(row.querySelector('select'), gesture.action, true);
      return row;
    });
    gestureTable.replaceChildren(...rows);
    if (!rows.length) {
      const empty = gestureTable.insertRow().insertCell();
      empty.colSpan = 5;
      empty.className = 'empty-gestures';
      empty.textContent = 'Henüz kayıtlı jest yok.';
    }
    byId('gestures-count-label').textContent = String(rows.length);
  }

  function initGestureEditor() {
    const panel = byId('add-gesture-panel');
    const openButton = byId('btn-show-add-gesture');
    const input = byId('input-gesture-code');
    const select = byId('select-gesture-action');
    const saveButton = byId('btn-save-new-gesture');
    const canvas = byId('recorder-canvas');
    const ctx = canvas.getContext('2d');
    let pointerId = null;
    let previous;
    let pattern;
    setActionOptions(select, '', true);

    function setCode(code) {
      input.value = code;
      byId('recorded-gesture-code').textContent = code ? `(${code})` : '';
      byId('recorded-arrows').textContent = GesturePattern.arrows(code) || '-';
      saveButton.disabled = !code;
    }

    function clearRecording() {
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
      pointerId = null;
      setCode('');
    }

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
      };
    }

    function closeRecorder() {
      clearRecording();
      panel.classList.add('hidden');
      openButton.setAttribute('aria-expanded', 'false');
      openButton.focus();
    }

    openButton.addEventListener('click', () => {
      if (!panel.classList.contains('hidden')) {
        closeRecorder();
        return;
      }
      panel.classList.remove('hidden');
      openButton.setAttribute('aria-expanded', 'true');
      clearRecording();
      input.focus();
    });
    byId('btn-close-add-gesture').addEventListener('click', closeRecorder);
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeRecorder();
    });
    byId('btn-clear-recording').addEventListener('click', clearRecording);
    input.addEventListener('input', () => {
      setCode(input.value.toUpperCase().replace(/[^UDLR]/g, '').replace(/([UDLR])\1+/g, '$1'));
    });

    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pointerId !== null) return;
      clearRecording();
      pointerId = event.pointerId;
      canvas.setPointerCapture(pointerId);
      previous = point(event);
      pattern = new GesturePattern(previous.x, previous.y, config.gestureMinDistance);
      if (ctx) {
        ctx.strokeStyle = '#ff8278';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
      }
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== pointerId) return;
      const current = point(event);
      if (ctx) {
        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);
        ctx.stroke();
      }
      previous = current;
      if (pattern.addPoint(current.x, current.y)) setCode(pattern.code);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(type, event => {
        if (event.pointerId === pointerId) pointerId = null;
      });
    }

    saveButton.addEventListener('click', async () => {
      const gesture = input.value;
      const action = select.value;
      const definition = getActionDefinition(action);
      if (!gesture || !definition || definition.radialOnly) return;
      const saved = await save(current => {
        const gestures = current.gestures.slice();
        const index = gestures.findIndex(item => item.gesture === gesture);
        const item = { gesture, action, name: definition.name, icon: definition.icon };
        if (index < 0) gestures.push(item);
        else gestures[index] = item;
        return { gestures };
      });
      if (saved) closeRecorder();
    });
    gestureTable.addEventListener('change', event => {
      const select = event.target.closest('select');
      if (!select) return;
      const index = Number(select.closest('tr').dataset.index);
      const gesture = config.gestures[index]?.gesture;
      const action = select.value;
      const definition = getActionDefinition(action);
      if (!gesture || !definition || definition.radialOnly) return;
      save(current => ({
        gestures: current.gestures.map(item => item.gesture === gesture
          ? { ...item, action, name: definition.name, icon: definition.icon } : item)
      }));
    });
    gestureTable.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const index = Number(button.closest('tr').dataset.index);
      const gesture = config.gestures[index]?.gesture;
      save(current => ({ gestures: current.gestures.filter(item => item.gesture !== gesture) }));
    });
  }

  function editPage(id, edit) {
    return save(current => ({
      radialPages: current.radialPages.map(page => page.id === id ? edit(page) : page)
    }));
  }

  function initRadialEditor() {
    pageTabs.addEventListener('click', event => {
      const button = event.target.closest('button[data-index]');
      if (!button) return;
      pageIndex = Number(button.dataset.index);
      renderRadial();
    });
    pageName.addEventListener('change', () => {
      const name = pageName.value;
      editPage(config.radialPages[pageIndex].id, page => ({ ...page, name }));
    });

    byId('btn-add-page').addEventListener('click', async () => {
      const id = crypto.randomUUID();
      const saved = await save(current => {
        const defaults = AMOVESettings.normalize().radialPages[0].items;
        const items = ['TAB_NEW', 'TAB_CLOSE', 'NAV_BACK', 'NAV_FORWARD']
          .map(action => defaults.find(item => item.action === action));
        return { radialPages: [...current.radialPages, { id, name: `Sayfa ${current.radialPages.length + 1}`, items }] };
      });
      if (saved) {
        pageIndex = config.radialPages.findIndex(page => page.id === id);
        renderRadial();
      }
    });
    byId('btn-delete-page').addEventListener('click', () => {
      const { id, name } = config.radialPages[pageIndex];
      if (config.radialPages.length < 2 || !confirm(`“${name}” sayfası silinsin mi?`)) return;
      save(current => ({
        radialPages: current.radialPages.length < 2
          ? current.radialPages : current.radialPages.filter(page => page.id !== id)
      }));
    });
    byId('btn-add-radial-slice').addEventListener('click', () => {
      const item = { id: crypto.randomUUID(), label: 'Yeni Eylem', action: 'TAB_NEW', icon: 'plus', color: '#6366f1' };
      editPage(config.radialPages[pageIndex].id, page => ({ ...page, items: [...page.items, item] }));
    });
    sliceList.addEventListener('change', event => {
      const input = event.target;
      const card = input.closest('[data-index]');
      if (!card) return;
      const page = config.radialPages[pageIndex];
      const id = page.items[Number(card.dataset.index)]?.id;
      const value = input.value;
      const definition = getActionDefinition(value);
      editPage(page.id, current => ({
        ...current,
        items: current.items.map(item => {
          if (item.id !== id) return item;
          if (input.matches('.slice-name-input')) return { ...item, label: value };
          if (input.matches('.slice-color-picker')) return { ...item, color: value };
          if (!input.matches('.slice-action-select') || !definition) return item;
          const label = !item.label || item.label === 'Yeni Eylem' ? definition.name : item.label;
          return { ...item, action: value, icon: definition.icon, label };
        })
      }));
    });
    sliceList.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const page = config.radialPages[pageIndex];
      const id = page.items[Number(button.closest('[data-index]').dataset.index)]?.id;
      editPage(page.id, current => ({ ...current, items: current.items.filter(item => item.id !== id) }));
    });
    byId('menu-preset').addEventListener('change', async event => {
      const select = event.target;
      const preset = Number(select.value);
      select.value = '';
      if (!preset || !confirm('Hazır şablon mevcut menü sayfalarının yerini alacak. Uygulansın mı?')) return;
      const [general, media] = AMOVESettings.normalize().radialPages;
      let pages = [general, media];
      if (preset === 6) {
        pages = [{ ...general, name: 'Genel', items: general.items.filter(item => !['TAB_REOPEN', 'LINK_OPEN_BG'].includes(item.action)) }];
      } else if (preset === 8) {
        pages = [general];
      } else if (preset === 10) {
        const extra = media.items.filter(item => ['COPY_URL', 'VIDEO_PIP'].includes(item.action));
        pages = [{ ...general, items: [...general.items.slice(0, 6), ...extra, ...general.items.slice(6)] }];
      }
      pageIndex = 0;
      if (await save({ radialPages: pages })) renderRadial();
    });
    preview.addEventListener('wheel', event => {
      if (config.radialPages.length <= 1 || event.deltaY === 0) return;
      event.preventDefault();
      const count = config.radialPages.length;
      pageIndex = (pageIndex + Math.sign(event.deltaY) + count) % count;
      if (config.radialSoundEnabled) sounds.playPageSwitch();
      renderRadial();
    }, { passive: false });
  }

  function renderRadial() {
    const page = config.radialPages[pageIndex];
    const tabs = config.radialPages.map((item, index) => {
      const button = document.createElement('button');
      button.className = 'page-tab-btn';
      button.classList.toggle('active', index === pageIndex);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === pageIndex));
      button.dataset.index = index;
      button.innerHTML = '<span></span><span class="page-tab-count"></span>';
      button.firstElementChild.textContent = item.name || `Sayfa ${index + 1}`;
      button.lastElementChild.textContent = String(item.items.length);
      return button;
    });
    pageTabs.replaceChildren(...tabs);
    pageName.value = page.name;
    byId('btn-delete-page').hidden = tabs.length <= 1;

    const cards = page.items.map((item, index) => {
      const card = document.createElement('div');
      card.className = 'slice-row';
      card.dataset.index = index;
      card.innerHTML = `
        <span class="slice-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="slice-icon">${renderSvgIcon(item.icon, 16, '#dcf493')}</span>
        <input class="field slice-name-input" type="text" placeholder="Dilim etiketi" aria-label="Dilim ${index + 1} etiketi">
        <select class="field slice-action-select" aria-label="Dilim ${index + 1} eylemi"></select>
        <input type="color" class="slice-color-picker" aria-label="Dilim ${index + 1} rengi">
        <button type="button" class="delete-button" title="Dilimi sil" aria-label="Dilim ${index + 1} öğesini sil">${renderSvgIcon('x', 16)}</button>
      `;
      card.querySelector('.slice-name-input').value = item.label;
      card.querySelector('.slice-color-picker').value = colorInputValue(item.color || '#6366f1');
      setActionOptions(card.querySelector('select'), item.action);
      return card;
    });
    sliceList.replaceChildren(...cards);
    if (!cards.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-slices';
      empty.textContent = 'Bu sayfada henüz dilim yok.';
      sliceList.append(empty);
    }
    byId('slice-count-label').textContent = String(cards.length);
    renderPreview();
  }

  function renderPreview(radius = config.radialRadius) {
    const page = config.radialPages[pageIndex];
    const count = page.items.length;
    const size = radius * 2 + 50;
    const hint = config.radialPages.length > 1 ? 'Tekerlekle sayfa değiştir.' : 'Eylemi görmek için dilimin üzerine gel.';
    hoverInfo.textContent = hint;
    byId('preview-page').textContent = page.name || `Sayfa ${pageIndex + 1}`;
    preview.style.setProperty('--preview-size', `${size}px`);
    preview.style.setProperty('--hub-size', `${(RADIAL_INNER_RADIUS * 2 - 4) / size * 100}%`);
    if (!count) {
      preview.textContent = 'Bu sayfada henüz dilim yok.';
      return;
    }

    const sectors = getRadialSectors(count, radius, size);
    const paths = sectors.map(({ path }, index) => `<path class="preview-sector" data-index="${index}" d="${path}"/>`);
    const labels = sectors.map(({ x, y }, index) => `
      <div class="preview-item${count >= 10 ? ' dense' : ''}" style="left: ${x / size * 100}%; top: ${y / size * 100}%;">
        ${renderSvgIcon(page.items[index].icon, count >= 10 ? 18 : 20, '#dcf493')}
        <span></span>
      </div>
    `);
    preview.innerHTML = `
      <svg class="preview-ring" viewBox="0 0 ${size} ${size}">${paths.join('')}</svg>
      <div class="preview-center-hub">${config.radialPages.length > 1 ? `${pageIndex + 1}/${config.radialPages.length}` : '<span></span>'}</div>
      ${labels.join('')}
    `;

    const slices = preview.querySelectorAll('.preview-sector');
    const overlay = preview.querySelectorAll('.preview-item');
    const hub = preview.querySelector('.preview-center-hub');
    page.items.forEach((item, index) => {
      const slice = slices[index];
      const overlayItem = overlay[index];
      const color = item.color || '#6366f1';
      overlayItem.querySelector('span').textContent = item.label;
      slice.style.setProperty('--slice-color', color);
      overlayItem.style.setProperty('--slice-color', color);
      slice.addEventListener('mouseenter', () => {
        if (config.radialSoundEnabled) sounds.playHover();
        slice.classList.add('active');
        overlayItem.classList.add('active');
        hub.style.borderColor = color;
        hoverInfo.textContent = `${item.label} → ${getActionDefinition(item.action)?.name || item.action}`;
      });
      slice.addEventListener('mouseleave', () => {
        slice.classList.remove('active');
        overlayItem.classList.remove('active');
        hub.style.borderColor = '';
        hoverInfo.textContent = hint;
      });
      slice.addEventListener('click', () => {
        if (config.radialSoundEnabled) sounds.playSelect();
      });
    });
  }

  function renderSettings(previous) {
    for (const [key, id, valueId, unit] of controls) {
      if (previous?.[key] === config[key]) continue;
      const control = byId(id);
      if (control.type === 'checkbox') control.checked = config[key];
      else if (control.type === 'color') control.value = colorInputValue(config[key]);
      else control.value = String(config[key]);
      if (valueId) byId(valueId).textContent = `${config[key]}${unit}`;
    }
    if (!previous || JSON.stringify(previous.blacklist) !== JSON.stringify(config.blacklist)) {
      byId('setting-blacklist').value = config.blacklist.join('\n');
    }
    const extensionStatus = byId('extension-status');
    extensionStatus.textContent = config.enabled ? 'Eklenti etkin' : 'Eklenti kapalı';
    extensionStatus.parentElement.classList.toggle('enabled', config.enabled);
  }

  function initSettings() {
    mode.addEventListener('change', () => save(AMOVESettings.settingsForMode(mode.value)));
    trigger.addEventListener('change', () => save({ triggerButton: Number(trigger.value) }));

    for (const [key, id, valueId, unit] of controls.slice(2)) {
      const control = byId(id);
      control.addEventListener('change', () => {
        let value = control.value;
        if (control.type === 'checkbox') value = control.checked;
        if (control.type === 'range') value = Number(control.value);
        save({ [key]: value });
      });
      if (valueId) {
        control.addEventListener('input', () => {
          byId(valueId).textContent = control.value + unit;
          if (key === 'radialRadius') renderPreview(Number(control.value));
        });
      }
    }

    byId('btn-save-blacklist').addEventListener('click', () => {
      const blacklist = byId('setting-blacklist').value.split('\n').map(line => line.trim()).filter(Boolean);
      save({ blacklist });
    });
    byId('btn-test-sound').addEventListener('click', () => sounds.playOpen());
    byId('btn-test-sound-close').addEventListener('click', () => sounds.playClose());
  }

  function initBackup() {
    byId('btn-export-config').addEventListener('click', async () => {
      await writes;
      const link = document.createElement('a');
      const file = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      link.href = url;
      link.download = `amove_settings_${Date.now()}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    byId('input-import-config').addEventListener('change', async event => {
      const input = event.target;
      const file = input.files[0];
      if (!file) return;
      try {
        const imported = JSON.parse(await file.text());
        const patch = AMOVESettings.readPatch(imported, action => Boolean(getActionDefinition(action)));
        await save(patch);
      } catch (error) {
        showStatus(error instanceof SyntaxError ? 'Geçersiz JSON yedeği.' : error.message, true);
      } finally {
        input.value = '';
      }
    });
    byId('btn-reset-defaults').addEventListener('click', () => {
      if (confirm('Tüm jestler ve ayarlar varsayılana sıfırlansın mı?')) {
        pageIndex = 0;
        save(AMOVESettings.normalize());
      }
    });
  }
});
