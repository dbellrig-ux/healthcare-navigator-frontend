import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="insurance-status" />
      <Stack.Screen name="carrier-selection" />
      <Stack.Screen name="member-id" />
      <Stack.Screen name="plan-id" />
      <Stack.Screen name="confirmation" />
    </Stack>
  );
}
