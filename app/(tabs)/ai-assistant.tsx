import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { RxSymbol } from "@/components/rx-symbol";
import { useColors } from "@/hooks/use-colors";
import { DeductibleTracker } from "@/components/deductible-tracker";
import { GuidedTutorial } from "@/components/guided-tutorial";
import { FileClaim } from "@/components/file-claim";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const [claimVisible, setClaimVisible] = useState(false);

  const serviceCards = [
    {
      id: "virtual-care",
      title: "Virtual Care",
      subtitle: "Telemedicine & specialty care",
      icon: "phone.fill",
      bgColor: "#E0F2FE",
      iconColor: "#0284C7",
      route: "/virtual-care",
    },
    {
      id: "price-transparency",
      title: "Price Transparency",
      subtitle: "Find low cost procedures",
      icon: "dollarsign.circle.fill",
      bgColor: "#DCFCE7",
      iconColor: "#16A34A",
      route: "/price-transparency",
    },
    {
      id: "rx-pricing",
      title: "RX Pricing",
      subtitle: "Compare prescription prices",
      icon: "pills.fill",
      bgColor: "#FCE7F3",
      iconColor: "#EC4899",
      route: "/rx-pricing",
    },
    {
      id: "health-wallet",
      title: "Health Wallet",
      subtitle: "Insurance card & health info",
      icon: "heart.fill",
      bgColor: "#FEF3C7",
      iconColor: "#F59E0B",
      route: "/personal-health-info",
    },
  ];

  const handleQuickAction = (route: string) => {
    router.push(route as any);
  };

  return (
    <>
      <ScreenContainer className="bg-background">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View className="flex-1 px-2 py-2 gap-2">
            {/* Header - Healthcare Navigator at very top */}
            <View className="flex-row items-center justify-between mb-1">
              <View className="gap-0 items-center flex-1">
                <View className="flex-row items-baseline gap-1">
                  <Text className="text-base font-bold text-success">Healthcare</Text>
                  <Text className="text-base font-bold text-foreground">Navigator</Text>
                </View>
              </View>
              {/* Tutorial Button - Smaller */}
              <Pressable
                onPress={() => setTutorialVisible(true)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="px-2 py-1 bg-surface rounded-full border border-border items-center justify-center">
                  <Text className="text-xs font-semibold text-primary">Tutorial</Text>
                </View>
              </Pressable>
            </View>

            {/* AI Assistant Entry - Primary CTA */}
            <Pressable
              onPress={() => handleQuickAction("/ai-assistant")}
              style={({ pressed }) => [
                { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
            >
              <View className="bg-primary rounded-xl p-3 shadow-lg" style={{ elevation: 8 }}>
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 bg-white/20 rounded-full items-center justify-center">
                    <IconSymbol name="sparkles" size={20} color="#FFFFFF" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-white">Ask Your AI Navigator</Text>
                    <Text className="text-xs text-white/80">Drug prices, doctors, insurance</Text>
                  </View>
                  <IconSymbol name="chevron.right" size={16} color="#FFFFFF" />
                </View>
              </View>
            </Pressable>

            {/* 4 Main Service Cards - FIXED LAYOUT */}
            <View style={{ flex: 1, gap: 8 }}>
              {/* Row 1: Virtual Care & Price Transparency */}
              <View style={{ flex: 1, flexDirection: "row", gap: 8 }}>
                {serviceCards.slice(0, 2).map((card) => (
                  <Pressable
                    key={card.id}
                    onPress={() => handleQuickAction(card.route)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, flex: 1 }]}
                  >
                    <View 
                      style={{
                        flex: 1,
                        backgroundColor: colors.surface,
                        borderRadius: 16,
                        padding: 12,
                        borderWidth: 1,
                        borderColor: colors.border,
                        alignItems: "center",
                        justifyContent: "center",
                        elevation: 6,
                        shadowColor: colors.foreground,
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        minHeight: 150,
                      }}
                    >
                      <View
                        style={{
                          width: 80,
                          height: 80,
                          borderRadius: 40,
                          alignItems: "center",
                          justifyContent: "center",
                          marginBottom: 12,
                          backgroundColor: card.bgColor,
                        }}
                      >
                        <IconSymbol name={card.icon as any} size={44} color={card.iconColor} />
                      </View>
                      <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, textAlign: "center", marginBottom: 8 }}>
                        {card.title}
                      </Text>
                      <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center", lineHeight: 18 }}>
                        {card.subtitle}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>

              {/* Row 2: RX Pricing & Health Wallet */}
              <View style={{ flex: 1, flexDirection: "row", gap: 8 }}>
                {serviceCards.slice(2, 4).map((card) => (
                  <Pressable
                    key={card.id}
                    onPress={() => handleQuickAction(card.route)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, flex: 1 }]}
                  >
                    <View 
                      style={{
                        flex: 1,
                        backgroundColor: colors.surface,
                        borderRadius: 16,
                        padding: 12,
                        borderWidth: 1,
                        borderColor: colors.border,
                        alignItems: "center",
                        justifyContent: "center",
                        elevation: 6,
                        shadowColor: colors.foreground,
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        minHeight: 150,
                      }}
                    >
                      <View
                        style={{
                          width: 80,
                          height: 80,
                          borderRadius: 40,
                          alignItems: "center",
                          justifyContent: "center",
                          marginBottom: 12,
                          backgroundColor: card.bgColor,
                        }}
                      >
                        {card.id === "rx-pricing" ? (
                          <RxSymbol size={44} color={card.iconColor} />
                        ) : (
                          <IconSymbol name={card.icon as any} size={44} color={card.iconColor} />
                        )}
                      </View>
                      <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, textAlign: "center", marginBottom: 8 }}>
                        {card.title}
                      </Text>
                      <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center", lineHeight: 18 }}>
                        {card.subtitle}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Deductible Tracker - Below expanded cards */}
            <View style={{ paddingVertical: 8 }}>
              <DeductibleTracker
                totalDeductible={250000}
                yearToDateSpent={85000}
                planName="Blue Cross PPO"
                planType="PPO"
              />
            </View>

            {/* File a Claim - Below Deductible Tracker */}
            <Pressable
              onPress={() => setClaimVisible(true)}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between" style={{ elevation: 3 }}>
                <View>
                  <Text className="text-base font-bold text-foreground">File a Claim</Text>
                  <Text className="text-sm text-muted">Submit cash receipts</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.primary} />
              </View>
            </Pressable>

            {/* Provider Network - Find in-network doctors */}
            <Pressable
              onPress={() => handleQuickAction("/provider-network")}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between" style={{ elevation: 3 }}>
                <View className="flex-row items-center gap-3 flex-1">
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#DBEAFE",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IconSymbol name="stethoscope" size={18} color="#2563EB" />
                  </View>
                  <View>
                    <Text className="text-base font-bold text-foreground">Provider Network</Text>
                    <Text className="text-sm text-muted">Find in-network doctors & facilities</Text>
                  </View>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.primary} />
              </View>
            </Pressable>

            {/* Opioid Addiction Help - Discreet but accessible */}
            <Pressable
              onPress={() => handleQuickAction("/opioid-help")}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View
                style={{
                  backgroundColor: "#F5F3FF",
                  borderRadius: 12,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: "#DDD6FE",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: "#EDE9FE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconSymbol name="heart.fill" size={18} color="#7C3AED" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: "#5B21B6" }}>
                    Substance Use & Recovery Help
                  </Text>
                  <Text style={{ fontSize: 12, color: "#7C3AED" }}>
                    Find treatment programs & crisis support
                  </Text>
                </View>
                <IconSymbol name="chevron.right" size={14} color="#7C3AED" />
              </View>
            </Pressable>
          </View>
        </ScrollView>
      </ScreenContainer>

      {/* Modals */}
      <GuidedTutorial visible={tutorialVisible} onClose={() => setTutorialVisible(false)} />
      <FileClaim visible={claimVisible} onClose={() => setClaimVisible(false)} />
    </>
  );
}
