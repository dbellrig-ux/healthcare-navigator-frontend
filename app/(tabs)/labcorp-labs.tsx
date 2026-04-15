import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, Platform, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { AppointmentBookingModal } from "@/components/appointment-booking-modal";
import { FocusedTextInput } from "@/components/focused-text-input";

const LAB_TESTS = [
  { code: "CBC", name: "Complete Blood Count", price: 29.00 },
  { code: "CMP", name: "Basic Metabolic Panel", price: 49.00 },
  { code: "TSH", name: "Thyroid Panel", price: 49.00 },
  { code: "LIPID", name: "Cholesterol & Lipid Panel", price: 59.00 },
  { code: "A1C", name: "Diabetes Risk Assessment", price: 39.00 },
  { code: "IRON", name: "Iron Panel", price: 59.00 },
  { code: "VIT_D", name: "Vitamin D Test", price: 79.00 },
  { code: "TB", name: "Tuberculosis Blood Test", price: 159.00 },
  { code: "STD_EXP", name: "STD Screening Panel", price: 299.00 },
  { code: "WELLNESS", name: "Wellness Profile", price: 349.00 },
];

export default function LabCorpLabsScreen() {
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
            <Text className="text-3xl font-bold text-foreground">LabCorp</Text>
            <Text className="text-sm text-muted">2,200+ locations • Trusted by 400,000+ physicians</Text>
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
            <Text className="text-sm font-semibold text-primary mb-2">Why LabCorp?</Text>
            <View className="gap-1">
              <Text className="text-xs text-foreground">✓ 400,000+ physicians trust us</Text>
              <Text className="text-xs text-foreground">✓ Convenient walk-in or appointment</Text>
              <Text className="text-xs text-foreground">✓ Fast, accurate results</Text>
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
            <Text className="text-sm font-semibold text-foreground mb-3">Contact LabCorp</Text>
            <View className="gap-2">
              <Text className="text-xs text-muted">📞 1-800-222-7566</Text>
              <Text className="text-xs text-muted">🌐 labcorp.com</Text>
              <Text className="text-xs text-muted">⏰ Walk-in or appointment available</Text>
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
          vendorId={3}
          vendorLocationId={1}
          userAccountId={1}
        />
      )}
    </ScreenContainer>
  );
}
