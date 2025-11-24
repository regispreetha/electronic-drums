import React, { useState } from 'react';
import { Metronome } from '../../audio/Metronome';
import { Recorder } from '../../audio/Recorder';
import { PatternSequencer } from '../../utils/PatternSequencer';
import { useStore } from '../store';
import './ControlPanel.css';

interface ControlPanelProps {
  metronome: Metronome | null;
  recorder: Recorder | null;
  sequencer: PatternSequencer | null;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ metronome, recorder, sequencer }) => {
  const { metronomeSettings, updateMetronomeSettings, addRecording, setCurrentPattern } = useStore();
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingPattern, setIsPlayingPattern] = useState(false);
  const [recordingName, setRecordingName] = useState('');

  const handleMetronomeToggle = () => {
    if (metronome) {
      metronome.toggle();
      updateMetronomeSettings({ enabled: !metronomeSettings.enabled });
    }
  };

  const handleBPMChange = (bpm: number) => {
    if (metronome) {
      metronome.setBPM(bpm);
      updateMetronomeSettings({ bpm });
    }
  };

  const handleTapTempo = () => {
    if (metronome) {
      metronome.tapTempo();
      updateMetronomeSettings({ bpm: metronome.getBPM() });
    }
  };

  const handleStartRecording = () => {
    if (recorder && !isRecording) {
      // Create a dummy audio node for recording
      const audioContext = new AudioContext();
      const source = audioContext.createGain();
      recorder.startRecording(source);
      setIsRecording(true);
    }
  };

  const handleStopRecording = async () => {
    if (recorder && isRecording) {
      const session = await recorder.stopRecording();
      addRecording(session);
      setIsRecording(false);
      setRecordingName('');
    }
  };

  const handlePatternToggle = () => {
    if (sequencer) {
      sequencer.toggle();
      setIsPlayingPattern(!isPlayingPattern);
    }
  };

  return (
    <div className="control-panel">
      <h2>Controls</h2>

      {/* Metronome Section */}
      <section className="control-section">
        <h3>Metronome</h3>
        <div className="control-row">
          <button
            className={`btn ${metronomeSettings.enabled ? 'active' : ''}`}
            onClick={handleMetronomeToggle}
          >
            {metronomeSettings.enabled ? '⏸ Stop' : '▶ Start'}
          </button>
          <button className="btn" onClick={handleTapTempo}>
            Tap Tempo
          </button>
        </div>

        <div className="control-row">
          <label>BPM: {metronomeSettings.bpm}</label>
          <input
            type="range"
            min="40"
            max="240"
            value={metronomeSettings.bpm}
            onChange={(e) => handleBPMChange(parseInt(e.target.value))}
          />
        </div>

        <div className="control-row">
          <label>Volume: {Math.round(metronomeSettings.volume * 100)}%</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={metronomeSettings.volume}
            onChange={(e) =>
              updateMetronomeSettings({ volume: parseFloat(e.target.value) })
            }
          />
        </div>

        <div className="control-row">
          <label>
            <input
              type="checkbox"
              checked={metronomeSettings.accentFirst}
              onChange={(e) =>
                updateMetronomeSettings({ accentFirst: e.target.checked })
              }
            />
            Accent First Beat
          </label>
        </div>
      </section>

      {/* Recording Section */}
      <section className="control-section">
        <h3>Recording</h3>
        <div className="control-row">
          {!isRecording ? (
            <button className="btn btn-record" onClick={handleStartRecording}>
              ⏺ Record
            </button>
          ) : (
            <button className="btn btn-stop" onClick={handleStopRecording}>
              ⏹ Stop Recording
            </button>
          )}
        </div>

        {isRecording && (
          <div className="recording-indicator">
            <div className="recording-pulse" />
            <span>Recording in progress...</span>
          </div>
        )}
      </section>

      {/* Pattern Playback Section */}
      <section className="control-section">
        <h3>Pattern Playback</h3>
        <div className="control-row">
          <button
            className={`btn ${isPlayingPattern ? 'active' : ''}`}
            onClick={handlePatternToggle}
            disabled={!sequencer || !useStore.getState().currentPattern}
          >
            {isPlayingPattern ? '⏸ Stop Pattern' : '▶ Play Pattern'}
          </button>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="control-section">
        <h3>Quick Actions</h3>
        <div className="control-row">
          <button
            className="btn"
            onClick={() => useStore.getState().setShowEffects(!useStore.getState().showEffects)}
          >
            🎛 Effects
          </button>
          <button
            className="btn"
            onClick={() =>
              useStore.getState().setShowPatternLibrary(!useStore.getState().showPatternLibrary)
            }
          >
            📚 Patterns
          </button>
        </div>
        <div className="control-row">
          <button
            className="btn"
            onClick={() =>
              useStore.getState().setShowRecordings(!useStore.getState().showRecordings)
            }
          >
            🎵 Recordings
          </button>
          <button
            className="btn"
            onClick={() => useStore.getState().setShowSettings(!useStore.getState().showSettings)}
          >
            ⚙ Settings
          </button>
        </div>
      </section>
    </div>
  );
};

export default ControlPanel;
