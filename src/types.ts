export interface Wilayah {
  kodeWilayah: string
  namaWilayah: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  kelurahan: string
  kbsni: string | null
}

export interface Pengembang {
  id?: number
  nama: string
  asosiasi: string | null
  email?: string
  noTelp?: string
}

export interface LokasiListItem {
  idLokasi: string
  namaPerumahan: string
  jenisPerumahan: string
  jumlahUnit: string
  jumlahUnitKomersil: string
  foto: string[]
  wilayah: Wilayah
  pengembang: {
    nama: string
    asosiasi: string
  }
}

export interface TipeRumah {
  id?: number
  idLokasi: string
  status: string
  nama: string
  harga: number
  luasTanah: number
  luasBangunan: number
  kamarTidur: number
  kamarMandi: number
  fotoTampak: string | null
  fotoDenah: string | null
  spesifikasiAtap?: string | null
  spesifikasiDinding?: string | null
  spesifikasiLantai?: string | null
  spesifikasiPondasi?: string | null
  jumlahLantai?: number
}

export interface CountStok {
  idLokasi: string
  subsidi: number
  terjual: number
  komersil: number
  komersilTerjual: number
}

export interface Kantor {
  id?: number
  idLokasi: string
  alamat: string
  nomor: string
  noTelp: string
  email: string
  website: string
}

export interface FotoDetail {
  fotoGerbang: string | null
  fotoContoh: string | null
  fotoTengah: string | null
  koordinatFotoGerbang: string | null
}

export interface DetailLokasiData {
  idLokasi: string
  namaPerumahan: string
  jenisPerumahan: number
  pengembang: Pengembang & { asosiasiObj?: { id: number; nama: string; singkatan: string } }
  wilayah: Wilayah
  kantors: Kantor[]
  tipes: TipeRumah[]
  count: CountStok
  foto: FotoDetail
}

export interface HomepageData {
  page: number
  maxPage: number
  count: Record<string, string>
  listLokasi: LokasiListItem[]
}

export interface DbLokasi {
  id_lokasi: string
  nama_perumahan: string
  jenis_perumahan: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  kelurahan: string
  developer: string
  asosiasi: string | null
  foto_url: string | null
  jumlah_unit: number
  koordinat: string | null
  created_at: string
  updated_at: string
}

export interface ScrapeResult {
  lokasiBaru: number
  lokasiDiupdate: number
  tipeBaru: number
  errors: string[]
  durasiMs: number
}

export interface ScrapeConfig {
  dryRun?: boolean
  concurrency?: number
  delayMs?: number
  baseUrl?: string
}
