-- enviro.go: usulan skema database produksi (Supabase / PostgreSQL + PostGIS)
-- Prinsip: ID dibuat di HP (offline-first), status disimpan sebagai riwayat event (append-only),
-- kode wilayah memakai kode BPS/Kemendagri yang sama dengan aplikasi.
create extension if not exists postgis;
create extension if not exists pgcrypto;

-- ===== Wilayah (referensi, diisi sekali dari data Kemendagri) =====
create table wil_kabupaten (id char(4) primary key, nama text not null, jenis text check (jenis in ('kab','kota')), pilot_mataraman boolean default false, titik geography(point));
create table wil_kecamatan (id char(7) primary key, kab_id char(4) references wil_kabupaten, nama text not null);
create table wil_desa      (id char(10) primary key, kec_id char(7) references wil_kecamatan, nama text not null, titik geography(point));

-- ===== Kelembagaan & anggota =====
create table hub (id text primary key, nama text, kab_id char(4) references wil_kabupaten, titik geography(point), koperasi text, created_at timestamptz default now());
create type peran as enum ('petani','driver','hub','pemantau');
create table anggota (
  id text primary key,                         -- AGT-xxxx dibuat di HP
  auth_user uuid unique references auth.users, -- login Supabase (OTP SMS/WhatsApp lebih aman daripada PIN lokal)
  nama text not null, no_hp text unique, peran peran not null,
  hub_id text references hub, kab_id char(4) references wil_kabupaten, kec_id char(7), desa_id char(10),
  kec_nama text, desa_nama text,               -- cadangan bila diketik manual saat tanpa sinyal
  kelompok_tani text, didaftarkan_oleh text references anggota,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ===== Setoran & pelacakan =====
create table setoran (
  id text primary key, anggota_id text references anggota not null, hub_id text references hub,
  jenis text not null check (jenis in ('jerami','sekam','tongkol','bagasse','kopi','kakao','campuran')),
  kg_perkiraan numeric not null check (kg_perkiraan > 0 and kg_perkiraan <= 20000),
  kab_id char(4), kec_id char(7), desa_id char(10), titik geography(point),
  siap_jemput date, catatan text, kanal text check (kanal in ('aplikasi','SMS','USSD','kader')),
  status text not null default 'menunggu',      -- status terkini (cache); sumber kebenaran = setoran_event
  created_at timestamptz not null, updated_at timestamptz default now()
);
create table setoran_event (                    -- append-only: tidak pernah di-update/delete
  id bigserial primary key, setoran_id text references setoran not null,
  status text not null, oleh text references anggota, waktu timestamptz not null,
  titik geography(point), akurasi_m int, data jsonb
);
create table jadwal_rit (id text primary key, driver_id text references anggota, tanggal date, rit int, kendaraan text, kapasitas_kg int);
create table jadwal_titik (rit_id text references jadwal_rit, setoran_id text references setoran, urutan int, primary key (rit_id, setoran_id));
create table jemput (setoran_id text primary key references setoran, driver_id text references anggota, kg_dimuat numeric, waktu timestamptz, titik geography(point), akurasi_m int, jarak_dari_titik_petani_m int);
create table driver_jejak (id bigserial primary key, driver_id text references anggota, rit_id text references jadwal_rit, waktu timestamptz, titik geography(point)); -- opsional, hanya dengan persetujuan driver
create table timbang (
  setoran_id text primary key references setoran, petugas_id text references anggota,
  kg_aktual numeric not null, jenis_verifikasi text, kadar_air numeric, kebersihan text, mutu char(1) check (mutu in ('A','B','C')),
  poin int not null, diterima boolean not null, ditandai text[], waktu timestamptz not null
);
create table poin_mutasi (id bigserial primary key, anggota_id text references anggota, delta int not null, sebab text, ref text, waktu timestamptz default now()); -- saldo = sum(delta)

-- ===== Pengolahan & mutu =====
create table batch (id text primary key, hub_id text references hub, teknologi text, bahan text, kg_bahan numeric, status text, mulai timestamptz, selesai timestamptz, hasil numeric, satuan text, qc text, operator_id text references anggota);
create table batch_bahan (batch_id text references batch, setoran_id text references setoran, kg numeric not null, primary key (batch_id, setoran_id)); -- silsilah: petani → batch
create table batch_sop (batch_id text references batch, butir text, dicentang boolean, waktu timestamptz);
create table sensor_bacaan (id bigserial primary key, batch_id text references batch, waktu timestamptz, suhu numeric, kelembapan numeric, sumber text default 'manual', peringatan text); -- siap disambung IoT

-- ===== Distribusi, penukaran, karbon =====
create table distribusi (id text primary key, hub_id text references hub, produk text, qty numeric, jalur text check (jalur in ('komunitas','pasar')), anggota_id text references anggota, mitra text, harga_satuan numeric, keperluan text, waktu timestamptz);
create table penukaran (id text primary key, anggota_id text references anggota, item text, poin int, status text, waktu timestamptz, diserahkan timestamptz);
create table token_karbon (id text primary key, batch_id text unique references batch, kg_co2e numeric, kadar_c numeric, faktor_permanen numeric, diverifikasi_oleh text references anggota, waktu timestamptz, status_verifikasi text default 'internal'); -- 'internal' → 'terverifikasi_lembaga'
create table token_alokasi (token_id text references token_karbon, anggota_id text references anggota, kg_co2e numeric, primary key (token_id, anggota_id));

-- ===== Ledger (blockchain ringan) =====
create table ledger (i bigint primary key, waktu timestamptz, tipe text, ref text, data text, prev_hash char(64), hash char(64) unique, perangkat text);
-- Server menghitung ulang hash saat menerima; hash akhir harian bisa dipublikasikan (anchor) untuk bukti publik.

-- ===== Indeks untuk pelacakan & rute =====
create index on setoran (status, kab_id);
create index on setoran using gist (titik);
create index on setoran_event (setoran_id, waktu);
create index on batch_bahan (setoran_id);
create index on ledger (ref);

-- ===== Row Level Security (ringkas) =====
alter table setoran enable row level security;
create policy petani_milik on setoran for select using (anggota_id = (select id from anggota where auth_user = auth.uid()));
create policy staf_hub on setoran for all using (exists (select 1 from anggota a where a.auth_user = auth.uid() and a.peran in ('hub','pemantau','driver')));
-- Terapkan pola serupa untuk tabel lain; pemantau hanya SELECT.
