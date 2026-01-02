import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  FileText,
  Image as ImageIcon,
  Mic,
  MicOff,
  Settings,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import { useVisionAid } from "@/context/VisionAidContext";
import { voiceRecordingService } from "@/services";

export default function HomeScreen() {
  const router = useRouter();
  const {
    speak,
    stopSpeaking,
    ttsState,
    isApiConfigured,
    isInitialized,
  } = useVisionAid();
  const [isRecording, setIsRecording] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Ready");

  useEffect(() => {
    if (isInitialized && isApiConfigured) {
      speak("Welcome to VisionAid. Say a command or press the microphone button.");
    }
  }, [isInitialized, isApiConfigured]);

  const handleVoicePress = async () => {
    if (isRecording) {
      setIsRecording(false);
      setStatusMessage("Processing...");
      try {
        await voiceRecordingService.stopRecording();
        // For now, just navigate to camera since voice parsing requires speech-to-text
        // In a real app, you'd integrate with a speech-to-text API
        router.push("/camera?mode=text");
      } catch (error) {
        setStatusMessage("Error processing voice");
        speak("An error occurred. Please try again.");
      }
    } else {
      setIsRecording(true);
      setStatusMessage("Listening...");
      try {
        await voiceRecordingService.startRecording();
      } catch (error) {
        setIsRecording(false);
        setStatusMessage("Permission denied");
        speak("Microphone permission denied");
      }
    }
  };

  return (
    <LinearGradient
      colors={["#0A1628", "#0F1E33", "#0A1628"]}
      className="flex-1"
    >
      <SafeAreaView className="flex-1">
        <View className="flex-1 px-6 py-4">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-12">
            <Text
              className="text-white text-2xl tracking-widest"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              VISIONAID
            </Text>
            <Pressable
              onPress={() => router.push("/settings")}
              className="w-12 h-12 rounded-full bg-[#1A2332] items-center justify-center"
            >
              <Settings size={24} color="#A0AEC0" />
            </Pressable>
          </View>

          {/* Status */}
          {!isApiConfigured && (
            <View className="bg-yellow-900/50 border border-yellow-600 rounded-lg p-4 mb-6">
              <Text className="text-yellow-200 text-sm">
                Demo Mode: Add Google Cloud Vision API key in settings for full features.
              </Text>
            </View>
          )}

          {/* Main Actions */}
          <View className="flex-1 justify-center gap-4">
            <Pressable
              onPress={() => router.push("/camera?mode=text")}
              className="bg-[#1A2332] border border-[#243447] rounded-2xl p-6 active:opacity-70"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 rounded-xl bg-[#00A8FF] items-center justify-center">
                  <FileText size={28} color="white" />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-white text-lg"
                    style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
                  >
                    Read Text
                  </Text>
                  <Text className="text-[#A0AEC0] text-sm mt-1">
                    OCR scan and audio output
                  </Text>
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push("/camera?mode=scene")}
              className="bg-[#1A2332] border border-[#243447] rounded-2xl p-6 active:opacity-70"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 rounded-xl bg-[#00A8FF] items-center justify-center">
                  <ImageIcon size={28} color="white" />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-white text-lg"
                    style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
                  >
                    Describe Scene
                  </Text>
                  <Text className="text-[#A0AEC0] text-sm mt-1">
                    Scene analysis and narration
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Voice Button */}
          <View className="items-center gap-4 mb-6">
            <Pressable
              onPress={handleVoicePress}
              className={`w-20 h-20 rounded-full items-center justify-center border-4 ${
                isRecording
                  ? "bg-red-500 border-red-600"
                  : "bg-[#00A8FF] border-[#00A8FF]"
              }`}
            >
              {isRecording ? (
                <MicOff size={32} color="white" />
              ) : (
                <Mic size={32} color="white" />
              )}
            </Pressable>
            <Text
              className={`text-center text-sm ${
                isRecording ? "text-red-400" : "text-[#A0AEC0]"
              }`}
            >
              {statusMessage}
            </Text>
          </View>

          {/* Currently Speaking */}
          {ttsState.isSpeaking && (
            <View className="bg-[#1A2332] border border-[#243447] rounded-lg p-4">
              <View className="flex-row items-center gap-3">
                <View className="flex-1">
                  <Text className="text-white text-sm mb-2">Now reading:</Text>
                  <Text
                    className="text-[#A0AEC0] text-xs"
                    numberOfLines={2}
                  >
                    {ttsState.currentText}
                  </Text>
                </View>
                <Pressable
                  onPress={stopSpeaking}
                  className="px-4 py-2 rounded-full bg-red-600"
                >
                  <Text className="text-white text-xs font-bold">Stop</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
