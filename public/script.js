// ===== 1. AMBIL ELEMEN =====
const form = document.getElementById("form-sampel");
const tabel = document.getElementById("tabel-sampel");
const kotakCari = document.getElementById("cari");
const ringkasan = document.getElementById("ringkasan");
const tombolSimpan = document.getElementById("tombol-simpan");
const tombolBatal = document.getElementById("tombol-batal");

// ===== 2. DATA =====
let dataSampel = JSON.parse(localStorage.getItem("dataSampel")) || [];
let sampelDiedit = null; // null = sedang tidak mengedit apa-apa

function simpanData() {
    fetch("/api/sampel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataSampel)
    }).then(function (respon) {
        if (!respon.ok) {
            alert("Gagal menyimpan ke server! Cek apakah kode sampel ada yang dobel.");
        }
    });
}

// ===== 3. FORMAT TANGGAL: 2022-01-14 → 14/01/2022 =====
function formatTanggal(teks) {
    if (!teks) return "";
    const bagian = teks.split("-"); // ["2022", "01", "14"]
    return bagian[2] + "/" + bagian[1] + "/" + bagian[0];
}

// ===== 4. MODE EDIT =====
function mulaiEdit(sampel) {
    document.getElementById("kode").value = sampel.kode;
    document.getElementById("tanggal").value = sampel.tanggal;
    document.getElementById("jenis").value = sampel.jenis;
    document.getElementById("hasil").value = sampel.hasil;
    document.getElementById("analis").value = sampel.analis;

    sampelDiedit = sampel;
    tombolSimpan.textContent = "Update Sampel";
    tombolBatal.hidden = false;
    form.scrollIntoView({ behavior: "smooth" }); // gulir ke form
}

function selesaiEdit() {
    sampelDiedit = null;
    form.reset();
    tombolSimpan.textContent = "Simpan";
    tombolBatal.hidden = true;
}

// ===== 5. HAPUS =====
function hapusSampel(sampel) {
    if (confirm("Hapus sampel " + sampel.kode + "?")) {
        dataSampel.splice(dataSampel.indexOf(sampel), 1);
        if (sampel === sampelDiedit) selesaiEdit();
        simpanData();
        tampilkanTabel();
    }
}

// ===== 6. RINGKASAN =====
function buatKartu(judul, angka) {
    const kartu = document.createElement("div");
    kartu.className = "kartu";
    const nilai = document.createElement("strong");
    nilai.textContent = angka;
    kartu.appendChild(nilai);
    kartu.append(judul);
    ringkasan.appendChild(kartu);
}

function tampilkanRingkasan() {
    const hitung = {};
    dataSampel.forEach(function (sampel) {
        hitung[sampel.jenis] = (hitung[sampel.jenis] || 0) + 1;
    });

    ringkasan.innerHTML = "";
    buatKartu("Total Sampel", dataSampel.length);
    for (const jenis in hitung) {
        buatKartu(jenis, hitung[jenis]);
    }
}

// ===== 7. TABEL =====
function buatTombol(teks, kelas, aksi) {
    const tombol = document.createElement("button");
    tombol.textContent = teks;
    tombol.className = kelas;
    tombol.addEventListener("click", aksi);
    return tombol;
}

function tampilkanTabel() {
    tabel.innerHTML = "";
    const kata = kotakCari.value.toLowerCase();

    const hasilSaring = dataSampel.filter(function (sampel) {
        const teks = (sampel.kode + " " + sampel.jenis + " " + sampel.analis).toLowerCase();
        return teks.includes(kata);
    });

    hasilSaring.forEach(function (sampel) {
        const baris = document.createElement("tr");
        const isi = [sampel.kode, formatTanggal(sampel.tanggal), sampel.jenis, sampel.hasil, sampel.analis];

        isi.forEach(function (teks) {
            const sel = document.createElement("td");
            sel.textContent = teks;
            baris.appendChild(sel);
        });

        const selAksi = document.createElement("td");
        selAksi.appendChild(buatTombol("Edit", "tombol-edit", function () { mulaiEdit(sampel); }));
        selAksi.appendChild(buatTombol("Hapus", "tombol-hapus", function () { hapusSampel(sampel); }));
        baris.appendChild(selAksi);

        tabel.appendChild(baris);
    });

    tampilkanRingkasan();
}

// ===== 8. SIMPAN / UPDATE =====
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const kodeBaru = document.getElementById("kode").value.trim().toUpperCase();

    // Kode tidak boleh sama dengan sampel LAIN (sampel yang sedang diedit tidak dihitung)
    const sudahAda = dataSampel.some(function (sampel) {
        return sampel.kode === kodeBaru && sampel !== sampelDiedit;
    });
    if (sudahAda) {
        alert("Kode sampel " + kodeBaru + " sudah ada! Gunakan kode lain.");
        return;
    }

    const isiForm = {
        kode: kodeBaru,
        tanggal: document.getElementById("tanggal").value,
        jenis: document.getElementById("jenis").value,
        hasil: document.getElementById("hasil").value,
        analis: document.getElementById("analis").value.trim()
    };

    if (sampelDiedit) {
        // Mode edit: timpa data lama dengan isi form
        Object.assign(sampelDiedit, isiForm);
    } else {
        // Mode biasa: tambah data baru
        dataSampel.push(isiForm);
    }

    simpanData();
    tampilkanTabel();
    selesaiEdit();
});

tombolBatal.addEventListener("click", selesaiEdit);

// ===== 9. EXPORT CSV =====
function exportCSV() {
    if (dataSampel.length === 0) {
        alert("Belum ada data untuk di-export.");
        return;
    }

    const baris = [["Kode", "Tanggal", "Jenis Analisis", "Hasil", "Analis"]];
    dataSampel.forEach(function (sampel) {
        baris.push([
            '="' + sampel.kode + '"',
            sampel.tanggal,
            sampel.jenis,
            String(sampel.hasil).replace(".", ","),
            sampel.analis
        ]);
    });

    const teksCSV = baris.map(function (kolom) {
        return kolom.map(function (isi) {
            return '"' + String(isi).replace(/"/g, '""') + '"';
        }).join(";");
    }).join("\n");

    const file = new Blob(["\uFEFF" + teksCSV], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "data_sampel_lab_PDU.csv";
    link.click();
}

// ===== 10. HUBUNGKAN KOTAK CARI & TOMBOL EXPORT =====
kotakCari.addEventListener("input", tampilkanTabel);
document.getElementById("tombol-export").addEventListener("click", exportCSV);
// ===== 10B. BACKUP DATA KE FILE .JSON =====
function backupData() {
    if (dataSampel.length === 0) {
        alert("Belum ada data untuk di-backup.");
        return;
    }

    const teks = JSON.stringify(dataSampel, null, 2);
    const tanggalHariIni = new Date().toISOString().slice(0, 10); // contoh: 2026-11-28

    const file = new Blob([teks], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "backup_lab_PDU_" + tanggalHariIni + ".json";
    link.click();
}

// ===== 10C. PULIHKAN DATA DARI FILE .JSON =====
function pulihkanData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const pembaca = new FileReader();

    pembaca.onload = function () {
        try {
            const dataBaru = JSON.parse(pembaca.result);

            // Pastikan isinya benar-benar daftar data sampel
            const valid = Array.isArray(dataBaru) && dataBaru.every(function (sampel) {
                return sampel && typeof sampel.kode === "string";
            });
            if (!valid) throw new Error("format salah");

            const yakin = confirm(
                "Pulihkan " + dataBaru.length + " sampel dari file backup?\n" +
                "Data yang sekarang (" + dataSampel.length + " sampel) akan DIGANTI."
            );

            if (yakin) {
                dataSampel = dataBaru;
                simpanData();
                selesaiEdit();
                tampilkanTabel();
                alert("Data berhasil dipulihkan!");
            }
        } catch (error) {
            alert("File tidak bisa dibaca. Pastikan itu file backup dari aplikasi ini.");
        }

        event.target.value = ""; // reset supaya file yang sama bisa dipilih lagi
    };

    pembaca.readAsText(file);
}

// Hubungkan tombol-tombolnya
const inputFile = document.getElementById("file-backup");
document.getElementById("tombol-backup").addEventListener("click", backupData);
document.getElementById("tombol-pulihkan").addEventListener("click", function () {
    inputFile.click(); // buka jendela pilih file
});
inputFile.addEventListener("change", pulihkanData);
// ===== 11. JALANKAN SAAT HALAMAN DIBUKA =====
fetch("/api/sampel")
    .then(function (respon) { return respon.json(); })
    .then(function (data) {
        dataSampel = data;
        tampilkanTabel();
    });