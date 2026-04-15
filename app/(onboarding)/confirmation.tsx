import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { trpc } from "@/lib/trpc";

export default function OnboardingConfirmation() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();
  
  const isInsured = params.insured === "true";
  const carrier = params.carrier as string;
  const memberId = params.memberId as string;
  const planId = params.planId as string;

  const [isLoading, setIsLoading] = useState(false);
  const saveInsuranceMutation = trpc.user.saveInsuranceProfile.useMutation();

  const handleComplete = async () => {
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    try {
      if (isInsured && carrier && memberId) {
        // Save insurance profile to database
        await saveInsuranceMutation.mutateAsync({
          carrierName: carrier,
          memberID: memberId,
          planID: planId || undefined,
          planName: undefined,
          planType: "PPO", // Default to PPO, can be enhanced later
          copay: 0, // Will be populated from API later
          deductible: 0,
          outOfPocketMax: 0,
        });
      }
      
      // Navigate to home after successful save
      setTimeout(() => {
        router.replace("/(tabs)");
      }, 500);
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-6 justify-center">
            {/* Success Icon */}
            <View className="items-center">
              <View
                className="w-20 h-20 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.primary }}
              >
                <Text className="text-4xl">✓</Text>
              </View>
            </View>

            {/* Title */}
            <View className="items-center gap-2">
              <Text className="text-2xl font-bold text-foreground text-center">
                You're all set!
              </Text>
              <Text className="text-base text-muted text-center">
                Your profile is ready. Let's start finding you better prices.
              </Text>
            </View>

            {/* Summary */}
            <View className="bg-surface rounded-xl p-6 gap-4 border border-border">
              {isInsured ? (
                <>
                  <View className="gap-1">
                    <Text className="text-xs font-semibold text-muted uppercase">Insurance Carrier</Text>
                    <Text className="text-base font-medium text-foreground">{carrier}</Text>
                  </View>
                  <View className="h-px bg-border" />
                  <View className="gap-1">
                    <Text className="text-xs font-semibold text-muted uppercase">Member ID</Text>
                    <Text className="text-base font-medium text-foreground">
                      {memberId.slice(-4).padStart(memberId.length, "•")}
                    </Text>
                  </View>
                  {planId && planId !== "unknown" && (
                    <>
                      <View className="h-px bg-border" />
                      <View className="gap-1">
                        <Text className="text-xs font-semibold text-muted uppercase">Plan ID</Text>
                        <Text className="text-base font-medium text-foreground">{planId}</Text>
                      </View>
                    </>
                  )}
                </>
              ) : (
                <View className="gap-1">
                  <Text className="text-xs font-semibold text-muted uppercase">Status</Text>
                  <Text className="text-base font-medium text-foreground">Uninsured</Text>
                </View>
              )}
            </View>

            {/* What's Next */}
            <View className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 gap-3">
              <Text className="text-sm font-semibold text-blue-900 dark:text-blue-200">What's next?</Text>
              <View className="gap-2">
                <View className="flex-row gap-3">
                  <Text className="text-lg font-bold text-blue-900 dark:text-blue-200">1</Text>
                  <Text className="flex-1 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                    Search for medications or procedures to see prices
                  </Text>
                </View>
                <View className="flex-row gap-3">
                  <Text className="text-lg font-bold text-blue-900 dark:text-blue-200">2</Text>
                  <Text className="flex-1 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                    Compare your copay to cash prices
                  </Text>
                </View>
                <View className="flex-row gap-3">
                  <Text className="text-lg font-bold text-blue-900 dark:text-blue-200">3</Text>
                  <Text className="flex-1 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                    Get alerts when cheaper options are available
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Complete Button */}
        <Pressable
          onPress={handleComplete}
          disabled={isLoading || saveInsuranceMutation.isPending}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              opacity: pressed && !isLoading && !saveInsuranceMutation.isPending ? 0.9 : isLoading || saveInsuranceMutation.isPending ? 0.6 : 1,
              transform: [{ scale: pressed && !isLoading && !saveInsuranceMutation.isPending ? 0.98 : 1 }],
            },
          ]}
          className="rounded-lg p-4 active:opacity-80"
        >
          <Text className="text-center font-semibold text-white">
            {isLoading || saveInsuranceMutation.isPending ? "Setting up..." : "Get Started"}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
