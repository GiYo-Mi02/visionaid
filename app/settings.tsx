import { View, Text, Pressable, ScrollView, Switch } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  MessageSquare,
  Pen,
  Speaker,
  ScanLine,
  Languages,
  Flashlight,
  Contrast,
  Vibrate,
  HelpCircle,
  LogOut,
  User,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useState } from "react";
import * as Haptics from "expo-haptics";

interface SettingToggleProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SettingToggle({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
}: SettingToggleProps) {
  return (
    <View className="flex-row items-center justify-between py-4">
      <View className="flex-row items-center gap-4 flex-1">
        <View className="w-10 h-10 rounded-xl bg-[#243447] items-center justify-center">
          {icon}
        </View>
        <View className="flex-1">
          <Text className="text-white text-base" style={{ fontFamily: "SpaceMono" }}>
            {title}
          </Text>
          {subtitle && (
            <Text className="text-[#4A5568] text-sm mt-0.5">{subtitle}</Text>
          )}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={(val) => {
          Haptics.selectionAsync();
          onValueChange(val);
        }}
        trackColor={{ false: "#243447", true: "#00A8FF" }}
        thumbColor="white"
      />
    </View>
  );
}

interface SettingLinkProps {
  icon: React.ReactNode;
  title: string;
  value?: string;
  onPress: () => void;
}

function SettingLink({ icon, title, value, onPress }: SettingLinkProps) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      className="flex-row items-center justify-between py-4 active:opacity-70"
      accessibilityLabel={`${title}${value ? `, current value: ${value}` : ""}`}
      accessibilityRole="button"
    >
      <View className="flex-row items-center gap-4 flex-1">
        <View className="w-10 h-10 rounded-xl bg-[#243447] items-center justify-center">
          {icon}
        </View>
        <Text className="text-white text-base" style={{ fontFamily: "SpaceMono" }}>
          {title}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        {value && <Text className="text-[#00A8FF] text-sm">{value}</Text>}
        <ChevronRight size={20} color="#4A5568" />
      </View>
    </Pressable>
  );
}

interface SliderSettingProps {
  icon: React.ReactNode;
  title: string;
  value: number;
  valueLabel: string;
  onValueChange: (value: number) => void;
}

function SliderSetting({
  icon,
  title,
  value,
  valueLabel,
  onValueChange,
}: SliderSettingProps) {
  return (
    <View className="py-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-4">
          <View className="w-10 h-10 rounded-xl bg-[#243447] items-center justify-center">
            {icon}
          </View>
          <Text className="text-white text-base" style={{ fontFamily: "SpaceMono" }}>
            {title}
          </Text>
        </View>
        <Text className="text-[#00A8FF] text-sm" style={{ fontFamily: "SpaceMono" }}>
          {valueLabel}
        </Text>
      </View>
      <View className="ml-14">
        <View className="h-2 bg-[#243447] rounded-full relative">
          <View
            className="h-2 bg-[#00A8FF] rounded-full"
            style={{ width: `${value * 100}%` }}
          />
          <View
            className="absolute w-5 h-5 rounded-full bg-[#00A8FF] border-4 border-white -top-1.5"
            style={{ left: `${Math.max(0, Math.min(100, value * 100)) - 3}%` }}
          />
        </View>
      </View>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-[#4A5568] text-xs tracking-widest mb-2 mt-6" style={{ fontFamily: "SpaceMono" }}>
      {title}
    </Text>
  );
}

export default function SettingsScreen() {
  const router = useRouter();

  // Settings state
  const [voiceOutput, setVoiceOutput] = useState(true);
  const [speakingRate, setSpeakingRate] = useState(0.5);
  const [volume, setVolume] = useState(0.8);
  const [objectDetection, setObjectDetection] = useState(false);
  const [flashlightAssist, setFlashlightAssist] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [hapticFeedback, setHapticFeedback] = useState(true);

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
            Settings
          </Text>

          <Pressable
            onPress={() => router.back()}
            className="w-16"
            accessibilityLabel="Done"
            accessibilityRole="button"
          >
            <Text className="text-[#00A8FF] text-base text-right">Done</Text>
          </Pressable>
        </Animated.View>

        <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
          {/* User Profile Card */}
          <Animated.View
            entering={FadeIn.delay(300).duration(500)}
            className="bg-[#1A2332] rounded-2xl p-4 flex-row items-center gap-4 border border-[#243447]"
          >
            <LinearGradient
              colors={["#00A8FF", "#0066CC"]}
              className="w-16 h-16 rounded-full items-center justify-center"
            >
              <User size={28} color="white" />
            </LinearGradient>
            <View>
              <Text
                className="text-white text-lg"
                style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
              >
                Alex Morgan
              </Text>
              <Text className="text-[#4A5568] text-sm">Premium Member</Text>
            </View>
          </Animated.View>

          {/* Audio & Feedback Section */}
          <Animated.View entering={FadeInUp.delay(400).duration(500)}>
            <SectionHeader title="AUDIO & FEEDBACK" />
            <View className="bg-[#1A2332] rounded-2xl px-4 border border-[#243447]">
              <SettingToggle
                icon={<Volume2 size={20} color="#00A8FF" />}
                title="Voice Output"
                subtitle="Read screen content aloud"
                value={voiceOutput}
                onValueChange={setVoiceOutput}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SettingLink
                icon={<MessageSquare size={20} color="#00A8FF" />}
                title="Voice Personality"
                value="Siri"
                onPress={() => {}}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SliderSetting
                icon={<Pen size={20} color="#00A8FF" />}
                title="Speaking Rate"
                value={speakingRate}
                valueLabel={`${(speakingRate * 2).toFixed(1)}x`}
                onValueChange={setSpeakingRate}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SliderSetting
                icon={<Speaker size={20} color="#00A8FF" />}
                title="Volume"
                value={volume}
                valueLabel={`${Math.round(volume * 100)}%`}
                onValueChange={setVolume}
              />
            </View>
          </Animated.View>

          {/* Vision & Intelligence Section */}
          <Animated.View entering={FadeInUp.delay(500).duration(500)}>
            <SectionHeader title="VISION & INTELLIGENCE" />
            <View className="bg-[#1A2332] rounded-2xl px-4 border border-[#243447]">
              <SettingToggle
                icon={<ScanLine size={20} color="#00A8FF" />}
                title="Object Detection"
                value={objectDetection}
                onValueChange={setObjectDetection}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SettingLink
                icon={<Languages size={20} color="#00A8FF" />}
                title="Text Language"
                value="English (US)"
                onPress={() => {}}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SettingToggle
                icon={<Flashlight size={20} color="#00A8FF" />}
                title="Flashlight Assist"
                subtitle="Auto-enable in dark"
                value={flashlightAssist}
                onValueChange={setFlashlightAssist}
              />
            </View>
          </Animated.View>

          {/* Interface & Accessibility Section */}
          <Animated.View entering={FadeInUp.delay(600).duration(500)}>
            <SectionHeader title="INTERFACE & ACCESSIBILITY" />
            <View className="bg-[#1A2332] rounded-2xl px-4 border border-[#243447]">
              <SettingToggle
                icon={<Contrast size={20} color="#00A8FF" />}
                title="High Contrast"
                value={highContrast}
                onValueChange={setHighContrast}
              />
              <View className="h-[1px] bg-[#243447]" />
              <SettingToggle
                icon={<Vibrate size={20} color="#00A8FF" />}
                title="Haptic Feedback"
                value={hapticFeedback}
                onValueChange={setHapticFeedback}
              />
            </View>
          </Animated.View>

          {/* Actions */}
          <Animated.View entering={FadeInUp.delay(700).duration(500)} className="mt-6">
            <Pressable
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }}
              className="bg-[#1A2332] rounded-2xl py-4 items-center border border-[#243447] mb-4"
              accessibilityLabel="Log out"
              accessibilityRole="button"
            >
              <Text className="text-[#EF4444] text-base" style={{ fontFamily: "SpaceMono" }}>
                Log Out
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {}}
              className="bg-[#00A8FF]/10 rounded-2xl py-4 flex-row items-center justify-center gap-2 border border-[#00A8FF]/30"
              accessibilityLabel="Help and support"
              accessibilityRole="button"
            >
              <HelpCircle size={20} color="#00A8FF" />
              <Text className="text-[#00A8FF] text-base" style={{ fontFamily: "SpaceMono" }}>
                Help & Support
              </Text>
            </Pressable>
          </Animated.View>

          {/* Version */}
          <Animated.View
            entering={FadeIn.delay(800).duration(500)}
            className="items-center mt-6 mb-8"
          >
            <Text className="text-[#4A5568] text-sm">Version 1.0.4 (Build 220)</Text>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
