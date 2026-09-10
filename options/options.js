/**
 * AMOVE - Options Page Controller
 * Manages Gesture configuration, Radial menu editor, live previews, and profile backup.
 */

class RadialSoundEffects {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Samsung Smart Hub signature bubbly glass chime (Eb - Ab - C - Eb arpeggio)
      const notes = [
        { freq: 622.25, time: 0.000, dur: 0.22, vol: 0.042 },
        { freq: 830.61, time: 0.046, dur: 0.24, vol: 0.046 },
        { freq: 1046.50, time: 0.092, dur: 0.30, vol: 0.052 },
        { freq: 1244.51, time: 0.138, dur: 0.38, vol: 0.040 }
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const noteStart = now + time;

        // 1. Primary warm marimba/bubble tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';

        // Samsung signature subtle bubble pitch envelope
        osc.frequency.setValueAtTime(freq * 1.14, noteStart);
        osc.frequency.exponentialRampToValueAtTime(freq, noteStart + 0.022);

        // Amplitude envelope: snappy attack and smooth exponential glass tail
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(vol, noteStart + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + dur + 0.02);

        // 2. Crystal glass / marimba mallet strike harmonic
        const harmonicOsc = ctx.createOscillator();
        const harmonicGain = ctx.createGain();
        harmonicOsc.type = 'triangle';
        harmonicOsc.frequency.setValueAtTime(freq * 2.75, noteStart);

        harmonicGain.gain.setValueAtTime(0.0001, noteStart);
        harmonicGain.gain.linearRampToValueAtTime(vol * 0.32, noteStart + 0.004);
        harmonicGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.055);

        harmonicOsc.connect(harmonicGain);
        harmonicGain.connect(ctx.destination);

        harmonicOsc.start(noteStart);
        harmonicOsc.stop(noteStart + 0.07);
      });
    } catch (_) {}
  }

  playHover() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(840, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.022);

      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch (_) {}
  }

  playSelect() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [523.25, 659.25, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = now + i * 0.025;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.045 / (i + 1), startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.18);
      });
    } catch (_) {}
  }

  playPageSwitch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.05);

      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch (_) {}
  }

  playClose() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Samsung Smart Hub signature descending crystal bubble chime (C6 - Ab5 - Eb5)
      const notes = [
        { freq: 1046.50, time: 0.000, dur: 0.20, vol: 0.038 },
        { freq: 830.61,  time: 0.044, dur: 0.22, vol: 0.036 },
        { freq: 622.25,  time: 0.088, dur: 0.26, vol: 0.032 }
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const noteStart = now + time;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';

        osc.frequency.setValueAtTime(freq * 1.05, noteStart);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, noteStart + dur);

        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(vol, noteStart + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + dur + 0.02);

        const harmonicOsc = ctx.createOscillator();
        const harmonicGain = ctx.createGain();
        harmonicOsc.type = 'triangle';
        harmonicOsc.frequency.setValueAtTime(freq * 2.0, noteStart);

        harmonicGain.gain.setValueAtTime(0.0001, noteStart);
        harmonicGain.gain.linearRampToValueAtTime(vol * 0.20, noteStart + 0.004);
        harmonicGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.045);

        harmonicOsc.connect(harmonicGain);
        harmonicGain.connect(ctx.destination);

        harmonicOsc.start(noteStart);
        harmonicOsc.stop(noteStart + 0.06);
      });
    } catch (_) {}
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  let config = {};
  const previewSounds = new RadialSoundEffects();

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
  const radialPageTabs = document.getElementById('radial-page-tabs');
  const btnAddPage = document.getElementById('btn-add-page');
  const btnDeletePage = document.getElementById('btn-delete-page');
  const inputPageName = document.getElementById('input-page-name');

  let currentOptionsPageIndex = 0;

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
  const settingRadialEffects = document.getElementById('setting-radial-effects');
  const settingRadialSound = document.getElementById('setting-radial-sound');
  const btnTestSound = document.getElementById('btn-test-sound');
  const btnTestSoundClose = document.getElementById('btn-test-sound-close');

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
  initPageControls();
  renderPageTabs();
  renderRadialEditor();
  renderRadialPreview();
  initSettingsControls();
  initGestureRecorder();
  initBackup();
  initPresets();
  updateCounters();

  function ensureNormalizedPages() {
    if (!config.radialPages || !Array.isArray(config.radialPages) || config.radialPages.length === 0) {
      if (config.radialItems && Array.isArray(config.radialItems) && config.radialItems.length > 0) {
        config.radialPages = [{
          id: 'page-1',
          name: 'Ana Menü',
          items: JSON.parse(JSON.stringify(config.radialItems))
        }];
      } else {
        config.radialPages = (typeof DEFAULT_CONFIG !== 'undefined' && DEFAULT_CONFIG.radialPages)
          ? JSON.parse(JSON.stringify(DEFAULT_CONFIG.radialPages))
          : [{ id: 'page-1', name: 'Ana Menü', items: [] }];
      }
    }
    // Keep radialItems synced for backward compatibility
    config.radialItems = config.radialPages[0]?.items || [];
  }

  function getCurrentPage() {
    ensureNormalizedPages();
    if (currentOptionsPageIndex >= config.radialPages.length) {
      currentOptionsPageIndex = 0;
    }
    return config.radialPages[currentOptionsPageIndex];
  }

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
        radialRadius: 140,
        gestures: [],
        radialPages: [],
        radialItems: [],
        blacklist: []
      };
    }
    // Ensure LINK_OPEN_BG is present in gestures
    if (config.gestures && !config.gestures.some(g => g.action === 'LINK_OPEN_BG')) {
      config.gestures.push({ gesture: 'RD', name: 'Linki Arka Planda Aç', action: 'LINK_OPEN_BG', icon: 'external-link' });
    }
    ensureNormalizedPages();
    const p1 = config.radialPages[0];
    if (p1 && p1.items && !p1.items.some(i => i.action === 'LINK_OPEN_BG')) {
      p1.items.push({ id: 99, label: 'Link Arka Plan', action: 'LINK_OPEN_BG', icon: 'external-link', color: '#38bdf8' });
    }
  }

  async function saveConfig() {
    ensureNormalizedPages();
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
    ensureNormalizedPages();
    const currPage = getCurrentPage();
    const currentSliceCount = (currPage.items || []).length;
    let totalRadialCount = 0;
    config.radialPages.forEach(p => totalRadialCount += (p.items || []).length);
    const gesturesCount = (config.gestures || []).length;

    if (badgeRadialCount) badgeRadialCount.textContent = String(totalRadialCount);
    if (sliceCountLabel) sliceCountLabel.textContent = String(currentSliceCount);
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

  function buildActionSelectOptions(selectedKey = '') {
    let optionsHtml = '';
    const categories = {};

    for (const [key, def] of Object.entries(ACTION_DEFINITIONS)) {
      if (!categories[def.category]) categories[def.category] = [];
      categories[def.category].push({ key, ...def });
    }

    for (const [cat, actions] of Object.entries(categories)) {
      optionsHtml += `<optgroup label="${cat}">`;
      for (const act of actions) {
        optionsHtml += `<option value="${act.key}" ${act.key === selectedKey ? 'selected' : ''}>${act.name}</option>`;
      }
      optionsHtml += `</optgroup>`;
    }
    return optionsHtml;
  }

  function initActionDropdowns() {
    if (selectGestureAction) selectGestureAction.innerHTML = buildActionSelectOptions();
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

      const actionSelectOptions = buildActionSelectOptions(g.action);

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

  // Page Controls
  function initPageControls() {
    btnAddPage?.addEventListener('click', async () => {
      ensureNormalizedPages();
      const newPageNum = config.radialPages.length + 1;
      config.radialPages.push({
        id: 'page-' + Date.now(),
        name: `Sayfa ${newPageNum}`,
        items: [
          { id: Date.now() + 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
          { id: Date.now() + 2, label: 'Sekmeyi Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
          { id: Date.now() + 3, label: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
          { id: Date.now() + 4, label: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' }
        ]
      });
      currentOptionsPageIndex = config.radialPages.length - 1;
      await saveConfig();
      renderPageTabs();
      renderRadialEditor();
      renderRadialPreview();
      updateCounters();
    });

    btnDeletePage?.addEventListener('click', async () => {
      ensureNormalizedPages();
      if (config.radialPages.length <= 1) return;
      const currPage = getCurrentPage();
      if (confirm(`"${currPage.name}" sayfasını silmek istediğinize emin misiniz?`)) {
        config.radialPages.splice(currentOptionsPageIndex, 1);
        currentOptionsPageIndex = Math.max(0, currentOptionsPageIndex - 1);
        await saveConfig();
        renderPageTabs();
        renderRadialEditor();
        renderRadialPreview();
        updateCounters();
      }
    });

    inputPageName?.addEventListener('input', async (e) => {
      ensureNormalizedPages();
      const currPage = getCurrentPage();
      currPage.name = e.target.value;
      await saveConfig();
      renderPageTabs();
      renderRadialPreview();
    });
  }

  function renderPageTabs() {
    if (!radialPageTabs) return;
    radialPageTabs.innerHTML = '';

    ensureNormalizedPages();
    if (currentOptionsPageIndex >= config.radialPages.length) {
      currentOptionsPageIndex = 0;
    }

    config.radialPages.forEach((page, idx) => {
      const btn = document.createElement('button');
      btn.className = `page-tab-btn ${idx === currentOptionsPageIndex ? 'active' : ''}`;
      btn.innerHTML = `
        <span>${page.name || `Sayfa ${idx + 1}`}</span>
        <span class="page-tab-count">${(page.items || []).length}</span>
      `;
      btn.addEventListener('click', () => {
        currentOptionsPageIndex = idx;
        renderPageTabs();
        renderRadialEditor();
        renderRadialPreview();
        updateCounters();
      });
      radialPageTabs.appendChild(btn);
    });

    const currPage = getCurrentPage();
    if (inputPageName) {
      inputPageName.value = currPage.name || `Sayfa ${currentOptionsPageIndex + 1}`;
    }

    if (btnDeletePage) {
      btnDeletePage.style.display = config.radialPages.length > 1 ? 'flex' : 'none';
    }
  }

  // Radial Presets (6, 8, 10, 12)
  function initPresets() {
    presetPills.forEach(pill => {
      pill.addEventListener('click', async () => {
        presetPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const count = parseInt(pill.dataset.preset, 10);
        if (count === 6) {
          config.radialPages = [
            {
              id: 'page-1',
              name: 'Genel',
              items: [
                { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
                { id: 2, label: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
                { id: 3, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
                { id: 4, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
                { id: 5, label: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
                { id: 6, label: 'Sayfa Başı', action: 'SCROLL_TOP', icon: 'chevrons-up', color: '#06b6d4' }
              ]
            }
          ];
        } else if (count === 8) {
          config.radialPages = [
            {
              id: 'page-1',
              name: 'Genel & Sekmeler',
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
            }
          ];
        } else if (count === 10) {
          config.radialPages = [
            {
              id: 'page-1',
              name: 'Ana Menü (10 Dilim)',
              items: [
                { id: 1, label: 'Yeni Sekme', action: 'TAB_NEW', icon: 'plus', color: '#3b82f6' },
                { id: 2, label: 'Kapatılanı Aç', action: 'TAB_REOPEN', icon: 'rotate-ccw', color: '#10b981' },
                { id: 3, label: 'İleri Git', action: 'NAV_FORWARD', icon: 'arrow-right', color: '#6366f1' },
                { id: 4, label: 'Link Arka Plan', action: 'LINK_OPEN_BG', icon: 'external-link', color: '#38bdf8' },
                { id: 5, label: 'Kapat', action: 'TAB_CLOSE', icon: 'x', color: '#ef4444' },
                { id: 6, label: 'Yenile', action: 'TAB_RELOAD', icon: 'refresh-cw', color: '#f59e0b' },
                { id: 7, label: 'URL Kopyala', action: 'COPY_URL', icon: 'link', color: '#8b5cf6' },
                { id: 8, label: 'Video PiP', action: 'VIDEO_PIP', icon: 'airplay', color: '#ec4899' },
                { id: 9, label: 'Geri Git', action: 'NAV_BACK', icon: 'arrow-left', color: '#6366f1' },
                { id: 10, label: 'Sayfa Başı', action: 'SCROLL_TOP', icon: 'chevrons-up', color: '#06b6d4' }
              ]
            }
          ];
        } else {
          config.radialPages = [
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
          ];
        }
        currentOptionsPageIndex = 0;
        await saveConfig();
        renderPageTabs();
        renderRadialEditor();
        renderRadialPreview();
        updateCounters();
      });
    });
  }

  // Radial Menu Editor & Live Preview
  function renderRadialEditor() {
    if (!radialSlicesList) return;
    radialSlicesList.innerHTML = '';

    ensureNormalizedPages();
    const currPage = getCurrentPage();
    const items = currPage.items || [];

    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'modern-slice-card';

      const actionOptions = buildActionSelectOptions(item.action);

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
        currPage.items[idx].label = e.target.value;
        await saveConfig();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.slice-action-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        const act = e.target.value;
        currPage.items[idx].action = act;
        currPage.items[idx].icon = ACTION_DEFINITIONS[act]?.icon || 'arrow-right';
        if (!currPage.items[idx].label || currPage.items[idx].label === 'Yeni Eylem') {
          currPage.items[idx].label = ACTION_DEFINITIONS[act]?.name || act;
        }
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.slice-color-picker').forEach(picker => {
      picker.addEventListener('change', async (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        currPage.items[idx].color = e.target.value;
        await saveConfig();
        renderRadialEditor();
        renderRadialPreview();
      });
    });

    radialSlicesList.querySelectorAll('.btn-delete-slice').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const idx = parseInt(e.currentTarget.dataset.index, 10);
        currPage.items.splice(idx, 1);
        await saveConfig();
        renderPageTabs();
        renderRadialEditor();
        renderRadialPreview();
        updateCounters();
      });
    });
  }

  btnAddRadialSlice?.addEventListener('click', async () => {
    ensureNormalizedPages();
    const currPage = getCurrentPage();
    currPage.items = currPage.items || [];
    const newItem = {
      id: Date.now(),
      label: 'Yeni Eylem',
      action: 'TAB_NEW',
      icon: 'plus',
      color: '#6366f1'
    };
    currPage.items.push(newItem);
    await saveConfig();
    renderPageTabs();
    renderRadialEditor();
    renderRadialPreview();
    updateCounters();
  });

  function renderRadialPreview() {
    if (!radialPreviewStage) return;

    ensureNormalizedPages();
    const currPage = getCurrentPage();
    const items = currPage.items || [];
    const count = items.length;
    const totalPages = config.radialPages.length;

    if (count === 0) {
      radialPreviewStage.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
          <p style="color:#94a3b8; font-size:13px; margin-bottom:12px;">"${currPage.name}" sayfasında henüz dilim bulunmuyor.</p>
          <span style="font-size:11px; color:#64748b;">Aşağıdaki "+ Yeni Dilim Ekle" butonuna basarak ekleyebilirsiniz.</span>
        </div>
      `;
      return;
    }

    const radius = config.radialRadius || 135;
    const innerRadius = 42;
    const size = radius * 2 + 50;
    const center = size / 2;
    const angleStep = (2 * Math.PI) / count;
    const isDense = count >= 10;
    const previewIconSize = isDense ? 18 : 20;
    const previewFontSize = isDense ? '9.5px' : '10px';
    const previewMaxWidth = isDense ? '65px' : '85px';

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
      const delayMs = i * 14;

      svgPaths += `<path class="preview-slice" data-idx="${i}" d="${pathD}" fill="rgba(19, 28, 48, 0.92)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" style="animation: previewClockwise 0.08s ease-out forwards; animation-delay: ${delayMs}ms; opacity: 0; transition: fill 0.08s ease; cursor:pointer;" />`;

      const iconRadius = (innerRadius + radius) / 2;
      const iconX = center + Math.cos(midAngle) * iconRadius;
      const iconY = center + Math.sin(midAngle) * iconRadius;

      itemsHtml += `
        <div class="preview-item" data-idx="${i}" style="position: absolute; left: ${iconX}px; top: ${iconY}px; transform: translate(-50%, -50%); display:flex; flex-direction:column; align-items:center; pointer-events:none; opacity: 0; animation: previewItemPop 0.1s cubic-bezier(0.16, 1, 0.3, 1) forwards; animation-delay: ${delayMs}ms; transition: transform 0.1s ease;">
          <div style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">${renderSvgIcon(item.icon, previewIconSize, item.color || '#ffffff')}</div>
          <span style="font-size: ${previewFontSize}; font-weight:700; color:#f8fafc; margin-top:2px; white-space:nowrap; max-width:${previewMaxWidth}; overflow:hidden; text-overflow:ellipsis; text-align:center; text-shadow: 0 1px 3px rgba(0,0,0,0.8);">${item.label}</span>
        </div>
      `;
    }

    const pagePillHtml = totalPages > 1 ? `
      <div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: rgba(15,23,42,0.92); border:1px solid rgba(99,102,241,0.4); padding:3px 12px; border-radius:15px; font-size:11px; font-weight:700; color:#f8fafc; white-space:nowrap; box-shadow:0 4px 10px rgba(0,0,0,0.5); display:flex; align-items:center; gap:6px;">
        <span>${currPage.name || `Sayfa ${currentOptionsPageIndex + 1}`}</span>
        <span style="color:#94a3b8; font-size:9.5px; font-weight:500;">(${currentOptionsPageIndex + 1}/${totalPages})</span>
      </div>
    ` : '';

    const centerHubContent = totalPages > 1 ? `
      <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
        <span style="font-size:12px; font-weight:800; color:#f8fafc;">${currentOptionsPageIndex + 1}/${totalPages}</span>
      </div>
    ` : `
      <div class="preview-center-dot" style="width:12px; height:12px; border-radius:50%; background:#6366f1; box-shadow: 0 0 6px #6366f1; transition: all 0.1s ease;"></div>
    `;

    radialPreviewStage.innerHTML = `
      <style>
        @keyframes previewClockwise { from { opacity: 0; } to { opacity: 1; } }
        @keyframes previewItemPop { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); } 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
      </style>
      <div id="preview-radial-wheel" style="position: relative; width: ${size}px; height: ${size}px;">
        ${pagePillHtml}
        <svg viewBox="0 0 ${size} ${size}" style="width: 100%; height: 100%; overflow:visible;">
          ${svgPaths}
        </svg>
        <div class="preview-center-hub" style="position: absolute; top:50%; left:50%; transform:translate(-50%, -50%); width:${innerRadius * 2 - 4}px; height:${innerRadius * 2 - 4}px; border-radius:50%; background: #080c14; border:2px solid rgba(255,255,255,0.15); display:flex; align-items:center; justify-content:center; pointer-events:none; box-shadow: 0 4px 10px rgba(0,0,0,0.5); transition: border-color 0.1s ease;">
          ${centerHubContent}
        </div>
        ${itemsHtml}
      </div>
    `;

    // Support wheel scrolling on preview stage to switch page in preview
    radialPreviewStage.onwheel = (e) => {
      if (config.radialPages.length <= 1) return;
      e.preventDefault();
      if (config.radialSoundEnabled !== false) {
        previewSounds.playPageSwitch();
      }
      if (e.deltaY > 0) {
        currentOptionsPageIndex = (currentOptionsPageIndex + 1) % config.radialPages.length;
      } else {
        currentOptionsPageIndex = (currentOptionsPageIndex - 1 + config.radialPages.length) % config.radialPages.length;
      }
      renderPageTabs();
      renderRadialEditor();
      renderRadialPreview();
      updateCounters();
    };

    // Interactive preview slice hover
    const slices = radialPreviewStage.querySelectorAll('.preview-slice');
    const itemsOverlay = radialPreviewStage.querySelectorAll('.preview-item');
    const centerDot = radialPreviewStage.querySelector('.preview-center-dot');
    const previewCenterHub = radialPreviewStage.querySelector('.preview-center-hub');

    slices.forEach(slice => {
      slice.addEventListener('mouseenter', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        const item = items[idx];
        if (!item) return;

        if (config.radialSoundEnabled !== false) {
          previewSounds.playHover();
        }

        const activeColor = item.color || '#6366f1';
        e.target.setAttribute('fill', activeColor);
        e.target.style.stroke = '#ffffff';
        e.target.style.strokeWidth = '2.2px';

        if (itemsOverlay[idx]) {
          itemsOverlay[idx].style.transform = 'translate(-50%, -50%) scale(1.15)';
        }

        if (centerDot) {
          centerDot.style.backgroundColor = activeColor;
          centerDot.style.transform = 'scale(1.3)';
        }

        if (previewCenterHub) {
          previewCenterHub.style.borderColor = activeColor;
        }

        if (stageHoverInfo) {
          stageHoverInfo.innerHTML = `
            <span class="hover-icon">${renderSvgIcon(item.icon, 16, activeColor)}</span>
            <span class="hover-label">#${idx + 1} ${item.label} &rarr; <strong>${ACTION_DEFINITIONS[item.action]?.name || item.action}</strong></span>
          `;
        }
      });

      slice.addEventListener('mouseleave', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        e.target.setAttribute('fill', 'rgba(19, 28, 48, 0.92)');
        e.target.style.stroke = 'rgba(255,255,255,0.15)';
        e.target.style.strokeWidth = '1.5px';

        if (itemsOverlay[idx]) {
          itemsOverlay[idx].style.transform = 'translate(-50%, -50%) scale(1)';
        }

        if (centerDot) {
          centerDot.style.backgroundColor = '#6366f1';
          centerDot.style.transform = 'scale(1)';
        }

        if (previewCenterHub) {
          previewCenterHub.style.borderColor = 'rgba(255,255,255,0.15)';
        }

        if (stageHoverInfo) {
          stageHoverInfo.innerHTML = `
            <span class="hover-icon">🎯</span>
            <span class="hover-label">Dilimin üzerine gelin (veya tekerlekle sayfayı değiştirin)</span>
          `;
        }
      });

      slice.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        const item = items[idx];
        if (!item) return;

        if (config.radialSoundEnabled !== false) {
          previewSounds.playSelect();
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

    if (settingRadialEffects) {
      settingRadialEffects.checked = config.radialEffectsEnabled !== false;
      settingRadialEffects.addEventListener('change', async (e) => {
        config.radialEffectsEnabled = e.target.checked;
        await saveConfig();
        renderRadialPreview();
      });
    }

    if (settingRadialSound) {
      settingRadialSound.checked = config.radialSoundEnabled !== false;
      settingRadialSound.addEventListener('change', async (e) => {
        config.radialSoundEnabled = e.target.checked;
        await saveConfig();
      });
    }

    if (btnTestSound) {
      btnTestSound.addEventListener('click', () => {
        previewSounds.playOpen();
      });
    }

    if (btnTestSoundClose) {
      btnTestSoundClose.addEventListener('click', () => {
        previewSounds.playClose();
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
