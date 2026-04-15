import { useState } from "react";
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
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface OTPProvider {
  npi: string;
  name: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  effectiveDate: string;
}

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC","PR","VI",
];

const CMS_OTP_API = "https://data.cms.gov/data-api/v1/dataset/f1a8c197-b53d-4c24-9770-aea5d5a97dfb/data";

export default function OpioidHelpScreen() {
  const router = useRouter();
  const colors = useColors();
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [providers, setProviders] = useState<OTPProvider[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showStates, setShowStates] = useState(false);

  const searchProviders = async () => {
    if (!state) return;
    setLoading(true);
    setSearched(true);
    try {
      const url = new URL(CMS_OTP_API);
      url.searchParams.set("size", "50");
      url.searchParams.set("filter[STATE]", state.toUpperCase());
      if (city.trim()) {
        url.searchParams.set("filter[CITY]", city.trim().toUpperCase());
      }
      const response = await fetch(url.toString());
      const data = await response.json();
      const mapped: OTPProvider[] = data.map((raw: any) => ({
        npi: raw.NPI?.trim() || "",
        name: raw["PROVIDER NAME"]?.trim() || "",
        address1: raw["ADDRESS LINE 1"]?.trim() || "",
        address2: raw["ADDRESS LINE 2"]?.trim() || "",
        city: raw.CITY?.trim() || "",
        state: raw.STATE?.trim() || "",
        zip: raw.ZIP?.trim() || "",
        phone: formatPhone(raw.PHONE?.trim() || ""),
        effectiveDate: raw["MEDICARE ID EFFECTIVE DATE"]?.trim() || "",
      }));
      setProviders(mapped);
    } catch (error) {
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (phone: string): string => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return phone;
  };

  const callPhone = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    Linking.openURL(`tel:${digits}`);
  };

  const getDirections = (provider: OTPProvider) => {
    const address = encodeURIComponent(
      `${provider.address1}, ${provider.city}, ${provider.state} ${provider.zip}`
    );
    const url =
      Platform.OS === "ios"
        ? `maps://maps.apple.com/?daddr=${address}`
        : `https://www.google.com/maps/dir/?api=1&destination=${address}`;
    Linking.openURL(url);
  };

  const renderProvider = ({ item }: { item: OTPProvider }) => (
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
      <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
        {item.name}
      </Text>
      <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 2 }}>
        {item.address1}
        {item.address2 ? `, ${item.address2}` : ""}
      </Text>
      <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 8 }}>
        {item.city}, {item.state} {item.zip}
      </Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pressable
          onPress={() => callPhone(item.phone)}
          style={({ pressed }) => [
            {
              flex: 1,
              backgroundColor: "#16A34A",
              borderRadius: 8,
              paddingVertical: 10,
              alignItems: "center",
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>
            Call {item.phone}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => getDirections(item)}
          style={({ pressed }) => [
            {
              flex: 1,
              backgroundColor: colors.primary,
              borderRadius: 8,
              paddingVertical: 10,
              alignItems: "center",
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>Directions</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8 }}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
          <Pressable
            onPress={() => router.push("/" as any)}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, marginRight: 12 }]}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.primary} />
          </Pressable>
          <Text style={{ fontSize: 20, fontWeight: "700", color: colors.foreground, flex: 1 }}>
            Opioid Addiction Help
          </Text>
        </View>

        {/* Crisis Resources Banner */}
        <View
          style={{
            backgroundColor: "#FEF2F2",
            borderRadius: 12,
            padding: 14,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: "#FECACA",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#DC2626", marginBottom: 6 }}>
            Need Immediate Help?
          </Text>
          <Pressable
            onPress={() => callPhone("18006624357")}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, marginBottom: 6 }]}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <IconSymbol name="phone.fill" size={16} color="#DC2626" />
              <Text style={{ fontSize: 13, color: "#DC2626", fontWeight: "600" }}>
                SAMHSA Helpline: 1-800-662-4357
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: "#991B1B", marginLeft: 24 }}>
              Free, confidential, 24/7 treatment referral
            </Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL("sms:741741&body=HELLO")}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <IconSymbol name="paperplane.fill" size={16} color="#DC2626" />
              <Text style={{ fontSize: 13, color: "#DC2626", fontWeight: "600" }}>
                Crisis Text Line: Text HOME to 741741
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Search Section */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 14,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground, marginBottom: 8 }}>
            Find Treatment Programs Near You
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 10 }}>
            Search CMS-certified Opioid Treatment Programs (OTP)
          </Text>

          {/* State Selector */}
          <Pressable
            onPress={() => setShowStates(!showStates)}
            style={{
              backgroundColor: colors.background,
              borderRadius: 8,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 8,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 14, color: state ? colors.foreground : colors.muted }}>
              {state || "Select State *"}
            </Text>
            <IconSymbol name="chevron.right" size={14} color={colors.muted} />
          </Pressable>

          {showStates && (
            <View
              style={{
                maxHeight: 150,
                backgroundColor: colors.background,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
                marginBottom: 8,
              }}
            >
              <FlatList
                data={US_STATES}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setState(item);
                      setShowStates(false);
                    }}
                    style={({ pressed }) => [
                      {
                        padding: 10,
                        backgroundColor: pressed ? colors.surface : "transparent",
                        borderBottomWidth: 0.5,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 14, color: colors.foreground }}>{item}</Text>
                  </Pressable>
                )}
              />
            </View>
          )}

          {/* City Input */}
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="City (optional)"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            onSubmitEditing={searchProviders}
            style={{
              backgroundColor: colors.background,
              borderRadius: 8,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 10,
              fontSize: 14,
              color: colors.foreground,
            }}
          />

          {/* Search Button */}
          <Pressable
            onPress={searchProviders}
            style={({ pressed }) => [
              {
                backgroundColor: state ? "#7C3AED" : colors.border,
                borderRadius: 8,
                paddingVertical: 12,
                alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            disabled={!state}
          >
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>
              Search Treatment Programs
            </Text>
          </Pressable>
        </View>

        {/* Results */}
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ fontSize: 13, color: colors.muted, marginTop: 8 }}>
              Searching CMS database...
            </Text>
          </View>
        ) : searched && providers.length === 0 ? (
          <View style={{ paddingVertical: 30, alignItems: "center" }}>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              No treatment programs found. Try a different city or state.
            </Text>
          </View>
        ) : (
          <FlatList
            data={providers}
            keyExtractor={(item, index) => `${item.npi}-${index}`}
            renderItem={renderProvider}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              providers.length > 0 ? (
                <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 8 }}>
                  {providers.length} treatment program{providers.length !== 1 ? "s" : ""} found
                </Text>
              ) : null
            }
          />
        )}
      </View>
    </ScreenContainer>
  );
}
