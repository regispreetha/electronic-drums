import React, { useState } from 'react';
import { DrumKit, DrumPad } from '../../types';
import { useStore } from '../store';
import './DrumPadGrid.css';

interface DrumPadGridProps {
  drumKit: DrumKit | null;
  onPadTrigger: (padId: string, velocity: number) => void;
}

const DrumPadGrid: React.FC<DrumPadGridProps> = ({ drumKit, onPadTrigger }) => {
  const activePads = useStore((state) => state.activePads);
  const [touchVelocity, setTouchVelocity] = useState(100);

  if (!drumKit) {
    return <div className="drum-pad-grid loading">Loading drum kit...</div>;
  }

  const handlePadClick = (pad: DrumPad) => {
    onPadTrigger(pad.id, touchVelocity);
  };

  const handlePadMouseDown = (pad: DrumPad, event: React.MouseEvent) => {
    // Calculate velocity based on click position
    const rect = event.currentTarget.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const height = rect.height;
    const velocity = Math.round((1 - y / height) * 127);

    onPadTrigger(pad.id, Math.max(20, Math.min(127, velocity)));
  };

  const getPadColor = (type: string): string => {
    const colors: { [key: string]: string } = {
      kick: '#e74c3c',
      snare: '#3498db',
      hihat: '#f39c12',
      tom: '#9b59b6',
      crash: '#1abc9c',
      ride: '#2ecc71',
      percussion: '#95a5a6',
    };
    return colors[type] || '#7f8c8d';
  };

  return (
    <div className="drum-pad-grid">
      <div className="velocity-slider">
        <label>Touch Velocity: {touchVelocity}</label>
        <input
          type="range"
          min="20"
          max="127"
          value={touchVelocity}
          onChange={(e) => setTouchVelocity(parseInt(e.target.value))}
        />
      </div>

      <div className="pads-container">
        {drumKit.pads.map((pad) => (
          <div
            key={pad.id}
            className={`drum-pad ${activePads.has(pad.id) ? 'active' : ''}`}
            style={{
              backgroundColor: getPadColor(pad.type),
              opacity: activePads.has(pad.id) ? 1 : 0.8,
            }}
            onMouseDown={(e) => handlePadMouseDown(pad, e)}
          >
            <div className="pad-name">{pad.name}</div>
            <div className="pad-key">{pad.keyBinding?.replace('Key', '')}</div>
            <div className="pad-midi">MIDI: {pad.midiNote}</div>

            <div className="pad-controls">
              <div className="control">
                <label>Vol</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={pad.volume}
                  onChange={(e) => {
                    // Update pad volume
                    console.log('Volume:', e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="control">
                <label>Pan</label>
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step="0.01"
                  value={pad.pan}
                  onChange={(e) => {
                    // Update pad pan
                    console.log('Pan:', e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>

            <div className="velocity-indicator">
              <div className="velocity-layers">
                {pad.samples.map((sample, idx) => (
                  <div
                    key={idx}
                    className="layer"
                    title={`Velocity ${sample.velocityMin}-${sample.velocityMax}`}
                  >
                    <div
                      className="layer-bar"
                      style={{
                        width: `${((sample.velocityMax - sample.velocityMin) / 127) * 100}%`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DrumPadGrid;
