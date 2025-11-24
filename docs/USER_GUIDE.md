# Electronic Drums - User Guide

## Table of Contents

1. [Getting Started](#getting-started)
2. [Interface Overview](#interface-overview)
3. [Playing Drums](#playing-drums)
4. [Recording](#recording)
5. [Effects](#effects)
6. [Pattern Sequencer](#pattern-sequencer)
7. [MIDI Setup](#midi-setup)
8. [Customization](#customization)
9. [Tips & Tricks](#tips--tricks)

## Getting Started

### First Launch

When you first launch Electronic Drums:
1. The application will load the default drum kit
2. Audio samples will be loaded into memory
3. You'll see the main drum pad interface

### System Requirements

- **Minimum**:
  - CPU: Dual-core 2.0 GHz
  - RAM: 4 GB
  - Audio: Any audio output device

- **Recommended**:
  - CPU: Quad-core 2.5 GHz or higher
  - RAM: 8 GB or more
  - Audio: Low-latency audio interface
  - MIDI: MIDI controller or drum pad

## Interface Overview

The application is divided into several main areas:

### Header Bar
- **Title**: Application name
- **Latency Indicator**: Shows current audio latency in milliseconds

### Left Panel - Controls
- **Metronome**: Timing and tempo controls
- **Recording**: Performance capture controls
- **Pattern Playback**: Groove pattern player
- **Quick Actions**: Access to effects, patterns, recordings, and settings

### Center Panel - Drum Pads
- **Visual Pads**: Click or use keyboard to trigger
- **Velocity Slider**: Adjust touch sensitivity
- **Pad Controls**: Volume and pan for each pad
- **Velocity Layers**: Visual indicator of sample layers

### Right Panel
- **Pattern Library**: Browse and create patterns
- **Recordings**: Manage your recorded performances
- **Effects**: Audio processing controls

## Playing Drums

### Mouse/Trackpad

1. Click on any drum pad to trigger it
2. Click position affects velocity:
   - Top of pad = softer hit
   - Bottom of pad = harder hit
3. Use the velocity slider to adjust overall sensitivity

### Keyboard

Each drum pad has a keyboard shortcut displayed on it:
- **Kick**: B
- **Snare**: V
- **Hi-Hat Closed**: G
- **Hi-Hat Open**: H
- **Toms**: Y, U, I
- **Crash**: T
- **Ride**: R

Keyboard hits use the velocity slider setting.

### MIDI Controller

1. Connect your MIDI controller before launching
2. Go to Settings (⚙) > MIDI
3. Select your input device
4. Play!

MIDI notes are automatically mapped to standard General MIDI drum mapping.

## Recording

### Recording a Performance

1. **Start Recording**:
   - Click the red ⏺ Record button
   - You'll see a recording indicator

2. **Play Your Performance**:
   - Play drums as normal
   - All notes are captured with timing and velocity

3. **Stop Recording**:
   - Click ⏹ Stop Recording
   - Your recording appears in the Recordings panel

### Managing Recordings

In the Recordings panel:
- **▶ Play**: Listen to your recording
- **💾 Export WAV**: Save as uncompressed audio
- **🗑 Delete**: Remove the recording

### Recording Tips

- Use the metronome to stay in time
- Keep recordings short for better performance
- Export frequently to avoid losing data

## Effects

### Compression

Controls the dynamic range of your drums:
- **Threshold**: Level where compression starts (-60 to 0 dB)
- **Ratio**: Amount of compression (1:1 to 20:1)
- **Attack**: How quickly compression engages
- **Release**: How quickly compression releases

**Use Case**: Even out dynamics, add punch to drums

### EQ (Equalizer)

Shape the tone of your kit:
- **Low** (200 Hz): Adjust bass/body
- **Mid** (1000 Hz): Adjust presence/attack
- **High** (4000 Hz): Adjust brightness/air

**Use Case**: Remove muddiness, add clarity, shape tone

### Reverb

Adds space and ambience:
- **Room Size**: Small room to large hall (0.5-5s)
- **Wet Level**: Amount of reverb (0-100%)

**Use Case**: Create realistic room sound, add depth

### Delay

Creates echo effects:
- **Time**: Delay time in seconds (0.1-2s)
- **Feedback**: Number of repeats (0-90%)
- **Wet Level**: Mix of delayed signal (0-100%)

**Use Case**: Rhythmic effects, add space

### Chorus

Adds depth and width:
- **Rate**: LFO speed (0.1-5 Hz)
- **Depth**: Amount of modulation (0-100%)
- **Wet Level**: Effect mix (0-100%)

**Use Case**: Thicken the sound, add movement

## Pattern Sequencer

### Preset Patterns

The app includes several preset groove patterns:
- **Basic Rock**: Standard rock beat
- **Disco Groove**: Four-on-the-floor dance beat
- **Jazz Swing**: Swing ride pattern

### Using Patterns

1. Open Pattern Library (📚)
2. Click on a pattern to select it
3. Click ▶ Play Pattern in the control panel
4. Adjust tempo with the metronome BPM

### AI Pattern Suggestions

1. Select a style (Rock, Jazz, Electronic, Funk)
2. Click **🤖 Generate Suggestions**
3. Preview generated patterns
4. Save patterns you like

The AI learns from your playing style over time!

## MIDI Setup

### Connecting a MIDI Device

1. **Hardware Connection**:
   - Connect MIDI controller via USB or MIDI interface
   - Ensure device is powered on

2. **Software Setup**:
   - Open Settings (⚙)
   - Go to MIDI section
   - Select your device from the Input dropdown

3. **Testing**:
   - Play a pad on your MIDI controller
   - You should hear the corresponding drum sound

### MIDI Mapping

Standard General MIDI drum mapping:
- 36: Kick
- 38: Snare
- 42: Hi-Hat Closed
- 46: Hi-Hat Open
- 48-50: Toms
- 49: Crash
- 51: Ride

### MIDI Output

Enable MIDI output to:
- Trigger external devices
- Record MIDI into a DAW
- Control other MIDI-enabled software

## Customization

### Creating Custom Drum Kits

1. Prepare your samples (WAV format recommended)
2. Place them in `public/samples/` directory
3. In the app, create a new kit
4. Map samples to pads
5. Adjust velocity layers and settings
6. Save your kit

### Customizing Keyboard Shortcuts

Currently, keyboard shortcuts are fixed. Custom mapping will be available in a future update.

### Themes

Switch between Light and Dark themes in Settings.

## Tips & Tricks

### Performance Optimization

1. **Reduce Latency**:
   - Use a dedicated audio interface
   - Reduce audio buffer size
   - Close other applications

2. **Improve Responsiveness**:
   - Disable visual feedback if needed
   - Use keyboard instead of mouse
   - Connect a MIDI controller

3. **Better Sound Quality**:
   - Use high-quality samples (24-bit WAV)
   - Adjust EQ to taste
   - Use compression for consistency

### Creative Techniques

1. **Layering**:
   - Combine multiple pads for unique sounds
   - Adjust pan and volume for space

2. **Effects Chains**:
   - Start with compression
   - Add EQ for tone shaping
   - Finish with reverb/delay for space

3. **Practice Routines**:
   - Use metronome to develop timing
   - Record yourself to track progress
   - Use AI patterns to learn new grooves

### Workflow Tips

1. **Session Setup**:
   - Load your favorite kit
   - Set metronome to desired BPM
   - Enable effects if needed

2. **Recording Sessions**:
   - Do a sound check first
   - Record multiple takes
   - Export best performances

3. **Learning New Patterns**:
   - Load a preset pattern
   - Lower the tempo
   - Play along until comfortable
   - Gradually increase tempo

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Play Kick | B |
| Play Snare | V |
| Play Hi-Hat (Closed) | G |
| Play Hi-Hat (Open) | H |
| Play Tom 1 | Y |
| Play Tom 2 | U |
| Play Tom 3 | I |
| Play Crash | T |
| Play Ride | R |

## Troubleshooting

### Common Issues

**Q: I hear crackling/popping sounds**
- A: Increase your audio buffer size in settings, or close other applications

**Q: High latency when playing**
- A: Use a dedicated audio interface, reduce buffer size, or check your system load

**Q: MIDI controller not responding**
- A: Ensure device is connected before launching the app, check MIDI settings

**Q: Samples not loading**
- A: Check that samples exist in the correct directory structure

**Q: Recording export fails**
- A: Ensure you have write permissions in the export directory

For more help, visit the GitHub issues page or consult the API documentation.

---

**Happy drumming! 🥁**
