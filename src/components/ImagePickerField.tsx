import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS, SPACING } from "../constants/theme";

type ImagePickerFieldProps = {
    value: string | null;
    onChange: (uri: string | null) => void;
};

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [4, 3],
    // Kompresi 0.7 agar ukuran file wajar saat di-upload ke Supabase Storage
    quality: 0.7,
    allowsMultipleSelection: false,
};

export default function ImagePickerField({ value, onChange }: ImagePickerFieldProps) {
    const [picking, setPicking] = useState<boolean>(false);

    const handlePickImage = async (source: "gallery" | "camera") => {
        setPicking(true);
        try {
            const permission =
                source === "gallery"
                    ? await ImagePicker.requestMediaLibraryPermissionsAsync()
                    : await ImagePicker.requestCameraPermissionsAsync();

            if (permission.status !== "granted") {
                const target = source === "gallery" ? "galeri" : "kamera";
                Alert.alert(
                    "Izin Ditolak",
                    `Izinkan akses ${target} di pengaturan perangkat untuk menambahkan foto.`
                );
                return;
            }

            const result =
                source === "gallery"
                    ? await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS)
                    : await ImagePicker.launchCameraAsync(PICKER_OPTIONS);

            if (result.canceled) {
                return;
            }

            const selectedUri = result.assets?.[0]?.uri ?? null;
            if (!selectedUri) {
                Alert.alert("Gagal", "Foto tidak ditemukan. Silakan coba lagi.");
                return;
            }

            onChange(selectedUri);
        } catch (err) {
            Alert.alert(
                "Gagal",
                err instanceof Error ? err.message : "Terjadi kesalahan saat memilih foto."
            );
        } finally {
            setPicking(false);
        }
    };

    const handleClearImage = () => {
        onChange(null);
    };

    return (
        <View style={s.box}>
            {value ? (
                <View style={s.previewWrapper}>
                    <Image source={{ uri: value }} style={s.preview} resizeMode="cover" />
                    <Pressable style={s.clearButton} onPress={handleClearImage} disabled={picking}>
                        <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
                        <Text style={s.clearButtonText}>Hapus Foto</Text>
                    </Pressable>
                </View>
            ) : (
                <View style={s.placeholderBox}>
                    <Ionicons name="image-outline" size={30} color={COLORS.textSubtle} />
                    <Text style={s.placeholderText}>Belum ada foto barang dipilih</Text>
                </View>
            )}

            <View style={s.buttonRow}>
                <Pressable
                    style={[s.actionButton, picking && s.disabledButton]}
                    onPress={() => handlePickImage("gallery")}
                    disabled={picking}
                >
                    <Ionicons name="images-outline" size={16} color={COLORS.white} />
                    <Text style={s.actionButtonText}>Galeri</Text>
                </Pressable>

                <Pressable
                    style={[s.actionButton, s.cameraButton, picking && s.disabledButton]}
                    onPress={() => handlePickImage("camera")}
                    disabled={picking}
                >
                    <Ionicons name="camera-outline" size={16} color={COLORS.white} />
                    <Text style={s.actionButtonText}>Kamera</Text>
                </Pressable>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    box: {
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.md,
    },
    previewWrapper: {
        alignItems: "center",
        marginBottom: SPACING.md,
    },
    preview: {
        width: "100%",
        height: 180,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.chipBg,
    },
    clearButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: SPACING.sm,
        paddingVertical: 6,
        paddingHorizontal: SPACING.md,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.dangerSoft,
    },
    clearButtonText: {
        fontSize: 12,
        fontWeight: "bold",
        color: COLORS.danger,
    },
    placeholderBox: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: SPACING.lg,
        marginBottom: SPACING.sm,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.surfaceMuted,
        gap: 4,
    },
    placeholderText: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
    },
    buttonRow: {
        flexDirection: "row",
        gap: SPACING.sm,
    },
    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 11,
        borderRadius: RADIUS.sm,
    },
    cameraButton: {
        backgroundColor: COLORS.secondary,
    },
    disabledButton: {
        opacity: 0.6,
    },
    actionButtonText: {
        color: COLORS.white,
        fontWeight: "bold",
        fontSize: 13,
    },
});
