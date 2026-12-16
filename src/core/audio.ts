// Zero-asset Web Audio synthesizer for subtle mechanical feedback (disabled by default).
class AudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (next && typeof window !== 'undefined' && !this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  playTick(kind: 'step' | 'commit' | 'fault' | 'switch' = 'step'): void {
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const profiles: Record<'step' | 'commit' | 'fault' | 'switch', { freq: number; endFreq: number; dur: number; type: OscillatorType }> = {
      step: { freq: 520, endFreq: 420, dur: 0.045, type: 'triangle' },
      commit: { freq: 580, endFreq: 860, dur: 0.09, type: 'sine' },
      fault: { freq: 210, endFreq: 110, dur: 0.12, type: 'sawtooth' },
      switch: { freq: 660, endFreq: 740, dur: 0.04, type: 'sine' },
    };

    const p = profiles[kind];
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, p.endFreq), now + p.dur);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.01);
  }
}

export const audioEngine = new AudioEngine();
