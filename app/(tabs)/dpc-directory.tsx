import { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Linking,
  Modal,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useLocation } from "@/hooks/use-location";
import { useFavorites } from "@/hooks/use-favorites";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  getAllProviderTypes,
  getProvidersByType,
  searchSpecialists,
  SPECIALTIES,
  type CareType,
  type SortBy,
  type SpecialistSearchMode,
  type HealthcareProvider,
} from "@/server/services/care-finder";
import {
  searchByName as npiSearchByName,
  searchBySpecialty as npiSearchBySpecialty,
  SPECIALTY_TAXONOMY_MAP,
  type NPIProvider,
} from "@/server/services/npi-registry";
import {
  getZipCodeCoordinates,
  filterProvidersByZipCode,
  sortProvidersByDistance,
  isValidZipCode,
} from "@/server/services/zip-code-service";

const US_STATES = [
  { abbr: "AL", name: "Alabama" }, { abbr: "AK", name: "Alaska" }, { abbr: "AZ", name: "Arizona" },
  { abbr: "AR", name: "Arkansas" }, { abbr: "CA", name: "California" }, { abbr: "CO", name: "Colorado" },
  { abbr: "CT", name: "Connecticut" }, { abbr: "DE", name: "Delaware" }, { abbr: "FL", name: "Florida" },
  { abbr: "GA", name: "Georgia" }, { abbr: "HI", name: "Hawaii" }, { abbr: "ID", name: "Idaho" },
  { abbr: "IL", name: "Illinois" }, { abbr: "IN", name: "Indiana" }, { abbr: "IA", name: "Iowa" },
  { abbr: "KS", name: "Kansas" }, { abbr: "KY", name: "Kentucky" }, { abbr: "LA", name: "Louisiana" },
  { abbr: "ME", name: "Maine" }, { abbr: "MD", name: "Maryland" }, { abbr: "MA", name: "Massachusetts" },
  { abbr: "MI", name: "Michigan" }, { abbr: "MN", name: "Minnesota" }, { abbr: "MS", name: "Mississippi" },
  { abbr: "MO", name: "Missouri" }, { abbr: "MT", name: "Montana" }, { abbr: "NE", name: "Nebraska" },
  { abbr: "NV", name: "Nevada" }, { abbr: "NH", name: "New Hampshire" }, { abbr: "NJ", name: "New Jersey" },
  { abbr: "NM", name: "New Mexico" }, { abbr: "NY", name: "New York" }, { abbr: "NC", name: "North Carolina" },
  { abbr: "ND", name: "North Dakota" }, { abbr: "OH", name: "Ohio" }, { abbr: "OK", name: "Oklahoma" },
  { abbr: "OR", name: "Oregon" }, { abbr: "PA", name: "Pennsylvania" }, { abbr: "RI", name: "Rhode Island" },
  { abbr: "SC", name: "South Carolina" }, { abbr: "SD", name: "South Dakota" }, { abbr: "TN", name: "Tennessee" },
  { abbr: "TX", name: "Texas" }, { abbr: "UT", name: "Utah" }, { abbr: "VT", name: "Vermont" },
  { abbr: "VA", name: "Virginia" }, { abbr: "WA", name: "Washington" }, { abbr: "WV", name: "West Virginia" },
  { abbr: "WI", name: "Wisconsin" }, { abbr: "WY", name: "Wyoming" }, { abbr: "DC", name: "Washington DC" },
];

// Map full state names to abbreviations for reverse geocoding
const STATE_ABBREVIATIONS: Record<string, string> = Object.fromEntries(
  US_STATES.map((s) => [s.name, s.abbr])
);

const SORT_OPTIONS: { key: SortBy; label: string; icon: string }[] = [
  { key: "distance", label: "Nearest", icon: "near-me" },
  { key: "rating", label: "Top Rated", icon: "star" },
  { key: "price", label: "Lowest Price", icon: "attach-money" },
];

// Convert NPI result to HealthcareProvider format for display
function npiToProvider(npi: NPIProvider): HealthcareProvider {
  return {
    id: `npi-${npi.npi}`,
    name: npi.name,
    type: "specialist",
    location: `${npi.city}, ${npi.state}`,
    address: npi.practiceLocationAddress,
    phone: npi.phone,
    rating: 0, // NPI doesn't provide ratings
    reviews: 0,
    acceptsInsurance: true,
    acceptsCash: true,
    specialties: [npi.specialty, ...npi.otherSpecialties].filter(Boolean),
    services: [npi.specialty],
    coords: { latitude: 0, longitude: 0 },
    npi: npi.npi,
  } as HealthcareProvider & { npi?: string };
}

export default function FindAffordableCareScreen() {
  const colors = useColors();
  const { location, loading: locLoading, error: locError, requestPermission } = useLocation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [selectedType, setSelectedType] = useState<CareType | null>(null);
  const [providers, setProviders] = useState<HealthcareProvider[]>([]);
  const [npiResults, setNpiResults] = useState<HealthcareProvider[]>([]);
  const [loading, setLoading] = useState(false);
  const [npiLoading, setNpiLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [careTypes, setCareTypes] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("distance");
  const [locationRequested, setLocationRequested] = useState(false);
  const [specialistMode, setSpecialistMode] = useState<SpecialistSearchMode | null>(null);
  const [specialtyQuery, setSpecialtyQuery] = useState("");
  // Provider detail modal
  const [detailProvider, setDetailProvider] = useState<HealthcareProvider | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  // NPI search state
  const [showNpiResults, setShowNpiResults] = useState(false);
  // State selector for NPI search
  const [npiState, setNpiState] = useState<string>("");
  const [showStatePicker, setShowStatePicker] = useState(false);
  // Zip code search state
  const [zipCode, setZipCode] = useState("");
  const [radius, setRadius] = useState<5 | 10 | 25 | 50>(10);
  const [showZipCodeFilter, setShowZipCodeFilter] = useState(false);

  useEffect(() => {
    getAllProviderTypes().then(setCareTypes).catch(console.error);
  }, []);

  useEffect(() => {
    if (!locationRequested) {
      setLocationRequested(true);
      requestPermission();
    }
  }, []);

  const userCoords = location ? { latitude: location.latitude, longitude: location.longitude } : undefined;

  // Auto-detect state from GPS location
  useEffect(() => {
    if (location?.state && !npiState) {
      // Convert full state name to 2-letter abbreviation
      const abbr = STATE_ABBREVIATIONS[location.state] || location.state;
      setNpiState(abbr);
    }
  }, [location?.state]);

  const selectType = async (type: CareType) => {
    setSelectedType(type);
    setShowNpiResults(false);
    setNpiResults([]);
    if (type === "specialist") {
      setSpecialistMode(null);
      return;
    }
    setLoading(true);
    try {
      setProviders(await getProvidersByType(type, userCoords, sortBy));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectSpecialistMode = (mode: SpecialistSearchMode) => {
    setSpecialistMode(mode);
    setSpecialtyQuery("");
    setShowNpiResults(false);
    setNpiResults([]);
    setLoading(true);
    searchSpecialists("", mode, userCoords, sortBy)
      .then(setProviders)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleSpecialistSearch = useCallback(async (query: string) => {
    setSpecialtyQuery(query);
    if (!specialistMode) return;
    // Search local providers
    searchSpecialists(query, specialistMode, userCoords, sortBy)
      .then(setProviders)
      .catch(console.error);
    // Also search NPI registry if query is long enough
    if (query.length >= 3) {
      setNpiLoading(true);
      try {
        let results: NPIProvider[] = [];
        if (specialistMode === "name") {
          const parts = query.trim().split(/\s+/);
          const first = parts[0] || "";
          const last = parts.length > 1 ? parts.slice(1).join(" ") : first;
          if (first.length >= 2) {
            results = await npiSearchByName(first, last, { state: npiState || undefined, limit: 10 });
          }
        } else {
          const taxonomy = SPECIALTY_TAXONOMY_MAP[query] || query;
          results = await npiSearchBySpecialty(taxonomy, { state: npiState || undefined, limit: 10 });
        }
        setNpiResults(results.map(npiToProvider));
        setShowNpiResults(results.length > 0);
      } catch (e) {
        console.error("NPI search error:", e);
      } finally {
        setNpiLoading(false);
      }
    } else {
      setNpiResults([]);
      setShowNpiResults(false);
    }
  }, [specialistMode, userCoords, sortBy, npiState]);

  const selectSpecialty = useCallback(async (specialty: string) => {
    setSpecialtyQuery(specialty);
    setLoading(true);
    searchSpecialists(specialty, "specialty", userCoords, sortBy)
      .then(setProviders)
      .catch(console.error)
      .finally(() => setLoading(false));
    // Also search NPI
    setNpiLoading(true);
    try {
      const taxonomy = SPECIALTY_TAXONOMY_MAP[specialty] || specialty;
      const results = await npiSearchBySpecialty(taxonomy, { state: npiState || undefined, limit: 15 });
      setNpiResults(results.map(npiToProvider));
      setShowNpiResults(results.length > 0);
    } catch (e) {
      console.error(e);
    } finally {
      setNpiLoading(false);
    }
  }, [userCoords, sortBy, npiState]);

  useEffect(() => {
    if (selectedType && selectedType !== "specialist") {
      getProvidersByType(selectedType, userCoords, sortBy)
        .then(setProviders)
        .catch(console.error);
    } else if (selectedType === "specialist" && specialistMode) {
      searchSpecialists(specialtyQuery, specialistMode, userCoords, sortBy)
        .then(setProviders)
        .catch(console.error);
    }
  }, [sortBy, location]);

  const goBack = () => {
    if (selectedType === "specialist" && specialistMode) {
      setSpecialistMode(null);
      setProviders([]);
      setSpecialtyQuery("");
      setNpiResults([]);
      setShowNpiResults(false);
      return;
    }
    setSelectedType(null);
    setSearch("");
    setProviders([]);
    setSortBy("distance");
    setSpecialistMode(null);
    setSpecialtyQuery("");
    setNpiResults([]);
    setShowNpiResults(false);
  };

  let filtered = providers.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      (p.specialties?.some((s) => s.toLowerCase().includes(search.toLowerCase())) ?? false)
  );

  // Apply zip code filtering if valid zip code is entered
  if (isValidZipCode(zipCode)) {
    filtered = filterProvidersByZipCode(filtered, zipCode, radius);
    filtered = sortProvidersByDistance(filtered, zipCode);
  }

  const openDirections = (provider: HealthcareProvider) => {
    if (!provider.address) return;
    const encoded = encodeURIComponent(provider.address);
    if (Platform.OS === "web") {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${encoded}`,
        "_blank",
        "width=600,height=700,left=100,top=100,resizable=yes,scrollbars=yes"
      );
    } else if (Platform.OS === "ios") {
      Linking.openURL(`maps://maps.apple.com/?daddr=${encoded}`).catch(console.error);
    } else {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`).catch(console.error);
    }
  };

  const openProviderDetail = (p: HealthcareProvider) => {
    setDetailProvider(p);
    setShowDetail(true);
  };

  const formatDistance = (d?: number) => {
    if (d === undefined) return null;
    if (d === 0) return "Virtual";
    return d < 0.1 ? "< 0.1 mi" : `${d} mi`;
  };

  // --- Provider Detail Modal ---
  const renderDetailModal = () => {
    if (!detailProvider) return null;
    const p = detailProvider;
    const providerAny = p as any;
    return (
      <Modal
        visible={showDetail}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetail(false)}
      >
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
          <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Header */}
            <View className="px-6 pt-6 pb-4" style={{ backgroundColor: colors.primary + "08" }}>
              <View className="flex-row items-center justify-between mb-4">
                <Pressable
                  onPress={() => setShowDetail(false)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <View className="flex-row items-center">
                    <MaterialIcons name="close" size={24} color={colors.foreground} />
                    <Text className="ml-2 font-semibold" style={{ color: colors.foreground }}>Close</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() =>
                    toggleFavorite({
                      id: p.id,
                      name: p.name,
                      specialty: p.specialties?.join(", "),
                      phone: p.phone,
                      address: p.address,
                      npi: providerAny.npi,
                    })
                  }
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <MaterialIcons
                    name={isFavorite(p.id) ? "favorite" : "favorite-border"}
                    size={28}
                    color={isFavorite(p.id) ? "#EF4444" : colors.muted}
                  />
                </Pressable>
              </View>

              {/* Provider icon */}
              <View
                className="w-20 h-20 rounded-2xl items-center justify-center self-center mb-4"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <MaterialIcons
                  name={p.type === "specialist" ? "medical-services" : p.type === "urgent_care" ? "schedule" : p.type === "dpc" ? "favorite" : "local-hospital"}
                  size={40}
                  color={colors.primary}
                />
              </View>

              <Text className="text-2xl font-bold text-center mb-1" style={{ color: colors.foreground }}>
                {p.name}
              </Text>
              {p.specialties && p.specialties.length > 0 && (
                <Text className="text-base font-semibold text-center mb-2" style={{ color: colors.primary }}>
                  {p.specialties.join(" · ")}
                </Text>
              )}
              {providerAny.npi && (
                <Text className="text-xs text-center mb-2" style={{ color: colors.muted }}>
                  NPI: {providerAny.npi}
                </Text>
              )}

              {/* Rating */}
              {p.rating > 0 && (
                <View className="flex-row items-center justify-center mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <MaterialIcons
                      key={star}
                      name={star <= Math.round(p.rating) ? "star" : "star-border"}
                      size={20}
                      color="#FFB800"
                    />
                  ))}
                  <Text className="ml-2 text-sm font-bold" style={{ color: colors.foreground }}>
                    {p.rating} ({p.reviews} reviews)
                  </Text>
                </View>
              )}
            </View>

            {/* Quick Actions */}
            <View className="flex-row gap-3 px-6 py-4">
              <Pressable
                onPress={() => Linking.openURL(`tel:${p.phone}`)}
                style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, flex: 1 })}
              >
                <View
                  className="items-center py-3 rounded-xl"
                  style={{ backgroundColor: colors.primary }}
                >
                  <MaterialIcons name="phone" size={22} color="#FFF" />
                  <Text className="text-xs font-bold mt-1 text-white">Call</Text>
                </View>
              </Pressable>
              {p.address && (
                <Pressable
                  onPress={() => openDirections(p)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, flex: 1 })}
                >
                  <View
                    className="items-center py-3 rounded-xl"
                    style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primary }}
                  >
                    <MaterialIcons name="directions" size={22} color={colors.primary} />
                    <Text className="text-xs font-bold mt-1" style={{ color: colors.primary }}>Directions</Text>
                  </View>
                </Pressable>
              )}
              {p.website && (
                <Pressable
                  onPress={() => Linking.openURL(`https://${p.website}`)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, flex: 1 })}
                >
                  <View
                    className="items-center py-3 rounded-xl"
                    style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
                  >
                    <MaterialIcons name="language" size={22} color={colors.muted} />
                    <Text className="text-xs font-bold mt-1" style={{ color: colors.muted }}>Website</Text>
                  </View>
                </Pressable>
              )}
            </View>

            {/* Info Sections */}
            <View className="px-6">
              {/* Address */}
              {p.address && (
                <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                    Address
                  </Text>
                  <View className="flex-row items-start">
                    <MaterialIcons name="location-on" size={18} color={colors.primary} />
                    <Text className="text-base ml-2 flex-1" style={{ color: colors.foreground }}>
                      {p.address}
                    </Text>
                  </View>
                </View>
              )}

              {/* Hours */}
              {p.hours && (
                <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                    Hours
                  </Text>
                  <View className="flex-row items-start">
                    <MaterialIcons name="schedule" size={18} color={colors.primary} />
                    <Text className="text-base ml-2 flex-1" style={{ color: colors.foreground }}>
                      {p.hours}
                    </Text>
                  </View>
                </View>
              )}

              {/* Pricing */}
              <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                  Pricing
                </Text>
                {p.monthlyFee ? (
                  <View className="flex-row items-center">
                    <MaterialIcons name="attach-money" size={18} color={colors.success} />
                    <Text className="text-lg font-bold ml-1" style={{ color: colors.success }}>
                      ${p.monthlyFee}/month
                    </Text>
                    <Text className="text-sm ml-2" style={{ color: colors.muted }}>membership</Text>
                  </View>
                ) : p.cashPrice ? (
                  <View className="flex-row items-center">
                    <MaterialIcons name="attach-money" size={18} color={colors.success} />
                    <Text className="text-lg font-bold ml-1" style={{ color: colors.success }}>
                      ${p.cashPrice}
                    </Text>
                    <Text className="text-sm ml-2" style={{ color: colors.muted }}>cash price per visit</Text>
                  </View>
                ) : (
                  <View className="flex-row items-center">
                    <MaterialIcons name="info-outline" size={18} color={colors.muted} />
                    <Text className="text-sm ml-2" style={{ color: colors.muted }}>
                      Call for pricing information
                    </Text>
                  </View>
                )}
              </View>

              {/* Payment Accepted */}
              <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                  Payment Accepted
                </Text>
                <View className="flex-row gap-3">
                  {p.acceptsInsurance && (
                    <View className="flex-row items-center rounded-xl px-3 py-2" style={{ backgroundColor: "#EFF6FF" }}>
                      <MaterialIcons name="credit-card" size={16} color="#2563EB" />
                      <Text className="text-sm font-semibold ml-2" style={{ color: "#2563EB" }}>Insurance</Text>
                    </View>
                  )}
                  {p.acceptsCash && (
                    <View className="flex-row items-center rounded-xl px-3 py-2" style={{ backgroundColor: "#F0FDF4" }}>
                      <MaterialIcons name="attach-money" size={16} color="#16A34A" />
                      <Text className="text-sm font-semibold ml-2" style={{ color: "#16A34A" }}>Cash</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Accepted Insurances */}
              {p.acceptedInsurances && p.acceptedInsurances.length > 0 && (
                <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                    Accepted Insurance Plans
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {p.acceptedInsurances.map((ins, i) => (
                      <View key={i} className="rounded-lg px-3 py-1.5" style={{ backgroundColor: colors.surface }}>
                        <Text className="text-sm" style={{ color: colors.foreground }}>{ins}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Services */}
              {p.services.length > 0 && (
                <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                    Services
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {p.services.map((s, i) => (
                      <View key={i} className="rounded-lg px-3 py-1.5" style={{ backgroundColor: colors.primary + "12" }}>
                        <Text className="text-sm font-semibold" style={{ color: colors.primary }}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Wait Time */}
              {p.avgWaitTime !== undefined && (
                <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                    Average Wait Time
                  </Text>
                  <View className="flex-row items-center">
                    <MaterialIcons name="schedule" size={18} color={colors.primary} />
                    <Text className="text-lg font-bold ml-2" style={{ color: colors.foreground }}>
                      ~{p.avgWaitTime} minutes
                    </Text>
                  </View>
                </View>
              )}

              {/* Phone */}
              <View className="py-4">
                <Text className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.muted }}>
                  Contact
                </Text>
                <Pressable
                  onPress={() => Linking.openURL(`tel:${p.phone}`)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <View className="flex-row items-center">
                    <MaterialIcons name="phone" size={18} color={colors.primary} />
                    <Text className="text-base font-semibold ml-2" style={{ color: colors.primary }}>
                      {p.phone}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    );
  };

  // --- Specialist Mode Picker ---
  const renderSpecialistModePicker = () => (
    <View className="px-6">
      <Pressable
        onPress={goBack}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, flexDirection: "row", alignItems: "center", marginBottom: 16 })}
      >
        <MaterialIcons name="arrow-back" size={20} color={colors.primary} />
        <Text className="font-semibold ml-2" style={{ color: colors.primary }}>Back to care types</Text>
      </Pressable>

      <Text className="text-xl font-bold mb-2" style={{ color: colors.foreground }}>
        How would you like to search?
      </Text>
      <Text className="text-sm mb-6" style={{ color: colors.muted }}>
        Find the right specialist for your needs
      </Text>

      {/* Search by Name */}
      <Pressable
        onPress={() => selectSpecialistMode("name")}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
      >
        <View className="rounded-2xl p-5 mb-4" style={[st.card, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-xl items-center justify-center" style={{ backgroundColor: colors.primary + "15" }}>
              <MaterialIcons name="person-search" size={28} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold" style={{ color: colors.foreground }}>Search by Name</Text>
              <Text className="text-sm mt-1" style={{ color: colors.muted }}>Know your doctor? Search by their name</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
          </View>
        </View>
      </Pressable>

      {/* Search by Specialty */}
      <Pressable
        onPress={() => selectSpecialistMode("specialty")}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
      >
        <View className="rounded-2xl p-5 mb-4" style={[st.card, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-xl items-center justify-center" style={{ backgroundColor: "#10B98120" }}>
              <MaterialIcons name="local-hospital" size={28} color="#059669" />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold" style={{ color: colors.foreground }}>Search by Specialty</Text>
              <Text className="text-sm mt-1" style={{ color: colors.muted }}>Browse by medical specialty (Cardiology, Orthopedics, etc.)</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
          </View>
        </View>
      </Pressable>
    </View>
  );

  // --- Provider Card ---
  const renderProviderCard = (p: HealthcareProvider, idx: number, isNpi?: boolean) => {
    const providerAny = p as any;
    return (
      <Pressable
        key={p.id}
        onPress={() => openProviderDetail(p)}
        style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}
      >
        <View className="rounded-2xl p-5 mb-4" style={[st.card, { backgroundColor: colors.surface }]}>
          {/* NPI badge */}
          {isNpi && (
            <View className="self-start rounded-full px-3 py-1 mb-3" style={{ backgroundColor: "#6366F120" }}>
              <Text className="text-xs font-bold" style={{ color: "#6366F1" }}>CMS NPI Registry</Text>
            </View>
          )}

          {/* Nearest badge */}
          {!isNpi && idx === 0 && sortBy === "distance" && p.distance !== undefined && p.distance > 0 && (
            <View className="self-start rounded-full px-3 py-1 mb-3" style={{ backgroundColor: colors.success + "20" }}>
              <Text className="text-xs font-bold" style={{ color: colors.success }}>Nearest to you</Text>
            </View>
          )}

          {/* Name + Favorite + Price */}
          <View className="flex-row justify-between items-start mb-3">
            <View className="flex-1 mr-3">
              <View className="flex-row items-center">
                <Text className="text-xl font-bold flex-1 mr-2" style={{ color: colors.foreground }}>
                  {p.name}
                </Text>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation?.();
                    toggleFavorite({
                      id: p.id,
                      name: p.name,
                      specialty: p.specialties?.join(", "),
                      phone: p.phone,
                      address: p.address,
                      npi: providerAny.npi,
                    });
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, padding: 4 })}
                >
                  <MaterialIcons
                    name={isFavorite(p.id) ? "favorite" : "favorite-border"}
                    size={22}
                    color={isFavorite(p.id) ? "#EF4444" : colors.muted}
                  />
                </Pressable>
              </View>
              {p.specialties && p.specialties.length > 0 && (
                <Text className="text-sm font-semibold mb-1" style={{ color: colors.primary }}>
                  {p.specialties.slice(0, 2).join(" · ")}
                </Text>
              )}
              <View className="flex-row items-center">
                <MaterialIcons name="location-on" size={14} color={colors.muted} />
                <Text className="text-sm ml-1" style={{ color: colors.muted }}>{p.location}</Text>
              </View>
            </View>
            <View className="items-end">
              {p.monthlyFee ? (
                <>
                  <Text className="text-2xl font-black" style={{ color: colors.primary }}>${p.monthlyFee}</Text>
                  <Text className="text-xs" style={{ color: colors.muted }}>/month</Text>
                </>
              ) : p.cashPrice ? (
                <>
                  <Text className="text-2xl font-black" style={{ color: colors.primary }}>${p.cashPrice}</Text>
                  <Text className="text-xs" style={{ color: colors.muted }}>cash price</Text>
                </>
              ) : null}
            </View>
          </View>

          {/* Distance + Rating row */}
          <View className="flex-row items-center mb-3">
            {p.distance !== undefined && p.distance > 0 && (
              <View className="flex-row items-center mr-4">
                <MaterialIcons name="directions-walk" size={16} color={colors.primary} />
                <Text className="text-sm font-bold ml-1" style={{ color: colors.primary }}>{formatDistance(p.distance)}</Text>
              </View>
            )}
            {p.rating > 0 && (
              <>
                <MaterialIcons name="star" size={16} color="#FFB800" />
                <Text className="text-sm font-bold ml-1" style={{ color: colors.foreground }}>{p.rating}</Text>
                <Text className="text-xs ml-1" style={{ color: colors.muted }}>({p.reviews} reviews)</Text>
              </>
            )}
            {p.avgWaitTime !== undefined && (
              <View className="flex-row items-center ml-4">
                <MaterialIcons name="schedule" size={14} color={colors.muted} />
                <Text className="text-xs ml-1" style={{ color: colors.muted }}>~{p.avgWaitTime} min wait</Text>
              </View>
            )}
          </View>

          {/* Services */}
          <View className="flex-row flex-wrap gap-2 mb-3">
            {p.services.slice(0, 3).map((s, i) => (
              <View key={i} className="rounded-lg px-3 py-1" style={{ backgroundColor: colors.primary + "15" }}>
                <Text className="text-xs font-semibold" style={{ color: colors.primary }}>{s}</Text>
              </View>
            ))}
            {p.services.length > 3 && (
              <View className="rounded-lg px-3 py-1" style={{ backgroundColor: colors.primary + "15" }}>
                <Text className="text-xs font-semibold" style={{ color: colors.primary }}>+{p.services.length - 3}</Text>
              </View>
            )}
          </View>

          {/* Payment badges + View Details */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row gap-2">
              {p.acceptsInsurance && (
                <View className="flex-row items-center rounded-lg px-2 py-1" style={{ backgroundColor: "#EFF6FF" }}>
                  <MaterialIcons name="credit-card" size={12} color="#2563EB" />
                  <Text className="text-xs ml-1" style={{ color: "#2563EB" }}>Insurance</Text>
                </View>
              )}
              {p.acceptsCash && (
                <View className="flex-row items-center rounded-lg px-2 py-1" style={{ backgroundColor: "#F0FDF4" }}>
                  <MaterialIcons name="attach-money" size={12} color="#16A34A" />
                  <Text className="text-xs ml-1" style={{ color: "#16A34A" }}>Cash</Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center">
              <Text className="text-xs font-semibold mr-1" style={{ color: colors.primary }}>View Details</Text>
              <MaterialIcons name="chevron-right" size={16} color={colors.primary} />
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  // --- Provider List ---
  const renderProviderList = () => (
    <View className="px-6">
      {/* Back button */}
      <Pressable
        onPress={goBack}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, flexDirection: "row", alignItems: "center", marginBottom: 12 })}
      >
        <MaterialIcons name="arrow-back" size={20} color={colors.primary} />
        <Text className="font-semibold ml-2" style={{ color: colors.primary }}>
          {selectedType === "specialist" && specialistMode ? "Back to search options" : "Back to care types"}
        </Text>
      </Pressable>

      {/* State selector for NPI search */}
      <View className="flex-row items-center mb-3">
        <MaterialIcons name="location-on" size={16} color={colors.primary} />
        <Text className="text-sm font-semibold ml-1" style={{ color: colors.foreground }}>NPI Search Region:</Text>
        <Pressable
          onPress={() => setShowStatePicker(!showStatePicker)}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginLeft: 8 })}
        >
          <View className="flex-row items-center rounded-lg px-3 py-1.5" style={{ backgroundColor: colors.primary + '15', borderWidth: 1, borderColor: colors.primary + '30' }}>
            <Text className="text-sm font-bold" style={{ color: colors.primary }}>
              {npiState ? US_STATES.find(s => s.abbr === npiState)?.name || npiState : 'All States'}
            </Text>
            <MaterialIcons name={showStatePicker ? 'expand-less' : 'expand-more'} size={18} color={colors.primary} />
          </View>
        </Pressable>
        {npiState ? (
          <Pressable
            onPress={() => { setNpiState(''); setShowStatePicker(false); }}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginLeft: 6 })}
          >
            <Text className="text-xs font-semibold" style={{ color: colors.error }}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Zip Code Search Filter */}
      <View className="mb-4 p-4 rounded-2xl" style={{ backgroundColor: colors.primary + '08', borderWidth: 1, borderColor: colors.primary + '20' }}>
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <MaterialIcons name="location-on" size={18} color={colors.primary} />
            <Text className="text-sm font-bold ml-2" style={{ color: colors.foreground }}>Narrow by Zip Code</Text>
          </View>
          <Pressable onPress={() => setShowZipCodeFilter(!showZipCodeFilter)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <MaterialIcons name={showZipCodeFilter ? 'expand-less' : 'expand-more'} size={20} color={colors.primary} />
          </Pressable>
        </View>
        {showZipCodeFilter && (
          <>
            <View className="flex-row items-center rounded-lg px-3 py-2 mb-3" style={{ backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border }}>
              <MaterialIcons name="location-on" size={18} color={colors.muted} />
              <TextInput placeholder="Enter zip code" placeholderTextColor={colors.muted} value={zipCode} onChangeText={setZipCode} maxLength={5} keyboardType="number-pad" style={{ flex: 1, marginLeft: 8, color: colors.foreground, fontSize: 16 }} />
              {zipCode && <Pressable onPress={() => setZipCode('')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}><MaterialIcons name="close" size={18} color={colors.muted} /></Pressable>}
            </View>
            <View className="mb-3">
              <Text className="text-xs font-bold mb-2" style={{ color: colors.muted }}>Search Radius</Text>
              <View className="flex-row gap-2">
                {[5, 10, 25, 50].map((r) => (
                  <Pressable key={r} onPress={() => setRadius(r as 5 | 10 | 25 | 50)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, flex: 1 })}>
                    <View className="py-2 rounded-lg items-center" style={{ backgroundColor: radius === r ? colors.primary : colors.surface, borderWidth: 1, borderColor: radius === r ? colors.primary : colors.border }}>
                      <Text className="text-sm font-bold" style={{ color: radius === r ? '#FFF' : colors.foreground }}>{r}mi</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}
      </View>

      {/* State picker dropdown */}
      {showStatePicker && (
        <View className="rounded-2xl mb-4 p-3" style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, maxHeight: 200 }}>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator>
            <Pressable
              onPress={() => { setNpiState(''); setShowStatePicker(false); }}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <View className="py-2.5 px-3 rounded-lg mb-1" style={{ backgroundColor: !npiState ? colors.primary + '15' : 'transparent' }}>
                <Text className="text-sm font-semibold" style={{ color: !npiState ? colors.primary : colors.foreground }}>All States (nationwide)</Text>
              </View>
            </Pressable>
            {US_STATES.map((s) => (
              <Pressable
                key={s.abbr}
                onPress={() => { setNpiState(s.abbr); setShowStatePicker(false); }}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <View className="py-2.5 px-3 rounded-lg mb-1" style={{ backgroundColor: npiState === s.abbr ? colors.primary + '15' : 'transparent' }}>
                  <Text className="text-sm" style={{ color: npiState === s.abbr ? colors.primary : colors.foreground, fontWeight: npiState === s.abbr ? '700' : '400' }}>
                    {s.name} ({s.abbr})
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Search bar */}
      <View
        className="flex-row items-center rounded-2xl px-4 py-3 mb-4"
        style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
      >
        <MaterialIcons name="search" size={22} color={colors.muted} />
        <TextInput
          placeholder={
            selectedType === "specialist" && specialistMode === "name"
              ? "Search by doctor name..."
              : selectedType === "specialist" && specialistMode === "specialty"
              ? "Search by specialty..."
              : "Search by name or location..."
          }
          placeholderTextColor={colors.muted}
          value={selectedType === "specialist" ? specialtyQuery : search}
          onChangeText={selectedType === "specialist" ? handleSpecialistSearch : setSearch}
          returnKeyType="done"
          style={{ flex: 1, marginLeft: 8, color: colors.foreground, fontSize: 16 }}
        />
        {npiLoading && <ActivityIndicator size="small" color={colors.primary} />}
      </View>

      {/* Specialty quick picks */}
      {selectedType === "specialist" && specialistMode === "specialty" && !specialtyQuery && (
        <View className="mb-4">
          <Text className="text-sm font-bold mb-3" style={{ color: colors.foreground }}>Select a Specialty</Text>
          <View className="flex-row flex-wrap gap-2">
            {SPECIALTIES.map((s) => (
              <Pressable key={s} onPress={() => selectSpecialty(s)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                <View className="rounded-xl px-4 py-2" style={{ backgroundColor: colors.primary + "12", borderWidth: 1, borderColor: colors.primary + "30" }}>
                  <Text className="text-sm font-semibold" style={{ color: colors.primary }}>{s}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Sort Controls */}
      <View className="flex-row gap-2 mb-5">
        {SORT_OPTIONS.map((opt) => {
          const active = sortBy === opt.key;
          const disabled = opt.key === "distance" && !location;
          return (
            <Pressable
              key={opt.key}
              onPress={() => !disabled && setSortBy(opt.key)}
              style={({ pressed }) => ({ opacity: disabled ? 0.4 : pressed ? 0.8 : 1, flex: 1 })}
            >
              <View
                className="flex-row items-center justify-center rounded-xl py-2.5 px-3"
                style={{
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <MaterialIcons name={opt.icon as any} size={16} color={active ? "#FFF" : colors.muted} />
                <Text className="text-xs font-bold ml-1" style={{ color: active ? "#FFF" : colors.muted }}>{opt.label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Local Results */}
      {loading ? (
        <View className="items-center py-12">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-3" style={{ color: colors.muted }}>Finding providers near you...</Text>
        </View>
      ) : filtered.length > 0 ? (
        <>
          <Text className="text-xl font-bold mb-4" style={{ color: colors.foreground }}>
            {filtered.length} Provider{filtered.length !== 1 ? "s" : ""} Found
          </Text>
          {filtered.map((p, idx) => renderProviderCard(p, idx))}
        </>
      ) : (
        <View className="items-center py-8">
          <MaterialIcons name="search-off" size={48} color={colors.muted} />
          <Text className="mt-3 text-lg font-semibold" style={{ color: colors.muted }}>No local providers found</Text>
          <Text className="text-sm mt-1" style={{ color: colors.muted }}>Try adjusting your search</Text>
        </View>
      )}

      {/* NPI Registry Results */}
      {showNpiResults && npiResults.length > 0 && (
        <View className="mt-6">
          <View className="flex-row items-center mb-4">
            <MaterialIcons name="verified" size={20} color="#6366F1" />
            <Text className="text-lg font-bold ml-2" style={{ color: colors.foreground }}>
              CMS National Provider Registry
            </Text>
          </View>
          <Text className="text-sm mb-4" style={{ color: colors.muted }}>
            {npiResults.length} verified provider{npiResults.length !== 1 ? "s" : ""} from the federal NPI database
          </Text>
          {npiResults.map((p, idx) => renderProviderCard(p, idx, true))}
        </View>
      )}
    </View>
  );

  return (
    <ScreenContainer>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-3xl font-bold mb-1" style={{ color: colors.foreground }}>
            Find Affordable Care
          </Text>
          <Text className="text-base" style={{ color: colors.muted }}>
            {!selectedType
              ? "Choose a care type"
              : selectedType === "specialist" && !specialistMode
              ? "How would you like to search?"
              : "Browse providers near you"}
          </Text>
          {locLoading ? (
            <View className="flex-row items-center mt-2">
              <ActivityIndicator size="small" color={colors.primary} />
              <Text className="text-xs ml-2" style={{ color: colors.muted }}>Getting your location...</Text>
            </View>
          ) : location ? (
            <View className="flex-row items-center mt-2">
              <MaterialIcons name="my-location" size={14} color={colors.success} />
              <Text className="text-xs ml-1" style={{ color: colors.success }}>Location active — showing distances</Text>
            </View>
          ) : locError ? (
            <Pressable onPress={requestPermission} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <View className="flex-row items-center mt-2">
                <MaterialIcons name="location-off" size={14} color={colors.warning} />
                <Text className="text-xs ml-1" style={{ color: colors.warning }}>Tap to enable location for distance sorting</Text>
              </View>
            </Pressable>
          ) : null}
        </View>

        {/* Content */}
        {!selectedType ? (
          <View className="px-6">
            {careTypes.map((ct) => (
              <Pressable
                key={ct.type}
                onPress={() => selectType(ct.type)}
                style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
              >
                <View
                  className="rounded-2xl p-5 mb-3"
                  style={[st.card, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}
                >
                  <View className="flex-row items-start gap-4">
                    <View className="w-12 h-12 rounded-xl items-center justify-center" style={{ backgroundColor: colors.primary + "15" }}>
                      <MaterialIcons name={ct.icon as any} size={24} color={colors.primary} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-lg font-bold" style={{ color: colors.foreground }}>{ct.label}</Text>
                        <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: colors.primary + "15" }}>
                          <Text className="text-xs font-bold" style={{ color: colors.primary }}>{ct.count}</Text>
                        </View>
                      </View>
                      <Text className="text-sm leading-relaxed mt-1" style={{ color: colors.muted }}>{ct.description}</Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ) : selectedType === "specialist" && !specialistMode ? (
          renderSpecialistModePicker()
        ) : (
          renderProviderList()
        )}
      </ScrollView>

      {/* Provider Detail Modal */}
      {renderDetailModal()}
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
});
