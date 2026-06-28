import React, { useEffect, useState } from "react";
import { useProfile } from "../context/profile";
import { useAuth } from "../context/auth";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

const OPTIONS = [
  { id: "edit", label: "Edit Profile", icon: "pencil-outline" },
  { id: "password", label: "Change Password", icon: "key-outline" },
  { id: "notifications", label: "Notification Settings", icon: "notifications-outline" },
  { id: "help", label: "Help & Support", icon: "help-circle-outline" },
  { id: "about", label: "About Hanux CRM", icon: "information-circle-outline" },
];

export default function Profile() {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const { signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");

  useEffect(() => {
    setName(profile.name);
    setRole(profile.role);
    setEmail(profile.email);
    setAvatarUrl(profile.avatarUrl ?? "");
  }, [profile]);

  function resetDraftProfile() {
    setName(profile.name);
    setRole(profile.role);
    setEmail(profile.email);
    setAvatarUrl(profile.avatarUrl ?? "");
  }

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
    setProfile({ name: name.trim(), role: role.trim() || "Manager", email: email.trim(), avatarUrl });
    setEditing(false);
  }

  async function handleChangePassword() {
    if (!email.trim() || !phone.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert("Missing fields", "Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Password mismatch", "New password and confirm password must match.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Invalid password", "Password must be at least 6 characters.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), phone: phone.trim(), newPassword: newPassword.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      Alert.alert("Success", data.message || "Password changed successfully.");
      setPasswordMode(false);
      setPhone("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert("Error", message || "Failed to change password.");
    }
  }

  function handleOptionPress(itemId: string) {
    if (itemId === "edit") {
      setEditing(true);
    } else if (itemId === "password") {
      setPasswordMode(true);
      setEditing(false);
    } else if (itemId === "help") {
      Alert.alert(
        "Help & Support",
        "For assistance, contact Hanux Learning Pvt Ltd at:\n\nPhone: +91 120 123 4567\nEmail: support@hanuxlearning.com",
        [{ text: "OK" }]
      );
    } else if (itemId === "about") {
      Alert.alert(
        "About Hanux CRM",
        "Hanux CRM is the mobile Customer Relationship Management application for Hanux Learning Pvt Ltd, a Noida Sector 15 based counseling and training company.",
        [{ text: "OK" }]
      );
    } else {
      Alert.alert("Coming soon", "This feature will be added soon.");
    }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topCard}>
        <TouchableOpacity style={styles.avatarWrapper} onPress={editing ? pickImage : undefined} disabled={!editing}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{name?.charAt(0) ?? "N"}</Text>
            </View>
          )}
          {editing && (
            <View style={styles.cameraBadge}>
              <Ionicons name="camera-outline" size={18} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>{role}</Text>
        <Text style={styles.email}>{email}</Text>
        {editing && (
          <View style={styles.editButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => {
              resetDraftProfile();
              setEditing(false);
            }}>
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
          <Text style={styles.label}>Role</Text>
          <TextInput style={styles.input} value={role} onChangeText={setRole} placeholder="Enter your role" placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter your email" keyboardType="email-address" placeholderTextColor="#9CA3AF" />
        </View>
      ) : passwordMode ? (
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          <Text style={styles.label}>Registered Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter your email" keyboardType="email-address" placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>Phone Number</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Enter your phone" keyboardType="phone-pad" placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>New Password</Text>
          <TextInput style={styles.input} value={newPassword} onChangeText={setNewPassword} placeholder="Enter new password" secureTextEntry placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>Confirm Password</Text>
          <TextInput style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Confirm password" secureTextEntry placeholderTextColor="#9CA3AF" />
          <View style={styles.editButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setPasswordMode(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleChangePassword}>
              <Text style={styles.saveText}>Save Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.menuCard}>
          {OPTIONS.map((item) => (
            <TouchableOpacity key={item.id} style={styles.menuRow} activeOpacity={0.85} onPress={() => handleOptionPress(item.id)}>
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon as any} size={20} color="#8F00FF" />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {!editing && (
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About Hanux CRM</Text>
          <Text style={styles.aboutText}>
            Hanux CRM is the mobile Customer Relationship Management application for Hanux Learning Pvt Ltd, a Noida Sector 15 based counseling and training company. The CRM helps counselors and sales teams manage prospective learners, track sales opportunities, collaborate with teammates, and monitor the full lead pipeline from a single platform.
          </Text>
        </View>
      )}

      {!editing && (
      <TouchableOpacity
        style={styles.logoutBtn}
        activeOpacity={0.85}
        onPress={async () => {
          await signOut();
          router.replace("/login");
        }}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  content: { padding: 16, paddingBottom: 60 },
  topCard: { backgroundColor: "#fff", borderRadius: 28, padding: 24, alignItems: "center", marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.12, shadowOffset: { width: 0, height: 10 }, shadowRadius: 25, elevation: 5 , marginTop: 10},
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
  input: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 8, fontSize: 14, borderWidth: 1, borderColor: "#E5E7EB", color: "#111827", },
  formCard: { backgroundColor: "#fff", borderRadius: 28, padding: 20, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4, marginBottom: 16 },
  menuCard: { backgroundColor: "#fff", borderRadius: 28, paddingVertical: 8, shadowColor: "#000", shadowOpacity: 0.06, shadowOffset: { width: 0, height: 8 }, shadowRadius: 20, elevation: 4 },
  menuRow: { flexDirection: "row", alignItems: "center", paddingVertical: 18, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  menuIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center", marginRight: 16 },
  menuLabel: { fontSize: 15, fontWeight: "700", color: "#111827", flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#111827", marginBottom: 16 },
  aboutCard: { backgroundColor: "#fff", borderRadius: 28, padding: 20, marginTop: 16, shadowColor: "#000", shadowOpacity: 0.06, shadowOffset: { width: 0, height: 8 }, shadowRadius: 20, elevation: 4 },
  aboutTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 10 },
  aboutText: { fontSize: 14, color: "#4B5563", lineHeight: 22 },
  logoutBtn: { marginTop: 20, marginHorizontal: 0, backgroundColor: "#fff", borderRadius: 20, paddingVertical: 16, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 3 },
  logoutText: { fontSize: 15, fontWeight: "800", color: "#DC2626" },
  name: { fontSize: 20, fontWeight: "800", color: "#111827" },
  role: { fontSize: 14, color: "#6B7280", marginTop: 4 },
  email: { fontSize: 14, color: "#6B7280", marginTop: 2 },
});
