# MyBudgetHer: Sistem Informasi Pengelolaan Keuangan dan Pengeluaran Pribadi Perempuan

## Tujuan
Situs web berbahasa Indonesia tempat perempuan mencatat pemasukan dan pengeluaran, mengatur anggaran bulanan, dan memantau target tabungan. Ada dua jenis pengguna: admin dan klien. Semua nominal dalam Rupiah.

## Pengguna
- Klien: mendaftar dan masuk dengan email dan kata sandi, hanya melihat data keuangannya sendiri.
- Admin: melihat ringkasan seluruh pengguna, mengelola pengguna dan kategori.
- Akun pertama yang mendaftar otomatis menjadi admin; akun berikutnya menjadi klien. Admin dapat mengubah peran pengguna lain.

## Halaman
Umum
1. Beranda: perkenalan MyBudgetHer, manfaat utama, tombol Daftar dan Masuk.
2. Masuk / Daftar.

Klien
3. Dasbor: saldo bulan ini, total pemasukan, total pengeluaran, grafik pengeluaran per kategori, grafik tren 6 bulan, transaksi terbaru.
4. Transaksi: daftar dengan pencarian dan saringan (bulan, jenis, kategori); tambah, ubah, hapus.
5. Anggaran: batas per kategori tiap bulan dengan bilah kemajuan dan peringatan saat mendekati atau melewati batas.
6. Target Tabungan: misalnya dana darurat, liburan, pendidikan; jumlah terkumpul dibanding target.
7. Profil: nama dan pengaturan akun.

Admin
8. Dasbor Admin: jumlah pengguna, jumlah transaksi, total pengeluaran seluruh pengguna, kategori paling banyak dipakai.
9. Kelola Pengguna: daftar pengguna, peran, tanggal bergabung, ubah peran.
10. Kelola Kategori: tambah, ubah, hapus kategori (Belanja Harian, Perawatan Diri, Fashion, Kesehatan, Pendidikan, Transportasi, Keluarga, Hiburan, Tabungan, Gaji, Usaha Sampingan).

## Data contoh
- Kategori bawaan langsung tersedia.
- Setiap akun klien baru otomatis berisi data contoh 3 bulan terakhir: sekitar 40 transaksi, 6 anggaran, dan 3 target tabungan, sehingga semua halaman dan grafik langsung terisi.
- Klien dapat menghapus data contoh dari halaman Profil.

## Tampilan
Hangat dan elegan: warna plum tua dan merah muda mawar di atas latar krem, judul dengan huruf serif, kartu membulat lembut. Nyaman dipakai di ponsel dan komputer; menu samping di komputer, menu bawah di ponsel.

## Urutan pengerjaan
1. Membuat kerangka situs web dan tema tampilan.
2. Mengaktifkan Lovable Cloud, membuat tabel, aturan akses, dan data contoh.
3. Halaman Beranda serta Masuk / Daftar.
4. Halaman klien: Dasbor, Transaksi, Anggaran, Target Tabungan, Profil.
5. Halaman admin: Dasbor Admin, Kelola Pengguna, Kelola Kategori.
6. Pengujian alur klien dan admin di aplikasi yang berjalan.

## Detail teknis
- Web app TanStack Start, data dan akun di Lovable Cloud.
- Tabel: profiles, user_roles (terpisah, enum admin/client, fungsi has_role), categories, transactions, budgets, savings_goals.
- Keamanan baris: klien hanya mengakses baris miliknya; admin membaca semua lewat has_role; kategori dapat dibaca semua pengguna masuk, hanya admin yang mengubah.
- Pemicu saat pendaftaran: membuat profil, menetapkan peran (admin bila belum ada admin, selain itu client), dan mengisi data contoh untuk klien.
- Rute admin dan klien dijaga di sisi server berdasarkan peran, bukan penyimpanan di peramban.
- Grafik dengan Recharts; uji kecil untuk perhitungan saldo dan status anggaran.

## Ide tambahan (opsional)
- Ekspor laporan bulanan ke PDF atau Excel.
- Tips keuangan yang dikelola admin.
- Masuk dengan Google.
