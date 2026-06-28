import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "./context/auth";

const EMAIL_SUGGESTIONS = ["admin@example.com", "sales@hanux.com", "support@hanux.com"];

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    const isSignedIn = await signIn(email, password);

    if (isSignedIn) {
      const normalizedEmail = email.trim().toLowerCase();
      const isAdmin = normalizedEmail === "admin@example.com" && password.trim() === "123456";
      router.replace(isAdmin ? "/(tabs)/dashboard" : "/agent/dashboard");
      return;
    }

    Alert.alert("Error", "Invalid email or password");
  };

  const filteredSuggestions = useMemo(
    () =>
      EMAIL_SUGGESTIONS.filter(
        (item) => item.toLowerCase().includes(email.toLowerCase()) && item.toLowerCase() !== email.toLowerCase()
      ),
    [email]
  );

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.logo}>HANUX CRM</Text>
      <Text style={styles.title}>Welcome back 👋</Text>
      <Text style={styles.subtitle}>Sign in to continue to Hanux CRM</Text>

      <Text style={styles.inputLabel}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#9CA3AF"
      />
      {filteredSuggestions.length > 0 && (
        <View style={styles.suggestionList}>
          {filteredSuggestions.map((item) => (
            <TouchableOpacity key={item} style={styles.suggestionItem} onPress={() => setEmail(item)}>
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.inputLabel}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry
        placeholderTextColor="#9CA3AF"
      />

      <TouchableOpacity style={styles.forgotRow} onPress={() => router.push("/forgot-password")}>
        <Text style={styles.forgotText}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Don&apos;t have an account?</Text>
        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text style={styles.footerLink}> Sign up</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 24, paddingTop: 80 },
  logo: { fontSize: 28, fontWeight: "900", color: "#081F4D", marginBottom: 24 },
  title: { fontSize: 26, fontWeight: "800", color: "#111827", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6B7280", marginBottom: 28, lineHeight: 22 },
  inputLabel: { fontSize: 12, color: "#6B7280", marginBottom: 8 },
  input: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    color: "#111827",
  },
  forgotRow: { alignSelf: "flex-end", marginBottom: 28 },
  forgotText: { color: "#3B82F6", fontWeight: "700" },
  button: { backgroundColor: "#3B82F6", borderRadius: 16, paddingVertical: 16, alignItems: "center", marginBottom: 20 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  suggestionList: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: -10,
    marginBottom: 18,
  },
  suggestionItem: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  suggestionText: { color: "#111827" },
  footerRow: { flexDirection: "row", justifyContent: "center" },
  footerText: { color: "#6B7280" },
  footerLink: { color: "#3B82F6", fontWeight: "700" },
});
