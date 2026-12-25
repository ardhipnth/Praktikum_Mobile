/**
 * TABLE OF CONTENTS - marketNotifications.ts
 * 1.1 Imports
 * 1.2 notifyItemPosted
 */

// --- 1.1 Imports ---
import * as Notifications from "expo-notifications";

// --- 1.2 notifyItemPosted ---
// id boleh kosong: jika ada, ketukan membuka detail barang; jika tidak, membuka beranda.
// Dibungkus try/catch agar kegagalan notifikasi TIDAK menggagalkan proses jual barang.
export async function notifyItemPosted(name: string, id?: string | null): Promise<void> {
    try {
        const current = await Notifications.getPermissionsAsync();
        let status = current.status;
        if (status !== "granted") {
            status = (await Notifications.requestPermissionsAsync()).status;
        }
        if (status !== "granted") return;

        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Barang berhasil tayang",
                body: `"${name}" sudah tampil di Kampus Market. Ketuk untuk melihat.`,
                data: { screen: id ? `/produk/${id}` : "/" },
            },
            trigger: null,
        });
    } catch (err) {
        console.log("Notifikasi barang gagal ditampilkan:", err);
    }
}