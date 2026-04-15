import { Pressable, View, Text } from "react-native";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export interface BackButtonProps {
  onPress?: () => void;
  label?: string;
}

/**
 * Reusable back button component for navigating back to previous screen
 * Provides haptic feedback and consistent styling across the app
 */
export function BackButton({ onPress, label = "Back" }: BackButtonProps) {
  const router = useRouter();
  const colors = useColors();

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (onPress) {
      onPress();
    } else {
      // Navigate to home instead of back
      router.push("/" as any);
    }
  };

  return (
    <View className="flex-row items-center justify-between w-full">
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          { opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <View className="flex-row items-center gap-2">
          <IconSymbol name="chevron.left" size={24} color={colors.primary} />
        </View>
      </Pressable>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          { opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <Text className="text-3xl font-bold text-foreground px-2">X</Text>
      </Pressable>
    </View>
  );
}
