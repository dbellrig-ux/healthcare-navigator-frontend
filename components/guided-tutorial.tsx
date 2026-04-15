import { useState } from "react";
import { View, Text, Pressable, ScrollView, Modal } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  details: string[];
  highlightArea?: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to Healthcare Navigator",
    description: "Your AI-powered guide to affordable healthcare",
    icon: "heart.fill",
    details: [
      "Find low-cost medical procedures and compare prices",
      "Connect with virtual care providers instantly",
      "Track your insurance deductible in real-time",
      "Get personalized pricing based on your insurance plan",
    ],
  },
  {
    id: "price-transparency-intro",
    title: "Price Transparency Tool",
    description: "Find and compare procedure pricing",
    icon: "dollarsign.circle.fill",
    details: [
      "Search for any medical procedure or service",
      "See pricing from multiple providers in your area",
      "Compare cash prices vs your insurance costs",
      "Find the lowest-cost option for your needs",
    ],
  },
  {
    id: "price-transparency-how",
    title: "How to Use Price Transparency",
    description: "Step-by-step guide",
    icon: "list.number",
    details: [
      "1. Tap 'Price Transparency Tool' from home screen",
      "2. Enter the procedure name (e.g., 'MRI', 'blood test')",
      "3. Select your location and insurance type",
      "4. View results sorted by lowest cost",
      "5. Tap a provider to see detailed pricing breakdown",
    ],
  },
  {
    id: "cash-vs-insurance",
    title: "Cash vs Insurance Pricing",
    description: "Understanding your options",
    icon: "chart.bar.fill",
    details: [
      "Cash prices are 30-40% cheaper than insurance rates",
      "Cash payments count toward deductible when filed",
      "Pay cash, file receipt, get savings + deductible progress",
      "Best for HDHP users already paying out-of-pocket",
      "Example: $500 cash vs $800 copay = $300 saved",
    ],
  },
  {
    id: "mobile-care-intro",
    title: "Mobile Care Services",
    description: "Connect with doctors from home",
    icon: "video.fill",
    details: [
      "Access mobile primary care for general health concerns",
      "Connect with mental health specialists",
      "Get specialty care consultations online",
      "Available 24/7 with quick appointment booking",
    ],
  },
  {
    id: "mobile-care-how",
    title: "How to Book Mobile Care",
    description: "Step-by-step guide",
    icon: "list.number",
    details: [
      "1. Tap 'Mobile Care Portal' from home screen",
      "2. Filter by service type (Primary Care, Mental Health, Specialty)",
      "3. Browse providers with ratings and availability",
      "4. Check pricing - compare cash vs insurance copay",
      "5. Tap 'Book Appointment' to schedule your visit",
      "6. Join the video call at your scheduled time",
    ],
  },
  {
    id: "mobile-care-pricing",
    title: "Mobile Care Pricing",
    description: "Affordable online healthcare",
    icon: "dollarsign.circle.fill",
    details: [
      "Mobile visits typically cost $30-80 for cash pricing",
      "Insurance copays often range from $20-50",
      "No travel time or transportation costs",
      "Quick consultations (often 15-30 minutes)",
      "Perfect for minor health concerns and follow-ups",
    ],
  },
  {
    id: "deductible-tracker",
    title: "Deductible Tracker",
    description: "Monitor your insurance progress",
    icon: "chart.bar.fill",
    details: [
      "See your year-to-date deductible spending",
      "Track progress toward meeting your deductible",
      "Know your remaining deductible amount",
      "Plan your healthcare spending accordingly",
      "Updated automatically as you use insurance",
    ],
  },
  {
    id: "smart-savings",
    title: "Smart Healthcare Savings",
    description: "Maximize your savings",
    icon: "lightbulb.fill",
    details: [
      "Compare prices with Price Transparency Tool",
      "Pay cash for 30-40% savings",
      "File receipts to count toward deductible",
      "Use Mobile Care for quick, affordable visits",
      "Ask providers about cash discounts",
    ],
  },
  {
    id: "get-started",
    title: "Ready to Get Started?",
    description: "Explore the app",
    icon: "checkmark.circle.fill",
    details: [
      "✓ Compare prices with Price Transparency",
      "✓ Book Mobile Care appointments",
      "✓ Pay cash, file receipts for deductible",
      "✓ Track deductible progress",
      "✓ Ask AI assistant for help",
    ],
  },
];

interface GuidedTutorialProps {
  visible: boolean;
  onClose: () => void;
}

export function GuidedTutorial({ visible, onClose }: GuidedTutorialProps) {
  const colors = useColors();
  const [currentStep, setCurrentStep] = useState(0);
  const step = TUTORIAL_STEPS[currentStep];

  const handleNext = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    onClose();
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
            Healthcare Navigator Guide
          </Text>
          <Pressable onPress={handleClose}>
            <IconSymbol name="xmark.circle.fill" size={28} color="white" />
          </Pressable>
        </View>

        {/* Content */}
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ flex: 1 }}>
          <View style={{ padding: 24, gap: 24 }}>
            {/* Step Indicator */}
            <View style={{ gap: 8 }}>
              <Text style={{ color: colors.muted, fontSize: 14, fontWeight: "600" }}>
                Step {currentStep + 1} of {TUTORIAL_STEPS.length}
              </Text>
              <View
                style={{
                  height: 4,
                  backgroundColor: colors.border,
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${((currentStep + 1) / TUTORIAL_STEPS.length) * 100}%`,
                    backgroundColor: colors.primary,
                    borderRadius: 2,
                  }}
                />
              </View>
            </View>

            {/* Icon */}
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: colors.primary + "20",
                alignItems: "center",
                justifyContent: "center",
                alignSelf: "center",
              }}
            >
              <IconSymbol name={step.icon as any} size={40} color={colors.primary} />
            </View>

            {/* Title & Description */}
            <View style={{ gap: 8, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 28,
                  fontWeight: "700",
                  color: colors.foreground,
                  textAlign: "center",
                }}
              >
                {step.title}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.muted,
                  textAlign: "center",
                }}
              >
                {step.description}
              </Text>
            </View>

            {/* Details */}
            <View style={{ gap: 12 }}>
              {step.details.map((detail, index) => (
                <View key={index} style={{ flexDirection: "row", gap: 12 }}>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: colors.primary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>
                      {index + 1}
                    </Text>
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 16,
                      color: colors.foreground,
                      lineHeight: 24,
                    }}
                  >
                    {detail}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Navigation Buttons */}
        <View
          style={{
            padding: 16,
            gap: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Pressable
              onPress={handlePrevious}
              disabled={currentStep === 0}
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: currentStep === 0 ? 0.5 : pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={{ color: colors.foreground, fontWeight: "600" }}>Previous</Text>
            </Pressable>

            <Pressable
              onPress={currentStep === TUTORIAL_STEPS.length - 1 ? handleClose : handleNext}
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 8,
                  backgroundColor: colors.primary,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>
                {currentStep === TUTORIAL_STEPS.length - 1 ? "Done" : "Next"}
              </Text>
            </Pressable>
          </View>

          {/* Skip Button */}
          <Pressable
            onPress={handleClose}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <Text
              style={{
                color: colors.muted,
                textAlign: "center",
                fontWeight: "500",
                fontSize: 14,
              }}
            >
              Skip Tutorial
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
