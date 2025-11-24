import { RecordingSession, RecordedNote } from '../types';
import lamejs from 'lamejs';

/**
 * Handles audio and performance recording
 * Supports WAV and MP3 export formats
 */
export class Recorder {
  private audioContext: AudioContext;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording: boolean = false;
  private startTime: number = 0;
  private recordedNotes: RecordedNote[] = [];
  private destination: MediaStreamAudioDestinationNode | null = null;

  constructor(audioContext: AudioContext) {
    this.audioContext = audioContext;
  }

  /**
   * Start recording audio and performance data
   */
  startRecording(sourceNode: AudioNode): void {
    if (this.isRecording) {
      console.warn('Recording already in progress');
      return;
    }

    // Create destination for recording
    this.destination = this.audioContext.createMediaStreamDestination();
    sourceNode.connect(this.destination);

    // Create MediaRecorder
    const stream = this.destination.stream;
    const options = { mimeType: 'audio/webm;codecs=opus' };

    try {
      this.mediaRecorder = new MediaRecorder(stream, options);
    } catch (e) {
      console.error('MediaRecorder not supported', e);
      return;
    }

    this.recordedChunks = [];
    this.recordedNotes = [];

    this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
      if (event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.start();
    this.startTime = this.audioContext.currentTime;
    this.isRecording = true;

    console.log('Recording started');
  }

  /**
   * Stop recording
   */
  async stopRecording(): Promise<RecordingSession> {
    if (!this.isRecording || !this.mediaRecorder) {
      throw new Error('No recording in progress');
    }

    return new Promise((resolve, reject) => {
      this.mediaRecorder!.onstop = async () => {
        const audioBlob = new Blob(this.recordedChunks, {
          type: 'audio/webm;codecs=opus',
        });

        const duration = this.audioContext.currentTime - this.startTime;

        const session: RecordingSession = {
          id: this.generateId(),
          name: `Recording ${new Date().toLocaleString()}`,
          startTime: new Date(Date.now() - duration * 1000),
          duration,
          data: this.recordedNotes,
          audioBlob,
        };

        this.isRecording = false;
        this.recordedChunks = [];
        this.recordedNotes = [];

        if (this.destination) {
          this.destination.disconnect();
          this.destination = null;
        }

        console.log('Recording stopped');
        resolve(session);
      };

      this.mediaRecorder!.stop();
    });
  }

  /**
   * Record a note event
   */
  recordNote(padId: string, velocity: number): void {
    if (!this.isRecording) return;

    const timestamp = this.audioContext.currentTime - this.startTime;
    this.recordedNotes.push({ timestamp, padId, velocity });
  }

  /**
   * Export recording as WAV format
   */
  async exportWAV(session: RecordingSession): Promise<Blob> {
    if (!session.audioBlob) {
      throw new Error('No audio data in session');
    }

    // Convert WebM to WAV
    const arrayBuffer = await session.audioBlob.arrayBuffer();
    const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

    return this.audioBufferToWav(audioBuffer);
  }

  /**
   * Export recording as MP3 format
   */
  async exportMP3(session: RecordingSession, bitrate: number = 128): Promise<Blob> {
    if (!session.audioBlob) {
      throw new Error('No audio data in session');
    }

    const arrayBuffer = await session.audioBlob.arrayBuffer();
    const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

    return this.audioBufferToMp3(audioBuffer, bitrate);
  }

  /**
   * Convert AudioBuffer to WAV Blob
   */
  private audioBufferToWav(buffer: AudioBuffer): Blob {
    const numberOfChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numberOfChannels * bytesPerSample;

    const data = new Float32Array(buffer.length * numberOfChannels);
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < buffer.length; i++) {
        data[i * numberOfChannels + channel] = channelData[i];
      }
    }

    const dataLength = data.length * bytesPerSample;
    const bufferLength = 44 + dataLength;
    const arrayBuffer = new ArrayBuffer(bufferLength);
    const view = new DataView(arrayBuffer);

    // WAV header
    this.writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    this.writeString(view, 8, 'WAVE');
    this.writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size
    view.setUint16(20, format, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    this.writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write PCM samples
    let offset = 44;
    for (let i = 0; i < data.length; i++) {
      const sample = Math.max(-1, Math.min(1, data[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }

  /**
   * Convert AudioBuffer to MP3 Blob
   */
  private audioBufferToMp3(buffer: AudioBuffer, bitrate: number): Blob {
    const channels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const mp3encoder = new lamejs.Mp3Encoder(channels, sampleRate, bitrate);
    const mp3Data: Int8Array[] = [];

    const sampleBlockSize = 1152;
    const leftChannel = buffer.getChannelData(0);
    const rightChannel = channels > 1 ? buffer.getChannelData(1) : leftChannel;

    for (let i = 0; i < buffer.length; i += sampleBlockSize) {
      const leftChunk = this.floatTo16BitPCM(
        leftChannel.subarray(i, i + sampleBlockSize)
      );
      const rightChunk = this.floatTo16BitPCM(
        rightChannel.subarray(i, i + sampleBlockSize)
      );

      const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk);
      if (mp3buf.length > 0) {
        mp3Data.push(mp3buf);
      }
    }

    const mp3buf = mp3encoder.flush();
    if (mp3buf.length > 0) {
      mp3Data.push(mp3buf);
    }

    return new Blob(mp3Data, { type: 'audio/mp3' });
  }

  /**
   * Convert float samples to 16-bit PCM
   */
  private floatTo16BitPCM(float32Array: Float32Array): Int16Array {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const sample = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    }
    return int16Array;
  }

  /**
   * Write string to DataView
   */
  private writeString(view: DataView, offset: number, string: string): void {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if currently recording
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }
}
