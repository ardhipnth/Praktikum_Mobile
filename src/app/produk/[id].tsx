import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getCategoryMeta } from "../../constants/categories";
import { detailStyles } from "../../constants/detailStyles";
import { styles } from "../../constants/styles";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { isFavorite, toggleFavorite } from "../../services/favoriteService";
import { getProductDetail } from "../../services/productService";
import { Product } from "../../types/product";
import { formatRupiah } from "../../utils/format";
import { buildWhatsappUrl, isSampleProduct } from "../../utils/products";

export default function ProductDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const insets = useSafeAreaInsets();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [favorite, setFavorite] = useState<boolean>(false);

    const loadDetail = useCallback(() => {
        if (!id) {
            setError("ID barang tidak valid.");
            setLoading(false);
            return;
        }
        setError(null);
        getProductDetail(id)
            .then((result) => setProduct(result))
            .catch((err) => setError(err instanceof Error ? err.message : String(err)))
            .finally(() => setLoading(false));
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            loadDetail();
        }, [loadDetail])
    );

    useEffect(() => {
        if (!id) return;
        isFavorite(id, user?.id).then((result) => setFavorite(result));
    }, [id, user?.id]);

    const handleToggleFavorite = async () => {
        if (!id) return;
        const nowFavorite = await toggleFavorite(id, user?.id);
        setFavorite(nowFavorite);
    };

    const goBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/");
        }
    };

    const handleContactSeller = async () => {
        const waUrl = buildWhatsappUrl(product?.contact);
        if (!waUrl) {
            return;
        }
        try {
            const supported = await Linking.canOpenURL(waUrl);
            if (!supported) {
                Alert.alert("Gagal", "Tidak dapat membuka WhatsApp di perangkat ini.");
                return;
            }
            await Linking.openURL(waUrl);
        } catch {
            Alert.alert("Gagal", "Terjadi kesalahan saat membuka WhatsApp.");
        }
    };

    const handleOpenMaps = async () => {
        if (product?.latitude == null || product?.longitude == null) {
            return;
        }
        const url = `https://www.google.com/maps/search/?api=1&query=${product.latitude},${product.longitude}`;
        try {
            const supported = await Linking.canOpenURL(url);
            if (!supported) {
                Alert.alert("Gagal", "Tidak dapat membuka aplikasi peta.");
                return;
            }
            await Linking.openURL(url);
        } catch {
            Alert.alert("Gagal", "Terjadi kesalahan saat membuka Google Maps.");
        }
    };

    if (loading) {
        return (
            <View style={detailStyles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (error || !product) {
        return (
            <View style={detailStyles.center}>
                <Ionicons name="alert-circle-outline" size={44} color={COLORS.danger} />
                <Text style={[detailStyles.name, s.errorText]}>
                    {error ?? "Barang tidak ditemukan"}
                </Text>
                <Pressable style={detailStyles.backButton} onPress={goBack}>
                    <Ionicons name="arrow-back-outline" size={18} color={COLORS.white} />
                    <Text style={detailStyles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    const imageUri = product.image_url || product.image || null;
    const hasLocation = product.latitude != null && product.longitude != null;
    const isSample = isSampleProduct(product.id);
    const whatsappUrl = buildWhatsappUrl(product.contact);
    const isOwner = product.id.startsWith("db-") && !!user?.id && product.ownerId === user.id;
    const rowId = product.id.replace("db-", "");
    const catMeta = getCategoryMeta(product.category);

    return (
        <ScrollView
            style={detailStyles.container}
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.lg }}
        >
            <View style={s.imageWrapper}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={detailStyles.image} resizeMode="contain" />
                ) : (
                    <View style={[detailStyles.image, s.placeholderBox]}>
                        <Ionicons name="image-outline" size={48} color={COLORS.textSubtle} />
                        <Text style={s.placeholderText}>Tidak ada foto barang</Text>
                    </View>
                )}

                {isSample && (
                    <View style={s.sampleBadge}>
                        <Text style={s.sampleBadgeText}>Contoh</Text>
                    </View>
                )}
            </View>

            <View style={detailStyles.body}>
                <View style={detailStyles.infoCard}>
                    <View style={s.badgeRow}>
                        <View style={[s.categoryBadge, { backgroundColor: catMeta.bg }]}>
                            <Text style={[s.categoryBadgeText, { color: catMeta.color }]}>
                                {catMeta.label}
                            </Text>
                        </View>
                        {product.status === "terjual" && (
                            <View style={[s.statusBadge, { backgroundColor: COLORS.dangerSoft }]}>
                                <Text style={[s.statusBadgeText, { color: COLORS.danger }]}>
                                    Terjual
                                </Text>
                            </View>
                        )}
                        {product.status === "disembunyikan" && (
                            <View style={[s.statusBadge, { backgroundColor: COLORS.warningSoft }]}>
                                <Text style={[s.statusBadgeText, { color: COLORS.warning }]}>
                                    Disembunyikan
                                </Text>
                            </View>
                        )}
                    </View>

                    <Text style={detailStyles.name}>{product.name}</Text>
                    <Text style={detailStyles.price}>{formatRupiah(product.price)}</Text>

                    <View style={s.sellerRow}>
                        <Ionicons name="person-circle-outline" size={18} color={COLORS.textMuted} />
                        <Text style={detailStyles.seller}>Penjual: {product.seller}</Text>
                    </View>

                    {product.note ? (
                        <View style={s.noteBox}>
                            <Text style={s.noteLabel}>Catatan</Text>
                            <Text style={detailStyles.note}>{product.note}</Text>
                        </View>
                    ) : null}
                </View>

                {hasLocation && (
                    <View style={s.locationBox}>
                        <View style={s.locationHeader}>
                            <Ionicons name="location-outline" size={18} color={COLORS.info} />
                            <Text style={s.locationTitle}>Lokasi Barang</Text>
                        </View>
                        <Text style={s.locationCoords}>
                            Koordinat: {product.latitude}, {product.longitude}
                        </Text>
                        <Pressable style={s.mapsButton} onPress={handleOpenMaps}>
                            <Ionicons name="map-outline" size={18} color={COLORS.white} />
                            <Text style={s.mapsButtonText}>Buka di Maps</Text>
                        </Pressable>
                    </View>
                )}

                <Pressable style={detailStyles.favButton} onPress={handleToggleFavorite}>
                    <Ionicons
                        name={favorite ? "heart" : "heart-outline"}
                        size={22}
                        color={favorite ? COLORS.danger : COLORS.textMuted}
                    />
                    <Text style={detailStyles.favText}>
                        {favorite ? "Disimpan di favorit" : "Simpan ke favorit"}
                    </Text>
                </Pressable>

                {isOwner && (
                    <Pressable
                        style={styles.outlineButton}
                        onPress={() => router.push(`/kelola/${rowId}`)}
                    >
                        <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.outlineButtonText}>Kelola Barang</Text>
                    </Pressable>
                )}

                <Pressable
                    style={[detailStyles.contactButton, !whatsappUrl && styles.disabledButton]}
                    onPress={handleContactSeller}
                    disabled={!whatsappUrl}
                >
                    <Ionicons name="logo-whatsapp" size={18} color={COLORS.white} />
                    <Text style={detailStyles.buttonText}>Hubungi Penjual</Text>
                </Pressable>

                {!whatsappUrl && (
                    <Text style={s.noContactNote}>
                        Penjual belum mencantumkan nomor WhatsApp.
                    </Text>
                )}

                <Pressable style={detailStyles.backButton} onPress={goBack}>
                    <Ionicons name="arrow-back-outline" size={18} color={COLORS.white} />
                    <Text style={detailStyles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const s = StyleSheet.create({
    imageWrapper: {
        position: "relative",
        width: "100%",
    },
    placeholderBox: {
        justifyContent: "center",
        alignItems: "center",
    },
    placeholderText: {
        fontSize: 14,
        color: COLORS.textMuted,
        marginTop: SPACING.sm,
    },
    sampleBadge: {
        position: "absolute",
        top: SPACING.md,
        left: SPACING.md,
        backgroundColor: "rgba(15, 23, 42, 0.8)",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.sm,
    },
    sampleBadgeText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "700",
    },
    errorText: {
        textAlign: "center",
    },
    badgeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
    },
    categoryBadge: {
        backgroundColor: COLORS.primarySoft,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: RADIUS.xs,
    },
    categoryBadgeText: {
        color: COLORS.primaryDark,
        fontSize: 12,
        fontWeight: "600",
        textTransform: "capitalize",
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: RADIUS.xs,
    },
    statusBadgeText: {
        fontSize: 12,
        fontWeight: "600",
    },
    sellerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 2,
    },
    noteBox: {
        marginTop: SPACING.sm,
        paddingTop: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
    },
    noteLabel: {
        fontSize: 12,
        fontWeight: "600",
        color: COLORS.textMuted,
    },
    locationBox: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        gap: 6,
    },
    locationHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    locationTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    locationCoords: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },
    mapsButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.info,
        paddingVertical: 11,
        borderRadius: RADIUS.sm,
        marginTop: SPACING.xs,
        gap: 6,
    },
    mapsButtonText: {
        color: COLORS.white,
        fontWeight: "bold",
        fontSize: 14,
    },
    noContactNote: {
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: -4,
    },
});
