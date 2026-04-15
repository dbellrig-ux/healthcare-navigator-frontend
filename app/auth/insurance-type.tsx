import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

type InsuranceType = "yes" | "no" | "self-insured" | null;

export default function InsuranceTypeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedType, setSelectedType] = useState<InsuranceType>(null);

  const handleContinue = () => {
    if (!selectedType) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (selectedType === "self-insured") {
      // Self-insured users skip to home
      router.replace("/(tabs)");
    } else if (selectedType === "yes") {
      // Users with insurance go to carrier selection
      router.push("/auth/insurance-carrier");
    } else {
      // Users without insurance go to home
      router.replace("/(tabs)");
    }
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 justify-center gap-8">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Do you have insurance?</Text>
            <Text className="text-base text-muted">This helps us show you the best pricing options</Text>
          </View>

          {/* Insurance Type Options */}
          <View className="gap-4">
            <InsuranceTypeOption
              selected={selectedType === "yes"}
              onPress={() => setSelectedType("yes")}
              icon="🏢"
              title="Yes, I have insurance"
              description="I have a health insurance plan from an employer or marketplace"
              colors={colors}
            />

            <InsuranceTypeOption
              selected={selectedType === "self-insured"}
              onPress={() => setSelectedType("self-insured")}
              icon="💼"
              title="I'm self-insured"
              description="I pay out-of-pocket for medical expenses"
              colors={colors}
            />

            <InsuranceTypeOption
              selected={selectedType === "no"}
              onPress={() => setSelectedType("no")}
              icon="❌"
              title="No insurance"
              description="I don't have health insurance coverage"
              colors={colors}
            />
          </View>

          {/* Action Buttons */}
          <View className="gap-3 mt-4">
            <TouchableOpacity
              onPress={handleContinue}
              disabled={!selectedType}
              style={{
                backgroundColor: selectedType ? colors.primary : colors.border,
                borderRadius: 8,
                padding: 16,
                opacity: selectedType ? 1 : 0.5,
              }}
            >
              <Text className="text-white font-semibold text-center text-base">
                Continue
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBack}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 8,
                padding: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text className="text-foreground font-semibold text-center text-base">
                Back
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface InsuranceTypeOptionProps {
  selected: boolean;
  onPress: () => void;
  icon: string;
  title: string;
  description: string;
  colors: any;
}

function InsuranceTypeOption({
  selected,
  onPress,
  icon,
  title,
  description,
  colors,
}: InsuranceTypeOptionProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        gap: 12,
        padding: 16,
        backgroundColor: colors.surface,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: selected ? colors.primary : colors.border,
        opacity: 1,
      }}
    >
      <Text className="text-3xl">{icon}</Text>
      <View className="flex-1">
        <Text className="font-semibold text-foreground">{title}</Text>
        <Text className="text-sm text-muted mt-1">{description}</Text>
      </View>
      {selected && (
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: colors.primary,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text className="text-white font-bold text-sm">✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
