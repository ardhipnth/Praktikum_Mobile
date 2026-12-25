/**
 * TABLE OF CONTENTS - sendPush.ts
 * 1.1 Export Function sendPush
 */

// --- 1.1 Export Function sendPush ---
// Mengirim HTTP POST ke Expo Push API. Backend asli (Node / Supabase Edge Function) memakai cara yang sama.
export async function sendPush(
    token: string,
    title: string,
    body: string,
    data: Record<string, unknown> = {}
): Promise<void> {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ to: token, title, body, data, sound: "default", channelId: "default" }),
    });
    if (!response.ok) {
        throw new Error(`Gagal mengirim push (HTTP ${response.status}).`);
    }
}