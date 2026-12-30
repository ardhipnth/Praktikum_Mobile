import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomNav, { BOTTOM_NAV_HEIGHT } from "../components/BottomNav";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import { getCategoryMeta } from "../constants/categories";
import { styles } from "../constants/styles";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { getListings } from "../services/listingService";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";

export default function BarangSaya() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();

    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const loadMyListings = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        setError(null);
        try {
            const all = await getListings();
            const mine = user?.id ? all.filter((item) => item.ownerId === user.id) : [];
            setItems(mine);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal memuat barang Anda.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user?.id]);

    useFocusEffect(
        useCallback(() => {
            loadMyListings();
        }, [loadMyListings])
    );

    const handleRefresh = () => {
        setRefreshing(true);
        loadMyListings(true);
    };

    const getStatusBadge = (status?: Product["status"]) => {
        if (status === "terjual") {
            return { label: "Terjual", bg: COLORS.dangerSoft, color: COLORS.danger };
        }
        if (status === "disembunyikan") {
            return { label: "Disembunyikan", bg: COLORS.warningSoft, color: COLORS.warning };
        }
        return { label: "Tersedia", bg: COLORS.successSoft, color: COLORS.success };
    };

    return (
        <View style={s.root}>
            <View style={[s.header, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.xs }]}>
                <Text style={s.headerTitle}>Barang Saya</Text>
                <Text style={s.headerSub}>Daftar barang yang Anda jual di Kampus Market</Text>
            </View>

            {loading ? (
                <View style={s.center}>
                    <Loading message="Memuat barang Anda..." />
                </View>
            ) : error ? (
                <View style={s.center}>
                    <ErrorMessage message={error} onRetry={() => loadMyListings()} />
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => item.id}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                    contentContainerStyle={[
                        s.listContent,
                        items.length === 0 && s.emptyListContent,
                        {
                            paddingBottom:
                                BOTTOM_NAV_HEIGHT + Math.max(insets.bottom, SPACING.sm) + SPACING.lg,
                        },
                    ]}
                    ListEmptyComponent={
                        <View style={s.emptyBox}>
                            <Ionicons name="cube-outline" size={48} color={COLORS.textSubtle} />
                            <Text style={s.emptyTitle}>Belum ada barang dijual</Text>
                            <Text style={s.emptyDesc}>
                                Mulai jual barang kos atau perlengkapan kuliah yang sudah tidak dipakai.
                            </Text>
                            <Pressable style={s.sellBtn} onPress={() => router.push("/jual")}>
                                <Ionicons name="add-circle-outline" size={18} color={COLORS.textPrimary} />
                                <Text style={s.sellBtnText}>Jual Barang</Text>
                            </Pressable>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const imageUri = item.image_url || item.image || null;
                        const statusInfo = getStatusBadge(item.status);
                        const catMeta = getCategoryMeta(item.category);
                        return (
                            <Pressable
                                style={s.card}
                                onPress={() => router.push(`/produk/${item.id}`)}
                            >
                                {imageUri ? (
                                    <Image
                                        source={{ uri: imageUri }}
                                        style={s.thumbnail}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={[s.thumbnail, s.placeholderBox]}>
                                        <Ionicons
                                            name="image-outline"
                                            size={24}
                                            color={COLORS.textSubtle}
                                        />
                                    </View>
                                )}

                                <View style={s.info}>
                                    <View style={s.badgeRow}>
                                        <View style={[s.badge, { backgroundColor: catMeta.bg }]}>
                                            <Text style={[s.badgeText, { color: catMeta.color }]}>
                                                {catMeta.label}
                                            </Text>
                                        </View>
                                        <View style={[s.badge, { backgroundColor: statusInfo.bg }]}>
                                            <Text style={[s.badgeText, { color: statusInfo.color }]}>
                                                {statusInfo.label}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={s.name} numberOfLines={2}>
                                        {item.name}
                                    </Text>
                                    <Text style={s.price}>{formatRupiah(item.price)}</Text>
                                </View>
                            </Pressable>
                        );
                    }}
                />
            )}

            <BottomNav />
        </View>
    );
}

const s = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.lg,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: FONTS.bold,
        color: COLORS.white,
    },
    headerSub: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: "rgba(255, 255, 255, 0.85)",
        marginTop: 2,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    listContent: {
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    emptyListContent: {
        flexGrow: 1,
        justifyContent: "center",
    },
    card: {
        flexDirection: "row",
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        padding: SPACING.md,
        gap: SPACING.md,
        ...SHADOWS.card,
    },
    thumbnail: {
        width: 82,
        height: 82,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.placeholder,
    },
    placeholderBox: {
        alignItems: "center",
        justifyContent: "center",
    },
    info: {
        flex: 1,
        justifyContent: "space-between",
        gap: 4,
    },
    badgeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.xs,
    },
    badge: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: RADIUS.xs,
    },
    badgeText: {
        fontSize: 10,
        fontFamily: FONTS.semibold,
    },
    name: {
        fontSize: 14,
        fontFamily: FONTS.semibold,
        color: COLORS.textPrimary,
    },
    price: {
        fontSize: 15,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    emptyBox: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        padding: SPACING.xxl,
        alignItems: "center",
        gap: SPACING.sm,
        ...SHADOWS.soft,
    },
    emptyTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    emptyDesc: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
        textAlign: "center",
        lineHeight: 19,
        marginBottom: SPACING.sm,
    },
    sellBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.accent,
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: RADIUS.md,
    },
    sellBtnText: {
        fontSize: 14,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
});
