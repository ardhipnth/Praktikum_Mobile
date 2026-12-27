import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS, SPACING } from "../constants/theme";

type Props = { message: string; onRetry?: () => void };

export default function ErrorMessage({ message, onRetry }: Props) {
    return (
        <View style={s.container}>
            <Ionicons name="alert-circle-outline" size={40} color={COLORS.danger} />
            <Text style={s.text}>{message}</Text>
            {onRetry && (
                <Pressable style={s.button} onPress={onRetry}>
                    <Ionicons name="refresh-outline" size={16} color={COLORS.white} />
                    <Text style={s.buttonText}>Coba Lagi</Text>
                </Pressable>
            )}
        </View>
    );
}

const s = StyleSheet.create({
    container: {
        padding: SPACING.xxl,
        alignItems: "center",
        gap: SPACING.sm,
    },
    text: {
        color: COLORS.danger,
        textAlign: "center",
        fontSize: 14,
        lineHeight: 20,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 10,
        paddingHorizontal: SPACING.lg,
        borderRadius: RADIUS.sm,
        marginTop: SPACING.xs,
    },
    buttonText: {
        color: COLORS.white,
        fontWeight: "bold",
        fontSize: 14,
    },
});
