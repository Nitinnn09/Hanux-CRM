import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useLeads } from "../context/leads";
import { useAuth } from "../context/auth";

const FUNNEL_COLORS = {
  New: "#2563EB",
  Contacted: "#22C55E",
  Qualified: "#0EA5E9",
  Proposal: "#14B8A6",
  Won: "#8B5CF6",
  Lost: "#DC2626",
};

export default function Dashboard() {
  const router = useRouter();
  const { leads, availableLeads } = useLeads();
  const { session } = useAuth();
  const activityRoute = session?.role === "agent" ? "/agent/activity" : "/activity";
  const leadsRoute = session?.role === "agent" ? "/agent/leads" : "/leads";

  const stats = useMemo(() => {
    const total = leads.length;
    const won = leads.filter((lead) => lead.status === "Won").length;
    const lost = leads.filter((lead) => lead.status === "Lost").length;
    const conversion = total > 0 ? Math.round((won / total) * 1000) / 10 : 0;

    return [
      { label: "Total Leads", value: total.toString(), color: "#1D4ED8" },
      { label: "Won Leads", value: won.toString(), color: "#047857" },
      { label: "Lost Leads", value: lost.toString(), color: "#DC2626" },
      { label: "Conversion Rate", value: `${conversion}%`, color: "#B45309" },
    ];
  }, [leads]);

  const funnelSteps = useMemo(() => {
    const steps = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"] as const;
    return steps.map((label) => ({
      label,
      count: leads.filter((lead) => lead.status === label).length.toString(),
      color: FUNNEL_COLORS[label],
    }));
  }, [leads]);

  const recentLeads = useMemo(() => {
    return leads.slice(0, 4);
  }, [leads]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Hi, {session?.displayName || "Agent"}</Text>
          <Text style={styles.subTitle}>
            {session?.role === "agent" ? "Your performance overview" : "Good morning!"}
          </Text>
        </View>
        <TouchableOpacity style={styles.notificationButton} activeOpacity={0.8} onPress={() => router.push(activityRoute)}>
          <Ionicons name="notifications-outline" size={24} color="#111" />
        </TouchableOpacity>
      </View>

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
          <Text style={styles.sectionTitle}>Pipeline Overview</Text>
          <TouchableOpacity activeOpacity={0.8}>
            <Text style={styles.viewAll}>View all</Text>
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

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Leads</Text>
          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push(leadsRoute)}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        {recentLeads.map((lead) => (
          <TouchableOpacity key={lead.id} style={styles.leadRow} activeOpacity={0.85} onPress={() => router.push(`/lead/${lead.id}`)}>
            <View style={styles.leadAvatar}>
              <Text style={styles.leadAvatarText}>{lead.name.charAt(0)}</Text>
            </View>
            <View style={styles.leadInfo}>
              <Text style={styles.leadName}>{lead.name}</Text>
              <Text style={styles.leadSubtitle}>{lead.subtitle}</Text>
            </View>
            <View style={[styles.leadStatus, { backgroundColor: `${lead.badgeColor}20` }]}> 
              <Text style={[styles.leadStatusText, { color: lead.badgeColor }]}>{lead.status}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {session?.role === "agent" && availableLeads.length > 0 && (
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
                <Text style={styles.leadSubtitle}>Tap to review before claiming</Text>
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
  page: {
    flex: 1,
    backgroundColor: "#F8FAFF",
  },
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
    marginTop: 6,
  },
  subTitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#6B7280",
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 3,
  },
  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
  },
  statChange: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: "700",
  },
  section: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  viewAll: {
    fontSize: 13,
    fontWeight: "700",
    color: "#8B5CF6",
  },
  funnelCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18,
    elevation: 4,
  },
  funnelRow: {
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  funnelLabel: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  funnelCount: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  leadRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 3,
  },
  leadAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#C7D2FE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  leadAvatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#4338CA",
  },
  leadInfo: {
    flex: 1,
  },
  leadName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  leadSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  leadStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  leadStatusText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
