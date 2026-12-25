/**
 * TABLE OF CONTENTS - useNotificationRouting.ts
 * 1.1 Imports
 * 1.2 Export Hook
 *     2.1 Cold-start
 *     2.2 Listener latar depan
 *     2.3 Listener ketukan notifikasi
 *     2.4 Cleanup
 */

// --- 1.1 Imports ---
import * as Notifications from "expo-notifications";
import { useRootNavigationState } from "expo-router";
import { useEffect, useRef } from "react";
import { routeToMissionScreen } from "./notificationRouter";

// --- 1.2 Export Hook ---
// enabled: true hanya jika user sudah login dan pemuatan sesi selesai
export function useNotificationRouting(enabled: boolean) {
    const navState = useRootNavigationState();
    // Mencegah satu notifikasi diproses dua kali
    const handledId = useRef<string | null>(null);

    useEffect(() => {
        if (!enabled || !navState?.key) return;

        const handle = (response: Notifications.NotificationResponse) => {
            const id = response.notification.request.identifier;
            if (handledId.current === id) return;
            handledId.current = id;
            routeToMissionScreen(response);
        };

        // 2.1 Cold-start: aplikasi mati total lalu dibuka lewat ketukan notifikasi
        Notifications.getLastNotificationResponseAsync().then((response) => {
            if (response) handle(response);
        });

        // 2.2 Latar depan: notifikasi tiba saat aplikasi terbuka (hanya dicatat)
        const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
            console.log("Notifikasi diterima di latar depan:", notification.request.content.title);
        });

        // 2.3 Latar belakang / baki sistem: user mengetuk notifikasi
        const responseSub = Notifications.addNotificationResponseReceivedListener(handle);

        // 2.4 Cleanup agar tidak ada listener ganda / kebocoran memori
        return () => {
            receivedSub.remove();
            responseSub.remove();
        };
    }, [enabled, navState?.key]);
}