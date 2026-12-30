# SIPENDATA — Prototipe Draft Awal Input Data & Monitoring Desa

Prototipe web untuk pendataan warga per desa & kecamatan dengan alur **Halaman Login Manual (User & Admin)**, **Halaman Input Data User**, **Tabel Output Auto-Sort Desa (Read-Only)**, **Editor & Export Surat Pernyataan (PDF)**, serta **Halaman Admin (Monitoring Login, Cek Data, & Export CSV/Excel)**.

## Cara Menjalankan Prototipe

1. **Menggunakan Server Lokal Node.js (disarankan):**
   ```powershell
   node server.js
   ```
   Lalu buka `http://localhost:3000` di browser. Data akan otomatis tersimpan ke `data/db.json`.
   Server diperlukan untuk penyimpanan data bersama di `data/db.json`.
2. **Cara cepat tanpa server:**
   Buka langsung file `index.html` menggunakan browser (Chrome, Edge, atau Firefox). Data tersimpan otomatis di `localStorage` browser; export PDF tetap dapat digunakan.

## Daftar Akun Resmi untuk Login Manual

Pada halaman login, **User dan Admin wajib mengetikkan username dan password secara manual** (tidak ada isi otomatis). Format username user adalah `desa_kecamatan`.

### Akun User (Petugas Desa)
- `sukamaju_cibadak` / `user123` — Budi Santoso (**Desa Sukamaju**, **Kecamatan Cibadak**)
- `mekarjaya_sukaraja` / `user123` — Siti Aminah (**Desa Mekarjaya**, **Kecamatan Sukaraja**)
- `harapan_cisaat` / `user123` — Andi Pratama (**Desa Harapan**, **Kecamatan Cisaat**)
- `karanganyar_cikembar` / `user123` — Dewi Lestari (**Desa Karanganyar**, **Kecamatan Cikembar**)

### Akun Admin
- `admin` / `admin123` — Administrator Pusat (**Semua Desa & Kecamatan**)

## Pembaruan Fitur

1. **Login Manual (`#view-login`)**
   - Tidak ada pengisian otomatis; user (`desa_kecamatan`) dan admin wajib mengetik username & password.
2. **Halaman Input User (`#view-user`)**
   - **Desa & Kecamatan Otomatis & Terkunci**: terisi otomatis sesuai akun yang login sehingga user hanya bisa menginput data untuk desa & kecamatannya sendiri.
   - **NIK Wajib & Anti-Duplikat**: NIK wajib diisi dan sistem menolak jika NIK sudah terdaftar sebelumnya (muncul pemberitahuan "NIK sudah terdaftar").
   - **Pekerjaan Terbatas 10 Pilihan (Maksimal 2 Pekerjaan)**: pilihan hanya terdiri dari *Petani atau Buruh Tani*, *Nelayan*, *Tukang Ojek*, *Pedagang*, *Juru Parkir*, *Supir Angkutan*, *Tukang Becak*, *Pengelolaan Tempat Ibadah*, *Tenaga Pendidikan Agama Non Formal*, dan *Kuli Panggul*. Klik tombol **+ Tambah Pekerjaan** untuk menambahkan pekerjaan ke-2 (maksimal 2).
   - **Tabel Output Read-Only Auto-Sort Desa**: data langsung masuk ke tabel di bawah form, hanya dapat dilihat user, dan otomatis tersortir berdasarkan Desa.
   - **Editor & Export Surat Pernyataan (PDF)**: pilih data warga untuk memuat surat dan lampiran. Isi melalui formulir atau edit teks langsung pada lembar surat; cetak/simpan PDF menggunakan hasil edit yang tampil.
3. **Halaman Admin (`#view-admin`)**
   - Memantau siapa & kapan user login, mengecek data seluruh desa & kecamatan, serta mengekspor data dan log login ke CSV/Excel.
