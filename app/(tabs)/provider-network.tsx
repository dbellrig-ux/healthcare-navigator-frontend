import { useState, useCallback, useRef } from "react";
import {
  Text,
  View,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { BackButton } from "@/components/back-button";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

type ProviderType = "Individual" | "Facility" | "Individual,Facility";

interface ProviderResult {
  provider: {
    npi: string;
    name: string;
    provider_type: string;
    specialties: string[];
    facility_types: string[];
    accepting: string;
    gender: string;
    languages: string[];
    taxonomy: string;
  };
  address: {
    street1: string;
    street2: string;
    city: string;
    state: string;
    zipcode: string;
    phone: string;
  };
  distance: number;
}

export default function ProviderNetworkScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [providerType, setProviderType] = useState<ProviderType>("Individual,Facility");
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchResults = trpc.cmsProviderNetwork.search.useQuery(
    {
      query: searchQuery.trim(),
      zipcode: zipCode.trim(),
      type: providerType,
    },
    {
      enabled: false,
    }
  );

  const handleSearch = useCallback(() => {
    if (searchQuery.trim().length < 2 || zipCode.trim().length !== 5) return;
    setHasSearched(true);
    searchResults.refetch();
  }, [searchQuery, zipCode, searchResults]);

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

  const formatDistance = (miles: number) => {
    if (miles < 0.1) return "< 0.1 mi";
    return `${miles.toFixed(1)} mi`;
  };

  const getAcceptingBadge = (accepting: string) => {
    switch (accepting) {
      case "accepting":
        return { label: "Accepting Patients", color: "#16A34A", bg: "#DCFCE7" };
      case "not accepting":
        return { label: "Not Accepting", color: "#DC2626", bg: "#FEE2E2" };
      default:
        return { label: "Contact to Verify", color: "#9333EA", bg: "#F3E8FF" };
    }
  };

  const typeFilters: { label: string; value: ProviderType }[] = [
    { label: "All", value: "Individual,Facility" },
    { label: "Doctors", value: "Individual" },
    { label: "Facilities", value: "Facility" },
  ];

  const renderProvider = ({ item }: { item: ProviderResult }) => {
    const badge = getAcceptingBadge(item.provider.accepting);
    const isDoctor = item.provider.provider_type === "Individual";

    return (
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {/* Header row */}
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: isDoctor ? "#DBEAFE" : "#FEF3C7",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconSymbol
              name={isDoctor ? "person.fill" : "building.2.fill"}
              size={22}
              color={isDoctor ? "#2563EB" : "#D97706"}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: colors.foreground,
                marginBottom: 2,
              }}
            >
              {item.provider.name}
            </Text>
            {item.provider.taxonomy ? (
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>
                {item.provider.taxonomy}
              </Text>
            ) : null}
            {/* Accepting badge */}
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: badge.bg,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 10,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: badge.color }}>
                {badge.label}
              </Text>
            </View>
          </View>
          {/* Distance */}
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: colors.primary }}>
              {formatDistance(item.distance)}
            </Text>
          </View>
        </View>

        {/* Specialties */}
        {item.provider.specialties.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
            {item.provider.specialties.slice(0, 3).map((spec, i) => (
              <View
                key={i}
                style={{
                  backgroundColor: colors.background,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 11, color: colors.muted }}>{spec}</Text>
              </View>
            ))}
            {item.provider.specialties.length > 3 && (
              <View
                style={{
                  backgroundColor: colors.background,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 11, color: colors.muted }}>
                  +{item.provider.specialties.length - 3} more
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Facility types */}
        {item.provider.facility_types.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
            {item.provider.facility_types.map((ft, i) => (
              <View
                key={i}
                style={{
                  backgroundColor: "#FEF3C7",
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 8,
                }}
              >
                <Text style={{ fontSize: 11, color: "#92400E", fontWeight: "500" }}>{ft}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Address + Phone */}
        <View style={{ marginTop: 10, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <IconSymbol name="location.fill" size={14} color={colors.muted} />
            <Text style={{ fontSize: 12, color: colors.muted, flex: 1 }}>
              {item.address.street1}
              {item.address.street2 ? `, ${item.address.street2}` : ""}
              {`, ${item.address.city}, ${item.address.state} ${item.address.zipcode}`}
            </Text>
          </View>
          {item.address.phone ? (
            <Pressable
              onPress={() => handleCall(item.address.phone)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <IconSymbol name="phone.fill" size={14} color={colors.primary} />
                <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "500" }}>
                  {formatPhone(item.address.phone)}
                </Text>
              </View>
            </Pressable>
          ) : null}
        </View>

        {/* Languages */}
        {isDoctor && item.provider.languages.length > 0 && (
          <View style={{ marginTop: 6 }}>
            <Text style={{ fontSize: 11, color: colors.muted }}>
              Languages: {item.provider.languages.join(", ")}
            </Text>
          </View>
        )}

        {/* NPI */}
        <Text style={{ fontSize: 10, color: colors.muted, marginTop: 6, opacity: 0.6 }}>
          NPI: {item.provider.npi}
        </Text>
      </View>
    );
  };

  const providers = searchResults.data?.providers || [];
  const total = searchResults.data?.total || 0;

  return (
    <ScreenContainer className="bg-background">
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8 }}>
        {/* Header */}
        <BackButton />
        <Text
          style={{
            fontSize: 24,
            fontWeight: "800",
            color: colors.foreground,
            marginTop: 8,
            marginBottom: 4,
          }}
        >
          Provider Network
        </Text>
        <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 12 }}>
          Search doctors, hospitals & clinics from the CMS Marketplace database
        </Text>

        {/* Search Inputs */}
        <View style={{ gap: 8, marginBottom: 10 }}>
          <TextInput
            placeholder="Doctor name, hospital, or specialty..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 14,
              color: colors.foreground,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput
              placeholder="ZIP Code"
              placeholderTextColor={colors.muted}
              value={zipCode}
              onChangeText={(text) => setZipCode(text.replace(/\D/g, "").slice(0, 5))}
              keyboardType="number-pad"
              maxLength={5}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                borderRadius: 10,
                paddingHorizontal: 14,
                paddingVertical: 12,
                fontSize: 14,
                color: colors.foreground,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            />
            <Pressable
              onPress={handleSearch}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  borderRadius: 10,
                  paddingHorizontal: 20,
                  justifyContent: "center",
                  alignItems: "center",
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 14 }}>Search</Text>
            </Pressable>
          </View>
        </View>

        {/* Type Filter Chips */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          {typeFilters.map((filter) => {
            const isActive = providerType === filter.value;
            return (
              <Pressable
                key={filter.value}
                onPress={() => setProviderType(filter.value)}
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

        {/* Results */}
        {searchResults.isLoading || searchResults.isFetching ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 40 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ fontSize: 14, color: colors.muted, marginTop: 12 }}>
              Searching CMS provider database...
            </Text>
          </View>
        ) : hasSearched && providers.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 40 }}>
            <IconSymbol name="magnifyingglass" size={40} color={colors.muted} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.foreground,
                marginTop: 12,
              }}
            >
              No providers found
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.muted,
                marginTop: 4,
                textAlign: "center",
                paddingHorizontal: 32,
              }}
            >
              Try a different search term, ZIP code, or provider type
            </Text>
          </View>
        ) : hasSearched ? (
          <>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 8 }}>
              {total.toLocaleString()} providers found
              {providers.length < total ? ` (showing ${providers.length})` : ""}
            </Text>
            <FlatList
              data={providers}
              renderItem={renderProvider}
              keyExtractor={(item) => `${item.provider.npi}-${item.address.zipcode}`}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
            />
          </>
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 20 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: "#DBEAFE",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <IconSymbol name="stethoscope" size={32} color="#2563EB" />
            </View>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.foreground,
                marginBottom: 4,
              }}
            >
              Find Healthcare Providers
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.muted,
                textAlign: "center",
                paddingHorizontal: 32,
                lineHeight: 18,
              }}
            >
              Search for doctors, hospitals, and clinics near you. Data from the CMS Healthcare.gov
              Marketplace database.
            </Text>

            {/* Quick search suggestions */}
            <View style={{ marginTop: 20, gap: 8, width: "100%", paddingHorizontal: 16 }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
                Popular searches:
              </Text>
              {[
                { label: "Primary Care", icon: "stethoscope" },
                { label: "Hospital", icon: "building.2.fill" },
                { label: "Urgent Care", icon: "cross.case.fill" },
                { label: "Mental Health", icon: "heart.fill" },
              ].map((suggestion) => (
                <Pressable
                  key={suggestion.label}
                  onPress={() => {
                    setSearchQuery(suggestion.label);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      backgroundColor: colors.surface,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <IconSymbol name={suggestion.icon as any} size={16} color={colors.primary} />
                    <Text style={{ fontSize: 13, color: colors.foreground }}>{suggestion.label}</Text>
                  </View>
                </Pressable>
              ))}
            </View>

            <Text
              style={{
                fontSize: 11,
                color: colors.muted,
                marginTop: 20,
                textAlign: "center",
                opacity: 0.7,
              }}
            >
              Data source: CMS Healthcare.gov Marketplace API
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
