/**
 * ============================================================================
 * TABLE OF CONTENTS - [id].tsx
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
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { detailStyles } from "../../constants/detailStyles";
import { isFavorite, toggleFavorite } from "../../services/favoriteService";
import { getProductDetail } from "../../services/productService";
import { Product } from "../../types/product";
import { formatRupiah } from "../../utils/format";

// --- 1.2 Export Default Function ---
export default function ProductDetail() {
    // --- 2.1 State ---
    const { id } = useLocalSearchParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [favorite, setFavorite] = useState<boolean>(false);

    // --- 2.2 Function ---
    // Ambil detail barang (pakai .then / .catch / .finally)
    useEffect(() => {
        getProductDetail(id)
            .then((result) => setProduct(result))
            .catch((err) => setError(err instanceof Error ? err.message : String(err)))
            .finally(() => setLoading(false));
    }, [id]);

    // Baca status favorit yang tersimpan
    useEffect(() => {
        isFavorite(id).then((result) => setFavorite(result));
    }, [id]);

    const handleToggleFavorite = async () => {
        const nowFavorite = await toggleFavorite(id);
        setFavorite(nowFavorite);
    };

    const goBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/");
        }
    };

    const handleOpenMaps = async () => {
        // Tangani state null agar tidak crash jika koordinat kosong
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

    // --- 2.3 Main Render ---
    if (loading) {
        return (
            <View style={detailStyles.center}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (error || !product) {
        return (
            <View style={detailStyles.center}>
                <Text style={detailStyles.name}>{error ?? "Barang tidak ditemukan"}</Text>
                <Pressable style={detailStyles.backButton} onPress={goBack}>
                    <Text style={detailStyles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    // Prioritaskan image_url dari Supabase, lalu fallback ke image lama, atau null jika kosong
    const imageUri = product.image_url || product.image || null;
    const hasLocation = product.latitude != null && product.longitude != null;

    return (
        <ScrollView style={detailStyles.container}>
            {/* Tampilkan Image jika URI ada, atau placeholder jika kosong (state null) */}
            {imageUri ? (
                <Image source={{ uri: imageUri }} style={detailStyles.image} resizeMode="contain" />
            ) : (
                <View style={[detailStyles.image, s.placeholderBox]}>
                    <Ionicons name="image-outline" size={48} color="#94a3b8" />
                    <Text style={s.placeholderText}>Tidak ada foto barang</Text>
                </View>
            )}

            <View style={detailStyles.body}>
                <Text style={detailStyles.name}>{product.name}</Text>
                <Text style={detailStyles.price}>{formatRupiah(product.price)}</Text>
                <Text style={detailStyles.seller}>Penjual: {product.seller}</Text>
                {product.note && <Text style={detailStyles.note}>Catatan: {product.note}</Text>}

                {/* Tampilkan koordinat & tombol Buka di Maps hanya jika latitude dan longitude ada */}
                {hasLocation && (
                    <View style={s.locationBox}>
                        <Text style={s.locationTitle}>Lokasi Barang</Text>
                        <Text style={s.locationCoords}>
                            Koordinat: {product.latitude}, {product.longitude}
                        </Text>
                        <Pressable style={s.mapsButton} onPress={handleOpenMaps}>
                            <Ionicons name="map-outline" size={18} color="white" />
                            <Text style={s.mapsButtonText}>Buka di Maps</Text>
                        </Pressable>
                    </View>
                )}

                <Pressable style={detailStyles.favButton} onPress={handleToggleFavorite}>
                    <Ionicons
                        name={favorite ? "heart" : "heart-outline"}
                        size={28}
                        color={favorite ? "red" : "gray"}
                    />
                    <Text style={detailStyles.favText}>
                        {favorite ? "Disimpan di favorit" : "Simpan ke favorit"}
                    </Text>
                </Pressable>

                <Pressable
                    style={detailStyles.contactButton}
                    onPress={() => Alert.alert("Hubungi Penjual", `Chat ${product.seller} tentang ${product.name}?`)}
                >
                    <Text style={detailStyles.buttonText}>Hubungi Penjual</Text>
                </Pressable>

                <Pressable style={detailStyles.backButton} onPress={goBack}>
                    <Text style={detailStyles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    placeholderBox: {
        justifyContent: "center",
        alignItems: "center",
    },
    placeholderText: {
        fontSize: 14,
        color: "#64748b",
        marginTop: 8,
    },
    locationBox: {
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        padding: 12,
        marginTop: 14,
    },
    locationTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#0f172a",
    },
    locationCoords: {
        fontSize: 13,
        color: "#475569",
        marginTop: 4,
    },
    mapsButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0284c7",
        paddingVertical: 10,
        borderRadius: 8,
        marginTop: 10,
        gap: 6,
    },
    mapsButtonText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 14,
    },
});
