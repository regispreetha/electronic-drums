import { create } from 'zustand';
import { DrumKit, AppSettings, GroovePattern, RecordingSession, MetronomeSettings } from '../types';

interface AppStore {
  // Drum kit state
  currentKit: DrumKit | null;
  setCurrentKit: (kit: DrumKit) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Patterns
  patterns: GroovePattern[];
  currentPattern: GroovePattern | null;
  setCurrentPattern: (pattern: GroovePattern | null) => void;
  addPattern: (pattern: GroovePattern) => void;

  // Recordings
  recordings: RecordingSession[];
  addRecording: (recording: RecordingSession) => void;
  removeRecording: (id: string) => void;

  // Metronome
  metronomeSettings: MetronomeSettings;
  updateMetronomeSettings: (settings: Partial<MetronomeSettings>) => void;

  // UI state
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  showPatternLibrary: boolean;
  setShowPatternLibrary: (show: boolean) => void;
  showRecordings: boolean;
  setShowRecordings: (show: boolean) => void;
  showEffects: boolean;
  setShowEffects: (show: boolean) => void;

  // Visual feedback
  activePads: Set<string>;
  activatePad: (padId: string) => void;
  deactivatePad: (padId: string) => void;
}

export const useStore = create<AppStore>((set) => ({
  // Initial state
  currentKit: null,
  setCurrentKit: (kit) => set({ currentKit: kit }),

  settings: {
    audioLatency: 10,
    bufferSize: 256,
    sampleRate: 48000,
    masterVolume: 0.8,
    keyMapping: {},
    midiConfig: {
      channel: 0,
      noteMap: new Map(),
    },
    theme: 'dark',
    showVisualFeedback: true,
    tutorialMode: false,
  },
  updateSettings: (newSettings) =>
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    })),

  patterns: [],
  currentPattern: null,
  setCurrentPattern: (pattern) => set({ currentPattern: pattern }),
  addPattern: (pattern) =>
    set((state) => ({
      patterns: [...state.patterns, pattern],
    })),

  recordings: [],
  addRecording: (recording) =>
    set((state) => ({
      recordings: [...state.recordings, recording],
    })),
  removeRecording: (id) =>
    set((state) => ({
      recordings: state.recordings.filter((r) => r.id !== id),
    })),

  metronomeSettings: {
    enabled: false,
    bpm: 120,
    timeSignature: { numerator: 4, denominator: 4 },
    volume: 0.5,
    accentFirst: true,
    visualFeedback: true,
  },
  updateMetronomeSettings: (newSettings) =>
    set((state) => ({
      metronomeSettings: { ...state.metronomeSettings, ...newSettings },
    })),

  showSettings: false,
  setShowSettings: (show) => set({ showSettings: show }),
  showPatternLibrary: false,
  setShowPatternLibrary: (show) => set({ showPatternLibrary: show }),
  showRecordings: false,
  setShowRecordings: (show) => set({ showRecordings: show }),
  showEffects: false,
  setShowEffects: (show) => set({ showEffects: show }),

  activePads: new Set(),
  activatePad: (padId) =>
    set((state) => {
      const newSet = new Set(state.activePads);
      newSet.add(padId);
      return { activePads: newSet };
    }),
  deactivatePad: (padId) =>
    set((state) => {
      const newSet = new Set(state.activePads);
      newSet.delete(padId);
      return { activePads: newSet };
    }),
}));
