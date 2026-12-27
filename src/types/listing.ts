import { Category, ListingStatus } from "./product";

export interface ListingRow {
    id: string;
    user_id: string;
    name: string;
    price: number;
    category: string;
    note: string | null;
    seller_name: string;
    image: string | null;
    image_url?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    status: ListingStatus;
    contact: string | null;
    created_at: string;
}

export interface NewListing {
    name: string;
    price: number;
    category: Category;
    note?: string | null;
    seller_name: string;
    image_url?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    contact?: string | null;
}
