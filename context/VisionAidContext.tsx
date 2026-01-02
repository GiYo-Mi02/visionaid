import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { ttsService, ocrService, storageService } from "@/services";
import type { TTSState, OCRResult, SceneDescription } from "@/services";
import { Settings, ScanResult } from "@/types";

export type ScanMode =
  | "scene"
  | "text"
  | "brief"
  | "instant"
  | "document"
  | "describe";

interface VisionAidContextType {
  // Current scan mode
  mode: ScanMode;
  setMode: (mode: ScanMode) => void;

  // Scan history
  history: ScanResult[];
  addToHistory: (result: ScanResult) => void;
  clearHistory: () => void;
  removeFromHistory: (id: string) => void;

  // Current result
  currentResult: ScanResult | null;
  setCurrentResult: (result: ScanResult | null) => void;

  // Settings
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;

  // Processing state
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;

  // TTS State
  ttsState: TTSState;

  // TTS Actions
  speak: (text: string) => Promise<void>;
  stopSpeaking: () => Promise<void>;
  announceGuidance: (message: string) => Promise<void>;

  // OCR Actions
  recognizeText: (imageUri: string) => Promise<OCRResult>;
  describeScene: (imageUri: string) => Promise<SceneDescription>;

  // API Status
  isApiConfigured: boolean;
  configureApi: (apiKey: string) => void;

  // Initialization status
  isInitialized: boolean;
}

const defaultSettings: Settings = {
  voiceOutput: true,
  voicePersonality: "Default",
  speakingRate: 1.0,
  volume: 0.8,
  objectDetection: false,
  textLanguage: "en-US",
  flashlightAssist: true,
  highContrast: false,
  hapticFeedback: true,
};

const VisionAidContext = createContext<VisionAidContextType | undefined>(
  undefined
);

export function VisionAidProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ScanMode>("text");
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ttsState, setTtsState] = useState<TTSState>({
    isSpeaking: false,
    isPaused: false,
    currentText: null,
  });
  const [isApiConfigured, setIsApiConfigured] = useState(ocrService.isReady());
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize from storage on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        // Load saved settings
        const savedSettings = await storageService.loadSettings();
        setSettings(savedSettings);

        // Apply TTS settings
        ttsService.setDefaultOptions({
          rate: savedSettings.speakingRate,
          volume: savedSettings.volume,
          language: savedSettings.textLanguage,
        });

        // Load saved history
        const savedHistory = await storageService.loadHistory();
        setHistory(savedHistory);

        // Load API key if saved
        const savedApiKey = await storageService.loadApiKey();
        if (savedApiKey) {
          ocrService.configure(savedApiKey);
          setIsApiConfigured(true);
        }

        setIsInitialized(true);
      } catch (error) {
        console.error("Failed to initialize VisionAid:", error);
        setIsInitialized(true);
      }
    };

    initialize();
  }, []);

  // Subscribe to TTS state changes
  useEffect(() => {
    const unsubscribe = ttsService.subscribe((state) => {
      setTtsState(state);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (isInitialized) {
      storageService.saveSettings(settings);

      // Update TTS options
      ttsService.setDefaultOptions({
        rate: settings.speakingRate,
        volume: settings.volume,
        language: settings.textLanguage,
      });
    }
  }, [settings, isInitialized]);

  // Save history when it changes
  useEffect(() => {
    if (isInitialized) {
      storageService.saveHistory(history);
    }
  }, [history, isInitialized]);

  const addToHistory = useCallback((result: ScanResult) => {
    setHistory((prev) => [result, ...prev].slice(0, 100));
  }, []);

  const removeFromHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    storageService.clearHistory();
  }, []);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // TTS wrapper functions
  const speak = useCallback(
    async (text: string) => {
      if (settings.voiceOutput) {
        await ttsService.speak(text);
      }
    },
    [settings.voiceOutput]
  );

  const stopSpeaking = useCallback(async () => {
    await ttsService.stop();
  }, []);

  const announceGuidance = useCallback(
    async (message: string) => {
      if (settings.voiceOutput) {
        await ttsService.speakGuidance(message);
      }
    },
    [settings.voiceOutput]
  );

  // OCR wrapper functions
  const recognizeText = useCallback(async (imageUri: string) => {
    return ocrService.recognizeText(imageUri);
  }, []);

  const describeScene = useCallback(async (imageUri: string) => {
    return ocrService.describeScene(imageUri);
  }, []);

  // API configuration
  const configureApi = useCallback(async (apiKey: string) => {
    ocrService.configure(apiKey);
    setIsApiConfigured(ocrService.isReady());
    if (apiKey) {
      await storageService.saveApiKey(apiKey);
    }
  }, []);

  return (
    <VisionAidContext.Provider
      value={{
        mode,
        setMode,
        history,
        addToHistory,
        removeFromHistory,
        clearHistory,
        currentResult,
        setCurrentResult,
        settings,
        updateSettings,
        isProcessing,
        setIsProcessing,
        ttsState,
        speak,
        stopSpeaking,
        announceGuidance,
        recognizeText,
        describeScene,
        isApiConfigured,
        configureApi,
        isInitialized,
      }}
    >
      {children}
    </VisionAidContext.Provider>
  );
}

export function useVisionAid() {
  const context = useContext(VisionAidContext);
  if (context === undefined) {
    throw new Error("useVisionAid must be used within a VisionAidProvider");
  }
  return context;
}
