/**
 * AMOVE - Vivaldi-style Gesture Canvas & Vector Engine
 * Tracks mouse path, draws real-time trail on full-screen canvas, and computes direction codes.
 */

class GestureEngine {
  constructor(config = {}) {
    this.config = config;
    this.canvas = null;
    this.ctx = null;
    this.tooltip = null;
    this.points = [];
    this.directions = [];
    this.currentGesture = '';
    this.lastAnchor = null;
    this.isActive = false;
    this.minDistance = config.gestureMinDistance || 15;
  }

  updateConfig(config) {
    this.config = { ...this.config, ...config };
    this.minDistance = this.config.gestureMinDistance || 15;
  }

  start(startX, startY) {
    this.isActive = true;
    this.points = [{ x: startX, y: startY }];
    this.directions = [];
    this.currentGesture = '';
    this.lastAnchor = { x: startX, y: startY };

    this.ensureCanvas();
    this.ensureTooltip();

    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.updateTooltip(startX, startY, '', null);
  }

  ensureCanvas() {
    if (!this.canvas || !this.canvas.parentNode) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'amove-gesture-canvas';
      this.canvas.className = 'amove-overlay-canvas';
      const target = document.body || document.documentElement;
      if (target) {
        target.appendChild(this.canvas);
      }
      this.ctx = this.canvas.getContext('2d');
    }
    this.resizeCanvas();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  ensureTooltip() {
    if (!this.tooltip || !this.tooltip.parentNode) {
      this.tooltip = document.createElement('div');
      this.tooltip.id = 'amove-gesture-tooltip';
      this.tooltip.className = 'amove-gesture-tooltip';
      const target = document.body || document.documentElement;
      if (target) {
        target.appendChild(this.tooltip);
      }
    }
  }

  addPoint(x, y) {
    if (!this.isActive) return;

    this.points.push({ x, y });
    this.drawTrail();

    // Check direction change from last anchor
    const dx = x - this.lastAnchor.x;
    const dy = y - this.lastAnchor.y;
    const distance = Math.hypot(dx, dy);

    if (distance >= this.minDistance) {
      const dir = this.calculateDirection(dx, dy);
      const lastDir = this.directions[this.directions.length - 1];

      if (dir && dir !== lastDir) {
        this.directions.push(dir);
        this.currentGesture = this.directions.join('');
        this.lastAnchor = { x, y };
      }

      const matched = this.findMatchingAction(this.currentGesture);
      this.updateTooltip(x, y, this.currentGesture, matched);
    } else {
      const matched = this.findMatchingAction(this.currentGesture);
      this.updateTooltip(x, y, this.currentGesture, matched);
    }
  }

  calculateDirection(dx, dy) {
    const angle = Math.atan2(dy, dx) * (180 / Math.PI); // -180 to 180
    if (angle >= -45 && angle <= 45) return 'R';
    if (angle > 45 && angle < 135) return 'D';
    if (angle >= 135 || angle <= -135) return 'L';
    if (angle > -135 && angle < -45) return 'U';
    return null;
  }

  findMatchingAction(gestureCode) {
    if (!gestureCode || !this.config.gestures) return null;
    const item = this.config.gestures.find(g => g.gesture === gestureCode);
    if (!item) return null;
    return {
      action: item.action,
      name: item.name || (typeof ACTION_DEFINITIONS !== 'undefined' ? ACTION_DEFINITIONS[item.action]?.name : item.action) || item.action,
      icon: item.icon || (typeof ACTION_DEFINITIONS !== 'undefined' ? ACTION_DEFINITIONS[item.action]?.icon : 'arrow-right') || 'arrow-right'
    };
  }

  drawTrail() {
    if (!this.ctx || this.points.length < 2) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.strokeStyle = this.config.gestureTrailColor || '#6366f1';
    this.ctx.lineWidth = this.config.gestureTrailWidth || 4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    this.ctx.shadowColor = this.config.gestureTrailColor || '#6366f1';
    this.ctx.shadowBlur = 8;

    this.ctx.beginPath();
    this.ctx.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < this.points.length; i++) {
      const xc = (this.points[i - 1].x + this.points[i].x) / 2;
      const yc = (this.points[i - 1].y + this.points[i].y) / 2;
      this.ctx.quadraticCurveTo(this.points[i - 1].x, this.points[i - 1].y, xc, yc);
    }

    const last = this.points[this.points.length - 1];
    this.ctx.lineTo(last.x, last.y);
    this.ctx.stroke();
  }

  getArrowRepresentation(gestureCode) {
    const map = { U: '↑', D: '↓', L: '←', R: '→' };
    return gestureCode.split('').map(c => map[c] || c).join(' ');
  }

  updateTooltip(x, y, gestureCode, matchedAction) {
    if (!this.tooltip || this.config.gestureShowTooltip === false) return;

    if (!gestureCode) {
      this.tooltip.classList.remove('amove-visible');
      return;
    }

    const arrows = this.getArrowRepresentation(gestureCode);
    const actionText = matchedAction ? matchedAction.name : 'Bilinmeyen Hareket';
    const isMatched = !!matchedAction;

    this.tooltip.innerHTML = `
      <div class="amove-tooltip-arrows">${arrows}</div>
      <div class="amove-tooltip-action ${isMatched ? 'amove-matched' : 'amove-unmatched'}">
        ${matchedAction ? renderSvgIcon(matchedAction.icon, 16) : ''}
        <span>${actionText}</span>
      </div>
    `;

    const offset = 20;
    let left = x + offset;
    let top = y + offset;

    if (left + 160 > window.innerWidth) left = x - 170;
    if (top + 60 > window.innerHeight) top = y - 70;

    this.tooltip.style.left = `${Math.max(10, left)}px`;
    this.tooltip.style.top = `${Math.max(10, top)}px`;
    this.tooltip.classList.add('amove-visible');
  }

  stop() {
    this.isActive = false;
    const finalGesture = this.currentGesture;
    const matched = this.findMatchingAction(finalGesture);

    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    if (this.tooltip) {
      this.tooltip.classList.remove('amove-visible');
    }

    this.points = [];
    this.directions = [];
    this.currentGesture = '';

    return matched ? matched.action : null;
  }

  cancel() {
    this.isActive = false;
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (this.tooltip) {
      this.tooltip.classList.remove('amove-visible');
    }
    this.points = [];
    this.directions = [];
    this.currentGesture = '';
  }
}
