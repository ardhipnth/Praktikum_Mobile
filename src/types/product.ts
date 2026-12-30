import type { Category } from "../constants/categories";

export type { Category };

export type ListingStatus = "tersedia" | "terjual" | "disembunyikan";

export interface Product {
    readonly id: string;
    name: string;
    price: number;
    seller: string;
    category: Category;
    note?: string;
    image?: string;
    image_url?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    ownerId?: string;
    status?: ListingStatus;
    contact?: string;
}
