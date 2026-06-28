import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.logo}>HANUX CRM</Text>
      <Text style={styles.title}>Forgot password?</Text>
      <Text style={styles.subtitle}>Enter your email to reset your password.</Text>

      <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9CA3AF" />

      <TouchableOpacity style={styles.button} onPress={() => router.replace("/login")}>
        <Text style={styles.buttonText}>Send reset link</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 24, paddingTop: 80 },
  logo: { fontSize: 28, fontWeight: "900", color: "#081F4D", marginBottom: 24 },
  title: { fontSize: 26, fontWeight: "800", color: "#111827", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6B7280", marginBottom: 28, lineHeight: 22 },
  input: { backgroundColor: "#F8FAFF", borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: "#E5E7EB", color: "#111827" },
  button: { backgroundColor: "#3B82F6", borderRadius: 16, paddingVertical: 16, alignItems: "center", marginBottom: 20 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
