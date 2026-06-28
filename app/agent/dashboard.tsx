import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useLeads } from "../context/leads";

const FUNNEL_COLORS = {
  New: "#2563EB",
  Contacted: "#22C55E",
  Qualified: "#0EA5E9",
  Proposal: "#14B8A6",
  Won: "#8B5CF6",
  Lost: "#DC2626",
};

export default function AgentDashboard() {
  const router = useRouter();
  const { leads, availableLeads, notifications } = useLeads();

  const stats = useMemo(() => {
    const total = leads.length;
    const won = leads.filter((lead) => lead.status === "Won").length;
    const pending = leads.filter((lead) => lead.status !== "Won" && lead.status !== "Lost").length;
    return [
      { label: "My Leads", value: total.toString() },
      { label: "Won", value: won.toString() },
      { label: "Pending", value: pending.toString() },
      { label: "Alerts", value: notifications.length.toString() },
    ];
  }, [leads, notifications.length]);

  const funnelSteps = useMemo(() => {
    const steps = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"] as const;
    return steps.map((label) => ({
      label,
      count: leads.filter((lead) => lead.status === label).length.toString(),
      color: FUNNEL_COLORS[label],
    }));
  }, [leads]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.cardGrid}>
        {stats.map((item) => (
          <View key={item.label} style={styles.statCard}>
            <Text style={styles.statLabel}>{item.label}</Text>
            <Text style={styles.statValue}>{item.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pipeline Snapshot</Text>
          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push("/agent/leads")}>
            <Text style={styles.viewAll}>Open leads</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.funnelCard}>
          {funnelSteps.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.funnelRow,
                {
                  width: `${100 - index * 12}%`,
                  backgroundColor: item.color,
                },
              ]}
            >
              <Text style={styles.funnelLabel}>{item.label}</Text>
              <Text style={styles.funnelCount}>{item.count}</Text>
            </View>
          ))}
        </View>
      </View>

      {availableLeads.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available to Claim</Text>
          </View>
          {availableLeads.slice(0, 3).map((lead) => (
            <TouchableOpacity key={lead.id} style={styles.leadRow} activeOpacity={0.85} onPress={() => router.push(`/lead/${lead.id}`)}>
              <View style={styles.leadAvatar}>
                <Text style={styles.leadAvatarText}>{lead.name.charAt(0)}</Text>
              </View>
              <View style={styles.leadInfo}>
                <Text style={styles.leadName}>{lead.name}</Text>
                <Text style={styles.leadSubtitle}>{lead.subtitle}</Text>
              </View>
              <View style={[styles.leadStatus, { backgroundColor: `${lead.badgeColor}20` }]}>
                <Text style={[styles.leadStatusText, { color: lead.badgeColor }]}>Claim</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  content: { padding: 16, paddingTop: 22, paddingBottom: 120,marginTop: 20 },
  cardGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  statCard: { width: "48%", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 16, elevation: 3 },
  statLabel: { fontSize: 13, color: "#6B7280", marginBottom: 12 },
  statValue: { fontSize: 24, fontWeight: "800", color: "#111827" },
  section: { marginTop: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#111827" },
  viewAll: { fontSize: 13, fontWeight: "700", color: "#8B5CF6" },
  funnelCard: { backgroundColor: "#fff", borderRadius: 24, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 6 }, shadowRadius: 18, elevation: 4 },
  funnelRow: { height: 52, borderRadius: 16, paddingHorizontal: 16, marginBottom: 12, justifyContent: "space-between", alignItems: "center", flexDirection: "row" },
  funnelLabel: { color: "#fff", fontWeight: "700", fontSize: 14 },
  funnelCount: { color: "#fff", fontWeight: "700", fontSize: 14 },
  leadRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 16, elevation: 3 },
  leadAvatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#C7D2FE", alignItems: "center", justifyContent: "center", marginRight: 14 },
  leadAvatarText: { fontSize: 18, fontWeight: "800", color: "#4338CA" },
  leadInfo: { flex: 1 },
  leadName: { fontSize: 16, fontWeight: "700", color: "#111827" },
  leadSubtitle: { marginTop: 4, fontSize: 13, color: "#6B7280" },
  leadStatus: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  leadStatusText: { fontSize: 12, fontWeight: "700" },
});
