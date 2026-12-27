import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { ComponentProps, useCallback, useEffect, useRef, useState } from "react";
import {
    FlatList,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import { styles } from "../constants/styles";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { getAllProducts } from "../services/productService";
import { Category, Product } from "../types/product";

type IconName = ComponentProps<typeof Ionicons>["name"];

const CATEGORY_OPTIONS: { key: Category | null; label: string; icon: IconName }[] = [
    { key: null, label: "Semua", icon: "grid-outline" },
    { key: "buku", label: "Buku", icon: "book-outline" },
    { key: "elektronik", label: "Elektronik", icon: "laptop-outline" },
    { key: "pakaian", label: "Pakaian", icon: "shirt-outline" },
    { key: "perabot", label: "Perabot", icon: "bed-outline" },
];

export default function Index() {
    const { user, profile } = useAuth();
    const insets = useSafeAreaInsets();

    const [search, setSearch] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState<number>(0);

    const firstFocus = useRef<boolean>(true);
    const hasLoadedRef = useRef<boolean>(false);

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

    const filteredProducts = items.filter((p) => {
        // Sembunyikan barang terjual dan disembunyikan dari beranda
        if (p.status === "terjual" || p.status === "disembunyikan") {
            return false;
        }
        const matchName = p.name.toLowerCase().includes(search.trim().toLowerCase());
        const matchCategory = selectedCategory === null || p.category === selectedCategory;
        return matchName && matchCategory;
    });

    const hasActiveFilter = search.trim().length > 0 || selectedCategory !== null;

    const renderHeader = () => (
        <View style={s.headerContent}>
            {/* 1. Sapaan dengan nama pengguna */}
            <View style={s.greetingRow}>
                <Text style={s.greetingText}>Halo, {userName}</Text>
                <Text style={s.greetingSub}>Temukan barang bekas kampus dengan harga mahasiswa</Text>
            </View>

            {/* 2. Kolom cari berikon */}
            <View style={s.searchBox}>
                <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
                <TextInput
                    placeholder="Cari barang di Kampus Market..."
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

            {/* 3. Banner singkat dengan tombol 'Jual Barang' */}
            <View style={s.banner}>
                <View style={s.bannerTextWrap}>
                    <Text style={s.bannerTitle}>Punya barang tak terpakai?</Text>
                    <Text style={s.bannerDesc}>Pasang iklan gratis untuk sesama mahasiswa.</Text>
                </View>
                <Pressable style={s.bannerButton} onPress={() => router.push("/jual")}>
                    <Ionicons name="add-circle-outline" size={18} color={COLORS.primary} />
                    <Text style={s.bannerButtonText}>Jual Barang</Text>
                </Pressable>
            </View>

            {/* 4. Menu Favorit dan Tentang */}
            <View style={s.menuRow}>
                <Pressable style={s.menuCard} onPress={() => router.push("/favorit")}>
                    <View style={[s.menuIconWrap, { backgroundColor: COLORS.dangerSoft }]}>
                        <Ionicons name="heart-outline" size={20} color={COLORS.danger} />
                    </View>
                    <Text style={s.menuTitle}>Favorit</Text>
                </Pressable>
                <Pressable style={s.menuCard} onPress={() => router.push("/tentang")}>
                    <View style={[s.menuIconWrap, { backgroundColor: COLORS.infoSoft }]}>
                        <Ionicons name="information-circle-outline" size={20} color={COLORS.info} />
                    </View>
                    <Text style={s.menuTitle}>Tentang</Text>
                </Pressable>
            </View>

            {/* 5. Kategori berikon termasuk 'Semua' */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.categoryScroll}
            >
                {CATEGORY_OPTIONS.map((opt) => {
                    const active = selectedCategory === opt.key;
                    return (
                        <Pressable
                            key={opt.label}
                            style={[styles.chip, active && styles.chipActive]}
                            onPress={() => setSelectedCategory(opt.key)}
                        >
                            <Ionicons
                                name={opt.icon}
                                size={15}
                                color={active ? COLORS.white : COLORS.textSecondary}
                            />
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                {opt.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView>

            {/* 6. Judul 'Terbaru' */}
            <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Terbaru</Text>
                {!loading && !error && (
                    <Text style={s.sectionCount}>{filteredProducts.length} barang</Text>
                )}
            </View>
        </View>
    );

    const renderEmpty = () => {
        if (loading) {
            return <Loading message="Mengambil barang..." />;
        }
        if (error) {
            return <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />;
        }
        return (
            <View style={s.emptyBox}>
                <Ionicons name="search-outline" size={44} color={COLORS.textSubtle} />
                <Text style={s.emptyTitle}>Barang tidak ditemukan</Text>
                <Text style={s.emptyDesc}>
                    {hasActiveFilter
                        ? "Coba ubah kata kunci pencarian atau pilih kategori lain."
                        : "Belum ada barang yang tersedia saat ini. Jadilah yang pertama menjual!"}
                </Text>
                {hasActiveFilter && (
                    <Pressable
                        style={styles.outlineButton}
                        onPress={() => {
                            setSearch("");
                            setSelectedCategory(null);
                        }}
                    >
                        <Ionicons name="refresh-outline" size={16} color={COLORS.primary} />
                        <Text style={styles.outlineButtonText}>Reset Filter</Text>
                    </Pressable>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={loading || error ? [] : filteredProducts}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={s.columnWrapper}
                contentContainerStyle={[
                    s.listContent,
                    { paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.lg },
                ]}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={s.gridItem}
                        onPress={() => router.push(`/produk/${item.id}`)}
                    >
                        <ProductCard item={item} />
                    </Pressable>
                )}
            />
        </View>
    );
}

const s = StyleSheet.create({
    listContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
    },
    headerContent: {
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
    greetingRow: {
        gap: 2,
    },
    greetingText: {
        fontSize: 21,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    greetingSub: {
        fontSize: 13,
        color: COLORS.textMuted,
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
    },
    banner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        gap: SPACING.md,
        ...SHADOWS.card,
    },
    bannerTextWrap: {
        flex: 1,
        gap: 2,
    },
    bannerTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: COLORS.white,
    },
    bannerDesc: {
        fontSize: 12,
        color: COLORS.primarySoft,
    },
    bannerButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: COLORS.white,
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderRadius: RADIUS.sm,
    },
    bannerButtonText: {
        fontSize: 13,
        fontWeight: "bold",
        color: COLORS.primary,
    },
    menuRow: {
        flexDirection: "row",
        gap: SPACING.md,
    },
    menuCard: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        ...SHADOWS.soft,
    },
    menuIconWrap: {
        width: 36,
        height: 36,
        borderRadius: RADIUS.md,
        alignItems: "center",
        justifyContent: "center",
    },
    menuTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.textPrimary,
    },
    categoryScroll: {
        paddingRight: SPACING.sm,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginTop: SPACING.xs,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    sectionCount: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    columnWrapper: {
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
    gridItem: {
        flex: 1,
        maxWidth: "48.2%",
    },
    emptyBox: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        padding: SPACING.xxl,
        alignItems: "center",
        gap: SPACING.sm,
        marginTop: SPACING.sm,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    emptyDesc: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        lineHeight: 19,
        marginBottom: SPACING.xs,
    },
});
