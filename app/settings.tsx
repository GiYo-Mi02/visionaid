import {
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  Alert,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  Volume2,
  Speaker,
  Languages,
  Key,
  Trash2,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { useVisionAid } from "@/context/VisionAidContext";
import { ttsService } from "@/services";

export default function SettingsScreen() {
  const router = useRouter();
  const {
    settings,
    updateSettings,
    speak,
    configureApi,
    isApiConfigured,
  } = useVisionAid();
  const [apiKey, setApiKey] = useState("");

  const handleTestVoice = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await speak("This is a test of the voice output. You can adjust the speaking rate and volume in settings.");
  };

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      Alert.alert("Error", "Please enter an API key");
      return;
    }
    configureApi(apiKey);
    setApiKey("");
    Alert.alert("Success", "API key saved");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleClearHistory = () => {
    Alert.alert("Confirm", "Clear all scan history?", [
      { text: "Cancel" },
      {
        text: "Clear",
        onPress: () => {
          updateSettings({});
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={["#0A1628", "#0F1E33", "#0A1628"]} className="flex-1">
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 16 }}>
          {/* Header */}
          <View className="flex-row items-center mb-8">
            <Pressable onPress={() => router.back()} className="mr-4">
              <ChevronLeft size={28} color="white" />
            </Pressable>
            <Text className="text-white text-2xl" style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}>
              Settings
            </Text>
          </View>

          {/* API Configuration */}
          <View className="bg-[#1A2332] rounded-lg p-4 mb-6 border border-[#243447]">
            <View className="flex-row items-center gap-2 mb-3">
              <Key size={20} color="#00A8FF" />
              <Text className="text-white font-bold" style={{ fontFamily: "SpaceMono" }}>
                API Configuration
              </Text>
              <View
                className={`ml-auto px-3 py-1 rounded-full ${
                  isApiConfigured ? "bg-green-600/20" : "bg-yellow-600/20"
                }`}
              >
                <Text className={isApiConfigured ? "text-green-400 text-xs" : "text-yellow-400 text-xs"}>
                  {isApiConfigured ? "LIVE" : "DEMO MODE"}
                </Text>
              </View>
            </View>

            <TextInput
              placeholder="Enter Google Cloud Vision API Key"
              placeholderTextColor="#A0AEC0"
              value={apiKey}
              onChangeText={setApiKey}
              className="bg-[#0A1628] text-white rounded-lg p-3 border border-[#243447] mb-3"
              secureTextEntry
            />

            <View className="flex-row gap-2">
              <Pressable
                onPress={handleSaveApiKey}
                className="flex-1 bg-[#00A8FF] rounded-lg py-2"
              >
                <Text className="text-white text-center font-bold" style={{ fontFamily: "SpaceMono" }}>
                  Save
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  Linking.openURL(
                    "https://console.cloud.google.com/apis/credentials"
                  )
                }
                className="flex-1 bg-[#1A2332] border border-[#243447] rounded-lg py-2"
              >
                <Text className="text-[#A0AEC0] text-center" style={{ fontFamily: "SpaceMono", fontSize: 12 }}>
                  Get Key
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Voice Settings */}
          <Text className="text-[#A0AEC0] text-xs tracking-widest mb-3">VOICE OUTPUT</Text>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-4 border border-[#243447] flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <Speaker size={20} color="#A0AEC0" />
              <Text className="text-white">Voice Output</Text>
            </View>
            <Switch
              value={settings.voiceOutput}
              onValueChange={(value) => updateSettings({ voiceOutput: value })}
            />
          </View>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-4 border border-[#243447]">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-2">
                <Volume2 size={20} color="#A0AEC0" />
                <Text className="text-white">Speaking Rate: {settings.speakingRate.toFixed(1)}x</Text>
              </View>
            </View>
            <View className="flex-row items-center gap-3">
              <Pressable
                onPress={() =>
                  updateSettings({
                    speakingRate: Math.max(0.5, settings.speakingRate - 0.1),
                  })
                }
                className="bg-[#0A1628] rounded-lg w-12 h-12 items-center justify-center"
              >
                <Text className="text-white text-xl">−</Text>
              </Pressable>
              <View className="flex-1 h-1 bg-[#243447] rounded-full" />
              <Pressable
                onPress={() =>
                  updateSettings({
                    speakingRate: Math.min(2, settings.speakingRate + 0.1),
                  })
                }
                className="bg-[#0A1628] rounded-lg w-12 h-12 items-center justify-center"
              >
                <Text className="text-white text-xl">+</Text>
              </Pressable>
            </View>
          </View>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-4 border border-[#243447]">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-2">
                <Volume2 size={20} color="#A0AEC0" />
                <Text className="text-white">Volume: {Math.round(settings.volume * 100)}%</Text>
              </View>
            </View>
            <View className="flex-row items-center gap-3">
              <Pressable
                onPress={() =>
                  updateSettings({
                    volume: Math.max(0.1, settings.volume - 0.1),
                  })
                }
                className="bg-[#0A1628] rounded-lg w-12 h-12 items-center justify-center"
              >
                <Text className="text-white text-xl">−</Text>
              </Pressable>
              <View className="flex-1 h-1 bg-[#243447] rounded-full" />
              <Pressable
                onPress={() =>
                  updateSettings({
                    volume: Math.min(1, settings.volume + 0.1),
                  })
                }
                className="bg-[#0A1628] rounded-lg w-12 h-12 items-center justify-center"
              >
                <Text className="text-white text-xl">+</Text>
              </Pressable>
            </View>
          </View>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-6 border border-[#243447]">
            <View className="flex-row items-center gap-3 mb-3">
              <Languages size={20} color="#A0AEC0" />
              <Text className="text-white flex-1">Language: {settings.textLanguage}</Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {["en-US", "es-ES", "fr-FR", "de-DE", "it-IT", "pt-BR", "ja-JP"].map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => updateSettings({ textLanguage: lang })}
                  className={`px-3 py-2 rounded-full ${
                    settings.textLanguage === lang ? "bg-[#00A8FF]" : "bg-[#0A1628] border border-[#243447]"
                  }`}
                >
                  <Text
                    className={settings.textLanguage === lang ? "text-white text-xs" : "text-[#A0AEC0] text-xs"}
                  >
                    {lang.split("-")[0].toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Test Button */}
          <Pressable
            onPress={handleTestVoice}
            className="bg-[#00A8FF] rounded-lg py-3 mb-6"
          >
            <Text className="text-white text-center font-bold" style={{ fontFamily: "SpaceMono" }}>
              Test Voice
            </Text>
          </Pressable>

          {/* Accessibility */}
          <Text className="text-[#A0AEC0] text-xs tracking-widest mb-3">ACCESSIBILITY</Text>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-4 border border-[#243447] flex-row items-center justify-between">
            <Text className="text-white">Haptic Feedback</Text>
            <Switch
              value={settings.hapticFeedback}
              onValueChange={(value) => updateSettings({ hapticFeedback: value })}
            />
          </View>

          <View className="bg-[#1A2332] rounded-lg p-4 mb-6 border border-[#243447] flex-row items-center justify-between">
            <Text className="text-white">High Contrast</Text>
            <Switch
              value={settings.highContrast}
              onValueChange={(value) => updateSettings({ highContrast: value })}
            />
          </View>

          {/* Danger Zone */}
          <Pressable
            onPress={handleClearHistory}
            className="bg-red-600/20 border border-red-600 rounded-lg p-4 flex-row items-center gap-3"
          >
            <Trash2 size={20} color="#EF4444" />
            <Text className="text-red-400" style={{ fontFamily: "SpaceMono" }}>
              Clear All Data
            </Text>
          </Pressable>

          <View className="mt-8 pt-4 border-t border-[#243447]">
            <Text className="text-[#A0AEC0] text-xs text-center">VisionAid v1.0</Text>
            <Text className="text-[#4A5568] text-xs text-center mt-2">
              Your privacy is important to us. All data is stored locally.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
