/**
 * ============================================================================
 * TABLE OF CONTENTS - push.tsx
 * ============================================================================
 * 1.1 Imports
 * 1.2 Export Default Function
 *     2.1 State
 *     2.2 Function
 *     2.3 Main Render
 * 1.3 Stylesheet
 * ============================================================================
 */

// --- 1.1 Imports ---
import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS, RADIUS } from "../constants/theme";
import { registerForPushNotificationsAsync } from "../lib/notificationService";
import { sendPush } from "../lib/sendPush";
import { getAllProducts } from "../services/productService";
import { Product } from "../types/product";

// --- 1.2 Export Default Function ---
export default function PushScreen() {
    // --- 2.1 State ---
    const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    // Barang contoh yang dipakai sebagai isi push dan tujuan perutean
    const [sample, setSample] = useState<Product | null>(null);

    // --- 2.2 Function ---
    useEffect(() => {
        getAllProducts()
            .then((data) => setSample(data[0] ?? null))
            .catch(() => setSample(null));
    }, []);

    const handleRegister = async () => {
        setLoading(true);
        try {
            const token = await registerForPushNotificationsAsync();
            setExpoPushToken(token);
        } catch (err) {
            Alert.alert("Gagal Mendaftar", err instanceof Error ? err.message : "Terjadi kesalahan.");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async () => {
        if (!expoPushToken) return;
        await Clipboard.setStringAsync(expoPushToken);
        Alert.alert("Tersalin", "Token disalin. Tempel di https://expo.dev/notifications");
    };

    // Simulasi: "pembeli menanyakan barangmu" dikirim lewat Expo Push API ke perangkat ini
    const handleSendToSelf = async () => {
        if (!expoPushToken) {
            Alert.alert("Belum ada token", "Daftarkan perangkat dulu.");
            return;
        }
        if (!sample) {
            Alert.alert("Belum ada barang", "Tambahkan barang dulu agar notifikasi punya tujuan.");
            return;
        }
        try {
            await sendPush(
                expoPushToken,
                "Barangmu diminati!",
                `Ada pembeli yang menanyakan "${sample.name}".`,
                { screen: `/produk/${sample.id}` }
            );
        } catch (err) {
            Alert.alert("Gagal Mengirim", err instanceof Error ? err.message : "Terjadi kesalahan.");
        }
    };

    // --- 2.3 Main Render ---
    return (
        <ScrollView style={s.screen} contentContainerStyle={s.container}>
            <Text style={s.title}>Push Notification</Text>
            <Text style={s.subtitle}>
                Fitur push notification remote bersifat tambahan (opsional). Fitur ini membutuhkan build APK
                (bukan Expo Go) pada perangkat fisik dan kredensial FCM V1 di EAS (lihat README.md).
            </Text>

            <Pressable style={s.button} onPress={handleRegister} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>Daftarkan Perangkat</Text>}
            </Pressable>

            {/* Tampil hanya setelah token berhasil diambil (bukan null) */}
            {expoPushToken ? (
                <View style={s.card}>
                    <Text style={s.label}>ExponentPushToken:</Text>
                    <Text selectable style={s.token}>{expoPushToken}</Text>
                    <Pressable style={s.button} onPress={handleCopy}>
                        <Text style={s.buttonText}>Salin Token</Text>
                    </Pressable>
                    <Pressable style={[s.button, s.green]} onPress={handleSendToSelf}>
                        <Text style={s.buttonText}>Kirim Push: Barangmu Diminati</Text>
                    </Pressable>
                </View>
            ) : (
                <Text style={s.hint}>Token belum diambil.</Text>
            )}

            {/* Data siap tempel untuk pengujian manual di expo.dev/notifications */}
            {sample && (
                <View style={s.card}>
                    <Text style={s.label}>Data (JSON) untuk expo.dev/notifications:</Text>
                    <Text selectable style={s.token}>{`{"screen":"/produk/${sample.id}"}`}</Text>
                </View>
            )}
        </ScrollView>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    container: { padding: 16, gap: 12 },
    title: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.textPrimary },
    subtitle: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textMuted, lineHeight: 20 },
    card: {
        gap: 8,
        padding: 16,
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        elevation: 3,
        shadowColor: "#000",
    },
    label: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.textPrimary },
    token: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textSecondary },
    hint: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: 13 },
    button: { backgroundColor: COLORS.primary, padding: 12, borderRadius: RADIUS.md, alignItems: "center" },
    green: { backgroundColor: COLORS.success },
    buttonText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 14 },
});