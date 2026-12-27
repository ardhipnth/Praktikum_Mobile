# Campus Market

Aplikasi jual beli barang bekas antar mahasiswa berbasis **Expo SDK 58**, **Expo Router**, **TypeScript**, dan **Supabase**.

## Fitur Utama

- **Autentikasi & Role**: Login dan registrasi menggunakan Supabase Auth (`mahasiswa` dan `admin`) dengan Row Level Security (RLS).
- **Katalog & Pencarian**: Daftar barang dari Supabase dan data contoh, dilengkapi pencarian serta filter kategori.
- **Detail Barang & Favorit**: Informasi lengkap barang, lokasi penjual, tautan kontak, serta penyimpanan favorit lokal di `AsyncStorage`.
- **Jual & Kelola Barang**: Unggah foto barang ke Supabase Storage, tambahkan lokasi, ubah status (`tersedia`, `terjual`, `disembunyikan`), atau hapus barang.
- **Notifikasi Lokal & Push**: Notifikasi instan saat barang tayang, pengingat barang, ringkasan harian pukul 08:00, perutean ketukan notifikasi ke detail barang, serta dukungan opsional remote push notification.

## Prasyarat

- Node.js & npm
- Akun & proyek Supabase (skema tabel tersedia di `supabase/schema.sql`)
- Expo CLI / EAS CLI (`npx eas`) untuk build APK Android

## Variabel Lingkungan (`.env`)

Salin `.env.example` menjadi `.env`, lalu isi kredensial Supabase Anda:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

> **Catatan keamanan:** Jangan pernah melakukan commit file `.env` atau file Service Account Key JSON ke repository.

## Cara Menjalankan

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Jalankan server pengembangan Expo:

   ```bash
   npx expo start
   ```

3. Buka aplikasi melalui **Development Build** atau emulator/perangkat fisik Android/iOS.

## Cara Build APK (EAS Build)

Untuk menguji fitur native penuh (termasuk notifikasi push remote FCM V1 pada perangkat fisik Android), gunakan EAS Build:

1. Login ke akun Expo:

   ```bash
   npx eas login
   ```

2. (Opsional untuk remote push) Unggah kredensial **FCM V1** (Google Service Account JSON) ke EAS:

   ```bash
   npx eas credentials
   ```

   Pilih **Android > Push Notifications (FCM V1)**, lalu unggah file JSON key tanpa menyimpannya ke Git.

3. Jalankan build APK (`preview` atau `development`):

   ```bash
   npx eas build -p android --profile preview
   ```

4. Unduh dan pasang file `.apk` hasil build pada perangkat fisik Android.
