import { ScrollView, Text, View, Pressable, Platform, Switch } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export default function SettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  const handleBackPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/" as any);
  };

  const handleToggle = (value: boolean, setter: (val: boolean) => void) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setter(value);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 gap-6">
          {/* Header with Back Button and Close Button */}
          <View className="flex-row items-center justify-between mb-4">
            <Pressable
              onPress={handleBackPress}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <View className="p-2">
                <IconSymbol name="chevron.left" size={24} color={colors.primary} />
              </View>
            </Pressable>
            <View className="flex-1 gap-2 px-4">
              <Text className="text-2xl font-bold text-foreground">Settings</Text>
              <Text className="text-sm text-muted leading-relaxed">
                Manage your preferences and notifications
              </Text>
            </View>
            <Pressable
              onPress={handleBackPress}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-3xl font-bold text-foreground px-2">X</Text>
            </Pressable>
          </View>

          {/* Notifications Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Notifications</Text>
            
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-base font-medium text-foreground">Push Notifications</Text>
                  <Text className="text-sm text-muted mt-1">
                    Receive alerts about price drops and reminders
                  </Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={(value) => handleToggle(value, setNotificationsEnabled)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
            </View>
          </View>

          {/* Location Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Location</Text>
            
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-base font-medium text-foreground">Location Services</Text>
                  <Text className="text-sm text-muted mt-1">
                    Find nearby providers and urgent care
                  </Text>
                </View>
                <Switch
                  value={locationEnabled}
                  onValueChange={(value) => handleToggle(value, setLocationEnabled)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
            </View>
          </View>

          {/* Appearance Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Appearance</Text>
            
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-base font-medium text-foreground">Dark Mode</Text>
                  <Text className="text-sm text-muted mt-1">
                    Use dark theme for easier viewing
                  </Text>
                </View>
                <Switch
                  value={darkModeEnabled}
                  onValueChange={(value) => handleToggle(value, setDarkModeEnabled)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
            </View>
          </View>

          {/* Privacy & Security Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Privacy & Security</Text>
            
            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-foreground">Privacy Policy</Text>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-foreground">Terms of Service</Text>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>
          </View>

          {/* About Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">About</Text>
            
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <View className="gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-muted">App Version</Text>
                  <Text className="text-base font-medium text-foreground">1.0.0</Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-muted">Build Number</Text>
                  <Text className="text-base font-medium text-foreground">1</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <View className="bg-error/10 rounded-2xl p-5 border border-error/20">
              <Text className="text-base font-semibold text-error text-center">Sign Out</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
