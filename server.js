// ===== 1. AMBIL EXPRESS & SQLITE =====
const express = require("express");
const { DatabaseSync } = require("node:sqlite");
const app = express();

// ===== 2. BUKA DATABASE =====
const db = new DatabaseSync("lab.db");

// ===== 3. BUAT TABEL SAMPEL =====
db.exec(`
  CREATE TABLE IF NOT EXISTS sampel (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    kode    TEXT NOT NULL UNIQUE,
    tanggal TEXT NOT NULL,
    jenis   TEXT NOT NULL,
    hasil   REAL NOT NULL,
    analis  TEXT NOT NULL
  )
`);

// ===== 4. PENGATURAN =====
app.use(express.json({ limit: "5mb" })); // BARU: boleh terima data sampai 5 MB
app.use(express.static("public"));

// ===== 5. KIRIM DAFTAR SAMPEL =====
app.get("/api/sampel", (req, res) => {
  const daftar = db.prepare("SELECT * FROM sampel").all();
  res.json(daftar);
});

// ===== 6. SIMPAN SATU SAMPEL BARU =====
app.post("/api/sampel", (req, res) => {
  const { kode, tanggal, jenis, hasil, analis } = req.body;
  try {
    db.prepare(
      "INSERT INTO sampel (kode, tanggal, jenis, hasil, analis) VALUES (?, ?, ?, ?, ?)"
    ).run(kode, tanggal, jenis, Number(hasil), analis);
    res.json({ pesan: "Sampel tersimpan!" });
  } catch (error) {
    res.status(400).json({ pesan: "Gagal: " + error.message });
  }
});

// ===== 7. SIMPAN SELURUH DAFTAR (BARU) =====
// Isi tabel dikosongkan, lalu diisi ulang dengan daftar dari web
app.put("/api/sampel", (req, res) => {
  const daftar = req.body;
  try {
    db.exec("BEGIN");
    db.exec("DELETE FROM sampel");
    const tambah = db.prepare(
      "INSERT INTO sampel (kode, tanggal, jenis, hasil, analis) VALUES (?, ?, ?, ?, ?)"
    );
    for (const s of daftar) {
      tambah.run(s.kode, s.tanggal, s.jenis, Number(s.hasil), s.analis);
    }
    db.exec("COMMIT");
    res.json({ pesan: "Semua data tersimpan!" });
  } catch (error) {
    db.exec("ROLLBACK");
    res.status(400).json({ pesan: "Gagal: " + error.message });
  }
});

// ===== 8. NYALAKAN SERVER =====
app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});