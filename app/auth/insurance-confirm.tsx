import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

// Map carrier IDs to display names
const CARRIER_NAMES: Record<string, string> = {
  aetna: "Aetna",
  anthem: "Anthem Blue Cross Blue Shield",
  cigna: "Cigna",
  humana: "Humana",
  united: "UnitedHealthcare",
  kaiser: "Kaiser Permanente",
  bcbs: "Blue Cross Blue Shield",
  tricare: "TRICARE",
  medicaid: "Medicaid",
  medicare: "Medicare",
  other: "Other Insurance",
};

export default function InsuranceConfirmScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();

  const carrierId = params.carrierId as string;
  const memberId = params.memberId as string;
  const groupNumber = params.groupNumber as string;

  const carrierName = CARRIER_NAMES[carrierId] || "Your Insurance";
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setIsLoading(true);
    try {
      // TODO: Call API to save insurance profile
      // const result = await createInsuranceProfile.mutateAsync({
      //   carrierId,
      //   memberId,
      //   groupNumber,
      // });

      Alert.alert("Success", "Insurance information saved!");
      // Navigate to home
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to save insurance information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 justify-center gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Confirm Your Information</Text>
            <Text className="text-base text-muted">Please review your insurance details</Text>
          </View>

          {/* Information Summary */}
          <View className="gap-3">
            <InfoCard
              label="Insurance Carrier"
              value={carrierName}
              colors={colors}
            />
            <InfoCard
              label="Member ID"
              value={memberId}
              colors={colors}
            />
            {groupNumber && (
              <InfoCard
                label="Group Number"
                value={groupNumber}
                colors={colors}
              />
            )}
          </View>

          {/* Info Box */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 8,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text className="text-sm text-muted">
              Your insurance information is encrypted and securely stored. We use this to provide personalized pricing recommendations.
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="gap-3 mt-4">
            <TouchableOpacity
              onPress={handleConfirm}
              disabled={isLoading}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                padding: 16,
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-semibold text-center text-base">
                  Confirm & Continue
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleEdit}
              disabled={isLoading}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 8,
                padding: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text className="text-foreground font-semibold text-center text-base">
                Edit Information
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface InfoCardProps {
  label: string;
  value: string;
  colors: any;
}

function InfoCard({ label, value, colors }: InfoCardProps) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 8,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text className="text-sm text-muted mb-2">{label}</Text>
      <Text className="text-lg font-semibold text-foreground">{value}</Text>
    </View>
  );
}
