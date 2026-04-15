import { useState } from "react";
import { Modal, ScrollView, Text, View, Pressable, Platform, ActivityIndicator, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { trpc } from "@/lib/trpc";

interface AppointmentBookingModalProps {
  visible: boolean;
  onClose: () => void;
  procedureName: string;
  procedureCode: string;
  vendorId: number;
  vendorLocationId: number;
  userAccountId: number;
}

export function AppointmentBookingModal({
  visible,
  onClose,
  procedureName,
  procedureCode,
  vendorId,
  vendorLocationId,
  userAccountId,
}: AppointmentBookingModalProps) {
  const colors = useColors();
  const [step, setStep] = useState(1); // 1: Patient Info, 2: Date/Time, 3: Confirmation
  const [loading, setLoading] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState("");

  // Form data
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [insuranceCarrier, setInsuranceCarrier] = useState("");
  const [memberId, setMemberId] = useState("");

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedTime, setSelectedTime] = useState("09:00");

  // API calls
  const bookAppointmentMutation = trpc.appointment.bookAppointment.useMutation();
  const getAvailableSlots = trpc.appointment.getAvailableTimeSlots.useQuery(
    {
      vendorLocationId,
      date: new Date(selectedDate),
    },
    { enabled: !!selectedDate }
  );

  const handleBookAppointment = async () => {
    if (!firstName || !lastName || !email || !phone) {
      alert("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const result = await bookAppointmentMutation.mutateAsync({
        userAccountId,
        vendorId,
        vendorLocationId,
        procedureCode,
        procedureName,
        appointmentDate: new Date(selectedDate),
        appointmentTime: selectedTime,
        patientFirstName: firstName,
        patientLastName: lastName,
        patientPhone: phone,
        patientEmail: email,
        insuranceCarrier: insuranceCarrier || undefined,
        memberId: memberId || undefined,
      });

      setConfirmationCode(result.confirmationCode);
      setStep(3);

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      alert("Failed to book appointment. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setInsuranceCarrier("");
    setMemberId("");
    setConfirmationCode("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      {/* Tappable backdrop to close */}
      <Pressable
        onPress={handleClose}
        style={styles.backdrop}
      >
        <View />
      </Pressable>

      {/* Modal content — pushed down with mt-24 so it starts lower on screen */}
      <View style={styles.modalContainer}>
        <View className="bg-background rounded-t-3xl" style={styles.modalContent}>
          {/* Drag handle indicator */}
          <View style={styles.dragHandle}>
            <View style={[styles.dragBar, { backgroundColor: colors.border }]} />
          </View>

          {/* Header with large close button */}
          <View style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text className="text-xl font-bold text-foreground">Book Appointment</Text>
              <Text className="text-sm text-muted mt-1">{procedureName}</Text>
            </View>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [
                styles.closeButton,
                { backgroundColor: colors.surface, opacity: pressed ? 0.6 : 1 },
              ]}
              hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
            >
              <IconSymbol name="xmark" size={18} color={colors.foreground} />
            </Pressable>
          </View>

          {/* Step indicator */}
          <View style={styles.stepIndicator}>
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                style={[
                  styles.stepDot,
                  {
                    backgroundColor: s <= step ? colors.primary : colors.border,
                    flex: s <= step ? 2 : 1,
                  },
                ]}
              />
            ))}
          </View>

          <ScrollView
            style={styles.scrollContent}
            contentContainerStyle={styles.scrollContentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Step 1: Patient Information */}
            {step === 1 && (
              <View className="gap-4">
                <Text className="text-lg font-semibold text-foreground mb-2">Patient Information</Text>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">First Name *</Text>
                  <FocusedTextInput
                    placeholder="John"
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Last Name *</Text>
                  <FocusedTextInput
                    placeholder="Doe"
                    value={lastName}
                    onChangeText={setLastName}
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Email *</Text>
                  <FocusedTextInput
                    placeholder="john@example.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Phone *</Text>
                  <FocusedTextInput
                    placeholder="(555) 123-4567"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Insurance Carrier (Optional)</Text>
                  <FocusedTextInput
                    placeholder="e.g., Blue Cross"
                    value={insuranceCarrier}
                    onChangeText={setInsuranceCarrier}
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Member ID (Optional)</Text>
                  <FocusedTextInput
                    placeholder="Your member ID"
                    value={memberId}
                    onChangeText={setMemberId}
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <Pressable
                  onPress={() => {
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setStep(2);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
                >
                  <View className="bg-primary rounded-lg py-3 mt-4">
                    <Text className="text-background font-semibold text-center">Next: Select Date & Time</Text>
                  </View>
                </Pressable>
              </View>
            )}

            {/* Step 2: Date & Time Selection */}
            {step === 2 && (
              <View className="gap-4">
                <Text className="text-lg font-semibold text-foreground mb-2">Select Date & Time</Text>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Preferred Date</Text>
                  <FocusedTextInput
                    placeholder="YYYY-MM-DD"
                    value={selectedDate}
                    onChangeText={setSelectedDate}
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">Available Times</Text>
                  {getAvailableSlots.isLoading ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : getAvailableSlots.data && getAvailableSlots.data.length > 0 ? (
                    <View className="gap-2">
                      {getAvailableSlots.data.map((slot) => (
                        <Pressable
                          key={slot}
                          onPress={() => {
                            if (Platform.OS !== "web") {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            }
                            setSelectedTime(slot);
                          }}
                          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        >
                          <View
                            className={`p-3 rounded-lg border ${
                              selectedTime === slot
                                ? "bg-primary/10 border-primary"
                                : "bg-surface border-border"
                            }`}
                          >
                            <Text
                              className={`font-medium ${
                                selectedTime === slot ? "text-primary" : "text-foreground"
                              }`}
                            >
                              {slot}
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  ) : (
                    <Text className="text-muted">No available times for this date</Text>
                  )}
                </View>

                <View className="flex-row gap-3 mt-4">
                  <Pressable
                    onPress={() => {
                      if (Platform.OS !== "web") {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setStep(1);
                    }}
                    style={({ pressed }) => [{ flex: 1, opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-surface rounded-lg py-3 border border-border">
                      <Text className="text-foreground font-semibold text-center">Back</Text>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={handleBookAppointment}
                    disabled={loading}
                    style={({ pressed }) => [{ flex: 1, opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-primary rounded-lg py-3 flex-row items-center justify-center gap-2">
                      {loading && <ActivityIndicator color="white" />}
                      <Text className="text-background font-semibold">
                        {loading ? "Booking..." : "Confirm Booking"}
                      </Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <View className="gap-4 items-center py-8">
                <View className="w-16 h-16 bg-success/10 rounded-full items-center justify-center mb-4">
                  <IconSymbol name="checkmark.circle.fill" size={40} color={colors.success} />
                </View>

                <Text className="text-2xl font-bold text-foreground text-center">Appointment Booked!</Text>

                <Text className="text-base text-muted text-center mt-2">
                  Your appointment for {procedureName} has been successfully booked.
                </Text>

                <View className="bg-surface rounded-lg p-4 w-full mt-4 gap-3">
                  <View className="flex-row justify-between">
                    <Text className="text-muted">Confirmation Code:</Text>
                    <Text className="text-foreground font-semibold">{confirmationCode}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-muted">Date:</Text>
                    <Text className="text-foreground font-semibold">{selectedDate}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-muted">Time:</Text>
                    <Text className="text-foreground font-semibold">{selectedTime}</Text>
                  </View>
                </View>

                <Text className="text-sm text-muted text-center mt-4">
                  A confirmation email has been sent to {email}
                </Text>

                <Pressable
                  onPress={handleClose}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, width: "100%" }]}
                >
                  <View className="bg-primary rounded-lg py-3 mt-6">
                    <Text className="text-background font-semibold text-center">Done</Text>
                  </View>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    // Push the modal down so it doesn't start at the very top
    paddingTop: 120,
  },
  modalContent: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  dragHandle: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
  },
  dragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIndicator: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  stepDot: {
    height: 4,
    borderRadius: 2,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
});
