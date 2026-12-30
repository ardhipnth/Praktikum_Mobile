import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

export const BOTTOM_NAV_HEIGHT = 64;

type TabRoute = "/" | "/favorit" | "/barang-saya" | "/akun";

const TABS: {
    route: TabRoute;
    label: string;
    icon: IconName;
    activeIcon: IconName;
}[] = [
    { route: "/", label: "Beranda", icon: "home-outline", activeIcon: "home" },
    { route: "/favorit", label: "Favorit", icon: "heart-outline", activeIcon: "heart" },
    { route: "/barang-saya", label: "Barang saya", icon: "cube-outline", activeIcon: "cube" },
    { route: "/akun", label: "Akun", icon: "person-outline", activeIcon: "person" },
];

export default function BottomNav() {
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    const handleTabPress = (route: TabRoute) => {
        if (pathname === route) return;
        router.replace(route);
    };

    const renderTab = (tab: (typeof TABS)[number]) => {
        const active = pathname === tab.route;
        return (
            <Pressable
                key={tab.route}
                style={s.tab}
                onPress={() => handleTabPress(tab.route)}
                hitSlop={6}
            >
                <Ionicons
                    name={active ? tab.activeIcon : tab.icon}
                    size={22}
                    color={active ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={[s.label, active && s.labelActive]} numberOfLines={1}>
                    {tab.label}
                </Text>
            </Pressable>
        );
    };

    return (
        <View style={[s.wrapper, { paddingBottom: Math.max(insets.bottom, SPACING.xs) }]}>
            <View style={s.bar}>
                {renderTab(TABS[0])}
                {renderTab(TABS[1])}

                <Pressable
                    style={s.jualWrap}
                    onPress={() => router.push("/jual")}
                    accessibilityLabel="Jual barang"
                >
                    <View style={s.jualButton}>
                        <Ionicons name="add" size={28} color={COLORS.textPrimary} />
                    </View>
                    <Text style={s.jualLabel}>Jual</Text>
                </Pressable>

                {renderTab(TABS[2])}
                {renderTab(TABS[3])}
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    wrapper: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        ...SHADOWS.card,
    },
    bar: {
        height: BOTTOM_NAV_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: SPACING.xs,
    },
    tab: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        paddingVertical: 6,
    },
    label: {
        fontSize: 11,
        fontFamily: FONTS.medium,
        color: COLORS.textMuted,
    },
    labelActive: {
        color: COLORS.primary,
        fontFamily: FONTS.bold,
    },
    jualWrap: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        marginTop: -20,
    },
    jualButton: {
        width: 50,
        height: 50,
        borderRadius: RADIUS.lg + 4,
        backgroundColor: COLORS.accent,
        alignItems: "center",
        justifyContent: "center",
        ...SHADOWS.card,
    },
    jualLabel: {
        fontSize: 11,
        fontFamily: FONTS.semibold,
        color: COLORS.textPrimary,
        marginTop: 3,
    },
});
