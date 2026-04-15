import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  onClose?: () => void;
}

export function ScreenHeader({ title, showBack = false, onClose }: ScreenHeaderProps) {
  const router = useRouter();
  const colors = useColors();

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      router.back();
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View className="flex-row items-center justify-between mb-6 px-4 pt-4">
      <View className="flex-1">
        {showBack ? (
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
        ) : (
          <Text className="text-2xl font-bold text-foreground">{title}</Text>
        )}
      </View>

      <Text className="text-xl font-semibold text-foreground flex-1 text-center">{title}</Text>

      <Pressable
        onPress={handleClose}
        style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        className="w-8 h-8 items-center justify-center"
      >
        <Text className="text-2xl font-bold text-foreground">×</Text>
      </Pressable>
    </View>
  );
}
