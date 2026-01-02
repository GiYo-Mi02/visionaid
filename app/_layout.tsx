import {
  DarkTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import "react-native-reanimated";
import "../global.css";
import { VisionAidProvider } from "@/context/VisionAidContext";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const VisionAidTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: "#00A8FF",
    background: "#0A1628",
    card: "#1A2332",
    text: "#FFFFFF",
    border: "#243447",
    notification: "#00A8FF",
  },
};

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <VisionAidProvider>
      <ThemeProvider value={VisionAidTheme}>
        <View className="flex-1 bg-[#0A1628]">
          <Stack
            screenOptions={({ route }) => ({
              headerShown: !route.name.startsWith("tempobook"),
              contentStyle: { backgroundColor: "#0A1628" },
              animation: "slide_from_right",
            })}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="home" options={{ headerShown: false }} />
            <Stack.Screen name="camera" options={{ headerShown: false }} />
            <Stack.Screen name="result" options={{ headerShown: false }} />
            <Stack.Screen name="settings" options={{ headerShown: false }} />
            <Stack.Screen name="history" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="light" />
        </View>
      </ThemeProvider>
    </VisionAidProvider>
  );
}
