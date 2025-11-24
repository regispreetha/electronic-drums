import { GroovePattern, GrooveStep } from '../types';

/**
 * Pattern sequencer for groove templates and playback
 * Handles pattern recording and playback
 */
export class PatternSequencer {
  private audioContext: AudioContext;
  private isPlaying: boolean = false;
  private currentPattern: GroovePattern | null = null;
  private currentStep: number = 0;
  private nextNoteTime: number = 0;
  private schedulerTimer: number | null = null;
  private lookahead: number = 25;
  private scheduleAheadTime: number = 0.1;
  private stepCallbacks: Map<string, (velocity: number) => void> = new Map();

  // Recording state
  private isRecording: boolean = false;
  private recordedSteps: GrooveStep[] = [];
  private recordStartTime: number = 0;

  constructor(audioContext: AudioContext) {
    this.audioContext = audioContext;
  }

  /**
   * Load a pattern
   */
  loadPattern(pattern: GroovePattern): void {
    this.currentPattern = pattern;
    this.currentStep = 0;
  }

  /**
   * Start pattern playback
   */
  start(): void {
    if (this.isPlaying || !this.currentPattern) return;

    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = this.audioContext.currentTime;
    this.scheduler();
  }

  /**
   * Stop pattern playback
   */
  stop(): void {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  /**
   * Toggle playback
   */
  toggle(): void {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }

  /**
   * Main scheduler
   */
  private scheduler(): void {
    if (!this.currentPattern) return;

    while (
      this.nextNoteTime <
      this.audioContext.currentTime + this.scheduleAheadTime
    ) {
      this.schedulePatternStep(this.currentStep, this.nextNoteTime);
      this.nextStep();
    }

    if (this.isPlaying) {
      this.schedulerTimer = window.setTimeout(() => {
        this.scheduler();
      }, this.lookahead);
    }
  }

  /**
   * Schedule a pattern step
   */
  private schedulePatternStep(stepIndex: number, time: number): void {
    if (!this.currentPattern) return;

    const step = this.currentPattern.steps[stepIndex];
    if (step) {
      const callback = this.stepCallbacks.get(step.padId);
      if (callback) {
        const delay = (time - this.audioContext.currentTime) * 1000;
        setTimeout(() => {
          callback(step.velocity);
        }, delay);
      }
    }
  }

  /**
   * Move to next step
   */
  private nextStep(): void {
    if (!this.currentPattern) return;

    const secondsPerBeat = 60.0 / this.currentPattern.bpm;
    const stepsPerBeat = 4; // 16th notes
    const secondsPerStep = secondsPerBeat / stepsPerBeat;

    this.nextNoteTime += secondsPerStep;
    this.currentStep++;

    if (this.currentStep >= this.currentPattern.steps.length) {
      this.currentStep = 0;
    }
  }

  /**
   * Register callback for pad triggering
   */
  registerPadCallback(padId: string, callback: (velocity: number) => void): void {
    this.stepCallbacks.set(padId, callback);
  }

  /**
   * Start recording a pattern
   */
  startRecording(bpm: number, timeSignature: { numerator: number; denominator: number }): void {
    if (this.isRecording) return;

    this.isRecording = true;
    this.recordedSteps = [];
    this.recordStartTime = this.audioContext.currentTime;

    // Create new pattern
    this.currentPattern = {
      id: this.generateId(),
      name: 'Recorded Pattern',
      bpm,
      timeSignature,
      steps: [],
      duration: 0,
    };
  }

  /**
   * Record a step
   */
  recordStep(padId: string, velocity: number): void {
    if (!this.isRecording) return;

    const time = this.audioContext.currentTime - this.recordStartTime;
    this.recordedSteps.push({
      time,
      padId,
      velocity,
    });
  }

  /**
   * Stop recording and return the pattern
   */
  stopRecording(): GroovePattern | null {
    if (!this.isRecording || !this.currentPattern) return null;

    this.isRecording = false;
    const duration = this.audioContext.currentTime - this.recordStartTime;

    this.currentPattern.steps = this.recordedSteps;
    this.currentPattern.duration = duration;

    return this.currentPattern;
  }

  /**
   * Create preset patterns
   */
  createPresetPatterns(): GroovePattern[] {
    const patterns: GroovePattern[] = [];

    // Basic rock beat
    patterns.push({
      id: this.generateId(),
      name: 'Basic Rock',
      bpm: 120,
      timeSignature: { numerator: 4, denominator: 4 },
      duration: 2,
      steps: [
        // Kick on 1 and 3
        { time: 0, padId: 'kick', velocity: 100 },
        { time: 1, padId: 'kick', velocity: 100 },
        // Snare on 2 and 4
        { time: 0.5, padId: 'snare', velocity: 90 },
        { time: 1.5, padId: 'snare', velocity: 90 },
        // Hi-hat 8th notes
        { time: 0, padId: 'hihat', velocity: 70 },
        { time: 0.25, padId: 'hihat', velocity: 60 },
        { time: 0.5, padId: 'hihat', velocity: 70 },
        { time: 0.75, padId: 'hihat', velocity: 60 },
        { time: 1, padId: 'hihat', velocity: 70 },
        { time: 1.25, padId: 'hihat', velocity: 60 },
        { time: 1.5, padId: 'hihat', velocity: 70 },
        { time: 1.75, padId: 'hihat', velocity: 60 },
      ],
    });

    // Disco beat
    patterns.push({
      id: this.generateId(),
      name: 'Disco Groove',
      bpm: 124,
      timeSignature: { numerator: 4, denominator: 4 },
      duration: 2,
      steps: [
        // Four on the floor kick
        { time: 0, padId: 'kick', velocity: 110 },
        { time: 0.5, padId: 'kick', velocity: 110 },
        { time: 1, padId: 'kick', velocity: 110 },
        { time: 1.5, padId: 'kick', velocity: 110 },
        // Snare on 2 and 4
        { time: 0.5, padId: 'snare', velocity: 85 },
        { time: 1.5, padId: 'snare', velocity: 85 },
        // Hi-hat 16th notes
        { time: 0, padId: 'hihat', velocity: 75 },
        { time: 0.125, padId: 'hihat', velocity: 65 },
        { time: 0.25, padId: 'hihat', velocity: 70 },
        { time: 0.375, padId: 'hihat', velocity: 60 },
        // ... (continue pattern)
      ],
    });

    // Jazz swing
    patterns.push({
      id: this.generateId(),
      name: 'Jazz Swing',
      bpm: 140,
      timeSignature: { numerator: 4, denominator: 4 },
      duration: 2,
      steps: [
        { time: 0, padId: 'ride', velocity: 70 },
        { time: 0.33, padId: 'ride', velocity: 50 },
        { time: 0.66, padId: 'ride', velocity: 60 },
        { time: 1, padId: 'ride', velocity: 70 },
        { time: 1.33, padId: 'ride', velocity: 50 },
        { time: 1.66, padId: 'ride', velocity: 60 },
        { time: 0.5, padId: 'snare', velocity: 60 },
        { time: 1.5, padId: 'snare', velocity: 60 },
      ],
    });

    return patterns;
  }

  /**
   * Get current pattern
   */
  getCurrentPattern(): GroovePattern | null {
    return this.currentPattern;
  }

  /**
   * Check if playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Check if recording
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `pattern_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clean up
   */
  dispose(): void {
    this.stop();
    this.stepCallbacks.clear();
  }
}
