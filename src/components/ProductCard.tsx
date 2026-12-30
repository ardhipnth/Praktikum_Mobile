import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";
import { getCategoryMeta } from "../constants/categories";
import { styles } from "../constants/styles";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";
import { isSampleProduct } from "../utils/products";

export default function ProductCard({
    item,
    compact = false,
}: {
    item: Product;
    compact?: boolean;
}) {
    const imageUri = item.image_url || item.image || null;
    const isSample = isSampleProduct(item.id);
    const catMeta = getCategoryMeta(item.category);

    return (
        <View style={styles.card}>
            <View style={s.imageWrapper}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.cardImage, s.placeholderBox]}>
                        <Ionicons name="image-outline" size={32} color={COLORS.textSubtle} />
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
                <Text style={styles.productName} numberOfLines={compact ? 1 : 2}>
                    {item.name}
                </Text>
                {!compact && (
                    <>
                        <Text style={styles.seller} numberOfLines={1}>
                            {item.seller}
                        </Text>
                        <View style={[s.catBadge, { backgroundColor: catMeta.bg }]}>
                            <Text style={[s.catBadgeText, { color: catMeta.color }]}>
                                {catMeta.label}
                            </Text>
                        </View>
                    </>
                )}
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
        backgroundColor: COLORS.placeholder,
        justifyContent: "center",
        alignItems: "center",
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
        fontFamily: FONTS.bold,
        letterSpacing: 0.2,
    },
    catBadge: {
        alignSelf: "flex-start",
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: RADIUS.xs,
        marginTop: 4,
    },
    catBadgeText: {
        fontSize: 10,
        fontFamily: FONTS.semibold,
    },
});
