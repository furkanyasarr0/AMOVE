/**
 * Renders the radial menu in a persistent Shadow DOM.
 */
class RadialMenu {
  constructor(config) {
    this.config = config;
    this.pages = config.radialPages;
    this.isOpen = false;
    this.selectedIndex = -1;
    this.pageIndex = 0;
    this.handleWheel = this.handleWheel.bind(this);
    this.sound = new RadialSoundEffects();
  }

  updateConfig(config) {
    const pageId = this.pages[this.pageIndex]?.id;
    this.config = config;
    this.pages = config.radialPages;
    this.pageIndex = Math.max(0, this.pages.findIndex(page => page.id === pageId));
    if (this.isOpen) this.renderPage();
  }

  ensureHost() {
    if (this.host?.isConnected) return;
    this.host = document.createElement('div');
    this.host.id = 'amove-radial-host';
    this.host.style.display = 'none';
    const shadow = this.host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host {
          all: initial;
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: block;
          pointer-events: none;
          color-scheme: dark;
          font: 13px/1.35 "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
          user-select: none;
          --stage: #14251e;
          --slice: #293d33;
          --edge: #607c6d;
          --light: #f1f7ef;
          --muted: #b6cbbd;
          --lime: #dcf493;
        }

        .radial-backdrop {
          position: absolute;
          inset: 0;
          background: #0a1712;
          opacity: 0;
          transition: opacity .10s ease;
        }
        .radial-backdrop.visible { opacity: .28; }

        .radial-wrapper {
          position: absolute;
          width: var(--menu-size);
          height: var(--menu-size);
          transform: translate3d(-50%, -50%, 0);
          color: var(--light);
        }
        .radial-wrapper::before {
          position: absolute;
          inset: 34px;
          border: 1px solid #b8d7c475;
          border-radius: 50%;
          background: #14251ef5;
          box-shadow: 0 12px 34px #0a171255;
          content: "";
        }

        .radial-page-banner {
          position: absolute;
          z-index: 1;
          top: 1px;
          left: 50%;
          align-items: center;
          gap: 7px;
          max-width: calc(100% - 36px);
          padding: 5px 9px;
          border: 1px solid var(--edge);
          border-radius: 7px;
          background: var(--stage);
          transform: translateX(-50%);
          color: var(--light);
          font-size: 11px;
          font-weight: 680;
          white-space: nowrap;
        }
        .radial-page-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
        .wheel-hint { flex: none; padding-inline-start: 7px; border-inline-start: 1px solid var(--edge); color: var(--muted); font-weight: 550; }

        .radial-ring-group, .radial-items-overlay { position: absolute; inset: 0; }
        .radial-ring-group { transform-origin: center; }
        .radial-ring-group.spin-next { animation: ringSpinNext .14s cubic-bezier(.2, .9, .3, 1) both; }
        .radial-ring-group.spin-prev { animation: ringSpinPrev .14s cubic-bezier(.2, .9, .3, 1) both; }
        @keyframes ringSpinNext { from { transform: rotate(-35deg); opacity: .74; } to { transform: rotate(0); opacity: 1; } }
        @keyframes ringSpinPrev { from { transform: rotate(35deg); opacity: .74; } to { transform: rotate(0); opacity: 1; } }

        .radial-svg { display: block; width: 100%; height: 100%; overflow: visible; }
        .radial-slice {
          fill: var(--slice);
          stroke: var(--edge);
          stroke-width: 1.2px;
          animation: slice-in .078s ease-out both;
          transition: fill .10s ease, stroke .10s ease;
        }
        .radial-slice.active {
          fill: color-mix(in srgb, var(--slice-color) 28%, var(--slice));
          stroke: var(--light);
          stroke-width: 1.8px;
        }
        @keyframes slice-in { from { opacity: 0; } to { opacity: 1; } }

        .radial-item {
          position: absolute;
          display: grid;
          justify-items: center;
          gap: 3px;
          transform: translate3d(-50%, -50%, 0);
          animation: slice-in .078s ease-out both;
          transition: transform .12s ease;
        }
        .radial-item.active { transform: translate3d(-50%, -50%, 0) scale(1.07); }
        .radial-item-icon { display: flex; }
        .radial-item-icon svg { stroke: color-mix(in srgb, var(--slice-color) 55%, var(--light)); }
        .radial-item-label {
          max-width: var(--label-width);
          overflow: hidden;
          color: var(--light);
          font-size: var(--label-size);
          font-weight: 670;
          text-overflow: ellipsis;
          text-shadow: 0 1px 3px #0a1712;
          white-space: nowrap;
        }

        .radial-center-hub {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 1;
          display: grid;
          width: 78px;
          height: 78px;
          place-items: center;
          border: 1px solid var(--edge);
          border-radius: 50%;
          background: var(--stage);
          color: var(--light);
          transform: translate3d(-50%, -50%, 0);
          transition: border-color .12s ease;
        }
        .radial-center-indicator { width: 9px; height: 9px; border-radius: 50%; background: var(--lime); transition: transform .10s ease, background-color .10s ease; }
        .page-hub-badge { display: grid; justify-items: center; gap: 6px; }
        .page-hub-text { font: 650 12px/1 "Cascadia Mono", "Consolas", monospace; }
        .page-hub-dots { display: flex; justify-content: center; gap: 3px; max-width: 54px; flex-wrap: wrap; }
        .page-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--edge); }
        .page-dot.active { background: var(--lime); }

        .radial-empty {
          position: absolute;
          top: calc(50% + 50px);
          left: 50%;
          z-index: 1;
          padding: 4px 7px;
          border: 1px solid var(--edge);
          border-radius: 6px;
          background: var(--stage);
          color: var(--muted);
          transform: translateX(-50%);
          font-size: 11px;
          white-space: nowrap;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before { animation-duration: .001ms !important; animation-delay: 0ms !important; transition-duration: .001ms !important; }
        }
      </style>
      <div class="radial-backdrop"></div>
      <div class="radial-wrapper">
        <div class="radial-page-banner">
          <span class="radial-page-name"></span>
          <span class="wheel-hint">Tekerlek</span>
        </div>
        <div class="radial-ring-group"></div>
        <div class="radial-center-hub"></div>
        <div class="radial-empty" hidden>Bu sayfada dilim yok</div>
      </div>
    `;

    this.backdrop = shadow.querySelector('.radial-backdrop');
    this.wrapper = shadow.querySelector('.radial-wrapper');
    this.ring = shadow.querySelector('.radial-ring-group');
    this.hub = shadow.querySelector('.radial-center-hub');
    this.banner = shadow.querySelector('.radial-page-banner');
    this.pageName = shadow.querySelector('.radial-page-name');
    this.empty = shadow.querySelector('.radial-empty');
    (document.body || document.documentElement).append(this.host);
  }

  open(x, y) {
    if (!this.pages.some(page => page.items.length)) return false;
    this.ensureHost();
    this.centerX = x;
    this.centerY = y;
    this.pageIndex = 0;
    this.wrapper.style.left = `${x}px`;
    this.wrapper.style.top = `${y}px`;
    this.host.style.display = 'block';
    this.isOpen = true;
    this.renderPage();
    this.backdrop.classList.add('visible');
    window.addEventListener('wheel', this.handleWheel, { capture: true, passive: false });
    this.play('playOpen');
    return true;
  }

  containsPoint(x, y) {
    return Math.hypot(x - this.centerX, y - this.centerY) <= this.config.radialRadius;
  }

  handleWheel(event) {
    if (!this.isOpen || this.pages.length <= 1 || event.deltaY === 0) return;
    event.preventDefault();
    event.stopPropagation();
    this.changePage(Math.sign(event.deltaY));
  }

  changePage(direction) {
    const count = this.pages.length;
    if (count <= 1) return false;
    this.pageIndex = (this.pageIndex + direction + count) % count;
    this.renderPage(direction);
    this.play('playPageSwitch');
    return true;
  }

  renderPage(direction = 0) {
    const page = this.pages[this.pageIndex];
    const items = page.items;
    const size = this.config.radialRadius * 2 + 80;
    const isDense = items.length >= 10;
    const hasPages = this.pages.length > 1;
    const sectors = getRadialSectors(items.length, this.config.radialRadius, size);

    this.selectedIndex = -1;
    this.wrapper.style.setProperty('--menu-size', `${size}px`);
    this.wrapper.style.setProperty('--label-size', isDense ? '10px' : '11px');
    this.wrapper.style.setProperty('--label-width', isDense ? '68px' : '90px');
    this.banner.style.display = hasPages ? 'flex' : 'none';
    this.pageName.textContent = page.name || `Sayfa ${this.pageIndex + 1}`;
    this.empty.hidden = items.length > 0;
    this.hub.style.borderColor = '';

    const paths = sectors.map(({ path }, index) => {
      const delay = direction ? 0 : index * 12;
      return `<path class="radial-slice" d="${path}" style="animation-delay: ${delay}ms;" />`;
    });
    const labels = sectors.map(({ x, y }, index) => {
      const item = items[index];
      const delay = direction ? 0 : index * 12;
      return `
        <div class="radial-item" style="left: ${x}px; top: ${y}px; animation-delay: ${delay}ms;">
          <div class="radial-item-icon">${renderSvgIcon(item.icon, isDense ? 19 : 22, '#dcf493')}</div>
          <div class="radial-item-label"></div>
        </div>
      `;
    });

    const ring = document.createElement('div');
    ring.className = 'radial-ring-group';
    if (direction) ring.classList.add(direction > 0 ? 'spin-next' : 'spin-prev');
    ring.innerHTML = `
      <svg class="radial-svg" viewBox="0 0 ${size} ${size}"><g>${paths.join('')}</g></svg>
      <div class="radial-items-overlay">${labels.join('')}</div>
    `;
    this.ring.replaceWith(ring);
    this.ring = ring;
    const dots = this.pages.map((_, index) => `<span class="page-dot${index === this.pageIndex ? ' active' : ''}"></span>`);
    this.hub.innerHTML = hasPages
      ? `<div class="page-hub-badge"><span class="page-hub-text">${this.pageIndex + 1} / ${this.pages.length}</span><div class="page-hub-dots">${dots.join('')}</div></div>`
      : '<div class="radial-center-indicator"></div>';

    this.slices = this.ring.querySelectorAll('.radial-slice');
    this.items = this.ring.querySelectorAll('.radial-item');
    this.centerIndicator = this.hub.querySelector('.radial-center-indicator');
    items.forEach((item, index) => {
      const color = item.color || '#dcf493';
      this.slices[index].style.setProperty('--slice-color', color);
      this.items[index].style.setProperty('--slice-color', color);
      this.items[index].querySelector('.radial-item-label').textContent = item.label;
    });
  }

  updateHover(x, y, playSound = true) {
    if (!this.isOpen) return;
    const items = this.pages[this.pageIndex].items;
    const dx = x - this.centerX;
    const dy = y - this.centerY;
    let index = -1;

    if (items.length && Math.hypot(dx, dy) > RADIAL_INNER_RADIUS * 0.7) {
      const full = 2 * Math.PI;
      const step = full / items.length;
      const angle = Math.atan2(dy, dx) + Math.PI / 2 + step / 2;
      index = Math.floor(((angle + full) % full) / step);
    }
    if (index === this.selectedIndex) return;

    this.slices[this.selectedIndex]?.classList.remove('active');
    this.items[this.selectedIndex]?.classList.remove('active');
    this.slices[index]?.classList.add('active');
    this.items[index]?.classList.add('active');
    this.selectedIndex = index;

    const color = items[index]?.color ?? (index < 0 ? '' : '#dcf493');
    this.hub.style.borderColor = color;
    if (this.centerIndicator) {
      this.centerIndicator.style.backgroundColor = color;
      this.centerIndicator.style.transform = index < 0 ? '' : 'scale(1.3)';
    }
    if (index >= 0 && playSound) this.play('playHover');
  }

  selectAt(x, y) {
    if (!this.isOpen) return null;
    this.updateHover(x, y, false);
    const action = this.pages[this.pageIndex].items[this.selectedIndex]?.action;
    if (action === 'RADIAL_PAGE_NEXT' || action === 'RADIAL_PAGE_PREV') {
      if (this.changePage(action === 'RADIAL_PAGE_NEXT' ? 1 : -1)) return null;
      this.close();
      return null;
    }
    if (!action) this.close();
    return action ?? null;
  }

  close(selected = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    window.removeEventListener('wheel', this.handleWheel, true);
    this.backdrop.classList.remove('visible');
    this.host.style.display = 'none';
    this.play(selected ? 'playSelect' : 'playClose');
  }

  play(effect) {
    if (this.config.radialSoundEnabled) this.sound[effect]();
  }
}
