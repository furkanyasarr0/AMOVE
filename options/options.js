/**
 * AMOVE - Options Page Controller
 * Manages Gesture configuration, Radial menu editor, live previews, and profile backup.
 */

document.addEventListener('DOMContentLoaded', async () => {
  let config = {};

  // Tab Navigation Elements
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');
  const saveStatus = document.getElementById('save-status');

  // Badges & Counters
  const badgeRadialCount = document.getElementById('badge-radial-count');
  const badgeGesturesCount = document.getElementById('badge-gestures-count');
  const sliceCountLabel = document.getElementById('slice-count-label');
  const gesturesCountLabel = document.getElementById('gestures-count-label');

  // Gestures Tab Elements
  const gesturesTableBody = document.getElementById('gestures-table-body');
  const btnShowAddGesture = document.getElementById('btn-show-add-gesture');
  const addGesturePanel = document.getElementById('add-gesture-panel');
  const btnCloseAddGesture = document.getElementById('btn-close-add-gesture');
  const recorderCanvas = document.getElementById('recorder-canvas');
  const recordedGestureCode = document.getElementById('recorded-gesture-code');
  const recordedArrows = document.getElementById('recorded-arrows');
  const inputGestureCode = document.getElementById('input-gesture-code');
  const selectGestureAction = document.getElementById('select-gesture-action');
  const btnSaveNewGesture = document.getElementById('btn-save-new-gesture');
  const btnClearRecording = document.getElementById('btn-clear-recording');

  // Radial Menu Elements
  const radialPreviewStage = document.getElementById('radial-preview-stage');
  const stageHoverInfo = document.getElementById('stage-hover-info');
  const radialSlicesList = document.getElementById('radial-slices-list');
  const btnAddRadialSlice = document.getElementById('btn-add-radial-slice');
  const presetPills = document.querySelectorAll('.pill-btn');

  // Settings Elements
  const settingMode = document.getElementById('setting-mode');
  const settingTriggerBtn = document.getElementById('setting-trigger-btn');
  const settingTrailColor = document.getElementById('setting-trail-color');
  const settingTrailWidth = document.getElementById('setting-trail-width');
  const valTrailWidth = document.getElementById('val-trail-width');
  const settingShowTooltip = document.getElementById('setting-show-tooltip');
  const settingRadialDelay = document.getElementById('setting-radial-delay');
  const valRadialDelay = document.getElementById('val-radial-delay');
  const settingRadialRadius = document.getElementById('setting-radial-radius');
  const valRadialRadius = document.getElementById('val-radial-radius');

  // Advanced & Backup Elements
  const settingBlacklist = document.getElementById('setting-blacklist');
  const btnSaveBlacklist = document.getElementById('btn-save-blacklist');
  const btnExportConfig = document.getElementById('btn-export-config');
  const inputImportConfig = document.getElementById('input-import-config');
  const btnResetDefaults = document.getElementById('btn-reset-defaults');

  // Load initial settings
  await loadConfig();
  initTabs();
  initActionDropdowns();
  renderGesturesTable();
  renderRadialEditor();
  renderRadialPreview();
  initSettingsControls();
  initGestureRecorder();
  initBackup();
  initPresets();
  updateCounters();

  async function loadConfig() {
    config = await chrome.storage.sync.get(null);
    if (!config || Object.keys(config).length === 0 || !config.gestures) {
      config = (typeof DEFAULT_CONFIG !== 'undefined') ? JSON.parse(JSON.stringify(DEFAULT_CONFIG)) : {
        enabled: true,
        mode: 'hybrid',
        triggerButton: 2,
        gestureEnabled: true,
        radialEnabled: true,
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
    }
  }

  async function saveConfig() {
    await chrome.storage.sync.set(config);
    showSaveBadge();
    updateCounters();
  }

  function showSaveBadge() {
    if (saveStatus) {
      saveStatus.classList.add('visible');
      setTimeout(() => {
        saveStatus.classList.remove('visible');
      }, 1400);
    }
  }

  function updateCounters() {
    const radialCount = (config.radialItems || []).length;
    const gesturesCount = (config.gestures || []).length;

    if (badgeRadialCount) badgeRadialCount.textContent = String(radialCount);
    if (sliceCountLabel) sliceCountLabel.textContent = String(radialCount);
    if (badgeGesturesCount) badgeGesturesCount.textContent = String(gesturesCount);
    if (gesturesCountLabel) gesturesCountLabel.textContent = String(gesturesCount);
  }

  // Tabs logic
  function initTabs() {
    const titles = {
      'tab-radial': { title: 'Dairesel Menü (Radial / Pie Menu)', sub: 'Sağ fare tuşuna basılı tuttuğunuzda imleç etrafında açılan akıllı kısayol çarkı' },
      'tab-gestures': { title: 'Vivaldi Tarzı Çizim Jestleri', sub: 'Sağ tuşa basılı tutup fareyi sürükleyerek yön okları eşliğinde anında komut çalıştırın' },
      'tab-settings': { title: 'Görünüm ve Davranış Ayarları', sub: 'Çalışma modu, neon çizgi rengi, kalınlık ve menü gecikme sürelerini özelleştirin' },
      'tab-advanced': { title: 'Kara Liste ve Yedekleme', sub: 'Hariç tutulacak siteler ve profil ayarlarınızı JSON olarak dışa/içe aktarma' }
    };

    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        navBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetTab = btn.dataset.tab;
        const targetPane = document.getElementById(targetTab);
        if (targetPane) targetPane.classList.add('active');

        const info = titles[targetTab];
        if (info) {
          if (pageTitle) pageTitle.textContent = info.title;
          if (pageSubtitle) pageSubtitle.textContent = info.sub;
        }

        if (targetTab === 'tab-radial') {
          renderRadialPreview();
        }
      });
    });
  }

  function initActionDropdowns() {
    let optionsHtml = '';
    const categories = {};

    for (const [key, def] of Object.entries(ACTION_DEFINITIONS)) {
      if (!categories[def.category]) categories[def.category] = [];
      categories[def.category].push({ key, ...def });
    }

    for (const [cat, actions] of Object.entries(categories)) {
      optionsHtml += `<optgroup label="${cat}">`;
      for (const act of actions) {
        optionsHtml += `<option value="${act.key}">${act.name}</option>`;
      }
      optionsHtml += `</optgroup>`;
    }

    if (selectGestureAction) selectGestureAction.innerHTML = optionsHtml;
  }

  // Gestures rendering
  function renderGesturesTable() {
    if (!gesturesTableBody) return;
    gesturesTableBody.innerHTML = '';

    const arrowMap = { U: '↑', D: '↓', L: '←', R: '→' };

    (config.gestures || []).forEach((g, index) => {
      const tr = document.createElement('tr');
      const arrows = g.gesture.split('').map(c => arrowMap[c] || c).join(' ');
      const actionDef = ACTION_DEFINITIONS[g.action] || { name: g.action, category: 'Özel', icon: 'arrow-right' };

      let actionSelectOptions = '';
      for (const [key, def] of Object.entries(ACTION_DEFINITIONS)) {
        actionSelectOptions += `<option value="${key}" ${key === g.action ? 'selected' : ''}>${def.name}</option>`;
      }

      tr.innerHTML = `
        <td><span class="pattern-pill">${g.gesture}</span></td>
        <td><span class="arrow-seq">${arrows}</span></td>
        <td>
          <select class="form-input row-action-select" data-index="${index}" style="width: 100%; max-width: 240px; padding: 6px 10px;">
            ${actionSelectOptions}
          </select>
        </td>
        <td><span class="category-badge">${actionDef.category}</span></td>
        <td style="text-align: right;">
          <button class="btn-delete-item" data-index="${index}" title="Jesti Sil">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      `;

      gesturesTableBody.appendChild(tr);
    });

    // Change handlers
    gesturesTableBody.querySelectorAll('.row-action-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        const newAction = e.target.value;
        config.gestures[idx].action = newAction;
        config.gestures[idx].name = ACTION_DEFINITIONS[newAction]?.name || newAction;
        config.gestures[idx].icon = ACTION_DEFINITIONS[newAction]?.icon || 'arrow-right';
        await saveConfig();
      });
    });

    gesturesTableBody.querySelectorAll('.btn-delete-item').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const idx = parseInt(e.currentTarget.dataset.index, 10);
        config.gestures.splice(idx, 1);
        await saveConfig();
        renderGesturesTable();
      });
    });
  }

  // Add Gesture Modal & Live Drawing Pad
  function initGestureRecorder() {
    btnShowAddGesture?.addEventListener('click', () => {
      addGesturePanel.classList.remove('hidden');
      clearRecording();
    });

    btnCloseAddGesture?.addEventListener('click', () => {
      addGesturePanel.classList.add('hidden');
    });

    btnClearRecording?.addEventListener('click', clearRecording);

    inputGestureCode?.addEventListener('input', (e) => {
      const val = e.target.value.toUpperCase().replace(/[^UDLR]/g, '');
      e.target.value = val;
      updateRecordingPreview(val);
    });

    btnSaveNewGesture?.addEventListener('click', async () => {
      const gesture = inputGestureCode.value.trim().toUpperCase();
      const action = selectGestureAction.value;
      if (!gesture || !action) return;

      const existingIdx = config.gestures.findIndex(g => g.gesture === gesture);
      const actionDef = ACTION_DEFINITIONS[action] || {};

      if (existingIdx >= 0) {
        config.gestures[existingIdx] = {
          gesture,
          action,
          name: actionDef.name || action,
          icon: actionDef.icon || 'arrow-right'
        };
      } else {
        config.gestures.push({
          gesture,
          action,
          name: actionDef.name || action,
          icon: actionDef.icon || 'arrow-right'
        });
      }

      await saveConfig();
      renderGesturesTable();
      addGesturePanel.classList.add('hidden');
    });

    if (!recorderCanvas) return;
    const ctx = recorderCanvas.getContext('2d');
    let isDrawing = false;
    let points = [];
    let directions = [];
    let lastAnchor = null;

    recorderCanvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDrawing = true;
      const rect = recorderCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      points = [{ x, y }];
      directions = [];
      lastAnchor = { x, y };
      ctx.clearRect(0, 0, recorderCanvas.width, recorderCanvas.height);
    });

    recorderCanvas.addEventListener('mousemove', (e) => {
      if (!isDrawing) return;
      const rect = recorderCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      points.push({ x, y });

      ctx.clearRect(0, 0, recorderCanvas.width, recorderCanvas.height);
      ctx.strokeStyle = config.gestureTrailColor || '#6366f1';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = config.gestureTrailColor || '#6366f1';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      const dx = x - lastAnchor.x;
      const dy = y - lastAnchor.y;
      const dist = Math.hypot(dx, dy);

      if (dist >= 18) {
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        let dir = null;
        if (angle >= -45 && angle <= 45) dir = 'R';
        else if (angle > 45 && angle < 135) dir = 'D';
        else if (angle >= 135 || angle <= -135) dir = 'L';
        else if (angle > -135 && angle < -45) dir = 'U';

        if (dir && dir !== directions[directions.length - 1]) {
          directions.push(dir);
          lastAnchor = { x, y };
          const code = directions.join('');
          inputGestureCode.value = code;
          updateRecordingPreview(code);
        }
      }
    });

    window.addEventListener('mouseup', () => {
      if (isDrawing) isDrawing = false;
    });

    function clearRecording() {
      if (ctx) ctx.clearRect(0, 0, recorderCanvas.width, recorderCanvas.height);
      points = [];
      directions = [];
      lastAnchor = null;
      inputGestureCode.value = '';
      updateRecordingPreview('');
    }

    function updateRecordingPreview(code) {
      if (recordedGestureCode) recordedGestureCode.textContent = code ? `(${code})` : '';
      const arrowMap = { U: '↑', D: '↓', L: '←', R: '→' };
      if (recordedArrows) recordedArrows.textContent = code ? code.split('').map(c => arrowMap[c] || c).join(' ') : '-';
      if (btnSaveNewGesture) btnSaveNewGesture.disabled = code.length === 0;
    }
  }

  // Radial Presets (4, 6, 8)
  function initPresets() {
    presetPills.forEach(pill => {
      pill.addEventListener('click', async () => {
        presetPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const count = parseInt(pill.dataset.preset, 10);
        if (count === 4) {
          config.radialItems = [
            { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
            { id: 2, label: 'İleri', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
            { id: 3, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
            { id: 4, label: 'Geri', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' }
          ];
        } else if (count === 6) {
          config.radialItems = [
            { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
            { id: 2, label: 'İleri', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
            { id: 3, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
            { id: 4, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
            { id: 5, label: 'Geri', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
            { id: 6, label: 'Yukarı', action: 'SCROLL_TOP', icon: 'arrow-up', color: '#06b6d4' }
          ];
        } else {
          config.radialItems = [
            { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
            { id: 2, label: 'Kapatılanı Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw', color: '#10b981' },
            { id: 3, label: 'İleri', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
            { id: 4, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
            { id: 5, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
            { id: 6, label: 'URL Kopyala', action: 'COPY_URL', icon: 'link', color: '#8b5cf6' },
            { id: 7, label: 'Geri', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
            { id: 8, label: 'Yukarı Kaydır', action: 'SCROLL_TOP', icon: 'arrow-up', color: '#06b6d4' }
          ];
        }
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });
  }

  // Radial Menu Editor & Live Preview
  function renderRadialEditor() {
    if (!radialSlicesList) return;
    radialSlicesList.innerHTML = '';

    (config.radialItems || []).forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'modern-slice-card';

      let actionOptions = '';
      for (const [key, def] of Object.entries(ACTION_DEFINITIONS)) {
        actionOptions += `<option value="${key}" ${key === item.action ? 'selected' : ''}>${def.name}</option>`;
      }

      card.innerHTML = `
        <span class="slice-idx-badge">#${index + 1}</span>
        <div class="slice-icon-box">
          ${renderSvgIcon(item.icon, 20, item.color || '#ffffff')}
        </div>
        <div class="slice-fields">
          <input type="text" class="form-input slice-name-input" value="${item.label}" data-index="${index}" placeholder="Etiket">
          <select class="form-input slice-action-select" data-index="${index}">
            ${actionOptions}
          </select>
          <div class="color-input-wrapper">
            <input type="color" class="slice-color-picker" value="${item.color || '#6366f1'}" data-index="${index}">
          </div>
        </div>
        <button class="btn-delete-item btn-delete-slice" data-index="${index}" title="Dilimi Sil">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      `;

      radialSlicesList.appendChild(card);
    });

    radialSlicesList.querySelectorAll('.slice-name-input').forEach(input => {
      input.addEventListener('input', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        config.radialItems[idx].label = e.target.value;
        await saveConfig();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.slice-action-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        const act = e.target.value;
        config.radialItems[idx].action = act;
        config.radialItems[idx].icon = ACTION_DEFINITIONS[act]?.icon || 'arrow-right';
        if (!config.radialItems[idx].label || config.radialItems[idx].label === 'Yeni Eylem') {
          config.radialItems[idx].label = ACTION_DEFINITIONS[act]?.name || act;
        }
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.slice-color-picker').forEach(picker => {
      picker.addEventListener('change', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        config.radialItems[idx].color = e.target.value;
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.btn-delete-slice').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const idx = parseInt(e.currentTarget.dataset.index, 10);
        config.radialItems.splice(idx, 1);
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });
  }

  btnAddRadialSlice?.addEventListener('click', async () => {
    const newItem = {
      id: Date.now(),
      label: 'Yeni Eylem',
      action: 'TAB_NEW',
      icon: 'plus',
      color: '#6366f1'
    };
    config.radialItems = config.radialItems || [];
    config.radialItems.push(newItem);
    await saveConfig();
    renderRadialEditor();
    renderRadialPreview();
  });

  function renderRadialPreview() {
    if (!radialPreviewStage) return;

    const items = config.radialItems || [];
    const count = items.length;
    if (count === 0) {
      radialPreviewStage.innerHTML = '<p style="color:#94a3b8; font-size:13px;">Dilim bulunmuyor.</p>';
      return;
    }

    const radius = 135;
    const innerRadius = 44;
    const size = radius * 2 + 50;
    const center = size / 2;
    const angleStep = (2 * Math.PI) / count;

    let svgPaths = '';
    let itemsHtml = '';

    for (let i = 0; i < count; i++) {
      const item = items[i];
      const startAngle = i * angleStep - Math.PI / 2 - angleStep / 2;
      const endAngle = startAngle + angleStep;
      const midAngle = startAngle + angleStep / 2;

      const x1 = center + radius * Math.cos(startAngle);
      const y1 = center + radius * Math.sin(startAngle);
      const x2 = center + radius * Math.cos(endAngle);
      const y2 = center + radius * Math.sin(endAngle);
      const x3 = center + innerRadius * Math.cos(endAngle);
      const y3 = center + innerRadius * Math.sin(endAngle);
      const x4 = center + innerRadius * Math.cos(startAngle);
      const y4 = center + innerRadius * Math.sin(startAngle);
      const largeArc = endAngle - startAngle <= Math.PI ? 0 : 1;

      const pathD = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`;

      svgPaths += `<path class="preview-slice" data-idx="${i}" d="${pathD}" fill="rgba(19, 28, 48, 0.85)" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" style="transition: fill 0.15s ease, filter 0.15s ease; cursor:pointer;" />`;

      const iconRadius = (innerRadius + radius) / 2;
      const iconX = center + Math.cos(midAngle) * iconRadius;
      const iconY = center + Math.sin(midAngle) * iconRadius;

      itemsHtml += `
        <div class="preview-item" data-idx="${i}" style="position: absolute; left: ${iconX}px; top: ${iconY}px; transform: translate(-50%, -50%); display:flex; flex-direction:column; align-items:center; pointer-events:none; transition: transform 0.15s ease;">
          <div style="filter: drop-shadow(0 2px 5px rgba(0,0,0,0.5));">${renderSvgIcon(item.icon, 20, item.color || '#ffffff')}</div>
          <span style="font-size: 10px; font-weight:700; color:#f8fafc; margin-top:2px; white-space:nowrap; text-shadow: 0 1px 4px rgba(0,0,0,0.8);">${item.label}</span>
        </div>
      `;
    }

    radialPreviewStage.innerHTML = `
      <div style="position: relative; width: ${size}px; height: ${size}px;">
        <svg viewBox="0 0 ${size} ${size}" style="width: 100%; height: 100%; overflow:visible;">
          ${svgPaths}
        </svg>
        <div style="position: absolute; top:50%; left:50%; transform:translate(-50%, -50%); width:${innerRadius * 2 - 4}px; height:${innerRadius * 2 - 4}px; border-radius:50%; background: #080c14; border:2px solid rgba(255,255,255,0.15); display:flex; align-items:center; justify-content:center; pointer-events:none; box-shadow: inset 0 2px 6px rgba(0,0,0,0.6);">
          <div class="preview-center-dot" style="width:12px; height:12px; border-radius:50%; background:#6366f1; box-shadow: 0 0 10px #6366f1; transition: all 0.15s ease;"></div>
        </div>
        ${itemsHtml}
      </div>
    `;

    // Interactive preview slice hover
    const slices = radialPreviewStage.querySelectorAll('.preview-slice');
    const itemsOverlay = radialPreviewStage.querySelectorAll('.preview-item');
    const centerDot = radialPreviewStage.querySelector('.preview-center-dot');

    slices.forEach(slice => {
      slice.addEventListener('mouseenter', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        const item = items[idx];
        if (!item) return;

        e.target.setAttribute('fill', 'rgba(99, 102, 241, 0.9)');
        e.target.style.filter = 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.8))';

        if (itemsOverlay[idx]) {
          itemsOverlay[idx].style.transform = 'translate(-50%, -50%) scale(1.15)';
        }

        if (centerDot) {
          centerDot.style.backgroundColor = item.color || '#6366f1';
          centerDot.style.boxShadow = `0 0 14px ${item.color || '#6366f1'}`;
          centerDot.style.transform = 'scale(1.3)';
        }

        if (stageHoverInfo) {
          stageHoverInfo.innerHTML = `
            <span class="hover-icon">${renderSvgIcon(item.icon, 16, item.color || '#ffffff')}</span>
            <span class="hover-label">#${idx + 1} ${item.label} &rarr; <strong>${ACTION_DEFINITIONS[item.action]?.name || item.action}</strong></span>
          `;
        }
      });

      slice.addEventListener('mouseleave', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        e.target.setAttribute('fill', 'rgba(19, 28, 48, 0.85)');
        e.target.style.filter = 'none';

        if (itemsOverlay[idx]) {
          itemsOverlay[idx].style.transform = 'translate(-50%, -50%) scale(1)';
        }

        if (centerDot) {
          centerDot.style.backgroundColor = '#6366f1';
          centerDot.style.boxShadow = '0 0 10px #6366f1';
          centerDot.style.transform = 'scale(1)';
        }

        if (stageHoverInfo) {
          stageHoverInfo.innerHTML = `
            <span class="hover-icon">🎯</span>
            <span class="hover-label">Dilimin üzerine gelin</span>
          `;
        }
      });
    });
  }

  // Appearance & Behavior Settings
  function initSettingsControls() {
    if (settingMode) {
      settingMode.value = config.mode || 'hybrid';
      settingMode.addEventListener('change', async (e) => {
        config.mode = e.target.value;
        config.gestureEnabled = config.mode === 'hybrid' || config.mode === 'gesture_only';
        config.radialEnabled = config.mode === 'hybrid' || config.mode === 'radial_only';
        await saveConfig();
      });
    }

    if (settingTriggerBtn) {
      settingTriggerBtn.value = String(config.triggerButton ?? 2);
      settingTriggerBtn.addEventListener('change', async (e) => {
        config.triggerButton = parseInt(e.target.value, 10);
        await saveConfig();
      });
    }

    if (settingTrailColor) {
      settingTrailColor.value = config.gestureTrailColor || '#6366f1';
      settingTrailColor.addEventListener('input', async (e) => {
        config.gestureTrailColor = e.target.value;
        await saveConfig();
      });
    }

    if (settingTrailWidth) {
      settingTrailWidth.value = config.gestureTrailWidth || 4;
      if (valTrailWidth) valTrailWidth.textContent = `${config.gestureTrailWidth || 4}px`;
      settingTrailWidth.addEventListener('input', async (e) => {
        const val = parseInt(e.target.value, 10);
        if (valTrailWidth) valTrailWidth.textContent = `${val}px`;
        config.gestureTrailWidth = val;
        await saveConfig();
      });
    }

    if (settingShowTooltip) {
      settingShowTooltip.checked = config.gestureShowTooltip !== false;
      settingShowTooltip.addEventListener('change', async (e) => {
        config.gestureShowTooltip = e.target.checked;
        await saveConfig();
      });
    }

    if (settingRadialDelay) {
      settingRadialDelay.value = config.radialLongPressMs || 260;
      if (valRadialDelay) valRadialDelay.textContent = `${config.radialLongPressMs || 260} ms`;
      settingRadialDelay.addEventListener('input', async (e) => {
        const val = parseInt(e.target.value, 10);
        if (valRadialDelay) valRadialDelay.textContent = `${val} ms`;
        config.radialLongPressMs = val;
        await saveConfig();
      });
    }

    if (settingRadialRadius) {
      settingRadialRadius.value = config.radialRadius || 130;
      if (valRadialRadius) valRadialRadius.textContent = `${config.radialRadius || 130} px`;
      settingRadialRadius.addEventListener('input', async (e) => {
        const val = parseInt(e.target.value, 10);
        if (valRadialRadius) valRadialRadius.textContent = `${val} px`;
        config.radialRadius = val;
        await saveConfig();
        renderRadialPreview();
      });
    }

    if (settingBlacklist) {
      settingBlacklist.value = (config.blacklist || []).join('\n');
      btnSaveBlacklist?.addEventListener('click', async () => {
        const lines = settingBlacklist.value.split('\n').map(s => s.trim()).filter(Boolean);
        config.blacklist = lines;
        await saveConfig();
      });
    }
  }

  // Backup & Import
  function initBackup() {
    btnExportConfig?.addEventListener('click', () => {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(config, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `amove_settings_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });

    inputImportConfig?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          if (imported && typeof imported === 'object') {
            config = { ...config, ...imported };
            await saveConfig();
            window.location.reload();
          }
        } catch (err) {
          alert('Geçersiz JSON yapılandırma dosyası.');
        }
      };
      reader.readAsText(file);
    });

    btnResetDefaults?.addEventListener('click', async () => {
      if (confirm('Tüm jestler ve ayarlar varsayılana sıfırlansın mı?')) {
        await chrome.storage.sync.clear();
        chrome.runtime.reload();
        window.location.reload();
      }
    });
  }
});
