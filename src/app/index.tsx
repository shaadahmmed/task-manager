import { useTaskStore } from "@/store/taskStore";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, StatusBar, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FEATURES: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  text: string;
}[] = [
  { icon: "grid-outline", text: "Kanban board view with columns" },
  { icon: "list-outline", text: "List view sorted by deadline" },
  { icon: "color-palette-outline", text: "Deadline-aware color coding" },
  { icon: "chatbubble-outline", text: "Comments & activity log" },
];

export default function LoginScreen() {
  const [name, setName] = useState("");
  const setCurrentUser = useTaskStore((s) => s.setCurrentUser);

  const handleLogin = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCurrentUser(trimmed);
    router.replace("/(main)/boards");
  };

  const isReady = name.trim().length > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <View
        style={{ flex: 1, justifyContent: "center", paddingHorizontal: 32 }}
      >
        {/* Logo */}
        <View style={{ alignItems: "center", marginBottom: 52 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 26,
              backgroundColor: "#6366f1",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              shadowColor: "#6366f1",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.35,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <Ionicons name="checkmark-sharp" size={48} color="#fff" />
          </View>
          <Text
            style={{
              fontSize: 34,
              fontWeight: "900",
              color: "#111827",
              letterSpacing: -1,
            }}
          >
            TaskFlow
          </Text>
          <Text style={{ fontSize: 15, color: "#9ca3af", marginTop: 6 }}>
            Visual task management
          </Text>
        </View>

        {/* Form */}
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 8,
          }}
        >
          Your name
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Enter your name to continue"
          placeholderTextColor="#9ca3af"
          style={{
            borderWidth: 1.5,
            borderColor: isReady ? "#6366f1" : "#e5e7eb",
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            color: "#111827",
            backgroundColor: "#fff",
            marginBottom: 16,
          }}
          returnKeyType="go"
          onSubmitEditing={handleLogin}
          autoFocus
          autoCapitalize="words"
        />

        <Pressable
          onPress={handleLogin}
          disabled={!isReady}
          style={{
            backgroundColor: isReady ? "#6366f1" : "#e5e7eb",
            paddingVertical: 16,
            borderRadius: 14,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
            shadowColor: isReady ? "#6366f1" : "transparent",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: isReady ? 4 : 0,
          }}
        >
          <Text
            style={{
              color: isReady ? "#fff" : "#9ca3af",
              fontWeight: "800",
              fontSize: 16,
            }}
          >
            Get Started
          </Text>
          <Ionicons
            name="arrow-forward"
            size={18}
            color={isReady ? "#fff" : "#9ca3af"}
          />
        </Pressable>

        {/* Feature hints */}
        <View style={{ marginTop: 40, gap: 12 }}>
          {FEATURES.map(({ icon, text }) => (
            <View
              key={text}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: "#eef2ff",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={icon} size={16} color="#6366f1" />
              </View>
              <Text style={{ fontSize: 13, color: "#6b7280" }}>{text}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
