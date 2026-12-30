import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomNav, { BOTTOM_NAV_HEIGHT } from "../components/BottomNav";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import { CATEGORIES, Category } from "../constants/categories";
import { styles } from "../constants/styles";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { getAllProducts } from "../services/productService";
import { Product } from "../types/product";

export default function Index() {
    const { user, profile } = useAuth();
    const insets = useSafeAreaInsets();
    const listRef = useRef<FlatList<Product>>(null);

    const [search, setSearch] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState<number>(0);

    const firstFocus = useRef<boolean>(true);
    const hasLoadedRef = useRef<boolean>(false);
    const allItemsOffsetRef = useRef<number>(0);

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!hasLoadedRef.current) {
                setLoading(true);
            }
            setError(null);
            try {
                const data = await getAllProducts();
                if (active) {
                    setItems(data);
                    hasLoadedRef.current = true;
                }
            } catch (err) {
                if (active) {
                    setError(err instanceof Error ? err.message : String(err));
                }
            } finally {
                if (active) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        };
        load();
        return () => {
            active = false;
        };
    }, [reloadKey]);

    // Muat ulang daftar setiap beranda kembali ditampilkan (misalnya setelah menjual atau mengelola barang)
    useFocusEffect(
        useCallback(() => {
            if (firstFocus.current) {
                firstFocus.current = false;
                return;
            }
            setReloadKey((k) => k + 1);
        }, [])
    );

    const handleRefresh = () => {
        setRefreshing(true);
        setReloadKey((k) => k + 1);
    };

    const userName =
        profile?.name ||
        (typeof user?.user_metadata?.name === "string" && user.user_metadata.name.trim()) ||
        user?.email?.split("@")[0] ||
        "Mahasiswa";

    const availableProducts = items.filter(
        (p) => p.status !== "terjual" && p.status !== "disembunyikan"
    );

    const filteredProducts = availableProducts.filter((p) => {
        const matchName = p.name.toLowerCase().includes(search.trim().toLowerCase());
        const matchCategory = selectedCategory === null || p.category === selectedCategory;
        return matchName && matchCategory;
    });

    const recentProducts = availableProducts.slice(0, 6);
    const hasActiveFilter = search.trim().length > 0 || selectedCategory !== null;

    const handleResetFilters = () => {
        setSearch("");
        setSelectedCategory(null);
    };

    const allCategoryGridItems: {
        key: Category | null;
        label: string;
        bg: string;
        color: string;
        icon: (typeof CATEGORIES)[number]["icon"] | "grid-outline";
    }[] = [
        {
            key: null,
            label: "Semua",
            bg: selectedCategory === null ? COLORS.primary : COLORS.surface,
            color: selectedCategory === null ? COLORS.white : COLORS.primary,
            icon: "grid-outline",
        },
        ...CATEGORIES,
    ];

    const categoryRows = [
        allCategoryGridItems.slice(0, 5),
        allCategoryGridItems.slice(5, 10),
    ];

    // Elemen JSX langsung (bukan fungsi) agar FlatList tidak me-remount header saat state berubah
    const listHeaderElement = (
        <View style={s.sections}>
            {/* Banner "Jual sekarang" */}
            <View style={s.banner}>
                <View style={s.bannerLeft}>
                    <Text style={s.bannerTitle}>Barang kos nganggur?{"\n"}Jadikan uang.</Text>
                    <Pressable style={s.bannerButton} onPress={() => router.push("/jual")}>
                        <Text style={s.bannerButtonText}>Jual sekarang</Text>
                    </Pressable>
                </View>
                <View style={s.bannerArt}>
                    <Ionicons name="school" size={26} color={COLORS.primary} />
                    <Ionicons name="bag-handle" size={38} color={COLORS.white} />
                </View>
            </View>

            {/* Grid kategori 5 kolom x 2 baris (Semua + 9 kategori) */}
            <View style={s.categoryGrid}>
                {categoryRows.map((row, rowIndex) => (
                    <View key={rowIndex} style={s.catRow}>
                        {row.map((cat) => {
                            const active = selectedCategory === cat.key;
                            const isAll = cat.key === null;
                            return (
                                <Pressable
                                    key={cat.key ?? "all"}
                                    style={s.catItem}
                                    onPress={() =>
                                        setSelectedCategory(
                                            isAll ? null : active ? null : cat.key
                                        )
                                    }
                                >
                                    <View
                                        style={[
                                            s.catIconBox,
                                            { backgroundColor: cat.bg },
                                            isAll && !active && s.catBorder,
                                            !isAll &&
                                                active && {
                                                    borderWidth: 2,
                                                    borderColor: cat.color,
                                                },
                                        ]}
                                    >
                                        <Ionicons name={cat.icon} size={20} color={cat.color} />
                                    </View>
                                    <Text
                                        style={[
                                            s.catLabel,
                                            active && {
                                                color: isAll ? COLORS.primary : cat.color,
                                                fontFamily: FONTS.bold,
                                            },
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {cat.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                ))}
            </View>

            {/* Baru diunggah (horizontal) */}
            {!hasActiveFilter && recentProducts.length > 0 && (
                <View style={s.sectionBlock}>
                    <View style={s.sectionHeader}>
                        <Text style={s.sectionTitle}>Baru diunggah</Text>
                        <Pressable
                            onPress={() =>
                                listRef.current?.scrollToOffset({
                                    offset: allItemsOffsetRef.current,
                                    animated: true,
                                })
                            }
                            hitSlop={8}
                        >
                            <Text style={s.seeAll}>Lihat semua</Text>
                        </Pressable>
                    </View>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={recentProducts}
                        keyExtractor={(item) => `recent-${item.id}`}
                        contentContainerStyle={s.recentList}
                        renderItem={({ item }) => (
                            <Pressable
                                style={s.recentCardWrap}
                                onPress={() => router.push(`/produk/${item.id}`)}
                            >
                                <ProductCard item={item} compact />
                            </Pressable>
                        )}
                    />
                </View>
            )}

            {/* Satu kartu "Tips COD aman" selebar layar */}
            <Pressable style={s.tipsCard} onPress={() => router.push("/tips-cod")}>
                <Text style={s.tipsTitle}>Tips COD aman</Text>
                <Text style={s.tipsDesc}>Baca sebelum bertemu penjual</Text>
            </Pressable>

            {/* Judul Grid Semua barang */}
            <View
                style={s.sectionHeader}
                onLayout={(e) => {
                    allItemsOffsetRef.current = e.nativeEvent.layout.y;
                }}
            >
                <Text style={s.sectionTitle}>
                    {hasActiveFilter
                        ? `Hasil (${filteredProducts.length})`
                        : "Semua barang"}
                </Text>
                {hasActiveFilter && (
                    <Pressable onPress={handleResetFilters} hitSlop={8}>
                        <Text style={s.seeAll}>Reset filter</Text>
                    </Pressable>
                )}
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={s.root}>
                <View style={s.center}>
                    <Loading message="Mengambil barang..." />
                </View>
                <BottomNav />
            </View>
        );
    }

    if (error) {
        return (
            <View style={s.root}>
                <View style={s.center}>
                    <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />
                </View>
                <BottomNav />
            </View>
        );
    }

    return (
        <View style={s.root}>
            {/* Header biru + pencarian di luar FlatList agar keyboard tidak menutup saat mengetik */}
            <View style={[s.blueHeader, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.xs }]}>
                <View style={s.topRow}>
                    <View>
                        <Text style={s.greetingText}>Halo, {userName}</Text>
                        <Text style={s.brandTitle}>Kampus Market</Text>
                    </View>
                    <Pressable
                        style={s.bellButton}
                        onPress={() => router.push("/local")}
                        hitSlop={8}
                        accessibilityLabel="Notifikasi"
                    >
                        <Ionicons name="notifications-outline" size={22} color={COLORS.white} />
                    </Pressable>
                </View>

                <View style={s.searchBox}>
                    <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
                    <TextInput
                        placeholder="Cari buku, kipas, meja belajar..."
                        placeholderTextColor={COLORS.textSubtle}
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType="search"
                    />
                    {search.length > 0 && (
                        <Pressable onPress={() => setSearch("")} hitSlop={8}>
                            <Ionicons name="close-circle" size={18} color={COLORS.textSubtle} />
                        </Pressable>
                    )}
                </View>
            </View>

            <FlatList
                ref={listRef}
                data={filteredProducts}
                keyExtractor={(item) => item.id}
                numColumns={2}
                keyboardShouldPersistTaps="handled"
                columnWrapperStyle={s.gridRow}
                contentContainerStyle={[
                    s.listContent,
                    {
                        paddingBottom:
                            BOTTOM_NAV_HEIGHT + Math.max(insets.bottom, SPACING.sm) + SPACING.lg,
                    },
                ]}
                ListHeaderComponent={listHeaderElement}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
                ListEmptyComponent={
                    <View style={s.emptyBox}>
                        <Ionicons name="search-outline" size={44} color={COLORS.textSubtle} />
                        <Text style={s.emptyTitle}>Barang tidak ditemukan</Text>
                        <Text style={s.emptyDesc}>
                            {hasActiveFilter
                                ? "Coba kata kunci lain atau pilih kategori berbeda."
                                : "Belum ada barang yang dijual saat ini."}
                        </Text>
                        {hasActiveFilter && (
                            <Pressable style={s.resetButton} onPress={handleResetFilters}>
                                <Text style={s.resetButtonText}>Tampilkan Semua</Text>
                            </Pressable>
                        )}
                    </View>
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={s.cardSlot}
                        onPress={() => router.push(`/produk/${item.id}`)}
                    >
                        <ProductCard item={item} />
                    </Pressable>
                )}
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
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    listContent: {
        backgroundColor: COLORS.background,
    },
    headerWrap: {
        marginBottom: SPACING.sm,
    },
    blueHeader: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xl,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        gap: SPACING.md,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    greetingText: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: "rgba(255, 255, 255, 0.85)",
    },
    brandTitle: {
        fontSize: 22,
        fontFamily: FONTS.extrabold,
        color: COLORS.white,
    },
    bellButton: {
        width: 42,
        height: 42,
        borderRadius: RADIUS.lg,
        backgroundColor: "rgba(255, 255, 255, 0.16)",
        alignItems: "center",
        justifyContent: "center",
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        paddingHorizontal: SPACING.md,
        height: 46,
    },
    sections: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.sm,
        gap: SPACING.lg,
    },
    banner: {
        backgroundColor: COLORS.accent,
        borderRadius: RADIUS.card,
        padding: SPACING.lg,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        ...SHADOWS.soft,
    },
    bannerLeft: {
        flex: 1,
        gap: SPACING.md,
    },
    bannerTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
        lineHeight: 23,
    },
    bannerButton: {
        alignSelf: "flex-start",
        backgroundColor: COLORS.textPrimary,
        paddingVertical: 9,
        paddingHorizontal: 16,
        borderRadius: RADIUS.pill,
    },
    bannerButtonText: {
        fontSize: 13,
        fontFamily: FONTS.bold,
        color: COLORS.white,
    },
    bannerArt: {
        width: 72,
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
    },
    categoryGrid: {
        gap: SPACING.md,
    },
    catRow: {
        flexDirection: "row",
    },
    catItem: {
        width: "20%",
        alignItems: "center",
        paddingHorizontal: 2,
        gap: 6,
    },
    catIconBox: {
        width: 44,
        height: 44,
        borderRadius: RADIUS.card - 2,
        alignItems: "center",
        justifyContent: "center",
    },
    catBorder: {
        borderWidth: 1,
        borderColor: COLORS.borderLight,
    },
    catLabel: {
        fontSize: 11,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
        textAlign: "center",
    },
    sectionBlock: {
        gap: SPACING.sm,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    sectionTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    seeAll: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
        color: COLORS.primary,
    },
    recentList: {
        gap: SPACING.md,
        paddingRight: SPACING.xs,
    },
    recentCardWrap: {
        width: 152,
    },
    tipsCard: {
        backgroundColor: COLORS.accentSoft,
        borderRadius: RADIUS.card,
        padding: SPACING.lg,
        gap: 4,
    },
    tipsTitle: {
        fontSize: 15,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    tipsDesc: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    gridRow: {
        gap: SPACING.md,
        paddingHorizontal: SPACING.lg,
        marginBottom: SPACING.md,
    },
    cardSlot: {
        flex: 1,
        maxWidth: "48.5%",
    },
    emptyBox: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 40,
        paddingHorizontal: SPACING.lg,
        gap: SPACING.sm,
    },
    emptyTitle: {
        fontSize: 16,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    emptyDesc: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
        textAlign: "center",
    },
    resetButton: {
        marginTop: SPACING.xs,
        backgroundColor: COLORS.primarySoft,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: RADIUS.md,
    },
    resetButtonText: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
        color: COLORS.primary,
    },
});
