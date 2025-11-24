import * as tf from '@tensorflow/tfjs';
import { GroovePattern, GrooveStep, AIPatternSuggestion } from '../types';

/**
 * AI-powered pattern generator using TensorFlow.js
 * Analyzes playing patterns and suggests new grooves
 */
export class AIPatternGenerator {
  private model: tf.LayersModel | null = null;
  private isInitialized: boolean = false;
  private patternHistory: GroovePattern[] = [];

  constructor() {}

  /**
   * Initialize the AI model
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Create a simple LSTM-based model for pattern generation
      this.model = this.createModel();
      this.isInitialized = true;
      console.log('AI Pattern Generator initialized');
    } catch (error) {
      console.error('Failed to initialize AI model:', error);
    }
  }

  /**
   * Create the neural network model
   */
  private createModel(): tf.LayersModel {
    const model = tf.sequential();

    // Input layer: sequence of drum hits (time, pad, velocity)
    model.add(
      tf.layers.lstm({
        units: 64,
        returnSequences: true,
        inputShape: [16, 3], // 16 steps, 3 features (time, pad, velocity)
      })
    );

    model.add(
      tf.layers.dropout({
        rate: 0.2,
      })
    );

    model.add(
      tf.layers.lstm({
        units: 32,
        returnSequences: false,
      })
    );

    model.add(
      tf.layers.dense({
        units: 48, // 16 steps * 3 features
        activation: 'sigmoid',
      })
    );

    model.compile({
      optimizer: 'adam',
      loss: 'meanSquaredError',
    });

    return model;
  }

  /**
   * Add a pattern to the learning history
   */
  addPattern(pattern: GroovePattern): void {
    this.patternHistory.push(pattern);

    // Keep only last 100 patterns
    if (this.patternHistory.length > 100) {
      this.patternHistory.shift();
    }
  }

  /**
   * Analyze playing style from recorded patterns
   */
  analyzePlayingStyle(): {
    averageBPM: number;
    preferredPads: Map<string, number>;
    averageVelocity: number;
    complexity: number;
  } {
    if (this.patternHistory.length === 0) {
      return {
        averageBPM: 120,
        preferredPads: new Map(),
        averageVelocity: 80,
        complexity: 0.5,
      };
    }

    let totalBPM = 0;
    let totalVelocity = 0;
    let totalSteps = 0;
    const padCounts = new Map<string, number>();

    this.patternHistory.forEach(pattern => {
      totalBPM += pattern.bpm;

      pattern.steps.forEach(step => {
        totalVelocity += step.velocity;
        totalSteps++;

        const count = padCounts.get(step.padId) || 0;
        padCounts.set(step.padId, count + 1);
      });
    });

    const averageBPM = totalBPM / this.patternHistory.length;
    const averageVelocity = totalSteps > 0 ? totalVelocity / totalSteps : 80;
    const complexity = Math.min(1, totalSteps / (this.patternHistory.length * 16));

    return {
      averageBPM,
      preferredPads: padCounts,
      averageVelocity,
      complexity,
    };
  }

  /**
   * Generate pattern suggestions based on style
   */
  async generateSuggestions(style: string, count: number = 3): Promise<AIPatternSuggestion[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const playingStyle = this.analyzePlayingStyle();
    const suggestions: AIPatternSuggestion[] = [];

    // Generate variations based on style
    for (let i = 0; i < count; i++) {
      const pattern = this.generatePatternForStyle(style, playingStyle, i);
      const confidence = this.calculateConfidence(pattern, playingStyle);

      suggestions.push({
        pattern,
        confidence,
        style,
      });
    }

    // Sort by confidence
    suggestions.sort((a, b) => b.confidence - a.confidence);

    return suggestions;
  }

  /**
   * Generate a pattern based on style and playing characteristics
   */
  private generatePatternForStyle(
    style: string,
    playingStyle: any,
    variation: number
  ): GroovePattern {
    const bpm = Math.round(playingStyle.averageBPM + (Math.random() - 0.5) * 20);
    const steps: GrooveStep[] = [];

    // Generate pattern based on style
    switch (style.toLowerCase()) {
      case 'rock':
        this.generateRockPattern(steps, playingStyle, variation);
        break;
      case 'jazz':
        this.generateJazzPattern(steps, playingStyle, variation);
        break;
      case 'electronic':
        this.generateElectronicPattern(steps, playingStyle, variation);
        break;
      case 'funk':
        this.generateFunkPattern(steps, playingStyle, variation);
        break;
      default:
        this.generateGenericPattern(steps, playingStyle, variation);
    }

    return {
      id: this.generateId(),
      name: `${style} Pattern ${variation + 1}`,
      bpm,
      timeSignature: { numerator: 4, denominator: 4 },
      steps,
      duration: 2,
    };
  }

  /**
   * Generate rock pattern
   */
  private generateRockPattern(steps: GrooveStep[], style: any, variation: number): void {
    const velocity = style.averageVelocity;

    // Kick on 1 and 3
    steps.push({ time: 0, padId: 'kick', velocity: velocity + 10 });
    steps.push({ time: 1, padId: 'kick', velocity: velocity + 10 });

    // Snare on 2 and 4
    steps.push({ time: 0.5, padId: 'snare', velocity: velocity });
    steps.push({ time: 1.5, padId: 'snare', velocity: velocity });

    // Hi-hat pattern (varies by variation)
    const hihatPattern = variation % 2 === 0 ? [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75] : [0, 0.5, 1, 1.5];
    hihatPattern.forEach(time => {
      steps.push({ time, padId: 'hihat', velocity: velocity - 20 });
    });
  }

  /**
   * Generate jazz pattern
   */
  private generateJazzPattern(steps: GrooveStep[], style: any, variation: number): void {
    const velocity = style.averageVelocity - 10;

    // Swing ride pattern
    [0, 0.33, 0.66, 1, 1.33, 1.66].forEach((time, i) => {
      const vel = i % 3 === 0 ? velocity : velocity - 15;
      steps.push({ time, padId: 'ride', velocity: vel });
    });

    // Snare on 2 and 4 (ghost notes)
    steps.push({ time: 0.5, padId: 'snare', velocity: velocity - 25 });
    steps.push({ time: 1.5, padId: 'snare', velocity: velocity - 25 });

    // Kick variations
    if (variation % 2 === 0) {
      steps.push({ time: 0, padId: 'kick', velocity: velocity });
    } else {
      steps.push({ time: 0, padId: 'kick', velocity: velocity });
      steps.push({ time: 0.75, padId: 'kick', velocity: velocity - 10 });
    }
  }

  /**
   * Generate electronic pattern
   */
  private generateElectronicPattern(steps: GrooveStep[], style: any, variation: number): void {
    const velocity = style.averageVelocity;

    // Four on the floor
    [0, 0.5, 1, 1.5].forEach(time => {
      steps.push({ time, padId: 'kick', velocity: velocity + 15 });
    });

    // Snare on 2 and 4
    steps.push({ time: 0.5, padId: 'snare', velocity: velocity });
    steps.push({ time: 1.5, padId: 'snare', velocity: velocity });

    // 16th note hi-hats
    for (let i = 0; i < 16; i++) {
      steps.push({
        time: i * 0.125,
        padId: 'hihat',
        velocity: velocity - 30 + (i % 2) * 10,
      });
    }
  }

  /**
   * Generate funk pattern
   */
  private generateFunkPattern(steps: GrooveStep[], style: any, variation: number): void {
    const velocity = style.averageVelocity;

    // Syncopated kick
    steps.push({ time: 0, padId: 'kick', velocity: velocity });
    steps.push({ time: 0.75, padId: 'kick', velocity: velocity - 10 });
    steps.push({ time: 1.25, padId: 'kick', velocity: velocity - 5 });

    // Backbeat snare
    steps.push({ time: 0.5, padId: 'snare', velocity: velocity });
    steps.push({ time: 1.5, padId: 'snare', velocity: velocity });

    // 16th note hi-hat with accents
    for (let i = 0; i < 16; i++) {
      const isAccent = i % 4 === 0;
      steps.push({
        time: i * 0.125,
        padId: 'hihat',
        velocity: isAccent ? velocity - 20 : velocity - 35,
      });
    }
  }

  /**
   * Generate generic pattern
   */
  private generateGenericPattern(steps: GrooveStep[], style: any, variation: number): void {
    this.generateRockPattern(steps, style, variation);
  }

  /**
   * Calculate confidence score for a pattern
   */
  private calculateConfidence(pattern: GroovePattern, style: any): number {
    // Simple heuristic: how well does it match the playing style
    let score = 1.0;

    // BPM similarity
    const bpmDiff = Math.abs(pattern.bpm - style.averageBPM);
    score -= Math.min(0.3, bpmDiff / 100);

    // Velocity similarity
    const avgVelocity =
      pattern.steps.reduce((sum, s) => sum + s.velocity, 0) / pattern.steps.length;
    const velocityDiff = Math.abs(avgVelocity - style.averageVelocity);
    score -= Math.min(0.2, velocityDiff / 50);

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `ai_pattern_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.patternHistory = [];
    this.isInitialized = false;
  }
}
