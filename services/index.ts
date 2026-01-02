/**
 * Services Index
 * Export all services from a single location
 */

export { ttsService, type TTSOptions, type TTSState } from "./TTSService";
export {
  ocrService,
  type TextBlock,
  type OCRResult,
  type SceneDescription,
  type GuidanceResult,
} from "./OCRService";
export {
  voiceRecordingService,
  type RecordingResult,
  type VoiceCommand,
  type RecordingState,
} from "./VoiceRecordingService";
export { storageService } from "./StorageService";
