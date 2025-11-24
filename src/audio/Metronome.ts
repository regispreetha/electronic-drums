import { MetronomeSettings } from '../types';

/**
 * Metronome with audio and visual feedback
 * Provides precise timing for practice and recording
 */
export class Metronome {
  private audioContext: AudioContext;
  private settings: MetronomeSettings;
  private isPlaying: boolean = false;
  private currentBeat: number = 0;
  private nextNoteTime: number = 0;
  private schedulerTimer: number | null = null;
  private lookahead: number = 25; // How frequently to call scheduling function (ms)
  private scheduleAheadTime: number = 0.1; // How far ahead to schedule audio (sec)
  private gainNode: GainNode;
  private beatCallbacks: ((beat: number, isAccent: boolean) => void)[] = [];

  constructor(audioContext: AudioContext, settings: MetronomeSettings) {
    this.audioContext = audioContext;
    this.settings = settings;

    // Create gain node for volume control
    this.gainNode = audioContext.createGain();
    this.gainNode.gain.value = settings.volume;
    this.gainNode.connect(audioContext.destination);
  }

  /**
   * Start the metronome
   */
  start(): void {
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.currentBeat = 0;
    this.nextNoteTime = this.audioContext.currentTime;

    // Start the scheduler
    this.scheduler();
  }

  /**
   * Stop the metronome
   */
  stop(): void {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  /**
   * Toggle metronome on/off
   */
  toggle(): void {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }

  /**
   * Main scheduling function
   */
  private scheduler(): void {
    // Schedule all notes that need to play before the next callback
    while (
      this.nextNoteTime <
      this.audioContext.currentTime + this.scheduleAheadTime
    ) {
      this.scheduleNote(this.currentBeat, this.nextNoteTime);
      this.nextNote();
    }

    if (this.isPlaying) {
      this.schedulerTimer = window.setTimeout(() => {
        this.scheduler();
      }, this.lookahead);
    }
  }

  /**
   * Calculate and schedule the next note
   */
  private nextNote(): void {
    const secondsPerBeat = 60.0 / this.settings.bpm;
    this.nextNoteTime += secondsPerBeat;

    this.currentBeat++;
    if (this.currentBeat >= this.settings.timeSignature.numerator) {
      this.currentBeat = 0;
    }
  }

  /**
   * Schedule a single note
   */
  private scheduleNote(beatNumber: number, time: number): void {
    const isAccent = beatNumber === 0 && this.settings.accentFirst;

    // Create the metronome sound
    this.playClick(time, isAccent);

    // Notify visual feedback callbacks
    this.notifyBeatCallbacks(beatNumber, isAccent);
  }

  /**
   * Play the click sound
   */
  private playClick(time: number, isAccent: boolean): void {
    // Create oscillator for click sound
    const osc = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();

    // Higher frequency for accented beat
    osc.frequency.value = isAccent ? 1200 : 800;
    osc.type = 'sine';

    envelope.gain.value = 0;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(isAccent ? 0.8 : 0.5, time + 0.001);
    envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

    osc.connect(envelope);
    envelope.connect(this.gainNode);

    osc.start(time);
    osc.stop(time + 0.05);
  }

  /**
   * Register a callback for beat notifications (for visual feedback)
   */
  onBeat(callback: (beat: number, isAccent: boolean) => void): void {
    this.beatCallbacks.push(callback);
  }

  /**
   * Notify all beat callbacks
   */
  private notifyBeatCallbacks(beat: number, isAccent: boolean): void {
    // Schedule callback to fire at the right time
    const delay = (this.nextNoteTime - this.audioContext.currentTime) * 1000;
    setTimeout(() => {
      this.beatCallbacks.forEach(callback => callback(beat, isAccent));
    }, delay);
  }

  /**
   * Update metronome settings
   */
  updateSettings(settings: Partial<MetronomeSettings>): void {
    this.settings = { ...this.settings, ...settings };

    if (settings.volume !== undefined) {
      this.gainNode.gain.setTargetAtTime(
        settings.volume,
        this.audioContext.currentTime,
        0.01
      );
    }

    if (settings.enabled !== undefined && !settings.enabled && this.isPlaying) {
      this.stop();
    } else if (settings.enabled && !this.isPlaying) {
      this.start();
    }
  }

  /**
   * Get current settings
   */
  getSettings(): MetronomeSettings {
    return { ...this.settings };
  }

  /**
   * Get current beat number
   */
  getCurrentBeat(): number {
    return this.currentBeat;
  }

  /**
   * Check if metronome is playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Set BPM
   */
  setBPM(bpm: number): void {
    this.settings.bpm = Math.max(30, Math.min(300, bpm));
  }

  /**
   * Get BPM
   */
  getBPM(): number {
    return this.settings.bpm;
  }

  /**
   * Tap tempo - call this method on each tap to calculate BPM
   */
  private tapTimes: number[] = [];
  tapTempo(): void {
    const now = Date.now();
    this.tapTimes.push(now);

    // Keep only last 4 taps
    if (this.tapTimes.length > 4) {
      this.tapTimes.shift();
    }

    // Calculate average interval if we have at least 2 taps
    if (this.tapTimes.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < this.tapTimes.length; i++) {
        intervals.push(this.tapTimes[i] - this.tapTimes[i - 1]);
      }

      const avgInterval =
        intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const bpm = Math.round(60000 / avgInterval);

      this.setBPM(bpm);
    }

    // Reset tap times if last tap was more than 2 seconds ago
    setTimeout(() => {
      if (this.tapTimes.length > 0 && Date.now() - this.tapTimes[this.tapTimes.length - 1] > 2000) {
        this.tapTimes = [];
      }
    }, 2000);
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.stop();
    this.gainNode.disconnect();
    this.beatCallbacks = [];
  }
}
