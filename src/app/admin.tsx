import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { deleteListing, getListings, setListingStatus } from "../services/listingService";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";

const getRowId = (productId: string) => productId.replace(/^db-/, "");

export default function Admin() {
    const { isAdmin, loading: authLoading } = useAuth();
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!authLoading && !isAdmin) {
            router.replace("/");
        }
    }, [authLoading, isAdmin]);

    const loadListings = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getListings();
            setItems(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal memuat daftar barang.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && isAdmin) {
            loadListings();
        }
    }, [authLoading, isAdmin, loadListings]);

    const handleToggleVisibility = (item: Product) => {
        const isHidden = item.status === "disembunyikan";
        const nextStatus = isHidden ? "tersedia" : "disembunyikan";
        const actionLabel = isHidden ? "Tampilkan" : "Sembunyikan";

        Alert.alert(
            `${actionLabel} Barang`,
            `${actionLabel} "${item.name}" dari daftar publik?`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: actionLabel,
                    onPress: async () => {
                        setBusyId(item.id);
                        try {
                            await setListingStatus(getRowId(item.id), nextStatus);
                            await loadListings();
                        } catch (err) {
                            Alert.alert("Gagal", err instanceof Error ? err.message : "Tidak dapat mengubah status.");
                        } finally {
                            setBusyId(null);
                        }
                    },
                },
            ]
        );
    };

    const handleDelete = (item: Product) => {
        Alert.alert(
            "Hapus Barang",
            `Yakin ingin menghapus "${item.name}" secara permanen?`,
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Hapus",
                    style: "destructive",
                    onPress: async () => {
                        setBusyId(item.id);
                        try {
                            await deleteListing(getRowId(item.id));
                            await loadListings();
                        } catch (err) {
                            Alert.alert("Gagal", err instanceof Error ? err.message : "Tidak dapat menghapus barang.");
                        } finally {
                            setBusyId(null);
                        }
                    },
                },
            ]
        );
    };

    if (authLoading || !isAdmin) {
        return (
            <View style={s.center}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (loading) {
        return (
            <View style={s.center}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={s.infoText}>Memuat barang dari database...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={s.center}>
                <Text style={s.errorText}>{error}</Text>
                <Pressable style={s.retryBtn} onPress={loadListings}>
                    <Text style={s.btnText}>Coba Lagi</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={s.container}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16 }}
                ListEmptyComponent={<Text style={s.infoText}>Belum ada barang di database.</Text>}
                renderItem={({ item }) => {
                    const isHidden = item.status === "disembunyikan";
                    const isBusy = busyId === item.id;
                    return (
                        <View style={s.card}>
                            <View style={s.rowBetween}>
                                <Text style={s.name}>{item.name}</Text>
                                <View style={[s.badge, isHidden && s.badgeHidden]}>
                                    <Text style={s.badgeText}>{item.status ?? "tersedia"}</Text>
                                </View>
                            </View>
                            <Text style={s.price}>{formatRupiah(item.price)}</Text>
                            <Text style={s.meta}>Penjual: {item.seller} • {item.category}</Text>

                            <View style={s.actions}>
                                <Pressable
                                    style={[s.actionBtn, isHidden ? s.showBtn : s.hideBtn, isBusy && s.disabled]}
                                    onPress={() => handleToggleVisibility(item)}
                                    disabled={isBusy}
                                >
                                    <Text style={s.btnText}>{isHidden ? "Tampilkan" : "Sembunyikan"}</Text>
                                </Pressable>
                                <Pressable
                                    style={[s.actionBtn, s.deleteBtn, isBusy && s.disabled]}
                                    onPress={() => handleDelete(item)}
                                    disabled={isBusy}
                                >
                                    <Text style={s.btnText}>Hapus</Text>
                                </Pressable>
                            </View>
                        </View>
                    );
                }}
            />
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f1f5f9" },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#f1f5f9" },
    infoText: { marginTop: 8, color: "#64748b", textAlign: "center" },
    errorText: { color: "#b91c1c", textAlign: "center", marginBottom: 12 },
    retryBtn: { backgroundColor: "#2563eb", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
    card: {
        backgroundColor: "white",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        elevation: 2,
    },
    rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
    name: { fontSize: 16, fontWeight: "bold", color: "#0f172a", flex: 1 },
    badge: { backgroundColor: "#dbeafe", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    badgeHidden: { backgroundColor: "#fee2e2" },
    badgeText: { fontSize: 11, fontWeight: "600", color: "#0f172a" },
    price: { fontSize: 14, color: "#16a34a", fontWeight: "600", marginTop: 4 },
    meta: { fontSize: 12, color: "#64748b", marginTop: 2 },
    actions: { flexDirection: "row", gap: 10, marginTop: 12 },
    actionBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: "center" },
    hideBtn: { backgroundColor: "#d97706" },
    showBtn: { backgroundColor: "#16a34a" },
    deleteBtn: { backgroundColor: "#dc2626" },
    disabled: { opacity: 0.6 },
    btnText: { color: "white", fontWeight: "bold", fontSize: 13 },
});
