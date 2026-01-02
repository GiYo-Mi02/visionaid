/**
 * Storage Service
 * Handles persistent storage for settings and history
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Settings, ScanResult } from "@/types";

const STORAGE_KEYS = {
  SETTINGS: "@visionaid_settings",
  HISTORY: "@visionaid_history",
  ONBOARDING_COMPLETE: "@visionaid_onboarding",
  API_KEY: "@visionaid_api_key",
};

const DEFAULT_SETTINGS: Settings = {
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

class StorageService {
  /**
   * Save settings to persistent storage
   */
  async saveSettings(settings: Settings): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error("Failed to save settings:", error);
      return false;
    }
  }

  /**
   * Load settings from persistent storage
   */
  async loadSettings(): Promise<Settings> {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (settingsJson) {
        const loaded = JSON.parse(settingsJson);
        // Merge with defaults to handle new settings added in updates
        return { ...DEFAULT_SETTINGS, ...loaded };
      }
      return DEFAULT_SETTINGS;
    } catch (error) {
      console.error("Failed to load settings:", error);
      return DEFAULT_SETTINGS;
    }
  }

  /**
   * Save scan history to persistent storage
   */
  async saveHistory(history: ScanResult[]): Promise<boolean> {
    try {
      // Only save the last 100 items to prevent storage bloat
      const trimmedHistory = history.slice(0, 100);
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmedHistory));
      return true;
    } catch (error) {
      console.error("Failed to save history:", error);
      return false;
    }
  }

  /**
   * Load scan history from persistent storage
   */
  async loadHistory(): Promise<ScanResult[]> {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      if (historyJson) {
        const history = JSON.parse(historyJson);
        // Convert date strings back to Date objects
        return history.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
      }
      return [];
    } catch (error) {
      console.error("Failed to load history:", error);
      return [];
    }
  }

  /**
   * Add a single result to history
   */
  async addToHistory(result: ScanResult): Promise<boolean> {
    try {
      const history = await this.loadHistory();
      const updatedHistory = [result, ...history].slice(0, 100);
      return this.saveHistory(updatedHistory);
    } catch (error) {
      console.error("Failed to add to history:", error);
      return false;
    }
  }

  /**
   * Remove a single item from history
   */
  async removeFromHistory(id: string): Promise<boolean> {
    try {
      const history = await this.loadHistory();
      const updatedHistory = history.filter((item) => item.id !== id);
      return this.saveHistory(updatedHistory);
    } catch (error) {
      console.error("Failed to remove from history:", error);
      return false;
    }
  }

  /**
   * Clear all history
   */
  async clearHistory(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
      return true;
    } catch (error) {
      console.error("Failed to clear history:", error);
      return false;
    }
  }

  /**
   * Check if onboarding has been completed
   */
  async isOnboardingComplete(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
      return value === "true";
    } catch (error) {
      return false;
    }
  }

  /**
   * Mark onboarding as complete
   */
  async setOnboardingComplete(): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, "true");
      return true;
    } catch (error) {
      console.error("Failed to set onboarding complete:", error);
      return false;
    }
  }

  /**
   * Save API key securely
   */
  async saveApiKey(key: string): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.API_KEY, key);
      return true;
    } catch (error) {
      console.error("Failed to save API key:", error);
      return false;
    }
  }

  /**
   * Load saved API key
   */
  async loadApiKey(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.API_KEY);
    } catch (error) {
      console.error("Failed to load API key:", error);
      return null;
    }
  }

  /**
   * Clear all app data
   */
  async clearAllData(): Promise<boolean> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      await AsyncStorage.multiRemove(keys);
      return true;
    } catch (error) {
      console.error("Failed to clear all data:", error);
      return false;
    }
  }

  /**
   * Get storage usage info
   */
  async getStorageInfo(): Promise<{ historyCount: number; settingsSize: number }> {
    try {
      const history = await this.loadHistory();
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return {
        historyCount: history.length,
        settingsSize: settingsJson ? settingsJson.length : 0,
      };
    } catch (error) {
      return { historyCount: 0, settingsSize: 0 };
    }
  }
}

// Export singleton instance
export const storageService = new StorageService();
export default storageService;
