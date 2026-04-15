import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";

export default function OnboardingWelcome() {
  const router = useRouter();
  const colors = useColors();

  const handleInsured = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("./insurance-status");
  };

  const handleUninsured = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("./confirmation?insured=false");
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-center gap-8">
          {/* Welcome Header */}
          <View className="items-center gap-4">
            <Text className="text-4xl font-bold text-foreground">Welcome to Healthcare Navigator</Text>
            <Text className="text-base text-muted text-center leading-relaxed">
              Let's set up your profile to find the best prices for your healthcare needs.
            </Text>
          </View>

          {/* Insurance Status Selection */}
          <View className="gap-4">
            <Text className="text-lg font-semibold text-foreground">Do you have health insurance?</Text>

            {/* Insured Option */}
            <Pressable
              onPress={handleInsured}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
              className="rounded-2xl p-6 active:opacity-80"
            >
              <Text className="text-lg font-semibold text-white mb-2">Yes, I have insurance</Text>
              <Text className="text-sm text-white opacity-90">
                We'll help you compare your copay to cash prices and find the best deals.
              </Text>
            </Pressable>

            {/* Uninsured Option */}
            <Pressable
              onPress={handleUninsured}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 2,
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
              className="rounded-2xl p-6 active:opacity-80"
            >
              <Text className="text-lg font-semibold text-foreground mb-2">No insurance</Text>
              <Text className="text-sm text-muted">
                We'll show you cash prices, discounts, and the cheapest options available.
              </Text>
            </Pressable>
          </View>

          {/* Info Section */}
          <View className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 gap-2">
            <Text className="text-sm font-semibold text-blue-900 dark:text-blue-200">💡 Why this matters</Text>
            <Text className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
              Your insurance information helps us compare your copay to cash prices, so you can make the best choice for your wallet.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
