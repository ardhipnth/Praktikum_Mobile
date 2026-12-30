import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { router, Stack, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { COLORS, FONTS } from "../constants/theme";
import { AuthProvider, useAuth } from "../context/AuthContext";
import "../lib/notificationHandler";
import { useNotificationRouting } from "../lib/useNotificationRouting";

function RootNavigator() {
    const { user, loading } = useAuth();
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
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.background }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: COLORS.primary },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontFamily: FONTS.bold },
            }}
        >
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="favorit" options={{ headerShown: false }} />
            <Stack.Screen name="barang-saya" options={{ headerShown: false }} />
            <Stack.Screen name="akun" options={{ headerShown: false }} />
            <Stack.Screen name="jual" options={{ title: "Jual Barang" }} />
            <Stack.Screen name="produk/[id]" options={{ title: "Detail Barang" }} />
            <Stack.Screen name="kelola/[id]" options={{ title: "Kelola Barang" }} />
            <Stack.Screen name="tips-cod" options={{ title: "Tips COD Aman" }} />
            <Stack.Screen name="admin" options={{ title: "Admin" }} />
            <Stack.Screen name="tentang" options={{ title: "Tentang Aplikasi" }} />
            <Stack.Screen name="local" options={{ title: "Notifikasi" }} />
            <Stack.Screen name="push" options={{ title: "Push Notification" }} />
        </Stack>
    );
}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        PlusJakartaSans_400Regular,
        PlusJakartaSans_500Medium,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
        PlusJakartaSans_800ExtraBold,
    });

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.background }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <AuthProvider>
            <RootNavigator />
        </AuthProvider>
    );
}
