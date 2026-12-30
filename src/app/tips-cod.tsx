import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";

const TIPS = [
    {
        icon: "people-outline" as const,
        title: "Bertemu di tempat ramai di kampus",
        desc: "Pilih lokasi terbuka dan ramai seperti kantin, perpustakaan, atau lobi fakultas saat transaksi.",
    },
    {
        icon: "checkmark-circle-outline" as const,
        title: "Cek barang sebelum bayar",
        desc: "Periksa kondisi fisik, fungsi, dan kelengkapan barang secara langsung sebelum menyerahkan uang.",
    },
    {
        icon: "shield-outline" as const,
        title: "Jangan transfer uang muka",
        desc: "Hindari mengirim uang muka atau DP ke orang yang belum dikenal sebelum melihat barangnya langsung.",
    },
];

export default function TipsCod() {
    const insets = useSafeAreaInsets();

    return (
        <ScrollView
            style={s.container}
            contentContainerStyle={[
                s.content,
                { paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.lg },
            ]}
        >
            <View style={s.banner}>
                <Ionicons name="shield-checkmark-outline" size={28} color={COLORS.accentDark} />
                <Text style={s.bannerTitle}>Panduan COD Aman di Kampus</Text>
            </View>

            {TIPS.map((tip, idx) => (
                <View key={idx} style={s.card}>
                    <View style={s.iconWrap}>
                        <Ionicons name={tip.icon} size={22} color={COLORS.primary} />
                    </View>
                    <View style={s.textWrap}>
                        <Text style={s.cardTitle}>{tip.title}</Text>
                        <Text style={s.cardDesc}>{tip.desc}</Text>
                    </View>
                </View>
            ))}

            <Pressable style={s.backBtn} onPress={() => router.back()}>
                <Text style={s.backText}>Mengerti</Text>
            </Pressable>
        </ScrollView>
    );
}

const s = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    banner: {
        backgroundColor: COLORS.accentSoft,
        borderRadius: RADIUS.card,
        padding: SPACING.lg,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
    },
    bannerTitle: {
        flex: 1,
        fontSize: 16,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        padding: SPACING.lg,
        flexDirection: "row",
        alignItems: "flex-start",
        gap: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        ...SHADOWS.soft,
    },
    iconWrap: {
        width: 40,
        height: 40,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.primarySoft,
        alignItems: "center",
        justifyContent: "center",
    },
    textWrap: {
        flex: 1,
        gap: 4,
    },
    cardTitle: {
        fontSize: 15,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    cardDesc: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        lineHeight: 19,
    },
    backBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 13,
        borderRadius: RADIUS.md,
        alignItems: "center",
        marginTop: SPACING.sm,
    },
    backText: {
        color: COLORS.white,
        fontSize: 14,
        fontFamily: FONTS.bold,
    },
});
