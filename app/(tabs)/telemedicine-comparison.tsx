import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import type { TelemedicineProvider } from "@/lib/virtual-care-types";

export default function TelemedicineComparisonScreen() {
  const colors = useColors();
  const [providers, setProviders] = useState<TelemedicineProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [userHasInsurance, setUserHasInsurance] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<TelemedicineProvider | null>(null);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      // Mock data - will be replaced with real API call
      const mockProviders: TelemedicineProvider[] = [
        {
          id: "teladoc",
          name: "Teladoc Health",
          description: "24/7 virtual healthcare with comprehensive services",
          cashPrice: 89,
          insurancePrice: 0,
          insuranceCopay: 20,
          website: "https://www.teladochealth.com",
          availability: "24/7",
          waitTime: "15-30 minutes",
          features: [
            "Video consultations",
            "Phone consultations",
            "Prescription services",
            "Mental health support",
          ],
          specialties: ["General Practice", "Urgent Care", "Mental Health", "Dermatology"],
        },
        {
          id: "amwell",
          name: "Amwell",
          description: "On-demand telehealth with specialist network",
          cashPrice: 89,
          insurancePrice: 0,
          insuranceCopay: 25,
          website: "https://www.amwell.com",
          availability: "24/7",
          waitTime: "15-45 minutes",
          features: [
            "Video consultations",
            "Phone consultations",
            "Specialist access",
            "Insurance integration",
          ],
          specialties: ["General Practice", "Behavioral Health", "Dermatology", "Cardiology"],
        },
        {
          id: "mdlive",
          name: "MDLive",
          description: "Affordable telemedicine with behavioral health focus",
          cashPrice: 75,
          insurancePrice: 0,
          insuranceCopay: 15,
          website: "https://www.mdlive.com",
          availability: "24/7",
          waitTime: "10-30 minutes",
          features: [
            "Video consultations",
            "Phone consultations",
            "Behavioral health",
            "Urgent care",
          ],
          specialties: ["General Practice", "Behavioral Health", "Urgent Care"],
        },
        {
          id: "sesame_care",
          name: "Sesame Care",
          description: "Affordable direct-pay telemedicine",
          cashPrice: 37,
          insurancePrice: 0,
          insuranceCopay: 20,
          website: "https://sesamecare.com",
          availability: "Same-day",
          waitTime: "Minutes to hours",
          features: [
            "Video consultations",
            "Prescription services",
            "No insurance required",
            "Fast access",
          ],
          specialties: ["General Practice", "Urgent Care", "Dermatology", "Mental Health"],
        },
      ];

      setProviders(mockProviders);
    } catch (error) {
      console.error("Error loading providers:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSavings = (cashPrice: number, copay: number) => {
    const savings = cashPrice - copay;
    const percentage = (savings / cashPrice) * 100;
    return { savings, percentage };
  };

  const handleProviderSelect = (provider: TelemedicineProvider) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedProvider(provider);
  };

  const PriceCard = ({ provider }: { provider: TelemedicineProvider }) => {
    const cashPrice = provider.cashPrice;
    const copay = userHasInsurance ? provider.insuranceCopay : provider.cashPrice;
    const { savings, percentage } = calculateSavings(cashPrice, copay);
    const isBestOption = userHasInsurance && savings > 0;

    return (
      <Pressable
        onPress={() => handleProviderSelect(provider)}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View
          className={cn(
            "mb-4 rounded-2xl p-4 border",
            isBestOption
              ? "border-success bg-success/10"
              : "border-border bg-surface"
          )}
        >
          {/* Header */}
          <View className="mb-3">
            <Text className="text-lg font-bold text-foreground">{provider.name}</Text>
            <Text className="text-sm text-muted mt-1">{provider.description}</Text>
          </View>

          {/* Availability */}
          <View className="flex-row gap-4 mb-4 pb-4 border-b border-border">
            <View>
              <Text className="text-xs text-muted mb-1">Availability</Text>
              <Text className="text-sm font-semibold text-foreground">
                {provider.availability}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted mb-1">Wait Time</Text>
              <Text className="text-sm font-semibold text-foreground">
                {provider.waitTime}
              </Text>
            </View>
          </View>

          {/* Price Comparison - Side by Side */}
          <View className="flex-row gap-3 mb-4">
            {/* Cash Price */}
            <View className="flex-1 rounded-lg bg-background p-3">
              <Text className="text-xs text-muted font-semibold mb-2">CASH PRICE</Text>
              <Text className="text-2xl font-bold text-foreground">
                ${cashPrice}
              </Text>
              <Text className="text-xs text-muted mt-1">per visit</Text>
            </View>

            {/* Insurance Price */}
            <View
              className={cn(
                "flex-1 rounded-lg p-3",
                isBestOption ? "bg-success/20" : "bg-background"
              )}
            >
              <Text className="text-xs text-muted font-semibold mb-2">
                WITH INSURANCE
              </Text>
              <Text
                className={cn(
                  "text-2xl font-bold",
                  isBestOption ? "text-success" : "text-foreground"
                )}
              >
                ${copay}
              </Text>
              <Text className="text-xs text-muted mt-1">copay</Text>
            </View>
          </View>

          {/* Savings Badge */}
          {isBestOption && savings > 0 && (
            <View className="bg-success/20 rounded-lg p-3 mb-4">
              <Text className="text-sm font-bold text-success">
                Save ${savings.toFixed(0)} ({percentage.toFixed(0)}%)
              </Text>
              <Text className="text-xs text-success/80 mt-1">
                with insurance vs cash
              </Text>
            </View>
          )}

          {/* Features */}
          <View className="mb-3">
            <Text className="text-xs text-muted font-semibold mb-2">KEY FEATURES</Text>
            <View className="flex-row flex-wrap gap-2">
              {provider.features.slice(0, 3).map((feature, idx) => (
                <View key={idx} className="bg-background rounded-full px-3 py-1">
                  <Text className="text-xs text-foreground">{feature}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* CTA Button */}
          <Pressable
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            className="bg-primary rounded-lg py-3 items-center"
          >
            <Text className="text-background font-semibold">Learn More</Text>
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Telemedicine</Text>
          <Text className="text-base text-muted">
            Compare prices across top providers
          </Text>
        </View>

        {/* Insurance Toggle */}
        <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
          <Text className="text-sm font-semibold text-foreground mb-3">
            Do you have insurance?
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => {
                setUserHasInsurance(false);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className={cn(
                "flex-1 rounded-lg py-2 items-center border",
                !userHasInsurance
                  ? "bg-primary border-primary"
                  : "bg-background border-border"
              )}
            >
              <Text
                className={cn(
                  "font-semibold",
                  !userHasInsurance ? "text-background" : "text-foreground"
                )}
              >
                No
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setUserHasInsurance(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className={cn(
                "flex-1 rounded-lg py-2 items-center border",
                userHasInsurance
                  ? "bg-primary border-primary"
                  : "bg-background border-border"
              )}
            >
              <Text
                className={cn(
                  "font-semibold",
                  userHasInsurance ? "text-background" : "text-foreground"
                )}
              >
                Yes
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Price Comparison */}
        {loading ? (
          <View className="flex-1 justify-center items-center py-12">
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <View>
            {providers.map((provider) => (
              <PriceCard key={provider.id} provider={provider} />
            ))}

            {/* Best Value Indicator */}
            <View className="bg-primary/10 rounded-lg p-4 mt-6 border border-primary/30">
              <Text className="text-sm font-bold text-primary mb-2">💡 Smart Tip</Text>
              <Text className="text-sm text-foreground">
                {userHasInsurance
                  ? "Sesame Care offers the lowest copay at $20, but check your insurance coverage first."
                  : "Sesame Care is the most affordable option at $37 per visit for uninsured patients."}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
