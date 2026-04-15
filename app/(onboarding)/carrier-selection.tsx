import { ScrollView, Text, View, Pressable, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";
import { useState } from "react";
import * as Haptics from "expo-haptics";

const CARRIERS = [
  { name: "Blue Cross Blue Shield", id: "bcbs" },
  { name: "Aetna", id: "aetna" },
  { name: "UnitedHealth Group", id: "united" },
  { name: "Cigna", id: "cigna" },
  { name: "Humana", id: "humana" },
  { name: "Kaiser Permanente", id: "kaiser" },
  { name: "Anthem", id: "anthem" },
  { name: "Other", id: "other" },
];

export default function CarrierSelection() {
  const router = useRouter();
  const colors = useColors();
  const [selectedCarrier, setSelectedCarrier] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");

  const filteredCarriers = CARRIERS.filter((c) =>
    c.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleContinue = () => {
    if (!selectedCarrier) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`./member-id?carrier=${selectedCarrier}`);
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        {/* Header with Back Button */}
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">Select Carrier</Text>
          <BackButton />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View className="gap-6">
            {/* Progress Indicator */}
            <View className="gap-2">
              <View className="flex-row gap-2">
                <View className="h-1 flex-1 bg-primary rounded-full" />
                <View className="h-1 flex-1 bg-primary rounded-full" />
                <View className="h-1 flex-1 bg-border rounded-full" />
              </View>
              <Text className="text-xs text-muted">Step 2 of 3</Text>
            </View>

            {/* Search */}
            <TextInput
              placeholder="Search carriers..."
              placeholderTextColor={colors.muted}
              value={searchText}
              onChangeText={setSearchText}
              className="rounded-lg border border-border bg-surface px-4 py-3 text-foreground"
            />

            {/* Carriers List */}
            <View className="gap-3">
              {filteredCarriers.map((carrier) => (
                <Pressable
                  key={carrier.id}
                  onPress={() => {
                    setSelectedCarrier(carrier.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={({ pressed }) => [
                    {
                      backgroundColor:
                        selectedCarrier === carrier.id ? colors.primary : colors.surface,
                      borderColor: selectedCarrier === carrier.id ? colors.primary : colors.border,
                      borderWidth: 2,
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                  className="rounded-xl p-4 active:opacity-80"
                >
                  <Text
                    className={`text-base font-medium ${
                      selectedCarrier === carrier.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {carrier.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Continue Button */}
        <Pressable
          onPress={handleContinue}
          disabled={!selectedCarrier}
          style={({ pressed }) => [
            {
              backgroundColor: selectedCarrier ? colors.primary : colors.border,
              opacity: pressed && selectedCarrier ? 0.9 : 1,
              transform: [{ scale: pressed && selectedCarrier ? 0.98 : 1 }],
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
