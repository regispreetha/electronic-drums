import { MIDIConfig } from '../types';

/**
 * Handles MIDI input/output for drum triggering and recording
 * Supports Web MIDI API for hardware controller integration
 */
export class MIDIHandler {
  private midiAccess: MIDIAccess | null = null;
  private inputDevice: MIDIInput | null = null;
  private outputDevice: MIDIOutput | null = null;
  private noteCallbacks: Map<number, (velocity: number) => void> = new Map();
  private config: MIDIConfig;

  constructor(config: MIDIConfig) {
    this.config = config;
  }

  /**
   * Initialize MIDI access
   */
  async initialize(): Promise<boolean> {
    if (!navigator.requestMIDIAccess) {
      console.warn('Web MIDI API not supported in this browser');
      return false;
    }

    try {
      this.midiAccess = await navigator.requestMIDIAccess();

      // Listen for device connection/disconnection
      this.midiAccess.onstatechange = this.onDeviceStateChange.bind(this);

      return true;
    } catch (error) {
      console.error('Failed to initialize MIDI:', error);
      return false;
    }
  }

  /**
   * Get list of available MIDI input devices
   */
  getInputDevices(): MIDIInput[] {
    if (!this.midiAccess) return [];

    const devices: MIDIInput[] = [];
    this.midiAccess.inputs.forEach(input => devices.push(input));
    return devices;
  }

  /**
   * Get list of available MIDI output devices
   */
  getOutputDevices(): MIDIOutput[] {
    if (!this.midiAccess) return [];

    const devices: MIDIOutput[] = [];
    this.midiAccess.outputs.forEach(output => devices.push(output));
    return devices;
  }

  /**
   * Connect to a specific MIDI input device
   */
  connectInput(deviceId: string): boolean {
    if (!this.midiAccess) return false;

    // Disconnect previous device
    if (this.inputDevice) {
      this.inputDevice.onmidimessage = null;
    }

    const device = this.midiAccess.inputs.get(deviceId);
    if (!device) {
      console.error(`MIDI input device not found: ${deviceId}`);
      return false;
    }

    this.inputDevice = device;
    this.inputDevice.onmidimessage = this.onMIDIMessage.bind(this);
    this.config.inputDevice = device.name || deviceId;

    console.log(`Connected to MIDI input: ${device.name}`);
    return true;
  }

  /**
   * Connect to a specific MIDI output device
   */
  connectOutput(deviceId: string): boolean {
    if (!this.midiAccess) return false;

    const device = this.midiAccess.outputs.get(deviceId);
    if (!device) {
      console.error(`MIDI output device not found: ${deviceId}`);
      return false;
    }

    this.outputDevice = device;
    this.config.outputDevice = device.name || deviceId;

    console.log(`Connected to MIDI output: ${device.name}`);
    return true;
  }

  /**
   * Handle incoming MIDI messages
   */
  private onMIDIMessage(event: MIDIMessageEvent): void {
    const [status, note, velocity] = event.data;

    // Check if it's a note on message (status byte 0x90-0x9F)
    const messageType = status & 0xf0;
    const channel = status & 0x0f;

    // Filter by configured channel (if not omni mode)
    if (this.config.channel >= 0 && channel !== this.config.channel) {
      return;
    }

    if (messageType === 0x90 && velocity > 0) {
      // Note On
      this.handleNoteOn(note, velocity);
    } else if (messageType === 0x80 || (messageType === 0x90 && velocity === 0)) {
      // Note Off
      this.handleNoteOff(note);
    }
  }

  /**
   * Handle note on event
   */
  private handleNoteOn(note: number, velocity: number): void {
    const callback = this.noteCallbacks.get(note);
    if (callback) {
      callback(velocity);
    }
  }

  /**
   * Handle note off event (not used for drums but included for completeness)
   */
  private handleNoteOff(note: number): void {
    // Drums typically don't need note off handling
  }

  /**
   * Register a callback for a specific MIDI note
   */
  registerNoteCallback(note: number, callback: (velocity: number) => void): void {
    this.noteCallbacks.set(note, callback);
  }

  /**
   * Unregister a note callback
   */
  unregisterNoteCallback(note: number): void {
    this.noteCallbacks.delete(note);
  }

  /**
   * Clear all note callbacks
   */
  clearNoteCallbacks(): void {
    this.noteCallbacks.clear();
  }

  /**
   * Send MIDI note (for MIDI output)
   */
  sendNote(note: number, velocity: number, duration: number = 100): void {
    if (!this.outputDevice) return;

    const channel = this.config.channel;
    const noteOn = [0x90 | channel, note, velocity];
    const noteOff = [0x80 | channel, note, 0];

    this.outputDevice.send(noteOn);

    // Schedule note off
    setTimeout(() => {
      this.outputDevice?.send(noteOff);
    }, duration);
  }

  /**
   * Handle device connection/disconnection
   */
  private onDeviceStateChange(event: MIDIConnectionEvent): void {
    const port = event.port;
    console.log(`MIDI device ${port.state}: ${port.name}`);

    // If current device was disconnected, clear it
    if (
      port.state === 'disconnected' &&
      this.inputDevice &&
      port.id === this.inputDevice.id
    ) {
      this.inputDevice = null;
      this.config.inputDevice = undefined;
    }

    if (
      port.state === 'disconnected' &&
      this.outputDevice &&
      port.id === this.outputDevice.id
    ) {
      this.outputDevice = null;
      this.config.outputDevice = undefined;
    }
  }

  /**
   * Update MIDI configuration
   */
  updateConfig(config: Partial<MIDIConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  getConfig(): MIDIConfig {
    return { ...this.config };
  }

  /**
   * Clean up MIDI resources
   */
  dispose(): void {
    if (this.inputDevice) {
      this.inputDevice.onmidimessage = null;
    }
    this.noteCallbacks.clear();
  }
}
