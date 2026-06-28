import React, { useMemo, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useLeads } from "../context/leads";

const FILTERS = ["All", "New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];

function parseAmount(value: string) {
  return Number(value.replace(/[^0-9.-]+/g, "")) || 0;
}

export default function AgentLeads() {
  const router = useRouter();
  const { leads, availableLeads, claimLead, canClaimLead } = useLeads();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesFilter = activeFilter === "All" || lead.status === activeFilter;
      const matchesSearch =
        !query ||
        lead.name.toLowerCase().includes(query) ||
        lead.subtitle.toLowerCase().includes(query) ||
        lead.amount.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, leads, search]);

  return (
    <View style={styles.page}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#8B8B8B" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search my leads..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filteredLeads.map((lead) => (
          <TouchableOpacity
            key={lead.id}
            style={styles.leadItem}
            activeOpacity={0.85}
            onPress={() => router.push(`/lead/${lead.id}`)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{lead.name.charAt(0)}</Text>
            </View>
            <View style={styles.leadText}>
              <Text style={styles.leadName}>{lead.name}</Text>
              <Text style={styles.leadSub}>{lead.subtitle}</Text>
            </View>
            <View style={styles.rightColumn}>
              <Text style={styles.amountText}>${parseAmount(lead.amount).toLocaleString()}</Text>
              <View style={[styles.statusBadge, { backgroundColor: `${lead.badgeColor}20` }]}>
                <Text style={[styles.statusText, { color: lead.badgeColor }]}>{lead.status}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {availableLeads.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available to Claim</Text>
            {availableLeads.map((lead) => (
              <View key={lead.id} style={styles.claimRow}>
                <View style={styles.claimInfo}>
                  <Text style={styles.leadName}>{lead.name}</Text>
                  <Text style={styles.leadSub}>{lead.subtitle}</Text>
                </View>
                <TouchableOpacity
                  style={styles.claimButton}
                  disabled={!canClaimLead(lead)}
                  onPress={() => claimLead(lead.id)}
                >
                  <Text style={styles.claimText}>{canClaimLead(lead) ? "Claim" : "Locked"}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 14, height: 50, margin: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 2,marginTop: 30},
  searchInput: { flex: 1, marginLeft: 10, color: "#111827", fontSize: 15 },
  filterRow: { paddingHorizontal: 16, paddingVertical: 4, gap: 8, alignItems: "center",marginBottom: 5 },
  filterButton: {
    height: 36,
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
  
  },
  filterButtonActive: { backgroundColor: "#8F00FF" },
  filterText: { fontSize: 13, fontWeight: "700", color: "#374151", lineHeight: 14 },
  filterTextActive: { color: "#fff" },
  scrollArea: { flex: 1 },
  content: { padding: 16, paddingBottom: 120 },
  leadItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 16, elevation: 3 },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#C7D2FE", alignItems: "center", justifyContent: "center", marginRight: 14 },
  avatarText: { fontSize: 18, fontWeight: "800", color: "#4338CA" },
  leadText: { flex: 1 },
  leadName: { fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 4 },
  leadSub: { fontSize: 13, color: "#6B7280" },
  rightColumn: { alignItems: "flex-end" },
  amountText: { fontSize: 15, fontWeight: "800", color: "#111827", marginBottom: 8 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: "700" },
  section: { marginTop: 18 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 10 },
  claimRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderRadius: 18, padding: 16, marginBottom: 10 },
  claimInfo: { flex: 1, paddingRight: 12 },
  claimButton: { backgroundColor: "#8F00FF", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  claimText: { color: "#fff", fontWeight: "800", fontSize: 12 },
});
