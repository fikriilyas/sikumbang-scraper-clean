export interface LokasiRow {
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

export interface TipeRumahRow {
  id: number
  id_lokasi: string
  status: string
  nama: string
  harga: number
  luas_tanah: number
  luas_bangunan: number
  kamar_tidur: number
  kamar_mandi: number
  foto_tampak: string | null
  foto_denah: string | null
  spesifikasi_atap: string | null
  spesifikasi_dinding: string | null
  spesifikasi_lantai: string | null
  spesifikasi_pondasi: string | null
  jumlah_lantai: number
}

export interface CountStokRow {
  id_lokasi: string
  subsidi: number
  terjual: number
  komersil: number
  komersil_terjual: number
  updated_at: string
}

export interface KantorRow {
  id: number
  id_lokasi: string
  alamat: string | null
  nomor: string | null
  no_telp: string | null
  email: string | null
  website: string | null
}

export interface FotoDetailRow {
  fotoGerbang: string | null
  fotoContoh: string | null
  fotoTengah: string | null
  koordinatFotoGerbang: string | null
}

export interface LokasiWithDetails extends LokasiRow {
  sisa: number
  subsidi: number
  terjual: number
  tipe: TipeRumahRow[]
  kantor: KantorRow[]
  foto_detail: FotoDetailRow
  harga_min: number | null
  distance?: number
}

export interface FilterParams {
  search?: string
  provinsi?: string
  kabupaten?: string
  harga_min?: number
  harga_max?: number
  luas_tanah_min?: number
  luas_bangunan_min?: number
  kamar_tidur?: number
  sisa_only?: boolean
  sort?: 'jarak' | 'harga_asc' | 'harga_desc' | 'terbaru' | 'sisa_desc'
  lat?: number
  lng?: number
  page?: number
  per_page?: number
  compare_ids?: string[]
}

export interface ApiResponse<T> {
  data: T
  total: number
  page: number
  per_page: number
  total_pages: number
}
