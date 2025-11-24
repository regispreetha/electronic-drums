import { EffectChain } from '../types';

/**
 * Manages global audio effects processing
 * Handles reverb, delay, chorus, and other effects
 */
export class EffectsProcessor {
  public input: GainNode;
  public output: GainNode;

  private audioContext: AudioContext;
  private reverbNode: ConvolverNode | null = null;
  private delayNode: DelayNode | null = null;
  private chorusNodes: {
    delay: DelayNode;
    lfo: OscillatorNode;
    depth: GainNode;
  } | null = null;
  private wetGain: GainNode;
  private dryGain: GainNode;

  constructor(audioContext: AudioContext) {
    this.audioContext = audioContext;

    // Create input and output nodes
    this.input = audioContext.createGain();
    this.output = audioContext.createGain();

    // Create wet/dry mix
    this.wetGain = audioContext.createGain();
    this.dryGain = audioContext.createGain();
    this.dryGain.gain.value = 1;
    this.wetGain.gain.value = 0;

    // Connect dry signal
    this.input.connect(this.dryGain);
    this.dryGain.connect(this.output);

    // Wet signal will be connected through effects
    this.input.connect(this.wetGain);
    this.wetGain.connect(this.output);
  }

  /**
   * Update effects settings
   */
  updateEffects(effects: EffectChain): void {
    // Update reverb
    if (effects.reverb?.enabled) {
      this.enableReverb(effects.reverb.roomSize, effects.reverb.dampening);
      this.setReverbMix(effects.reverb.wetLevel, effects.reverb.dryLevel);
    } else {
      this.disableReverb();
    }

    // Update delay
    if (effects.delay?.enabled) {
      this.enableDelay(effects.delay.delayTime, effects.delay.feedback);
      this.setDelayMix(effects.delay.wetLevel);
    } else {
      this.disableDelay();
    }

    // Update chorus
    if (effects.chorus?.enabled) {
      this.enableChorus(effects.chorus.rate, effects.chorus.depth);
      this.setChorusMix(effects.chorus.wetLevel);
    } else {
      this.disableChorus();
    }
  }

  /**
   * Enable reverb effect
   */
  private enableReverb(roomSize: number, dampening: number): void {
    if (!this.reverbNode) {
      this.reverbNode = this.audioContext.createConvolver();

      // Create impulse response for reverb
      const impulseResponse = this.createReverbImpulse(roomSize, dampening);
      this.reverbNode.buffer = impulseResponse;

      // Connect to wet signal
      this.wetGain.connect(this.reverbNode);
      this.reverbNode.connect(this.output);
    }
  }

  /**
   * Disable reverb effect
   */
  private disableReverb(): void {
    if (this.reverbNode) {
      this.wetGain.disconnect(this.reverbNode);
      this.reverbNode.disconnect();
      this.reverbNode = null;
    }
  }

  /**
   * Set reverb wet/dry mix
   */
  private setReverbMix(wet: number, dry: number): void {
    this.wetGain.gain.value = wet;
    this.dryGain.gain.value = dry;
  }

  /**
   * Create impulse response for convolution reverb
   */
  private createReverbImpulse(duration: number, decay: number): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const length = sampleRate * duration;
    const impulse = this.audioContext.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] =
          (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }

    return impulse;
  }

  /**
   * Enable delay effect
   */
  private enableDelay(delayTime: number, feedback: number): void {
    if (!this.delayNode) {
      this.delayNode = this.audioContext.createDelay(5);
      const feedbackGain = this.audioContext.createGain();

      this.delayNode.delayTime.value = delayTime;
      feedbackGain.gain.value = feedback;

      // Create feedback loop
      this.wetGain.connect(this.delayNode);
      this.delayNode.connect(feedbackGain);
      feedbackGain.connect(this.delayNode);
      this.delayNode.connect(this.output);
    } else {
      this.delayNode.delayTime.value = delayTime;
    }
  }

  /**
   * Disable delay effect
   */
  private disableDelay(): void {
    if (this.delayNode) {
      this.wetGain.disconnect(this.delayNode);
      this.delayNode.disconnect();
      this.delayNode = null;
    }
  }

  /**
   * Set delay wet mix
   */
  private setDelayMix(wet: number): void {
    this.wetGain.gain.value = wet;
  }

  /**
   * Enable chorus effect
   */
  private enableChorus(rate: number, depth: number): void {
    if (!this.chorusNodes) {
      // Create chorus using LFO modulated delay
      const delay = this.audioContext.createDelay();
      const lfo = this.audioContext.createOscillator();
      const depthGain = this.audioContext.createGain();

      lfo.frequency.value = rate;
      depthGain.gain.value = depth * 0.01; // Scale depth

      delay.delayTime.value = 0.02; // Base delay time

      // Connect LFO to modulate delay time
      lfo.connect(depthGain);
      depthGain.connect(delay.delayTime);

      // Connect audio signal
      this.wetGain.connect(delay);
      delay.connect(this.output);

      lfo.start();

      this.chorusNodes = { delay, lfo, depth: depthGain };
    } else {
      this.chorusNodes.lfo.frequency.value = rate;
      this.chorusNodes.depth.gain.value = depth * 0.01;
    }
  }

  /**
   * Disable chorus effect
   */
  private disableChorus(): void {
    if (this.chorusNodes) {
      this.chorusNodes.lfo.stop();
      this.wetGain.disconnect(this.chorusNodes.delay);
      this.chorusNodes.delay.disconnect();
      this.chorusNodes = null;
    }
  }

  /**
   * Set chorus wet mix
   */
  private setChorusMix(wet: number): void {
    this.wetGain.gain.value = wet;
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.disableReverb();
    this.disableDelay();
    this.disableChorus();
  }
}
