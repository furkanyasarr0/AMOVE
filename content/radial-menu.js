/**
 * AMOVE - Elegant Radial / Pie Menu Component
 * Renders an isolated SVG/DOM pie menu centered at mouse coords with smooth animations and glassmorphism.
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

        // Primary marimba / waterdrop tone with subtle downward pitch bend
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

        // Soft glass overtone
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

class RadialMenu {
  constructor(config = {}) {
    this.config = config;
    this.container = null;
    this.shadowRoot = null;
    this.isOpen = false;
    this.centerX = 0;
    this.centerY = 0;
    this.radius = config.radialRadius || 140;
    this.innerRadius = 42;
    this.selectedIndex = -1;
    this.currentPageIndex = 0;
    this.pages = this.normalizePages(config);
    this.onSelectCallback = null;
    this.handleWheelBound = this.handleWheel.bind(this);
    this.soundFx = new RadialSoundEffects();
  }

  normalizePages(config) {
    if (config.radialPages && Array.isArray(config.radialPages) && config.radialPages.length > 0) {
      return JSON.parse(JSON.stringify(config.radialPages));
    }
    if (config.radialItems && Array.isArray(config.radialItems) && config.radialItems.length > 0) {
      return [{
        id: 'page-1',
        name: 'Ana Menü',
        items: JSON.parse(JSON.stringify(config.radialItems))
      }];
    }
    return [{
      id: 'page-1',
      name: 'Ana Menü',
      items: []
    }];
  }

  getCurrentItems() {
    if (this.currentPageIndex >= this.pages.length) this.currentPageIndex = 0;
    return this.pages[this.currentPageIndex]?.items || [];
  }

  updateConfig(config) {
    this.config = { ...this.config, ...config };
    this.radius = this.config.radialRadius || 140;
    this.pages = this.normalizePages(config);
    if (this.currentPageIndex >= this.pages.length) {
      this.currentPageIndex = 0;
    }
    if (this.isOpen) {
      this.renderMenu();
    }
  }

  ensureHost() {
    if (!this.container || !this.container.parentNode) {
      this.container = document.createElement('div');
      this.container.id = 'amove-radial-host';
      this.shadowRoot = this.container.attachShadow({ mode: 'open' });
      const target = document.body || document.documentElement;
      if (target) {
        target.appendChild(this.container);
      }
    }
  }

  open(x, y, onSelect) {
    this.ensureHost();
    if (this.container) {
      this.container.style.display = 'block';
    }
    this.centerX = x;
    this.centerY = y;
    this.onSelectCallback = onSelect;
    this.selectedIndex = -1;
    this.currentPageIndex = 0;
    this.isOpen = true;

    // 0 = Initial open: strictly static, NO ROTATION on opening
    this.renderMenu(0);

    if (this.config.radialSoundEnabled !== false) {
      this.soundFx.playOpen();
    }

    // Attach wheel listener for multi-page rotation
    window.addEventListener('wheel', this.handleWheelBound, { capture: true, passive: false });

    const backdropEl = this.shadowRoot?.querySelector('.radial-backdrop');
    if (backdropEl) {
      requestAnimationFrame(() => {
        backdropEl.classList.add('visible');
      });
    }
  }

  handleWheel(e) {
    if (!this.isOpen || this.pages.length <= 1) return;
    e.preventDefault();
    e.stopPropagation();

    if (e.deltaY > 0) {
      this.nextPage();
    } else if (e.deltaY < 0) {
      this.prevPage();
    }
  }

  nextPage() {
    if (this.pages.length <= 1) return;
    this.currentPageIndex = (this.currentPageIndex + 1) % this.pages.length;
    this.selectedIndex = -1;
    if (this.config.radialSoundEnabled !== false) {
      this.soundFx.playPageSwitch();
    }
    // 1 = Spin forward around fixed center hub
    this.renderMenu(1);
    this.flashPageChange();
  }

  prevPage() {
    if (this.pages.length <= 1) return;
    this.currentPageIndex = (this.currentPageIndex - 1 + this.pages.length) % this.pages.length;
    this.selectedIndex = -1;
    if (this.config.radialSoundEnabled !== false) {
      this.soundFx.playPageSwitch();
    }
    // -1 = Spin backward around fixed center hub
    this.renderMenu(-1);
    this.flashPageChange();
  }

  flashPageChange() {
    const backdropEl = this.shadowRoot?.querySelector('.radial-backdrop');
    if (backdropEl) {
      backdropEl.classList.add('visible');
    }
  }

  renderMenu(spinDir = 0) {
    if (!this.shadowRoot) return;

    const items = this.getCurrentItems();
    const itemCount = items.length;
    if (itemCount === 0) return;

    const angleStep = (2 * Math.PI) / itemCount;
    const size = this.radius * 2 + 80;
    const center = size / 2;
    const isDense = itemCount >= 10;
    const iconSize = isDense ? 19 : 22;
    const labelFontSize = isDense ? '10px' : '11px';
    const labelMaxWidth = isDense ? '68px' : '90px';

    const currentPage = this.pages[this.currentPageIndex];
    const totalPages = this.pages.length;

    let ringSpinClass = '';
    if (spinDir > 0) ringSpinClass = 'spin-next';
    else if (spinDir < 0) ringSpinClass = 'spin-prev';

    let slicesSvg = '';
    let itemsHtml = '';

    for (let i = 0; i < itemCount; i++) {
      const item = items[i];
      const startAngle = i * angleStep - Math.PI / 2 - angleStep / 2;
      const endAngle = startAngle + angleStep;
      const midAngle = startAngle + angleStep / 2;

      const pathD = this.createSectorPath(center, center, this.innerRadius, this.radius, startAngle, endAngle);

      // Fast, lightweight clockwise delay (12ms per item, total max ~96ms)
      const delayMs = i * 12;

      slicesSvg += `
        <path class="radial-slice" data-index="${i}" d="${pathD}" fill="rgba(30, 41, 59, 0.92)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" style="${spinDir === 0 ? `animation-delay: ${delayMs}ms;` : 'opacity: 1;'}" />
      `;

      const iconRadius = (this.innerRadius + this.radius) / 2;
      const iconX = center + Math.cos(midAngle) * iconRadius;
      const iconY = center + Math.sin(midAngle) * iconRadius;

      const iconSvg = renderSvgIcon(item.icon, iconSize, item.color || '#ffffff');

      itemsHtml += `
        <div class="radial-item" data-index="${i}" style="left: ${iconX}px; top: ${iconY}px; ${spinDir === 0 ? `animation-delay: ${delayMs}ms;` : 'opacity: 1; transform: translate3d(-50%, -50%, 0) scale(1);'}">
          <div class="radial-item-icon">${iconSvg}</div>
          <div class="radial-item-label">${item.label}</div>
        </div>
      `;
    }

    // Page indicator in center hub (Fixed in center)
    let pageIndicatorHtml = `<div class="radial-center-indicator"></div>`;
    if (totalPages > 1) {
      let dotsHtml = '';
      for (let p = 0; p < totalPages; p++) {
        dotsHtml += `<span class="page-dot ${p === this.currentPageIndex ? 'active' : ''}"></span>`;
      }
      pageIndicatorHtml = `
        <div class="page-hub-badge">
          <span class="page-hub-text">${this.currentPageIndex + 1}/${totalPages}</span>
          <div class="page-hub-dots">${dotsHtml}</div>
        </div>
      `;
    }

    // Page banner title (floating badge above menu)
    const pageBannerHtml = totalPages > 1 ? `
      <div class="radial-page-banner">
        <span>${currentPage?.name || `Sayfa ${this.currentPageIndex + 1}`}</span>
        <span class="wheel-hint">🖱️ Tekerlek ile değiştir</span>
      </div>
    ` : '';

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          all: initial;
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          z-index: 2147483647;
          pointer-events: none;
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          user-select: none;
        }

        .radial-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.22);
          opacity: 0;
          transition: opacity 0.08s ease-out;
        }

        .radial-backdrop.visible {
          opacity: 1;
        }

        /* Daire sabit ve animasyonsuz anında açılır */
        .radial-wrapper {
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          transform: translate3d(-50%, -50%, 0);
          opacity: 1;
          pointer-events: none;
        }

        .radial-page-banner {
          position: absolute;
          top: -24px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(15, 23, 42, 0.94);
          border: 1px solid rgba(99, 102, 241, 0.4);
          padding: 4px 12px;
          border-radius: 20px;
          color: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          pointer-events: none;
        }

        .wheel-hint {
          font-size: 9px;
          font-weight: 500;
          color: #94a3b8;
          border-left: 1px solid rgba(255,255,255,0.15);
          padding-left: 6px;
        }

        /* Sayfa değişiminde merkez sabit kalır, sadece dış halka etrafında döner */
        .radial-ring-group {
          position: absolute;
          inset: 0;
          pointer-events: none;
          transform-origin: center center;
          will-change: transform;
        }

        .radial-ring-group.spin-next {
          animation: ringSpinNext 0.14s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
        }

        .radial-ring-group.spin-prev {
          animation: ringSpinPrev 0.14s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
        }

        @keyframes ringSpinNext {
          0% {
            transform: rotate(-35deg);
            opacity: 0.75;
          }
          100% {
            transform: rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes ringSpinPrev {
          0% {
            transform: rotate(35deg);
            opacity: 0.75;
          }
          100% {
            transform: rotate(0deg);
            opacity: 1;
          }
        }

        .radial-svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        /* Kısayol dilimleri saat yönünde tek tek belirir */
        .radial-slice {
          opacity: 0;
          animation: sliceClockwise 0.08s ease-out forwards;
          transition: fill 0.08s ease, stroke 0.08s ease;
          cursor: pointer;
        }

        @keyframes sliceClockwise {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .radial-slice.active {
          stroke: #ffffff;
          stroke-width: 2.2px;
        }

        /* Merkez göbeği: SAYFA GEÇİŞİNDE BİLE TAMAMEN SABİTTİR */
        .radial-center-hub {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate3d(-50%, -50%, 0);
          width: ${this.innerRadius * 2 - 6}px;
          height: ${this.innerRadius * 2 - 6}px;
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.95);
          border: 2px solid rgba(255, 255, 255, 0.18);
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: border-color 0.1s ease;
          z-index: 10;
        }

        .radial-center-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #6366f1;
          box-shadow: 0 0 6px #6366f1;
          transition: transform 0.1s ease, background-color 0.1s ease;
        }

        .page-hub-badge {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .page-hub-text {
          font-size: 12px;
          font-weight: 800;
          color: #f8fafc;
          line-height: 1;
        }

        .page-hub-dots {
          display: flex;
          align-items: center;
          gap: 3px;
          margin-top: 3px;
        }

        .page-dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(255,255,255,0.3);
        }

        .page-dot.active {
          background: #6366f1;
          box-shadow: 0 0 4px #6366f1;
          transform: scale(1.3);
        }

        .radial-items-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        /* Kısayol ikon ve yazıları saat yönünde hafifçe ölçeklenerek açılır */
        .radial-item {
          position: absolute;
          transform: translate3d(-50%, -50%, 0);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          pointer-events: none;
          opacity: 0;
          animation: itemClockwisePop 0.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          transition: transform 0.1s ease;
          will-change: transform;
        }

        @keyframes itemClockwisePop {
          0% {
            opacity: 0;
            transform: translate3d(-50%, -50%, 0) scale(0.5);
          }
          100% {
            opacity: 1;
            transform: translate3d(-50%, -50%, 0) scale(1);
          }
        }

        .radial-item.active {
          transform: translate3d(-50%, -50%, 0) scale(1.15) !important;
        }

        .radial-item-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        }

        .radial-item-label {
          font-size: ${labelFontSize};
          font-weight: 600;
          color: #f1f5f9;
          white-space: nowrap;
          text-shadow: 0 1px 3px rgba(0,0,0,0.8);
          margin-top: 2px;
          letter-spacing: 0.1px;
          max-width: ${labelMaxWidth};
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .radial-item.active .radial-item-label {
          color: #ffffff;
          font-weight: 700;
        }
      </style>

      <div class="radial-backdrop"></div>
      <div class="radial-wrapper" style="left: ${this.centerX}px; top: ${this.centerY}px;">
        ${pageBannerHtml}
        <div class="radial-ring-group ${ringSpinClass}">
          <svg class="radial-svg" viewBox="0 0 ${size} ${size}">
            <g>${slicesSvg}</g>
          </svg>
          <div class="radial-items-overlay">
            ${itemsHtml}
          </div>
        </div>
        <div class="radial-center-hub">
          ${pageIndicatorHtml}
        </div>
      </div>
    `;
  }

  createSectorPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const x1 = cx + rOuter * Math.cos(startAngle);
    const y1 = cy + rOuter * Math.sin(startAngle);
    const x2 = cx + rOuter * Math.cos(endAngle);
    const y2 = cy + rOuter * Math.sin(endAngle);

    const x3 = cx + rInner * Math.cos(endAngle);
    const y3 = cy + rInner * Math.sin(endAngle);
    const x4 = cx + rInner * Math.cos(startAngle);
    const y4 = cy + rInner * Math.sin(startAngle);

    const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

    return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;
  }

  updateHover(clientX, clientY) {
    if (!this.isOpen || !this.shadowRoot) return;

    const dx = clientX - this.centerX;
    const dy = clientY - this.centerY;
    const distance = Math.hypot(dx, dy);

    let newIndex = -1;
    const items = this.getCurrentItems();

    // Dead-zone check
    if (distance > this.innerRadius * 0.7) {
      const itemCount = items.length;
      if (itemCount > 0) {
        const angleStep = (2 * Math.PI) / itemCount;
        let angle = Math.atan2(dy, dx);
        let normalizedAngle = angle + Math.PI / 2 + angleStep / 2;
        while (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;
        while (normalizedAngle >= 2 * Math.PI) normalizedAngle -= 2 * Math.PI;

        newIndex = Math.floor(normalizedAngle / angleStep) % itemCount;
      }
    }

    if (newIndex !== this.selectedIndex) {
      if (newIndex >= 0 && this.config.radialSoundEnabled !== false) {
        this.soundFx.playHover();
      }
      this.selectedIndex = newIndex;
      this.highlightSlice(newIndex);
    }
  }

  highlightSlice(index) {
    if (!this.shadowRoot) return;

    const slices = this.shadowRoot.querySelectorAll('.radial-slice');
    const itemsEl = this.shadowRoot.querySelectorAll('.radial-item');
    const hubIndicator = this.shadowRoot.querySelector('.radial-center-indicator');
    const centerHub = this.shadowRoot.querySelector('.radial-center-hub');
    const items = this.getCurrentItems();

    const activeItem = (index >= 0 && index < items.length) ? items[index] : null;
    const activeColor = activeItem?.color || '#6366f1';

    slices.forEach((s, idx) => {
      if (idx === index) {
        s.classList.add('active');
        s.style.fill = activeColor;
        s.style.stroke = '#ffffff';
        s.style.strokeWidth = '2.2px';
      } else {
        s.classList.remove('active');
        s.style.fill = 'rgba(30, 41, 59, 0.92)';
        s.style.stroke = 'rgba(255,255,255,0.15)';
        s.style.strokeWidth = '1.5px';
      }
    });

    itemsEl.forEach((itemEl, idx) => {
      const label = itemEl.querySelector('.radial-item-label');
      if (idx === index) {
        itemEl.classList.add('active');
        if (label) {
          label.style.color = '#ffffff';
          label.style.fontWeight = '700';
        }
      } else {
        itemEl.classList.remove('active');
        if (label) {
          label.style.color = '#f1f5f9';
          label.style.fontWeight = '600';
        }
      }
    });

    if (centerHub) {
      centerHub.style.borderColor = (index >= 0) ? activeColor : 'rgba(255, 255, 255, 0.18)';
    }

    if (hubIndicator) {
      if (index >= 0) {
        hubIndicator.style.transform = 'scale(1.3)';
        hubIndicator.style.backgroundColor = activeColor;
      } else {
        hubIndicator.style.transform = 'scale(1)';
        hubIndicator.style.backgroundColor = '#6366f1';
      }
    }
  }

  close(executeSelected = true) {
    if (!this.isOpen) return;
    this.isOpen = false;

    window.removeEventListener('wheel', this.handleWheelBound, { capture: true, passive: false });

    const items = this.getCurrentItems();
    const selectedItem = (this.selectedIndex >= 0 && this.selectedIndex < items.length)
      ? items[this.selectedIndex]
      : null;

    if (this.config.radialSoundEnabled !== false) {
      if (executeSelected && selectedItem) {
        this.soundFx.playSelect();
      } else {
        this.soundFx.playClose();
      }
    }

    if (this.container) {
      this.container.style.display = 'none';
    }

    if (executeSelected && selectedItem) {
      if (selectedItem.action === 'RADIAL_PAGE_NEXT') {
        this.nextPage();
        return;
      }
      if (selectedItem.action === 'RADIAL_PAGE_PREV') {
        this.prevPage();
        return;
      }

      if (this.onSelectCallback) {
        this.onSelectCallback(selectedItem.action);
      }
    }
  }
}
