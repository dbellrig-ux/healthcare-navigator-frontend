import { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { useInsuranceProfile } from "@/hooks/use-insurance-profile";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const MEDICATIONS = [
  { id: "1", name: "Lisinopril 10mg", form: "Tablet" },
  { id: "2", name: "Lisinopril 20mg", form: "Tablet" },
  { id: "3", name: "Amlodipine 5mg", form: "Tablet" },
  { id: "4", name: "Amlodipine 10mg", form: "Tablet" },
  { id: "5", name: "Metformin 500mg", form: "Tablet" },
  { id: "6", name: "Metformin 1000mg", form: "Tablet" },
  { id: "7", name: "Atorvastatin 20mg", form: "Tablet" },
  { id: "8", name: "Atorvastatin 40mg", form: "Tablet" },
  { id: "9", name: "Omeprazole 20mg", form: "Capsule" },
  { id: "10", name: "Levothyroxine 50mcg", form: "Tablet" },
];

const POPULAR_MEDS = ["Metformin", "Lisinopril", "Atorvastatin", "Amlodipine"];

interface PharmacyLocation {
  name: string;
  address: string;
  distance: number;
  isMailOrder: boolean;
}

interface PriceOption {
  source: string;
  label: string;
  price: number;
  icon: string;
  color: string;
  pharmacy: PharmacyLocation;
}

interface MedPricing {
  medication: string;
  form: string;
  quantity: number;
  options: PriceOption[];
  lowestPrice: number;
  lowestSource: string;
}

function getMockPricing(medName: string, qty: number): MedPricing {
  const multiplier = qty / 30;
  const options: PriceOption[] = [
    {
      source: "costplus",
      label: "Cost Plus Drugs",
      price: +(5.57 * multiplier).toFixed(2),
      icon: "local-pharmacy",
      color: "#0891B2",
      pharmacy: { name: "Cost Plus Drugs", address: "Ships to your door", distance: 0, isMailOrder: true },
    },
    {
      source: "goodrx",
      label: "GoodRx",
      price: +(12.99 * multiplier).toFixed(2),
      icon: "loyalty",
      color: "#F59E0B",
      pharmacy: { name: "CVS Pharmacy", address: "245 E 57th St, New York", distance: 0.5, isMailOrder: false },
    },
    {
      source: "trumprx",
      label: "TrumpRx",
      price: +(8.50 * multiplier).toFixed(2),
      icon: "verified",
      color: "#EF4444",
      pharmacy: { name: "Walgreens", address: "350 5th Ave, New York", distance: 1.2, isMailOrder: false },
    },
  ];
  const sorted = [...options].sort((a, b) => a.price - b.price);
  return {
    medication: medName,
    form: "Tablet",
    quantity: qty,
    options: sorted,
    lowestPrice: sorted[0].price,
    lowestSource: sorted[0].label,
  };
}

const haptic = (style = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== "web") Haptics.impactAsync(style);
};

export default function RxPricingScreen() {
  const colors = useColors();
  const { profile: insuranceProfile } = useInsuranceProfile();
  const [selectedMed, setSelectedMed] = useState("");
  const [quantity, setQuantity] = useState(30);
  const [loading, setLoading] = useState(false);
  const [pricing, setPricing] = useState<MedPricing | null>(null);

  const copay = insuranceProfile?.copay ?? 0;
  const hasCopay = copay > 0;
  const cashSavings = hasCopay && pricing ? Math.max(0, copay - pricing.lowestPrice) : 0;

  const selectMed = (medId: string) => {
    setSelectedMed(medId);
    setPricing(null);
    haptic();
  };

  const handleSearch = () => {
    const med = MEDICATIONS.find((m) => m.id === selectedMed);
    if (!med) return;
    setLoading(true);
    setTimeout(() => {
      setPricing(getMockPricing(med.name, quantity));
      setLoading(false);
    }, 1000);
  };

  const selectedMedObj = MEDICATIONS.find((m) => m.id === selectedMed);

  return (
    <ScreenContainer className="flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-3xl font-bold mb-1" style={{ color: colors.foreground }}>
            Compare Drug Prices
          </Text>
          <Text className="text-base" style={{ color: colors.muted }}>
            Find the lowest price across all pharmacies
          </Text>
        </View>

        {/* Search Card */}
        <View className="px-6 mb-6">
          <View className="rounded-2xl p-6" style={[st.card, { backgroundColor: colors.surface }]}>
            {/* Medication Selector */}
            <Text className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color: colors.muted }}>
              MEDICATION
            </Text>
            <View className="rounded-xl overflow-hidden mb-4" style={{ borderWidth: 1.5, borderColor: selectedMed ? colors.primary : colors.border }}>
              <select
                value={selectedMed}
                onChange={(e: any) => selectMed(e.target.value)}
                style={{
                  width: "100%",
                  padding: "14px 12px",
                  fontSize: 16,
                  fontWeight: "600",
                  color: selectedMed ? colors.foreground : colors.muted,
                  backgroundColor: colors.background,
                  border: "none",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="">Select your medication...</option>
                {MEDICATIONS.map((med) => (
                  <option key={med.id} value={med.id}>
                    {med.name} - {med.form}
                  </option>
                ))}
              </select>
            </View>

            {/* Quantity */}
            {selectedMed !== "" && (
              <>
                <Text className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color: colors.muted }}>
                  QUANTITY
                </Text>
                <View className="flex-row gap-2 mb-4">
                  {[30, 60, 90].map((qty) => (
                    <Pressable
                      key={qty}
                      onPress={() => {
                        setQuantity(qty);
                        haptic();
                      }}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.8 : 1,
                        backgroundColor: quantity === qty ? colors.primary : colors.background,
                        flex: 1,
                        borderRadius: 12,
                      })}
                      className="py-3"
                    >
                      <Text className="text-center text-base font-bold" style={{ color: quantity === qty ? "#FFF" : colors.foreground }}>
                        {qty}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {/* Compare Button */}
            {selectedMed !== "" && (
              <Pressable
                onPress={handleSearch}
                disabled={loading}
                style={({ pressed }) => [
                  st.btn,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
                className="py-4 rounded-xl"
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-center text-white font-bold text-base">Compare Prices</Text>
                )}
              </Pressable>
            )}
          </View>
        </View>

        {/* Empty State */}
        {!selectedMed && !pricing && !loading && (
          <View className="items-center px-6 py-10">
            <Text className="text-6xl mb-4">💊</Text>
            <Text className="text-2xl font-bold mb-2 text-center" style={{ color: colors.foreground }}>
              Find Your Medication
            </Text>
            <Text className="text-base text-center" style={{ color: colors.muted }}>
              Select a medication above to compare prices
            </Text>
          </View>
        )}

        {/* Results */}
        {pricing && !loading && (
          <View className="px-6">
            {/* Copay vs Cash Banner at Top */}
            {hasCopay && (
              <View
                className="rounded-2xl p-4 mb-4"
                style={{
                  backgroundColor: cashSavings > 0 ? "#10B98115" : colors.primary + "10",
                  borderWidth: 1.5,
                  borderColor: cashSavings > 0 ? "#10B98130" : colors.primary + "25",
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text
                      className="text-xs font-bold uppercase tracking-wide mb-1"
                      style={{ color: cashSavings > 0 ? "#059669" : colors.primary }}
                    >
                      {cashSavings > 0 ? "PAY CASH & SAVE" : "YOUR COPAY"}
                    </Text>
                    <Text className="text-sm" style={{ color: colors.muted }}>
                      {insuranceProfile?.carrierName} copay: ${copay.toFixed(2)}
                    </Text>
                  </View>
                  {cashSavings > 0 && (
                    <View className="items-end">
                      <Text className="text-2xl font-black" style={{ color: "#059669" }}>
                        -${cashSavings.toFixed(2)}
                      </Text>
                      <Text className="text-xs font-semibold" style={{ color: "#059669" }}>
                        saved vs copay
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Price Comparison Cards */}
            {pricing.options.map((opt, idx) => {
              const isBest = idx === 0;
              const cheaperThanCopay = hasCopay && opt.price < copay;

              return (
                <View
                  key={opt.source}
                  className="rounded-2xl mb-3 overflow-hidden"
                  style={[
                    st.card,
                    {
                      backgroundColor: colors.surface,
                      borderWidth: isBest ? 2 : 1,
                      borderColor: isBest ? "#10B981" : colors.border,
                    },
                  ]}
                >
                  <View className="p-5">
                    {/* Top Row: Source + Price */}
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center flex-1">
                        <View
                          className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                          style={{ backgroundColor: opt.color + "15" }}
                        >
                          <MaterialIcons name={opt.icon as any} size={20} color={opt.color} />
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2">
                            <Text className="text-base font-bold" style={{ color: colors.foreground }}>
                              {opt.label}
                            </Text>
                            {isBest && (
                              <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: "#10B98120" }}>
                                <Text className="text-xs font-black" style={{ color: "#059669" }}>
                                  LOWEST
                                </Text>
                              </View>
                            )}
                          </View>
                          {cheaperThanCopay && (
                            <Text className="text-xs font-semibold mt-0.5" style={{ color: "#059669" }}>
                              ${(copay - opt.price).toFixed(2)} less than copay
                            </Text>
                          )}
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="text-2xl font-black" style={{ color: isBest ? "#059669" : colors.primary }}>
                          ${opt.price.toFixed(2)}
                        </Text>
                      </View>
                    </View>

                    {/* Pharmacy Location Row */}
                    <View className="flex-row items-center justify-between rounded-xl p-3" style={{ backgroundColor: colors.background }}>
                      <View className="flex-row items-center flex-1">
                        <MaterialIcons
                          name={opt.pharmacy.isMailOrder ? "local-shipping" : "storefront"}
                          size={16}
                          color={colors.muted}
                          style={{ marginRight: 8 }}
                        />
                        <View className="flex-1">
                          <Text className="text-sm font-semibold" style={{ color: colors.foreground }}>
                            {opt.pharmacy.isMailOrder ? "Mail Order" : `at ${opt.pharmacy.name}`}
                          </Text>
                          <Text className="text-xs" style={{ color: colors.muted }}>
                            {opt.pharmacy.isMailOrder
                              ? "Ships to your door · Free delivery"
                              : `${opt.pharmacy.address} · ${opt.pharmacy.distance} mi`}
                          </Text>
                        </View>
                      </View>
                      {!opt.pharmacy.isMailOrder && (
                        <Pressable
                          onPress={() => {
                            haptic();
                            if (Platform.OS === "web") {
                              window.open(
                                `https://maps.google.com/?q=${encodeURIComponent(opt.pharmacy.address)}`,
                                "_blank",
                                "width=600,height=700,left=100,top=100,resizable=yes,scrollbars=yes"
                              );
                            }
                          }}
                          style={({ pressed }) => ({
                            opacity: pressed ? 0.7 : 1,
                            backgroundColor: colors.primary + "12",
                            borderRadius: 8,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                          })}
                        >
                          <Text className="text-xs font-bold" style={{ color: colors.primary }}>
                            Directions
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {/* Get Coupon Button */}
                  {isBest && (
                    <Pressable
                      style={({ pressed }) => ({
                        backgroundColor: "#10B981",
                        paddingVertical: 12,
                        opacity: pressed ? 0.9 : 1,
                      })}
                    >
                      <Text className="text-center text-white font-bold text-sm">Get Coupon — Best Price</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}

            {/* Summary Footer */}
            <View className="rounded-2xl p-4 mt-2" style={{ backgroundColor: colors.primary + "08" }}>
              <Text className="text-xs text-center" style={{ color: colors.muted }}>
                {selectedMedObj?.name} · {pricing.quantity} {pricing.form.toLowerCase()}s · Prices updated daily
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const st = StyleSheet.create({
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  btn: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
});
