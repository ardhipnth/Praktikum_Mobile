/**
 * ============================================================================
 * TABLE OF CONTENTS - local.tsx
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
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { getAllProducts } from "../services/productService";
import { Product } from "../types/product";

// --- 1.2 Export Default Function ---
export default function LocalNotificationScreen() {
    // --- 2.1 State ---
    const [items, setItems] = useState<Product[]>([]);
    // Peta: id barang -> notificationId pengingatnya. Dipakai untuk membatalkan pengingat barang tertentu.
    const [reminders, setReminders] = useState<Record<string, string>>({});
    // ID ringkasan harian; null jika belum aktif
    const [digestId, setDigestId] = useState<string | null>(null);

    // --- 2.2 Function ---
    useEffect(() => {
        getAllProducts()
            .then(setItems)
            .catch((err) => Alert.alert("Gagal memuat barang", err instanceof Error ? err.message : String(err)));
    }, []);

    // Tanpa izin dari user, OS memblokir semua notifikasi
    const ensurePermission = async (): Promise<boolean> => {
        const current = await Notifications.getPermissionsAsync();
        let finalStatus = current.status;
        if (finalStatus !== "granted") {
            const asked = await Notifications.requestPermissionsAsync();
            finalStatus = asked.status;
        }
        if (finalStatus !== "granted") {
            Alert.alert("Izin Ditolak", "Aktifkan izin notifikasi di pengaturan perangkat.");
            return false;
        }
        return true;
    };

    // trigger: null -> muncul SEKARANG
    const sendInstant = async () => {
        if (!(await ensurePermission())) return;
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Kampus Market",
                body: "Notifikasi lokal aktif. Ketuk untuk kembali ke beranda.",
                data: { screen: "/" },
            },
            trigger: null,
        });
    };

    // TIME_INTERVAL: pengingat barang. 10 detik agar mudah didemokan; ganti ke 3600 untuk 1 jam.
    const remindItem = async (item: Product) => {
        if (!(await ensurePermission())) return;
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title: `Pengingat: ${item.name}`,
                body: "Barang ini masih tersedia. Cek sebelum diambil orang lain!",
                data: { screen: `/produk/${item.id}` }, // dibaca saat notifikasi diketuk
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: 10,
            },
        });
        // Simpan ID (seperti nomor resi) agar pengingat BARANG INI bisa dibatalkan
        setReminders((prev) => ({ ...prev, [item.id]: id }));
    };

    // Batalkan hanya pengingat milik satu barang, bukan semuanya
    const cancelReminder = async (item: Product) => {
        const id = reminders[item.id];
        if (!id) return;
        await Notifications.cancelScheduledNotificationAsync(id);
        setReminders((prev) => {
            const next = { ...prev };
            delete next[item.id];
            return next;
        });
    };

    // DAILY: berulang setiap hari pukul 08:00
    const toggleDigest = async () => {
        if (digestId) {
            await Notifications.cancelScheduledNotificationAsync(digestId);
            setDigestId(null);
            return;
        }
        if (!(await ensurePermission())) return;
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title: "Kampus Market",
                body: "Ada barang baru hari ini. Yuk cek!",
                data: { screen: "/" },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: 8,
                minute: 0,
            },
        });
        setDigestId(id);
    };

    // --- 2.3 Main Render ---
    return (
        <View style={s.container}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={
                    <View style={s.header}>
                        <Text style={s.title}>Notifikasi</Text>
                        <Pressable style={s.button} onPress={sendInstant}>
                            <Text style={s.buttonText}>Tes Notifikasi Instan</Text>
                        </Pressable>
                        <Pressable style={[s.button, digestId ? s.danger : s.green]} onPress={toggleDigest}>
                            <Text style={s.buttonText}>
                                {digestId ? "Matikan Ringkasan Harian" : "Aktifkan Ringkasan Harian 08:00"}
                            </Text>
                        </Pressable>
                        <Pressable style={[s.button, s.dark]} onPress={() => router.push("/push")}>
                            <Text style={s.buttonText}>Daftar Push Notification</Text>
                        </Pressable>
                        <Text style={s.section}>Ingatkan saya tentang barang:</Text>
                    </View>
                }
                ListEmptyComponent={<Text style={s.hint}>Belum ada barang.</Text>}
                renderItem={({ item }) => (
                    <View style={s.row}>
                        <Text style={s.itemName}>{item.name}</Text>
                        {reminders[item.id] ? (
                            <Pressable style={[s.small, s.danger]} onPress={() => cancelReminder(item)}>
                                <Text style={s.buttonText}>Batalkan</Text>
                            </Pressable>
                        ) : (
                            <Pressable style={s.small} onPress={() => remindItem(item)}>
                                <Text style={s.buttonText}>Ingatkan</Text>
                            </Pressable>
                        )}
                    </View>
                )}
            />
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    header: { gap: 10, marginBottom: 8 },
    title: { fontSize: 22, fontWeight: "bold" },
    section: { fontSize: 15, fontWeight: "bold", marginTop: 8 },
    hint: { color: "#64748b" },
    row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#e2e8f0" },
    itemName: { flex: 1, marginRight: 10, fontSize: 14 },
    button: { backgroundColor: "#2563eb", padding: 12, borderRadius: 8, alignItems: "center" },
    small: { backgroundColor: "#2563eb", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
    green: { backgroundColor: "#0f766e" },
    dark: { backgroundColor: "#334155" },
    danger: { backgroundColor: "#dc2626" },
    buttonText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
});