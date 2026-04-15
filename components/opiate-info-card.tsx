import { View, Text, Pressable, Linking } from "react-native";
import { IconSymbol } from "./ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export function OpiateInfoCard() {
  const colors = useColors();

  const handleCallHotline = () => {
    Linking.openURL("tel:1-800-662-4357");
  };

  const handleLearnMore = () => {
    Linking.openURL("https://www.samhsa.gov/find-help/national-helpline");
  };

  return (
    <View
      className="bg-orange-50 border border-orange-200 rounded-xl p-4 gap-3"
      style={{ borderColor: "#FED7AA", backgroundColor: "#FFF7ED" }}
    >
      {/* Header */}
      <View className="flex-row items-center gap-2">
        <View
          className="w-8 h-8 rounded-full items-center justify-center"
          style={{ backgroundColor: "#FB923C" }}
        >
          <Text className="text-white text-lg">⚠️</Text>
        </View>
        <Text className="text-base font-bold" style={{ color: "#9A3412" }}>
          Opioid Crisis Resources
        </Text>
      </View>



      {/* Action Buttons */}
      <View className="gap-2">
        {/* Call Hotline Button */}
        <Pressable
          onPress={handleCallHotline}
          style={({ pressed }) => ({
            opacity: pressed ? 0.8 : 1,
          })}
          className="bg-orange-500 py-3 px-4 rounded-lg flex-row items-center justify-center gap-2"
        >
          <IconSymbol name="phone.fill" size={16} color="#FFFFFF" />
          <Text className="text-white font-semibold">
            Call SAMHSA Hotline: 1-800-662-4357
          </Text>
        </Pressable>

        {/* Learn More Link */}
        <Pressable
          onPress={handleLearnMore}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
          })}
          className="py-2"
        >
          <Text className="text-center text-sm font-medium" style={{ color: "#EA580C" }}>
            Learn More About Treatment Options →
          </Text>
        </Pressable>
      </View>

      {/* Additional Info */}
      <View className="border-t pt-3" style={{ borderColor: "#FED7AA" }}>
        <Text className="text-xs" style={{ color: "#9A3412" }}>
          • Free and confidential support{"\n"}
          • Available 24/7 in English and Spanish{"\n"}
          • Treatment referral and information services
        </Text>
      </View>
    </View>
  );
}
