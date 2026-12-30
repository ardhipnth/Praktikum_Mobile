import { products as localProducts } from "../data/products";
import { ApiProduct, ApiProductList } from "../types/api";
import { Category, Product } from "../types/product";
import { delay } from "../utils/delay";
import { getListingById, getListings } from "./listingService";

const BASE_URL = "https://dummyjson.com";
const KURS = 18200;

interface ProductSourceStatus {
    name: string;
    ok: boolean;
}

const mapCategory = (apiCategory: string): Category | null => {
    if (["smartphones", "laptops", "tablets", "mobile-accessories"].includes(apiCategory)) {
        return "elektronik";
    }
    if (["mens-shirts", "womens-dresses", "tops", "mens-shoes", "womens-shoes"].includes(apiCategory)) {
        return "pakaian";
    }
    if (["furniture", "home-decoration", "kitchen-accessories"].includes(apiCategory)) {
        return "perabot";
    }
    if (apiCategory === "sports-accessories") {
        return "olahraga";
    }
    return null;
};

const toProduct = (item: ApiProduct): Product | null => {
    const category = mapCategory(item.category);
    if (category === null) {
        return null;
    }
    return {
        id: `api-${item.id}`,
        name: item.title,
        price: Math.round(item.price * KURS),
        seller: item.brand ?? "Toko Kampus",
        category,
        note: item.description,
        image: item.thumbnail,
    };
};

export const fetchApiProducts = (): Promise<Product[]> => {
    return new Promise((resolve, reject) => {
        fetch(`${BASE_URL}/products?limit=100&select=title,description,category,price,brand,thumbnail`)
            .then((response) => {
                if (!response.ok) {
                    reject(`Server bermasalah (kode ${response.status})`);
                    return null;
                }
                return response.json() as Promise<ApiProductList>;
            })
            .then((data) => {
                if (data === null) {
                    return;
                }
                const result: Product[] = [];
                for (const item of data.products) {
                    const product = toProduct(item);
                    if (product !== null) {
                        result.push(product);
                    }
                }
                resolve(result.slice(0, 12));
            })
            .catch(() => reject("Tidak dapat terhubung ke server. Cek koneksi internet."));
    });
};

export const getAllProducts = async (): Promise<Product[]> => {
    await delay(500);

    const [listingsResult, apiResult] = await Promise.allSettled([
        getListings(),
        fetchApiProducts(),
    ]);

    const sources: ProductSourceStatus[] = [
        { name: "supabase", ok: listingsResult.status === "fulfilled" },
        { name: "dummyjson", ok: apiResult.status === "fulfilled" },
    ];

    if (listingsResult.status === "rejected") {
        console.warn("Gagal mengambil barang dari Supabase:", listingsResult.reason);
    }
    if (apiResult.status === "rejected") {
        console.warn("Gagal mengambil barang contoh dari DummyJSON:", apiResult.reason);
    }

    const listings = listingsResult.status === "fulfilled" ? listingsResult.value : [];
    const apiProducts = apiResult.status === "fulfilled" ? apiResult.value : [];

    // Jika kedua sumber gagal, tetap kembalikan barang lokal agar aplikasi tidak kosong total.
    if (sources.every((s) => !s.ok)) {
        console.warn("Semua sumber eksternal gagal; menampilkan barang contoh lokal.");
    }

    return listings.concat(localProducts, apiProducts);
};

export const getProductDetail = (id: string): Promise<Product> => {
    const local = localProducts.find((p) => p.id === id);
    if (local) {
        return Promise.resolve(local);
    }

    if (id.startsWith("api-")) {
        const apiId = id.replace("api-", "");
        return fetch(`${BASE_URL}/products/${apiId}`)
            .then((response) => {
                if (!response.ok) {
                    return Promise.reject(new Error("Barang tidak ditemukan di server"));
                }
                return response.json() as Promise<ApiProduct>;
            })
            .then((item) => {
                const product = toProduct(item);
                if (product !== null) {
                    return product;
                }
                return Promise.reject(new Error("Kategori barang tidak didukung"));
            });
    }

    if (id.startsWith("db-")) {
        return getListingById(id.replace("db-", ""));
    }

    return Promise.reject(new Error("Barang tidak ditemukan"));
};
