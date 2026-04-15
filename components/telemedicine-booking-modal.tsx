import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import type { TelemedicineProvider } from "@/lib/virtual-care-types";
import type {
  BookingState,
  TimeSlot,
  BookingConfirmation,
  ConsultationType,
  PaymentMethod,
} from "@/lib/booking-types";

interface TelemedicineBookingModalProps {
  visible: boolean;
  provider: TelemedicineProvider | null;
  userHasInsurance: boolean;
  onClose: () => void;
  onConfirm: (booking: BookingConfirmation) => void;
}

export function TelemedicineBookingModal({
  visible,
  provider,
  userHasInsurance,
  onClose,
  onConfirm,
}: TelemedicineBookingModalProps) {
  const colors = useColors();
  const [step, setStep] = useState<
    "consultation" | "date_time" | "payment" | "review" | "confirmation"
  >("consultation");
  const [consultationType, setConsultationType] = useState<ConsultationType>("video");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    userHasInsurance ? "insurance" : "cash"
  );
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);

  if (!provider || !visible) return null;

  const handleConsultationSelect = (type: ConsultationType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConsultationType(type);
    setStep("date_time");
  };

  const loadAvailableSlots = () => {
    // Mock available time slots
    const today = new Date();
    const slots: TimeSlot[] = [];

    // Generate slots for next 7 days
    for (let day = 0; day < 7; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() + day);
      const dateStr = date.toISOString().split("T")[0];

      // Generate 8 slots per day (9 AM - 5 PM)
      for (let hour = 9; hour < 17; hour++) {
        slots.push({
          id: `${dateStr}-${hour}:00`,
          date: dateStr,
          time: `${hour.toString().padStart(2, "0")}:00`,
          available: Math.random() > 0.3, // 70% availability
          duration: 30,
        });
      }
    }

    setAvailableSlots(slots);
  };

  useEffect(() => {
    if (step === "date_time") {
      loadAvailableSlots();
    }
  }, [step]);

  const getDateSlots = (date: string) => {
    return availableSlots.filter((slot) => slot.date === date && slot.available);
  };

  const uniqueDates = Array.from(
    new Set(availableSlots.filter((s) => s.available).map((s) => s.date))
  ).slice(0, 7);

  const calculatePrice = () => {
    if (paymentMethod === "insurance") {
      return provider.insuranceCopay;
    }
    return provider.cashPrice;
  };

  const handleConfirmBooking = () => {
    if (!selectedDate || !selectedTime) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const booking: BookingConfirmation = {
      bookingId: `BK-${Date.now()}`,
      provider: {
        id: provider.id,
        name: provider.name,
      },
      appointment: {
        date: selectedDate,
        time: selectedTime,
        duration: 30,
        type: consultationType,
      },
      pricing: {
        amount: calculatePrice(),
        method: paymentMethod,
        insurance: userHasInsurance
          ? {
              copay: provider.insuranceCopay,
              deductibleMet: true,
            }
          : undefined,
      },
      joinDetails: {
        url: `https://telemedicine.example.com/join/${provider.id}`,
        instructions:
          consultationType === "video"
            ? "Join the video call 5 minutes before your appointment time."
            : "We'll call you at the phone number on file.",
      },
      cancellationPolicy:
        "Free cancellation up to 24 hours before appointment. $25 fee for cancellations within 24 hours.",
    };

    onConfirm(booking);
    setStep("confirmation");
  };

  const handleClose = () => {
    setStep("consultation");
    setConsultationType("video");
    setSelectedDate(null);
    setSelectedTime(null);
    setNotes("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50">
        <View className="flex-1 mt-12 rounded-t-3xl bg-background overflow-hidden">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-border">
            <Text className="text-lg font-bold text-foreground">
              Book with {provider.name}
            </Text>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="p-2"
            >
              <Text className="text-2xl text-muted">✕</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            className="flex-1"
          >
            {/* Step Indicator */}
            <View className="flex-row gap-2 p-4 bg-surface">
              {["consultation", "date_time", "payment", "review"].map(
                (s, idx) => (
                  <View
                    key={s}
                    className={cn(
                      "flex-1 h-1 rounded-full",
                      ["consultation", "date_time", "payment", "review"].indexOf(
                        step
                      ) >= idx
                        ? "bg-primary"
                        : "bg-border"
                    )}
                  />
                )
              )}
            </View>

            {/* Step 1: Consultation Type */}
            {step === "consultation" && (
              <View className="flex-1 p-4">
                <Text className="text-xl font-bold text-foreground mb-4">
                  How would you like to consult?
                </Text>

                {[
                  {
                    type: "video" as ConsultationType,
                    icon: "📹",
                    label: "Video Call",
                    description: "Face-to-face video consultation",
                  },
                  {
                    type: "phone" as ConsultationType,
                    icon: "☎️",
                    label: "Phone Call",
                    description: "Voice consultation",
                  },
                  {
                    type: "chat" as ConsultationType,
                    icon: "💬",
                    label: "Chat",
                    description: "Text-based consultation",
                  },
                ].map((option) => (
                  <Pressable
                    key={option.type}
                    onPress={() => handleConsultationSelect(option.type)}
                    style={({ pressed }) => [
                      { opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
                    ]}
                    className={cn(
                      "mb-3 p-4 rounded-xl border-2",
                      consultationType === option.type
                        ? "border-primary bg-primary/10"
                        : "border-border bg-surface"
                    )}
                  >
                    <View className="flex-row items-center gap-3">
                      <Text className="text-3xl">{option.icon}</Text>
                      <View className="flex-1">
                        <Text
                          className={cn(
                            "font-bold",
                            consultationType === option.type
                              ? "text-primary"
                              : "text-foreground"
                          )}
                        >
                          {option.label}
                        </Text>
                        <Text className="text-sm text-muted mt-1">
                          {option.description}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))}

                <Pressable
                  onPress={() => setStep("date_time")}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-primary rounded-lg py-3 items-center mt-auto mb-4"
                >
                  <Text className="text-background font-bold">Continue</Text>
                </Pressable>
              </View>
            )}

            {/* Step 2: Date & Time */}
            {step === "date_time" && (
              <View className="flex-1 p-4">
                <Text className="text-xl font-bold text-foreground mb-4">
                  Select date & time
                </Text>

                {/* Date Selection */}
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Date
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="mb-6"
                >
                  <View className="flex-row gap-2">
                    {uniqueDates.map((date) => {
                      const dateObj = new Date(date);
                      const dayName = dateObj.toLocaleDateString("en-US", {
                        weekday: "short",
                      });
                      const dayNum = dateObj.getDate();

                      return (
                        <Pressable
                          key={date}
                          onPress={() => {
                            setSelectedDate(date);
                            setSelectedTime(null);
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          }}
                          style={({ pressed }) => [
                            { opacity: pressed ? 0.7 : 1 },
                          ]}
                          className={cn(
                            "px-4 py-3 rounded-lg border-2 min-w-20 items-center",
                            selectedDate === date
                              ? "border-primary bg-primary/10"
                              : "border-border bg-surface"
                          )}
                        >
                          <Text
                            className={cn(
                              "text-xs font-semibold",
                              selectedDate === date
                                ? "text-primary"
                                : "text-muted"
                            )}
                          >
                            {dayName}
                          </Text>
                          <Text
                            className={cn(
                              "text-lg font-bold mt-1",
                              selectedDate === date
                                ? "text-primary"
                                : "text-foreground"
                            )}
                          >
                            {dayNum}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>

                {/* Time Selection */}
                {selectedDate && (
                  <>
                    <Text className="text-sm font-semibold text-foreground mb-2">
                      Time
                    </Text>
                    <View className="grid gap-2 mb-6">
                      {getDateSlots(selectedDate).map((slot) => (
                        <Pressable
                          key={slot.id}
                          onPress={() => {
                            setSelectedTime(slot.time);
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          }}
                          style={({ pressed }) => [
                            { opacity: pressed ? 0.7 : 1 },
                          ]}
                          className={cn(
                            "p-3 rounded-lg border-2",
                            selectedTime === slot.time
                              ? "border-primary bg-primary/10"
                              : "border-border bg-surface"
                          )}
                        >
                          <Text
                            className={cn(
                              "font-semibold",
                              selectedTime === slot.time
                                ? "text-primary"
                                : "text-foreground"
                            )}
                          >
                            {slot.time}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </>
                )}

                <View className="flex-row gap-3 mt-auto mb-4">
                  <Pressable
                    onPress={() => setStep("consultation")}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 border-2 border-primary rounded-lg py-3 items-center"
                  >
                    <Text className="text-primary font-bold">Back</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setStep("payment")}
                    disabled={!selectedDate || !selectedTime}
                    style={({ pressed }) => [
                      { opacity: pressed && selectedDate && selectedTime ? 0.8 : 1 },
                    ]}
                    className={cn(
                      "flex-1 rounded-lg py-3 items-center",
                      selectedDate && selectedTime
                        ? "bg-primary"
                        : "bg-primary/50"
                    )}
                  >
                    <Text className="text-background font-bold">Continue</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 3: Payment */}
            {step === "payment" && (
              <View className="flex-1 p-4">
                <Text className="text-xl font-bold text-foreground mb-4">
                  Payment method
                </Text>

                {userHasInsurance && (
                  <Pressable
                    onPress={() => {
                      setPaymentMethod("insurance");
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className={cn(
                      "mb-3 p-4 rounded-xl border-2",
                      paymentMethod === "insurance"
                        ? "border-success bg-success/10"
                        : "border-border bg-surface"
                    )}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text
                          className={cn(
                            "font-bold",
                            paymentMethod === "insurance"
                              ? "text-success"
                              : "text-foreground"
                          )}
                        >
                          Insurance
                        </Text>
                        <Text className="text-sm text-muted mt-1">
                          Copay: ${provider.insuranceCopay}
                        </Text>
                      </View>
                      <View
                        className={cn(
                          "w-6 h-6 rounded-full border-2",
                          paymentMethod === "insurance"
                            ? "bg-success border-success"
                            : "border-border"
                        )}
                      />
                    </View>
                  </Pressable>
                )}

                <Pressable
                  onPress={() => {
                    setPaymentMethod("cash");
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className={cn(
                    "mb-3 p-4 rounded-xl border-2",
                    paymentMethod === "cash"
                      ? "border-primary bg-primary/10"
                      : "border-border bg-surface"
                  )}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text
                        className={cn(
                          "font-bold",
                          paymentMethod === "cash"
                            ? "text-primary"
                            : "text-foreground"
                        )}
                      >
                        Pay Now
                      </Text>
                      <Text className="text-sm text-muted mt-1">
                        Cash price: ${provider.cashPrice}
                      </Text>
                    </View>
                    <View
                      className={cn(
                        "w-6 h-6 rounded-full border-2",
                        paymentMethod === "cash"
                          ? "bg-primary border-primary"
                          : "border-border"
                      )}
                    />
                  </View>
                </Pressable>

                {/* Notes */}
                <Text className="text-sm font-semibold text-foreground mb-2 mt-4">
                  Additional notes (optional)
                </Text>
                <TextInput
                  placeholder="Any symptoms or concerns to discuss?"
                  placeholderTextColor={colors.muted}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  className="bg-surface border border-border rounded-lg p-3 text-foreground mb-4"
                  style={{ color: colors.foreground }}
                />

                <View className="flex-row gap-3 mt-auto mb-4">
                  <Pressable
                    onPress={() => setStep("date_time")}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 border-2 border-primary rounded-lg py-3 items-center"
                  >
                    <Text className="text-primary font-bold">Back</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setStep("review")}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 bg-primary rounded-lg py-3 items-center"
                  >
                    <Text className="text-background font-bold">Review</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 4: Review */}
            {step === "review" && (
              <View className="flex-1 p-4">
                <Text className="text-xl font-bold text-foreground mb-4">
                  Review your booking
                </Text>

                <View className="bg-surface rounded-xl p-4 mb-4 border border-border">
                  <View className="mb-4">
                    <Text className="text-xs text-muted font-semibold mb-1">
                      PROVIDER
                    </Text>
                    <Text className="text-lg font-bold text-foreground">
                      {provider.name}
                    </Text>
                  </View>

                  <View className="mb-4">
                    <Text className="text-xs text-muted font-semibold mb-1">
                      CONSULTATION TYPE
                    </Text>
                    <Text className="text-base font-semibold text-foreground capitalize">
                      {consultationType}
                    </Text>
                  </View>

                  <View className="mb-4">
                    <Text className="text-xs text-muted font-semibold mb-1">
                      DATE & TIME
                    </Text>
                    <Text className="text-base font-semibold text-foreground">
                      {selectedDate} at {selectedTime}
                    </Text>
                  </View>

                  <View className="border-t border-border pt-4">
                    <View className="flex-row justify-between items-center">
                      <Text className="text-base font-semibold text-foreground">
                        Total Price
                      </Text>
                      <Text className="text-2xl font-bold text-primary">
                        ${calculatePrice()}
                      </Text>
                    </View>
                    <Text className="text-xs text-muted mt-2">
                      Payment method:{" "}
                      {paymentMethod === "insurance" ? "Insurance" : "Cash"}
                    </Text>
                  </View>
                </View>

                <View className="bg-primary/10 rounded-lg p-3 mb-4 border border-primary/30">
                  <Text className="text-sm text-primary font-semibold mb-1">
                    ℹ️ Cancellation Policy
                  </Text>
                  <Text className="text-xs text-primary/80">
                    Free cancellation up to 24 hours before appointment. $25 fee
                    for cancellations within 24 hours.
                  </Text>
                </View>

                <View className="flex-row gap-3 mt-auto mb-4">
                  <Pressable
                    onPress={() => setStep("payment")}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 border-2 border-primary rounded-lg py-3 items-center"
                  >
                    <Text className="text-primary font-bold">Back</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleConfirmBooking}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 bg-success rounded-lg py-3 items-center"
                  >
                    <Text className="text-background font-bold">Confirm Booking</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Step 5: Confirmation */}
            {step === "confirmation" && (
              <View className="flex-1 p-4 items-center justify-center">
                <View className="items-center mb-6">
                  <Text className="text-6xl mb-4">✓</Text>
                  <Text className="text-2xl font-bold text-success mb-2">
                    Booking Confirmed!
                  </Text>
                  <Text className="text-base text-muted text-center">
                    Your appointment has been scheduled with {provider.name}
                  </Text>
                </View>

                <View className="bg-success/10 rounded-lg p-4 w-full mb-6 border border-success/30">
                  <Text className="text-sm font-semibold text-foreground mb-2">
                    Confirmation Details
                  </Text>
                  <Text className="text-xs text-muted mb-1">
                    Date: {selectedDate} at {selectedTime}
                  </Text>
                  <Text className="text-xs text-muted mb-1">
                    Type: {consultationType}
                  </Text>
                  <Text className="text-xs text-muted">
                    Total: ${calculatePrice()}
                  </Text>
                </View>

                <Pressable
                  onPress={handleClose}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-primary rounded-lg py-3 w-full items-center"
                >
                  <Text className="text-background font-bold">Done</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
