/**
 * ============================================================================
 * TABLE OF CONTENTS - ImagePickerField.tsx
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
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";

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

// --- 1.2 Export Default Function ---
export default function ImagePickerField({ value, onChange }: ImagePickerFieldProps) {
    // --- 2.1 State ---
    const [picking, setPicking] = useState<boolean>(false);

    // --- 2.2 Function ---
    const handlePickImage = async (source: "gallery" | "camera") => {
        setPicking(true);
        try {
            // Minta izin sesuai sumber foto dan cek statusnya sebelum membuka picker
            const permission =
                source === "gallery"
                    ? await ImagePicker.requestMediaLibraryPermissionsAsync()
                    : await ImagePicker.requestCameraPermissionsAsync();

            // Tangani jika permission ditolak agar aplikasi tidak crash
            if (permission.status !== "granted") {
                const target = source === "gallery" ? "galeri" : "kamera";
                Alert.alert("Izin Ditolak", `Izinkan akses ${target} di pengaturan perangkat untuk menambahkan foto.`);
                return;
            }

            const result =
                source === "gallery"
                    ? await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS)
                    : await ImagePicker.launchCameraAsync(PICKER_OPTIONS);

            // Tangani jika user membatalkan pemilihan/pengambilan foto
            if (result.canceled) {
                return;
            }

            // Tangani state null atau array assets kosong secara aman
            const selectedUri = result.assets?.[0]?.uri ?? null;
            if (!selectedUri) {
                Alert.alert("Gagal", "Foto tidak ditemukan. Silakan coba lagi.");
                return;
            }

            onChange(selectedUri);
        } catch (err) {
            Alert.alert("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan saat memilih foto.");
        } finally {
            setPicking(false);
        }
    };

    const handleClearImage = () => {
        onChange(null);
    };

    // --- 2.3 Main Render ---
    return (
        <View style={s.box}>
            {/* Tangani state null: tampilkan preview jika ada URI, atau teks placeholder jika belum */}
            {value ? (
                <View style={s.previewWrapper}>
                    <Image source={{ uri: value }} style={s.preview} resizeMode="cover" />
                    <Pressable style={s.clearButton} onPress={handleClearImage} disabled={picking}>
                        <Text style={s.clearButtonText}>Hapus Foto</Text>
                    </Pressable>
                </View>
            ) : (
                <Text style={s.placeholderText}>Belum ada foto barang dipilih</Text>
            )}

            <View style={s.buttonRow}>
                <Pressable
                    style={[s.actionButton, picking && s.disabledButton]}
                    onPress={() => handlePickImage("gallery")}
                    disabled={picking}
                >
                    <Text style={s.actionButtonText}>Pilih dari Galeri</Text>
                </Pressable>

                <Pressable
                    style={[s.actionButton, s.cameraButton, picking && s.disabledButton]}
                    onPress={() => handlePickImage("camera")}
                    disabled={picking}
                >
                    <Text style={s.actionButtonText}>Ambil Foto</Text>
                </Pressable>
            </View>
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    box: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        backgroundColor: "#ffffff",
        padding: 12,
        borderRadius: 10,
        marginBottom: 14,
    },
    previewWrapper: {
        alignItems: "center",
        marginBottom: 10,
    },
    preview: {
        width: "100%",
        height: 180,
        borderRadius: 8,
        backgroundColor: "#e2e8f0",
    },
    clearButton: {
        marginTop: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: "#fee2e2",
    },
    clearButtonText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#dc2626",
    },
    placeholderText: {
        fontSize: 13,
        color: "#64748b",
        textAlign: "center",
        paddingVertical: 14,
        marginBottom: 10,
    },
    buttonRow: {
        flexDirection: "row",
        gap: 8,
    },
    actionButton: {
        flex: 1,
        backgroundColor: "#2563eb",
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    cameraButton: {
        backgroundColor: "#0f766e",
    },
    disabledButton: {
        opacity: 0.6,
    },
    actionButtonText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 13,
    },
});
