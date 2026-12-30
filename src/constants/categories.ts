import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

export const CATEGORIES = [
    { key: "buku", label: "Buku", bg: "#DBEAFE", color: "#1D4ED8", icon: "book-outline" as IconName },
    { key: "elektronik", label: "Elektronik", bg: "#CCFBF1", color: "#0F766E", icon: "laptop-outline" as IconName },
    { key: "pakaian", label: "Pakaian", bg: "#FCE7F3", color: "#BE185D", icon: "shirt-outline" as IconName },
    { key: "perabot", label: "Perabot", bg: "#FEF3C7", color: "#B45309", icon: "bed-outline" as IconName },
    { key: "alat_kuliah", label: "Alat Kuliah", bg: "#EDE9FE", color: "#6D28D9", icon: "pencil-outline" as IconName },
    { key: "kendaraan", label: "Kendaraan", bg: "#FEE2E2", color: "#B91C1C", icon: "bicycle-outline" as IconName },
    { key: "olahraga", label: "Olahraga", bg: "#DCFCE7", color: "#15803D", icon: "basketball-outline" as IconName },
    { key: "hobi", label: "Hobi", bg: "#E0E7FF", color: "#4338CA", icon: "game-controller-outline" as IconName },
    { key: "lainnya", label: "Lainnya", bg: "#E2E8F0", color: "#475569", icon: "ellipsis-horizontal" as IconName },
] as const;

export type Category = (typeof CATEGORIES)[number]["key"];

export type CategoryMeta = (typeof CATEGORIES)[number];

export const getCategoryMeta = (key: string): CategoryMeta => {
    return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
};
