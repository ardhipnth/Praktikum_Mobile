import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import "../lib/notificationHandler";
import { supabase } from "../lib/supabase";
import { useNotificationRouting } from "../lib/useNotificationRouting";

function RootNavigator() {
  const { user, loading, isAdmin } = useAuth();
  const segments = useSegments();

  // Perutean notifikasi hanya aktif setelah sesi dimuat dan user sudah login.
  // Harus dipanggil sebelum "return" kondisional di bawah (aturan hooks).
  useNotificationRouting(!loading && !!user);

  useEffect(() => {
    if (loading) {
      return;
    }
    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const handleLogout = () => {
    Alert.alert("Keluar", "Yakin ingin keluar dari akun?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
        },
      },
    ]);
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#2563eb" },
        headerTintColor: "white",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen
        name="index"
        options={{
          title: "Kampus Market",
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <Pressable onPress={() => router.push("/local")} hitSlop={8}>
                <Ionicons name="notifications-outline" size={24} color="white" />
              </Pressable>
              {isAdmin && (
                <Pressable onPress={() => router.push("/admin")} hitSlop={8}>
                  <Ionicons name="shield-checkmark-outline" size={24} color="white" />
                </Pressable>
              )}
              <Pressable onPress={handleLogout} hitSlop={8}>
                <Ionicons name="log-out-outline" size={24} color="white" />
              </Pressable>
            </View>
          ),
        }}
      />
      <Stack.Screen name="jual" options={{ title: "Jual Barang" }} />
      <Stack.Screen name="produk/[id]" options={{ title: "Detail Barang" }} />
      <Stack.Screen name="kelola/[id]" options={{ title: "Kelola Barang" }} />
      <Stack.Screen name="favorit" options={{ title: "Favorit" }} />
      <Stack.Screen name="admin" options={{ title: "Admin" }} />
      <Stack.Screen name="tentang" options={{ title: "Tentang Aplikasi" }} />
      <Stack.Screen name="local" options={{ title: "Notifikasi" }} />
      <Stack.Screen name="push" options={{ title: "Push Notification" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
