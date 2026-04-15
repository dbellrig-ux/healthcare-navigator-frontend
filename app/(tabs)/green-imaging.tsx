import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, Platform, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { FocusedTextInput } from "@/components/focused-text-input";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";
import { trpc } from "@/lib/trpc";
import { AppointmentBookingModal } from "@/components/appointment-booking-modal";

const PROCEDURES = [
  { code: "MRI", name: "MRI Scan" },
  { code: "XRAY", name: "X-Ray (Standard)" },
  { code: "CT", name: "CT Scan" },
  { code: "ULTRASOUND", name: "Ultrasound (Sonogram)" },
  { code: "MAMMOGRAM", name: "Mammogram" },
  { code: "BONE_DENSITY", name: "Bone Density (DEXA)" },
];

export default function GreenImagingScreen() {
  const colors = useColors();
  const [selectedProcedure, setSelectedProcedure] = useState("MRI");
  const [pricing, setPricing] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [userAccountId] = useState(1); // TODO: Get from auth context

  const { data: pricingData } = trpc.vendor.getProcedurePricing.useQuery(
    { vendorId: 1, procedureCode: selectedProcedure },
    { enabled: !!selectedProcedure }
  );

  useEffect(() => {
    if (pricingData) {
      setPricing(pricingData);
    }
  }, [pricingData]);

  const calculateSavings = (cashPrice: number, hospitalPrice: number) => {
    return Math.round(((hospitalPrice - cashPrice) / hospitalPrice) * 100);
  };

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <View className="mb-2">
          <BackButton />
        </View>

        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">Green Imaging</Text>
          <Text className="text-base text-muted leading-relaxed">Affordable medical imaging nationwide</Text>
          <Text className="text-sm text-success font-medium mt-2">💚 Nationwide Coverage • Board-Certified Radiologists</Text>
        </View>

        {/* Procedure Selector */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Select Procedure</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
            {PROCEDURES.map((proc) => (
              <Pressable
                key={proc.code}
                onPress={() => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setSelectedProcedure(proc.code);
                }}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
              >
                <View
                  className={`px-4 py-3 rounded-full ${
                    selectedProcedure === proc.code
                      ? "bg-primary"
                      : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      selectedProcedure === proc.code ? "text-white" : "text-foreground"
                    }`}
                  >
                    {proc.name}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Pricing Comparison */}
        {pricing ? (
          <View className="gap-4">
            {/* Cash Price Card */}
            <View className="bg-success/10 border border-success/30 rounded-2xl p-6">
              <Text className="text-sm text-success font-medium mb-2">Green Imaging Cash Price</Text>
              <Text className="text-4xl font-bold text-success mb-2">{formatPrice(pricing.cashPrice)}</Text>
              <Text className="text-xs text-success/80">Final price • No hidden fees • Includes radiologist</Text>
            </View>

            {/* Savings Comparison */}
            <View className="gap-3">
              {/* vs Hospital */}
              <View className="bg-surface rounded-xl p-4 border border-border">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-sm font-medium text-foreground">vs Hospital</Text>
                  <Text className="text-lg font-bold text-error">
                    {calculateSavings(pricing.cashPrice, pricing.hospitalPrice)}% savings
                  </Text>
                </View>
                <View className="flex-row justify-between items-center">
                  <Text className="text-xs text-muted">Hospital typical:</Text>
                  <Text className="text-sm font-semibold text-foreground">{formatPrice(pricing.hospitalPrice)}</Text>
                </View>
                <View className="flex-row justify-between items-center mt-1">
                  <Text className="text-xs text-muted">You save:</Text>
                  <Text className="text-sm font-bold text-success">
                    {formatPrice(pricing.hospitalPrice - pricing.cashPrice)}
                  </Text>
                </View>
              </View>

              {/* vs Insurance */}
              {pricing.insurancePrice && (
                <View className="bg-surface rounded-xl p-4 border border-border">
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-sm font-medium text-foreground">vs Insurance</Text>
                    <Text className="text-lg font-bold text-error">
                      {calculateSavings(pricing.cashPrice, pricing.insurancePrice)}% savings
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-xs text-muted">Insurance typical:</Text>
                    <Text className="text-sm font-semibold text-foreground">{formatPrice(pricing.insurancePrice)}</Text>
                  </View>
                  <View className="flex-row justify-between items-center mt-1">
                    <Text className="text-xs text-muted">You save:</Text>
                    <Text className="text-sm font-bold text-success">
                      {formatPrice(pricing.insurancePrice - pricing.cashPrice)}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Key Benefits */}
            <View className="bg-primary/10 rounded-xl p-4 border border-primary/30 mt-2">
              <Text className="text-sm font-semibold text-primary mb-3">Why Choose Green Imaging?</Text>
              <View className="gap-2">
                <Text className="text-xs text-foreground">✓ Transparent cash pricing • No insurance hassles</Text>
                <Text className="text-xs text-foreground">✓ Board-certified radiologists included</Text>
                <Text className="text-xs text-foreground">✓ Locations in all 50 states</Text>
                <Text className="text-xs text-foreground">✓ Pay cash, file receipt toward deductible</Text>
              </View>
            </View>

            {/* Schedule Button */}
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                setShowBookingModal(true);
              }}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <View className="bg-primary rounded-xl py-4 mt-4">
                <Text className="text-white font-semibold text-center text-lg">Schedule Appointment</Text>
              </View>
            </Pressable>

            {/* Contact Info */}
            <View className="bg-surface rounded-xl p-4 border border-border mt-4">
              <Text className="text-sm font-semibold text-foreground mb-3">Contact Green Imaging</Text>
              <View className="gap-2">
                <Text className="text-xs text-muted">📞 844-968-4647</Text>
                <Text className="text-xs text-muted">📧 info@greenimaging.net</Text>
                <Text className="text-xs text-muted">🌐 greenimaging.net</Text>
                <Text className="text-xs text-muted">⏰ Mon-Fri, 7am-6pm CST</Text>
              </View>
            </View>
          </View>
        ) : (
          <View className="items-center justify-center py-12">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="text-muted mt-3">Loading pricing...</Text>
          </View>
        )}
      </ScrollView>

      {/* Appointment Booking Modal */}
      <AppointmentBookingModal
        visible={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        procedureName={PROCEDURES.find((p) => p.code === selectedProcedure)?.name || "Imaging"}
        procedureCode={selectedProcedure}
        vendorId={1}
        vendorLocationId={1}
        userAccountId={userAccountId}
      />
    </ScreenContainer>
  );
}