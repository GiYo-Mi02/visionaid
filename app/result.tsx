import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  Play,
  Pause,
  VolumeX,
  Copy,
  Share2,
  Camera,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { Share } from "react-native";
import { useVisionAid } from "@/context/VisionAidContext";

type Tab = "summary" | "fulltext";

export default function ResultScreen() {
  const router = useRouter();
  const { currentResult, speak, stopSpeaking, ttsState } = useVisionAid();
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (currentResult && !ttsState.isSpeaking) {
      handleSpeak();
    }
  }, [activeTab]);

  const handleSpeak = async () => {
    if (!currentResult) return;
    const textToSpeak = activeTab === "summary" ? currentResult.summary || currentResult.content : currentResult.content;
    await speak(textToSpeak);
  };

  const handleCopy = async () => {
    if (!currentResult) return;
    const text = activeTab === "summary" ? currentResult.summary || currentResult.content : currentResult.content;
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleShare = async () => {
    if (!currentResult) return;
    const text = activeTab === "summary" ? currentResult.summary || currentResult.content : currentResult.content;
    try {
      await Share.share({
        message: text,
        title: currentResult.title,
      });
    } catch (error) {
      console.error("Share error:", error);
    }
  };

  if (!currentResult) {
    return (
      <LinearGradient colors={["#0A1628", "#0F1E33"]} className="flex-1">
        <SafeAreaView className="flex-1">
          <View className="flex-1 items-center justify-center px-6">
            <Camera size={48} color="#A0AEC0" />
            <Text className="text-white text-xl mt-4 mb-2" style={{ fontFamily: "SpaceMono" }}>
              No Result
            </Text>
            <Text className="text-[#A0AEC0] text-center mb-8">
              Start by capturing an image from the camera.
            </Text>
            <Pressable
              onPress={() => router.push("/camera?mode=text")}
              className="bg-[#00A8FF] rounded-lg px-6 py-3"
            >
              <Text className="text-white" style={{ fontFamily: "SpaceMono" }}>
                Go to Camera
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#0A1628", "#0F1E33", "#0A1628"]} className="flex-1">
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 16 }}>
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <Pressable onPress={() => router.back()} className="mr-4">
              <ChevronLeft size={28} color="white" />
            </Pressable>
            <View className="flex-1">
              <Text className="text-white text-lg" style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}>
                {currentResult.title}
              </Text>
              <Text className="text-[#A0AEC0] text-xs mt-1">
                {currentResult.type === "text" ? "OCR Result" : "Scene Analysis"}
              </Text>
            </View>
          </View>

          {/* Image Preview */}
          {currentResult.imageUri && (
            <View className="rounded-lg overflow-hidden mb-6 border border-[#243447]">
              <Image
                source={{ uri: currentResult.imageUri }}
                style={{ width: "100%", height: 200 }}
                resizeMode="cover"
              />
            </View>
          )}

          {/* Tabs */}
          <View className="flex-row gap-2 mb-6">
            <Pressable
              onPress={() => setActiveTab("summary")}
              className={`flex-1 py-3 rounded-lg ${
                activeTab === "summary" ? "bg-[#00A8FF]" : "bg-[#1A2332] border border-[#243447]"
              }`}
            >
              <Text
                className={activeTab === "summary" ? "text-white text-center" : "text-[#A0AEC0] text-center"}
                style={{ fontFamily: "SpaceMono" }}
              >
                Summary
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab("fulltext")}
              className={`flex-1 py-3 rounded-lg ${
                activeTab === "fulltext" ? "bg-[#00A8FF]" : "bg-[#1A2332] border border-[#243447]"
              }`}
            >
              <Text
                className={activeTab === "fulltext" ? "text-white text-center" : "text-[#A0AEC0] text-center"}
                style={{ fontFamily: "SpaceMono" }}
              >
                Full Text
              </Text>
            </Pressable>
          </View>

          {/* Content */}
          <View className="bg-[#1A2332] rounded-lg p-4 mb-6 border border-[#243447]">
            <Text className="text-[#A0AEC0] text-sm mb-3">
              {activeTab === "summary" ? "SUMMARY" : "FULL TEXT"}
            </Text>
            <Text className="text-white text-base leading-6">
              {activeTab === "summary" ? currentResult.summary || currentResult.content : currentResult.content}
            </Text>
          </View>

          {/* Metadata */}
          <View className="bg-[#1A2332] rounded-lg p-4 mb-6 border border-[#243447]">
            <View className="flex-row justify-between mb-3">
              <Text className="text-[#A0AEC0] text-sm">Confidence</Text>
              <View
                className={`px-3 py-1 rounded-full ${
                  currentResult.confidence === "high"
                    ? "bg-green-600/20"
                    : currentResult.confidence === "medium"
                      ? "bg-yellow-600/20"
                      : "bg-red-600/20"
                }`}
              >
                <Text
                  className={
                    currentResult.confidence === "high"
                      ? "text-green-400"
                      : currentResult.confidence === "medium"
                        ? "text-yellow-400"
                        : "text-red-400"
                  }
                >
                  {currentResult.confidence.toUpperCase()}
                </Text>
              </View>
            </View>
            {currentResult.processingTime && (
              <View className="flex-row justify-between">
                <Text className="text-[#A0AEC0] text-sm">Processing</Text>
                <Text className="text-white text-sm">{currentResult.processingTime}ms</Text>
              </View>
            )}
          </View>

          {/* Controls */}
          <View className="gap-3 mb-8">
            <Pressable
              onPress={() => {
                if (ttsState.isSpeaking) {
                  stopSpeaking();
                } else {
                  handleSpeak();
                }
              }}
              className="bg-[#00A8FF] rounded-lg py-4 flex-row items-center justify-center gap-2"
            >
              {ttsState.isSpeaking ? (
                <>
                  <Pause size={20} color="white" />
                  <Text className="text-white font-bold" style={{ fontFamily: "SpaceMono" }}>
                    Pause
                  </Text>
                </>
              ) : (
                <>
                  <Play size={20} color="white" />
                  <Text className="text-white font-bold" style={{ fontFamily: "SpaceMono" }}>
                    Play
                  </Text>
                </>
              )}
            </Pressable>

            <View className="flex-row gap-3">
              <Pressable
                onPress={handleCopy}
                className="flex-1 bg-[#1A2332] border border-[#243447] rounded-lg py-3 flex-row items-center justify-center gap-2"
              >
                <Copy size={18} color="#A0AEC0" />
                <Text className="text-[#A0AEC0]" style={{ fontFamily: "SpaceMono" }}>
                  Copy
                </Text>
              </Pressable>

              <Pressable
                onPress={handleShare}
                className="flex-1 bg-[#1A2332] border border-[#243447] rounded-lg py-3 flex-row items-center justify-center gap-2"
              >
                <Share2 size={18} color="#A0AEC0" />
                <Text className="text-[#A0AEC0]" style={{ fontFamily: "SpaceMono" }}>
                  Share
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
