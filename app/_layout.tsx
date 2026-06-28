// app/_layout.tsx
import React from "react";
import { Stack } from "expo-router";
import { Provider as PaperProvider } from "react-native-paper";
import { ProfileProvider } from "./context/profile";
import { LeadsProvider } from "./context/leads";
import { AuthProvider } from "./context/auth";

export default function RootLayout() {
  return (
    <PaperProvider>
      <AuthProvider>
        <ProfileProvider>
          <LeadsProvider>
            <Stack initialRouteName="splash">
              <Stack.Screen name="splash" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="register" options={{ headerShown: false }} />
              <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
              <Stack.Screen name="agent" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
          </LeadsProvider>
        </ProfileProvider>
      </AuthProvider>
    </PaperProvider>
  );
}
