import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Redirect } from "expo-router";
import { useAuth } from "../context/auth";

function renderTabIcon(name: React.ComponentProps<typeof Ionicons>['name'], focused: boolean) {
  return (
    <View
      style={{
        width: 60,
        height: 34,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: focused ? "#8F00FF" : "transparent",
      }}
    >
      <Ionicons name={name} size={20} color={focused ? "#fff" : "#6b7280"} />
    </View>
  );
}

export default function TabLayout() {
  const { isReady, session } = useAuth();

  if (!isReady) {
    return null;
  }

  if (!session?.isAuthenticated) {
    return <Redirect href="/login" />;
  }

  if (session.role === "agent") {
    return <Redirect href="/agent/dashboard" />;
  }

  return (
    <>
      <StatusBar style="dark" translucent backgroundColor="#F8FAFF" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#8F00FF",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: {
            backgroundColor: "#fff",
            borderTopWidth: 0,
            elevation: 10,
            shadowColor: "#000",
            shadowOpacity: 0.08,
            shadowOffset: { width: 0, height: -6 },
            shadowRadius: 14,
            paddingTop: 5,
            paddingBottom: 8,
            height: 65,
          },
          tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            tabBarLabel: "Dashboard",
            tabBarIcon: ({ focused }) => renderTabIcon("home-outline", focused),
          }}
        />
        <Tabs.Screen
          name="leads"
          options={{
            tabBarLabel: "Leads",
            tabBarIcon: ({ focused }) => renderTabIcon("clipboard-outline", focused),
          }}
        />
        <Tabs.Screen
          name="contact"
          options={{
            tabBarLabel: "Contacts",
            tabBarIcon: ({ focused }) => renderTabIcon("people-outline", focused),
          }}
        />
        <Tabs.Screen
          name="activity"
          options={{
            tabBarLabel: "Activity",
            tabBarIcon: ({ focused }) => renderTabIcon("pulse-outline", focused),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarLabel: "Profile",
            tabBarIcon: ({ focused }) => renderTabIcon("person-outline", focused),
          }}
        />
      </Tabs>
    </>
  );
}
