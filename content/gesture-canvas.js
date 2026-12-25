/**
 * Draws the pointer or gesture trail and displays the live gesture match.
 */
class GestureEngine {
  constructor() {
    this.active = false;
    this.frame = null;
    this.canvas = null;
    this.tooltip = null;
  }

  start(x, y, mode, config) {
    this.active = true;
    this.config = config;
    this.pattern = mode === 'gesture' ? new GesturePattern(x, y, config.gestureMinDistance) : null;
    this.pendingPoints = [];
    this.lastDrawn = { x, y };
    this.tipCode = null;

    this.ensureCanvas();
    if (this.pattern && config.gestureShowTooltip) this.ensureTooltip();
    this.canvas.style.setProperty('display', 'block', 'important');

    if (this.ctx) {
      const color = this.pattern ? '#ff8278' : config.gestureTrailColor;
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = config.gestureTrailWidth;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.shadowColor = this.pattern ? color : 'transparent';
      this.ctx.shadowBlur = this.pattern ? 5 : 0;
    }
  }

  ensureCanvas() {
    if (!this.canvas?.isConnected) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'amove-gesture-canvas';
      (document.body || document.documentElement).append(this.canvas);
      this.ctx = this.canvas.getContext('2d');
    }
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  ensureTooltip() {
    if (this.tooltip?.isConnected) return;
    this.tooltip = document.createElement('div');
    this.tooltip.id = 'amove-gesture-tooltip';
    this.tooltip.innerHTML = '<div class="amove-tooltip-arrows"></div><div class="amove-tooltip-action"><span></span><span></span></div>';
    [this.tipArrows, this.tipAction] = this.tooltip.children;
    [this.tipIcon, this.tipText] = this.tipAction.children;
    (document.body || document.documentElement).append(this.tooltip);
  }

  addPoint(x, y) {
    if (!this.active) return;
    this.pattern?.addPoint(x, y);
    this.pendingPoints.push({ x, y });
    if (this.frame === null) {
      this.frame = requestAnimationFrame(() => {
        this.frame = null;
        this.renderFrame();
      });
    }
  }

  renderFrame() {
    if (this.pendingPoints.length === 0) return;
    if (this.ctx) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.lastDrawn.x, this.lastDrawn.y);
      for (const { x, y } of this.pendingPoints) this.ctx.lineTo(x, y);
      this.ctx.stroke();
    }
    this.lastDrawn = this.pendingPoints.at(-1);
    this.pendingPoints.length = 0;
    if (this.pattern && this.config.gestureShowTooltip) this.updateTooltip(this.lastDrawn);
  }

  match() {
    const code = this.pattern?.code;
    return code ? this.config.gestures.find(item => item.gesture === code) : undefined;
  }

  updateTooltip({ x, y }) {
    const code = this.pattern.code;
    if (!code) return;
    if (code !== this.tipCode) {
      this.tipCode = code;
      const match = this.match();
      const definition = match ? getActionDefinition(match.action) : undefined;
      this.tipArrows.textContent = GesturePattern.arrows(code);
      this.tipText.textContent = match?.name || definition?.name || match?.action || 'Bilinmeyen Hareket';
      this.tipIcon.innerHTML = match ? renderSvgIcon(match.icon || definition?.icon, 16) : '';
      this.tipAction.classList.toggle('amove-matched', Boolean(match));
      this.tipAction.classList.toggle('amove-unmatched', !match);
    }

    const left = x + 244 > window.innerWidth ? x - 240 : x + 16;
    const top = y + 54 > window.innerHeight ? y - 47 : y + 15;
    this.tooltip.style.transform = `translate3d(${Math.max(10, left)}px, ${Math.max(10, top)}px, 0)`;
    this.tooltip.classList.add('amove-visible');
  }

  stop() {
    const action = this.active ? this.match()?.action : undefined;
    this.cancel();
    return action;
  }

  cancel() {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.active = false;
    this.pattern = null;
    this.pendingPoints = [];
    if (this.canvas) {
      this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.canvas.style.setProperty('display', 'none', 'important');
    }
    this.tooltip?.classList.remove('amove-visible');
  }
}
