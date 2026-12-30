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
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { COLORS } from "../constants/theme";
import { ensurePermission } from "../lib/notificationService";
import { getAllProducts } from "../services/productService";
import {
    getDigestId,
    getReminders,
    removeReminder,
    saveReminder,
    setDigestId,
} from "../services/reminderService";
import { Product } from "../types/product";

// --- 1.2 Export Default Function ---
export default function LocalNotificationScreen() {
    // --- 2.1 State ---
    const [items, setItems] = useState<Product[]>([]);
    // Peta: id barang -> notificationId pengingatnya. Dipakai untuk membatalkan pengingat barang tertentu.
    const [reminders, setReminders] = useState<Record<string, string>>({});
    // ID ringkasan harian; null jika belum aktif
    const [digestId, setDigestIdState] = useState<string | null>(null);
    // Bagian Mode demo terlipat secara default
    const [demoOpen, setDemoOpen] = useState<boolean>(false);

    // --- 2.2 Function ---
    useEffect(() => {
        getAllProducts()
            .then(setItems)
            .catch((err) => Alert.alert("Gagal memuat barang", err instanceof Error ? err.message : String(err)));

        getReminders().then(setReminders);
        getDigestId().then(setDigestIdState);
    }, []);

    // Membuat channel Android 'default' sebelum meminta izin notifikasi
    const checkPermission = async (): Promise<boolean> => {
        const granted = await ensurePermission();
        if (!granted) {
            Alert.alert("Izin Ditolak", "Aktifkan izin notifikasi di pengaturan perangkat.");
            return false;
        }
        return true;
    };

    // trigger: null -> muncul SEKARANG (untuk Mode demo)
    const sendInstant = async () => {
        if (!(await checkPermission())) return;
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
        if (!(await checkPermission())) return;
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title: `Pengingat: ${item.name}`,
                body: "Barang ini masih tersedia. Cek sebelum diambil orang lain!",
                data: { screen: `/produk/${item.id}` },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: 10,
            },
        });
        await saveReminder(item.id, id);
        setReminders((prev) => ({ ...prev, [item.id]: id }));
    };

    // Batalkan hanya pengingat milik satu barang dan hapus dari AsyncStorage
    const cancelReminder = async (item: Product) => {
        const id = reminders[item.id];
        if (!id) return;
        await Notifications.cancelScheduledNotificationAsync(id);
        await removeReminder(item.id);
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
            await setDigestId(null);
            setDigestIdState(null);
            return;
        }
        if (!(await checkPermission())) return;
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
        await setDigestId(id);
        setDigestIdState(id);
    };

    // --- 2.3 Main Render ---
    return (
        <View style={s.container}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.listContent}
                ListHeaderComponent={
                    <View style={s.header}>
                        <Text style={s.title}>Pengaturan Notifikasi</Text>
                        <Text style={s.subtitle}>
                            Atur ringkasan harian dan pengingat barang agar tidak terlewat.
                        </Text>

                        <View style={s.card}>
                            <View style={s.switchRow}>
                                <View style={s.switchInfo}>
                                    <Text style={s.cardTitle}>Ringkasan Harian (08:00)</Text>
                                    <Text style={s.cardDesc}>
                                        Kirim pengingat setiap pagi pukul 08:00 untuk melihat barang terbaru.
                                    </Text>
                                </View>
                                <Switch
                                    value={!!digestId}
                                    onValueChange={toggleDigest}
                                    trackColor={{ false: "#cbd5e1", true: "#93c5fd" }}
                                    thumbColor={digestId ? COLORS.primary : "#f8fafc"}
                                />
                            </View>
                        </View>

                        <Text style={s.section}>Pengingat Barang</Text>
                    </View>
                }
                ListEmptyComponent={<Text style={s.hint}>Belum ada barang tersedia.</Text>}
                renderItem={({ item }) => {
                    const active = Boolean(reminders[item.id]);
                    return (
                        <View style={s.itemCard}>
                            <View style={s.itemInfo}>
                                <Text style={s.itemName} numberOfLines={1}>
                                    {item.name}
                                </Text>
                                <Text style={s.itemMeta}>
                                    {active ? "Pengingat aktif" : `Penjual: ${item.seller}`}
                                </Text>
                            </View>
                            {active ? (
                                <Pressable style={[s.smallButton, s.danger]} onPress={() => cancelReminder(item)}>
                                    <Text style={s.buttonText}>Batalkan</Text>
                                </Pressable>
                            ) : (
                                <Pressable style={s.smallButton} onPress={() => remindItem(item)}>
                                    <Text style={s.buttonText}>Ingatkan</Text>
                                </Pressable>
                            )}
                        </View>
                    );
                }}
                ListFooterComponent={
                    <View style={s.demoCard}>
                        <Pressable style={s.demoHeader} onPress={() => setDemoOpen((prev) => !prev)}>
                            <Text style={s.demoTitle}>Mode demo</Text>
                            <Ionicons
                                name={demoOpen ? "chevron-up" : "chevron-down"}
                                size={20}
                                color="#0f172a"
                            />
                        </Pressable>

                        {demoOpen && (
                            <View style={s.demoBody}>
                                <Text style={s.cardDesc}>
                                    Alat bantu pengujian notifikasi lokal instan dan token push perangkat.
                                </Text>
                                <Pressable style={s.button} onPress={sendInstant}>
                                    <Text style={s.buttonText}>Tes Notifikasi Instan</Text>
                                </Pressable>
                                <Pressable style={[s.button, s.dark]} onPress={() => router.push("/push")}>
                                    <Text style={s.buttonText}>Token &amp; Uji Push Notification</Text>
                                </Pressable>
                            </View>
                        )}
                    </View>
                }
            />
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f1f5f9" },
    listContent: { padding: 16, paddingBottom: 28 },
    header: { marginBottom: 12 },
    title: { fontSize: 24, fontWeight: "bold", color: "#0f172a", marginBottom: 4 },
    subtitle: { fontSize: 14, color: "#64748b", marginBottom: 12 },
    card: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 3,
        shadowColor: "#000",
    },
    switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    switchInfo: { flex: 1 },
    cardTitle: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginBottom: 4 },
    cardDesc: { fontSize: 13, color: "#64748b", lineHeight: 18 },
    section: { fontSize: 16, fontWeight: "bold", color: "#0f172a" },
    hint: { color: "#64748b", fontSize: 14, marginBottom: 12 },
    itemCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "white",
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        elevation: 3,
        shadowColor: "#000",
    },
    itemInfo: { flex: 1, marginRight: 12 },
    itemName: { fontSize: 15, fontWeight: "bold", color: "#0f172a" },
    itemMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
    smallButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
    },
    demoCard: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        marginTop: 8,
        elevation: 3,
        shadowColor: "#000",
    },
    demoHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    demoTitle: { fontSize: 15, fontWeight: "bold", color: "#0f172a" },
    demoBody: { marginTop: 12, gap: 10 },
    button: { backgroundColor: COLORS.primary, padding: 12, borderRadius: 10, alignItems: "center" },
    dark: { backgroundColor: "#334155" },
    danger: { backgroundColor: "#dc2626" },
    buttonText: { color: "white", fontWeight: "bold", fontSize: 13 },
});
