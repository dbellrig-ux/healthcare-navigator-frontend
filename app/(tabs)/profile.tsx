import { useState, useEffect } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  Platform,
  Switch,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  getReminderSettings,
  saveReminderSettings,
  requestNotificationPermissions,
  scheduleAllRefillReminders,
  cancelAllRefillReminders,
  type ReminderSettings,
} from "@/lib/refill-reminder-service";

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>({
    enabled: true,
    daysBeforeRefill: 2,
    notifyTime: "09:00",
    includePrice: true,
  });
  const [notifPermission, setNotifPermission] = useState<boolean | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await getReminderSettings();
    setReminderSettings(settings);
    if (Platform.OS !== "web") {
      const granted = await requestNotificationPermissions();
      setNotifPermission(granted);
    }
  };

  const handleToggleReminders = async (enabled: boolean) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (enabled && Platform.OS !== "web") {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          "Notifications Disabled",
          "Please enable notifications in your device settings to receive refill reminders.",
          [{ text: "OK" }]
        );
        return;
      }
    }

    const updated = await saveReminderSettings({ enabled });
    setReminderSettings(updated);

    if (enabled) {
      await scheduleAllRefillReminders();
    } else {
      await cancelAllRefillReminders();
    }
  };

  const handleTogglePriceAlerts = async (includePrice: boolean) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const updated = await saveReminderSettings({ includePrice });
    setReminderSettings(updated);
    if (updated.enabled) {
      await scheduleAllRefillReminders();
    }
  };

  const handleDaysBeforeChange = async (days: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const updated = await saveReminderSettings({ daysBeforeRefill: days });
    setReminderSettings(updated);
    if (updated.enabled) {
      await scheduleAllRefillReminders();
    }
  };

  const handleTimeChange = async (time: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const updated = await saveReminderSettings({ notifyTime: time });
    setReminderSettings(updated);
    if (updated.enabled) {
      await scheduleAllRefillReminders();
    }
  };

  const handleBackPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/" as any);
  };

  const handlePress = (action: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (action === "My Prescriptions") {
      router.push("/(tabs)/my-prescriptions" as any);
    }
  };

  const dayOptions = [1, 2, 3, 5, 7];
  const timeOptions = [
    { label: "8:00 AM", value: "08:00" },
    { label: "9:00 AM", value: "09:00" },
    { label: "10:00 AM", value: "10:00" },
    { label: "12:00 PM", value: "12:00" },
    { label: "6:00 PM", value: "18:00" },
  ];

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
              <Text className="text-2xl font-bold text-foreground">Personal Health Information</Text>
              <Text className="text-sm text-muted leading-relaxed">
                Manage your account and preferences
              </Text>
            </View>
            <Pressable
              onPress={handleBackPress}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-3xl font-bold text-foreground px-2">X</Text>
            </Pressable>
          </View>

          {/* Profile Info Card */}
          <View className="bg-surface rounded-2xl p-5 border border-border">
            <View className="items-center gap-3">
              <View
                className="w-20 h-20 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <IconSymbol name="person.fill" size={40} color={colors.primary} />
              </View>
              <View className="items-center">
                <Text className="text-xl font-semibold text-foreground">Guest User</Text>
                <Text className="text-sm text-muted mt-1">No account connected</Text>
              </View>
            </View>
          </View>

          {/* Insurance Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Insurance Information</Text>
            <Pressable
              onPress={() => handlePress("Add Insurance")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <IconSymbol name="heart.fill" size={20} color={colors.primary} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-medium text-foreground">Add Insurance</Text>
                      <Text className="text-sm text-muted mt-0.5">
                        Get personalized price estimates
                      </Text>
                    </View>
                  </View>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>
          </View>

          {/* Refill Reminder Settings - NEW */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Refill Reminders</Text>

            {/* Enable/Disable Toggle */}
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3 flex-1">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <IconSymbol name="bell.fill" size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-medium text-foreground">Smart Refill Reminders</Text>
                    <Text className="text-xs text-muted mt-0.5">
                      Get notified before your meds run out with price comparison
                    </Text>
                  </View>
                </View>
                <Switch
                  value={reminderSettings.enabled}
                  onValueChange={handleToggleReminders}
                  trackColor={{ false: colors.border, true: colors.primary + "60" }}
                  thumbColor={reminderSettings.enabled ? colors.primary : colors.muted}
                />
              </View>
            </View>

            {reminderSettings.enabled && (
              <>
                {/* Include Price Comparison Toggle */}
                <View className="bg-surface rounded-2xl p-5 border border-border">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: colors.success + "20" }}
                      >
                        <IconSymbol name="dollarsign.circle.fill" size={20} color={colors.success} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-medium text-foreground">Include Price Comparison</Text>
                        <Text className="text-xs text-muted mt-0.5">
                          Compare copay vs cash vs TrumpRx/discount
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={reminderSettings.includePrice}
                      onValueChange={handleTogglePriceAlerts}
                      trackColor={{ false: colors.border, true: colors.success + "60" }}
                      thumbColor={reminderSettings.includePrice ? colors.success : colors.muted}
                    />
                  </View>
                </View>

                {/* Days Before Refill */}
                <View className="bg-surface rounded-2xl p-5 border border-border gap-3">
                  <Text className="text-base font-medium text-foreground">Remind Me Before Refill</Text>
                  <View style={styles.optionRow}>
                    {dayOptions.map((d) => (
                      <Pressable
                        key={d}
                        onPress={() => handleDaysBeforeChange(d)}
                        style={({ pressed }) => [
                          styles.optionChip,
                          {
                            backgroundColor:
                              reminderSettings.daysBeforeRefill === d
                                ? colors.primary
                                : colors.background,
                            borderColor:
                              reminderSettings.daysBeforeRefill === d
                                ? colors.primary
                                : colors.border,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color:
                                reminderSettings.daysBeforeRefill === d
                                  ? "#FFFFFF"
                                  : colors.foreground,
                            },
                          ]}
                        >
                          {d} day{d !== 1 ? "s" : ""}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Notification Time */}
                <View className="bg-surface rounded-2xl p-5 border border-border gap-3">
                  <Text className="text-base font-medium text-foreground">Notification Time</Text>
                  <View style={styles.optionRow}>
                    {timeOptions.map((t) => (
                      <Pressable
                        key={t.value}
                        onPress={() => handleTimeChange(t.value)}
                        style={({ pressed }) => [
                          styles.optionChip,
                          {
                            backgroundColor:
                              reminderSettings.notifyTime === t.value
                                ? colors.primary
                                : colors.background,
                            borderColor:
                              reminderSettings.notifyTime === t.value
                                ? colors.primary
                                : colors.border,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color:
                                reminderSettings.notifyTime === t.value
                                  ? "#FFFFFF"
                                  : colors.foreground,
                            },
                          ]}
                        >
                          {t.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* How It Works Info */}
                <View
                  className="rounded-2xl p-4 border"
                  style={{ backgroundColor: `${colors.primary}08`, borderColor: `${colors.primary}30` }}
                >
                  <Text className="text-sm font-semibold text-foreground mb-2">How Smart Reminders Work</Text>
                  <Text className="text-xs text-muted leading-relaxed">
                    When your refill is due, we automatically scan cash prices, TrumpRx, Cost Plus Drugs, and discount cards. We compare them against your copay and tell you the cheapest option in your notification — no extra steps needed.
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Saved Items Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Saved Items</Text>

            <Pressable
              onPress={() => handlePress("My Prescriptions")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1">
                    <IconSymbol name="pill.fill" size={20} color={colors.primary} />
                    <Text className="text-base text-foreground">My Prescriptions</Text>
                  </View>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handlePress("Saved Providers")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1">
                    <IconSymbol name="heart.fill" size={20} color={colors.muted} />
                    <Text className="text-base text-foreground">Saved Providers</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm text-muted">0</Text>
                    <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                  </View>
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handlePress("Saved Searches")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1">
                    <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
                    <Text className="text-base text-foreground">Saved Searches</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm text-muted">0</Text>
                    <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                  </View>
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handlePress("Appointment History")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3 flex-1">
                    <IconSymbol name="calendar" size={20} color={colors.muted} />
                    <Text className="text-base text-foreground">Appointment History</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-sm text-muted">0</Text>
                    <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                  </View>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Settings Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Settings</Text>

            <Pressable
              onPress={() => handlePress("Privacy")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-foreground">Privacy & Security</Text>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handlePress("About")}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-surface rounded-2xl p-5 border border-border">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-foreground">About</Text>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
