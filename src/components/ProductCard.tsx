import { Alert, Image, Pressable, Text, View } from "react-native";
import { styles } from "../constants/styles";
import { Product } from "../types/product";
import { formatRupiah } from "../utils/format";

export default function ProductCard({ item }: { item: Product }) {
    return (
        <View style={styles.card}>
            {item.image ? (
                <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="contain" />
            ) : (
                <View style={[styles.cardImage, { backgroundColor: "#e2e8f0", justifyContent: "center", alignItems: "center" }]}>
                    <Text style={{ fontSize: 11, color: "#64748b", textAlign: "center" }}>Tanpa Foto</Text>
                </View>
            )}
            <View style={styles.cardInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productPrice}>{formatRupiah(item.price)}</Text>
                <Text style={styles.seller}>Penjual: {item.seller}</Text>

                <Text
                    style={{
                        alignSelf: "flex-start", fontSize: 11, paddingHorizontal: 8, paddingVertical: 2,
                        borderRadius: 8, marginTop: 4,
                        backgroundColor: item.category === "buku" ? "#dbeafe" : "#fef3c7",
                    }}
                >
                    {item.category}
                </Text>

                <Pressable
                    style={styles.buyButton}
                    onPress={() => Alert.alert("Hubungi Penjual", `Chat ${item.seller} tentang ${item.name}?`)}
                >
                    <Text style={styles.buyText}>Hubungi Penjual</Text>
                </Pressable>
            </View>
        </View>
    );
}