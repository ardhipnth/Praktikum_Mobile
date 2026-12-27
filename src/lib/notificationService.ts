/**
 * TABLE OF CONTENTS - notificationService.ts
 * 1.1 Imports
 * 1.2 ensurePermission
 * 1.3 registerForPushNotificationsAsync
 *     3.1 Cek perangkat fisik
 *     3.2 Izin & Saluran Android
 *     3.3 Ambil token
 */

// --- 1.1 Imports ---
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// --- 1.2 ensurePermission ---
// Membuat channel Android 'default' SEBELUM meminta izin notifikasi.
// Mengembalikan true jika izin diberikan, false jika ditolak.
export async function ensurePermission(): Promise<boolean> {
    // Android 8.0+ wajib memiliki channel notifikasi; buat sebelum meminta izin (Android 13+).
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
        });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    return finalStatus === "granted";
}

// --- 1.3 registerForPushNotificationsAsync ---
// Mengembalikan ExponentPushToken, atau melempar Error jika gagal (izin ditolak / emulator / error).
export async function registerForPushNotificationsAsync(): Promise<string | null> {
    // 3.1 Emulator tidak punya token perangkat keras, jadi hentikan lebih awal
    if (!Device.isDevice) {
        throw new Error("Push notification membutuhkan perangkat fisik, bukan emulator.");
    }

    // 3.2 Pastikan channel Android 'default' dibuat dan izin diberikan
    const granted = await ensurePermission();
    if (!granted) {
        throw new Error("Izin notifikasi ditolak.");
    }

    // 3.3 projectId diambil dari konfigurasi Expo, lalu ditukar menjadi token ke Expo Push Server
    const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
        throw new Error("projectId tidak ditemukan. Jalankan `npx eas init` lalu coba lagi.");
    }
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
}