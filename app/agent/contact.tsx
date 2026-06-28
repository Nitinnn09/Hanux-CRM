import React, { useMemo, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLeads } from "../context/leads";

export default function AgentContacts() {
  const [search, setSearch] = useState("");
  const { contacts } = useLeads();

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return contacts.filter((contact) =>
      [contact.name, contact.email, contact.phone].some((text) => text.toLowerCase().includes(query))
    );
  }, [contacts, search]);

  return (
    <View style={styles.page}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#8B8B8B" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search assigned contacts..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filteredContacts.map((contact) => (
          <TouchableOpacity key={contact.id} style={styles.card} activeOpacity={0.85}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{contact.name.charAt(0)}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{contact.name}</Text>
              <Text style={styles.email}>{contact.email}</Text>
            </View>
            <Text style={styles.phone}>{contact.phone}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8FAFF", padding: 16
   },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 14, height: 50, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 2,marginTop: 20 },
  searchInput: { flex: 1, marginLeft: 10, color: "#111827", fontSize: 15 },
  list: { paddingBottom: 120, paddingLeft: 2, paddingRight: 2, marginTop: 4 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 14, elevation: 3 },
  avatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#C7D2FE", alignItems: "center", justifyContent: "center", marginRight: 14 },
  avatarText: { fontSize: 18, fontWeight: "800", color: "#4338CA" },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "800", color: "#111827" },
  email: { marginTop: 4, fontSize: 13, color: "#6B7280" },
  phone: { fontSize: 13, fontWeight: "700", color: "#111827" },
});

