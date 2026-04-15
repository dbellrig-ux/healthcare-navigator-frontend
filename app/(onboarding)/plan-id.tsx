import { ScrollView, Text, View, Pressable, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";
import { useState } from "react";
import * as Haptics from "expo-haptics";

export default function PlanIdScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();
  const carrier = params.carrier as string;
  const memberId = params.memberId as string;

  const [planId, setPlanId] = useState("");

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(
      `./confirmation?carrier=${carrier}&memberId=${memberId}&planId=${planId || "unknown"}&insured=true`
    );
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        {/* Header with Back Button */}
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">Plan ID</Text>
          <BackButton />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-6">
            {/* Title */}
            <View className="gap-2">
              <Text className="text-xl font-semibold text-foreground">What's your Plan ID? (Optional)</Text>
              <Text className="text-sm text-muted">
                This helps us look up your specific plan benefits. If you don't have it, we can look it up later.
              </Text>
            </View>

            {/* Input */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Plan ID</Text>
              <TextInput
                placeholder="Enter your Plan ID (optional)"
                placeholderTextColor={colors.muted}
                value={planId}
                onChangeText={setPlanId}
                className="rounded-lg border border-border bg-surface px-4 py-3 text-foreground"
              />
            </View>

            {/* Info Box */}
            <View className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 gap-2">
              <Text className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                💡 Where to find your Plan ID
              </Text>
              <Text className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                • On your insurance card (sometimes labeled as "Group Number" or "Plan Number"){"\n"}
                • In your insurance company's online portal{"\n"}
                • In your insurance documents
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Continue Button */}
        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          className="rounded-lg p-4 active:opacity-80"
        >
          <Text className="text-center font-semibold text-white">Complete Setup</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
