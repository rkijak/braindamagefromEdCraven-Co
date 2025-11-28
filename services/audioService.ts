
class AudioService {
  private ctx: AudioContext | null = null;
  private suspenseOsc: OscillatorNode | null = null;
  private suspenseGain: GainNode | null = null;
  private suspenseLfo: OscillatorNode | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.ctx;
  }

  public async resume() {
    const ctx = this.getContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
  }

  public playClick() {
    this.resume();
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }

  public startSuspense() {
    this.resume();
    if (this.suspenseOsc) return; // Already playing

    const ctx = this.getContext();
    this.suspenseOsc = ctx.createOscillator();
    this.suspenseLfo = ctx.createOscillator();
    this.suspenseGain = ctx.createGain();

    // LFO to modulate filter or amplitude for "tension"
    this.suspenseLfo.type = 'sine';
    this.suspenseLfo.frequency.value = 4; // 4Hz throb
    
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 50; // Depth

    this.suspenseOsc.type = 'triangle';
    this.suspenseOsc.frequency.value = 60; // Low drone

    this.suspenseOsc.connect(this.suspenseGain);
    this.suspenseGain.connect(ctx.destination);

    this.suspenseGain.gain.setValueAtTime(0, ctx.currentTime);
    this.suspenseGain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 1); // Fade in

    this.suspenseOsc.start();
    this.suspenseLfo.start();
  }

  public stopSuspense() {
    if (this.suspenseOsc && this.suspenseGain) {
      const ctx = this.getContext();
      this.suspenseGain.gain.cancelScheduledValues(ctx.currentTime);
      this.suspenseGain.gain.setValueAtTime(this.suspenseGain.gain.value, ctx.currentTime);
      this.suspenseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

      const oldOsc = this.suspenseOsc;
      const oldLfo = this.suspenseLfo;
      
      setTimeout(() => {
        oldOsc.stop();
        oldLfo?.stop();
      }, 500);

      this.suspenseOsc = null;
      this.suspenseLfo = null;
      this.suspenseGain = null;
    }
  }

  public playHit() {
    this.resume();
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Nice "Ding"
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    
    osc.start();
    osc.stop(ctx.currentTime + 1);
  }

  public playDrawSound() {
    // Subtle "pop" for non-winning numbers
    this.resume();
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }

  public playWin(intensity: number = 1) {
    this.resume();
    const ctx = this.getContext();
    
    // Major Chord Arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major
    
    notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + (i * 0.1));
        
        gain.gain.setValueAtTime(0, ctx.currentTime + (i * 0.1));
        gain.gain.linearRampToValueAtTime(0.2 * intensity, ctx.currentTime + (i * 0.1) + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (i * 0.1) + 1.5);
        
        osc.start(ctx.currentTime + (i * 0.1));
        osc.stop(ctx.currentTime + (i * 0.1) + 1.5);
    });
  }

  public playLoss() {
    this.resume();
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  }
}

export const audioService = new AudioService();
