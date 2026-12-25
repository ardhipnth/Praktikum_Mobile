/**
 * TABLE OF CONTENTS - notificationRouter.ts
 * 1.1 Imports
 * 1.2 routeToMissionScreen
 */

// --- 1.1 Imports ---
import * as Notifications from "expo-notifications";
import { router, type Href } from "expo-router";

// --- 1.2 routeToMissionScreen ---
// Alur: Notification -> Response -> Payload (data) -> screen -> Router
export function routeToMissionScreen(response: Notifications.NotificationResponse | null) {
    if (!response) return;

    // Ambil data kustom yang dikirim bersama notifikasi
    const data = response.notification.request.content.data as { screen?: unknown } | undefined;

    // Validasi: harus string diawali "/", jika tidak, kembali ke beranda
    const screen =
        typeof data?.screen === "string" && data.screen.startsWith("/") ? data.screen : "/";

    router.push(screen as Href);
}