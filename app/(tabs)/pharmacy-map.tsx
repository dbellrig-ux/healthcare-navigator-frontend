import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import type { PharmacyMarker } from "@/lib/map-service";

// Mock pharmacy data with pricing
const MOCK_PHARMACIES: PharmacyMarker[] = [
  {
    id: "cvs-001",
    name: "CVS Pharmacy",
    latitude: 40.7128,
    longitude: -74.006,
    address: "123 Main St",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    phone: "(212) 555-0101",
    distance: 500,
    rating: 4.5,
    reviewCount: 150,
    url: "https://cvs.com",
    bestPrice: 24.99,
    bestSource: "GoodRx",
    savings: 75.01,
    savingsPercentage: 75.0,
    isHighlighted: true,
  },
  {
    id: "walgreens-001",
    name: "Walgreens",
    latitude: 40.7228,
    longitude: -74.006,
    address: "456 Park Ave",
    city: "New York",
    state: "NY",
    zipCode: "10002",
    phone: "(212) 555-0102",
    distance: 1200,
    rating: 4.2,
    reviewCount: 120,
    url: "https://walgreens.com",
    bestPrice: 32.5,
    bestSource: "SingleCare",
    savings: 67.5,
    savingsPercentage: 67.5,
    isHighlighted: false,
  },
  {
    id: "walmart-001",
    name: "Walmart Pharmacy",
    latitude: 40.7328,
    longitude: -74.006,
    address: "789 Broadway",
    city: "New York",
    state: "NY",
    zipCode: "10003",
    phone: "(212) 555-0103",
    distance: 2000,
    rating: 3.8,
    reviewCount: 95,
    url: "https://walmart.com",
    bestPrice: 45.0,
    bestSource: "Cash",
    savings: 55.0,
    savingsPercentage: 55.0,
    isHighlighted: false,
  },
  {
    id: "duane-reade-001",
    name: "Duane Reade",
    latitude: 40.7428,
    longitude: -74.006,
    address: "321 5th Ave",
    city: "New York",
    state: "NY",
    zipCode: "10004",
    phone: "(212) 555-0104",
    distance: 2500,
    rating: 4.0,
    reviewCount: 110,
    url: "https://duanereade.com",
    bestPrice: 38.99,
    bestSource: "TrumpRx",
    savings: 61.01,
    savingsPercentage: 61.0,
    isHighlighted: false,
  },
];

export default function PharmacyMapScreen() {
  const colors = useColors();
  const [priceFilter, setPriceFilter] = useState<"all" | "best" | "good" | "value">("all");
  const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyMarker | null>(null);

  const pharmacies = MOCK_PHARMACIES;

  const getMarkerColor = (pharmacy: PharmacyMarker) => {
    if (pharmacy.isHighlighted) return "#22C55E"; // Green
    if (pharmacy.savingsPercentage > 70) return "#3B82F6"; // Blue
    if (pharmacy.savingsPercentage > 60) return "#F59E0B"; // Amber
    return "#EF4444"; // Red
  };

  const stats = {
    totalPharmacies: pharmacies.length,
    bestPrice: Math.min(...pharmacies.map((p) => p.bestPrice)),
    averageSavings:
      pharmacies.reduce((sum, p) => sum + p.savings, 0) / pharmacies.length,
    totalSavings: pharmacies.reduce((sum, p) => sum + p.savings, 0),
  };

  return (
    <ScreenContainer className="flex-1 p-0">
      <View className="flex-1 bg-background">
        {/* Map placeholder */}
        <View className="h-64 bg-surface border-b border-border items-center justify-center">
          <Text className="text-muted text-center px-4">
            📍 Google Maps View
            {"\n"}
            Install react-native-maps on native platforms to enable interactive map
          </Text>
        </View>

        {/* Filter buttons */}
        <View className="flex-row gap-2 p-4 border-b border-border">
          <Pressable
            onPress={() => setPriceFilter("all")}
            className={cn(
              "flex-1 py-2 px-3 rounded-lg items-center",
              priceFilter === "all" ? "bg-primary" : "bg-surface border border-border"
            )}
          >
            <Text
              className={cn(
                "text-sm font-semibold",
                priceFilter === "all" ? "text-background" : "text-foreground"
              )}
            >
              All
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPriceFilter("best")}
            className={cn(
              "flex-1 py-2 px-3 rounded-lg items-center",
              priceFilter === "best" ? "bg-success" : "bg-surface border border-border"
            )}
          >
            <Text
              className={cn(
                "text-sm font-semibold",
                priceFilter === "best" ? "text-background" : "text-foreground"
              )}
            >
              Best
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPriceFilter("good")}
            className={cn(
              "flex-1 py-2 px-3 rounded-lg items-center",
              priceFilter === "good" ? "bg-primary" : "bg-surface border border-border"
            )}
          >
            <Text
              className={cn(
                "text-sm font-semibold",
                priceFilter === "good" ? "text-background" : "text-foreground"
              )}
            >
              Good
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPriceFilter("value")}
            className={cn(
              "flex-1 py-2 px-3 rounded-lg items-center",
              priceFilter === "value" ? "bg-warning" : "bg-surface border border-border"
            )}
          >
            <Text
              className={cn(
                "text-sm font-semibold",
                priceFilter === "value" ? "text-background" : "text-foreground"
              )}
            >
              Value
            </Text>
          </Pressable>
        </View>

        {/* Stats */}
        <View className="px-4 py-3 border-b border-border">
          <View className="flex-row justify-between">
            <View>
              <Text className="text-xs text-muted">Pharmacies</Text>
              <Text className="text-lg font-bold text-foreground">
                {stats.totalPharmacies}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted">Best Price</Text>
              <Text className="text-lg font-bold text-success">
                ${stats.bestPrice.toFixed(2)}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted">Avg Savings</Text>
              <Text className="text-lg font-bold text-primary">
                ${stats.averageSavings.toFixed(2)}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted">Total Savings</Text>
              <Text className="text-lg font-bold text-foreground">
                ${stats.totalSavings.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Pharmacy list */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {pharmacies.map((pharmacy) => (
            <Pressable
              key={pharmacy.id}
              onPress={() => setSelectedPharmacy(pharmacy)}
              className={cn(
                "px-4 py-3 border-b border-border flex-row items-center justify-between",
                selectedPharmacy?.id === pharmacy.id && "bg-surface"
              )}
            >
              <View className="flex-1">
                <Text className="font-semibold text-foreground">{pharmacy.name}</Text>
                <Text className="text-xs text-muted">{pharmacy.address}</Text>
                <View className="flex-row gap-2 mt-1">
                  <Text className="text-xs text-muted">
                    ⭐ {pharmacy.rating.toFixed(1)}
                  </Text>
                  <Text className="text-xs text-muted">
                    📍 {(pharmacy.distance / 1000).toFixed(1)} km
                  </Text>
                </View>
              </View>

              <View className="items-end">
                <View
                  className={cn(
                    "px-2 py-1 rounded",
                    pharmacy.isHighlighted ? "bg-success" : "bg-surface border border-border"
                  )}
                >
                  <Text
                    className={cn(
                      "font-bold text-sm",
                      pharmacy.isHighlighted ? "text-background" : "text-foreground"
                    )}
                  >
                    ${pharmacy.bestPrice.toFixed(2)}
                  </Text>
                </View>
                <Text className="text-xs text-success mt-1">
                  Save ${pharmacy.savings.toFixed(2)}
                </Text>
                <Text className="text-xs text-muted">
                  {pharmacy.bestSource.toUpperCase()}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
