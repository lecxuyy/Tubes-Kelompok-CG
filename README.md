# Ruang3D - Kamar Gaming

Proyek Tugas 3 Komputer Grafik (IF38022). Simulasi kamar gaming 3D berbasis web menggunakan Three.js.

## Pembagian Tugas Kelompok

- **Andika Julianto** (`5520125063`) — Struktur HTML & Styling Desktop (`index.html`, `style.css`)
- **Muhammad Zaky Ramadhon Al - Qodari** (`5520125081`) — Adegan 3D, Model & Pencahayaan (`room.js`)
- **Yaqi Ahmad Nawawi** (`5520125091`) — Interaksi, Layout Responsif & Aset Foto (`app.js`, `responsive.css`, `assets/foto.js`)

> Catatan: `vendor/` (`vendor/three.js` dan `vendor/THREE-LICENSE.txt`) adalah library pihak ketiga Three.js r169 yang disertakan di luar pembagian kode kelompok.

## Cara Menjalankan

Cukup buka file `index.html` langsung di browser yang mendukung WebGL 2. Tidak perlu install dependency atau koneksi internet karena library Three.js sudah ada di folder `vendor/`.

## Kontrol & Fitur

- **Kamera:** klik dan geser untuk memutar sudut pandang (*orbit*), scroll untuk *zoom*, atau pilih preset kamera (Perspektif, Depan, Atas).
- **Edit Objek:** klik objek langsung di ruangan atau pilih dari daftar di tab **Objek** untuk geser posisi (X, Y, Z), putar rotasi, dan ubah skala.
- **Pencahayaan:** tersedia mode **Siang** dan **Malam**, serta pengaturan intensitas, warna, dan efek glow LED di tab **Cahaya**.
- **Reset:** semua perubahan posisi objek dan lampu akan kembali ke awal kalau halaman di-refresh.

## Struktur Folder

- `index.html`, `style.css`, `app.js` — tampilan antarmuka dan kontrol interaksi.
- `room.js` — pembuatan ruangan 3D, objek, tekstur, dan pencahayaan.
- `vendor/` — library Three.js r169 beserta lisensinya.
- `assets/` — aset foto untuk bingkai di rak buku.
- `laporan/` — file gambar pendukung untuk laporan.
