import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { detailStyles } from "../../constants/detailStyles";
import { isFavorite, toggleFavorite } from "../../services/favoriteService";
import { getProductDetail } from "../../services/productService";
import { Product } from "../../types/product";
import { formatRupiah } from "../../utils/format";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [favorite, setFavorite] = useState<boolean>(false);

  // Ambil detail barang (pakai .then / .catch / .finally)
  useEffect(() => {
    getProductDetail(id)
      .then((result) => setProduct(result))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [id]);

  // Baca status favorit yang tersimpan (inilah perbaikan bug favorit)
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

  return (
    <ScrollView style={detailStyles.container}>
      {product.image ? (
        <Image
          source={{ uri: product.image }}
          style={detailStyles.image}
          resizeMode="contain"
        />
      ) : (
        <View style={[detailStyles.image, { justifyContent: "center", alignItems: "center" }]}>
          <Ionicons name="image-outline" size={48} color="#94a3b8" />
          <Text style={{ color: "#64748b", marginTop: 6 }}>Belum ada foto</Text>
        </View>
      )}
      <View style={detailStyles.body}>
        <Text style={detailStyles.name}>{product.name}</Text>
        <Text style={detailStyles.price}>{formatRupiah(product.price)}</Text>
        <Text style={detailStyles.seller}>Penjual: {product.seller}</Text>
        {product.note && <Text style={detailStyles.note}>Catatan: {product.note}</Text>}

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
