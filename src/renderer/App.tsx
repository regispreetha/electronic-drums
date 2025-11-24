import React, { useEffect, useRef } from 'react';
import { useStore } from './store';
import { AudioEngine } from '../audio/AudioEngine';
import { MIDIHandler } from '../audio/MIDIHandler';
import { Metronome } from '../audio/Metronome';
import { Recorder } from '../audio/Recorder';
import { PatternSequencer } from '../utils/PatternSequencer';
import { DrumKitManager } from '../utils/DrumKitManager';
import { AIPatternGenerator } from '../utils/AIPatternGenerator';
import DrumPadGrid from './components/DrumPadGrid';
import ControlPanel from './components/ControlPanel';
import EffectsPanel from './components/EffectsPanel';
import PatternLibrary from './components/PatternLibrary';
import RecordingsPanel from './components/RecordingsPanel';
import SettingsPanel from './components/SettingsPanel';
import './App.css';

const App: React.FC = () => {
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const midiHandlerRef = useRef<MIDIHandler | null>(null);
  const metronomeRef = useRef<Metronome | null>(null);
  const recorderRef = useRef<Recorder | null>(null);
  const sequencerRef = useRef<PatternSequencer | null>(null);
  const kitManagerRef = useRef<DrumKitManager | null>(null);
  const aiGeneratorRef = useRef<AIPatternGenerator | null>(null);

  const { currentKit, setCurrentKit, settings, metronomeSettings } = useStore();

  useEffect(() => {
    // Initialize audio engine and components
    const initializeAudio = async () => {
      try {
        // Create audio context
        const audioContext = new AudioContext({
          latencyHint: 'interactive',
          sampleRate: settings.sampleRate,
        });

        // Initialize audio engine
        audioEngineRef.current = new AudioEngine();
        audioEngineRef.current.setMasterVolume(settings.masterVolume);

        // Initialize MIDI handler
        midiHandlerRef.current = new MIDIHandler(settings.midiConfig);
        await midiHandlerRef.current.initialize();

        // Initialize metronome
        metronomeRef.current = new Metronome(audioContext, metronomeSettings);

        // Initialize recorder
        recorderRef.current = new Recorder(audioContext);

        // Initialize pattern sequencer
        sequencerRef.current = new PatternSequencer(audioContext);

        // Initialize drum kit manager
        kitManagerRef.current = new DrumKitManager();
        const defaultKit = kitManagerRef.current.createDefaultKit();
        setCurrentKit(defaultKit);

        // Load drum kit samples
        if (audioEngineRef.current) {
          for (const pad of defaultKit.pads) {
            await audioEngineRef.current.loadPadSamples(pad);
          }
        }

        // Initialize AI generator
        aiGeneratorRef.current = new AIPatternGenerator();
        await aiGeneratorRef.current.initialize();

        console.log('Audio system initialized');
        console.log(`Audio latency: ${audioEngineRef.current.getLatency() * 1000}ms`);
      } catch (error) {
        console.error('Failed to initialize audio:', error);
      }
    };

    initializeAudio();

    // Cleanup on unmount
    return () => {
      audioEngineRef.current?.dispose();
      midiHandlerRef.current?.dispose();
      metronomeRef.current?.dispose();
      sequencerRef.current?.dispose();
      aiGeneratorRef.current?.dispose();
    };
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!currentKit || !audioEngineRef.current) return;

      const key = `Key${event.key.toUpperCase()}`;
      const pad = kitManagerRef.current?.getPadByKey(key);

      if (pad) {
        event.preventDefault();
        const velocity = 100; // Default velocity for keyboard
        audioEngineRef.current.playPad(pad, velocity);

        // Visual feedback
        useStore.getState().activatePad(pad.id);
        setTimeout(() => {
          useStore.getState().deactivatePad(pad.id);
        }, 150);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentKit]);

  // Update metronome settings
  useEffect(() => {
    if (metronomeRef.current) {
      metronomeRef.current.updateSettings(metronomeSettings);
    }
  }, [metronomeSettings]);

  const handlePadTrigger = (padId: string, velocity: number) => {
    if (!currentKit || !audioEngineRef.current) return;

    const pad = kitManagerRef.current?.getPad(padId);
    if (pad) {
      audioEngineRef.current.playPad(pad, velocity);

      // Visual feedback
      useStore.getState().activatePad(padId);
      setTimeout(() => {
        useStore.getState().deactivatePad(padId);
      }, 150);

      // Record if recording
      if (recorderRef.current?.getIsRecording()) {
        recorderRef.current.recordNote(padId, velocity);
      }

      // Record pattern if sequencer is recording
      if (sequencerRef.current?.getIsRecording()) {
        sequencerRef.current.recordStep(padId, velocity);
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🥁 Electronic Drums</h1>
        <div className="latency-indicator">
          {audioEngineRef.current && (
            <span>Latency: {Math.round(audioEngineRef.current.getLatency() * 1000)}ms</span>
          )}
        </div>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <ControlPanel
            metronome={metronomeRef.current}
            recorder={recorderRef.current}
            sequencer={sequencerRef.current}
          />
          {useStore.getState().showEffects && (
            <EffectsPanel audioEngine={audioEngineRef.current} />
          )}
        </div>

        <div className="center-panel">
          <DrumPadGrid
            drumKit={currentKit}
            onPadTrigger={handlePadTrigger}
          />
        </div>

        <div className="right-panel">
          {useStore.getState().showPatternLibrary && (
            <PatternLibrary
              sequencer={sequencerRef.current}
              aiGenerator={aiGeneratorRef.current}
            />
          )}
          {useStore.getState().showRecordings && (
            <RecordingsPanel />
          )}
        </div>
      </main>

      {useStore.getState().showSettings && (
        <SettingsPanel
          audioEngine={audioEngineRef.current}
          midiHandler={midiHandlerRef.current}
        />
      )}
    </div>
  );
};

export default App;
