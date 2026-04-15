import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, Platform, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { AppointmentBookingModal } from "@/components/appointment-booking-modal";
import { FocusedTextInput } from "@/components/focused-text-input";

const LAB_TESTS = [
  { code: "CBC", name: "Complete Blood Count", price: 26.10 },
  { code: "CMP", name: "Comprehensive Metabolic Panel", price: 44.10 },
  { code: "TSH", name: "Thyroid TSH Function Test", price: 44.10 },
  { code: "LIPID", name: "Cholesterol (Lipid) Panel", price: 53.10 },
  { code: "A1C", name: "Hemoglobin A1c Test", price: 35.10 },
  { code: "IRON", name: "Iron, TIBC & Ferritin Panel", price: 53.10 },
  { code: "VIT_D", name: "Vitamin D Test", price: 75.00 },
  { code: "TB", name: "Tuberculosis Blood Test", price: 149.00 },
  { code: "STD_EXP", name: "STD Screening Panel (Expanded)", price: 282.00 },
  { code: "ELITE", name: "Elite Health Profile", price: 336.75 },
];

export default function QuestLabsScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const filteredTests = LAB_TESTS.filter((test) =>
    test.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBookAppointment = (testCode: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setSelectedTest(testCode);
    setShowBookingModal(true);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="px-4 py-6 gap-4">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Quest Diagnostics</Text>
            <Text className="text-sm text-muted">2,000+ locations • 3,500+ lab tests</Text>
          </View>

          {/* Search */}
          <FocusedTextInput
            placeholder="Search lab tests..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="bg-surface rounded-xl px-4 py-3 text-foreground"
          />

          {/* Info Box */}
          <View className="bg-primary/10 rounded-xl p-4 border border-primary/30">
            <Text className="text-sm font-semibold text-primary mb-2">Why Quest?</Text>
            <View className="gap-1">
              <Text className="text-xs text-foreground">✓ No doctor visit required</Text>
              <Text className="text-xs text-foreground">✓ In-home sample collection available</Text>
              <Text className="text-xs text-foreground">✓ Fast online results</Text>
              <Text className="text-xs text-foreground">✓ Pay cash, file receipt toward deductible</Text>
            </View>
          </View>

          {/* Lab Tests List */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Available Tests</Text>
            {filteredTests.map((test) => (
              <View key={test.code} className="bg-surface rounded-xl p-4 border border-border">
                <View className="flex-row justify-between items-start mb-3">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">{test.name}</Text>
                    <Text className="text-xs text-muted mt-1">{test.code}</Text>
                  </View>
                  <Text className="text-lg font-bold text-primary">${test.price.toFixed(2)}</Text>
                </View>

                {/* Savings Badge */}
                <View className="bg-success/10 rounded-lg px-3 py-2 mb-3 border border-success/20">
                  <Text className="text-xs font-semibold text-success">
                    💚 Save 10-25% vs insurance copay
                  </Text>
                </View>

                {/* Book Button */}
                <Pressable
                  onPress={() => handleBookAppointment(test.code)}
                  style={({ pressed }) => [
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                >
                  <View className="bg-primary rounded-lg py-3">
                    <Text className="text-white font-semibold text-center">Book Appointment</Text>
                  </View>
                </Pressable>
              </View>
            ))}
          </View>

          {/* Contact Info */}
          <View className="bg-surface rounded-xl p-4 border border-border mt-4">
            <Text className="text-sm font-semibold text-foreground mb-3">Contact Quest</Text>
            <View className="gap-2">
              <Text className="text-xs text-muted">📞 1-866-697-8378</Text>
              <Text className="text-xs text-muted">🌐 questhealth.com</Text>
              <Text className="text-xs text-muted">⏰ Available 24/7 online</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Appointment Booking Modal */}
      {selectedTest && (
        <AppointmentBookingModal
          visible={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          procedureName={LAB_TESTS.find((t) => t.code === selectedTest)?.name || "Lab Test"}
          procedureCode={selectedTest}
          vendorId={2}
          vendorLocationId={1}
          userAccountId={1}
        />
      )}
    </ScreenContainer>
  );
}
