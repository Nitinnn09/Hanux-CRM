import React from "react";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLeads } from "../context/leads";
import { useAuth } from "../context/auth";

export default function LeadDetail() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { leads, canAccessLead, canEditLead, canClaimLead, claimLead } = useLeads();
  const { session } = useAuth();
  const lead = leads.find((item) => item.id === (params.id as string));

  if (!lead || !canAccessLead(lead)) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.page}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#111" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Lead Details</Text>
            <View style={styles.headerAction} />
          </View>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Access denied</Text>
            <Text style={styles.emptyText}>You can only open leads you created or that are assigned to you.</Text>
          </View>
        </View>
      </>
    );
  }

  const canEdit = canEditLead(lead);
  const canClaim = canClaimLead(lead);
  const isAdmin = session?.role === "admin";

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.page}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lead Details</Text>
          {canEdit ? (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => router.push({ pathname: "/lead/edit", params: { id: params.id } })}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.headerAction} />
          )}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>{lead.name.charAt(0)}</Text>
            </View>
            <View style={styles.topInfo}>
              <Text style={styles.leadName}>{lead.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: `${lead.badgeColor}20` }]}>
                <Text style={[styles.statusText, { color: lead.badgeColor }]}>{lead.status}</Text>
              </View>
            </View>
            <Text style={styles.leadSubtitle}>{lead.subtitle}</Text>
            <Text style={styles.leadAmount}>{lead.amount}</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={styles.detailValue}>{lead.email || "-"}</Text>
            <Text style={styles.detailLabel}>Phone</Text>
            <Text style={styles.detailValue}>{lead.phone || "-"}</Text>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{lead.country}</Text>
            <Text style={styles.detailLabel}>Source</Text>
            <Text style={styles.detailValue}>{lead.source || "-"}</Text>
            <Text style={styles.detailLabel}>Created By</Text>
            <Text style={styles.detailValue}>{lead.createdByName}</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoBlock}>
              <Text style={styles.infoTitle}>Assigned To</Text>
              <Text style={styles.infoValue}>{lead.assignedToName || "Unassigned"}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.infoTitle}>Stage</Text>
              <Text style={styles.infoValue}>{lead.stage}</Text>
            </View>
          </View>

          {canClaim ? (
            <TouchableOpacity style={styles.assignButton} onPress={() => claimLead(lead.id)}>
              <Text style={styles.assignText}>Claim Lead</Text>
            </TouchableOpacity>
          ) : isAdmin ? (
            <TouchableOpacity
              style={styles.assignButton}
              onPress={() => router.push({ pathname: "/lead/assign", params: { id: params.id } })}
            >
              <Text style={styles.assignText}>Assign Lead</Text>
            </TouchableOpacity>
          ) : null}

          <View style={styles.timelineCard}>
            <View style={styles.timelineHeader}>
              <Text style={styles.timelineTitle}>Timeline</Text>
              <View style={styles.tabsRow}>
                <TouchableOpacity style={[styles.tabButton, styles.tabActive]}>
                  <Text style={[styles.tabText, styles.tabTextActive]}>Timeline</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.tabButton}
                  onPress={() => router.push({ pathname: "/lead/comments", params: { id: params.id } })}
                >
                  <Text style={styles.tabText}>Comments</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.tabButton}
                  onPress={() => router.push({ pathname: "/lead/activities", params: { id: params.id } })}
                >
                  <Text style={styles.tabText}>Activities</Text>
                </TouchableOpacity>
              </View>
            </View>
            {lead.activities.map((item) => (
              <View key={item.id} style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineText}>
                  <Text style={styles.timelineLabel}>{item.title}</Text>
                  <Text style={styles.timelineSubtitle}>{item.subtitle}</Text>
                  <Text style={styles.timelineTime}>{item.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.08, shadowOffset: { width: 0, height: 4 }, shadowRadius: 12, elevation: 3 },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#111827" },
  headerAction: { width: 44, height: 44 },
  editButton: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: "#E5E7EB", borderRadius: 16 },
  editText: { fontSize: 13, fontWeight: "700", color: "#111827" },
  content: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: "#fff", borderRadius: 24, padding: 20, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4, marginBottom: 16 },
  avatarCircle: { width: 64, height: 64, borderRadius: 24, backgroundColor: "#E0E7FF", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  avatarInitial: { fontSize: 24, fontWeight: "800", color: "#4338CA" },
  topInfo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  leadName: { fontSize: 20, fontWeight: "800", color: "#111827" },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: "700" },
  leadSubtitle: { fontSize: 13, color: "#6B7280", marginBottom: 12 },
  leadAmount: { fontSize: 18, fontWeight: "800", color: "#111827" },
  detailCard: { backgroundColor: "#fff", borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4 },
  detailLabel: { fontSize: 12, fontWeight: "700", color: "#6B7280", marginTop: 12 },
  detailValue: { fontSize: 15, fontWeight: "700", color: "#111827", marginTop: 6 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginBottom: 16 },
  infoBlock: { flex: 1, backgroundColor: "#fff", borderRadius: 24, padding: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4 },
  infoTitle: { fontSize: 12, fontWeight: "700", color: "#6B7280", marginBottom: 8 },
  infoValue: { fontSize: 14, fontWeight: "800", color: "#111827" },
  assignButton: { marginBottom: 16, backgroundColor: "#8F00FF", borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  assignText: { color: "#fff", fontWeight: "800" },
  timelineCard: { backgroundColor: "#fff", borderRadius: 24, padding: 20, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 4 },
  timelineHeader: { marginBottom: 16 },
  timelineTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 12 },
  tabsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  tabButton: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: "#E5E7EB" },
  tabActive: { backgroundColor: "#8F00FF" },
  tabText: { fontSize: 12, fontWeight: "700", color: "#6B7280" },
  tabTextActive: { color: "#fff" },
  timelineItem: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 16 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#8F00FF", marginTop: 6 },
  timelineText: { flex: 1 },
  timelineLabel: { fontSize: 14, fontWeight: "700", color: "#111827", marginBottom: 4 },
  timelineSubtitle: { fontSize: 13, color: "#4B5563", marginBottom: 4 },
  timelineTime: { fontSize: 12, color: "#6B7280" },
  emptyCard: { backgroundColor: "#fff", margin: 16, borderRadius: 24, padding: 20, alignItems: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#111827", marginBottom: 8 },
  emptyText: { fontSize: 14, color: "#6B7280", textAlign: "center", lineHeight: 20 },
});

