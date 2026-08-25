/**
 * AMOVE - Elegant Radial / Pie Menu Component
 * Renders an isolated SVG/DOM pie menu centered at mouse coords with smooth animations and glassmorphism.
 */

class RadialMenu {
  constructor(config = {}) {
    this.config = config;
    this.container = null;
    this.shadowRoot = null;
    this.isOpen = false;
    this.centerX = 0;
    this.centerY = 0;
    this.radius = config.radialRadius || 130;
    this.innerRadius = 40;
    this.selectedIndex = -1;
    this.items = config.radialItems || [];
    this.onSelectCallback = null;
  }

  updateConfig(config) {
    this.config = { ...this.config, ...config };
    this.radius = this.config.radialRadius || 130;
    this.items = this.config.radialItems || [];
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
    this.centerX = x;
    this.centerY = y;
    this.onSelectCallback = onSelect;
    this.selectedIndex = -1;
    this.isOpen = true;

    this.renderMenu();

    const menuEl = this.shadowRoot?.querySelector('.radial-wrapper');
    if (menuEl) {
      requestAnimationFrame(() => {
        menuEl.classList.add('visible');
      });
    }
  }

  renderMenu() {
    if (!this.shadowRoot) return;

    const itemCount = this.items.length;
    if (itemCount === 0) return;

    const angleStep = (2 * Math.PI) / itemCount;
    const size = this.radius * 2 + 80;
    const center = size / 2;

    let slicesSvg = '';
    let itemsHtml = '';

    for (let i = 0; i < itemCount; i++) {
      const item = this.items[i];
      const startAngle = i * angleStep - Math.PI / 2 - angleStep / 2;
      const endAngle = startAngle + angleStep;
      const midAngle = startAngle + angleStep / 2;

      const pathD = this.createSectorPath(center, center, this.innerRadius, this.radius, startAngle, endAngle);

      slicesSvg += `
        <path class="radial-slice" data-index="${i}" d="${pathD}" fill="rgba(30, 41, 59, 0.85)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
      `;

      const iconRadius = (this.innerRadius + this.radius) / 2;
      const iconX = center + Math.cos(midAngle) * iconRadius;
      const iconY = center + Math.sin(midAngle) * iconRadius;

      const iconSvg = renderSvgIcon(item.icon, 22, item.color || '#ffffff');

      itemsHtml += `
        <div class="radial-item" data-index="${i}" style="left: ${iconX}px; top: ${iconY}px;">
          <div class="radial-item-icon">${iconSvg}</div>
          <div class="radial-item-label">${item.label}</div>
        </div>
      `;
    }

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
          background: rgba(0, 0, 0, 0.25);
          backdrop-filter: blur(2px);
          opacity: 0;
          transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .radial-wrapper {
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          transform: translate(-50%, -50%) scale(0.65);
          opacity: 0;
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.18s ease-out;
          filter: drop-shadow(0 15px 35px rgba(0,0,0,0.45));
        }

        .radial-wrapper.visible {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }

        .radial-svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        .radial-slice {
          transition: fill 0.12s ease, transform 0.12s ease;
          cursor: pointer;
        }

        .radial-slice.active {
          fill: rgba(99, 102, 241, 0.88) !important;
          stroke: rgba(255, 255, 255, 0.7);
          stroke-width: 2px;
          filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.8));
        }

        .radial-center-hub {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: ${this.innerRadius * 2 - 6}px;
          height: ${this.innerRadius * 2 - 6}px;
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.94);
          border: 2px solid rgba(255, 255, 255, 0.15);
          box-shadow: inset 0 2px 4px rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }

        .radial-center-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #6366f1;
          box-shadow: 0 0 8px #6366f1;
          transition: transform 0.15s ease, background-color 0.15s ease;
        }

        .radial-items-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .radial-item {
          position: absolute;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          pointer-events: none;
          transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .radial-item.active {
          transform: translate(-50%, -50%) scale(1.15);
        }

        .radial-item-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        }

        .radial-item-label {
          font-size: 11px;
          font-weight: 600;
          color: #f1f5f9;
          white-space: nowrap;
          text-shadow: 0 1px 3px rgba(0,0,0,0.8);
          margin-top: 2px;
          letter-spacing: 0.2px;
        }

        .radial-item.active .radial-item-label {
          color: #ffffff;
          font-weight: 700;
        }
      </style>

      <div class="radial-backdrop"></div>
      <div class="radial-wrapper" style="left: ${this.centerX}px; top: ${this.centerY}px;">
        <svg class="radial-svg" viewBox="0 0 ${size} ${size}">
          <g>${slicesSvg}</g>
        </svg>
        <div class="radial-center-hub">
          <div class="radial-center-indicator"></div>
        </div>
        <div class="radial-items-overlay">
          ${itemsHtml}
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

    // Dead-zone check
    if (distance > this.innerRadius * 0.7) {
      const itemCount = this.items.length;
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
      this.selectedIndex = newIndex;
      this.highlightSlice(newIndex);
    }
  }

  highlightSlice(index) {
    if (!this.shadowRoot) return;

    const slices = this.shadowRoot.querySelectorAll('.radial-slice');
    const items = this.shadowRoot.querySelectorAll('.radial-item');
    const hubIndicator = this.shadowRoot.querySelector('.radial-center-indicator');

    slices.forEach((s, idx) => {
      if (idx === index) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });

    items.forEach((item, idx) => {
      if (idx === index) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    if (hubIndicator) {
      if (index >= 0) {
        hubIndicator.style.transform = 'scale(1.4)';
        hubIndicator.style.backgroundColor = this.items[index]?.color || '#6366f1';
        hubIndicator.style.boxShadow = `0 0 12px ${this.items[index]?.color || '#6366f1'}`;
      } else {
        hubIndicator.style.transform = 'scale(1)';
        hubIndicator.style.backgroundColor = '#6366f1';
        hubIndicator.style.boxShadow = '0 0 8px #6366f1';
      }
    }
  }

  close(executeSelected = true) {
    if (!this.isOpen) return;
    this.isOpen = false; // Set immediately

    const selectedItem = (this.selectedIndex >= 0 && this.selectedIndex < this.items.length)
      ? this.items[this.selectedIndex]
      : null;

    const wrapper = this.shadowRoot?.querySelector('.radial-wrapper');
    if (wrapper) {
      wrapper.classList.remove('visible');
    }

    const host = this.container;
    setTimeout(() => {
      if (host && host.parentNode) {
        host.remove();
      }
      this.container = null;
      this.shadowRoot = null;
    }, 180);

    if (executeSelected && selectedItem && this.onSelectCallback) {
      this.onSelectCallback(selectedItem.action);
    }
  }
}
