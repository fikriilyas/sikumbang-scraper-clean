CREATE TABLE IF NOT EXISTS lokasi (
  id_lokasi TEXT PRIMARY KEY,
  nama_perumahan TEXT NOT NULL,
  jenis_perumahan TEXT DEFAULT 'Rumah Tapak',
  provinsi TEXT NOT NULL,
  kabupaten TEXT NOT NULL,
  kecamatan TEXT NOT NULL,
  kelurahan TEXT NOT NULL,
  developer TEXT NOT NULL,
  asosiasi TEXT,
  foto_url TEXT,
  jumlah_unit INTEGER DEFAULT 0,
  koordinat TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tipe_rumah (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_lokasi TEXT NOT NULL,
  status TEXT NOT NULL,
  nama TEXT NOT NULL,
  harga INTEGER NOT NULL,
  luas_tanah REAL NOT NULL,
  luas_bangunan REAL NOT NULL,
  kamar_tidur INTEGER DEFAULT 0,
  kamar_mandi INTEGER DEFAULT 0,
  foto_tampak TEXT,
  foto_denah TEXT,
  spesifikasi_atap TEXT,
  spesifikasi_dinding TEXT,
  spesifikasi_lantai TEXT,
  spesifikasi_pondasi TEXT,
  jumlah_lantai INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (id_lokasi) REFERENCES lokasi(id_lokasi) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS count_stok (
  id_lokasi TEXT PRIMARY KEY,
  subsidi INTEGER DEFAULT 0,
  terjual INTEGER DEFAULT 0,
  komersil INTEGER DEFAULT 0,
  komersil_terjual INTEGER DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (id_lokasi) REFERENCES lokasi(id_lokasi) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS kantor (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_lokasi TEXT NOT NULL,
  alamat TEXT,
  nomor TEXT,
  no_telp TEXT,
  email TEXT,
  website TEXT,
  FOREIGN KEY (id_lokasi) REFERENCES lokasi(id_lokasi) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tipe_rumah_id_lokasi ON tipe_rumah(id_lokasi);
CREATE INDEX IF NOT EXISTS idx_kantor_id_lokasi ON kantor(id_lokasi);
CREATE INDEX IF NOT EXISTS idx_lokasi_provinsi ON lokasi(provinsi);
CREATE INDEX IF NOT EXISTS idx_lokasi_kabupaten ON lokasi(kabupaten);
