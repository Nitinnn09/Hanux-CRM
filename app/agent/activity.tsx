import React, { useMemo, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLeads } from "../context/leads";

const FILTERS = ["All", "Assign", "Comment", "Stage"];

export default function AgentActivity() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const { notifications } = useLeads();

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notifications.filter((item) => {
      const matchesSearch =
        !query || item.title.toLowerCase().includes(query) || item.message.toLowerCase().includes(query);
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Assign" && item.icon.includes("person")) ||
        (activeFilter === "Comment" && item.icon.includes("chatbubble")) ||
        (activeFilter === "Stage" && !item.icon.includes("person") && !item.icon.includes("chatbubble"));
      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, notifications, search]);

  return (
    <View style={styles.page}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#8B8B8B" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search notifications..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.chip, activeFilter === filter && styles.chipActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text style={[styles.chipText, activeFilter === filter && styles.chipTextActive]}>{filter}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>Assignments, comments, and lead updates will appear here.</Text>
          </View>
        ) : (
          filteredNotifications.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={[styles.iconCircle, { backgroundColor: `${item.color}20` }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>{item.message}</Text>
              </View>
              <Text style={styles.itemTime}>{item.time}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF", padding: 16 },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 14, height: 50, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 2,marginTop: 20 },
  searchInput: { flex: 1, marginLeft: 10, color: "#111827", fontSize: 15 },
  filterRow: { marginBottom: 12 },
  filterContent: { gap: 10, paddingBottom: 6 },
  chip: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: "#F3F4F6",height: 40, justifyContent: "center" },
  chipActive: { backgroundColor: "#8F00FF",height: 40, justifyContent: "center" },
  chipText: { fontSize: 13, fontWeight: "700", color: "#374151" },
  chipTextActive: { color: "#fff" },
  content: { paddingBottom: 120 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 14, elevation: 3 },
  iconCircle: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 14 },
  itemText: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  itemSubtitle: { marginTop: 4, fontSize: 13, color: "#6B7280" },
  itemTime: { fontSize: 12, color: "#6B7280", fontWeight: "700" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 6 },
  emptyText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
});

