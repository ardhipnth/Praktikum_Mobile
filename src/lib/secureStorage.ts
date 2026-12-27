import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";
// Batas ukuran SecureStore di Android/iOS adalah 2048 byte; pecah per 1800 karakter agar aman.
const CHUNK_SIZE = 1800;

const chunkCountKey = (key: string) => `${key}_chunks`;
const chunkItemKey = (key: string, index: number) => `${key}_chunk_${index}`;

const deleteNativeChunks = async (key: string): Promise<void> => {
    const countRaw = await SecureStore.getItemAsync(chunkCountKey(key));
    if (countRaw) {
        const count = parseInt(countRaw, 10);
        if (!Number.isNaN(count) && count > 0) {
            for (let i = 0; i < count; i++) {
                await SecureStore.deleteItemAsync(chunkItemKey(key, i));
            }
        }
        await SecureStore.deleteItemAsync(chunkCountKey(key));
    }
    await SecureStore.deleteItemAsync(key);
};

export const ExpoSecureStoreAdapter = {
    getItem: async (key: string): Promise<string | null> => {
        if (isWeb) {
            return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
        }
        const countRaw = await SecureStore.getItemAsync(chunkCountKey(key));
        if (!countRaw) {
            return SecureStore.getItemAsync(key);
        }
        const count = parseInt(countRaw, 10);
        if (Number.isNaN(count) || count <= 0) {
            return null;
        }
        const parts: string[] = [];
        for (let i = 0; i < count; i++) {
            const part = await SecureStore.getItemAsync(chunkItemKey(key, i));
            if (part === null) {
                return null;
            }
            parts.push(part);
        }
        return parts.join("");
    },
    setItem: async (key: string, value: string): Promise<void> => {
        if (isWeb) {
            if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
            return;
        }
        await deleteNativeChunks(key);
        if (value.length <= CHUNK_SIZE) {
            await SecureStore.setItemAsync(key, value);
            return;
        }
        const totalChunks = Math.ceil(value.length / CHUNK_SIZE);
        for (let i = 0; i < totalChunks; i++) {
            const slice = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
            await SecureStore.setItemAsync(chunkItemKey(key, i), slice);
        }
        await SecureStore.setItemAsync(chunkCountKey(key), String(totalChunks));
    },
    removeItem: async (key: string): Promise<void> => {
        if (isWeb) {
            if (typeof localStorage !== "undefined") localStorage.removeItem(key);
            return;
        }
        await deleteNativeChunks(key);
    },
};
