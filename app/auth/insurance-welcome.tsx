import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function InsuranceWelcomeScreen() {
  const router = useRouter();
  const colors = useColors();

  const handleGetStarted = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/auth/insurance-type");
  };

  const handleSkip = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Skip to home - user can add insurance later
    router.replace("/(tabs)");
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 justify-center gap-8">
          {/* Icon/Illustration */}
          <View className="items-center">
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: colors.primary,
                opacity: 0.1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text className="text-5xl">🏥</Text>
            </View>
          </View>

          {/* Welcome Message */}
          <View className="gap-3">
            <Text className="text-4xl font-bold text-foreground text-center">
              Add Your Insurance
            </Text>
            <Text className="text-base text-muted text-center leading-relaxed">
              We'll help you find the lowest-cost care options based on your specific insurance plan.
            </Text>
          </View>

          {/* Benefits List */}
          <View className="gap-4">
            <BenefitItem
              icon="💰"
              title="Save Money"
              description="See cash prices vs insurance copays"
              colors={colors}
            />
            <BenefitItem
              icon="🔍"
              title="Price Transparency"
              description="Compare facility fees across providers"
              colors={colors}
            />
            <BenefitItem
              icon="📊"
              title="Track Deductible"
              description="Monitor your deductible progress in real-time"
              colors={colors}
            />
          </View>

          {/* Action Buttons */}
          <View className="gap-3 mt-4">
            <TouchableOpacity
              onPress={handleGetStarted}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                padding: 16,
              }}
            >
              <Text className="text-white font-semibold text-center text-base">
                Add Insurance
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSkip}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 8,
                padding: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text className="text-foreground font-semibold text-center text-base">
                Skip for Now
              </Text>
            </TouchableOpacity>
          </View>

          {/* Info Text */}
          <Text className="text-xs text-muted text-center">
            You can add insurance information anytime in Settings
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface BenefitItemProps {
  icon: string;
  title: string;
  description: string;
  colors: any;
}

function BenefitItem({ icon, title, description, colors }: BenefitItemProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 12,
        padding: 12,
        backgroundColor: colors.surface,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text className="text-2xl">{icon}</Text>
      <View className="flex-1">
        <Text className="font-semibold text-foreground">{title}</Text>
        <Text className="text-sm text-muted mt-1">{description}</Text>
      </View>
    </View>
  );
}
