/**
 * ============================================================================
 * TABLE OF CONTENTS - LocationField.tsx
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
import * as Location from "expo-location";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";

export type Coords = {
    latitude: number;
    longitude: number;
};

type LocationFieldProps = {
    value: Coords | null;
    onChange: (v: Coords | null) => void;
};

// --- 1.2 Export Default Function ---
export default function LocationField({ value, onChange }: LocationFieldProps) {
    // --- 2.1 State ---
    // State lokasi lengkap dari expo-location; bernilai null jika belum diambil atau sudah dihapus
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    // State loading agar tombol tidak ditekan berulang kali saat GPS sedang mengambil koordinat
    const [loading, setLoading] = useState<boolean>(false);

    // --- 2.2 Function ---
    const handleGetLocation = async () => {
        setLoading(true);
        try {
            // Minta izin akses lokasi foreground terlebih dahulu sebelum membaca GPS
            const { status } = await Location.requestForegroundPermissionsAsync();

            // Jika izin ditolak atau user membatalkan dialog izin, hentikan proses dengan aman
            if (status !== "granted") {
                Alert.alert(
                    "Izin Lokasi Ditolak",
                    "Aplikasi memerlukan izin lokasi agar Anda dapat menandai titik COD barang untuk pembeli."
                );
                return;
            }

            // Ambil posisi perangkat saat ini (Balanced cepat dan stabil di Expo Go dalam ruangan)
            const currentLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            // Simpan objek LocationObject ke state lokal dan kirim koordinat ke form induk
            setLocation(currentLocation);
            onChange({
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
            });
        } catch (err) {
            // Tangani error jika layanan GPS mati, timeout, atau dibatalkan oleh pengguna
            Alert.alert(
                "Gagal Mengambil Lokasi",
                err instanceof Error
                    ? `${err.message}. Pastikan GPS / layanan lokasi perangkat aktif.`
                    : "Pastikan GPS / layanan lokasi perangkat aktif lalu coba lagi."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClearLocation = () => {
        // Kembalikan state lokal dan state form menjadi null karena lokasi COD bersifat opsional
        setLocation(null);
        onChange(null);
    };

    // --- 2.3 Main Render ---
    return (
        <View style={s.box}>
            <Pressable
                style={[s.button, loading && s.buttonDisabled]}
                onPress={handleGetLocation}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text style={s.buttonText}>Gunakan Lokasi Saya</Text>
                )}
            </Pressable>

            {/* Tampilkan detail koordinat hanya jika objek location sudah terisi (bukan null) */}
            {location && (
                <View style={s.infoBox}>
                    <Text style={s.infoTitle}>Titik COD Terpilih:</Text>
                    <Text style={s.infoText}>Latitude: {location.coords.latitude.toFixed(6)}</Text>
                    <Text style={s.infoText}>Longitude: {location.coords.longitude.toFixed(6)}</Text>
                    <Text style={s.infoText}>
                        Akurasi:{" "}
                        {location.coords.accuracy !== null
                            ? `${location.coords.accuracy.toFixed(1)} meter`
                            : "Tidak tersedia"}
                    </Text>
                </View>
            )}

            {/* Tangani state null dengan aman saat lokasi belum diambil */}
            {!location && (
                <Text style={s.placeholderText}>
                    {value
                        ? `Koordinat tersimpan: ${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`
                        : "Lokasi belum diambil (opsional)."}
                </Text>
            )}

            {/* Tombol hapus hanya muncul jika lokasi atau koordinat sudah ada */}
            {(location || value) && (
                <Pressable style={s.clearButton} onPress={handleClearLocation} disabled={loading}>
                    <Text style={s.clearButtonText}>Hapus Lokasi</Text>
                </Pressable>
            )}
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    box: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        backgroundColor: "#ffffff",
        padding: 14,
        borderRadius: 10,
        marginBottom: 14,
    },
    button: {
        backgroundColor: "#2563eb",
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 14,
    },
    infoBox: {
        marginTop: 12,
        padding: 10,
        borderRadius: 8,
        backgroundColor: "#f8fafc",
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    infoTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#0f172a",
        marginBottom: 4,
    },
    infoText: {
        fontSize: 13,
        color: "#334155",
        marginTop: 2,
    },
    placeholderText: {
        fontSize: 13,
        color: "#64748b",
        textAlign: "center",
        marginTop: 10,
    },
    clearButton: {
        marginTop: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#dc2626",
        alignItems: "center",
    },
    clearButtonText: {
        color: "#dc2626",
        fontWeight: "bold",
        fontSize: 13,
    },
});
