import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";
import * as Haptics from "expo-haptics";

export default function InsuranceStatus() {
  const router = useRouter();
  const colors = useColors();

  const handleCarrierSelection = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("./carrier-selection");
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        {/* Header with Back Button */}
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">Insurance Details</Text>
          <BackButton />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-6">
            {/* Progress Indicator */}
            <View className="gap-2">
              <View className="flex-row gap-2">
                <View className="h-1 flex-1 bg-primary rounded-full" />
                <View className="h-1 flex-1 bg-border rounded-full" />
                <View className="h-1 flex-1 bg-border rounded-full" />
              </View>
              <Text className="text-xs text-muted">Step 1 of 3</Text>
            </View>

            {/* Title */}
            <View className="gap-2">
              <Text className="text-xl font-semibold text-foreground">Which insurance carrier do you have?</Text>
              <Text className="text-sm text-muted">
                Select your insurance company to help us find the best prices for you.
              </Text>
            </View>

            {/* Carriers List */}
            <View className="gap-3">
              {[
                { name: "Blue Cross Blue Shield", id: "bcbs" },
                { name: "Aetna", id: "aetna" },
                { name: "UnitedHealth Group", id: "united" },
                { name: "Cigna", id: "cigna" },
                { name: "Humana", id: "humana" },
                { name: "Kaiser Permanente", id: "kaiser" },
                { name: "Anthem", id: "anthem" },
                { name: "Other", id: "other" },
              ].map((carrier) => (
                <Pressable
                  key={carrier.id}
                  onPress={handleCarrierSelection}
                  style={({ pressed }) => [
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                  className="rounded-xl p-4 active:opacity-80"
                >
                  <Text className="text-base font-medium text-foreground">{carrier.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
