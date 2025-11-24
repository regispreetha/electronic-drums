import { DrumKit, DrumPad, DrumType } from '../types';

/**
 * Manages drum kit configurations
 * Handles loading, saving, and creating drum kits
 */
export class DrumKitManager {
  private currentKit: DrumKit | null = null;

  /**
   * Create a new default drum kit
   */
  createDefaultKit(): DrumKit {
    const kit: DrumKit = {
      id: this.generateId(),
      name: 'Default Kit',
      description: 'Standard acoustic drum kit',
      genre: 'rock',
      pads: this.createDefaultPads(),
      globalEffects: {
        compression: {
          enabled: false,
          threshold: -20,
          ratio: 4,
          attack: 0.003,
          release: 0.25,
          makeupGain: 1,
        },
        eq: {
          enabled: false,
          lowGain: 0,
          midGain: 0,
          highGain: 0,
          lowFreq: 200,
          midFreq: 1000,
          highFreq: 4000,
        },
        reverb: {
          enabled: false,
          roomSize: 2,
          dampening: 3,
          wetLevel: 0.3,
          dryLevel: 0.7,
        },
      },
      createdAt: new Date(),
      modifiedAt: new Date(),
    };

    this.currentKit = kit;
    return kit;
  }

  /**
   * Create default drum pads
   */
  private createDefaultPads(): DrumPad[] {
    const pads: DrumPad[] = [];

    // Kick drum
    pads.push(this.createPad('kick', 'Kick', 36, 'KeyB', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/kick/kick_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/kick/kick_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/kick/kick_hard.wav' },
    ]));

    // Snare drum
    pads.push(this.createPad('snare', 'Snare', 38, 'KeyV', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/snare/snare_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/snare/snare_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/snare/snare_hard.wav' },
    ]));

    // Hi-hat closed
    pads.push(this.createPad('hihat', 'Hi-Hat Closed', 42, 'KeyG', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/hihat/hihat_closed_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/hihat/hihat_closed_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/hihat/hihat_closed_hard.wav' },
    ]));

    // Hi-hat open
    pads.push(this.createPad('hihat', 'Hi-Hat Open', 46, 'KeyH', [
      { velocityMin: 0, velocityMax: 127, filePath: 'samples/hihat/hihat_open.wav' },
    ]));

    // Tom 1
    pads.push(this.createPad('tom', 'Tom 1', 48, 'KeyY', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/tom/tom1_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/tom/tom1_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/tom/tom1_hard.wav' },
    ]));

    // Tom 2
    pads.push(this.createPad('tom', 'Tom 2', 47, 'KeyU', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/tom/tom2_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/tom/tom2_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/tom/tom2_hard.wav' },
    ]));

    // Tom 3
    pads.push(this.createPad('tom', 'Tom 3', 45, 'KeyI', [
      { velocityMin: 0, velocityMax: 40, filePath: 'samples/tom/tom3_soft.wav' },
      { velocityMin: 41, velocityMax: 80, filePath: 'samples/tom/tom3_medium.wav' },
      { velocityMin: 81, velocityMax: 127, filePath: 'samples/tom/tom3_hard.wav' },
    ]));

    // Crash cymbal
    pads.push(this.createPad('crash', 'Crash', 49, 'KeyT', [
      { velocityMin: 0, velocityMax: 127, filePath: 'samples/cymbal/crash.wav' },
    ]));

    // Ride cymbal
    pads.push(this.createPad('ride', 'Ride', 51, 'KeyR', [
      { velocityMin: 0, velocityMax: 127, filePath: 'samples/cymbal/ride.wav' },
    ]));

    return pads;
  }

  /**
   * Create a single drum pad
   */
  private createPad(
    type: DrumType,
    name: string,
    midiNote: number,
    keyBinding: string,
    samples: Array<{ velocityMin: number; velocityMax: number; filePath: string }>
  ): DrumPad {
    return {
      id: this.generateId(),
      name,
      type,
      samples: samples.map(s => ({
        ...s,
        audioBuffer: null,
      })),
      volume: 1.0,
      pan: 0,
      effects: {},
      midiNote,
      keyBinding,
    };
  }

  /**
   * Load drum kit from JSON
   */
  loadKit(data: any): DrumKit {
    const kit: DrumKit = {
      ...data,
      createdAt: new Date(data.createdAt),
      modifiedAt: new Date(data.modifiedAt),
    };

    this.currentKit = kit;
    return kit;
  }

  /**
   * Save drum kit to JSON
   */
  saveKit(kit: DrumKit): string {
    kit.modifiedAt = new Date();
    this.currentKit = kit;
    return JSON.stringify(kit, null, 2);
  }

  /**
   * Get current drum kit
   */
  getCurrentKit(): DrumKit | null {
    return this.currentKit;
  }

  /**
   * Update drum kit
   */
  updateKit(updates: Partial<DrumKit>): void {
    if (!this.currentKit) return;

    this.currentKit = {
      ...this.currentKit,
      ...updates,
      modifiedAt: new Date(),
    };
  }

  /**
   * Add a pad to the current kit
   */
  addPad(pad: DrumPad): void {
    if (!this.currentKit) return;

    this.currentKit.pads.push(pad);
    this.currentKit.modifiedAt = new Date();
  }

  /**
   * Remove a pad from the current kit
   */
  removePad(padId: string): void {
    if (!this.currentKit) return;

    this.currentKit.pads = this.currentKit.pads.filter(p => p.id !== padId);
    this.currentKit.modifiedAt = new Date();
  }

  /**
   * Update a pad
   */
  updatePad(padId: string, updates: Partial<DrumPad>): void {
    if (!this.currentKit) return;

    const padIndex = this.currentKit.pads.findIndex(p => p.id === padId);
    if (padIndex >= 0) {
      this.currentKit.pads[padIndex] = {
        ...this.currentKit.pads[padIndex],
        ...updates,
      };
      this.currentKit.modifiedAt = new Date();
    }
  }

  /**
   * Get pad by ID
   */
  getPad(padId: string): DrumPad | undefined {
    return this.currentKit?.pads.find(p => p.id === padId);
  }

  /**
   * Get pad by MIDI note
   */
  getPadByMidiNote(midiNote: number): DrumPad | undefined {
    return this.currentKit?.pads.find(p => p.midiNote === midiNote);
  }

  /**
   * Get pad by key binding
   */
  getPadByKey(key: string): DrumPad | undefined {
    return this.currentKit?.pads.find(p => p.keyBinding === key);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create preset kits
   */
  createPresetKits(): DrumKit[] {
    const presets: DrumKit[] = [];

    // Rock kit
    const rockKit = this.createDefaultKit();
    rockKit.name = 'Rock Kit';
    rockKit.description = 'Punchy rock drums with tight sounds';
    rockKit.genre = 'rock';
    presets.push(rockKit);

    // Jazz kit
    const jazzKit = this.createDefaultKit();
    jazzKit.name = 'Jazz Kit';
    jazzKit.description = 'Warm, articulate jazz drum sounds';
    jazzKit.genre = 'jazz';
    presets.push(jazzKit);

    // Electronic kit
    const electronicKit = this.createDefaultKit();
    electronicKit.name = 'Electronic Kit';
    electronicKit.description = 'Synthetic electronic drum sounds';
    electronicKit.genre = 'electronic';
    presets.push(electronicKit);

    return presets;
  }
}
