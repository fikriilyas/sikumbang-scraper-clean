import { getDb } from './client'
import { DetailLokasiData, LokasiListItem } from '../types'

export function upsertLokasi(item: LokasiListItem): boolean {
  const db = getDb()
  const existing = db
    .prepare('SELECT id_lokasi FROM lokasi WHERE id_lokasi = ?')
    .get(item.idLokasi) as any

  const fotoUrl = Array.isArray(item.foto) && item.foto.length > 0
    ? item.foto[0]
    : null

  if (existing) {
    db.prepare(
      `UPDATE lokasi SET
        nama_perumahan = ?,
        jenis_perumahan = ?,
        provinsi = ?,
        kabupaten = ?,
        kecamatan = ?,
        kelurahan = ?,
        developer = ?,
        asosiasi = ?,
        foto_url = ?,
        updated_at = datetime('now')
      WHERE id_lokasi = ?`
    ).run(
      item.namaPerumahan,
      item.jenisPerumahan,
      item.wilayah.provinsi,
      item.wilayah.kabupaten,
      item.wilayah.kecamatan,
      item.wilayah.kelurahan,
      item.pengembang.nama,
      item.pengembang.asosiasi,
      fotoUrl,
      item.idLokasi
    )
    return false
  }

  db.prepare(
    `INSERT INTO lokasi (id_lokasi, nama_perumahan, jenis_perumahan, provinsi, kabupaten, kecamatan, kelurahan, developer, asosiasi, foto_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    item.idLokasi,
    item.namaPerumahan,
    item.jenisPerumahan,
    item.wilayah.provinsi,
    item.wilayah.kabupaten,
    item.wilayah.kecamatan,
    item.wilayah.kelurahan,
    item.pengembang.nama,
    item.pengembang.asosiasi,
    fotoUrl
  )
  return true
}

export function upsertDetail(detail: DetailLokasiData): { tipeBaru: number } {
  const db = getDb()

  db.prepare(
    `UPDATE lokasi SET
      nama_perumahan = ?,
      provinsi = ?,
      kabupaten = ?,
      kecamatan = ?,
      kelurahan = ?,
      developer = ?,
      asosiasi = ?,
      koordinat = ?,
      updated_at = datetime('now')
    WHERE id_lokasi = ?`
  ).run(
    detail.namaPerumahan,
    detail.wilayah.provinsi,
    detail.wilayah.kabupaten,
    detail.wilayah.kecamatan,
    detail.wilayah.kelurahan,
    detail.pengembang.nama,
    detail.pengembang.asosiasi,
    detail.foto.koordinatFotoGerbang,
    detail.idLokasi
  )

  // Upsert count_stok
  db.prepare(
    `INSERT INTO count_stok (id_lokasi, subsidi, terjual, komersil, komersil_terjual, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id_lokasi) DO UPDATE SET
       subsidi = excluded.subsidi,
       terjual = excluded.terjual,
       komersil = excluded.komersil,
       komersil_terjual = excluded.komersil_terjual,
       updated_at = datetime('now')`
  ).run(
    detail.idLokasi,
    detail.count.subsidi,
    detail.count.terjual,
    detail.count.komersil,
    detail.count.komersilTerjual
  )

  // Delete old tipe_rumah and re-insert
  db.prepare('DELETE FROM tipe_rumah WHERE id_lokasi = ?').run(detail.idLokasi)

  const insertTipe = db.prepare(
    `INSERT INTO tipe_rumah (id_lokasi, status, nama, harga, luas_tanah, luas_bangunan, kamar_tidur, kamar_mandi, foto_tampak, foto_denah, spesifikasi_atap, spesifikasi_dinding, spesifikasi_lantai, spesifikasi_pondasi, jumlah_lantai)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )

  for (const tipe of detail.tipes) {
    insertTipe.run(
      tipe.idLokasi,
      tipe.status,
      tipe.nama,
      tipe.harga,
      tipe.luasTanah,
      tipe.luasBangunan,
      tipe.kamarTidur,
      tipe.kamarMandi,
      tipe.fotoTampak,
      tipe.fotoDenah,
      tipe.spesifikasiAtap ?? null,
      tipe.spesifikasiDinding ?? null,
      tipe.spesifikasiLantai ?? null,
      tipe.spesifikasiPondasi ?? null,
      tipe.jumlahLantai ?? 1
    )
  }

  // Delete old kantor and re-insert
  db.prepare('DELETE FROM kantor WHERE id_lokasi = ?').run(detail.idLokasi)

  const insertKantor = db.prepare(
    `INSERT INTO kantor (id_lokasi, alamat, nomor, no_telp, email, website)
     VALUES (?, ?, ?, ?, ?, ?)`
  )

  for (const kantor of detail.kantors) {
    insertKantor.run(
      kantor.idLokasi,
      kantor.alamat,
      kantor.nomor,
      kantor.noTelp,
      kantor.email,
      kantor.website
    )
  }

  return { tipeBaru: detail.tipes.length }
}

export function hasDetail(idLokasi: string): boolean {
  const db = getDb()
  const row = db
    .prepare('SELECT 1 FROM count_stok WHERE id_lokasi = ?')
    .get(idLokasi)
  return !!row
}

export function getAllLokasiIds(): Set<string> {
  const db = getDb()
  const rows = db.prepare('SELECT id_lokasi FROM lokasi').all() as any[]
  return new Set(rows.map((r) => r.id_lokasi))
}

export function getStats(): {
  totalLokasi: number
  totalTipe: number
  totalSubsidi: number
  totalTerjual: number
  sisaTersedia: number
} {
  const db = getDb()
  const lokasi = (db.prepare('SELECT COUNT(*) as c FROM lokasi').get() as any).c
  const tipe = (db.prepare('SELECT COUNT(*) as c FROM tipe_rumah').get() as any).c
  const stok = db.prepare(
    `SELECT
      COALESCE(SUM(subsidi), 0) as totalSubsidi,
      COALESCE(SUM(terjual), 0) as totalTerjual
    FROM count_stok`
  ).get() as any

  return {
    totalLokasi: lokasi,
    totalTipe: tipe,
    totalSubsidi: stok.totalSubsidi,
    totalTerjual: stok.totalTerjual,
    sisaTersedia: stok.totalSubsidi,
  }
}
