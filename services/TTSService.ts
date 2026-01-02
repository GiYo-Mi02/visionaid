/**
 * Text-to-Speech Service
 * Provides voice output functionality for visually impaired users
 */
import * as Speech from "expo-speech";
import { Platform } from "react-native";

export interface TTSOptions {
  language?: string;
  pitch?: number;
  rate?: number;
  volume?: number;
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (error: Error) => void;
}

export interface TTSState {
  isSpeaking: boolean;
  isPaused: boolean;
  currentText: string | null;
}

class TTSService {
  private state: TTSState = {
    isSpeaking: false,
    isPaused: false,
    currentText: null,
  };
  
  private defaultOptions: TTSOptions = {
    language: "en-US",
    pitch: 1.0,
    rate: 1.0,
    volume: 1.0,
  };

  private listeners: Set<(state: TTSState) => void> = new Set();

  /**
   * Subscribe to TTS state changes
   */
  subscribe(listener: (state: TTSState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private updateState(updates: Partial<TTSState>) {
    this.state = { ...this.state, ...updates };
    this.notifyListeners();
  }

  /**
   * Set default TTS options
   */
  setDefaultOptions(options: Partial<TTSOptions>) {
    this.defaultOptions = { ...this.defaultOptions, ...options };
  }

  /**
   * Speak text with optional settings
   */
  async speak(text: string, options?: TTSOptions): Promise<void> {
    // Web platform doesn't support expo-speech, use Web Speech API or skip
    if (Platform.OS === "web") {
      console.log("TTS not supported on web:", text);
      return Promise.resolve();
    }

    // Stop any current speech first
    await this.stop();

    const mergedOptions = { ...this.defaultOptions, ...options };
    
    this.updateState({
      isSpeaking: true,
      isPaused: false,
      currentText: text,
    });

    return new Promise((resolve, reject) => {
      Speech.speak(text, {
        language: mergedOptions.language,
        pitch: mergedOptions.pitch,
        rate: mergedOptions.rate,
        volume: mergedOptions.volume,
        onStart: () => {
          mergedOptions.onStart?.();
        },
        onDone: () => {
          this.updateState({
            isSpeaking: false,
            isPaused: false,
            currentText: null,
          });
          mergedOptions.onDone?.();
          resolve();
        },
        onStopped: () => {
          this.updateState({
            isSpeaking: false,
            isPaused: false,
            currentText: null,
          });
          mergedOptions.onStopped?.();
          resolve();
        },
        onError: (error) => {
          this.updateState({
            isSpeaking: false,
            isPaused: false,
            currentText: null,
          });
          mergedOptions.onError?.(new Error(String(error)));
          reject(error);
        },
      });
    });
  }

  /**
   * Speak text in chunks for better pacing (useful for long text)
   */
  async speakChunked(text: string, options?: TTSOptions): Promise<void> {
    // Split text into sentences
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => sentence.trim().length > 0);

    for (const sentence of sentences) {
      if (!this.state.isSpeaking && this.state.currentText !== text) {
        // Speech was stopped externally
        break;
      }
      await this.speak(sentence, options);
      // Small pause between sentences
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  /**
   * Stop current speech
   */
  async stop(): Promise<void> {
    if (Platform.OS === "web") {
      this.updateState({
        isSpeaking: false,
        isPaused: false,
        currentText: null,
      });
      return;
    }
    await Speech.stop();
    this.updateState({
      isSpeaking: false,
      isPaused: false,
      currentText: null,
    });
  }

  /**
   * Pause current speech (iOS only)
   */
  async pause(): Promise<void> {
    if (Platform.OS === "web") return;
    await Speech.pause();
    this.updateState({ isPaused: true });
  }

  /**
   * Resume paused speech (iOS only)
   */
  async resume(): Promise<void> {
    if (Platform.OS === "web") return;
    await Speech.resume();
    this.updateState({ isPaused: false });
  }

  /**
   * Check if currently speaking
   */
  async isSpeaking(): Promise<boolean> {
    if (Platform.OS === "web") return false;
    return Speech.isSpeakingAsync();
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<Speech.Voice[]> {
    return Speech.getAvailableVoicesAsync();
  }

  /**
   * Get current state
   */
  getState(): TTSState {
    return { ...this.state };
  }

  /**
   * Quick announcement (stops current speech and speaks immediately)
   */
  async announce(text: string, options?: TTSOptions): Promise<void> {
    await this.stop();
    await this.speak(text, { ...options, rate: (options?.rate ?? 1.0) * 1.1 });
  }

  /**
   * Speak guidance cues (for camera alignment, etc.)
   */
  async speakGuidance(cue: string): Promise<void> {
    await this.announce(cue, { rate: 1.2 });
  }
}

// Export singleton instance
export const ttsService = new TTSService();
export default ttsService;
