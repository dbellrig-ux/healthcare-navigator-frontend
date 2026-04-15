import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import type { MentalHealthServiceOption } from "@/lib/virtual-care-types";

export default function MentalHealthComparisonScreen() {
  const colors = useColors();
  const [providers, setProviders] = useState<MentalHealthServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [userHasInsurance, setUserHasInsurance] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<"weekly" | "monthly">("weekly");
  const [selectedProvider, setSelectedProvider] = useState<MentalHealthServiceOption | null>(null);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      // Mock data - will be replaced with real API call
      const mockProviders: MentalHealthServiceOption[] = [
        {
          id: "talkspace",
          name: "Talkspace",
          description: "#1 rated online therapy with 1M+ users",
          pricing: {
            weekly: {
              cash: 69,
              insurance: 0,
              insuranceCopay: 20,
            },
            monthly: {
              cash: 299,
              insurance: 0,
              insuranceCopay: 0,
            },
          },
          therapyTypes: [
            "Individual Therapy",
            "Couples Therapy",
            "Psychiatry",
            "Medication Management",
          ],
          psychiatryAvailable: true,
          medicationManagement: true,
          website: "https://www.talkspace.com",
          providerCount: 85000,
          specializations: [
            "Depression",
            "Anxiety",
            "Relationships",
            "Trauma",
            "PTSD",
            "OCD",
          ],
          features: [
            "Video sessions",
            "Phone sessions",
            "Unlimited messaging",
            "Insurance integration",
          ],
          rating: 4.8,
          reviewCount: 60000,
        },
        {
          id: "betterhelp",
          name: "BetterHelp",
          description: "Affordable online therapy with large provider network",
          pricing: {
            weekly: {
              cash: 60,
              insurance: 0,
              insuranceCopay: 15,
            },
            monthly: {
              cash: 240,
              insurance: 0,
              insuranceCopay: 0,
            },
          },
          therapyTypes: [
            "Individual Therapy",
            "Couples Therapy",
            "Teen Therapy (Limited)",
          ],
          psychiatryAvailable: false,
          medicationManagement: false,
          website: "https://www.betterhelp.com",
          providerCount: 30000,
          specializations: [
            "Anxiety",
            "Depression",
            "Relationships",
            "Stress",
            "Family Conflict",
            "Grief",
          ],
          features: [
            "Video sessions",
            "Phone sessions",
            "Chat sessions",
            "Flexible scheduling",
          ],
          rating: 4.6,
          reviewCount: 50000,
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

  const handleProviderSelect = (provider: MentalHealthServiceOption) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedProvider(provider);
  };

  const PriceCard = ({ provider }: { provider: MentalHealthServiceOption }) => {
    const pricing = billingPeriod === "weekly" ? provider.pricing.weekly : (provider.pricing.monthly || provider.pricing.weekly);
    const cashPrice = pricing?.cash || 0;
    const copay = userHasInsurance ? (pricing?.insuranceCopay || 0) : (pricing?.cash || 0);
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
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-lg font-bold text-foreground">{provider.name}</Text>
              <View className="flex-row items-center gap-1">
                <Text className="text-sm font-bold text-foreground">
                  {provider.rating}
                </Text>
                <Text className="text-sm">⭐</Text>
              </View>
            </View>
            <Text className="text-sm text-muted">{provider.description}</Text>
          </View>

          {/* Services Info */}
          <View className="flex-row gap-4 mb-4 pb-4 border-b border-border">
            <View>
              <Text className="text-xs text-muted mb-1">Providers</Text>
              <Text className="text-sm font-semibold text-foreground">
                {(provider.providerCount / 1000).toFixed(0)}k+
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted mb-1">Psychiatry</Text>
              <Text className="text-sm font-semibold text-foreground">
                {provider.psychiatryAvailable ? "Yes" : "No"}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted mb-1">Medication Mgmt</Text>
              <Text className="text-sm font-semibold text-foreground">
                {provider.medicationManagement ? "Yes" : "No"}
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
              <Text className="text-xs text-muted mt-1">
                per {billingPeriod}
              </Text>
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
              <Text className="text-xs text-muted mt-1">
                per {billingPeriod}
              </Text>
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

          {/* Therapy Types */}
          <View className="mb-3">
            <Text className="text-xs text-muted font-semibold mb-2">THERAPY TYPES</Text>
            <View className="flex-row flex-wrap gap-2">
              {provider.therapyTypes.map((type, idx) => (
                <View key={idx} className="bg-background rounded-full px-3 py-1">
                  <Text className="text-xs text-foreground">{type}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Top Specializations */}
          <View className="mb-4">
            <Text className="text-xs text-muted font-semibold mb-2">SPECIALIZATIONS</Text>
            <View className="flex-row flex-wrap gap-2">
              {provider.specializations.slice(0, 4).map((spec, idx) => (
                <View key={idx} className="bg-primary/10 rounded-full px-3 py-1">
                  <Text className="text-xs text-primary">{spec}</Text>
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
            <Text className="text-background font-semibold">Get Started</Text>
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
          <Text className="text-3xl font-bold text-foreground mb-2">Mental Health</Text>
          <Text className="text-base text-muted">
            Find affordable therapy and counseling
          </Text>
        </View>

        {/* Billing Period Toggle */}
        <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
          <Text className="text-sm font-semibold text-foreground mb-3">
            Billing Period
          </Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => {
                setBillingPeriod("weekly");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className={cn(
                "flex-1 rounded-lg py-2 items-center border",
                billingPeriod === "weekly"
                  ? "bg-primary border-primary"
                  : "bg-background border-border"
              )}
            >
              <Text
                className={cn(
                  "font-semibold",
                  billingPeriod === "weekly" ? "text-background" : "text-foreground"
                )}
              >
                Weekly
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setBillingPeriod("monthly");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className={cn(
                "flex-1 rounded-lg py-2 items-center border",
                billingPeriod === "monthly"
                  ? "bg-primary border-primary"
                  : "bg-background border-border"
              )}
            >
              <Text
                className={cn(
                  "font-semibold",
                  billingPeriod === "monthly" ? "text-background" : "text-foreground"
                )}
              >
                Monthly
              </Text>
            </Pressable>
          </View>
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

            {/* Comparison Info */}
            <View className="bg-primary/10 rounded-lg p-4 mt-6 border border-primary/30">
              <Text className="text-sm font-bold text-primary mb-2">💡 Key Differences</Text>
              <Text className="text-sm text-foreground mb-2">
                <Text className="font-bold">Talkspace:</Text> Offers psychiatry and medication management
              </Text>
              <Text className="text-sm text-foreground">
                <Text className="font-bold">BetterHelp:</Text> More affordable, therapy-focused only
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
