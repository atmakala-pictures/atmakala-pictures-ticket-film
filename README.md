# Bawa Aku Pergi – Website Tiket + Panel Admin (GitHub Pages + Firebase)

Website di-hosting di GitHub Pages. Data kursi, pembeli, dan bukti bayar disimpan di Firebase (gratis).

## File
- `index.html`, `app.js` : website pembeli
- `admin.html`, `admin.js` : panel admin (alamat: `/admin.html`)
- `firebase-config.js` : isi dengan kunci Firebase milikmu
- `firestore.rules` : aturan keamanan, ditempel di Firebase Console

## Langkah
1. Di Firebase Console buat project, aktifkan **Firestore Database** (production mode) dan **Authentication > Google**.
2. Ambil `firebaseConfig` dari Project settings > Your apps (ikon web), lalu isi `firebase-config.js`. Kunci ini memang publik dan aman, yang melindungi data adalah aturan di langkah 4.
3. Upload semua file ini ke repository GitHub (Add file > Upload files), lalu Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. Buka `firestore.rules`, ganti `GANTI_EMAIL_ADMIN@gmail.com` dengan email adminmu. Di Firebase Console buka Firestore Database > tab **Rules**, hapus isinya, tempel seluruh isi `firestore.rules`, klik **Publish**.
5. Di Firebase Console buka Authentication > Settings > **Authorized domains** > Add domain: `USERNAME.github.io`.
6. Website: `https://USERNAME.github.io/NAMA-REPO/` dan admin: `.../admin.html`.

Coba dulu satu pesanan sebelum dipakai jualan, lalu hapus data percobaan di Firestore (koleksi `orders` dan `seats`).
