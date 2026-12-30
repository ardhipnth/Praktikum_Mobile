import { Ionicons } from "@expo/vector-icons";
import * as LocalAuthentication from "expo-local-authentication";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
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
import ErrorMessage from "../../components/ErrorMessage";
import ImagePickerField from "../../components/ImagePickerField";
import Loading from "../../components/Loading";
import LocationField, { Coords } from "../../components/LocationField";
import { CATEGORIES, Category } from "../../constants/categories";
import { styles } from "../../constants/styles";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { uploadImage } from "../../lib/uploadImage";
import {
    deleteListing,
    getListingById,
    setListingStatus,
    updateListing,
} from "../../services/listingService";
import { ListingStatus } from "../../types/product";
import { validateWhatsappContact } from "../../utils/products";

export default function KelolaBarang() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user, isAdmin } = useAuth();
    const insets = useSafeAreaInsets();

    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState<number>(0);

    const [ownerId, setOwnerId] = useState<string | undefined>(undefined);
    const [status, setStatus] = useState<ListingStatus>("tersedia");
    const [name, setName] = useState<string>("");
    const [price, setPrice] = useState<string>("");
    const [category, setCategory] = useState<Category>("buku");
    const [contact, setContact] = useState<string>("");
    const [note, setNote] = useState<string>("");
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [coords, setCoords] = useState<Coords | null>(null);

    useEffect(() => {
        if (!id) {
            setError("ID barang tidak valid.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        getListingById(id)
            .then((item) => {
                setOwnerId(item.ownerId);
                setStatus(item.status ?? "tersedia");
                setName(item.name);
                setPrice(String(item.price));
                setCategory(item.category);
                setContact(item.contact ?? "");
                setNote(item.note ?? "");
                const existingImg = item.image_url || item.image || null;
                setImageUri(existingImg);
                setOriginalImageUrl(existingImg);
                if (item.latitude != null && item.longitude != null) {
                    setCoords({ latitude: item.latitude, longitude: item.longitude });
                } else {
                    setCoords(null);
                }
            })
            .catch((err) => {
                setError(err instanceof Error ? err.message : "Gagal memuat data barang.");
            })
            .finally(() => setLoading(false));
    }, [id, reloadKey]);

    const canManage = isAdmin || (!!user?.id && ownerId === user.id);

    const handleSave = async () => {
        if (!id) return;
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

        setSaving(true);
        try {
            let finalImageUrl: string | null = imageUri;
            if (imageUri && imageUri !== originalImageUrl && !/^https?:\/\//i.test(imageUri)) {
                finalImageUrl = await uploadImage(imageUri);
            }

            await updateListing(id, {
                name: cleanName,
                price: priceNumber,
                category,
                note: note.trim() || null,
                contact: cleanContact || null,
                image_url: finalImageUrl,
                latitude: coords?.latitude ?? null,
                longitude: coords?.longitude ?? null,
            });
            setOriginalImageUrl(finalImageUrl);
            Alert.alert("Berhasil", "Perubahan barang telah disimpan.");
        } catch (err) {
            Alert.alert("Gagal", err instanceof Error ? err.message : "Gagal menyimpan perubahan.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleSold = async () => {
        if (!id) return;
        const nextStatus: ListingStatus = status === "terjual" ? "tersedia" : "terjual";
        setSaving(true);
        try {
            await setListingStatus(id, nextStatus);
            setStatus(nextStatus);
            Alert.alert(
                "Berhasil",
                nextStatus === "terjual"
                    ? "Barang ditandai terjual dan disembunyikan dari beranda."
                    : "Barang kembali tersedia di beranda."
            );
        } catch (err) {
            Alert.alert("Gagal", err instanceof Error ? err.message : "Gagal mengubah status.");
        } finally {
            setSaving(false);
        }
    };

    const executeDelete = async () => {
        if (!id) return;
        setSaving(true);
        try {
            await deleteListing(id);
            Alert.alert("Berhasil", "Barang berhasil dihapus.", [
                { text: "OK", onPress: () => router.replace("/") },
            ]);
        } catch (err) {
            Alert.alert("Gagal", err instanceof Error ? err.message : "Gagal menghapus barang.");
        } finally {
            setSaving(false);
        }
    };

    const confirmDeleteWithAlert = () => {
        Alert.alert(
            "Hapus Barang",
            "Yakin ingin menghapus barang ini secara permanen?",
            [
                { text: "Batal", style: "cancel" },
                { text: "Hapus", style: "destructive", onPress: executeDelete },
            ]
        );
    };

    const handleDelete = async () => {
        try {
            const [hasHardware, isEnrolled, enrolledLevel] = await Promise.all([
                LocalAuthentication.hasHardwareAsync(),
                LocalAuthentication.isEnrolledAsync(),
                LocalAuthentication.getEnrolledLevelAsync(),
            ]);

            const canUseDeviceAuth =
                (hasHardware && isEnrolled) ||
                enrolledLevel !== LocalAuthentication.SecurityLevel.NONE;

            if (!canUseDeviceAuth) {
                confirmDeleteWithAlert();
                return;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: "Konfirmasi hapus barang",
                cancelLabel: "Batal",
                disableDeviceFallback: false,
            });

            if (result.success) {
                await executeDelete();
            } else if (
                result.error === "not_enrolled" ||
                result.error === "passcode_not_set" ||
                result.error === "not_available"
            ) {
                confirmDeleteWithAlert();
            }
        } catch {
            confirmDeleteWithAlert();
        }
    };

    if (loading) {
        return (
            <View style={s.center}>
                <Loading message="Memuat data barang..." />
            </View>
        );
    }

    if (error) {
        return (
            <View style={s.center}>
                <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />
            </View>
        );
    }

    if (!canManage) {
        return (
            <View style={s.center}>
                <Ionicons name="lock-closed-outline" size={44} color={COLORS.danger} />
                <Text style={s.forbiddenTitle}>Akses Ditolak</Text>
                <Text style={s.forbiddenDesc}>
                    Anda tidak memiliki izin untuk mengelola barang ini.
                </Text>
                <Pressable style={styles.primaryButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back-outline" size={18} color={COLORS.white} />
                    <Text style={styles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[
                s.content,
                { paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.lg },
            ]}
            keyboardShouldPersistTaps="handled"
        >
            <View style={s.statusBanner}>
                <Ionicons
                    name={status === "terjual" ? "checkmark-done-circle-outline" : "pricetag-outline"}
                    size={18}
                    color={status === "terjual" ? COLORS.danger : COLORS.success}
                />
                <Text style={s.statusBannerText}>
                    Status saat ini:{" "}
                    <Text style={s.statusBold}>
                        {status === "terjual"
                            ? "Terjual"
                            : status === "disembunyikan"
                              ? "Disembunyikan"
                              : "Tersedia"}
                    </Text>
                </Text>
            </View>

            <Text style={styles.inputLabel}>Nama barang</Text>
            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Nama barang"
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
            <View style={[styles.chipRow, { rowGap: SPACING.sm }]}>
                {CATEGORIES.map((cat) => {
                    const active = category === cat.key;
                    return (
                        <Pressable
                            key={cat.key}
                            style={[styles.chip, s.catChip, active && styles.chipActive]}
                            onPress={() => setCategory(cat.key)}
                        >
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                {cat.label}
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
                Format diawali 62 tanpa tanda + atau spasi. Nomor ini terlihat publik.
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

            <View style={s.actions}>
                <Pressable
                    style={[styles.primaryButton, saving && styles.disabledButton]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <>
                            <Ionicons name="save-outline" size={18} color={COLORS.white} />
                            <Text style={styles.buttonText}>Simpan Perubahan</Text>
                        </>
                    )}
                </Pressable>

                <Pressable
                    style={[
                        styles.outlineButton,
                        status === "terjual" ? s.availableOutline : s.soldOutline,
                        saving && styles.disabledButton,
                    ]}
                    onPress={handleToggleSold}
                    disabled={saving}
                >
                    <Ionicons
                        name={status === "terjual" ? "refresh-outline" : "checkmark-done-outline"}
                        size={18}
                        color={status === "terjual" ? COLORS.success : COLORS.warning}
                    />
                    <Text
                        style={[
                            styles.outlineButtonText,
                            { color: status === "terjual" ? COLORS.success : COLORS.warning },
                        ]}
                    >
                        {status === "terjual" ? "Tandai Tersedia" : "Tandai Terjual"}
                    </Text>
                </Pressable>

                <Pressable
                    style={[styles.dangerButton, saving && styles.disabledButton]}
                    onPress={handleDelete}
                    disabled={saving}
                >
                    <Ionicons name="trash-outline" size={18} color={COLORS.white} />
                    <Text style={styles.buttonText}>Hapus Barang</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const s = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: COLORS.background,
        padding: SPACING.xl,
        gap: SPACING.sm,
    },
    content: {
        padding: SPACING.lg,
    },
    statusBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.lg,
    },
    statusBannerText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    statusBold: {
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    catChip: {
        marginBottom: SPACING.sm,
    },
    textArea: {
        height: 88,
        textAlignVertical: "top",
    },
    actions: {
        gap: SPACING.md,
        marginTop: SPACING.xs,
    },
    soldOutline: {
        borderColor: COLORS.warning,
    },
    availableOutline: {
        borderColor: COLORS.success,
    },
    forbiddenTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: COLORS.textPrimary,
    },
    forbiddenDesc: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: "center",
        marginBottom: SPACING.sm,
    },
});
