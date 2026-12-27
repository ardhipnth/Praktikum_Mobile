import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS, SPACING } from "../constants/theme";

export type Coords = {
    latitude: number;
    longitude: number;
};

type LocationFieldProps = {
    value: Coords | null;
    onChange: (v: Coords | null) => void;
};

export default function LocationField({ value, onChange }: LocationFieldProps) {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleGetLocation = async () => {
        setLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== "granted") {
                Alert.alert(
                    "Izin Lokasi Ditolak",
                    "Aplikasi memerlukan izin lokasi agar Anda dapat menandai titik COD barang untuk pembeli."
                );
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            setLocation(currentLocation);
            onChange({
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
            });
        } catch (err) {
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
        setLocation(null);
        onChange(null);
    };

    return (
        <View style={s.box}>
            <Pressable
                style={[s.button, loading && s.buttonDisabled]}
                onPress={handleGetLocation}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <>
                        <Ionicons name="location-outline" size={16} color={COLORS.white} />
                        <Text style={s.buttonText}>Gunakan Lokasi Saya</Text>
                    </>
                )}
            </Pressable>

            {location && (
                <View style={s.infoBox}>
                    <Text style={s.infoTitle}>Titik COD Terpilih</Text>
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

            {!location && (
                <Text style={s.placeholderText}>
                    {value
                        ? `Koordinat tersimpan: ${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`
                        : "Lokasi belum diambil (opsional)."}
                </Text>
            )}

            {(location || value) && (
                <Pressable style={s.clearButton} onPress={handleClearLocation} disabled={loading}>
                    <Ionicons name="close-circle-outline" size={15} color={COLORS.danger} />
                    <Text style={s.clearButtonText}>Hapus Lokasi</Text>
                </Pressable>
            )}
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
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 11,
        paddingHorizontal: SPACING.md,
        borderRadius: RADIUS.sm,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: COLORS.white,
        fontWeight: "bold",
        fontSize: 13,
    },
    infoBox: {
        marginTop: SPACING.md,
        padding: 10,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        gap: 2,
    },
    infoTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: COLORS.textPrimary,
        marginBottom: 2,
    },
    infoText: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },
    placeholderText: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 10,
    },
    clearButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        marginTop: 10,
        paddingVertical: 8,
        paddingHorizontal: SPACING.md,
        borderRadius: RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.danger,
    },
    clearButtonText: {
        color: COLORS.danger,
        fontWeight: "bold",
        fontSize: 13,
    },
});
