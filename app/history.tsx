import { View, Text, Pressable, ScrollView, Image, Alert } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  FileText,
  Image as ImageIcon,
  Trash2,
  Clock,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useVisionAid } from "@/context/VisionAidContext";
import * as Haptics from "expo-haptics";

export default function HistoryScreen() {
  const router = useRouter();
  const { history, removeFromHistory, setCurrentResult } = useVisionAid();

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete", "Remove this scan from history?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          removeFromHistory(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        },
      },
    ]);
  };

  const handleSelect = (result: any) => {
    setCurrentResult(result);
    router.push("/result");
  };

  if (history.length === 0) {
    return (
      <LinearGradient colors={["#0A1628", "#0F1E33"]} className="flex-1">
        <SafeAreaView className="flex-1">
          <View className="flex-1 px-6">
            {/* Header */}
            <View className="flex-row items-center mb-8">
              <Pressable onPress={() => router.back()} className="mr-4">
                <ChevronLeft size={28} color="white" />
              </Pressable>
              <Text className="text-white text-2xl" style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}>
                History
              </Text>
            </View>

            {/* Empty State */}
            <View className="flex-1 items-center justify-center">
              <Clock size={48} color="#A0AEC0" />
              <Text className="text-white text-xl mt-4 mb-2" style={{ fontFamily: "SpaceMono" }}>
                No Scans Yet
              </Text>
              <Text className="text-[#A0AEC0] text-center mb-8">
                Start by capturing text or scenes from the camera.
              </Text>
              <Pressable
                onPress={() => router.push("/camera?mode=text")}
                className="bg-[#00A8FF] rounded-lg px-6 py-3"
              >
                <Text className="text-white" style={{ fontFamily: "SpaceMono" }}>
                  Open Camera
                </Text>
              </Pressable>
            </View>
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
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center">
              <Pressable onPress={() => router.back()} className="mr-4">
                <ChevronLeft size={28} color="white" />
              </Pressable>
              <Text className="text-white text-2xl" style={{ fontFamily: "SpaceMono", fontWeight: "bold" }}>
                History
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1 bg-[#1A2332] rounded-lg p-4 border border-[#243447]">
              <Text className="text-[#A0AEC0] text-xs mb-2">Text Scans</Text>
              <Text className="text-white text-2xl font-bold">
                {history.filter((h) => h.type === "text").length}
              </Text>
            </View>
            <View className="flex-1 bg-[#1A2332] rounded-lg p-4 border border-[#243447]">
              <Text className="text-[#A0AEC0] text-xs mb-2">Scene Captures</Text>
              <Text className="text-white text-2xl font-bold">
                {history.filter((h) => h.type === "scene").length}
              </Text>
            </View>
          </View>

          {/* Items */}
          <View className="gap-3">
            {history.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => handleSelect(item)}
                onLongPress={() => handleDelete(item.id)}
                className="bg-[#1A2332] rounded-lg p-4 border border-[#243447] flex-row gap-4 active:opacity-70"
              >
                {/* Thumbnail */}
                {item.imageUri && (
                  <View className="w-16 h-16 rounded-lg overflow-hidden bg-[#0A1628]">
                    <Image
                      source={{ uri: item.imageUri }}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  </View>
                )}

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row items-center gap-2 mb-2">
                    {item.type === "text" ? (
                      <FileText size={16} color="#3B82F6" />
                    ) : (
                      <ImageIcon size={16} color="#A78BFA" />
                    )}
                    <Text className="text-white font-bold flex-1">{item.title}</Text>
                  </View>
                  <Text className="text-[#A0AEC0] text-sm mb-2" numberOfLines={1}>
                    {item.summary || item.content}
                  </Text>
                  <View className="flex-row items-center gap-2">
                    <Clock size={12} color="#A0AEC0" />
                    <Text className="text-[#A0AEC0] text-xs">
                      {formatTimestamp(new Date(item.timestamp))}
                    </Text>
                  </View>
                </View>

                {/* Delete Button */}
                <Pressable
                  onPress={() => handleDelete(item.id)}
                  className="w-10 h-10 rounded-full bg-red-600/20 items-center justify-center"
                >
                  <Trash2 size={16} color="#EF4444" />
                </Pressable>
              </Pressable>
            ))}
          </View>

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
