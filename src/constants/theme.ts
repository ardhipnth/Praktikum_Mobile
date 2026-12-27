export const COLORS = {
    primary: "#2563eb",
    primaryDark: "#1d4ed8",
    primarySoft: "#dbeafe",
    secondary: "#0f766e",
    success: "#16a34a",
    successSoft: "#dcfce7",
    danger: "#dc2626",
    dangerSoft: "#fee2e2",
    warning: "#d97706",
    warningSoft: "#fef3c7",
    info: "#0284c7",
    infoSoft: "#e0f2fe",

    background: "#f1f5f9",
    surface: "#ffffff",
    surfaceMuted: "#f8fafc",
    border: "#cbd5e1",
    borderLight: "#e2e8f0",
    chipBg: "#e2e8f0",

    textPrimary: "#0f172a",
    textSecondary: "#475569",
    textMuted: "#64748b",
    textSubtle: "#94a3b8",
    white: "#ffffff",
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
    xl: 16,
    pill: 999,
} as const;

export const SHADOWS = {
    card: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    soft: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
} as const;
