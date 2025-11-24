import { DrumPad, SampleLayer, EffectChain } from '../types';
import { EffectsProcessor } from './EffectsProcessor';

/**
 * Core audio engine using Web Audio API for low-latency performance
 * Manages audio context, sample playback, and routing
 */
export class AudioEngine {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private compressor: DynamicsCompressorNode;
  private effectsProcessor: EffectsProcessor;
  private loadedSamples: Map<string, AudioBuffer>;
  private activeVoices: Set<AudioBufferSourceNode>;

  constructor() {
    // Create audio context with optimal settings for low latency
    this.audioContext = new AudioContext({
      latencyHint: 'interactive',
      sampleRate: 48000,
    });

    this.loadedSamples = new Map();
    this.activeVoices = new Set();

    // Set up master output chain
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.8;

    this.compressor = this.audioContext.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.25;

    this.effectsProcessor = new EffectsProcessor(this.audioContext);

    // Connect master chain: gain -> compressor -> effects -> destination
    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.effectsProcessor.input);
    this.effectsProcessor.output.connect(this.audioContext.destination);
  }

  /**
   * Get the current audio context latency
   */
  getLatency(): number {
    return this.audioContext.baseLatency + this.audioContext.outputLatency;
  }

  /**
   * Load an audio sample from a file path
   */
  async loadSample(filePath: string): Promise<AudioBuffer> {
    if (this.loadedSamples.has(filePath)) {
      return this.loadedSamples.get(filePath)!;
    }

    try {
      const response = await fetch(filePath);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      this.loadedSamples.set(filePath, audioBuffer);
      return audioBuffer;
    } catch (error) {
      console.error(`Failed to load sample: ${filePath}`, error);
      throw error;
    }
  }

  /**
   * Load all samples for a drum pad with velocity layers
   */
  async loadPadSamples(pad: DrumPad): Promise<void> {
    const loadPromises = pad.samples.map(layer =>
      this.loadSample(layer.filePath)
    );

    const buffers = await Promise.all(loadPromises);

    pad.samples.forEach((layer, index) => {
      layer.audioBuffer = buffers[index];
    });
  }

  /**
   * Select the appropriate sample based on velocity (0-127)
   */
  private selectSampleByVelocity(samples: SampleLayer[], velocity: number): SampleLayer | null {
    for (const sample of samples) {
      if (velocity >= sample.velocityMin && velocity <= sample.velocityMax) {
        return sample;
      }
    }
    return samples[0] || null;
  }

  /**
   * Play a drum pad with specified velocity
   */
  playPad(pad: DrumPad, velocity: number = 100): void {
    const sample = this.selectSampleByVelocity(pad.samples, velocity);

    if (!sample || !sample.audioBuffer) {
      console.warn(`No sample available for pad: ${pad.name}`);
      return;
    }

    // Resume audio context if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    // Create source node
    const source = this.audioContext.createBufferSource();
    source.buffer = sample.audioBuffer;

    // Create gain node for velocity sensitivity
    const velocityGain = this.audioContext.createGain();
    const normalizedVelocity = velocity / 127;
    velocityGain.gain.value = normalizedVelocity * pad.volume;

    // Create panner for stereo positioning
    const panner = this.audioContext.createStereoPanner();
    panner.pan.value = pad.pan;

    // Create pad-specific effects
    const padEffects = this.createPadEffects(pad.effects);

    // Connect the chain: source -> velocity -> pan -> pad effects -> master
    source.connect(velocityGain);
    velocityGain.connect(panner);
    panner.connect(padEffects.input);
    padEffects.output.connect(this.masterGain);

    // Track active voice
    this.activeVoices.add(source);

    // Clean up when finished
    source.onended = () => {
      this.activeVoices.delete(source);
      source.disconnect();
      velocityGain.disconnect();
      panner.disconnect();
      padEffects.cleanup();
    };

    // Start playback immediately
    source.start(0);
  }

  /**
   * Create effect chain for a specific pad
   */
  private createPadEffects(effects: EffectChain): {
    input: AudioNode;
    output: AudioNode;
    cleanup: () => void;
  } {
    const input = this.audioContext.createGain();
    let current: AudioNode = input;
    const nodes: AudioNode[] = [input];

    // Add compression if enabled
    if (effects.compression?.enabled) {
      const comp = this.audioContext.createDynamicsCompressor();
      comp.threshold.value = effects.compression.threshold;
      comp.ratio.value = effects.compression.ratio;
      comp.attack.value = effects.compression.attack;
      comp.release.value = effects.compression.release;

      const makeupGain = this.audioContext.createGain();
      makeupGain.gain.value = effects.compression.makeupGain;

      current.connect(comp);
      comp.connect(makeupGain);
      current = makeupGain;
      nodes.push(comp, makeupGain);
    }

    // Add EQ if enabled
    if (effects.eq?.enabled) {
      const lowShelf = this.audioContext.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = effects.eq.lowFreq;
      lowShelf.gain.value = effects.eq.lowGain;

      const mid = this.audioContext.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = effects.eq.midFreq;
      mid.gain.value = effects.eq.midGain;
      mid.Q.value = 1;

      const highShelf = this.audioContext.createBiquadFilter();
      highShelf.type = 'highshelf';
      highShelf.frequency.value = effects.eq.highFreq;
      highShelf.gain.value = effects.eq.highGain;

      current.connect(lowShelf);
      lowShelf.connect(mid);
      mid.connect(highShelf);
      current = highShelf;
      nodes.push(lowShelf, mid, highShelf);
    }

    const output = this.audioContext.createGain();
    current.connect(output);
    nodes.push(output);

    return {
      input,
      output,
      cleanup: () => nodes.forEach(node => node.disconnect()),
    };
  }

  /**
   * Set master volume (0-1)
   */
  setMasterVolume(volume: number): void {
    this.masterGain.gain.setTargetAtTime(
      Math.max(0, Math.min(1, volume)),
      this.audioContext.currentTime,
      0.01
    );
  }

  /**
   * Get current master volume
   */
  getMasterVolume(): number {
    return this.masterGain.gain.value;
  }

  /**
   * Update global effects settings
   */
  updateGlobalEffects(effects: EffectChain): void {
    this.effectsProcessor.updateEffects(effects);
  }

  /**
   * Stop all currently playing sounds
   */
  stopAll(): void {
    this.activeVoices.forEach(source => {
      try {
        source.stop();
      } catch (e) {
        // Already stopped
      }
    });
    this.activeVoices.clear();
  }

  /**
   * Get the number of active voices (for performance monitoring)
   */
  getActiveVoiceCount(): number {
    return this.activeVoices.size;
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.stopAll();
    this.audioContext.close();
    this.loadedSamples.clear();
  }
}
