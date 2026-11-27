# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/gshop0164-commits/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/gshop0164-commits/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia untuk keluarga yang ingin
tahu ke mana perginya uang setiap bulan — semua angka dalam Rupiah.

## Yang bisa dilakukan

- **Beranda** — ringkasan bulan ini: pemasukan, pengeluaran, sisa uang, dan
  tingkat tabungan; donat pengeluaran per kategori; tren 6 bulan; dan
  peringatan saat ada pos anggaran yang mendekati atau melewati batas.
- **Transaksi** — tambah, ubah, dan hapus pemasukan/pengeluaran; cari dan
  filter berdasarkan jenis dan kategori; pindah antar bulan.
- **Anggaran** — tetapkan batas bulanan tiap pos belanja (belanja harian,
  makan di luar, transportasi, tagihan, pendidikan, kesehatan, hiburan,
  cicilan, dan lainnya) lengkap dengan bilah progres dan status
  Aman / Mendekati batas / Melewati batas.
- **Laporan** — tren pemasukan vs pengeluaran 6 bulan, perbandingan kategori,
  5 pengeluaran terbesar, kesimpulan otomatis, dan tabel ringkasan bulanan.

Data tersimpan di `localStorage` perangkat pengguna — tidak dikirim ke mana
pun. Data contoh realistis keluarga Indonesia (Juni–November 2026) sudah
terisi dan bisa dikembalikan kapan saja dari halaman Transaksi.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Situs ini berkas statis di `app/` tanpa build step dan tanpa permintaan
jaringan: semua skrip, gaya, dan grafik (SVG murni) berasal dari berkasnya
sendiri.

## Struktur

- `app/index.html` — kerangka situs dan navigasi
- `app/style.css` — seluruh gaya, termasuk tata letak ponsel
- `app/main.js` — router hash dan semua aksi pengguna
- `app/views.js` — keempat halaman (Beranda, Transaksi, Anggaran, Laporan)
- `app/data.js` — kategori, batas anggaran, data contoh, dan store localStorage
- `app/charts.js` — grafik donat dan batang (SVG murni, tanpa library)
- `app/format.js` — format Rupiah dan tanggal Indonesia
- `main.ts` — program penyerahan (menyalin `app/` + `screenshots/` ke `/output`)
- `vendor/makefun-frontend.ts` — library dossier dari kit (tidak diubah)
