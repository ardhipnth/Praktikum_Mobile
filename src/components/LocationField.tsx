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
import { StyleSheet, Text, View } from "react-native";

export type Coords = {
    latitude: number;
    longitude: number;
};

type LocationFieldProps = {
    value: Coords | null;
    onChange: (v: Coords | null) => void;
};

// --- 1.2 Export Default Function ---
export default function LocationField({ value, onChange: _onChange }: LocationFieldProps) {
    // --- 2.1 State ---
    // Belum ada state lokal; logika expo-location akan ditambahkan oleh anggota lain.

    // --- 2.2 Function ---
    // Placeholder handler; penanganan permission, cancel, dan error akan diisi nanti.

    // --- 2.3 Main Render ---
    return (
        <View style={s.box}>
            {/* Tangani state null dengan aman agar komponen tidak crash */}
            <Text style={s.placeholderText}>
                {value
                    ? `Koordinat: ${value.latitude}, ${value.longitude}`
                    : "Placeholder Lokasi Barang (belum ada koordinat)"}
            </Text>
        </View>
    );
}

// --- 1.3 Stylesheet ---
const s = StyleSheet.create({
    box: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderStyle: "dashed",
        backgroundColor: "#ffffff",
        padding: 14,
        borderRadius: 10,
        marginBottom: 14,
        alignItems: "center",
    },
    placeholderText: {
        fontSize: 13,
        color: "#64748b",
        textAlign: "center",
    },
});
