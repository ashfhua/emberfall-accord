// Emberfall Accord — tiny synthesized sound effects, no audio files needed.

export class SoundBoard {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  #ensure() {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  tone(freq, { at = 0, dur = 0.16, type = "sine", gain = 0.12, slideTo = null } = {}) {
    if (!this.enabled) return;
    const ctx = this.#ensure();
    if (!ctx) return;
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  click() { this.tone(660, { dur: 0.07, type: "triangle", gain: 0.06 }); }
  select() { this.tone(880, { dur: 0.09, type: "triangle", gain: 0.07 }); }
  draw() { this.tone(520, { dur: 0.12, type: "triangle", gain: 0.05, slideTo: 780 }); }
  play() {
    this.tone(392, { dur: 0.14, type: "triangle", gain: 0.11 });
    this.tone(587, { at: 0.07, dur: 0.18, type: "triangle", gain: 0.11 });
  }
  spell() {
    this.tone(1046, { dur: 0.22, type: "sine", gain: 0.1, slideTo: 1568 });
    this.tone(784, { at: 0.06, dur: 0.24, type: "sine", gain: 0.08, slideTo: 1175 });
  }
  attack() { this.tone(220, { dur: 0.18, type: "sawtooth", gain: 0.07, slideTo: 110 }); }
  hit() {
    this.tone(140, { dur: 0.2, type: "square", gain: 0.09, slideTo: 70 });
    this.tone(90, { at: 0.02, dur: 0.26, type: "sine", gain: 0.14, slideTo: 48 });
  }
  shield() { this.tone(1318, { dur: 0.2, type: "triangle", gain: 0.1, slideTo: 880 }); }
  heal() {
    this.tone(659, { dur: 0.2, gain: 0.08 });
    this.tone(988, { at: 0.1, dur: 0.28, gain: 0.08 });
  }
  death() { this.tone(330, { dur: 0.34, type: "triangle", gain: 0.1, slideTo: 82 }); }
  turn() { this.tone(523, { dur: 0.14, type: "triangle", gain: 0.08 }); this.tone(784, { at: 0.09, dur: 0.18, type: "triangle", gain: 0.08 }); }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, { at: i * 0.13, dur: 0.42, type: "triangle", gain: 0.12 }));
  }
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, { at: i * 0.19, dur: 0.5, type: "triangle", gain: 0.11 }));
  }
}
