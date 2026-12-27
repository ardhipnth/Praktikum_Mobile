import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";
import { styles } from "../constants/styles";
import { COLORS, RADIUS, SPACING } from "../constants/theme";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";
import { isSampleProduct } from "../utils/products";

export default function ProductCard({ item }: { item: Product }) {
    const imageUri = item.image_url || item.image || null;
    const isSample = isSampleProduct(item.id);

    return (
        <View style={styles.card}>
            <View style={s.imageWrapper}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.cardImage, s.placeholderBox]}>
                        <Ionicons name="image-outline" size={32} color={COLORS.textSubtle} />
                        <Text style={s.placeholderText}>Tanpa Foto</Text>
                    </View>
                )}

                {isSample && (
                    <View style={s.sampleBadge}>
                        <Text style={s.sampleBadgeText}>Contoh</Text>
                    </View>
                )}
            </View>

            <View style={styles.cardInfo}>
                <Text style={styles.productPrice} numberOfLines={1}>
                    {formatRupiah(item.price)}
                </Text>
                <Text style={styles.productName} numberOfLines={2}>
                    {item.name}
                </Text>
                <View style={s.sellerRow}>
                    <Ionicons name="person-circle-outline" size={14} color={COLORS.textMuted} />
                    <Text style={[styles.seller, s.sellerText]} numberOfLines={1}>
                        {item.seller}
                    </Text>
                </View>

                <Text
                    style={{
                        alignSelf: "flex-start",
                        fontSize: 10,
                        fontWeight: "600",
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: RADIUS.xs,
                        marginTop: 4,
                        textTransform: "capitalize",
                        color: item.category === "buku" ? COLORS.primaryDark : COLORS.textSecondary,
                        backgroundColor: item.category === "buku" ? COLORS.primarySoft : COLORS.warningSoft,
                    }}
                >
                    {item.category}
                </Text>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    imageWrapper: {
        position: "relative",
        width: "100%",
    },
    placeholderBox: {
        backgroundColor: COLORS.chipBg,
        justifyContent: "center",
        alignItems: "center",
    },
    placeholderText: {
        fontSize: 11,
        color: COLORS.textMuted,
        marginTop: SPACING.xs,
    },
    sampleBadge: {
        position: "absolute",
        top: SPACING.sm,
        left: SPACING.sm,
        backgroundColor: "rgba(15, 23, 42, 0.78)",
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: RADIUS.xs,
    },
    sampleBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 0.2,
    },
    sellerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 2,
    },
    sellerText: {
        flex: 1,
    },
});
