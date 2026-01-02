import { View, ViewProps } from "react-native";
import { BlurView } from "expo-blur";

interface GlassCardProps extends ViewProps {
  intensity?: number;
  tint?: "light" | "dark" | "default";
  children: React.ReactNode;
}

export function GlassCard({
  intensity = 40,
  tint = "dark",
  children,
  className,
  ...props
}: GlassCardProps) {
  return (
    <View
      className={`overflow-hidden rounded-2xl border border-[#243447] ${className}`}
      {...props}
    >
      <BlurView
        intensity={intensity}
        tint={tint}
        className="flex-1 bg-[#1A2332]/80"
      >
        {children}
      </BlurView>
    </View>
  );
}
