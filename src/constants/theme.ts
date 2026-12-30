export const COLORS = {
    primary: "#1E40AF",
    primaryDark: "#1E3A8A",
    primarySoft: "#DBEAFE",
    accent: "#FBBF24",
    accentDark: "#B45309",
    accentSoft: "#FEF3C7",
    secondary: "#0F766E",
    success: "#16A34A",
    successSoft: "#DCFCE7",
    danger: "#DC2626",
    dangerSoft: "#FEE2E2",
    warning: "#D97706",
    warningSoft: "#FEF3C7",
    info: "#0284C7",
    infoSoft: "#E0F2FE",

    background: "#F5F7FB",
    surface: "#FFFFFF",
    surfaceMuted: "#F8FAFC",
    placeholder: "#E2E8F0",
    border: "#CBD5E1",
    borderLight: "#E2E8F0",
    chipBg: "#E2E8F0",

    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#64748B",
    textSubtle: "#94A3B8",
    white: "#FFFFFF",
} as const;

export const FONTS = {
    regular: "PlusJakartaSans_400Regular",
    medium: "PlusJakartaSans_500Medium",
    semibold: "PlusJakartaSans_600SemiBold",
    bold: "PlusJakartaSans_700Bold",
    extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
} as const;

export const RADIUS = {
    xs: 6,
    sm: 8,
    md: 10,
    lg: 12,
    xl: 18,
    card: 18,
    pill: 999,
} as const;

export const SHADOWS = {
    card: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    soft: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },
} as const;
