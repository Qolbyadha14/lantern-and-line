// Synthesised harbour sounds — no audio files, everything is WebAudio.
// The context is only created after the first user gesture, and M mutes.

export class HarbourAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }
  wake() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  noise(dur, gain, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // Deterministic pseudo-noise so nothing here needs Math.random.
      const white = Math.sin(i * 127.1 + t * 311.7) * 43758.5453 % 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 2.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }
  castWhoosh() { this.noise(0.35, 0.10, 1600); }
  plop() { this.tone(320, 0.16, 'sine', 0.14, 90); this.noise(0.12, 0.06, 700); }
  nibble() { this.tone(880, 0.07, 'triangle', 0.05); }
  bite() { this.tone(1240, 0.14, 'triangle', 0.14); this.tone(1660, 0.18, 'triangle', 0.10); }
  hookSet() { this.noise(0.18, 0.14, 1200); this.tone(520, 0.12, 'square', 0.05, 760); }
  reelClick() { this.tone(1900, 0.03, 'square', 0.025); }
  surge() { this.noise(0.4, 0.12, 500); }
  splash() { this.noise(0.3, 0.16, 900); }
  lineSnap() { this.tone(2400, 0.1, 'sawtooth', 0.08, 300); }
  catchFanfare(rarity) {
    const base = [523, 587, 659, 784];
    const notes = rarity >= 3 ? [523, 659, 784, 1046, 1318] : base;
    notes.forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.28, 'triangle', 0.12), i * 95);
    });
  }
  coin() { this.tone(1560, 0.09, 'square', 0.05); this.tone(2090, 0.14, 'square', 0.04); }
  gull() { this.tone(1400, 0.3, 'sine', 0.03, 900); }
}
