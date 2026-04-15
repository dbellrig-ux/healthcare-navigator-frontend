import { useState } from "react";
import { Pressable, View, Text, Modal, ScrollView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

export interface HamburgerMenuProps {
  onProfilePress?: () => void;
  onSettingsPress?: () => void;
}

/**
 * Hamburger menu component for accessing profile, settings, and other options
 */
export function HamburgerMenu({ onProfilePress, onSettingsPress }: HamburgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const colors = useColors();

  const handleMenuPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsOpen(true);
  };

  const handleProfilePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsOpen(false);
    if (onProfilePress) {
      onProfilePress();
    } else {
      router.push("/(tabs)/profile");
    }
  };

  const handleSettingsPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsOpen(false);
    if (onSettingsPress) {
      onSettingsPress();
    } else {
      router.push("/(tabs)/settings");
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Menu Button */}
      <Pressable
        onPress={handleMenuPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
      >
        <View className="p-2">
          <IconSymbol name="line.3.horizontal" size={24} color={colors.primary} />
        </View>
      </Pressable>

      {/* Menu Modal */}
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <Pressable
          onPress={handleClose}
          className="flex-1 bg-black/50"
          style={{ flex: 1 }}
        >
          <View className="flex-1 bg-black/50">
            {/* Menu Panel */}
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="absolute top-0 left-0 right-0 bg-background rounded-b-3xl shadow-lg"
              style={{
                maxHeight: "80%",
                paddingTop: 20,
              }}
            >
              <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                showsVerticalScrollIndicator={false}
              >
                {/* Close Button */}
                <View className="flex-row justify-between items-center px-6 pb-6">
                  <Text className="text-xl font-bold text-foreground">Menu</Text>
                  <Pressable
                    onPress={handleClose}
                    style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                  >
                    <IconSymbol name="chevron.right" size={24} color={colors.muted} />
                  </Pressable>
                </View>

                {/* Menu Items */}
                <View className="px-6 gap-3 pb-8">
                  {/* Profile */}
                  <Pressable
                    onPress={handleProfilePress}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="person.fill" size={24} color={colors.primary} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          Personal Health Information
                        </Text>
                        <Text className="text-sm text-muted">
                          View and edit your information
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {/* Settings */}
                  <Pressable
                    onPress={handleSettingsPress}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="gear" size={24} color={colors.primary} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          Settings
                        </Text>
                        <Text className="text-sm text-muted">
                          Notifications, preferences, and more
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {/* Scan Pill Bottle */}
                  <Pressable
                    onPress={() => {
                      setIsOpen(false);
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push("/(tabs)/pill-scanner" as any);
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="camera.fill" size={24} color={colors.warning} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          Scan Pill Bottle
                        </Text>
                        <Text className="text-sm text-muted">
                          AI reads label, tracks refills & prices
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {/* My Prescriptions */}
                  <Pressable
                    onPress={() => {
                      setIsOpen(false);
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push("/(tabs)/my-prescriptions" as any);
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="pill.fill" size={24} color={colors.primary} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          My Prescriptions
                        </Text>
                        <Text className="text-sm text-muted">
                          View refill dates & price alerts
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {/* Help & Support */}
                  <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="questionmark.circle.fill" size={24} color={colors.primary} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          Help & Support
                        </Text>
                        <Text className="text-sm text-muted">
                          FAQs and contact support
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {/* About */}
                  <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
                    <View className="flex-row items-center gap-4 py-4 px-4 rounded-xl bg-surface border border-border">
                      <IconSymbol name="info.circle.fill" size={24} color={colors.primary} />
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-foreground">
                          About
                        </Text>
                        <Text className="text-sm text-muted">
                          Version 1.0.0 • Privacy Policy
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                </View>
              </ScrollView>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
