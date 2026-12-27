import { products } from "../data/products";
import { Product } from "../types/product";

export const getProductById = (id: string): Product | undefined =>
    products.find((p) => p.id === id);

/** Barang lokal & DummyJSON dianggap sebagai contoh (bukan listing asli Supabase). */
export const isSampleProduct = (id: string): boolean => !id.startsWith("db-");

/**
 * Validasi nomor WhatsApp opsional.
 * Mengembalikan string error jika tidak valid, atau null jika valid / kosong.
 */
export const validateWhatsappContact = (raw: string): string | null => {
    const cleaned = raw.trim();
    if (!cleaned) {
        return null;
    }
    if (!/^62\d{8,14}$/.test(cleaned)) {
        return "Nomor WhatsApp harus diawali 62 dan hanya angka (contoh: 6281234567890).";
    }
    return null;
};

/** Bangun URL wa.me yang aman dari nomor tersimpan, atau null jika tidak tersedia. */
export const buildWhatsappUrl = (contact?: string | null): string | null => {
    if (!contact) {
        return null;
    }
    const digits = contact.replace(/\D/g, "");
    if (!/^62\d{8,14}$/.test(digits)) {
        return null;
    }
    return `https://wa.me/${digits}`;
};
