import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";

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

export default function InsuranceMemberIdScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();
  const carrierId = params.carrierId as string;
  const carrierName = CARRIER_NAMES[carrierId] || "Your Insurance";

  const [memberId, setMemberId] = useState("");
  const [groupNumber, setGroupNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!memberId.trim()) {
      Alert.alert("Error", "Please enter your member ID");
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setIsLoading(true);
    try {
      // Navigate to confirmation screen with collected data
      router.push({
        pathname: "/auth/insurance-confirm",
        params: {
          carrierId,
          memberId,
          groupNumber: groupNumber || "",
        },
      });
    } catch (error) {
      Alert.alert("Error", "Failed to proceed. Please try again.");
    } finally {
      setIsLoading(false);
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
        <View className="flex-1 p-6 justify-center gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Member Information</Text>
            <Text className="text-base text-muted">Enter your {carrierName} details</Text>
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
              You can find this information on your insurance card or in your carrier's online portal.
            </Text>
          </View>

          {/* Form Fields */}
          <View className="gap-4">
            {/* Member ID Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Member ID *</Text>
              <FocusedTextInput
                placeholder="Enter your member ID"
                value={memberId}
                onChangeText={setMemberId}
                editable={!isLoading}
              />
            </View>

            {/* Group Number Input (Optional) */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Group Number (Optional)</Text>
              <FocusedTextInput
                placeholder="Enter your group number"
                value={groupNumber}
                onChangeText={setGroupNumber}
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View className="gap-3 mt-4">
            <TouchableOpacity
              onPress={handleContinue}
              disabled={!memberId.trim() || isLoading}
              style={{
                backgroundColor: memberId.trim() ? colors.primary : colors.border,
                borderRadius: 8,
                padding: 16,
                opacity: memberId.trim() && !isLoading ? 1 : 0.5,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-semibold text-center text-base">
                  Continue
                </Text>
              )}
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
