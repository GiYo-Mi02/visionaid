import { View, Text, Pressable, Dimensions, Alert, Animated as RNAnimated } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Settings,
  Zap,
  ZapOff,
  History,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState, useRef } from "react";
import * as Haptics from "expo-haptics";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useVisionAid } from "@/context/VisionAidContext";
import { ocrService } from "@/services";
import type { ScanResult } from "@/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SCAN_FRAME_SIZE = SCREEN_WIDTH * 0.75;

type Mode = "scene" | "text" | "brief" | "instant" | "document" | "describe";

interface ModeSelectorProps {
  modes: { key: Mode; label: string }[];
  selectedMode: Mode;
  onSelectMode: (mode: Mode) => void;
}

function ModeSelector({
  modes,
  selectedMode,
  onSelectMode,
}: ModeSelectorProps) {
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

function ScanningFrame() {
  return (
    <View
      style={{
        width: SCAN_FRAME_SIZE,
        height: SCAN_FRAME_SIZE * 1.1,
        position: "relative",
      }}
    >
      {/* Corner Brackets */}
      <View className="absolute top-0 left-0 w-10 h-10 border-l-4 border-t-4 border-[#00A8FF] rounded-tl-lg" />
      <View className="absolute top-0 right-0 w-10 h-10 border-r-4 border-t-4 border-[#00A8FF] rounded-tr-lg" />
      <View className="absolute bottom-0 left-0 w-10 h-10 border-l-4 border-b-4 border-[#00A8FF] rounded-bl-lg" />
      <View className="absolute bottom-0 right-0 w-10 h-10 border-r-4 border-b-4 border-[#00A8FF] rounded-br-lg" />
      <View className="absolute inset-0 border-2 border-[#00A8FF]/30 rounded-2xl" />
    </View>
  );
}

function CaptureButton({
  onPress,
  isProcessing,
}: {
  onPress: () => void;
  isProcessing: boolean;
}) {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;

  useEffect(() => {
    if (isProcessing) {
      RNAnimated.loop(
        RNAnimated.sequence([
          RNAnimated.timing(scaleAnim, {
            toValue: 0.95,
            duration: 500,
            useNativeDriver: false,
          }),
          RNAnimated.timing(scaleAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [isProcessing]);

  const handlePress = () => {
    if (isProcessing) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityLabel={isProcessing ? "Processing" : "Capture"}
      accessibilityRole="button"
      disabled={isProcessing}
    >
      <RNAnimated.View
        style={{
          transform: [{ scale: scaleAnim }],
        }}
        className="w-24 h-24 rounded-full bg-white items-center justify-center border-4 border-[#00A8FF]"
      >
        {isProcessing ? (
          <RefreshCw size={32} color="#00A8FF" />
        ) : (
          <View className="w-16 h-16 rounded-full bg-[#00A8FF] items-center justify-center">
            <View className="w-10 h-10 rounded-full border-4 border-white items-center justify-center">
              <View className="w-3 h-3 rounded-full bg-white" />
            </View>
          </View>
        )}
      </RNAnimated.View>
    </Pressable>
  );
}

function PermissionScreen({
  onRequestPermission,
}: {
  onRequestPermission: () => void;
}) {
  return (
    <View className="flex-1 bg-[#0A1628] items-center justify-center px-6">
      <View className="w-24 h-24 rounded-full bg-[#1A2332] items-center justify-center mb-6 border border-[#243447]">
        <ImageIcon size={40} color="#00A8FF" />
      </View>
      <Text
        className="text-white text-2xl text-center mb-3"
        style={{ fontFamily: "SpaceMono" }}
      >
        Camera Access Required
      </Text>
      <Text className="text-[#A0AEC0] text-center text-base mb-8 leading-6">
        VisionAid needs camera access to scan text and describe scenes.
      </Text>
      <Pressable
        onPress={onRequestPermission}
        className="bg-[#00A8FF] px-8 py-4 rounded-2xl"
        accessibilityLabel="Grant Camera Access"
        accessibilityRole="button"
      >
        <Text
          className="text-white text-lg"
          style={{ fontFamily: "SpaceMono" }}
        >
          Grant Camera Access
        </Text>
      </Pressable>
    </View>
  );
}

export default function CameraScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode: Mode }>();
  const cameraRef = useRef<CameraView>(null);

  const {
    setCurrentResult,
    addToHistory,
    announceGuidance,
    recognizeText,
    describeScene,
    settings,
    isApiConfigured,
  } = useVisionAid();

  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>(params.mode || "text");
  const [isProcessing, setIsProcessing] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [facing, setFacing] = useState<CameraType>("back");

  const isTextMode =
    mode === "text" ||
    mode === "instant" ||
    mode === "document" ||
    mode === "describe";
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

  useEffect(() => {
    const modeName = isTextMode ? "Text recognition" : "Scene description";
    announceGuidance(`${modeName} mode active`);
  }, [isTextMode]);

  const handleCapture = async () => {
    if (isProcessing || !cameraRef.current) return;

    setIsProcessing(true);
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });

      if (!photo?.uri) {
        throw new Error("Failed to capture image");
      }

      announceGuidance("Processing image...");

      let result: ScanResult;

      if (isTextMode) {
        const ocrResult = await recognizeText(photo.uri);

        if (!ocrResult.success || !ocrResult.fullText) {
          announceGuidance(
            ocrResult.error || "No text detected. Please try again."
          );
          setIsProcessing(false);
          return;
        }

        const summary = ocrService.generateSummary(ocrResult.fullText);

        result = {
          id: Date.now().toString(),
          type: "text",
          title: getDocumentTitle(ocrResult.fullText),
          content: ocrResult.fullText,
          summary,
          confidence: ocrResult.confidence,
          timestamp: new Date(),
          imageUri: photo.uri,
          processingTime: ocrResult.processingTime,
        };
      } else {
        const sceneResult = await describeScene(photo.uri);

        if (!sceneResult.success) {
          announceGuidance(
            sceneResult.error || "Could not analyze scene. Please try again."
          );
          setIsProcessing(false);
          return;
        }

        result = {
          id: Date.now().toString(),
          type: "scene",
          title: "Scene Description",
          content: sceneResult.description,
          confidence: sceneResult.confidence,
          timestamp: new Date(),
          imageUri: photo.uri,
          processingTime: sceneResult.processingTime,
        };
      }

      setCurrentResult(result);
      addToHistory(result);
      router.push("/result");
    } catch (error) {
      console.error("Capture error:", error);
      announceGuidance("An error occurred. Please try again.");
      if (settings.hapticFeedback) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsProcessing(true);
        announceGuidance("Processing selected image...");

        const imageUri = result.assets[0].uri;
        let scanResult: ScanResult;

        if (isTextMode) {
          const ocrResult = await recognizeText(imageUri);

          if (!ocrResult.success || !ocrResult.fullText) {
            announceGuidance(ocrResult.error || "No text detected in image.");
            setIsProcessing(false);
            return;
          }

          const summary = ocrService.generateSummary(ocrResult.fullText);

          scanResult = {
            id: Date.now().toString(),
            type: "text",
            title: getDocumentTitle(ocrResult.fullText),
            content: ocrResult.fullText,
            summary,
            confidence: ocrResult.confidence,
            timestamp: new Date(),
            imageUri,
            processingTime: ocrResult.processingTime,
          };
        } else {
          const sceneResult = await describeScene(imageUri);

          if (!sceneResult.success) {
            announceGuidance(sceneResult.error || "Could not analyze image.");
            setIsProcessing(false);
            return;
          }

          scanResult = {
            id: Date.now().toString(),
            type: "scene",
            title: "Scene Description",
            content: sceneResult.description,
            confidence: sceneResult.confidence,
            timestamp: new Date(),
            imageUri,
            processingTime: sceneResult.processingTime,
          };
        }

        setCurrentResult(scanResult);
        addToHistory(scanResult);
        router.push("/result");
      }
    } catch (error) {
      console.error("Image picker error:", error);
      announceGuidance("Failed to pick image.");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleFlash = () => {
    setFlashEnabled(!flashEnabled);
    if (settings.hapticFeedback) {
      Haptics.selectionAsync();
    }
    announceGuidance(flashEnabled ? "Flash off" : "Flash on");
  };

  const getDocumentTitle = (text: string): string => {
    const lines = text.split("\n").filter((line) => line.trim().length > 0);
    if (lines.length > 0) {
      const firstLine = lines[0].trim();
      return firstLine.length > 30
        ? firstLine.substring(0, 27) + "..."
        : firstLine;
    }
    return "Scanned Document";
  };

  if (!permission) {
    return <View className="flex-1 bg-[#0A1628]" />;
  }

  if (!permission.granted) {
    return <PermissionScreen onRequestPermission={requestPermission} />;
  }

  return (
    <View className="flex-1 bg-[#0A1628]">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        flash={flashEnabled ? "on" : "off"}
      >
        <LinearGradient
          colors={[
            "rgba(10,22,40,0.9)",
            "transparent",
            "transparent",
            "rgba(10,22,40,0.9)",
          ]}
          className="flex-1"
        >
          <SafeAreaView className="flex-1">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 pt-2">
              <Pressable
                onPress={toggleFlash}
                className="w-12 h-12 rounded-full bg-[#1A2332]/80 items-center justify-center"
                accessibilityLabel={flashEnabled ? "Turn off flash" : "Turn on flash"}
                accessibilityRole="button"
              >
                {flashEnabled ? (
                  <Zap size={22} color="#00A8FF" />
                ) : (
                  <ZapOff size={22} color="#A0AEC0" />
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
                  <View
                    className={`w-2 h-2 rounded-full ${
                      isApiConfigured ? "bg-green-500" : "bg-yellow-500"
                    }`}
                  />
                  <Text
                    className={`text-xs tracking-wider ${
                      isApiConfigured ? "text-green-400" : "text-yellow-400"
                    }`}
                  >
                    {isApiConfigured ? "LIVE" : "DEMO MODE"}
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
            </View>

            {/* Scanning Area */}
            <View className="flex-1 items-center justify-center">
              <View className="absolute top-16 bg-[#1A2332]/80 px-6 py-3 rounded-full">
                <Text
                  className="text-[#A0AEC0] text-sm"
                  style={{ fontFamily: "SpaceMono" }}
                >
                  Align text within the frame
                </Text>
              </View>

              <ScanningFrame />

              {/* Processing Overlay */}
              {isProcessing && (
                <View className="absolute inset-0 bg-[#0A1628]/80 items-center justify-center">
                  <View className="bg-[#1A2332]/90 px-8 py-6 rounded-2xl items-center">
                    <RefreshCw size={32} color="#00A8FF" />
                    <Text className="text-white text-lg mt-4" style={{ fontFamily: "SpaceMono" }}>
                      {isTextMode ? "Recognizing text..." : "Analyzing scene..."}
                    </Text>
                    <Text className="text-[#A0AEC0] text-sm mt-2">
                      Please hold steady
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Bottom Controls */}
            <View className="px-6 pb-6">
              <View className="items-center mb-6">
                <ModeSelector
                  modes={isSceneMode ? sceneModes : textModes}
                  selectedMode={mode}
                  onSelectMode={(newMode) => {
                    setMode(newMode);
                    if (settings.hapticFeedback) {
                      Haptics.selectionAsync();
                    }
                  }}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={handlePickImage}
                  className="w-16 h-16 rounded-full bg-[#1A2332] items-center justify-center border border-[#243447]"
                  accessibilityLabel="Choose from gallery"
                  accessibilityRole="button"
                  disabled={isProcessing}
                >
                  <ImageIcon size={24} color="#A0AEC0" />
                </Pressable>

                <CaptureButton
                  onPress={handleCapture}
                  isProcessing={isProcessing}
                />

                <Pressable
                  onPress={() => router.push("/history")}
                  className="w-16 h-16 rounded-full bg-[#1A2332] items-center justify-center border border-[#243447]"
                  accessibilityLabel="View history"
                  accessibilityRole="button"
                >
                  <History size={24} color="#A0AEC0" />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </CameraView>
    </View>
  );
}