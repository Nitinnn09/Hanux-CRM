import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, TextInput, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../context/auth";
import { useProfile } from "../context/profile";

export default function AgentProfile() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const { profile, setProfile } = useProfile();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setAvatarUrl(profile.avatarUrl ?? "");
  }, [profile]);

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow photo access to change your profile image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setAvatarUrl(result.assets[0].uri);
    }
  }

  function handleSave() {
    if (!name.trim()) {
      Alert.alert("Invalid name", "Please enter your name.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Invalid email", "Please enter your email.");
      return;
    }

    setProfile({ name: name.trim(), role: "Agent", email: email.trim(), avatarUrl });
    setEditing(false);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topCard}>
        <TouchableOpacity style={styles.avatarWrapper} onPress={editing ? pickImage : undefined} disabled={!editing}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{name?.charAt(0) ?? "A"}</Text>
            </View>
          )}
          {editing && (
            <View style={styles.cameraBadge}>
              <Ionicons name="camera-outline" size={18} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>Agent</Text>
        <Text style={styles.email}>{session?.email || email}</Text>
        {editing && (
          <View style={styles.editButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {editing ? (
        <View style={styles.formCard}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter your name" placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter your email" keyboardType="email-address" placeholderTextColor="#9CA3AF" />
        </View>
      ) : (
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuRow} activeOpacity={0.85} onPress={() => setEditing(true)}>
            <View style={styles.menuIcon}>
              <Ionicons name="pencil-outline" size={20} color="#8F00FF" />
            </View>
            <Text style={styles.menuLabel}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuRow}
            activeOpacity={0.85}
            onPress={async () => {
              await signOut();
              router.replace("/login");
            }}
          >
            <View style={styles.menuIcon}>
              <Ionicons name="log-out-outline" size={20} color="#8F00FF" />
            </View>
            <Text style={styles.menuLabel}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  content: { padding: 16, paddingBottom: 60,marginTop: 20},
  topCard: { backgroundColor: "#fff", borderRadius: 28, padding: 24, alignItems: "center", marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.12, shadowOffset: { width: 0, height: 10 }, shadowRadius: 25, elevation: 5, marginTop: 10 },
  avatarWrapper: { width: 100, height: 100, borderRadius: 30, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginBottom: 18, position: "relative" },
  avatar: { width: 100, height: 100, borderRadius: 30 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 30, backgroundColor: "#C7D2FE", alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 36, fontWeight: "800", color: "#4338CA" },
  cameraBadge: { position: "absolute", bottom: 0, right: 0, width: 36, height: 36, borderRadius: 18, backgroundColor: "#8F00FF", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff" },
  editButtons: { flexDirection: "row", gap: 12, marginTop: 14 },
  saveButton: { backgroundColor: "#fff", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 24, marginTop: 14, borderWidth: 1, borderColor: "#8F00FF" },
  saveText: { color: "#8F00FF", fontWeight: "700" },
  cancelButton: { backgroundColor: "#E5E7EB", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 24, marginTop: 14 },
  cancelText: { color: "#111827", fontWeight: "700" },
  label: { fontSize: 12, fontWeight: "700", color: "#6B7280", marginTop: 16 },
  input: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 8, fontSize: 14, borderWidth: 1, borderColor: "#E5E7EB", color: "#111827" },
  formCard: { backgroundColor: "#fff", borderRadius: 28, padding: 20, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4, marginBottom: 16 },
  menuCard: { backgroundColor: "#fff", borderRadius: 28, paddingVertical: 8, shadowColor: "#000", shadowOpacity: 0.06, shadowOffset: { width: 0, height: 8 }, shadowRadius: 20, elevation: 4 },
  menuRow: { flexDirection: "row", alignItems: "center", paddingVertical: 18, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  menuIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center", marginRight: 16 },
  menuLabel: { fontSize: 15, fontWeight: "700", color: "#111827", flex: 1 },
  name: { fontSize: 20, fontWeight: "800", color: "#111827" },
  role: { fontSize: 14, color: "#6B7280", marginTop: 4 },
  email: { fontSize: 14, color: "#6B7280", marginTop: 2 },
});

