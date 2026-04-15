import { useState } from "react";
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";
import { trpc } from "@/lib/trpc";

export default function SignupScreen() {
  const router = useRouter();
  const colors = useColors();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSelfInsured, setIsSelfInsured] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const signupMutation = trpc.auth.signup.useMutation();

  const handleSignup = async () => {
    if (!username || !email || !password) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const result = await signupMutation.mutateAsync({
        username,
        email,
        password,
        isSelfInsured,
        phoneNumber: phoneNumber || undefined,
      });

      if (isSelfInsured) {
        // Self-insured users go directly to home
        Alert.alert("Success", "Account created! You can now log in.");
        router.replace("/auth/login");
      } else {
        // Non-self-insured users need to verify with 2FA
        Alert.alert("Success", "Account created! Please log in to verify with 2FA.");
        router.replace("/auth/login");
      }
    } catch (error: any) {
      Alert.alert("Signup Failed", error.message || "Failed to create account");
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
            <Text className="text-3xl font-bold text-foreground">Create Account</Text>
            <Text className="text-base text-muted">Join HealthCare Navigator</Text>
          </View>

          {/* Signup Form */}
          <View className="gap-4">
            {/* Username Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Username</Text>
              <FocusedTextInput
                placeholder="Choose a username"
                value={username}
                onChangeText={setUsername}
                editable={!isLoading}
              />
            </View>

            {/* Email Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Email</Text>
              <FocusedTextInput
                placeholder="your@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                editable={!isLoading}
              />
            </View>

            {/* Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Password</Text>
              <FocusedTextInput
                placeholder="At least 8 characters"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!isLoading}
              />
            </View>

            {/* Phone Number Input (Optional) */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Phone Number (Optional)</Text>
              <FocusedTextInput
                placeholder="+1 (555) 000-0000"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                editable={!isLoading}
              />
            </View>

            {/* Self-Insured Checkbox */}
            <TouchableOpacity
              onPress={() => setIsSelfInsured(!isSelfInsured)}
              disabled={isLoading}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                padding: 12,
                backgroundColor: colors.surface,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 4,
                  borderWidth: 2,
                  borderColor: colors.primary,
                  backgroundColor: isSelfInsured ? colors.primary : "transparent",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {isSelfInsured && <Text className="text-white font-bold">✓</Text>}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">I am self-insured</Text>
                <Text className="text-xs text-muted mt-1">Get instant access with full features</Text>
              </View>
            </TouchableOpacity>

            {/* Signup Button */}
            <TouchableOpacity
              onPress={handleSignup}
              disabled={isLoading}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                padding: 16,
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-semibold text-center text-base">Create Account</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-px bg-border" />
            <Text className="text-sm text-muted">or</Text>
            <View className="flex-1 h-px bg-border" />
          </View>

          {/* Login Link */}
          <View className="flex-row items-center justify-center gap-2">
            <Text className="text-sm text-muted">Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text className="text-sm font-semibold text-primary">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
