import React, { useMemo, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLeads } from "../context/leads";
import { useAuth } from "../context/auth";

const FILTERS = ["All", "Assign", "Comment", "Stage"];

export default function Activity() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const { notifications } = useLeads();
  const { session } = useAuth();

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notifications.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query);
      const matchesFilter =
        activeFilter === "All" ||
        item.icon.includes("person") && activeFilter === "Assign" ||
        item.icon.includes("chatbubble") && activeFilter === "Comment" ||
        activeFilter === "Stage";
      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, notifications, search]);

  return (
    <View style={styles.page}>
      <View style={styles.fixedHeader}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.subtitle}>
              {session?.role === "agent" ? "Your lead alerts" : "Manager alerts and updates"}
            </Text>
          </View>
          <TouchableOpacity style={styles.headerIcon} activeOpacity={0.8}>
            <Ionicons name="notifications-outline" size={22} color="#111" />
          </TouchableOpacity>
        </View>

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

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow} contentContainerStyle={styles.chipsContent}>
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setActiveFilter(filter)}
              activeOpacity={0.85}
              style={[styles.chip, activeFilter === filter && styles.chipActive]}
            >
              <Text style={[styles.chipText, activeFilter === filter && styles.chipTextActive]}>{filter}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>Lead claims, comments, and assignments will appear here.</Text>
          </View>
        ) : (
          filteredNotifications.map((item) => (
            <View key={item.id} style={styles.itemCard}>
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
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  fixedHeader: { padding: 16, backgroundColor: "#F8FAFF" },
  scrollArea: { flex: 1, backgroundColor: "#F8FAFF" },
  content: { padding: 16, paddingBottom: 120 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  title: { fontSize: 28, fontWeight: "800", color: "#111827", marginTop: 10 },
  subtitle: { marginTop: 4, fontSize: 14, color: "#6B7280" },
  headerIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.08, shadowOffset: { width: 0, height: 4 }, shadowRadius: 12, elevation: 3 },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 14, height: 50, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 2 },
  searchInput: { flex: 1, marginLeft: 10, color: "#111827", fontSize: 15 },
  chipsRow: { marginBottom: 16, minHeight: 40 },
  chipsContent: { flexDirection: "row", alignItems: "center", paddingLeft: 4, paddingRight: 16 },
  chip: { minHeight: 36, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: "#F3F4F6", marginRight: 10, justifyContent: "center", alignItems: "center" },
  chipActive: { backgroundColor: "#8F00FF" },
  chipText: { fontSize: 13, lineHeight: 18, fontWeight: "700", color: "#374151" },
  chipTextActive: { color: "#fff" },
  itemCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 14, elevation: 3 },
  iconCircle: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 14 },
  itemText: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  itemSubtitle: { marginTop: 4, fontSize: 13, color: "#6B7280" },
  itemTime: { fontSize: 12, color: "#6B7280", fontWeight: "700" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 6 },
  emptyText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
});

