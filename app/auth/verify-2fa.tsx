import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";
import { trpc } from "@/lib/trpc";

export default function Verify2FAScreen() {
  const router = useRouter();
  const colors = useColors();
  const { userId } = useLocalSearchParams();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  const verify2FAMutation = trpc.auth.verify2FA.useMutation();

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          Alert.alert("Code Expired", "Your verification code has expired. Please log in again.");
          router.replace("/auth/login");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleVerify = async () => {
    if (!code || code.length !== 6) {
      Alert.alert("Error", "Please enter a 6-digit code");
      return;
    }

    if (!userId) {
      Alert.alert("Error", "User ID not found");
      return;
    }

    setIsLoading(true);
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const result = await verify2FAMutation.mutateAsync({
        userId: parseInt(userId as string),
        code,
      });

      // TODO: Store session token in secure storage
      Alert.alert("Success", "Account verified!");
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert("Verification Failed", error.message || "Invalid code");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 justify-center gap-6">
          {/* Header */}
          <View className="items-center gap-2 mb-4">
            <Text className="text-3xl font-bold text-foreground">Verify Your Identity</Text>
            <Text className="text-base text-muted">Enter the code sent to your phone</Text>
          </View>

          {/* Code Input */}
          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">6-Digit Code</Text>
              <FocusedTextInput
                placeholder="000000"
                value={code}
                onChangeText={(text) => setCode(text.replace(/[^0-9]/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                editable={!isLoading}
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  textAlign: "center",
                  letterSpacing: 8,
                  padding: 16,
                }}
              />
            </View>

            {/* Timer */}
            <View className="items-center">
              <Text className="text-sm text-muted">Code expires in</Text>
              <Text className="text-lg font-semibold text-foreground">{formatTime(timeLeft)}</Text>
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              onPress={handleVerify}
              disabled={isLoading || code.length !== 6}
              style={{
                backgroundColor: code.length === 6 ? colors.primary : colors.muted,
                borderRadius: 8,
                padding: 16,
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-semibold text-center text-base">Verify Code</Text>
              )}
            </TouchableOpacity>

            {/* Back to Login */}
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text className="text-sm font-semibold text-primary text-center">Back to Login</Text>
            </TouchableOpacity>
          </View>

          {/* Info */}
          <View className="bg-primary/10 rounded-lg p-4">
            <Text className="text-sm text-foreground">
              <Text className="font-semibold">Didn't receive a code?</Text> Check your phone number in your profile settings.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
