/**
 * TABLE OF CONTENTS - reminderService.ts
 * 1.1 Imports & Constants
 * 1.2 Item Reminders (AsyncStorage)
 * 1.3 Daily Digest (AsyncStorage)
 */

// --- 1.1 Imports & Constants ---
import AsyncStorage from "@react-native-async-storage/async-storage";

const REMINDERS_KEY = "campus_market_item_reminders";
const DIGEST_KEY = "campus_market_daily_digest_id";

// --- 1.2 Item Reminders (AsyncStorage) ---
export async function getReminders(): Promise<Record<string, string>> {
    try {
        const raw = await AsyncStorage.getItem(REMINDERS_KEY);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            return parsed as Record<string, string>;
        }
        return {};
    } catch {
        return {};
    }
}

export async function saveReminder(productId: string, notificationId: string): Promise<void> {
    const current = await getReminders();
    const updated = { ...current, [productId]: notificationId };
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(updated));
}

export async function removeReminder(productId: string): Promise<void> {
    const current = await getReminders();
    if (!(productId in current)) return;
    const updated = { ...current };
    delete updated[productId];
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(updated));
}

// --- 1.3 Daily Digest (AsyncStorage) ---
export async function getDigestId(): Promise<string | null> {
    try {
        return await AsyncStorage.getItem(DIGEST_KEY);
    } catch {
        return null;
    }
}

export async function setDigestId(notificationId: string | null): Promise<void> {
    if (notificationId) {
        await AsyncStorage.setItem(DIGEST_KEY, notificationId);
    } else {
        await AsyncStorage.removeItem(DIGEST_KEY);
    }
}
