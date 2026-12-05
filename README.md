# enviro.go

Prototipe ekosistem pertanian sirkular Jawa Timur sesuai proposal PKM-GFT: **tiga aplikasi** dari satu kode, bisa dipasang di Android/iPhone (PWA) dan di-host gratis di GitHub Pages.

| Aplikasi | Folder | Untuk |
|---|---|---|
| enviro.go Petani | `petani/` | Setor biomassa, status jemput, poin, kredit karbon, SMS/USSD, belajar |
| enviro.go Driver | `driver/` | Jadwal otomatis per klaster, peta rute, navigasi, konfirmasi jemput + GPS |
| enviro.go Hub | `hub/` | Operator: timbang, olah SOP + sensor, distribusi, anggota. Pemantau: KPI, karbon, ledger, lacak |

## Publikasi ke GitHub Pages

1. Buat repositori baru di GitHub, misalnya `enviro-go` (Public).
2. **Add file → Upload files**, seret **isi** folder ini (bukan berkas zip-nya), lalu **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → **Save**.
4. Tunggu 1–2 menit. Aplikasi ada di `https://<username>.github.io/enviro-go/`.

## Pasang di HP

- **Android (Chrome):** buka tautan → pilih aplikasi → menu ⋮ → **Instal aplikasi**. Ulangi untuk aplikasi lain; ketiganya muncul sebagai ikon terpisah.
- **iPhone (Safari):** Bagikan → **Tambahkan ke Layar Utama**.
- **Butuh berkas APK?** Buka [pwabuilder.com](https://www.pwabuilder.com), masukkan tautan `.../petani/`, pilih **Android → Generate**. Hasilnya APK/AAB (Trusted Web Activity) yang bisa dipasang langsung atau diunggah ke Play Store. Ulangi untuk `driver/` dan `hub/`.

> Mengapa versi lama tidak bisa dibuka di Android: berkas `.html` yang dibuka dari WhatsApp/pengelola berkas dijalankan oleh penampil yang memblokir JavaScript atau penyimpanan. iPhone membukanya di Safari sehingga jalan. Selalu bagikan **tautan https**, bukan berkasnya.

## Uji coba

Di setiap aplikasi ketuk **Coba dengan akun demo** (PIN `1234`). Ketiga aplikasi di satu HP berbagi data, jadi alur petani → driver → hub bisa dicoba lengkap.

| Akun demo | Nomor HP |
|---|---|
| Petani | 081200000001 |
| Driver | 081200000010 |
| Operator Hub | 081200000020 |
| Pemantau | 081200000030 |

## Pemetaan proposal → fitur

| Proposal | Di aplikasi |
|---|---|
| Offline-first, sinkron saat ada sinyal | Data di HP + service worker; indikator sinyal; antrean sinkron |
| P2P / DTN | Paket data `EGO2:` untuk dititipkan antar-HP |
| Blockchain ringan | Ledger berantai SHA-256 + tombol periksa keaslian |
| Input ikon, suara, template, SMS/USSD | Simbol jenis, input suara, "Ulangi setoran", simulasi SMS & `*155#` |
| Smart Grid Biomass Logistic, hub and spoke | Jadwal otomatis per klaster terdekat, bagi rit sesuai kapasitas, peta rute |
| 7 tahap alur | Beranda Hub menampilkan tujuh tahap dan jumlah data |
| Adaptive Processing Hub + sensor | Batch dengan checklist SOP, log suhu/kelembapan dengan peringatan rentang |
| Traceability | Bahan batch diambil FIFO dari setoran sehingga silsilah petani → batch → token tercatat; menu Lacak |
| Carbon Credit Integration | MRV biochar, CO₂e = biochar × C × 44/12 × permanen, token dibagi ke petani pemasok |
| Insentif poin | Poin per mutu A/B/C, katalog tukar, serah di hub |
| Dual loop distribution | Jalur komunitas & pasar, omzet mitra |
| Literasi bertingkat, demo plot | Menu Belajar (5 modul per peran) |
| KPI tahun 1 | Dasbor KPI + karbon |
| Mitigasi risiko data | Cadangan/pulihkan, role-based access (PIN per peran), audit di ledger |

## Batasan prototipe

- Server koperasi masih disimulasikan; data hanya ada di HP. Usulan skema produksi: `docs/schema.sql` (Supabase/PostgreSQL + PostGIS).
- PIN disimpan sebagai hash di HP; untuk produksi pakai login OTP SMS/WhatsApp lewat server.
- Daftar kecamatan/desa dimuat dari API wilayah (emsifa, kode Kemendagri) saat ada sinyal lalu disimpan; tanpa sinyal bisa diketik manual.
- Faktor karbon adalah asumsi; klaim resmi perlu uji lab dan verifikasi lembaga.
- Setelah mengubah berkas, naikkan `VERSION` di `sw.js` agar HP mengambil versi baru.
