import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { useLeads } from "../context/leads";

export default function Activities() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { leads, canAccessLead } = useLeads();
  const lead = leads.find((item) => item.id === (params.id as string));

  if (!lead || !canAccessLead(lead)) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.page}>
          <Text style={styles.emptyText}>You do not have access to this lead.</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.page}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>{"<-"}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Activities</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {lead.activities.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptyText}>Every status change, claim, or note will appear here.</Text>
            </View>
          ) : (
            lead.activities.map((activity) => (
              <View key={activity.id} style={styles.card}>
                <Text style={styles.activityTitle}>{activity.title}</Text>
                <Text style={styles.activitySubtitle}>{activity.subtitle}</Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF" },
  headerRow: { flexDirection: "row", alignItems: "center", padding: 16 },
  backButton: { padding: 10, borderRadius: 12, backgroundColor: "#fff", marginRight: 12 },
  backText: { fontSize: 18 },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#111827" },
  content: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: "#fff", borderRadius: 24, padding: 18, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 3 },
  activityTitle: { fontSize: 15, fontWeight: "800", color: "#111827", marginBottom: 8 },
  activitySubtitle: { fontSize: 14, color: "#4B5563", marginBottom: 10 },
  activityTime: { fontSize: 12, color: "#6B7280" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, marginBottom: 12, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 6 },
  emptyText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
});

