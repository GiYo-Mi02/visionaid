import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  Home,
  Share2,
  Copy,
  Bookmark,
  Play,
  SkipBack,
  SkipForward,
  Sliders,
  CheckCircle,
  Camera,
  FileText,
  Clock,
  Settings,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInUp,
} from "react-native-reanimated";
import { useState } from "react";
import * as Haptics from "expo-haptics";

type Tab = "summary" | "fulltext";

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

function TabButton({ label, isActive, onPress }: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 py-4 items-center rounded-xl ${
        isActive ? "bg-[#1A2332]" : ""
      }`}
      accessibilityLabel={label}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <Text
        className={`text-base ${isActive ? "text-white" : "text-[#4A5568]"}`}
        style={{ fontFamily: "SpaceMono" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

function ActionButton({ icon, label, onPress }: ActionButtonProps) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      className="flex-1 bg-[#1A2332] rounded-2xl py-5 items-center border border-[#243447] active:opacity-80"
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      {icon}
      <Text className="text-white text-sm mt-2" style={{ fontFamily: "SpaceMono" }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.5);

  const isSceneResult = params.type === "scene";

  // Sample data based on design screens
  const documentResult = {
    summary: `The document appears to be a utility bill from Electric Co.

The total due is $145.50 by October 15th.

Your account number is 1234-5678-90. Please pay via the online portal or mail a check.`,
    fullText: `ELECTRIC CO.
Account Statement

Account Number: 1234-5678-90
Service Address: 123 Main Street
Statement Date: September 15, 2024

Previous Balance: $0.00
Current Charges: $145.50
Total Amount Due: $145.50
Due Date: October 15, 2024

Usage Summary:
- Electricity: 850 kWh
- Rate: $0.15/kWh
- Base Charge: $18.00

Payment Options:
1. Online: www.electricco.com/pay
2. Phone: 1-800-123-4567
3. Mail: Check to PO Box 1234

Thank you for your business!`,
    confidence: "high",
  };

  const sceneResult = {
    description: `A busy coffee shop counter. A barista in a green apron is handing a white cup to a customer wearing a red jacket. There are pastries in a glass case to the left.`,
    confidence: "high",
    capturedTime: "2m ago",
  };

  const handleCopyText = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // In real app: Clipboard.setStringAsync(...)
  };

  const handleShare = () => {
    Haptics.selectionAsync();
    // In real app: Share.share(...)
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // In real app: Save to history
  };

  return (
    <LinearGradient
      colors={["#0A1628", "#0F1E33", "#0A1628"]}
      className="flex-1"
    >
      <SafeAreaView className="flex-1">
        {/* Header */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(500)}
          className="flex-row items-center justify-between px-6 pt-4 pb-4"
        >
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center"
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ChevronLeft size={28} color="white" />
          </Pressable>

          <Text
            className="text-white text-lg"
            style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
          >
            {isSceneResult ? "Scene Description" : "Scan Result"}
          </Text>

          <Pressable
            onPress={() => router.push("/home")}
            className="w-10 h-10 items-center justify-center"
            accessibilityLabel="Go home"
            accessibilityRole="button"
          >
            {isSceneResult ? (
              <Camera size={24} color="#A0AEC0" />
            ) : (
              <Home size={24} color="#A0AEC0" />
            )}
          </Pressable>
        </Animated.View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {isSceneResult ? (
            // Scene Description Result
            <Animated.View
              entering={FadeIn.delay(300).duration(500)}
              className="px-6"
            >
              {/* Image Preview */}
              <View className="rounded-2xl overflow-hidden mb-6 border border-[#243447]">
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
                  }}
                  className="w-full h-56"
                  resizeMode="cover"
                />
                <View className="absolute bottom-3 right-3 bg-[#1A2332]/90 px-3 py-1 rounded-full flex-row items-center gap-2">
                  <Camera size={14} color="#00A8FF" />
                  <Text className="text-[#A0AEC0] text-xs">
                    Captured {sceneResult.capturedTime}
                  </Text>
                </View>
              </View>

              {/* Analysis Result */}
              <View className="flex-row items-center gap-2 mb-4">
                <Text className="text-[#00A8FF] text-sm tracking-wider" style={{ fontFamily: "SpaceMono" }}>
                  ANALYSIS RESULT
                </Text>
                <Text className="text-[#4A5568] text-sm">High Confidence</Text>
              </View>

              <View className="bg-[#1A2332] rounded-2xl p-6 border border-[#243447] mb-6">
                <Text className="text-white text-xl leading-8" style={{ fontFamily: "SpaceMono" }}>
                  {sceneResult.description}
                </Text>
              </View>
            </Animated.View>
          ) : (
            // Document/Text Result
            <Animated.View entering={FadeIn.delay(300).duration(500)} className="px-6">
              {/* Tab Selector */}
              <View className="flex-row bg-[#0F1E33] rounded-xl p-1 mb-4 border border-[#243447]">
                <TabButton
                  label="Summary"
                  isActive={activeTab === "summary"}
                  onPress={() => setActiveTab("summary")}
                />
                <TabButton
                  label="Full Text"
                  isActive={activeTab === "fulltext"}
                  onPress={() => setActiveTab("fulltext")}
                />
              </View>

              {/* Confidence Badge */}
              <View className="flex-row items-center gap-2 mb-4">
                <CheckCircle size={18} color="#22C55E" />
                <Text className="text-[#22C55E] text-sm">
                  Text Detected with High Accuracy
                </Text>
              </View>

              {/* Content Card */}
              <Animated.View
                entering={SlideInUp.delay(400).duration(500)}
                className="bg-[#1A2332] rounded-2xl p-6 border border-[#243447] mb-6"
                style={{
                  shadowColor: "#00A8FF",
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.1,
                  shadowRadius: 20,
                }}
              >
                <Text className="text-white text-lg leading-7">
                  {activeTab === "summary" ? (
                    <>
                      The document appears to be a{" "}
                      <Text className="text-[#00A8FF]">utility bill</Text> from Electric Co.
                      {"\n\n"}
                      The total due is{" "}
                      <Text className="text-[#00A8FF]">$145.50</Text> by October 15th.
                      {"\n\n"}
                      Your account number is{" "}
                      <Text className="bg-[#0F1E33] px-1 rounded font-mono">
                        1234-5678-90
                      </Text>
                      . Please pay via the online portal or mail a check.
                    </>
                  ) : (
                    documentResult.fullText
                  )}
                </Text>
              </Animated.View>
            </Animated.View>
          )}

          {/* Action Buttons */}
          <Animated.View
            entering={FadeInUp.delay(500).duration(500)}
            className="flex-row gap-3 px-6 mb-6"
          >
            {isSceneResult ? (
              <>
                <ActionButton
                  icon={<Share2 size={22} color="#00A8FF" />}
                  label="Share"
                  onPress={handleShare}
                />
                <ActionButton
                  icon={<Copy size={22} color="#00A8FF" />}
                  label="Copy Text"
                  onPress={handleCopyText}
                />
                <ActionButton
                  icon={<Bookmark size={22} color="#00A8FF" />}
                  label="Save"
                  onPress={handleSave}
                />
              </>
            ) : (
              <>
                <ActionButton
                  icon={<Copy size={22} color="white" />}
                  label="Copy Text"
                  onPress={handleCopyText}
                />
                <ActionButton
                  icon={<Share2 size={22} color="white" />}
                  label="Share"
                  onPress={handleShare}
                />
              </>
            )}
          </Animated.View>

          {/* AI Disclaimer */}
          {isSceneResult && (
            <Animated.View
              entering={FadeIn.delay(600).duration(500)}
              className="px-6 mb-6"
            >
              <Text className="text-[#4A5568] text-center text-sm">
                AI results may vary. Please verify important details before taking action.
              </Text>
            </Animated.View>
          )}
        </ScrollView>

        {/* Audio Player */}
        <Animated.View
          entering={SlideInUp.delay(600).duration(500)}
          className="px-6 pb-6"
        >
          <View className="bg-[#1A2332] rounded-2xl p-4 border border-[#243447]">
            {/* Player Header */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-lg bg-[#00A8FF]/20 items-center justify-center">
                  <FileText size={20} color="#00A8FF" />
                </View>
                <View>
                  <Text className="text-white text-sm" style={{ fontFamily: "SpaceMono" }}>
                    Reading Summary
                  </Text>
                  <Text className="text-[#4A5568] text-xs">Voice Assistant</Text>
                </View>
              </View>
              <Pressable
                className="w-9 h-9 rounded-full bg-[#0F1E33] items-center justify-center"
                accessibilityLabel="Audio settings"
              >
                <Sliders size={18} color="#A0AEC0" />
              </Pressable>
            </View>

            {/* Progress Bar */}
            <View className="flex-row items-center gap-3 mb-4">
              <Text className="text-[#4A5568] text-xs w-10">1:17</Text>
              <View className="flex-1 h-1 bg-[#0F1E33] rounded-full">
                <View
                  className="h-1 bg-[#00A8FF] rounded-full"
                  style={{ width: `${progress * 100}%` }}
                />
              </View>
              <Text className="text-[#4A5568] text-xs w-10 text-right">2:23</Text>
            </View>

            {/* Controls */}
            <View className="flex-row items-center justify-center gap-4">
              <Text className="text-[#00A8FF] text-sm" style={{ fontFamily: "SpaceMono" }}>
                1x
              </Text>
              <Pressable
                className="w-12 h-12 rounded-full items-center justify-center"
                accessibilityLabel="Skip back 10 seconds"
              >
                <SkipBack size={24} color="#00A8FF" />
              </Pressable>
              <Pressable
                onPress={() => setIsPlaying(!isPlaying)}
                className="w-16 h-16 rounded-2xl bg-[#00A8FF] items-center justify-center"
                accessibilityLabel={isPlaying ? "Pause" : "Play"}
              >
                <Play size={28} color="white" fill={isPlaying ? "white" : "transparent"} />
              </Pressable>
              <Pressable
                className="w-12 h-12 rounded-full items-center justify-center"
                accessibilityLabel="Skip forward 10 seconds"
              >
                <SkipForward size={24} color="#00A8FF" />
              </Pressable>
              <View className="w-8" />
            </View>
          </View>
        </Animated.View>

        {/* Bottom Navigation (for scene result) */}
        {isSceneResult && (
          <Animated.View
            entering={FadeInUp.delay(700).duration(500)}
            className="flex-row items-center justify-around py-4 border-t border-[#243447]"
          >
            <Pressable
              onPress={() => router.push("/home")}
              className="items-center py-2 px-4"
              accessibilityLabel="Home"
            >
              <Home size={24} color="#4A5568" />
              <Text className="text-[#4A5568] text-xs mt-1">Home</Text>
            </Pressable>
            <Pressable className="items-center py-2 px-4" accessibilityLabel="Results">
              <View className="relative">
                <View className="w-2 h-2 rounded-full bg-[#00A8FF] absolute -top-1 left-1/2 -translate-x-1" />
                <View className="w-6 h-6 rounded-full border-2 border-[#00A8FF] items-center justify-center">
                  <View className="w-2 h-2 rounded-full bg-[#00A8FF]" />
                </View>
              </View>
              <Text className="text-white text-xs mt-1">Results</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/history")}
              className="items-center py-2 px-4"
              accessibilityLabel="History"
            >
              <Clock size={24} color="#4A5568" />
              <Text className="text-[#4A5568] text-xs mt-1">History</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/settings")}
              className="items-center py-2 px-4"
              accessibilityLabel="Settings"
            >
              <Settings size={24} color="#4A5568" />
              <Text className="text-[#4A5568] text-xs mt-1">Settings</Text>
            </Pressable>
          </Animated.View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
