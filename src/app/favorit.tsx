import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomNav, { BOTTOM_NAV_HEIGHT } from "../components/BottomNav";
import Loading from "../components/Loading";
import { styles } from "../constants/styles";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { getFavorites, toggleFavorite } from "../services/favoriteService";
import { getProductDetail } from "../services/productService";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";
import { isSampleProduct } from "../utils/products";

export default function Favorit() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();

    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [unavailableCount, setUnavailableCount] = useState<number>(0);

    const loadFavorites = useCallback(async () => {
        setLoading(true);
        try {
            const ids = await getFavorites(user?.id);
            if (ids.length === 0) {
                setItems([]);
                setUnavailableCount(0);
                return;
            }
            const results = await Promise.allSettled(ids.map((id) => getProductDetail(id)));
            const loaded: Product[] = [];
            let missing = 0;
            for (const res of results) {
                if (res.status === "fulfilled") {
                    loaded.push(res.value);
                } else {
                    missing += 1;
                }
            }
            setItems(loaded);
            setUnavailableCount(missing);
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [loadFavorites])
    );

    const handleRemove = async (id: string) => {
        await toggleFavorite(id, user?.id);
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    if (loading) {
        return (
            <View style={s.root}>
                <View style={[s.header, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.xs }]}>
                    <Text style={s.headerTitle}>Favorit</Text>
                </View>
                <View style={s.center}>
                    <Loading message="Memuat daftar favorit..." />
                </View>
                <BottomNav />
            </View>
        );
    }

    return (
        <View style={s.root}>
            <View style={[s.header, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.xs }]}>
                <Text style={s.headerTitle}>Favorit</Text>
            </View>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={[
                    s.listContent,
                    items.length === 0 && s.emptyListContent,
                    {
                        paddingBottom:
                            BOTTOM_NAV_HEIGHT + Math.max(insets.bottom, SPACING.sm) + SPACING.lg,
                    },
                ]}
                ListHeaderComponent={
                    unavailableCount > 0 ? (
                        <View style={s.infoBanner}>
                            <Ionicons
                                name="information-circle-outline"
                                size={18}
                                color={COLORS.warning}
                            />
                            <Text style={s.infoBannerText}>
                                {unavailableCount} barang favorit tidak dapat dimuat (mungkin sudah
                                dihapus atau offline).
                            </Text>
                        </View>
                    ) : undefined
                }
                ListEmptyComponent={
                    <View style={s.emptyBox}>
                        <Ionicons name="heart-outline" size={48} color={COLORS.textSubtle} />
                        <Text style={s.emptyTitle}>Belum ada barang favorit</Text>
                        <Text style={s.emptyDesc}>
                            Simpan barang yang Anda suka agar mudah ditemukan kembali.
                        </Text>
                        <Pressable
                            style={styles.primaryButton}
                            onPress={() => router.replace("/")}
                        >
                            <Ionicons name="compass-outline" size={18} color={COLORS.white} />
                            <Text style={styles.buttonText}>Jelajahi Barang</Text>
                        </Pressable>
                    </View>
                }
                renderItem={({ item }) => {
                    const imageUri = item.image_url || item.image || null;
                    const isSample = isSampleProduct(item.id);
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
                                <View style={s.topRow}>
                                    <Text style={s.name} numberOfLines={2}>
                                        {item.name}
                                    </Text>
                                    <Pressable
                                        onPress={() => handleRemove(item.id)}
                                        hitSlop={10}
                                    >
                                        <Ionicons name="heart" size={22} color={COLORS.danger} />
                                    </Pressable>
                                </View>
                                <Text style={s.price}>{formatRupiah(item.price)}</Text>
                                <View style={s.metaRow}>
                                    <Text style={s.seller} numberOfLines={1}>
                                        {item.seller}
                                    </Text>
                                    {isSample && (
                                        <View style={s.sampleBadge}>
                                            <Text style={s.sampleBadgeText}>Contoh</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </Pressable>
                    );
                }}
            />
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
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: COLORS.background,
    },
    listContent: {
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    emptyListContent: {
        flexGrow: 1,
        justifyContent: "center",
    },
    infoBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.warningSoft,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.xs,
    },
    infoBannerText: {
        flex: 1,
        fontSize: 12,
        color: COLORS.textPrimary,
        lineHeight: 17,
    },
    card: {
        flexDirection: "row",
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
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
        backgroundColor: COLORS.chipBg,
    },
    placeholderBox: {
        alignItems: "center",
        justifyContent: "center",
    },
    info: {
        flex: 1,
        justifyContent: "space-between",
    },
    topRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: SPACING.sm,
    },
    name: {
        flex: 1,
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.textPrimary,
        lineHeight: 19,
    },
    price: {
        fontSize: 15,
        fontWeight: "bold",
        color: COLORS.success,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: SPACING.sm,
    },
    seller: {
        flex: 1,
        fontSize: 12,
        color: COLORS.textMuted,
    },
    sampleBadge: {
        backgroundColor: "rgba(15, 23, 42, 0.78)",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: RADIUS.xs,
    },
    sampleBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: "700",
    },
    emptyBox: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        padding: SPACING.xxl,
        alignItems: "center",
        gap: SPACING.sm,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    emptyDesc: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        lineHeight: 19,
        marginBottom: SPACING.sm,
    },
});
