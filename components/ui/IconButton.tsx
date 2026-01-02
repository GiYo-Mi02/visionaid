import { Pressable, PressableProps } from "react-native";
import * as Haptics from "expo-haptics";

interface IconButtonProps extends PressableProps {
  icon: React.ReactNode;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "primary" | "ghost";
}

const sizeClasses = {
  sm: "w-10 h-10",
  md: "w-12 h-12",
  lg: "w-16 h-16",
};

const variantClasses = {
  default: "bg-[#1A2332] border border-[#243447]",
  primary: "bg-[#00A8FF]",
  ghost: "bg-transparent",
};

export function IconButton({
  icon,
  size = "md",
  variant = "default",
  onPress,
  accessibilityLabel,
  ...props
}: IconButtonProps) {
  const handlePress = (e: any) => {
    Haptics.selectionAsync();
    onPress?.(e);
  };

  return (
    <Pressable
      onPress={handlePress}
      className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-full items-center justify-center active:opacity-70`}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      {...props}
    >
      {icon}
    </Pressable>
  );
}
