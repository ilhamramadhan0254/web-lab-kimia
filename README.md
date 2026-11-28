# Lab Kimia Analis — Divisi PDU

Aplikasi web untuk mencatat dan mengelola data hasil analisis sampel laboratorium kimia (pH, kadar air, densitas, viskositas, dll).

## Fitur
- Input data sampel: kode, tanggal, jenis analisis, hasil, nama analis
- Tabel data dengan fitur cari, edit, dan hapus
- Ringkasan jumlah sampel per jenis analisis
- Export data ke Excel (CSV)
- Backup & pulihkan data (JSON)
- Data tersimpan di database SQL (SQLite)

## Teknologi
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js + Express
- **Database:** SQLite

## Cara Menjalankan
1. Install [Node.js](https://nodejs.org) (versi 22.13 ke atas)
2. Clone repo ini, lalu buka foldernya di terminal
3. Jalankan:
   ```bash
   npm install
   node server.js
   ```
4. Buka **http://localhost:3000** di browser

## Rencana Pengembangan
- [ ] Simpan, edit, dan hapus per sampel (SQL `UPDATE` / `DELETE`)
- [ ] Login pengguna
- [ ] Dashboard grafik hasil analisis

## Pembuat
Ilham Ramadhan — [GitHub](https://github.com/ilhamramadhan0254)