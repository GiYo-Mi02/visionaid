import { View, Text, Pressable, Dimensions } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Settings,
  Volume2,
  History,
  Image as ImageIcon,
  AudioLines,
  Zap,
  FlashlightOff,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SCAN_FRAME_SIZE = SCREEN_WIDTH * 0.75;

type Mode = "scene" | "text" | "brief" | "instant" | "document" | "describe";

interface ModeSelectorProps {
  modes: { key: Mode; label: string }[];
  selectedMode: Mode;
  onSelectMode: (mode: Mode) => void;
}

function ModeSelector({ modes, selectedMode, onSelectMode }: ModeSelectorProps) {
  return (
    <View className="flex-row items-center bg-[#1A2332]/80 rounded-full p-1 border border-[#243447]">
      {modes.map((mode) => (
        <Pressable
          key={mode.key}
          onPress={() => {
            Haptics.selectionAsync();
            onSelectMode(mode.key);
          }}
          className={`px-5 py-3 rounded-full ${
            selectedMode === mode.key ? "bg-white" : ""
          }`}
          accessibilityLabel={`${mode.label} mode`}
          accessibilityRole="button"
          accessibilityState={{ selected: selectedMode === mode.key }}
        >
          <Text
            className={`text-sm ${
              selectedMode === mode.key ? "text-[#0A1628]" : "text-[#A0AEC0]"
            }`}
            style={{ fontFamily: "SpaceMono" }}
          >
            {mode.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ScanningFrame({ isScanning }: { isScanning: boolean }) {
  const glowOpacity = useSharedValue(0.5);
  const cornerOffset = useSharedValue(0);

  useEffect(() => {
    if (isScanning) {
      glowOpacity.value = withRepeat(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
      cornerOffset.value = withRepeat(
        withSequence(
          withTiming(8, { duration: 500 }),
          withTiming(0, { duration: 500 })
        ),
        -1,
        false
      );
    }
  }, [isScanning]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const cornerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - cornerOffset.value * 0.005 }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: SCAN_FRAME_SIZE,
          height: SCAN_FRAME_SIZE * 1.1,
          position: "relative",
        },
        cornerStyle,
      ]}
    >
      {/* Corner Brackets */}
      {/* Top Left */}
      <Animated.View
        style={[glowStyle]}
        className="absolute top-0 left-0 w-10 h-10 border-l-4 border-t-4 border-[#00A8FF] rounded-tl-lg"
      />
      {/* Top Right */}
      <Animated.View
        style={[glowStyle]}
        className="absolute top-0 right-0 w-10 h-10 border-r-4 border-t-4 border-[#00A8FF] rounded-tr-lg"
      />
      {/* Bottom Left */}
      <Animated.View
        style={[glowStyle]}
        className="absolute bottom-0 left-0 w-10 h-10 border-l-4 border-b-4 border-[#00A8FF] rounded-bl-lg"
      />
      {/* Bottom Right */}
      <Animated.View
        style={[glowStyle]}
        className="absolute bottom-0 right-0 w-10 h-10 border-r-4 border-b-4 border-[#00A8FF] rounded-br-lg"
      />

      {/* Glow effect background */}
      {isScanning && (
        <Animated.View
          style={[glowStyle]}
          className="absolute inset-0 border-2 border-[#00A8FF]/30 rounded-2xl"
        />
      )}
    </Animated.View>
  );
}

function CaptureButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.9, { duration: 100 }),
      withTiming(1, { duration: 200 })
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={handlePress} accessibilityLabel="Capture" accessibilityRole="button">
      <Animated.View
        style={animatedStyle}
        className="w-24 h-24 rounded-full bg-white items-center justify-center border-4 border-[#00A8FF]"
      >
        <View className="w-16 h-16 rounded-full bg-[#00A8FF] items-center justify-center">
          {/* Shutter icon */}
          <View className="w-10 h-10 rounded-full border-4 border-white items-center justify-center">
            <View className="w-3 h-3 rounded-full bg-white" />
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function CameraScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode: Mode }>();
  const [mode, setMode] = useState<Mode>(params.mode || "text");
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedText, setDetectedText] = useState<string | null>(null);

  const isTextMode = mode === "text" || mode === "instant" || mode === "document" || mode === "describe";
  const isSceneMode = mode === "scene" || mode === "brief";

  const textModes: { key: Mode; label: string }[] = [
    { key: "instant", label: "Instant" },
    { key: "document", label: "Document" },
    { key: "describe", label: "Describe" },
  ];

  const sceneModes: { key: Mode; label: string }[] = [
    { key: "scene", label: "Scene" },
    { key: "text", label: "Text" },
    { key: "brief", label: "Brief" },
  ];

  const handleCapture = () => {
    setIsProcessing(true);
    setDetectedText("Living room area");
    
    // Simulate processing delay
    setTimeout(() => {
      setIsProcessing(false);
      router.push("/result");
    }, 1500);
  };

  return (
    <View className="flex-1 bg-[#0A1628]">
      {/* Camera Preview Placeholder */}
      <View className="flex-1 bg-[#0F1E33]">
        <LinearGradient
          colors={["rgba(10,22,40,0.9)", "transparent", "rgba(10,22,40,0.9)"]}
          className="flex-1"
        >
          <SafeAreaView className="flex-1">
            {/* Header */}
            <Animated.View
              entering={FadeInDown.delay(200).duration(500)}
              className="flex-row items-center justify-between px-6 pt-2"
            >
              <Pressable
                onPress={() => Haptics.selectionAsync()}
                className="w-12 h-12 rounded-full bg-[#1A2332]/80 items-center justify-center"
                accessibilityLabel="Toggle flash"
                accessibilityRole="button"
              >
                {isTextMode ? (
                  <Zap size={22} color="#00A8FF" />
                ) : (
                  <FlashlightOff size={22} color="#A0AEC0" />
                )}
              </Pressable>

              <View className="items-center">
                <Text
                  className="text-white text-lg"
                  style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
                >
                  {isTextMode ? "Text Recognition" : "Scene Mode"}
                </Text>
                <View className="flex-row items-center gap-1 mt-1">
                  <View className="w-2 h-2 rounded-full bg-green-500" />
                  <Text className="text-green-400 text-xs tracking-wider">
                    LIVE
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push("/settings")}
                className="w-12 h-12 rounded-full bg-[#1A2332]/80 items-center justify-center"
                accessibilityLabel="Settings"
                accessibilityRole="button"
              >
                <Settings size={22} color="#A0AEC0" />
              </Pressable>
            </Animated.View>

            {/* Scanning Area */}
            <View className="flex-1 items-center justify-center">
              {isTextMode && (
                <Animated.View
                  entering={FadeIn.delay(400).duration(500)}
                  className="absolute top-24 bg-[#1A2332]/80 px-6 py-3 rounded-full"
                >
                  <Text className="text-[#A0AEC0] text-sm" style={{ fontFamily: "SpaceMono" }}>
                    Align text here
                  </Text>
                </Animated.View>
              )}

              <ScanningFrame isScanning={true} />

              {/* Detected Content Overlay */}
              {(detectedText || isProcessing) && (
                <Animated.View
                  entering={FadeIn.duration(300)}
                  className="absolute bottom-28 bg-[#1A2332]/90 px-6 py-4 rounded-2xl items-center"
                >
                  {isProcessing && (
                    <View className="flex-row items-center gap-2 mb-2">
                      <View className="w-4 h-4 rounded-full border-2 border-[#00A8FF] border-t-transparent animate-spin" />
                      <Text className="text-[#00A8FF] text-sm">Processing scene...</Text>
                    </View>
                  )}
                  {detectedText && !isProcessing && (
                    <>
                      <Text
                        className="text-white text-2xl mb-1"
                        style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
                      >
                        {detectedText}
                      </Text>
                      <Text className="text-[#A0AEC0] text-sm">
                        Hold steady for more details...
                      </Text>
                    </>
                  )}
                </Animated.View>
              )}
            </View>

            {/* Bottom Controls */}
            <Animated.View
              entering={FadeInUp.delay(300).duration(500)}
              className="px-6 pb-6"
            >
              {/* Mode Selector */}
              <View className="items-center mb-6">
                {isProcessing && (
                  <View className="flex-row items-center gap-2 mb-4 bg-[#1A2332]/80 px-4 py-2 rounded-full">
                    <View className="w-3 h-3 rounded-full bg-[#00A8FF] animate-pulse" />
                    <Text className="text-[#A0AEC0] text-sm">Ready to scan...</Text>
                  </View>
                )}
                <ModeSelector
                  modes={isSceneMode ? sceneModes : textModes}
                  selectedMode={mode}
                  onSelectMode={(newMode) => setMode(newMode)}
                />
              </View>

              {/* Action Buttons */}
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => router.push("/history")}
                  className="w-16 h-16 rounded-full bg-[#1A2332] items-center justify-center border border-[#243447]"
                  accessibilityLabel="Gallery"
                  accessibilityRole="button"
                >
                  <ImageIcon size={24} color="#A0AEC0" />
                </Pressable>

                <CaptureButton onPress={handleCapture} />

                <Pressable
                  className="w-16 h-16 rounded-full bg-[#1A2332] items-center justify-center border border-[#243447]"
                  accessibilityLabel="Audio recording"
                  accessibilityRole="button"
                >
                  <AudioLines size={24} color="#A0AEC0" />
                </Pressable>
              </View>
            </Animated.View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    </View>
  );
}
