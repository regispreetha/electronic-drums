import React from 'react';
import { useStore } from '../store';
import { RecordingSession } from '../../types';
import './RecordingsPanel.css';

const RecordingsPanel: React.FC = () => {
  const { recordings, removeRecording } = useStore();

  const handleExportWAV = async (recording: RecordingSession) => {
    if (!recording.audioBlob) return;

    const url = URL.createObjectURL(recording.audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recording.name.replace(/\s+/g, '_')}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePlayback = (recording: RecordingSession) => {
    if (!recording.audioBlob) return;

    const url = URL.createObjectURL(recording.audioBlob);
    const audio = new Audio(url);
    audio.play();
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="recordings-panel">
      <h2>Recordings</h2>

      {recordings.length === 0 ? (
        <div className="empty-message">
          <p>No recordings yet.</p>
          <p>Click the Record button to start recording your performance!</p>
        </div>
      ) : (
        <div className="recordings-list">
          {recordings.map((recording) => (
            <div key={recording.id} className="recording-item">
              <div className="recording-header">
                <div className="recording-name">{recording.name}</div>
                <button
                  className="btn-delete"
                  onClick={() => removeRecording(recording.id)}
                  title="Delete recording"
                >
                  🗑
                </button>
              </div>

              <div className="recording-info">
                <span className="info-item">
                  📅 {recording.startTime.toLocaleDateString()}
                </span>
                <span className="info-item">
                  ⏱ {formatDuration(recording.duration)}
                </span>
                <span className="info-item">🎵 {recording.data.length} notes</span>
              </div>

              <div className="recording-actions">
                <button
                  className="btn btn-sm"
                  onClick={() => handlePlayback(recording)}
                  disabled={!recording.audioBlob}
                >
                  ▶ Play
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => handleExportWAV(recording)}
                  disabled={!recording.audioBlob}
                >
                  💾 Export WAV
                </button>
              </div>

              {/* Note timeline visualization */}
              <div className="note-timeline">
                {recording.data.slice(0, 50).map((note, idx) => (
                  <div
                    key={idx}
                    className="note-marker"
                    style={{
                      left: `${(note.timestamp / recording.duration) * 100}%`,
                      height: `${(note.velocity / 127) * 100}%`,
                    }}
                    title={`${note.padId} - Velocity: ${note.velocity}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecordingsPanel;
