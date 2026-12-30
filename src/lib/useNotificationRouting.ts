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
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useRootNavigationState } from "expo-router";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { routeToMissionScreen } from "./notificationRouter";

const LAST_HANDLED_KEY = "campus_market_last_handled_notification";

// --- 1.2 Export Hook ---
// enabled: true hanya jika user sudah login dan pemuatan sesi selesai
export function useNotificationRouting(enabled: boolean) {
    const navState = useRootNavigationState();
    // Mencegah satu notifikasi diproses dua kali dalam satu sesi
    const handledKey = useRef<string | null>(null);

    useEffect(() => {
        if (Platform.OS === "web" || !enabled || !navState?.key) return;

        let active = true;

        const handle = async (response: Notifications.NotificationResponse) => {
            const key = `${response.notification.request.identifier}:${response.notification.date}`;
            if (handledKey.current === key) return;
            handledKey.current = key;

            try {
                const lastHandled = await AsyncStorage.getItem(LAST_HANDLED_KEY);
                if (!active || lastHandled === key) return;
                await AsyncStorage.setItem(LAST_HANDLED_KEY, key);
            } catch {
                // Jika AsyncStorage gagal dibaca, tetap lanjutkan navigasi pada sesi ini
            }

            if (active) {
                routeToMissionScreen(response);
            }
        };

        // 2.1 Cold-start: aplikasi mati total lalu dibuka lewat ketukan notifikasi
        Notifications.getLastNotificationResponseAsync().then((response) => {
            if (active && response) {
                void handle(response);
            }
        });

        // 2.2 Latar depan: notifikasi tiba saat aplikasi terbuka (hanya dicatat)
        const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
            console.log("Notifikasi diterima di latar depan:", notification.request.content.title);
        });

        // 2.3 Latar belakang / baki sistem: user mengetuk notifikasi
        const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
            void handle(response);
        });

        // 2.4 Cleanup agar tidak ada listener ganda / kebocoran memori
        return () => {
            active = false;
            receivedSub.remove();
            responseSub.remove();
        };
    }, [enabled, navState?.key]);
}