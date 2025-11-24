# 🥁 Electronic Drums

A state-of-the-art electronic drum kit application with multi-layered sampling, real-time audio processing, MIDI support, and AI-powered pattern suggestions.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)

## Features

### Core Features
- **Multi-layered Sampling**: Velocity-sensitive samples with multiple layers per drum piece for realistic dynamics
- **Low-Latency Audio Engine**: Sub-10ms latency using Web Audio API for responsive playing
- **Customizable Drum Kits**: Load, edit, and save custom drum configurations
- **Full MIDI Support**: MIDI input/output capability for integration with DAWs and hardware controllers

### Advanced Features
- **Dynamic Range Compression**: Adjustable compression settings per drum piece
- **Professional Effects**: Built-in reverb, chorus, delay, and EQ with real-time control
- **Groove Templates**: Pre-programmed rhythm patterns and custom groove recording/playback
- **Integrated Metronome**: Visual and audio metronome with customizable time signatures
- **Performance Recording**: Record and export performances in WAV and MP3 formats

### Modern Technology
- **AI-Powered Pattern Suggestions**: Machine learning-based drum pattern generation based on your playing style
- **Cross-Platform**: Runs on Windows, macOS, and Linux
- **Modern UI**: Intuitive, customizable interface built with React
- **High-Quality Audio**: Optimized for professional drum samples in various genres

## Technology Stack

- **Framework**: Electron for cross-platform desktop application
- **Frontend**: React with TypeScript
- **Audio Processing**: Web Audio API
- **State Management**: Zustand
- **AI/ML**: TensorFlow.js
- **Audio Export**: lamejs (MP3), wavefile (WAV)

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/electronic-drums.git
cd electronic-drums
```

2. Install dependencies:
```bash
npm install
```

3. Add drum samples:
   - Place your drum samples in the `public/samples/` directory
   - See `public/samples/README.md` for the required directory structure

4. Start the development server:
```bash
npm run dev
```

## Building for Production

Build the application for your platform:

```bash
# Build for all platforms
npm run package

# Build for specific platform
npm run package:win   # Windows
npm run package:mac   # macOS
npm run package:linux # Linux
```

The built applications will be in the `release/` directory.

## Usage

### Getting Started

1. **Launch the Application**: Open Electronic Drums
2. **Select a Drum Kit**: The default kit loads automatically
3. **Play Drums**:
   - Click on drum pads with your mouse
   - Use keyboard keys (shown on each pad)
   - Connect a MIDI controller (Settings > MIDI)

### Keyboard Controls

Default key mappings:
- **B** - Kick Drum
- **V** - Snare Drum
- **G** - Hi-Hat Closed
- **H** - Hi-Hat Open
- **Y, U, I** - Toms
- **T** - Crash Cymbal
- **R** - Ride Cymbal

### MIDI Controllers

1. Go to **Settings** (⚙ icon)
2. Select your MIDI input device
3. Choose MIDI channel (or use Omni mode)
4. Map MIDI notes to drum pads

### Recording

1. Click **⏺ Record** in the control panel
2. Play your performance
3. Click **⏹ Stop Recording**
4. Export as WAV or MP3 from the Recordings panel

### Pattern Sequencer

1. Open **Pattern Library** (📚 icon)
2. Select a preset pattern or create your own
3. Click **▶ Play Pattern** to start playback
4. Use AI suggestions to generate patterns based on your playing style

### Effects

1. Click **🎛 Effects** to open the effects panel
2. Enable/disable effects with toggle switches
3. Adjust parameters with sliders:
   - **Compression**: Control dynamics
   - **EQ**: Shape the tone (Low, Mid, High)
   - **Reverb**: Add ambience
   - **Delay**: Create echoes
   - **Chorus**: Add depth and width

## Architecture

### Audio Engine (`src/audio/`)

- **AudioEngine.ts**: Core audio processing and sample playback
- **EffectsProcessor.ts**: Global effects chain (reverb, delay, chorus)
- **MIDIHandler.ts**: MIDI input/output management
- **Metronome.ts**: Precise timing for practice and recording
- **Recorder.ts**: Performance recording and export

### Utilities (`src/utils/`)

- **DrumKitManager.ts**: Drum kit configuration management
- **PatternSequencer.ts**: Groove pattern playback and recording
- **AIPatternGenerator.ts**: ML-powered pattern generation

### UI Components (`src/renderer/components/`)

- **DrumPadGrid.tsx**: Visual drum pad interface
- **ControlPanel.tsx**: Metronome, recording, and playback controls
- **EffectsPanel.tsx**: Audio effects interface
- **PatternLibrary.tsx**: Pattern browser and AI suggestions
- **RecordingsPanel.tsx**: Recording management and export
- **SettingsPanel.tsx**: Application settings

## Performance Optimization

The application is optimized for low-latency performance:

- **Audio Latency**: Typically <10ms on modern hardware
- **Sample Preloading**: All samples loaded into memory for instant playback
- **Efficient Voice Management**: Automatic cleanup of finished audio nodes
- **Optimized Rendering**: React components optimized with proper memoization

## Customization

### Creating Custom Drum Kits

1. Organize your samples in the `public/samples/` directory
2. Create a new kit configuration in the app
3. Map samples to pads
4. Adjust velocity layers, volume, and pan
5. Save your kit for future use

### Adding New Effects

Effects can be added by extending the `EffectsProcessor` class and updating the UI in `EffectsPanel.tsx`.

## Troubleshooting

### Audio Issues

- **High Latency**: Check your audio buffer size in settings
- **Crackling**: Increase buffer size or reduce CPU usage
- **No Sound**: Check master volume and ensure samples are loaded

### MIDI Issues

- **No MIDI Input**: Ensure your MIDI device is connected before launching the app
- **Wrong Notes**: Check MIDI note mapping in settings

### Performance Issues

- **High CPU Usage**: Reduce active effects or increase audio buffer size
- **Slow UI**: Disable visual feedback in settings

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- Audio processing powered by [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- Machine learning with [TensorFlow.js](https://www.tensorflow.org/js)
- UI framework: [React](https://reactjs.org/)

## Roadmap

Future features planned:
- [ ] Gesture control via webcam
- [ ] Bluetooth controller support
- [ ] Cloud sync for kits and recordings
- [ ] Social features (share recordings and kits)
- [ ] VST/AU plugin support
- [ ] Interactive tutorial mode
- [ ] Multi-track recording
- [ ] Built-in drum lessons

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Screenshots

*Add screenshots of your application here*

---

**Made with ❤️ for drummers and music creators**
