/**
 * ============================================================================
 * TABLE OF CONTENTS - ProductCard.tsx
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
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { styles } from "../constants/styles";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";

// --- 1.2 Export Default Function ---
export default function ProductCard({ item }: { item: Product }) {
    // --- 2.1 State ---
    // Prioritaskan image_url dari Supabase, lalu fallback ke image lama, atau null jika kosong
    const imageUri = item.image_url || item.image || null;

    // --- 2.2 Function ---
    const handleContactSeller = () => {
        Alert.alert("Hubungi Penjual", `Chat ${item.seller} tentang ${item.name}?`);
    };

    // --- 2.3 Main Render ---
    return (
        <View style={styles.card}>
            {/* Tampilkan Image jika URI tersedia, atau placeholder jika kosong (state null) */}
            {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
            ) : (
                <View style={[styles.cardImage, s.placeholderBox]}>
                    <Ionicons name="image-outline" size={26} color="#94a3b8" />
                    <Text style={s.placeholderText}>Tanpa Foto</Text>
                </View>
            )}

            <View style={styles.cardInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productPrice}>{formatRupiah(item.price)}</Text>
                <Text style={styles.seller}>Penjual: {item.seller}</Text>

                <Text
                    style={{
                        alignSelf: "flex-start",
                        fontSize: 11,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 8,
                        marginTop: 4,
                        backgroundColor: item.category === "buku" ? "#dbeafe" : "#fef3c7",
                    }}
                >
                    {item.category}
                </Text>

                <Pressable style={styles.buyButton} onPress={handleContactSeller}>
                    <Text style={styles.buyText}>Hubungi Penjual</Text>
                </Pressable>
            </View>
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    placeholderBox: {
        backgroundColor: "#e2e8f0",
        justifyContent: "center",
        alignItems: "center",
    },
    placeholderText: {
        fontSize: 10,
        color: "#64748b",
        marginTop: 4,
    },
});
