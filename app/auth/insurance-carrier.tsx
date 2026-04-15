import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useMemo } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";

// Major insurance carriers in the US
const INSURANCE_CARRIERS = [
  { id: "aetna", name: "Aetna", code: "AETNA" },
  { id: "anthem", name: "Anthem Blue Cross Blue Shield", code: "ANTHEM" },
  { id: "cigna", name: "Cigna", code: "CIGNA" },
  { id: "humana", name: "Humana", code: "HUMANA" },
  { id: "united", name: "UnitedHealthcare", code: "UNITED" },
  { id: "kaiser", name: "Kaiser Permanente", code: "KAISER" },
  { id: "bcbs", name: "Blue Cross Blue Shield", code: "BCBS" },
  { id: "tricare", name: "TRICARE", code: "TRICARE" },
  { id: "medicaid", name: "Medicaid", code: "MEDICAID" },
  { id: "medicare", name: "Medicare", code: "MEDICARE" },
  { id: "other", name: "Other Insurance", code: "OTHER" },
];

export default function InsuranceCarrierScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filteredCarriers = useMemo(() => {
    if (!searchText.trim()) return INSURANCE_CARRIERS;
    return INSURANCE_CARRIERS.filter((carrier) =>
      carrier.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText]);

  const handleContinue = () => {
    if (!selectedCarrier) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setIsLoading(true);
    // Navigate to member ID screen with selected carrier
    router.push({
      pathname: "/auth/insurance-member-id",
      params: { carrierId: selectedCarrier },
    });
    setIsLoading(false);
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 p-6 gap-4">
        {/* Header */}
        <View className="gap-2">
          <Text className="text-3xl font-bold text-foreground">Select Your Carrier</Text>
          <Text className="text-base text-muted">Search for your insurance provider</Text>
        </View>

        {/* Search Input */}
        <FocusedTextInput
          placeholder="Search carriers..."
          value={searchText}
          onChangeText={setSearchText}
        />

        {/* Carrier List */}
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-3">
            {filteredCarriers.length > 0 ? (
              filteredCarriers.map((carrier) => (
                <CarrierOption
                  key={carrier.id}
                  selected={selectedCarrier === carrier.id}
                  onPress={() => setSelectedCarrier(carrier.id)}
                  name={carrier.name}
                  colors={colors}
                />
              ))
            ) : (
              <View className="items-center justify-center py-8">
                <Text className="text-muted">No carriers found</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View className="gap-3">
          <TouchableOpacity
            onPress={handleContinue}
            disabled={!selectedCarrier || isLoading}
            style={{
              backgroundColor: selectedCarrier ? colors.primary : colors.border,
              borderRadius: 8,
              padding: 16,
              opacity: selectedCarrier && !isLoading ? 1 : 0.5,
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
    </ScreenContainer>
  );
}

interface CarrierOptionProps {
  selected: boolean;
  onPress: () => void;
  name: string;
  colors: any;
}

function CarrierOption({ selected, onPress, name, colors }: CarrierOptionProps) {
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
      }}
    >
      <View className="flex-1">
        <Text className="font-semibold text-foreground">{name}</Text>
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
