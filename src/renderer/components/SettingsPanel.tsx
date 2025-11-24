import React, { useState, useEffect } from 'react';
import { AudioEngine } from '../../audio/AudioEngine';
import { MIDIHandler } from '../../audio/MIDIHandler';
import { useStore } from '../store';
import './SettingsPanel.css';

interface SettingsPanelProps {
  audioEngine: AudioEngine | null;
  midiHandler: MIDIHandler | null;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ audioEngine, midiHandler }) => {
  const { settings, updateSettings, setShowSettings } = useStore();
  const [midiInputs, setMidiInputs] = useState<MIDIInput[]>([]);
  const [midiOutputs, setMidiOutputs] = useState<MIDIOutput[]>([]);

  useEffect(() => {
    if (midiHandler) {
      setMidiInputs(midiHandler.getInputDevices());
      setMidiOutputs(midiHandler.getOutputDevices());
    }
  }, [midiHandler]);

  const handleMasterVolumeChange = (volume: number) => {
    updateSettings({ masterVolume: volume });
    if (audioEngine) {
      audioEngine.setMasterVolume(volume);
    }
  };

  const handleMIDIInputChange = (deviceId: string) => {
    if (midiHandler) {
      midiHandler.connectInput(deviceId);
    }
  };

  const handleMIDIOutputChange = (deviceId: string) => {
    if (midiHandler) {
      midiHandler.connectOutput(deviceId);
    }
  };

  const handleClose = () => {
    setShowSettings(false);
  };

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="btn-close" onClick={handleClose}>
            ✕
          </button>
        </div>

        <div className="settings-content">
          {/* Audio Settings */}
          <section className="settings-section">
            <h3>Audio</h3>

            <div className="setting-item">
              <label>Master Volume: {Math.round(settings.masterVolume * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.masterVolume}
                onChange={(e) => handleMasterVolumeChange(parseFloat(e.target.value))}
              />
            </div>

            <div className="setting-item">
              <label>Audio Latency</label>
              <div className="info-display">
                {audioEngine ? `${Math.round(audioEngine.getLatency() * 1000)}ms` : 'N/A'}
              </div>
            </div>

            <div className="setting-item">
              <label>Active Voices</label>
              <div className="info-display">
                {audioEngine?.getActiveVoiceCount() || 0}
              </div>
            </div>
          </section>

          {/* MIDI Settings */}
          <section className="settings-section">
            <h3>MIDI</h3>

            <div className="setting-item">
              <label>MIDI Input Device</label>
              <select
                value={settings.midiConfig.inputDevice || ''}
                onChange={(e) => handleMIDIInputChange(e.target.value)}
              >
                <option value="">None</option>
                {midiInputs.map((input) => (
                  <option key={input.id} value={input.id}>
                    {input.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="setting-item">
              <label>MIDI Output Device</label>
              <select
                value={settings.midiConfig.outputDevice || ''}
                onChange={(e) => handleMIDIOutputChange(e.target.value)}
              >
                <option value="">None</option>
                {midiOutputs.map((output) => (
                  <option key={output.id} value={output.id}>
                    {output.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="setting-item">
              <label>MIDI Channel</label>
              <select
                value={settings.midiConfig.channel}
                onChange={(e) =>
                  updateSettings({
                    midiConfig: { ...settings.midiConfig, channel: parseInt(e.target.value) },
                  })
                }
              >
                <option value="-1">Omni (All Channels)</option>
                {Array.from({ length: 16 }, (_, i) => (
                  <option key={i} value={i}>
                    Channel {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Display Settings */}
          <section className="settings-section">
            <h3>Display</h3>

            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={settings.showVisualFeedback}
                  onChange={(e) =>
                    updateSettings({ showVisualFeedback: e.target.checked })
                  }
                />
                Show Visual Feedback
              </label>
            </div>

            <div className="setting-item">
              <label>Theme</label>
              <select
                value={settings.theme}
                onChange={(e) =>
                  updateSettings({ theme: e.target.value as 'light' | 'dark' })
                }
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
          </section>

          {/* Tutorial Settings */}
          <section className="settings-section">
            <h3>Help</h3>

            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={settings.tutorialMode}
                  onChange={(e) => updateSettings({ tutorialMode: e.target.checked })}
                />
                Enable Tutorial Mode
              </label>
            </div>

            <div className="setting-item">
              <button className="btn">📖 View User Guide</button>
            </div>

            <div className="setting-item">
              <button className="btn">🎹 Keyboard Shortcuts</button>
            </div>
          </section>

          {/* About */}
          <section className="settings-section">
            <h3>About</h3>
            <div className="about-info">
              <p>
                <strong>Electronic Drums</strong>
              </p>
              <p>Version 1.0.0</p>
              <p>A state-of-the-art electronic drum kit application</p>
              <p>Built with Electron, React, and Web Audio API</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
