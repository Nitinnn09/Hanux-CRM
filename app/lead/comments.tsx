import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { useLeads } from "../context/leads";

export default function Comments() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { leads, addComment, canAccessLead } = useLeads();
  const [commentText, setCommentText] = useState("");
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
          <Text style={styles.headerTitle}>Comments</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {lead.comments.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No comments yet</Text>
              <Text style={styles.emptyText}>Add the first note for this lead.</Text>
            </View>
          ) : (
            lead.comments.map((comment) => (
              <View key={comment.id} style={styles.commentCard}>
                <Text style={styles.commentAuthor}>{comment.author}</Text>
                <Text style={styles.commentText}>{comment.text}</Text>
                <Text style={styles.commentTime}>{comment.time}</Text>
              </View>
            ))
          )}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Write a comment..."
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => {
                if (!commentText.trim()) {
                  Alert.alert("Add comment", "Please enter a comment before sending.");
                  return;
                }
                if (!addComment(lead.id, commentText)) {
                  Alert.alert("Not allowed", "You can only comment on your own or assigned leads.");
                  return;
                }
                setCommentText("");
              }}
            >
              <Text style={styles.sendText}>Send</Text>
            </TouchableOpacity>
          </View>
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
  commentCard: { backgroundColor: "#fff", borderRadius: 24, padding: 18, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 3 },
  commentAuthor: { fontSize: 14, fontWeight: "800", color: "#111827", marginBottom: 8 },
  commentText: { fontSize: 14, color: "#4B5563", lineHeight: 20 },
  commentTime: { marginTop: 12, fontSize: 12, color: "#6B7280" },
  inputRow: { flexDirection: "row", alignItems: "center", marginTop: 16 },
  input: { flex: 1, backgroundColor: "#fff", borderRadius: 18, padding: 14, marginRight: 10, shadowColor: "#000", shadowOpacity: 0.04, shadowOffset: { width: 0, height: 6 }, shadowRadius: 12, elevation: 2 },
  sendButton: { backgroundColor: "#8F00FF", borderRadius: 18, paddingVertical: 14, paddingHorizontal: 18 },
  sendText: { color: "#fff", fontWeight: "700" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, marginBottom: 12, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 6 },
  emptyText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
});

