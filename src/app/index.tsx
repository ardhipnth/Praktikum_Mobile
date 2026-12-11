/**
 * ============================================================================
 * TABLE OF CONTENTS - index.tsx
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
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import { styles } from "../constants/styles";
import { getAllProducts } from "../services/productService";
import { Category, Product } from "../types/product";

const categories: Category[] = ["buku", "elektronik", "pakaian", "perabot"];

// --- 1.2 Export Default Function ---
export default function Index() {
    // --- 2.1 State ---
    const [search, setSearch] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState<number>(0);
    const firstFocus = useRef<boolean>(true);

    // --- 2.2 Function ---
    useEffect(() => {
        const load = async () => {
            if (items.length === 0) {
                setLoading(true); // spinner hanya untuk pemuatan pertama
            }
            setError(null);
            try {
                const data = await getAllProducts();
                setItems(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [reloadKey, items.length]);

    // Muat ulang daftar setiap beranda kembali ditampilkan (misalnya setelah menjual barang)
    useFocusEffect(
        useCallback(() => {
            if (firstFocus.current) {
                firstFocus.current = false; // pemuatan pertama sudah ditangani useEffect
                return;
            }
            setReloadKey((k) => k + 1);
        }, [])
    );

    useEffect(() => {
        console.log(`Filter -> cari: "${search}", kategori: ${selectedCategory ?? "semua"}`);
    }, [search, selectedCategory]);

    const filteredProducts = items.filter((p) => {
        const matchName = p.name.toLowerCase().includes(search.toLowerCase());
        const matchCategory = selectedCategory === null || p.category === selectedCategory;
        return matchName && matchCategory;
    });

    // --- 2.3 Main Render ---
    return (
        <View style={[styles.container, s.containerTop]}>
            <Text style={styles.subtitle}>Jual beli barang bekas antar mahasiswa</Text>

            <TextInput
                placeholder="Cari barang..."
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
            />

            <View style={styles.chipRow}>
                {categories.map((cat) => (
                    <Pressable
                        key={cat}
                        style={[styles.chip, selectedCategory === cat && { backgroundColor: "#2563eb" }]}
                        onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                    >
                        <Text style={[styles.chipText, selectedCategory === cat && { color: "white" }]}>
                            {cat}
                        </Text>
                    </Pressable>
                ))}
            </View>

            {loading ? (
                <Loading message="Mengambil barang..." />
            ) : error ? (
                <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />
            ) : (
                <FlatList
                    data={filteredProducts}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={<Text style={styles.subtitle}>Barang tidak ditemukan</Text>}
                    renderItem={({ item }) => (
                        <Pressable onPress={() => router.push(`/produk/${item.id}`)}>
                            <ProductCard item={item} />
                        </Pressable>
                    )}
                />
            )}
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    containerTop: {
        paddingTop: 12,
    },
});
