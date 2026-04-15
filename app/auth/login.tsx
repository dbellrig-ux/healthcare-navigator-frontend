import { ScrollView, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { FocusedTextInput } from "@/components/focused-text-input";
import { trpc } from "@/lib/trpc";

export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loginMutation = trpc.auth.login.useMutation();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please enter username and password");
      return;
    }

    setIsLoading(true);
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const result = await loginMutation.mutateAsync({
        username,
        password,
      });

      if (result.requiresTwoFactor) {
        // Navigate to 2FA screen
        router.push(`/auth/verify-2fa?userId=${result.userId}` as any);
      } else {
        // Store session token and navigate to home
        // TODO: Store session token in secure storage
        router.replace("/(tabs)");
      }
    } catch (error: any) {
      Alert.alert("Login Failed", error.message || "Invalid credentials");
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
            <Text className="text-3xl font-bold text-foreground">HealthCare Navigator</Text>
            <Text className="text-base text-muted">Sign in to your account</Text>
          </View>

          {/* Login Form */}
          <View className="gap-4">
            {/* Username Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Username</Text>
              <FocusedTextInput
                placeholder="Enter your username"
                value={username}
                onChangeText={setUsername}
                editable={!isLoading}
              />
            </View>

            {/* Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Password</Text>
              <FocusedTextInput
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!isLoading}
              />
            </View>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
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
                <Text className="text-white font-semibold text-center text-base">Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-px bg-border" />
            <Text className="text-sm text-muted">or</Text>
            <View className="flex-1 h-px bg-border" />
          </View>

          {/* Sign Up Link */}
          <View className="flex-row items-center justify-center gap-2">
            <Text className="text-sm text-muted">Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text className="text-sm font-semibold text-primary">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
