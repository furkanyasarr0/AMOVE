/**
 * AMOVE - Samsung Smart Hub Style Sound Effects Motoru (Web Audio API)
 * Sentezlenen sesler: Eb-Ab-C-Eb açılış akoru, hover tıkırtısı, seçim akoru, sayfa geçiş ve C-Ab-Eb kapanış inişi.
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

// Namespace export
window.AMOVE = window.AMOVE || {};
window.AMOVE.SoundEffects = RadialSoundEffects;
window.RadialSoundEffects = RadialSoundEffects;
