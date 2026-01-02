import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Eye, Activity, ArrowRight } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

export default function WelcomeScreen() {
  const router = useRouter();

  const handleStart = () => {
    router.push("/home");
  };

  return (
    <LinearGradient
      colors={["#0A1628", "#0F1E33", "#0A1628"]}
      className="flex-1"
    >
      <SafeAreaView className="flex-1">
        <View className="flex-1 px-6">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(600)}
            className="flex-row items-center justify-between pt-4"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-xl bg-[#00A8FF] items-center justify-center">
                <Eye size={24} color="white" />
              </View>
              <Text
                className="text-white text-xl tracking-widest"
                style={{ fontFamily: "SpaceMono" }}
              >
                VISIONAID
              </Text>
            </View>

            <View className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-[#1A2332] border border-[#243447]">
              <Activity size={16} color="#00A8FF" />
              <Text
                className="text-[#A0AEC0] text-xs tracking-wider"
                style={{ fontFamily: "SpaceMono" }}
              >
                VOICE ACTIVE
              </Text>
            </View>
          </Animated.View>

          {/* Main Eye Image */}
          <Animated.View
            entering={FadeIn.delay(400).duration(800)}
            className="flex-1 items-center justify-center"
          >
            <View className="w-80 h-80 rounded-3xl overflow-hidden bg-[#1A2332] border border-[#243447]">
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1494869042583-f6c911f04b4c?w=600&q=80",
                }}
                className="w-full h-full"
                resizeMode="cover"
              />
              {/* Overlay gradient for eye effect */}
              <LinearGradient
                colors={["transparent", "rgba(0,168,255,0.3)", "transparent"]}
                className="absolute inset-0"
              />
            </View>
          </Animated.View>

          {/* Title Section */}
          <Animated.View
            entering={FadeInUp.delay(600).duration(600)}
            className="items-center mb-8"
          >
            <Text
              className="text-white text-4xl text-center mb-2"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              Your Intelligent
            </Text>
            <Text
              className="text-[#00A8FF] text-4xl text-center"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              Eye
            </Text>
            <Text className="text-[#A0AEC0] text-lg text-center mt-4 px-4 leading-6">
              Real-time scene description and text reading powered by AI.
            </Text>
          </Animated.View>

          {/* CTA Button */}
          <Animated.View
            entering={FadeInUp.delay(800).duration(600)}
            className="pb-8"
          >
            <Pressable
              onPress={handleStart}
              className="bg-[#00A8FF] rounded-2xl py-5 flex-row items-center justify-center gap-3 active:opacity-80"
              accessibilityLabel="Tap to Start"
              accessibilityRole="button"
            >
              <Text
                className="text-white text-xl"
                style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
              >
                Tap to Start
              </Text>
              <ArrowRight size={24} color="white" />
            </Pressable>
            <Text className="text-[#4A5568] text-center text-sm mt-4">
              Double tap anywhere to activate camera
            </Text>
          </Animated.View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
