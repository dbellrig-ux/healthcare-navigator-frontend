import { useState } from "react";
import { Modal, View, Text, Pressable, ScrollView } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

interface MobileCareAIPopupProps {
  visible: boolean;
  onClose: () => void;
  insuranceCarrier?: string;
  insuranceCopay?: string;
  appCost?: string;
  onSelectInsurance?: () => void;
  onSelectApp?: () => void;
}

export function MobileCareAIPopup({
  visible,
  onClose,
  insuranceCarrier = "Your Insurance",
  insuranceCopay = "$25",
  appCost = "$15",
  onSelectInsurance,
  onSelectApp,
}: MobileCareAIPopupProps) {
  const colors = useColors();
  const [selectedOption, setSelectedOption] = useState<"insurance" | "app" | null>(null);

  const handleSelectInsurance = () => {
    setSelectedOption("insurance");
    onSelectInsurance?.();
  };

  const handleSelectApp = () => {
    setSelectedOption("app");
    onSelectApp?.();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingTop: 24,
            paddingHorizontal: 20,
            paddingBottom: 32,
            maxHeight: "85%",
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "bold", color: colors.foreground }}>
              Compare Mobile Care Options
            </Text>
            <Pressable onPress={onClose}>
              <IconSymbol name="xmark.circle.fill" size={24} color={colors.muted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* AI Explanation */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
                borderLeftWidth: 4,
                borderLeftColor: colors.primary,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                <IconSymbol name="sparkles" size={20} color={colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground, marginBottom: 8 }}>
                    AI Recommendation for {insuranceCarrier}
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.muted, lineHeight: 20 }}>
                    We compared your insurance telemedicine with our vetted providers. Save ${parseInt(insuranceCopay) - parseInt(appCost)} per visit with BenefitNetwoRx.
                  </Text>
                </View>
              </View>
            </View>

            {/* Option 1: Insurance */}
            <View style={{ marginBottom: 16 }}>
              <Pressable onPress={handleSelectInsurance}>
                <View
                  style={{
                    backgroundColor: selectedOption === "insurance" ? colors.primary + "15" : colors.surface,
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 2,
                    borderColor: selectedOption === "insurance" ? colors.primary : colors.border,
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
                        {insuranceCarrier} Telemedicine
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>
                        Use your existing insurance network
                      </Text>
                    </View>
                    <Text style={{ fontSize: 20, fontWeight: "bold", color: colors.primary }}>
                      {insuranceCopay}
                    </Text>
                  </View>

                  <View style={{ gap: 8 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>Counts toward your deductible</Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>Familiar doctors & specialists</Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>Access through carrier portal</Text>
                    </View>
                  </View>

                  {selectedOption === "insurance" && (
                    <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <IconSymbol name="checkmark.circle.fill" size={16} color={colors.primary} />
                        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primary }}>Selected</Text>
                      </View>
                    </View>
                  )}
                </View>
              </Pressable>
            </View>

            {/* Option 2: App */}
            <View style={{ marginBottom: 20 }}>
              <Pressable onPress={handleSelectApp}>
                <View
                  style={{
                    backgroundColor: selectedOption === "app" ? colors.primary + "15" : colors.surface,
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 2,
                    borderColor: selectedOption === "app" ? colors.primary : colors.border,
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
                        BenefitNetwoRx Mobile Care
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>
                        Vetted doctors & therapists
                      </Text>
                    </View>
                    <Text style={{ fontSize: 20, fontWeight: "bold", color: colors.primary }}>
                      {appCost}
                    </Text>
                  </View>

                  <View style={{ gap: 8 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>Save ${parseInt(insuranceCopay) - parseInt(appCost)} vs {insuranceCarrier}</Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>Available 24/7 in app</Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                      <Text style={{ fontSize: 13, color: colors.foreground }}>No insurance hassle</Text>
                    </View>
                  </View>

                  {selectedOption === "app" && (
                    <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <IconSymbol name="checkmark.circle.fill" size={16} color={colors.primary} />
                        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primary }}>Selected</Text>
                      </View>
                    </View>
                  )}
                </View>
              </Pressable>
            </View>

            {/* Smart Tip */}
            <View
              style={{
                backgroundColor: colors.primary + "10",
                borderRadius: 12,
                padding: 12,
                borderLeftWidth: 4,
                borderLeftColor: colors.primary,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                <Text style={{ fontSize: 18 }}>💡</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: colors.foreground, marginBottom: 4 }}>
                    Smart Choice
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18 }}>
                    {selectedOption === "insurance"
                      ? `Use ${insuranceCarrier} telemedicine if you're working toward your deductible. Your visit counts toward it.`
                      : selectedOption === "app"
                      ? "Our vetted providers offer quick, affordable care. Perfect if you haven't met your deductible yet."
                      : "Choose an option above to see which is best for your situation."}
                  </Text>
                </View>
              </View>
            </View>

            {/* Close Button */}
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: 14,
                  marginTop: 20,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600", textAlign: "center" }}>
                Got it
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
