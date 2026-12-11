/**
 * ============================================================================
 * TABLE OF CONTENTS - uploadImage.ts
 * ============================================================================
 * 1.1 Imports
 * 1.2 Export Function
 *     2.1 Helper
 *     2.2 Main Upload
 * ============================================================================
 */

// --- 1.1 Imports ---
import { supabase } from "./supabase";

const BUCKET_NAME = "item-images";

// --- 1.2 Export Function ---
// --- 2.1 Helper ---
function getFileMetadata(uri: string): { ext: string; contentType: string } {
    const cleanUri = uri.split("?")[0];
    const rawExt = cleanUri.split(".").pop()?.toLowerCase() ?? "";
    const ext = ["jpg", "jpeg", "png", "webp", "heic"].includes(rawExt) ? rawExt : "jpg";

    const mimeMap: Record<string, string> = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        heic: "image/heic",
    };

    return {
        ext,
        contentType: mimeMap[ext] ?? "image/jpeg",
    };
}

// --- 2.2 Main Upload ---
export async function uploadImage(uri: string): Promise<string> {
    // Tangani state null atau string kosong agar tidak crash saat upload
    if (!uri || !uri.trim()) {
        throw new Error("URI gambar tidak valid.");
    }

    const { ext, contentType } = getFileMetadata(uri);
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    // Baca file lokal sebagai ArrayBuffer sesuai dokumentasi resmi Supabase untuk React Native
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();

    if (arrayBuffer.byteLength === 0) {
        throw new Error("File gambar kosong atau gagal dibaca.");
    }

    const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, arrayBuffer, {
            contentType,
            upsert: false,
        });

    if (error) {
        throw new Error(`Gagal upload gambar: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(data.path);

    if (!publicUrlData?.publicUrl) {
        throw new Error("Gagal mendapatkan public URL gambar.");
    }

    return publicUrlData.publicUrl;
}
