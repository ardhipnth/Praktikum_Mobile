/**
 * TABLE OF CONTENTS - marketNotifications.ts
 * 1.1 Imports
 * 1.2 notifyItemPosted
 */

// --- 1.1 Imports ---
import * as Notifications from "expo-notifications";
import { ensurePermission } from "./notificationService";

// --- 1.2 notifyItemPosted ---
// Dipanggil setelah barang berhasil disimpan di jual.tsx.
// Dibungkus try/catch agar kegagalan notifikasi TIDAK menggagalkan proses jual barang.
export async function notifyItemPosted(productId: string, name: string): Promise<void> {
    try {
        const granted = await ensurePermission();
        if (!granted) return;

        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Barang berhasil tayang",
                body: `"${name}" sudah tampil di Kampus Market. Ketuk untuk melihat.`,
                data: { screen: `/produk/${productId}` },
            },
            trigger: null,
        });
    } catch (err) {
        console.log("Notifikasi barang gagal ditampilkan:", err);
    }
}