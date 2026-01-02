/**
 * Voice Recording Service
 * Handles audio recording for voice commands
 */
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";

export interface RecordingResult {
  success: boolean;
  uri?: string;
  duration?: number;
  error?: string;
}

export interface VoiceCommand {
  command: string;
  confidence: number;
  action: "read_text" | "describe_scene" | "repeat" | "settings" | "help" | "stop" | "unknown";
}

export type RecordingState = "idle" | "recording" | "processing" | "error";

class VoiceRecordingService {
  private recording: Audio.Recording | null = null;
  private state: RecordingState = "idle";
  private listeners: Set<(state: RecordingState) => void> = new Set();

  constructor() {
    this.configureAudio();
  }

  private async configureAudio() {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error("Failed to configure audio:", error);
    }
  }

  /**
   * Subscribe to recording state changes
   */
  subscribe(listener: (state: RecordingState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private setState(state: RecordingState) {
    this.state = state;
    this.notifyListeners();
  }

  /**
   * Get current recording state
   */
  getState(): RecordingState {
    return this.state;
  }

  /**
   * Request microphone permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      return status === "granted";
    } catch (error) {
      console.error("Failed to request audio permissions:", error);
      return false;
    }
  }

  /**
   * Check if microphone permissions are granted
   */
  async hasPermissions(): Promise<boolean> {
    try {
      const { status } = await Audio.getPermissionsAsync();
      return status === "granted";
    } catch (error) {
      return false;
    }
  }

  /**
   * Start recording audio
   */
  async startRecording(): Promise<boolean> {
    try {
      // Check permissions
      const hasPermission = await this.hasPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          this.setState("error");
          return false;
        }
      }

      // Stop any existing recording
      if (this.recording) {
        await this.stopRecording();
      }

      // Configure for voice recording
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Create and start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      this.setState("recording");
      return true;
    } catch (error) {
      console.error("Failed to start recording:", error);
      this.setState("error");
      return false;
    }
  }

  /**
   * Stop recording and return the audio file URI
   */
  async stopRecording(): Promise<RecordingResult> {
    if (!this.recording) {
      return { success: false, error: "No active recording" };
    }

    try {
      this.setState("processing");

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      const status = await this.recording.getStatusAsync();

      this.recording = null;
      this.setState("idle");

      // Reset audio mode for playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      if (uri) {
        return {
          success: true,
          uri,
          duration: status.durationMillis,
        };
      }

      return { success: false, error: "No recording URI available" };
    } catch (error) {
      this.recording = null;
      this.setState("error");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to stop recording",
      };
    }
  }

  /**
   * Cancel current recording without saving
   */
  async cancelRecording(): Promise<void> {
    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
      } catch (error) {
        // Ignore errors during cancellation
      }
      this.recording = null;
    }
    this.setState("idle");
  }

  /**
   * Parse voice command from text (would normally use speech-to-text API)
   * This is a simple pattern matching implementation
   */
  parseVoiceCommand(transcription: string): VoiceCommand {
    const text = transcription.toLowerCase().trim();

    // Read text commands
    if (
      text.includes("read") ||
      text.includes("scan text") ||
      text.includes("what does it say") ||
      text.includes("recognize")
    ) {
      return { command: text, confidence: 0.9, action: "read_text" };
    }

    // Describe scene commands
    if (
      text.includes("describe") ||
      text.includes("what do you see") ||
      text.includes("what's around") ||
      text.includes("scene") ||
      text.includes("look")
    ) {
      return { command: text, confidence: 0.9, action: "describe_scene" };
    }

    // Repeat commands
    if (
      text.includes("repeat") ||
      text.includes("again") ||
      text.includes("say that again") ||
      text.includes("one more time")
    ) {
      return { command: text, confidence: 0.9, action: "repeat" };
    }

    // Settings commands
    if (
      text.includes("settings") ||
      text.includes("preferences") ||
      text.includes("options")
    ) {
      return { command: text, confidence: 0.9, action: "settings" };
    }

    // Help commands
    if (
      text.includes("help") ||
      text.includes("what can you do") ||
      text.includes("commands")
    ) {
      return { command: text, confidence: 0.9, action: "help" };
    }

    // Stop commands
    if (
      text.includes("stop") ||
      text.includes("quiet") ||
      text.includes("silence") ||
      text.includes("cancel")
    ) {
      return { command: text, confidence: 0.9, action: "stop" };
    }

    return { command: text, confidence: 0.3, action: "unknown" };
  }

  /**
   * Get help text for available voice commands
   */
  getVoiceCommandHelp(): string {
    return `Available voice commands:
- "Read text" or "Scan text" - Capture and read text from camera
- "Describe scene" or "What do you see" - Describe the current scene
- "Repeat" or "Say that again" - Repeat the last result
- "Settings" - Open settings
- "Help" - List available commands
- "Stop" - Stop speaking`;
  }

  /**
   * Delete a recorded audio file
   */
  async deleteRecording(uri: string): Promise<boolean> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(uri);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to delete recording:", error);
      return false;
    }
  }
}

// Export singleton instance
export const voiceRecordingService = new VoiceRecordingService();
export default voiceRecordingService;
