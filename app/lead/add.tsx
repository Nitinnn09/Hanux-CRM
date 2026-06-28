import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Modal } from "react-native";
import { useRouter, Stack } from "expo-router";
import { useLeads } from "../context/leads";

const COUNTRY_OPTIONS = ["UK", "USA", "Australia"];
const STAGE_OPTIONS = ["NewContacted", "Qualified", "Proposal", "Won", "Lost"];

export default function AddLead() {
  const router = useRouter();
  const { addLead } = useLeads();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("USA");
  const [certification, setCertification] = useState("");
  const [source, setSource] = useState("");
  const [stage, setStage] = useState("Qualified");
  const [amount, setAmount] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showStageDropdown, setShowStageDropdown] = useState(false);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>{"<-"}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Lead</Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter name" />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter email" />
        <Text style={styles.label}>Phone</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Enter phone" />
        <Text style={styles.label}>Country</Text>
        <TouchableOpacity style={styles.dropdown} onPress={() => setShowCountryDropdown(true)}>
          <Text style={styles.dropdownText}>{country}</Text>
          <Text style={styles.dropdownIcon}>▾</Text>
        </TouchableOpacity>
        <Text style={styles.label}>Certification</Text>
        <TextInput style={styles.input} value={certification} onChangeText={setCertification} placeholder="Enter certification" />
        <Text style={styles.label}>Lead Source</Text>
        <TextInput style={styles.input} value={source} onChangeText={setSource} placeholder="Enter source" />
        <Text style={styles.label}>Stage</Text>
        <TouchableOpacity style={styles.dropdown} onPress={() => setShowStageDropdown(true)}>
          <Text style={styles.dropdownText}>{stage}</Text>
          <Text style={styles.dropdownIcon}>▾</Text>
        </TouchableOpacity>
        <Text style={styles.label}>Est. Value (USD)</Text>
        <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="2500" keyboardType="numeric" />

        <Modal transparent visible={showCountryDropdown} animationType="fade" onRequestClose={() => setShowCountryDropdown(false)}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCountryDropdown(false)}>
            <View style={styles.dropdownMenu}>
              {COUNTRY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.option}
                  onPress={() => {
                    setCountry(option);
                    setShowCountryDropdown(false);
                  }}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        <Modal transparent visible={showStageDropdown} animationType="fade" onRequestClose={() => setShowStageDropdown(false)}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowStageDropdown(false)}>
            <View style={styles.dropdownMenu}>
              {STAGE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.option}
                  onPress={() => {
                    setStage(option);
                    setShowStageDropdown(false);
                  }}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => {
            if (!name.trim()) return;
            addLead({
              name,
              email,
              phone,
              country,
              certification,
              source,
              stage,
              amount,
            });
            router.back();
          }}
        >
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  content: { padding: 16, paddingBottom: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  backButton: { padding: 10, borderRadius: 12, backgroundColor: "#fff", marginRight: 12 },
  backText: { fontSize: 18 },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#111827" },
  formCard: { backgroundColor: "#fff", borderRadius: 24, padding: 20, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4 },
  label: { fontSize: 12, fontWeight: "700", color: "#6B7280", marginTop: 16 },
  input: { backgroundColor: "#F8FAFF", borderRadius: 16, padding: 14, marginTop: 8, fontSize: 14 },
  dropdown: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#F8FAFF", borderRadius: 16, padding: 14, marginTop: 8 },
  dropdownText: { fontSize: 14, color: "#111827" },
  dropdownIcon: { fontSize: 16, color: "#6B7280" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)", justifyContent: "center", padding: 24 },
  dropdownMenu: { backgroundColor: "#fff", borderRadius: 16, paddingVertical: 8 },
  option: { paddingHorizontal: 16, paddingVertical: 12 },
  optionText: { fontSize: 14, color: "#111827" },
  saveButton: { marginTop: 24, backgroundColor: "#8F00FF", borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
