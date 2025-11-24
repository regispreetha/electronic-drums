# Electronic Drums - API Documentation

## Core Classes

### AudioEngine

Main audio processing engine using Web Audio API.

```typescript
class AudioEngine {
  constructor()

  // Sample loading
  loadSample(filePath: string): Promise<AudioBuffer>
  loadPadSamples(pad: DrumPad): Promise<void>

  // Playback
  playPad(pad: DrumPad, velocity: number): void
  stopAll(): void

  // Volume control
  setMasterVolume(volume: number): void
  getMasterVolume(): number

  // Effects
  updateGlobalEffects(effects: EffectChain): void

  // Monitoring
  getLatency(): number
  getActiveVoiceCount(): number

  // Cleanup
  dispose(): void
}
```

**Example Usage:**

```typescript
const audioEngine = new AudioEngine();
audioEngine.setMasterVolume(0.8);

// Load and play a pad
await audioEngine.loadPadSamples(drumPad);
audioEngine.playPad(drumPad, 100); // velocity 100
```

### MIDIHandler

Manages MIDI input/output connections.

```typescript
class MIDIHandler {
  constructor(config: MIDIConfig)

  // Initialization
  initialize(): Promise<boolean>

  // Device management
  getInputDevices(): MIDIInput[]
  getOutputDevices(): MIDIOutput[]
  connectInput(deviceId: string): boolean
  connectOutput(deviceId: string): boolean

  // Note callbacks
  registerNoteCallback(note: number, callback: (velocity: number) => void): void
  unregisterNoteCallback(note: number): void
  clearNoteCallbacks(): void

  // Send MIDI
  sendNote(note: number, velocity: number, duration?: number): void

  // Configuration
  updateConfig(config: Partial<MIDIConfig>): void
  getConfig(): MIDIConfig

  // Cleanup
  dispose(): void
}
```

**Example Usage:**

```typescript
const midiHandler = new MIDIHandler({ channel: 0, noteMap: new Map() });
await midiHandler.initialize();

// Connect to first available input
const inputs = midiHandler.getInputDevices();
if (inputs.length > 0) {
  midiHandler.connectInput(inputs[0].id);
}

// Register callback for MIDI note 36 (kick)
midiHandler.registerNoteCallback(36, (velocity) => {
  audioEngine.playPad(kickPad, velocity);
});
```

### Metronome

Precise metronome for timing and practice.

```typescript
class Metronome {
  constructor(audioContext: AudioContext, settings: MetronomeSettings)

  // Playback control
  start(): void
  stop(): void
  toggle(): void

  // Settings
  updateSettings(settings: Partial<MetronomeSettings>): void
  getSettings(): MetronomeSettings
  setBPM(bpm: number): void
  getBPM(): number

  // Beat callbacks
  onBeat(callback: (beat: number, isAccent: boolean) => void): void

  // Tap tempo
  tapTempo(): void

  // State
  getCurrentBeat(): number
  getIsPlaying(): boolean

  // Cleanup
  dispose(): void
}
```

**Example Usage:**

```typescript
const metronome = new Metronome(audioContext, {
  enabled: false,
  bpm: 120,
  timeSignature: { numerator: 4, denominator: 4 },
  volume: 0.5,
  accentFirst: true,
  visualFeedback: true
});

metronome.setBPM(140);
metronome.start();

// Visual feedback callback
metronome.onBeat((beat, isAccent) => {
  console.log(`Beat ${beat}, Accent: ${isAccent}`);
});
```

### Recorder

Records performances and exports to audio files.

```typescript
class Recorder {
  constructor(audioContext: AudioContext)

  // Recording control
  startRecording(sourceNode: AudioNode): void
  stopRecording(): Promise<RecordingSession>
  recordNote(padId: string, velocity: number): void

  // Export
  exportWAV(session: RecordingSession): Promise<Blob>
  exportMP3(session: RecordingSession, bitrate?: number): Promise<Blob>

  // State
  getIsRecording(): boolean
}
```

**Example Usage:**

```typescript
const recorder = new Recorder(audioContext);

// Start recording
recorder.startRecording(masterGainNode);

// Record some notes
recorder.recordNote('kick', 100);
recorder.recordNote('snare', 85);

// Stop and export
const session = await recorder.stopRecording();
const wavBlob = await recorder.exportWAV(session);
const mp3Blob = await recorder.exportMP3(session, 192); // 192 kbps
```

### PatternSequencer

Plays back and records groove patterns.

```typescript
class PatternSequencer {
  constructor(audioContext: AudioContext)

  // Pattern management
  loadPattern(pattern: GroovePattern): void
  getCurrentPattern(): GroovePattern | null

  // Playback control
  start(): void
  stop(): void
  toggle(): void

  // Callbacks
  registerPadCallback(padId: string, callback: (velocity: number) => void): void

  // Recording
  startRecording(bpm: number, timeSignature: { numerator: number; denominator: number }): void
  recordStep(padId: string, velocity: number): void
  stopRecording(): GroovePattern | null

  // Presets
  createPresetPatterns(): GroovePattern[]

  // State
  getIsPlaying(): boolean
  getIsRecording(): boolean

  // Cleanup
  dispose(): void
}
```

**Example Usage:**

```typescript
const sequencer = new PatternSequencer(audioContext);

// Load a pattern
const pattern = sequencer.createPresetPatterns()[0];
sequencer.loadPattern(pattern);

// Register callbacks for each pad
sequencer.registerPadCallback('kick', (velocity) => {
  audioEngine.playPad(kickPad, velocity);
});

// Start playback
sequencer.start();
```

### DrumKitManager

Manages drum kit configurations.

```typescript
class DrumKitManager {
  // Kit creation
  createDefaultKit(): DrumKit
  createPresetKits(): DrumKit[]

  // Kit management
  loadKit(data: any): DrumKit
  saveKit(kit: DrumKit): string
  getCurrentKit(): DrumKit | null
  updateKit(updates: Partial<DrumKit>): void

  // Pad management
  addPad(pad: DrumPad): void
  removePad(padId: string): void
  updatePad(padId: string, updates: Partial<DrumPad>): void

  // Pad lookup
  getPad(padId: string): DrumPad | undefined
  getPadByMidiNote(midiNote: number): DrumPad | undefined
  getPadByKey(key: string): DrumPad | undefined
}
```

**Example Usage:**

```typescript
const kitManager = new DrumKitManager();

// Create default kit
const kit = kitManager.createDefaultKit();

// Update a pad
kitManager.updatePad('kick_id', {
  volume: 0.9,
  pan: -0.1
});

// Find pad by MIDI note
const snarePad = kitManager.getPadByMidiNote(38);

// Save kit
const kitJSON = kitManager.saveKit(kit);
```

### AIPatternGenerator

Generates drum patterns using machine learning.

```typescript
class AIPatternGenerator {
  // Initialization
  initialize(): Promise<void>

  // Pattern learning
  addPattern(pattern: GroovePattern): void
  analyzePlayingStyle(): {
    averageBPM: number;
    preferredPads: Map<string, number>;
    averageVelocity: number;
    complexity: number;
  }

  // Pattern generation
  generateSuggestions(style: string, count?: number): Promise<AIPatternSuggestion[]>

  // Cleanup
  dispose(): void
}
```

**Example Usage:**

```typescript
const aiGenerator = new AIPatternGenerator();
await aiGenerator.initialize();

// Add patterns to learn from
aiGenerator.addPattern(myRecordedPattern);

// Analyze playing style
const style = aiGenerator.analyzePlayingStyle();
console.log(`Average BPM: ${style.averageBPM}`);

// Generate suggestions
const suggestions = await aiGenerator.generateSuggestions('rock', 3);
suggestions.forEach(suggestion => {
  console.log(`${suggestion.pattern.name}: ${suggestion.confidence * 100}% match`);
});
```

## Type Definitions

### DrumPad

```typescript
interface DrumPad {
  id: string;
  name: string;
  type: DrumType;
  samples: SampleLayer[];
  volume: number;          // 0-1
  pan: number;             // -1 to 1
  effects: EffectChain;
  midiNote?: number;       // 0-127
  keyBinding?: string;     // e.g., "KeyB"
}
```

### SampleLayer

```typescript
interface SampleLayer {
  velocityMin: number;     // 0-127
  velocityMax: number;     // 0-127
  audioBuffer: AudioBuffer | null;
  filePath: string;
}
```

### EffectChain

```typescript
interface EffectChain {
  compression?: CompressionSettings;
  eq?: EQSettings;
  reverb?: ReverbSettings;
  delay?: DelaySettings;
  chorus?: ChorusSettings;
}
```

### GroovePattern

```typescript
interface GroovePattern {
  id: string;
  name: string;
  bpm: number;
  timeSignature: { numerator: number; denominator: number };
  steps: GrooveStep[];
  duration: number;        // in seconds
}
```

### RecordingSession

```typescript
interface RecordingSession {
  id: string;
  name: string;
  startTime: Date;
  duration: number;        // in seconds
  data: RecordedNote[];
  audioBlob?: Blob;
}
```

## Events

### MIDI Events

The MIDIHandler emits events via registered callbacks:

```typescript
midiHandler.registerNoteCallback(note, (velocity) => {
  // Handle MIDI note
});
```

### Beat Events

The Metronome provides beat notifications:

```typescript
metronome.onBeat((beat, isAccent) => {
  // Handle beat for visual feedback
});
```

## Best Practices

### Memory Management

Always dispose of objects when done:

```typescript
audioEngine.dispose();
midiHandler.dispose();
metronome.dispose();
recorder.dispose();
sequencer.dispose();
aiGenerator.dispose();
```

### Error Handling

Wrap async operations in try-catch:

```typescript
try {
  await audioEngine.loadSample(filePath);
} catch (error) {
  console.error('Failed to load sample:', error);
}
```

### Performance

- Preload all samples at startup
- Limit active voices (stop old sounds if needed)
- Use lower sample rates for reduced CPU usage
- Disable effects when not needed

---

For more information, see the [User Guide](USER_GUIDE.md) and [README](../README.md).
