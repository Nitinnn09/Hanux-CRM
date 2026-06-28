import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "./context/auth";

export default function SplashScreen() {
  const router = useRouter();
  const { isReady, session } = useAuth();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (session?.isAuthenticated) {
      router.replace(session.role === "agent" ? "/agent/dashboard" : "/(tabs)/dashboard");
    }
  }, [isReady, router, session]);

  return (
    <View style={styles.page}>
      <View style={styles.brandCard}>
        <Text style={styles.logo}>HANUX</Text>
        <Text style={styles.subLogo}>CRM</Text>
      </View>
      <Text style={styles.title}>Manage Leads. Build Relationships.</Text>
      <Text style={styles.subtitle}>A simple CRM app to keep your team organized.</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace("/login")} disabled={!isReady}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#081F4D", alignItems: "center", justifyContent: "center", padding: 24 },
  brandCard: { flexDirection: "row", alignItems: "center", marginBottom: 32 },
  logo: { color: "#fff", fontSize: 38, fontWeight: "900" },
  subLogo: { color: "#3DB7FF", fontSize: 22, fontWeight: "900", marginLeft: 8 },
  title: { color: "#fff", fontSize: 28, fontWeight: "800", textAlign: "center", marginBottom: 14 },
  subtitle: { color: "#D1D9F5", fontSize: 15, textAlign: "center", lineHeight: 22, marginBottom: 40 },
  button: { backgroundColor: "#3DB7FF", width: "100%", paddingVertical: 16, borderRadius: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
