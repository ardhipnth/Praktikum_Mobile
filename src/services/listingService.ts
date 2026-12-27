import { supabase } from "../lib/supabase";
import { ListingRow, NewListing } from "../types/listing";
import { Category, ListingStatus, Product } from "../types/product";

const rowToProduct = (row: ListingRow): Product => ({
    id: `db-${row.id}`,
    name: row.name,
    price: row.price,
    seller: row.seller_name,
    category: row.category as Category,
    note: row.note ?? undefined,
    image: row.image ?? undefined,
    image_url: row.image_url ?? undefined,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    ownerId: row.user_id,
    status: row.status,
    contact: row.contact ?? undefined,
});

export const getListings = async (): Promise<Product[]> => {
    const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error(error.message);
    }
    return (data as ListingRow[]).map(rowToProduct);
};

export const getListingById = async (rowId: string): Promise<Product> => {
    const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("id", rowId)
        .single();

    if (error) {
        throw new Error("Barang tidak ditemukan");
    }
    return rowToProduct(data as ListingRow);
};

export const addListing = async (input: NewListing): Promise<string> => {
    const { data, error } = await supabase
        .from("listings")
        .insert([input])
        .select("id")
        .single();

    if (error || !data) {
        throw new Error(error?.message ?? "Gagal menambahkan barang.");
    }
    return String(data.id);
};

export const updateListing = async (rowId: string, patch: Partial<NewListing>): Promise<void> => {
    const { data, error } = await supabase
        .from("listings")
        .update(patch)
        .eq("id", rowId)
        .select("id");

    if (error) {
        throw new Error(error.message);
    }
    // Jika update ditolak RLS, Supabase mengubah 0 baris tanpa error.
    if (!data || data.length === 0) {
        throw new Error("Tidak memiliki izin atau barang tidak ditemukan.");
    }
};

export const setListingStatus = async (rowId: string, status: ListingStatus): Promise<void> => {
    const { data, error } = await supabase
        .from("listings")
        .update({ status })
        .eq("id", rowId)
        .select("id");

    if (error) {
        throw new Error(error.message);
    }
    // Jika update status ditolak RLS, Supabase mengubah 0 baris tanpa error.
    if (!data || data.length === 0) {
        throw new Error("Tidak memiliki izin atau barang tidak ditemukan.");
    }
};

export const deleteListing = async (rowId: string): Promise<void> => {
    const { data, error } = await supabase
        .from("listings")
        .delete()
        .eq("id", rowId)
        .select("id");

    if (error) {
        throw new Error(error.message);
    }
    // Jika delete ditolak RLS, Supabase menghapus 0 baris tanpa error.
    if (!data || data.length === 0) {
        throw new Error("Tidak memiliki izin atau barang tidak ditemukan.");
    }
};
