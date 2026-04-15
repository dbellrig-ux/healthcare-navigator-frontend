import { ScrollView, Text, View, Pressable, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";
import { useState } from "react";
import * as Haptics from "expo-haptics";

export default function MemberIdScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();
  const carrier = params.carrier as string;

  const [memberId, setMemberId] = useState("");

  const handleContinue = () => {
    if (!memberId.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`./plan-id?carrier=${carrier}&memberId=${memberId}`);
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        {/* Header with Back Button */}
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">Member ID</Text>
          <BackButton />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-6">
            {/* Progress Indicator */}
            <View className="gap-2">
              <View className="flex-row gap-2">
                <View className="h-1 flex-1 bg-primary rounded-full" />
                <View className="h-1 flex-1 bg-primary rounded-full" />
                <View className="h-1 flex-1 bg-primary rounded-full" />
              </View>
              <Text className="text-xs text-muted">Step 3 of 3</Text>
            </View>

            {/* Title */}
            <View className="gap-2">
              <Text className="text-xl font-semibold text-foreground">What's your Member ID?</Text>
              <Text className="text-sm text-muted">
                You can find this on your insurance card. It's usually a number or alphanumeric code.
              </Text>
            </View>

            {/* Input */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Member ID</Text>
              <TextInput
                placeholder="Enter your Member ID"
                placeholderTextColor={colors.muted}
                value={memberId}
                onChangeText={setMemberId}
                className="rounded-lg border border-border bg-surface px-4 py-3 text-foreground"
              />
            </View>

            {/* Info Box */}
            <View className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 gap-2">
              <Text className="text-sm font-semibold text-blue-900 dark:text-blue-200">
                🔒 Your data is secure
              </Text>
              <Text className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
                We only use your Member ID to look up your plan benefits and copay information. Your data is never shared.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Continue Button */}
        <Pressable
          onPress={handleContinue}
          disabled={!memberId.trim()}
          style={({ pressed }) => [
            {
              backgroundColor: memberId.trim() ? colors.primary : colors.border,
              opacity: pressed && memberId.trim() ? 0.9 : 1,
              transform: [{ scale: pressed && memberId.trim() ? 0.98 : 1 }],
            },
          ]}
          className="rounded-lg p-4 active:opacity-80"
        >
          <Text className="text-center font-semibold text-white">Continue</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
