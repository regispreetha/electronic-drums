// Core type definitions for the Electronic Drums application

export interface DrumPad {
  id: string;
  name: string;
  type: DrumType;
  samples: SampleLayer[];
  volume: number;
  pan: number;
  effects: EffectChain;
  midiNote?: number;
  keyBinding?: string;
}

export type DrumType =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'tom'
  | 'crash'
  | 'ride'
  | 'percussion';

export interface SampleLayer {
  velocityMin: number;
  velocityMax: number;
  audioBuffer: AudioBuffer | null;
  filePath: string;
}

export interface DrumKit {
  id: string;
  name: string;
  description: string;
  genre: string;
  pads: DrumPad[];
  globalEffects: EffectChain;
  createdAt: Date;
  modifiedAt: Date;
}

export interface EffectChain {
  compression?: CompressionSettings;
  eq?: EQSettings;
  reverb?: ReverbSettings;
  delay?: DelaySettings;
  chorus?: ChorusSettings;
}

export interface CompressionSettings {
  enabled: boolean;
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  makeupGain: number;
}

export interface EQSettings {
  enabled: boolean;
  lowGain: number;
  midGain: number;
  highGain: number;
  lowFreq: number;
  midFreq: number;
  highFreq: number;
}

export interface ReverbSettings {
  enabled: boolean;
  roomSize: number;
  dampening: number;
  wetLevel: number;
  dryLevel: number;
}

export interface DelaySettings {
  enabled: boolean;
  delayTime: number;
  feedback: number;
  wetLevel: number;
}

export interface ChorusSettings {
  enabled: boolean;
  rate: number;
  depth: number;
  wetLevel: number;
}

export interface MIDIConfig {
  inputDevice?: string;
  outputDevice?: string;
  channel: number;
  noteMap: Map<number, string>; // MIDI note -> pad ID
}

export interface GroovePattern {
  id: string;
  name: string;
  bpm: number;
  timeSignature: { numerator: number; denominator: number };
  steps: GrooveStep[];
  duration: number;
}

export interface GrooveStep {
  time: number;
  padId: string;
  velocity: number;
}

export interface MetronomeSettings {
  enabled: boolean;
  bpm: number;
  timeSignature: { numerator: number; denominator: number };
  volume: number;
  accentFirst: boolean;
  visualFeedback: boolean;
}

export interface RecordingSession {
  id: string;
  name: string;
  startTime: Date;
  duration: number;
  data: RecordedNote[];
  audioBlob?: Blob;
}

export interface RecordedNote {
  timestamp: number;
  padId: string;
  velocity: number;
}

export interface KeyMapping {
  [key: string]: string; // keyboard key -> pad ID
}

export interface AppSettings {
  audioLatency: number;
  bufferSize: number;
  sampleRate: number;
  masterVolume: number;
  keyMapping: KeyMapping;
  midiConfig: MIDIConfig;
  theme: 'light' | 'dark';
  showVisualFeedback: boolean;
  tutorialMode: boolean;
}

export interface AIPatternSuggestion {
  pattern: GroovePattern;
  confidence: number;
  style: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  action: string;
  targetElement?: string;
  completed: boolean;
}
