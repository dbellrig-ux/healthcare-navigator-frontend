import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="verify-2fa" />
      <Stack.Screen name="insurance-welcome" />
      <Stack.Screen name="insurance-type" />
      <Stack.Screen name="insurance-carrier" />
      <Stack.Screen name="insurance-member-id" />
      <Stack.Screen name="insurance-confirm" />
    </Stack>
  );
}
