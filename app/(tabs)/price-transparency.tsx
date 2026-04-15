import { useState, useCallback } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  Pressable,
  Platform,
  ActivityIndicator,
  Linking,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { searchProcedures, MOCK_PROCEDURES } from "@/lib/mock-data";
import { SearchResult } from "@/lib/types";
import { BackButton } from "@/components/back-button";
import { trpc } from "@/lib/trpc";
import { useInsuranceProfile } from "@/hooks/use-insurance-profile";

type ViewMode = "all" | "cash" | "insurance";

export default function PriceTransparencyScreen() {
  const colors = useColors();
  const router = useRouter();
  const insuranceProfile = useInsuranceProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("all");

  // CMS in-network provider query
  const providerQuery = trpc.procedureProvider.searchByProcedure.useQuery(
    { procedure: searchQuery.trim(), zipcode: zipCode.trim() },
    { enabled: false }
  );

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      if (query.length >= 2) {
        const searchResults = searchProcedures(query);
        setResults(searchResults);
        setShowSuggestions(false);
        setHasSearched(true);

        // Also search CMS providers if zip code is provided
        if (zipCode.trim().length === 5) {
          providerQuery.refetch();
        }
      } else {
        setResults([]);
        setHasSearched(false);
      }
    },
    [zipCode, providerQuery]
  );

  const handleSuggestionSelect = (procedure: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSearchQuery(procedure);
    handleSearch(procedure);
    setShowSuggestions(false);
  };

  const handleCall = (phone: string) => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length >= 10) {
      Linking.openURL(`tel:${cleaned}`);
    }
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const filteredSuggestions = MOCK_PROCEDURES.filter((proc) =>
    proc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const inNetworkProviders = providerQuery.data?.inNetworkProviders || [];
  const copayEstimate = providerQuery.data?.copayEstimate || { low: 0, high: 0 };
  const copayNotes = providerQuery.data?.copayNotes || "";
  const totalInNetwork = providerQuery.data?.totalInNetworkFound || 0;

  // Show copay estimate if user has insurance
  const hasInsurance = insuranceProfile.hasCopay;
  const userCopay = insuranceProfile.copay;

  const getAcceptingBadge = (accepting: string) => {
    switch (accepting) {
      case "accepting":
        return { label: "Accepting", color: "#16A34A", bg: "#DCFCE7" };
      case "not accepting":
        return { label: "Not Accepting", color: "#DC2626", bg: "#FEE2E2" };
      default:
        return { label: "Call to Verify", color: "#9333EA", bg: "#F3E8FF" };
    }
  };

  const viewFilters: { label: string; value: ViewMode }[] = [
    { label: "All Options", value: "all" },
    { label: "Cash Prices", value: "cash" },
    ...(hasInsurance ? [{ label: "In-Network", value: "insurance" as const }] : []),
  ];

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1">
        {/* Header with Back Button */}
        <View className="p-6 pb-2">
          <View className="flex-row items-center mb-4">
            <BackButton />
          </View>
          <Text className="text-3xl font-bold text-foreground mb-1">Price Transparency</Text>
          <Text className="text-sm text-muted leading-relaxed">
            {hasInsurance
              ? `Compare cash prices vs your copay ($${userCopay}) to find the best deal`
              : "Compare cash prices across providers to find the best deal"}
          </Text>
        </View>

        {/* Insurance Copay Banner */}
        {hasInsurance && insuranceProfile.profile && (
          <View className="mx-6 mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <Text className="text-sm font-semibold text-blue-900 mb-1">
              Your Insurance Copay
            </Text>
            <Text className="text-2xl font-bold text-blue-900">
              ${userCopay}
            </Text>
            <Text className="text-xs text-blue-700 mt-2">
              {insuranceProfile.profile.planName || "Insurance Plan"} • {insuranceProfile.profile.carrierName}
            </Text>
          </View>
        )}

        {/* Search Inputs */}
        <View className="px-6 pb-2">
          <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              className="flex-1 ml-3 text-base text-foreground"
              placeholder="Search procedures (e.g., MRI, X-Ray)"
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              returnKeyType="search"
              onSubmitEditing={() => handleSearch(searchQuery)}
            />
          </View>

          {/* ZIP Code input */}
          <View className="mt-2 flex-row items-center gap-2">
            <View
              className="flex-1 bg-surface rounded-xl border border-border flex-row items-center px-4 py-3"
            >
              <IconSymbol name="location.fill" size={16} color={colors.muted} />
              <TextInput
                className="flex-1 ml-2 text-sm text-foreground"
                placeholder="ZIP Code (for in-network search)"
                placeholderTextColor={colors.muted}
                value={zipCode}
                onChangeText={(text) => setZipCode(text.replace(/\D/g, "").slice(0, 5))}
                keyboardType="number-pad"
                maxLength={5}
                returnKeyType="search"
                onSubmitEditing={() => handleSearch(searchQuery)}
              />
            </View>
            <Pressable
              onPress={() => handleSearch(searchQuery)}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 14 }}>Search</Text>
            </Pressable>
          </View>

          {/* Suggestions Dropdown */}
          {showSuggestions && searchQuery.length > 0 && filteredSuggestions.length > 0 && (
            <View className="mt-2 bg-surface rounded-xl border border-border overflow-hidden">
              {filteredSuggestions.slice(0, 5).map((procedure, index) => (
                <Pressable
                  key={procedure}
                  onPress={() => handleSuggestionSelect(procedure)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    className="px-4 py-3 flex-row items-center"
                    style={{
                      borderTopWidth: index > 0 ? 0.5 : 0,
                      borderTopColor: colors.border,
                    }}
                  >
                    <IconSymbol name="magnifyingglass" size={16} color={colors.muted} />
                    <Text className="ml-3 text-foreground">{procedure}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* View Mode Filter */}
        {hasSearched && (results.length > 0 || inNetworkProviders.length > 0) && (
          <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 24, marginBottom: 8 }}>
            {viewFilters.map((filter) => {
              const isActive = viewMode === filter.value;
              return (
                <Pressable
                  key={filter.value}
                  onPress={() => {
                    setViewMode(filter.value);
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 6,
                      borderRadius: 16,
                      backgroundColor: isActive ? colors.primary : colors.surface,
                      borderWidth: 1,
                      borderColor: isActive ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        color: isActive ? "#FFFFFF" : colors.muted,
                      }}
                    >
                      {filter.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Results */}
        <ScrollView className="flex-1 px-6">
          {/* Empty state */}
          {!hasSearched && (
            <View className="items-center justify-center py-12">
              <IconSymbol name="magnifyingglass" size={48} color={colors.muted} />
              <Text className="text-muted text-center mt-4 text-base">
                Search for a medical procedure to compare prices
              </Text>
              <Text className="text-sm text-muted text-center mt-2 px-4">
                Add your ZIP code to also see in-network providers with copay estimates
              </Text>
            </View>
          )}

          {/* No results */}
          {hasSearched && results.length === 0 && inNetworkProviders.length === 0 && (
            <View className="items-center justify-center py-12">
              <IconSymbol name="magnifyingglass" size={48} color={colors.muted} />
              <Text className="text-muted text-center mt-4 text-base">
                No results found for "{searchQuery}"
              </Text>
              <Text className="text-sm text-muted text-center mt-2 px-4">
                Try a different search term or add a ZIP code
              </Text>
            </View>
          )}

          {hasSearched && (results.length > 0 || inNetworkProviders.length > 0) && (
            <View className="gap-3 pb-6">
              {/* Summary Banner */}
              {copayEstimate.high > 0 && (viewMode === "all" || viewMode === "insurance") && (
                <View
                  style={{
                    backgroundColor: "#EFF6FF",
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: "#BFDBFE",
                    marginBottom: 4,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <IconSymbol name="shield.fill" size={16} color="#2563EB" />
                    <Text style={{ fontSize: 14, fontWeight: "700", color: "#1E40AF" }}>
                      Insurance Copay Estimate
                    </Text>
                  </View>
                  <Text style={{ fontSize: 13, color: "#1E40AF", marginBottom: 2 }}>
                    {copayEstimate.low === copayEstimate.high
                      ? `$${copayEstimate.low} typical copay`
                      : `$${copayEstimate.low} – $${copayEstimate.high} typical copay range`}
                  </Text>
                  <Text style={{ fontSize: 11, color: "#3B82F6" }}>{copayNotes}</Text>
                </View>
              )}

              {/* Cash Price Results */}
              {(viewMode === "all" || viewMode === "cash") && results.length > 0 && (
                <>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: "#16A34A",
                      }}
                    />
                    <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
                      Cash Prices
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>
                      ({results.length} options)
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11, color: colors.muted, marginBottom: 4, marginLeft: 12 }}>
                    Cash is typically 30-40% less than insurance billing
                  </Text>

                  {results.map((result) => (
                    <Pressable
                      key={result.id}
                      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    >
                      <View
                        className={`rounded-2xl p-4 border ${
                          result.providerId === "green-imaging"
                            ? "bg-success/5 border-success/30"
                            : "bg-surface border-border"
                        }`}
                      >
                        {result.providerId === "green-imaging" && (
                          <View className="mb-2 bg-success/20 rounded-lg px-3 py-1 self-start">
                            <Text className="text-xs font-bold text-success">BEST CASH PRICE</Text>
                          </View>
                        )}
                        <View className="flex-row items-start justify-between mb-2">
                          <View className="flex-1">
                            <Text className="text-base font-semibold text-foreground">
                              {result.name}
                            </Text>
                            <Text className="text-xs text-muted mt-1">
                              {result.address}, {result.city}, {result.state}
                            </Text>
                            <View className="flex-row items-center mt-1 gap-3">
                              {result.distance > 0 && (
                                <View className="flex-row items-center">
                                  <IconSymbol name="location.fill" size={12} color={colors.muted} />
                                  <Text className="text-xs text-muted ml-1">
                                    {result.distance} mi
                                  </Text>
                                </View>
                              )}
                              <Text className="text-xs text-foreground">
                                ★ {result.rating} ({result.reviewCount})
                              </Text>
                            </View>
                          </View>
                        </View>

                        {/* Price Box */}
                        <View className="bg-background rounded-xl p-3 gap-2">
                          <View className="flex-row justify-between items-center">
                            <Text className="text-xs text-muted">Insurance Billed</Text>
                            <Text
                              className="text-sm text-muted"
                              style={{ textDecorationLine: "line-through" }}
                            >
                              ${result.insurancePrice.toLocaleString()}
                            </Text>
                          </View>
                          <View className="flex-row justify-between items-center">
                            <Text className="text-sm font-semibold text-success">Cash Price</Text>
                            <Text className="text-lg font-bold text-success">
                              ${result.cashPrice.toLocaleString()}
                            </Text>
                          </View>
                          <View
                            className="rounded-lg px-3 py-1"
                            style={{ backgroundColor: "#DCFCE7" }}
                          >
                            <Text className="text-xs font-semibold text-success text-center">
                              Save ${result.savings.toLocaleString()} ({result.savingsPercentage}%)
                              vs insurance billing
                            </Text>
                          </View>
                        </View>

                        {result.providerId === "green-imaging" && (
                          <Pressable
                            onPress={() => {
                              if (Platform.OS !== "web") {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                              }
                              router.push("/(tabs)/green-imaging");
                            }}
                            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                          >
                            <View className="mt-2 bg-success/20 rounded-lg py-2 flex-row items-center justify-center gap-2">
                              <Text className="text-success font-semibold text-sm">
                                Book at Green Imaging
                              </Text>
                              <IconSymbol
                                name="chevron.right"
                                size={14}
                                color={colors.success}
                              />
                            </View>
                          </Pressable>
                        )}
                      </View>
                    </Pressable>
                  ))}
                </>
              )}

              {/* In-Network Provider Results */}
              {(viewMode === "all" || viewMode === "insurance") && (
                <>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      marginTop: viewMode === "all" ? 12 : 4,
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: "#2563EB",
                      }}
                    />
                    <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
                      In-Network Providers
                    </Text>
                    {totalInNetwork > 0 && (
                      <Text style={{ fontSize: 12, color: colors.muted }}>
                        ({totalInNetwork} found)
                      </Text>
                    )}
                  </View>

                  {!zipCode.trim() && (
                    <View
                      style={{
                        backgroundColor: colors.surface,
                        borderRadius: 10,
                        padding: 12,
                        borderWidth: 1,
                        borderColor: colors.border,
                        marginBottom: 4,
                      }}
                    >
                      <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
                        Enter your ZIP code above to find in-network providers near you
                      </Text>
                    </View>
                  )}

                  {zipCode.trim().length === 5 && providerQuery.isLoading && (
                    <View style={{ alignItems: "center", paddingVertical: 20 }}>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 8 }}>
                        Searching CMS provider database...
                      </Text>
                    </View>
                  )}

                  {zipCode.trim().length === 5 &&
                    !providerQuery.isLoading &&
                    inNetworkProviders.length === 0 &&
                    providerQuery.isFetched && (
                      <View
                        style={{
                          backgroundColor: colors.surface,
                          borderRadius: 10,
                          padding: 12,
                          borderWidth: 1,
                          borderColor: colors.border,
                        }}
                      >
                        <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
                          No in-network providers found for this procedure near {zipCode}. Try a
                          different ZIP code.
                        </Text>
                      </View>
                    )}

                  {inNetworkProviders.map((provider) => {
                    const badge = getAcceptingBadge(provider.accepting);
                    const isDoctor = provider.providerType === "Individual";

                    return (
                      <View
                        key={`${provider.npi}-${provider.zipcode}`}
                        style={{
                          backgroundColor: colors.surface,
                          borderRadius: 16,
                          padding: 14,
                          borderWidth: 1,
                          borderColor: colors.border,
                        }}
                      >
                        {/* Provider header */}
                        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                          <View
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 19,
                              backgroundColor: isDoctor ? "#DBEAFE" : "#FEF3C7",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <IconSymbol
                              name={isDoctor ? "person.fill" : "building.2.fill"}
                              size={18}
                              color={isDoctor ? "#2563EB" : "#D97706"}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{
                                fontSize: 14,
                                fontWeight: "700",
                                color: colors.foreground,
                              }}
                            >
                              {provider.name}
                            </Text>
                            <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>
                              {provider.specialty}
                            </Text>
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3 }}>
                              <View
                                style={{
                                  backgroundColor: badge.bg,
                                  paddingHorizontal: 6,
                                  paddingVertical: 1,
                                  borderRadius: 8,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontWeight: "600",
                                    color: badge.color,
                                  }}
                                >
                                  {badge.label}
                                </Text>
                              </View>
                              {provider.distance > 0 && (
                                <Text style={{ fontSize: 11, color: colors.primary, fontWeight: "600" }}>
                                  {provider.distance.toFixed(1)} mi
                                </Text>
                              )}
                            </View>
                          </View>
                        </View>

                        {/* Address */}
                        <View style={{ marginTop: 8, marginLeft: 48 }}>
                          <Text style={{ fontSize: 11, color: colors.muted }}>
                            {provider.address}, {provider.city}, {provider.state}{" "}
                            {provider.zipcode}
                          </Text>
                        </View>

                        {/* Copay estimate box */}
                        <View
                          style={{
                            backgroundColor: colors.background,
                            borderRadius: 10,
                            padding: 10,
                            marginTop: 8,
                            gap: 4,
                          }}
                        >
                          <View
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                              <IconSymbol name="shield.fill" size={12} color="#2563EB" />
                              <Text style={{ fontSize: 12, fontWeight: "600", color: "#2563EB" }}>
                                Est. Copay
                              </Text>
                            </View>
                            <Text style={{ fontSize: 16, fontWeight: "800", color: "#2563EB" }}>
                              {provider.estimatedCopay.low === provider.estimatedCopay.high
                                ? `$${provider.estimatedCopay.low}`
                                : `$${provider.estimatedCopay.low} – $${provider.estimatedCopay.high}`}
                            </Text>
                          </View>
                          {provider.coinsurancePercent > 0 && (
                            <Text style={{ fontSize: 10, color: colors.muted }}>
                              or {provider.coinsurancePercent}% coinsurance after deductible
                            </Text>
                          )}
                        </View>

                        {/* Phone */}
                        {provider.phone && (
                          <Pressable
                            onPress={() => handleCall(provider.phone)}
                            style={({ pressed }) => [
                              { opacity: pressed ? 0.7 : 1, marginTop: 6, marginLeft: 48 },
                            ]}
                          >
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                              <IconSymbol name="phone.fill" size={12} color={colors.primary} />
                              <Text
                                style={{
                                  fontSize: 12,
                                  color: colors.primary,
                                  fontWeight: "500",
                                }}
                              >
                                {formatPhone(provider.phone)}
                              </Text>
                            </View>
                          </Pressable>
                        )}
                      </View>
                    );
                  })}
                </>
              )}

              {/* Comparison Tip */}
              {results.length > 0 && inNetworkProviders.length > 0 && viewMode === "all" && (
                <View
                  style={{
                    backgroundColor: "#FFFBEB",
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: "#FDE68A",
                    marginTop: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 4,
                    }}
                  >
                    <IconSymbol name="info.circle.fill" size={14} color="#D97706" />
                    <Text style={{ fontSize: 13, fontWeight: "700", color: "#92400E" }}>
                      Compare Your Options
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: "#92400E", lineHeight: 17 }}>
                    Cash prices are often 30-40% less than insurance billing because providers avoid
                    claim processing, denials, and 90-120 day payment delays. Even in-network
                    doctors may offer cash discounts. Compare the copay above with the cash prices
                    to find your best deal.
                  </Text>
                </View>
              )}

              {/* Data source */}
              <Text
                style={{
                  fontSize: 10,
                  color: colors.muted,
                  textAlign: "center",
                  marginTop: 8,
                  opacity: 0.6,
                }}
              >
                In-network data: CMS Healthcare.gov Marketplace API. Copay estimates are typical
                ranges and may vary by plan.
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
