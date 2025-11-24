import React, { useState, useEffect } from 'react';
import { PatternSequencer } from '../../utils/PatternSequencer';
import { AIPatternGenerator } from '../../utils/AIPatternGenerator';
import { GroovePattern, AIPatternSuggestion } from '../../types';
import { useStore } from '../store';
import './PatternLibrary.css';

interface PatternLibraryProps {
  sequencer: PatternSequencer | null;
  aiGenerator: AIPatternGenerator | null;
}

const PatternLibrary: React.FC<PatternLibraryProps> = ({ sequencer, aiGenerator }) => {
  const { patterns, addPattern, setCurrentPattern } = useStore();
  const [presets, setPresets] = useState<GroovePattern[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AIPatternSuggestion[]>([]);
  const [selectedStyle, setSelectedStyle] = useState('rock');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (sequencer) {
      const presetPatterns = sequencer.createPresetPatterns();
      setPresets(presetPatterns);
    }
  }, [sequencer]);

  const handlePatternSelect = (pattern: GroovePattern) => {
    if (sequencer) {
      sequencer.loadPattern(pattern);
      setCurrentPattern(pattern);
    }
  };

  const handleGenerateSuggestions = async () => {
    if (!aiGenerator) return;

    setIsGenerating(true);
    try {
      const suggestions = await aiGenerator.generateSuggestions(selectedStyle, 3);
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveSuggestion = (suggestion: AIPatternSuggestion) => {
    addPattern(suggestion.pattern);
    handlePatternSelect(suggestion.pattern);
  };

  return (
    <div className="pattern-library">
      <h2>Pattern Library</h2>

      {/* Preset Patterns */}
      <section className="pattern-section">
        <h3>Preset Patterns</h3>
        <div className="pattern-list">
          {presets.map((pattern) => (
            <div
              key={pattern.id}
              className="pattern-item"
              onClick={() => handlePatternSelect(pattern)}
            >
              <div className="pattern-name">{pattern.name}</div>
              <div className="pattern-info">
                {pattern.bpm} BPM | {pattern.timeSignature.numerator}/
                {pattern.timeSignature.denominator}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* User Patterns */}
      <section className="pattern-section">
        <h3>My Patterns</h3>
        <div className="pattern-list">
          {patterns.length === 0 ? (
            <p className="empty-message">No saved patterns yet. Record a pattern to get started!</p>
          ) : (
            patterns.map((pattern) => (
              <div
                key={pattern.id}
                className="pattern-item"
                onClick={() => handlePatternSelect(pattern)}
              >
                <div className="pattern-name">{pattern.name}</div>
                <div className="pattern-info">
                  {pattern.bpm} BPM | {pattern.steps.length} steps
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* AI Suggestions */}
      <section className="pattern-section ai-section">
        <h3>AI Pattern Suggestions</h3>

        <div className="ai-controls">
          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value)}
          >
            <option value="rock">Rock</option>
            <option value="jazz">Jazz</option>
            <option value="electronic">Electronic</option>
            <option value="funk">Funk</option>
          </select>

          <button
            className="btn btn-generate"
            onClick={handleGenerateSuggestions}
            disabled={isGenerating}
          >
            {isGenerating ? '⏳ Generating...' : '🤖 Generate Suggestions'}
          </button>
        </div>

        <div className="pattern-list">
          {aiSuggestions.map((suggestion, idx) => (
            <div key={idx} className="pattern-item ai-suggestion">
              <div className="pattern-header">
                <div className="pattern-name">{suggestion.pattern.name}</div>
                <div className="confidence-badge">
                  {Math.round(suggestion.confidence * 100)}% match
                </div>
              </div>
              <div className="pattern-info">
                {suggestion.pattern.bpm} BPM | {suggestion.pattern.steps.length} steps
              </div>
              <div className="pattern-actions">
                <button
                  className="btn btn-sm"
                  onClick={() => handlePatternSelect(suggestion.pattern)}
                >
                  Preview
                </button>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => handleSaveSuggestion(suggestion)}
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PatternLibrary;
