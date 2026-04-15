import { ScrollView, Text, View, Pressable, Platform, TextInput, FlatList } from "react-native";
import { useState } from "react";
import React from "react";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { BackButton } from "@/components/back-button";

interface HealthCondition {
  id: string;
  name: string;
  diagnosedDate: string;
  status: "active" | "resolved";
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  prescriber: string;
}

const MOCK_CONDITIONS: HealthCondition[] = [
  {
    id: "1",
    name: "Type 2 Diabetes",
    diagnosedDate: "2022-03-15",
    status: "active",
  },
  {
    id: "2",
    name: "Hypertension",
    diagnosedDate: "2021-06-20",
    status: "active",
  },
  {
    id: "3",
    name: "Seasonal Allergies",
    diagnosedDate: "2020-01-10",
    status: "active",
  },
];

const MOCK_MEDICATIONS: Medication[] = [
  {
    id: "1",
    name: "Metformin",
    dosage: "500mg",
    frequency: "Twice daily",
    prescriber: "Dr. Smith",
  },
  {
    id: "2",
    name: "Lisinopril",
    dosage: "10mg",
    frequency: "Once daily",
    prescriber: "Dr. Smith",
  },
  {
    id: "3",
    name: "Cetirizine",
    dosage: "10mg",
    frequency: "As needed",
    prescriber: "Dr. Johnson",
  },
];

export default function PersonalHealthInfoScreen() {
  const router = useRouter();
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<"conditions" | "medications" | "insurance" | "scanner">("conditions");
  const [conditions, setConditions] = useState(MOCK_CONDITIONS);
  const [medications, setMedications] = useState(MOCK_MEDICATIONS);

  const handleAddCondition = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Navigate to add condition screen
    router.push("/add-health-condition" as any);
  };

  const handleAddMedication = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Navigate to add medication screen
    router.push("/add-medication" as any);
  };

  const handleEditInsurance = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Navigate to edit insurance screen
    router.push("/edit-insurance" as any);
  };

  const handleScanPill = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/(tabs)/pill-scanner" as any);
  };

  const renderConditionCard = ({ item }: { item: HealthCondition }) => (
    <View className="bg-surface rounded-2xl p-4 border border-border mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
          <Text className="text-sm text-muted mt-1">
            Diagnosed: {new Date(item.diagnosedDate).toLocaleDateString()}
          </Text>
        </View>
        <View
          className={`px-3 py-1 rounded-full ${
            item.status === "active"
              ? "bg-error/10"
              : "bg-success/10"
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              item.status === "active" ? "text-error" : "text-success"
            }`}
          >
            {item.status === "active" ? "Active" : "Resolved"}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderMedicationCard = ({ item }: { item: Medication }) => (
    <View className="bg-surface rounded-2xl p-4 border border-border mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
          <Text className="text-sm text-muted mt-1">{item.dosage}</Text>
          <Text className="text-xs text-muted mt-1">{item.frequency}</Text>
          <Text className="text-xs text-muted mt-1">Prescriber: {item.prescriber}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <IconSymbol name="ellipsis" size={20} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      {/* Back Button */}
      <View className="px-4 pt-2">
        <BackButton />
      </View>

      {/* Header */}
      <View className="px-6 pt-2 pb-4">
        <Text className="text-2xl font-bold text-foreground">Personal Health Info</Text>
        <Text className="text-sm text-muted mt-1">Manage your health profile</Text>
      </View>

      {/* Tab Navigation */}
      <View className="flex-row gap-2 px-6 pb-4 border-b border-border overflow-x-auto">
        <Pressable
          onPress={() => setActiveTab("conditions")}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            className={`px-4 py-2 rounded-full ${
              activeTab === "conditions"
                ? "bg-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold text-sm ${
                activeTab === "conditions" ? "text-white" : "text-foreground"
              }`}
            >
              Conditions
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab("medications")}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            className={`px-4 py-2 rounded-full ${
              activeTab === "medications"
                ? "bg-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold text-sm ${
                activeTab === "medications" ? "text-white" : "text-foreground"
              }`}
            >
              Medications
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab("insurance")}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            className={`px-4 py-2 rounded-full ${
              activeTab === "insurance"
                ? "bg-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold text-sm ${
                activeTab === "insurance" ? "text-white" : "text-foreground"
              }`}
            >
              Insurance
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab("scanner")}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            className={`px-4 py-2 rounded-full ${
              activeTab === "scanner"
                ? "bg-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold text-sm ${
                activeTab === "scanner" ? "text-white" : "text-foreground"
              }`}
            >
              Scanner
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Conditions Tab */}
          {activeTab === "conditions" && (
            <View>
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-foreground">Health Conditions</Text>
                <Pressable
                  onPress={handleAddCondition}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="w-10 h-10 bg-primary rounded-full items-center justify-center">
                    <IconSymbol name="plus" size={20} color="#FFFFFF" />
                  </View>
                </Pressable>
              </View>

              {conditions.length > 0 ? (
                <FlatList
                  data={conditions}
                  renderItem={renderConditionCard}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              ) : (
                <View className="bg-surface rounded-2xl p-8 border border-border items-center">
                  <IconSymbol name="heart.fill" size={40} color={colors.muted} />
                  <Text className="text-muted text-center mt-3 font-medium">No conditions added</Text>
                  <Text className="text-sm text-muted text-center mt-2">
                    Add your health conditions to personalize your care recommendations
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Medications Tab */}
          {activeTab === "medications" && (
            <View>
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-foreground">Current Medications</Text>
                <Pressable
                  onPress={handleAddMedication}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="w-10 h-10 bg-primary rounded-full items-center justify-center">
                    <IconSymbol name="plus" size={20} color="#FFFFFF" />
                  </View>
                </Pressable>
              </View>

              {medications.length > 0 ? (
                <FlatList
                  data={medications}
                  renderItem={renderMedicationCard}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              ) : (
                <View className="bg-surface rounded-2xl p-8 border border-border items-center">
                  <IconSymbol name="pill.fill" size={40} color={colors.muted} />
                  <Text className="text-muted text-center mt-3 font-medium">No medications added</Text>
                  <Text className="text-sm text-muted text-center mt-2">
                    Add your current medications to track refills and get price alerts
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Insurance Tab */}
          {activeTab === "insurance" && (
            <View>
              <Text className="text-lg font-semibold text-foreground mb-4">Insurance Information</Text>

              {/* Insurance Card */}
              <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
                <View className="flex-row items-start justify-between mb-4">
                  <View>
                    <Text className="text-sm text-muted">Insurance Plan</Text>
                    <Text className="text-lg font-semibold text-foreground mt-1">Blue Cross PPO</Text>
                  </View>
                  <View className="bg-primary/10 px-3 py-1 rounded-full">
                    <Text className="text-xs font-semibold text-primary">Active</Text>
                  </View>
                </View>

                <View className="gap-3 mb-4">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Member ID</Text>
                    <Text className="text-sm font-semibold text-foreground">BCB123456789</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Group Number</Text>
                    <Text className="text-sm font-semibold text-foreground">GRP987654</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Deductible</Text>
                    <Text className="text-sm font-semibold text-foreground">$1,500</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Out-of-Pocket Max</Text>
                    <Text className="text-sm font-semibold text-foreground">$5,000</Text>
                  </View>
                </View>

                <Pressable
                  onPress={handleEditInsurance}
                  style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
                >
                  <View className="bg-primary rounded-lg py-3 items-center">
                    <Text className="text-white font-semibold">Edit Insurance</Text>
                  </View>
                </Pressable>
              </View>

              {/* Copay Information */}
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <Text className="text-lg font-semibold text-foreground mb-4">Copay Information</Text>

                <View className="gap-3">
                  <View className="flex-row justify-between items-center p-3 bg-background rounded-lg">
                    <Text className="text-sm text-muted">Generic Drugs</Text>
                    <Text className="text-lg font-bold text-foreground">$10</Text>
                  </View>
                  <View className="flex-row justify-between items-center p-3 bg-background rounded-lg">
                    <Text className="text-sm text-muted">Brand Drugs</Text>
                    <Text className="text-lg font-bold text-foreground">$30</Text>
                  </View>
                  <View className="flex-row justify-between items-center p-3 bg-background rounded-lg">
                    <Text className="text-sm text-muted">Specialty Drugs</Text>
                    <Text className="text-lg font-bold text-foreground">$50</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Scanner Tab */}
          {activeTab === "scanner" && (
            <View>
              <Text className="text-lg font-semibold text-foreground mb-4">Scan Pill Bottle</Text>

              <View className="bg-surface rounded-2xl p-8 border border-border items-center mb-4">
                <View className="w-20 h-20 bg-primary/10 rounded-full items-center justify-center mb-4">
                  <IconSymbol name="camera.fill" size={40} color={colors.primary} />
                </View>
                <Text className="text-lg font-semibold text-foreground text-center mb-2">
                  Scan Your Prescription
                </Text>
                <Text className="text-sm text-muted text-center mb-6 leading-relaxed">
                  Take a photo of your pill bottle label. Our AI will extract all prescription details including medication name, dosage, refill dates, and more.
                </Text>

                <Pressable
                  onPress={handleScanPill}
                  style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
                >
                  <View className="bg-primary rounded-lg py-3 px-8 items-center">
                    <Text className="text-white font-semibold">Start Scanning</Text>
                  </View>
                </Pressable>
              </View>

              <View className="bg-success/10 rounded-2xl p-4 border border-success/30">
                <View className="flex-row gap-3">
                  <IconSymbol name="checkmark.circle.fill" size={24} color={colors.success} />
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-success mb-1">What We Extract</Text>
                    <Text className="text-xs text-success/80 leading-relaxed">
                      Medication name, dosage, quantity, days supply, fill date, refill date, prescriber, pharmacy info, and Rx number.
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
