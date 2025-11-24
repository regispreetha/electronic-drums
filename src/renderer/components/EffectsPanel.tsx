import React, { useState } from 'react';
import { AudioEngine } from '../../audio/AudioEngine';
import { EffectChain } from '../../types';
import './EffectsPanel.css';

interface EffectsPanelProps {
  audioEngine: AudioEngine | null;
}

const EffectsPanel: React.FC<EffectsPanelProps> = ({ audioEngine }) => {
  const [effects, setEffects] = useState<EffectChain>({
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
    delay: {
      enabled: false,
      delayTime: 0.5,
      feedback: 0.3,
      wetLevel: 0.3,
    },
    chorus: {
      enabled: false,
      rate: 1.5,
      depth: 0.3,
      wetLevel: 0.3,
    },
  });

  const updateEffect = (category: keyof EffectChain, updates: any) => {
    const newEffects = {
      ...effects,
      [category]: { ...effects[category], ...updates },
    };
    setEffects(newEffects);

    if (audioEngine) {
      audioEngine.updateGlobalEffects(newEffects);
    }
  };

  return (
    <div className="effects-panel">
      <h2>Effects</h2>

      {/* Compression */}
      <section className="effect-section">
        <div className="effect-header">
          <h3>Compression</h3>
          <label className="toggle">
            <input
              type="checkbox"
              checked={effects.compression?.enabled || false}
              onChange={(e) =>
                updateEffect('compression', { enabled: e.target.checked })
              }
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {effects.compression?.enabled && (
          <div className="effect-controls">
            <div className="control">
              <label>Threshold: {effects.compression.threshold}dB</label>
              <input
                type="range"
                min="-60"
                max="0"
                value={effects.compression.threshold}
                onChange={(e) =>
                  updateEffect('compression', { threshold: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>Ratio: {effects.compression.ratio}:1</label>
              <input
                type="range"
                min="1"
                max="20"
                value={effects.compression.ratio}
                onChange={(e) =>
                  updateEffect('compression', { ratio: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* EQ */}
      <section className="effect-section">
        <div className="effect-header">
          <h3>EQ</h3>
          <label className="toggle">
            <input
              type="checkbox"
              checked={effects.eq?.enabled || false}
              onChange={(e) => updateEffect('eq', { enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {effects.eq?.enabled && (
          <div className="effect-controls">
            <div className="control">
              <label>Low ({effects.eq.lowFreq}Hz): {effects.eq.lowGain}dB</label>
              <input
                type="range"
                min="-12"
                max="12"
                step="0.5"
                value={effects.eq.lowGain}
                onChange={(e) =>
                  updateEffect('eq', { lowGain: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>Mid ({effects.eq.midFreq}Hz): {effects.eq.midGain}dB</label>
              <input
                type="range"
                min="-12"
                max="12"
                step="0.5"
                value={effects.eq.midGain}
                onChange={(e) =>
                  updateEffect('eq', { midGain: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>High ({effects.eq.highFreq}Hz): {effects.eq.highGain}dB</label>
              <input
                type="range"
                min="-12"
                max="12"
                step="0.5"
                value={effects.eq.highGain}
                onChange={(e) =>
                  updateEffect('eq', { highGain: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* Reverb */}
      <section className="effect-section">
        <div className="effect-header">
          <h3>Reverb</h3>
          <label className="toggle">
            <input
              type="checkbox"
              checked={effects.reverb?.enabled || false}
              onChange={(e) => updateEffect('reverb', { enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {effects.reverb?.enabled && (
          <div className="effect-controls">
            <div className="control">
              <label>Room Size: {effects.reverb.roomSize}s</label>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.1"
                value={effects.reverb.roomSize}
                onChange={(e) =>
                  updateEffect('reverb', { roomSize: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>Wet: {Math.round(effects.reverb.wetLevel * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={effects.reverb.wetLevel}
                onChange={(e) =>
                  updateEffect('reverb', { wetLevel: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* Delay */}
      <section className="effect-section">
        <div className="effect-header">
          <h3>Delay</h3>
          <label className="toggle">
            <input
              type="checkbox"
              checked={effects.delay?.enabled || false}
              onChange={(e) => updateEffect('delay', { enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {effects.delay?.enabled && (
          <div className="effect-controls">
            <div className="control">
              <label>Time: {effects.delay.delayTime}s</label>
              <input
                type="range"
                min="0.1"
                max="2"
                step="0.05"
                value={effects.delay.delayTime}
                onChange={(e) =>
                  updateEffect('delay', { delayTime: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>Feedback: {Math.round(effects.delay.feedback * 100)}%</label>
              <input
                type="range"
                min="0"
                max="0.9"
                step="0.01"
                value={effects.delay.feedback}
                onChange={(e) =>
                  updateEffect('delay', { feedback: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* Chorus */}
      <section className="effect-section">
        <div className="effect-header">
          <h3>Chorus</h3>
          <label className="toggle">
            <input
              type="checkbox"
              checked={effects.chorus?.enabled || false}
              onChange={(e) => updateEffect('chorus', { enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {effects.chorus?.enabled && (
          <div className="effect-controls">
            <div className="control">
              <label>Rate: {effects.chorus.rate}Hz</label>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={effects.chorus.rate}
                onChange={(e) =>
                  updateEffect('chorus', { rate: parseFloat(e.target.value) })
                }
              />
            </div>
            <div className="control">
              <label>Depth: {Math.round(effects.chorus.depth * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={effects.chorus.depth}
                onChange={(e) =>
                  updateEffect('chorus', { depth: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default EffectsPanel;
