import React, { createContext, useContext, useState, ReactNode } from "react";

export type ScanMode = "scene" | "text" | "brief" | "instant" | "document" | "describe";

export interface ScanResult {
  id: string;
  type: "text" | "scene";
  title: string;
  content: string;
  summary?: string;
  confidence: "high" | "medium" | "low";
  timestamp: Date;
  imageUri?: string;
}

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

interface VisionAidContextType {
  // Current scan mode
  mode: ScanMode;
  setMode: (mode: ScanMode) => void;
  
  // Scan history
  history: ScanResult[];
  addToHistory: (result: ScanResult) => void;
  clearHistory: () => void;
  
  // Current result
  currentResult: ScanResult | null;
  setCurrentResult: (result: ScanResult | null) => void;
  
  // Settings
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;
  
  // Processing state
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

const defaultSettings: Settings = {
  voiceOutput: true,
  voicePersonality: "Siri",
  speakingRate: 1.0,
  volume: 0.8,
  objectDetection: false,
  textLanguage: "en-US",
  flashlightAssist: true,
  highContrast: false,
  hapticFeedback: true,
};

const VisionAidContext = createContext<VisionAidContextType | undefined>(undefined);

export function VisionAidProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ScanMode>("text");
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isProcessing, setIsProcessing] = useState(false);

  const addToHistory = (result: ScanResult) => {
    setHistory((prev) => [result, ...prev]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <VisionAidContext.Provider
      value={{
        mode,
        setMode,
        history,
        addToHistory,
        clearHistory,
        currentResult,
        setCurrentResult,
        settings,
        updateSettings,
        isProcessing,
        setIsProcessing,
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
