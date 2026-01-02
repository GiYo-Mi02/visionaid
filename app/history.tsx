import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  FileText,
  Image as ImageIcon,
  Clock,
  Trash2,
  Search,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

interface HistoryItemProps {
  type: "text" | "scene";
  title: string;
  preview: string;
  timestamp: string;
  imageUrl?: string;
  onPress: () => void;
  delay: number;
}

function HistoryItem({
  type,
  title,
  preview,
  timestamp,
  imageUrl,
  onPress,
  delay,
}: HistoryItemProps) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(500)}>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          onPress();
        }}
        className="bg-[#1A2332] rounded-2xl p-4 mb-3 flex-row gap-4 border border-[#243447] active:opacity-80"
        accessibilityLabel={`${title}. ${preview}`}
        accessibilityRole="button"
      >
        {/* Thumbnail */}
        <View className="w-16 h-16 rounded-xl overflow-hidden bg-[#243447]">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full items-center justify-center">
              {type === "text" ? (
                <FileText size={24} color="#00A8FF" />
              ) : (
                <ImageIcon size={24} color="#9F7AEA" />
              )}
            </View>
          )}
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Text
              className="text-white text-base flex-1"
              style={{ fontFamily: "SpaceMono" }}
              numberOfLines={1}
            >
              {title}
            </Text>
            <View className="flex-row items-center gap-1 ml-2">
              <Clock size={12} color="#4A5568" />
              <Text className="text-[#4A5568] text-xs">{timestamp}</Text>
            </View>
          </View>
          <Text className="text-[#A0AEC0] text-sm" numberOfLines={2}>
            {preview}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function HistoryScreen() {
  const router = useRouter();

  const historyItems = [
    {
      type: "text" as const,
      title: "Utility Bill",
      preview: "Electric Co. - $145.50 due October 15th",
      timestamp: "2m ago",
      imageUrl: undefined,
    },
    {
      type: "scene" as const,
      title: "Coffee Shop",
      preview: "A busy coffee shop counter with barista...",
      timestamp: "15m ago",
      imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&q=60",
    },
    {
      type: "text" as const,
      title: "Product Label",
      preview: "Organic Green Tea - 100% Natural ingredients",
      timestamp: "1h ago",
      imageUrl: undefined,
    },
    {
      type: "scene" as const,
      title: "Living Room",
      preview: "A cozy living room with beige sofa and wooden table",
      timestamp: "2h ago",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&q=60",
    },
    {
      type: "text" as const,
      title: "Restaurant Menu",
      preview: "Lunch specials: Burger $12, Salad $9...",
      timestamp: "3h ago",
      imageUrl: undefined,
    },
    {
      type: "scene" as const,
      title: "Street Sign",
      preview: "Main Street intersection with pedestrian crossing",
      timestamp: "Yesterday",
      imageUrl: "https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=200&q=60",
    },
  ];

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
            History
          </Text>

          <Pressable
            onPress={() => Haptics.selectionAsync()}
            className="w-10 h-10 items-center justify-center"
            accessibilityLabel="Search history"
            accessibilityRole="button"
          >
            <Search size={22} color="#A0AEC0" />
          </Pressable>
        </Animated.View>

        {/* Stats */}
        <Animated.View
          entering={FadeIn.delay(300).duration(500)}
          className="flex-row gap-4 px-6 mb-6"
        >
          <View className="flex-1 bg-[#1A2332] rounded-xl p-4 border border-[#243447]">
            <View className="flex-row items-center gap-2 mb-2">
              <FileText size={18} color="#00A8FF" />
              <Text className="text-[#4A5568] text-xs">Text Scans</Text>
            </View>
            <Text
              className="text-white text-2xl"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              24
            </Text>
          </View>
          <View className="flex-1 bg-[#1A2332] rounded-xl p-4 border border-[#243447]">
            <View className="flex-row items-center gap-2 mb-2">
              <ImageIcon size={18} color="#9F7AEA" />
              <Text className="text-[#4A5568] text-xs">Scene Captures</Text>
            </View>
            <Text
              className="text-white text-2xl"
              style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}
            >
              12
            </Text>
          </View>
        </Animated.View>

        {/* Today Section */}
        <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeIn.delay(400).duration(500)}>
            <Text className="text-[#4A5568] text-xs tracking-widest mb-3" style={{ fontFamily: "SpaceMono" }}>
              TODAY
            </Text>
          </Animated.View>

          {historyItems.slice(0, 4).map((item, index) => (
            <HistoryItem
              key={index}
              {...item}
              onPress={() => router.push("/result")}
              delay={450 + index * 100}
            />
          ))}

          <Animated.View entering={FadeIn.delay(850).duration(500)}>
            <Text className="text-[#4A5568] text-xs tracking-widest mb-3 mt-4" style={{ fontFamily: "SpaceMono" }}>
              YESTERDAY
            </Text>
          </Animated.View>

          {historyItems.slice(4).map((item, index) => (
            <HistoryItem
              key={index + 4}
              {...item}
              onPress={() => router.push("/result")}
              delay={900 + index * 100}
            />
          ))}

          {/* Clear History Button */}
          <Animated.View entering={FadeInUp.delay(1100).duration(500)} className="mt-6 mb-8">
            <Pressable
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }}
              className="flex-row items-center justify-center gap-2 py-4 border border-[#EF4444]/30 rounded-2xl"
              accessibilityLabel="Clear all history"
              accessibilityRole="button"
            >
              <Trash2 size={18} color="#EF4444" />
              <Text className="text-[#EF4444] text-base">Clear All History</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
