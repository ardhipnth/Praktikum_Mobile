import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING } from "../constants/theme";

export default function Loading({ message = "Memuat..." }: { message?: string }) {
    return (
        <View style={s.container}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={s.text}>{message}</Text>
        </View>
    );
}

const s = StyleSheet.create({
    container: {
        padding: SPACING.xxl,
        alignItems: "center",
        justifyContent: "center",
        gap: SPACING.sm,
    },
    text: {
        fontSize: 14,
        color: COLORS.textMuted,
    },
});
