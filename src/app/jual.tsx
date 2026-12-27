import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ImagePickerField from "../components/ImagePickerField";
import LocationField, { Coords } from "../components/LocationField";
import { styles } from "../constants/styles";
import { COLORS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { notifyItemPosted } from "../lib/marketNotifications";
import { uploadImage } from "../lib/uploadImage";
import { addListing } from "../services/listingService";
import { Category } from "../types/product";
import { validateWhatsappContact } from "../utils/products";

const categories: Category[] = ["buku", "elektronik", "pakaian", "perabot"];

export default function Jual() {
    const { user, profile } = useAuth();
    const insets = useSafeAreaInsets();

    const [name, setName] = useState<string>("");
    const [price, setPrice] = useState<string>("");
    const [contact, setContact] = useState<string>("");
    const [note, setNote] = useState<string>("");
    const [category, setCategory] = useState<Category>("buku");
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [coords, setCoords] = useState<Coords | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleSave = async () => {
        const cleanName = name.trim();
        const priceNumber = parseInt(price.trim(), 10);
        const cleanContact = contact.trim();

        if (!cleanName) {
            Alert.alert("Gagal", "Nama barang wajib diisi.");
            return;
        }
        if (isNaN(priceNumber) || priceNumber <= 0) {
            Alert.alert("Gagal", "Harga harus berupa angka lebih dari 0.");
            return;
        }
        const contactError = validateWhatsappContact(cleanContact);
        if (contactError) {
            Alert.alert("Nomor WhatsApp Tidak Valid", contactError);
            return;
        }

        setLoading(true);
        try {
            const uploadedImageUrl = imageUri ? await uploadImage(imageUri) : null;

            const rowId = await addListing({
                name: cleanName,
                price: priceNumber,
                category,
                note: note.trim() || undefined,
                seller_name:
                    profile?.name ?? user?.user_metadata?.name ?? user?.email ?? "Mahasiswa",
                image_url: uploadedImageUrl,
                latitude: coords?.latitude ?? null,
                longitude: coords?.longitude ?? null,
                contact: cleanContact || undefined,
            });

            await notifyItemPosted(`db-${rowId}`, cleanName);

            Alert.alert("Berhasil", "Barang berhasil dijual.");
            router.back();
        } catch (err) {
            Alert.alert("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[
                s.content,
                { paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.lg },
            ]}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.inputLabel}>Nama barang</Text>
            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Kipas angin kos"
                placeholderTextColor={COLORS.textSubtle}
            />

            <Text style={styles.inputLabel}>Harga (Rp)</Text>
            <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder="Contoh: 50000"
                placeholderTextColor={COLORS.textSubtle}
                keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Kategori</Text>
            <View style={styles.chipRow}>
                {categories.map((cat) => {
                    const active = category === cat;
                    return (
                        <Pressable
                            key={cat}
                            style={[styles.chip, s.catChip, active && styles.chipActive]}
                            onPress={() => setCategory(cat)}
                        >
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                {cat}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            <Text style={styles.inputLabel}>Nomor WhatsApp (opsional)</Text>
            <TextInput
                style={styles.input}
                value={contact}
                onChangeText={setContact}
                placeholder="Contoh: 6281234567890"
                placeholderTextColor={COLORS.textSubtle}
                keyboardType="phone-pad"
            />
            <Text style={styles.helperText}>
                Gunakan format diawali 62 tanpa tanda + atau spasi. Nomor ini akan terlihat publik
                oleh pengguna lain agar pembeli dapat menghubungi Anda.
            </Text>

            <Text style={styles.inputLabel}>Catatan (opsional)</Text>
            <TextInput
                style={[styles.input, s.textArea]}
                value={note}
                onChangeText={setNote}
                placeholder="Kondisi barang, alasan dijual, dan lain-lain"
                placeholderTextColor={COLORS.textSubtle}
                multiline
            />

            <Text style={styles.inputLabel}>Foto barang (opsional)</Text>
            <ImagePickerField value={imageUri} onChange={setImageUri} />

            <Text style={styles.inputLabel}>Lokasi barang (opsional)</Text>
            <LocationField value={coords} onChange={setCoords} />

            <Pressable
                style={[styles.successButton, s.submitButton, loading && styles.disabledButton]}
                onPress={handleSave}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <>
                        <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.white} />
                        <Text style={styles.buttonText}>Jual Barang</Text>
                    </>
                )}
            </Pressable>
        </ScrollView>
    );
}

const s = StyleSheet.create({
    content: {
        padding: SPACING.lg,
    },
    catChip: {
        marginBottom: SPACING.sm,
    },
    textArea: {
        height: 88,
        textAlignVertical: "top",
    },
    submitButton: {
        marginTop: SPACING.xs,
    },
});
