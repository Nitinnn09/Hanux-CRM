import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { useAuth } from "../context/auth";
import { useLeads } from "../context/leads";

export default function AssignLead() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { session } = useAuth();
  const { leads, claimLead, assignLead, canClaimLead, canAssignLead } = useLeads();
  const lead = leads.find((item) => item.id === (params.id as string));
  const [assignedTo, setAssignedTo] = useState(session?.displayName || "");
  const [assignedEmail, setAssignedEmail] = useState(session?.email || "");

  const statusText = useMemo(() => {
    if (!lead) return "Lead not found";
    if (session?.role === "agent") {
      return canClaimLead(lead) ? "You can claim this unassigned lead" : "This lead is already assigned";
    }
    return "Manager can reassign this lead";
  }, [canClaimLead, lead, session?.role]);

  if (!lead) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.page}>
          <Text style={styles.emptyText}>Lead not found.</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>{"<-"}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Assign Lead</Text>
        </View>
        <View style={styles.formCard}>
          <Text style={styles.label}>{statusText}</Text>
          <Text style={styles.detail}>{lead.name}</Text>

          {session?.role === "agent" ? (
            <TouchableOpacity
              style={[styles.saveButton, !canClaimLead(lead) && styles.disabledButton]}
              disabled={!canClaimLead(lead)}
              onPress={() => {
                if (!claimLead(lead.id)) {
                  Alert.alert("Not allowed", "This lead cannot be claimed.");
                  return;
                }
                router.back();
              }}
            >
              <Text style={styles.saveText}>{canClaimLead(lead) ? "Claim Lead" : "Already Assigned"}</Text>
            </TouchableOpacity>
          ) : (
            <>
              <Text style={styles.label}>Assigned To</Text>
              <TextInput style={styles.input} value={assignedTo} onChangeText={setAssignedTo} placeholder="Nitin Kumar" />
              <Text style={styles.label}>Assigned Email</Text>
              <TextInput
                style={styles.input}
                value={assignedEmail}
                onChangeText={setAssignedEmail}
                placeholder="agent@hanux.com"
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TouchableOpacity
                style={[styles.saveButton, !canAssignLead(lead) && styles.disabledButton]}
                disabled={!canAssignLead(lead)}
                onPress={() => {
                  if (!assignLead(lead.id, assignedTo, assignedEmail || undefined)) {
                    Alert.alert("Not allowed", "You can only assign leads as manager.");
                    return;
                  }
                  router.back();
                }}
              >
                <Text style={styles.saveText}>Assign</Text>
              </TouchableOpacity>
            </>
          )}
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
  detail: { marginTop: 8, fontSize: 16, fontWeight: "800", color: "#111827" },
  input: { backgroundColor: "#F8FAFF", borderRadius: 16, padding: 14, marginTop: 8, fontSize: 14 },
  saveButton: { marginTop: 24, backgroundColor: "#8F00FF", borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  disabledButton: { opacity: 0.5 },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  emptyText: { padding: 24, textAlign: "center", color: "#6B7280" },
});

