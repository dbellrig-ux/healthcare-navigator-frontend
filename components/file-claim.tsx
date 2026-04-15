import { useState } from "react";
import { View, Text, Pressable, ScrollView, Modal, Image } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { FocusedTextInput } from "@/components/focused-text-input";

interface ClaimData {
  id: string;
  providerName: string;
  serviceDate: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  receiptPath?: string;
}

interface FileClaimProps {
  visible: boolean;
  onClose: () => void;
  onSubmit?: (claim: ClaimData) => void;
}

export function FileClaim({ visible, onClose, onSubmit }: FileClaimProps) {
  const colors = useColors();
  const [step, setStep] = useState<"select" | "details" | "receipt">("select");
  const [providerName, setProviderName] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [amount, setAmount] = useState("");
  const [receiptPath, setReceiptPath] = useState("");

  const handleReset = () => {
    setStep("select");
    setProviderName("");
    setServiceDate("");
    setAmount("");
    setReceiptPath("");
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSubmit = () => {
    if (providerName && serviceDate && amount) {
      const claim: ClaimData = {
        id: `claim_${Date.now()}`,
        providerName,
        serviceDate,
        amount: parseFloat(amount) * 100, // Convert to cents
        status: "pending",
        receiptPath,
      };
      onSubmit?.(claim);
      handleReset();
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={{ backgroundColor: colors.background, flex: 1 }}>
        {/* Header */}
        <View
          style={{
            backgroundColor: colors.primary,
            paddingTop: 16,
            paddingBottom: 16,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 18, fontWeight: "600" }}>
            File a Claim
          </Text>
          <Pressable onPress={handleClose}>
            <IconSymbol name="xmark.circle.fill" size={28} color="white" />
          </Pressable>
        </View>

        {/* Content */}
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ flex: 1 }}>
          <View style={{ padding: 24, gap: 24 }}>
            {step === "select" && (
              <>
                <View style={{ gap: 8 }}>
                  <Text style={{ fontSize: 24, fontWeight: "700", color: colors.foreground }}>
                    File a Cash Payment Claim
                  </Text>
                  <Text style={{ fontSize: 16, color: colors.muted }}>
                    Submit your cash receipts to count toward your deductible
                  </Text>
                </View>

                <View style={{ gap: 12 }}>
                  <Pressable
                    onPress={() => setStep("details")}
                    style={({ pressed }) => [
                      {
                        backgroundColor: colors.surface,
                        borderRadius: 12,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                      <View
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 24,
                          backgroundColor: colors.primary + "20",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <IconSymbol name="doc.text.fill" size={24} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
                          Enter Details
                        </Text>
                        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
                          Manually enter claim information
                        </Text>
                      </View>
                      <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => setStep("receipt")}
                    style={({ pressed }) => [
                      {
                        backgroundColor: colors.surface,
                        borderRadius: 12,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                      <View
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 24,
                          backgroundColor: colors.primary + "20",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <IconSymbol name="camera.fill" size={24} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
                          Upload Receipt
                        </Text>
                        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
                          Take a photo or upload receipt image
                        </Text>
                      </View>
                      <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                    </View>
                  </Pressable>
                </View>

                <View
                  style={{
                    backgroundColor: colors.primary + "10",
                    borderRadius: 12,
                    padding: 12,
                    borderLeftWidth: 3,
                    borderLeftColor: colors.primary,
                  }}
                >
                  <Text style={{ fontSize: 14, color: colors.foreground, lineHeight: 20 }}>
                    <Text style={{ fontWeight: "600" }}>How it works: </Text>
                    Pay cash at a provider, then file a claim here. Your payment will count toward your deductible.
                  </Text>
                </View>
              </>
            )}

            {step === "details" && (
              <>
                <View style={{ gap: 8 }}>
                  <Text style={{ fontSize: 24, fontWeight: "700", color: colors.foreground }}>
                    Claim Details
                  </Text>
                  <Text style={{ fontSize: 16, color: colors.muted }}>
                    Enter the information from your receipt
                  </Text>
                </View>

                <View style={{ gap: 16 }}>
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                      Provider Name
                    </Text>
                    <FocusedTextInput
                      placeholder="e.g., ABC Medical Center"
                      value={providerName}
                      onChangeText={setProviderName}
                    />
                  </View>

                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                      Service Date
                    </Text>
                    <FocusedTextInput
                      placeholder="MM/DD/YYYY"
                      value={serviceDate}
                      onChangeText={setServiceDate}
                    />
                  </View>

                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                      Amount Paid
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
                        $
                      </Text>
                      <FocusedTextInput
                        placeholder="0.00"
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="decimal-pad"
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                </View>
              </>
            )}

            {step === "receipt" && (
              <>
                <View style={{ gap: 8 }}>
                  <Text style={{ fontSize: 24, fontWeight: "700", color: colors.foreground }}>
                    Upload Receipt
                  </Text>
                  <Text style={{ fontSize: 16, color: colors.muted }}>
                    Take a photo or select from your library
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: colors.border,
                    padding: 32,
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 32,
                      backgroundColor: colors.primary + "20",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IconSymbol name="camera.fill" size={32} color={colors.primary} />
                  </View>
                  <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground, textAlign: "center" }}>
                    Tap to upload receipt
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
                    JPG, PNG, or PDF accepted
                  </Text>
                </View>

                <View style={{ gap: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                    Provider Name (Optional)
                  </Text>
                  <FocusedTextInput
                    placeholder="e.g., ABC Medical Center"
                    value={providerName}
                    onChangeText={setProviderName}
                  />
                </View>
              </>
            )}
          </View>
        </ScrollView>

        {/* Footer Buttons */}
        <View
          style={{
            padding: 16,
            gap: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Pressable
            onPress={step === "select" ? handleClose : () => setStep("select")}
            style={({ pressed }) => [
              {
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.foreground, fontWeight: "600" }}>
              {step === "select" ? "Cancel" : "Back"}
            </Text>
          </Pressable>

          {step !== "select" && (
            <Pressable
              onPress={handleSubmit}
              disabled={!providerName || !serviceDate || !amount}
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 8,
                  backgroundColor: colors.primary,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: !providerName || !serviceDate || !amount ? 0.5 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>
                Submit Claim
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}
