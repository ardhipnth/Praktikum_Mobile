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
        <ScrollView contentContainerStyle={s.container}>
            <Text style={s.title}>Push Notification</Text>

            <Pressable style={s.button} onPress={handleRegister} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>Daftarkan Perangkat</Text>}
            </Pressable>

            {/* Tampil hanya setelah token berhasil diambil (bukan null) */}
            {expoPushToken ? (
                <View style={s.box}>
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
                <View style={s.box}>
                    <Text style={s.label}>Data (JSON) untuk expo.dev/notifications:</Text>
                    <Text selectable style={s.token}>{`{"screen":"/produk/${sample.id}"}`}</Text>
                </View>
            )}
        </ScrollView>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    container: { padding: 20, gap: 12 },
    title: { fontSize: 22, fontWeight: "bold" },
    box: { gap: 10, padding: 12, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10 },
    label: { fontSize: 13, fontWeight: "bold" },
    token: { fontSize: 12, color: "#334155" },
    hint: { color: "#64748b" },
    button: { backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center" },
    green: { backgroundColor: "#0f766e" },
    buttonText: { color: "#fff", fontWeight: "bold" },
});