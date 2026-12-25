/**
 * TABLE OF CONTENTS - notificationService.ts
 * 1.1 Imports
 * 1.2 registerForPushNotificationsAsync
 *     2.1 Cek perangkat fisik
 *     2.2 Saluran Android
 *     2.3 Izin
 *     2.4 Ambil token
 */

// --- 1.1 Imports ---
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// --- 1.2 registerForPushNotificationsAsync ---
// Mengembalikan ExponentPushToken, atau null jika gagal (izin ditolak / emulator / error).
export async function registerForPushNotificationsAsync(): Promise<string | null> {
    // 2.1 Emulator tidak punya token perangkat keras, jadi hentikan lebih awal
    if (!Device.isDevice) {
        throw new Error("Push notification membutuhkan perangkat fisik, bukan emulator.");
    }

    // 2.2 Android 8.0+ WAJIB punya saluran notifikasi; MAX = heads-up banner + suara + getar
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
        });
    }

    // 2.3 Cek izin yang ada dulu, minta hanya jika belum diberikan
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }
    if (finalStatus !== "granted") {
        throw new Error("Izin notifikasi ditolak.");
    }

    // 2.4 projectId diambil dari konfigurasi Expo, lalu ditukar menjadi token ke Expo Push Server
    const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
        throw new Error("projectId tidak ditemukan. Jalankan `npx eas init` lalu coba lagi.");
    }
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
}