/**
 * Shared Type Definitions
 * Types used across context and services to avoid circular imports
 */

export interface Settings {
  voiceOutput: boolean;
  voicePersonality: string;
  speakingRate: number;
  volume: number;
  objectDetection: boolean;
  textLanguage: string;
  flashlightAssist: boolean;
  highContrast: boolean;
  hapticFeedback: boolean;
}

export interface ScanResult {
  id: string;
  type: "text" | "scene";
  title: string;
  content: string;
  summary?: string;
  confidence: "high" | "medium" | "low";
  timestamp: Date;
  imageUri?: string;
  processingTime?: number;
}
