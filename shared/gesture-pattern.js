/**
 * Direction recognition for both live gestures and the settings recorder.
 */
class GesturePattern {
  constructor(x, y, minDistance) {
    this.anchorX = x;
    this.anchorY = y;
    this.minDistance = minDistance;
    this.code = '';
  }

  addPoint(x, y) {
    const dx = x - this.anchorX;
    const dy = y - this.anchorY;
    if (Math.hypot(dx, dy) < this.minDistance) return false;

    this.anchorX = x;
    this.anchorY = y;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    let direction = 'U';
    if (angle >= -45 && angle <= 45) direction = 'R';
    else if (angle > 45 && angle < 135) direction = 'D';
    else if (angle >= 135 || angle <= -135) direction = 'L';

    if (this.code.endsWith(direction)) return false;
    this.code += direction;
    return true;
  }

  static arrows(code) {
    const arrows = { U: '↑', D: '↓', L: '←', R: '→' };
    return Array.from(code, direction => arrows[direction] ?? direction).join(' ');
  }
}
