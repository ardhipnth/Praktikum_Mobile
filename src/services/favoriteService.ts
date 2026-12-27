import AsyncStorage from "@react-native-async-storage/async-storage";

const getStorageKey = (userId?: string | null): string =>
    userId ? `favorites:${userId}` : "favorites:guest";

export const getFavorites = async (userId?: string | null): Promise<string[]> => {
    const raw = await AsyncStorage.getItem(getStorageKey(userId));
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
        return [];
    }
};

export const isFavorite = async (id: string, userId?: string | null): Promise<boolean> => {
    const favorites = await getFavorites(userId);
    return favorites.includes(id);
};

export const toggleFavorite = async (id: string, userId?: string | null): Promise<boolean> => {
    const key = getStorageKey(userId);
    const favorites = await getFavorites(userId);
    const exists = favorites.includes(id);
    const updated = exists ? favorites.filter((f) => f !== id) : favorites.concat(id);
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    return !exists;
};
