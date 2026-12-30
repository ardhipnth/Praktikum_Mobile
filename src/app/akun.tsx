import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomNav, { BOTTOM_NAV_HEIGHT } from "../components/BottomNav";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

export default function Akun() {
    const { user, profile, isAdmin } = useAuth();
    const insets = useSafeAreaInsets();

    const displayName =
        profile?.name ||
        (typeof user?.user_metadata?.name === "string" && user.user_metadata.name.trim()) ||
        "Mahasiswa";
    const email = user?.email ?? "-";
    const roleLabel = isAdmin ? "Admin" : "Mahasiswa";

    const handleLogout = () => {
        Alert.alert("Keluar", "Yakin ingin keluar dari akun?", [
            { text: "Batal", style: "cancel" },
            {
                text: "Keluar",
                style: "destructive",
                onPress: async () => {
                    await supabase.auth.signOut();
                },
            },
        ]);
    };

    return (
        <View style={s.root}>
            <View style={[s.header, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.xs }]}>
                <Text style={s.headerTitle}>Akun</Text>
            </View>

            <ScrollView
                contentContainerStyle={[
                    s.content,
                    {
                        paddingBottom:
                            BOTTOM_NAV_HEIGHT + Math.max(insets.bottom, SPACING.sm) + SPACING.lg,
                    },
                ]}
            >
                <View style={s.profileCard}>
                    <View style={s.avatar}>
                        <Ionicons name="person" size={32} color={COLORS.primary} />
                    </View>
                    <View style={s.profileInfo}>
                        <Text style={s.name}>{displayName}</Text>
                        <Text style={s.email}>{email}</Text>
                        <View style={[s.roleBadge, isAdmin && s.roleBadgeAdmin]}>
                            <Text style={[s.roleText, isAdmin && s.roleTextAdmin]}>
                                {roleLabel}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={s.menuCard}>
                    <Pressable style={s.menuRow} onPress={() => router.push("/tentang")}>
                        <View style={s.menuLeft}>
                            <Ionicons name="information-circle-outline" size={22} color={COLORS.primary} />
                            <Text style={s.menuText}>Tentang Aplikasi</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
                    </Pressable>

                    {isAdmin && (
                        <>
                            <View style={s.divider} />
                            <Pressable style={s.menuRow} onPress={() => router.push("/admin")}>
                                <View style={s.menuLeft}>
                                    <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.primary} />
                                    <Text style={s.menuText}>Panel Admin</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
                            </Pressable>
                        </>
                    )}
                </View>

                <Pressable style={s.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
                    <Text style={s.logoutText}>Keluar</Text>
                </Pressable>
            </ScrollView>

            <BottomNav />
        </View>
    );
}

const s = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.lg,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: FONTS.bold,
        color: COLORS.white,
    },
    content: {
        padding: SPACING.lg,
        gap: SPACING.lg,
    },
    profileCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        padding: SPACING.lg,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        ...SHADOWS.card,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: "center",
        justifyContent: "center",
    },
    profileInfo: {
        flex: 1,
        gap: 3,
    },
    name: {
        fontSize: 17,
        fontFamily: FONTS.bold,
        color: COLORS.textPrimary,
    },
    email: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
    },
    roleBadge: {
        alignSelf: "flex-start",
        marginTop: 4,
        backgroundColor: COLORS.primarySoft,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: RADIUS.pill,
    },
    roleBadgeAdmin: {
        backgroundColor: COLORS.accentSoft,
    },
    roleText: {
        fontSize: 11,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    roleTextAdmin: {
        color: COLORS.accentDark,
    },
    menuCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.card,
        borderWidth: 1,
        borderColor: COLORS.borderLight,
        overflow: "hidden",
        ...SHADOWS.soft,
    },
    menuRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: SPACING.lg,
    },
    menuLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
    },
    menuText: {
        fontSize: 15,
        fontFamily: FONTS.semibold,
        color: COLORS.textPrimary,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.borderLight,
        marginHorizontal: SPACING.lg,
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: SPACING.sm,
        backgroundColor: COLORS.dangerSoft,
        paddingVertical: 14,
        borderRadius: RADIUS.card,
    },
    logoutText: {
        fontSize: 15,
        fontFamily: FONTS.bold,
        color: COLORS.danger,
    },
});
