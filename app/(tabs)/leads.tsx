import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useLeads } from "../context/leads";
import { useAuth } from "../context/auth";

const FILTERS = ["All", "New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];
const SORT_OPTIONS = ["Recent", "Name A-Z", "Name Z-A", "Amount High-Low", "Amount Low-High"];

function parseAmount(value: string) {
  return Number(value.replace(/[^0-9.-]+/g, "")) || 0;
}

export default function Leads() {
  const router = useRouter();
  const { leads, availableLeads, claimLead, canClaimLead } = useLeads();
  const { session } = useAuth();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Recent");
  const [showOptionsPanel, setShowOptionsPanel] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showSortPanel, setShowSortPanel] = useState(false);
  const [highValueOnly, setHighValueOnly] = useState(false);

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leads
      .filter((lead) => {
        const matchesFilter = activeFilter === "All" || lead.status === activeFilter;
        const matchesSearch =
          !query ||
          lead.name.toLowerCase().includes(query) ||
          lead.subtitle.toLowerCase().includes(query) ||
          lead.amount.toLowerCase().includes(query);
        const matchesValue = !highValueOnly || parseAmount(lead.amount) >= 2000;
        return matchesFilter && matchesSearch && matchesValue;
      });
  }, [activeFilter, highValueOnly, leads, search]);

  const sortedLeads = useMemo(() => {
    const leadsCopy = [...filteredLeads];
    switch (sortBy) {
      case "Name A-Z":
        return leadsCopy.sort((a, b) => a.name.localeCompare(b.name));
      case "Name Z-A":
        return leadsCopy.sort((a, b) => b.name.localeCompare(a.name));
      case "Amount High-Low":
        return leadsCopy.sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount));
      case "Amount Low-High":
        return leadsCopy.sort((a, b) => parseAmount(a.amount) - parseAmount(b.amount));
      default:
        return leadsCopy.sort((a, b) => Number(b.id) - Number(a.id));
    }
  }, [filteredLeads, sortBy]);

  return (
    <>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <View style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Leads</Text>
            <Text style={styles.subtitle}>Keep your pipeline moving</Text>
          </View>
          <TouchableOpacity style={styles.headerIcon} activeOpacity={0.8}>
            <Ionicons name="filter-outline" size={22} color="#111" />
          </TouchableOpacity>
        </View>

        <View style={styles.optionRow}>
          <TouchableOpacity style={styles.optionButton} activeOpacity={0.85} onPress={() => {
            setShowOptionsPanel((prev) => !prev);
            setShowFilterPanel(false);
            setShowSortPanel(false);
          }}>
            <Ionicons name="options-outline" size={18} color="#8F00FF" />
            <Text style={styles.optionText}>Options</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionButton} activeOpacity={0.85} onPress={() => {
            setShowFilterPanel((prev) => !prev);
            setShowOptionsPanel(false);
            setShowSortPanel(false);
          }}>
            <Ionicons name="funnel-outline" size={18} color="#8F00FF" />
            <Text style={styles.optionText}>Filters</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionButton} activeOpacity={0.85} onPress={() => {
            setShowSortPanel((prev) => !prev);
            setShowOptionsPanel(false);
            setShowFilterPanel(false);
          }}>
            <Ionicons name="swap-vertical-outline" size={18} color="#8F00FF" />
            <Text style={styles.optionText}>Sort</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#8B8B8B" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search leads..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
        </View>

        {showOptionsPanel && (
          <View style={styles.panelCard}>
            <Text style={styles.panelTitle}>Options</Text>
            <TouchableOpacity
              style={styles.panelOption}
              onPress={() => {
                setHighValueOnly((prev) => !prev);
              }}
            >
              <Text style={styles.panelOptionText}>High value leads only</Text>
              <Text style={styles.panelOptionState}>{highValueOnly ? "On" : "Off"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.panelOption}
              onPress={() => {
                setActiveFilter("All");
                setSortBy("Recent");
                setHighValueOnly(false);
              }}
            >
              <Text style={styles.panelOptionText}>Reset filters</Text>
            </TouchableOpacity>
          </View>
        )}

        {showFilterPanel && (
          <View style={styles.panelCard}>
            <Text style={styles.panelTitle}>Filter by status</Text>
            <View style={styles.filterRow}>
              {FILTERS.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]}
                  onPress={() => {
                    setActiveFilter(filter);
                    setShowFilterPanel(false);
                  }}
                >
                  <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {showSortPanel && (
          <View style={styles.panelCard}>
            <Text style={styles.panelTitle}>Sort leads</Text>
            {SORT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.panelOption, sortBy === option && styles.panelOptionActive]}
                onPress={() => {
                  setSortBy(option);
                  setShowSortPanel(false);
                }}
              >
                <Text style={[styles.panelOptionText, sortBy === option && styles.panelOptionTextActive]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {sortedLeads.map((lead) => (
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
                <Text style={styles.amountText}>{lead.amount}</Text>
                <View style={[styles.statusBadge, { backgroundColor: `${lead.badgeColor}20` }]}> 
                  <Text style={[styles.statusText, { color: lead.badgeColor }]}>{lead.status}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {session?.role === "agent" && availableLeads.length > 0 && (
            <View style={styles.availableSection}>
              <Text style={styles.availableTitle}>Available to Claim</Text>
              {availableLeads.map((lead) => (
                <TouchableOpacity
                  key={lead.id}
                  style={styles.availableItem}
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
                  <TouchableOpacity
                    style={styles.claimButton}
                    disabled={!canClaimLead(lead)}
                    onPress={() => claimLead(lead.id)}
                  >
                    <Text style={styles.claimText}>{canClaimLead(lead) ? "Claim" : "Locked"}</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => router.push("/lead/add")}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    paddingTop: Platform.OS === "android" ? 30 : 60,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  title: { fontSize: 28, fontWeight: "800", color: "#111827" },
  subtitle: { marginTop: 4, fontSize: 14, color: "#6B7280" },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 50,
    marginBottom: 4,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  searchInput: { flex: 1, marginLeft: 10, color: "#111827", fontSize: 15 },
  optionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  optionButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, marginHorizontal: 4, borderRadius: 14, backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.03, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 2 },
  optionText: { marginLeft: 8, fontSize: 13, fontWeight: "700", color: "#8F00FF" },
  chipsRow: { marginTop: 6, marginBottom: 10 },
  chipsContent: { alignItems: "center", paddingRight: 16, paddingVertical: 0 },
  chip: {
    height: 36,
    minWidth: 70,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,marginBottom: 4,
  },
  chipActive: { backgroundColor: "#8F00FF" },
  chipText: { fontSize: 13, lineHeight: 18, fontWeight: "700", color: "#374151", textAlign: "center" },
  chipTextActive: { color: "#fff" },
  list: { paddingBottom: 90, paddingLeft: 2, paddingRight: 2, marginTop: 4 },
  availableSection: { marginTop: 12, marginBottom: 6 },
  availableTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 10 },
  leadItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  avatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#C7D2FE", alignItems: "center", justifyContent: "center", marginRight: 14 },
  avatarText: { fontSize: 18, fontWeight: "800", color: "#4338CA" },
  leadText: { flex: 1 },
  leadName: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 4 },
  leadSub: { fontSize: 13, color: "#6B7280" },
  rightColumn: { alignItems: "flex-end" },
  amountText: { fontSize: 15, fontWeight: "800", color: "#111827", marginBottom: 8 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: "700" },
  availableItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  claimButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "#8F00FF",
  },
  claimText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  panelCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 12,
  },
  panelOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  panelOptionActive: {
    backgroundColor: "#8F00FF10",
  },
  panelOptionText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  panelOptionTextActive: {
    color: "#8F00FF",
  },
  panelOptionState: {
    fontSize: 13,
    fontWeight: "700",
    color: "#8F00FF",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    marginBottom: 8,
  },
  filterButtonActive: {
    backgroundColor: "#8F00FF",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  filterTextActive: {
    color: "#fff",
  },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#8F00FF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 6,
  },
});
