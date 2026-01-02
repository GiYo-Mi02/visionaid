import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Eye,
  Settings,
  FileText,
  Image as ImageIcon,
  Mic,
  Menu,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

interface ActionCardProps {
  icon: React.ReactNode;
  backgroundIcon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  onPress: () => void;
  delay: number;
}

function ActionCard({
  icon,
  backgroundIcon,
  title,
  description,
  color,
  onPress,
  delay,
}: ActionCardProps) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(500)}>
      <Pressable
        onPress={onPress}
        className="bg-[#1A2332] rounded-3xl p-6 mb-4 border border-[#243447] active:opacity-80 overflow-hidden"
        accessibilityLabel={`${title}. ${description}`}
        accessibilityRole="button"
      >
        <View className="absolute right-4 top-4 opacity-20">{backgroundIcon}</View>
        <View
          className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
          style={{ backgroundColor: color }}
        >
          {icon}
        </View>
        <Text
          className="text-white text-2xl mb-2"
          style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
        >
          {title}
        </Text>
        <Text className="text-[#A0AEC0] text-base leading-5">{description}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();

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
            className="flex-row items-center justify-between pt-4 mb-8"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-xl bg-[#00A8FF] items-center justify-center">
                <Eye size={24} color="white" />
              </View>
              <Text
                className="text-white text-lg"
                style={{ fontFamily: "SpaceMono" }}
              >
                Vision Assist
              </Text>
            </View>

            <Pressable
              onPress={() => router.push("/settings")}
              className="w-12 h-12 rounded-full bg-[#1A2332] items-center justify-center border border-[#243447]"
              accessibilityLabel="Settings"
              accessibilityRole="button"
            >
              <Settings size={22} color="#A0AEC0" />
            </Pressable>
          </Animated.View>

          {/* Greeting */}
          <Animated.View
            entering={FadeIn.delay(400).duration(600)}
            className="mb-8"
          >
            <Text
              className="text-white text-4xl"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              Hello.
            </Text>
            <Text className="text-[#00A8FF] text-3xl leading-10 mt-1">
              What would you like to do?
            </Text>
          </Animated.View>

          {/* Action Cards */}
          <View className="flex-1">
            <ActionCard
              icon={<FileText size={28} color="white" />}
              backgroundIcon={<Menu size={64} color="#A0AEC0" />}
              title="Read Text"
              description="Scan documents, signs, or mail."
              color="#00A8FF"
              onPress={() => router.push("/camera?mode=text")}
              delay={500}
            />

            <ActionCard
              icon={<ImageIcon size={28} color="white" />}
              backgroundIcon={<ImageIcon size={64} color="#A0AEC0" />}
              title="Describe Scene"
              description="Identify objects, people, and surroundings."
              color="#9F7AEA"
              onPress={() => router.push("/camera?mode=scene")}
              delay={600}
            />
          </View>

          {/* Voice Command Section */}
          <Animated.View
            entering={FadeInUp.delay(700).duration(600)}
            className="items-center pb-8"
          >
            <View className="w-full h-[1px] bg-[#243447] mb-6" />
            <Text className="text-[#4A5568] text-sm mb-4">
              Tap the mic or say a command
            </Text>
            <Pressable
              className="w-20 h-20 rounded-full bg-[#00A8FF] items-center justify-center shadow-lg"
              style={{
                shadowColor: "#00A8FF",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
              }}
              accessibilityLabel="Activate voice command"
              accessibilityRole="button"
            >
              <Mic size={32} color="white" />
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
