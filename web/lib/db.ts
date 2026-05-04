import Database from 'better-sqlite3'
import path from 'path'
import type { LokasiRow, TipeRumahRow, CountStokRow, KantorRow, FilterParams } from './types'

const DB_PATH = '/home/joan/sikumbang-scraper/data/sikumbang.db'

let _db: Database.Database | null = null

function getDb(): Database.Database {
  if (_db) return _db
  _db = new Database(DB_PATH, { readonly: true })
  _db.pragma('journal_mode = WAL')
  return _db
}

export function getProvinsiList(): string[] {
  const db = getDb()
  const rows = db
    .prepare('SELECT DISTINCT provinsi FROM lokasi ORDER BY provinsi')
    .all() as { provinsi: string }[]
  return rows.map((r) => r.provinsi)
}

export function getKabupatenList(provinsi?: string): string[] {
  const db = getDb()
  if (provinsi) {
    const rows = db
      .prepare('SELECT DISTINCT kabupaten FROM lokasi WHERE provinsi = ? ORDER BY kabupaten')
      .all(provinsi) as { kabupaten: string }[]
    return rows.map((r) => r.kabupaten)
  }
  const rows = db
    .prepare('SELECT DISTINCT kabupaten FROM lokasi ORDER BY kabupaten')
    .all() as { kabupaten: string }[]
  return rows.map((r) => r.kabupaten)
}

export function getLokasiList(filters: FilterParams) {
  const db = getDb()
  const {
    search,
    provinsi,
    kabupaten,
    harga_min,
    harga_max,
    luas_tanah_min,
    luas_bangunan_min,
    kamar_tidur,
    sisa_only = true,
    sort = 'terbaru',
    page = 1,
    per_page = 20,
    compare_ids,
    lat,
    lng,
  } = filters

  const conditions: string[] = []
  const params: any[] = []

  if (compare_ids && compare_ids.length > 0) {
    const placeholders = compare_ids.map(() => '?').join(',')
    conditions.push(`l.id_lokasi IN (${placeholders})`)
    params.push(...compare_ids)
  }

  if (search) {
    conditions.push('(l.nama_perumahan LIKE ? OR l.developer LIKE ? OR l.kecamatan LIKE ? OR l.kabupaten LIKE ?)')
    const q = `%${search}%`
    params.push(q, q, q, q)
  }

  if (provinsi) {
    conditions.push('l.provinsi = ?')
    params.push(provinsi)
  }

  if (kabupaten) {
    conditions.push('l.kabupaten = ?')
    params.push(kabupaten)
  }

  if (sisa_only && !compare_ids?.length) {
    conditions.push('cs.subsidi > 0')
  }

  if (sort === 'jarak' && lat !== undefined && lng !== undefined) {
    conditions.push('l.koordinat IS NOT NULL')
  }

  const havingConditions: string[] = []
  const havingParams: any[] = []

  if (harga_min !== undefined && harga_min > 0) {
    havingConditions.push('harga_min >= ?')
    havingParams.push(harga_min)
  }

  if (harga_max !== undefined && harga_max > 0) {
    havingConditions.push('harga_min <= ?')
    havingParams.push(harga_max)
  }

  if (luas_tanah_min !== undefined && luas_tanah_min > 0) {
    havingConditions.push('luas_tanah_min >= ?')
    havingParams.push(luas_tanah_min)
  }

  if (luas_bangunan_min !== undefined && luas_bangunan_min > 0) {
    havingConditions.push('luas_bangunan_min >= ?')
    havingParams.push(luas_bangunan_min)
  }

  if (kamar_tidur !== undefined && kamar_tidur > 0) {
    havingConditions.push('kamar_tidur_max >= ?')
    havingParams.push(kamar_tidur)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const havingClause = havingConditions.length > 0 ? `HAVING ${havingConditions.join(' AND ')}` : ''

  let orderBy = 'l.created_at DESC'
  switch (sort) {
    case 'harga_asc': orderBy = 'harga_min ASC'; break
    case 'harga_desc': orderBy = 'harga_min DESC'; break
    case 'sisa_desc': orderBy = 'cs.subsidi DESC'; break
    case 'terbaru': orderBy = 'l.created_at DESC'; break
    case 'jarak':
      if (lat !== undefined && lng !== undefined) orderBy = ''
      break
  }

  const isJarakWithCoords = sort === 'jarak' && lat !== undefined && lng !== undefined

  const countQuery = `
    SELECT COUNT(*) as total FROM (
      SELECT l.id_lokasi, cs.subsidi as sisa,
        MIN(tr.harga) as harga_min,
        MAX(tr.luas_tanah) as luas_tanah_max,
        MAX(tr.luas_bangunan) as luas_bangunan_max,
        MIN(tr.luas_tanah) as luas_tanah_min,
        MIN(tr.luas_bangunan) as luas_bangunan_min,
        MAX(tr.kamar_tidur) as kamar_tidur_max
      FROM lokasi l
      LEFT JOIN count_stok cs ON l.id_lokasi = cs.id_lokasi
      LEFT JOIN tipe_rumah tr ON l.id_lokasi = tr.id_lokasi
      ${whereClause}
      GROUP BY l.id_lokasi
      ${havingClause}
    )
  `
  const countResult = db.prepare(countQuery).get(...params, ...havingParams) as { total: number }
  const total = countResult.total

  const offset = (page - 1) * per_page
  const dataQuery = `
    SELECT l.*, cs.subsidi, cs.terjual, cs.subsidi as sisa,
      MIN(tr.harga) as harga_min,
      MAX(tr.luas_tanah) as luas_tanah_max,
      MAX(tr.luas_bangunan) as luas_bangunan_max,
      MIN(tr.luas_tanah) as luas_tanah_min,
      MIN(tr.luas_bangunan) as luas_bangunan_min,
      MAX(tr.kamar_tidur) as kamar_tidur_max
    FROM lokasi l
    LEFT JOIN count_stok cs ON l.id_lokasi = cs.id_lokasi
    LEFT JOIN tipe_rumah tr ON l.id_lokasi = tr.id_lokasi
    ${whereClause}
    GROUP BY l.id_lokasi
    ${havingClause}
    ${isJarakWithCoords ? '' : 'ORDER BY ' + orderBy}
    ${isJarakWithCoords ? '' : 'LIMIT ? OFFSET ?'}
  `

  const allParams = [...params, ...havingParams]
  const rows = isJarakWithCoords
    ? db.prepare(dataQuery).all(...allParams) as any[]
    : db.prepare(dataQuery).all(...allParams, per_page, offset) as any[]

  return {
    data: rows,
    total,
    page: isJarakWithCoords ? 1 : page,
    per_page: isJarakWithCoords ? total : per_page,
    total_pages: isJarakWithCoords ? 1 : Math.ceil(total / per_page),
  }
}

export function getLokasiDetail(idLokasi: string) {
  const db = getDb()
  const lokasi = db.prepare('SELECT * FROM lokasi WHERE id_lokasi = ?').get(idLokasi) as LokasiRow | undefined
  if (!lokasi) return null

  const stok = db.prepare('SELECT * FROM count_stok WHERE id_lokasi = ?').get(idLokasi) as CountStokRow | undefined
  const tipe = db.prepare('SELECT * FROM tipe_rumah WHERE id_lokasi = ?').all(idLokasi) as TipeRumahRow[]
  const kantor = db.prepare('SELECT * FROM kantor WHERE id_lokasi = ?').all(idLokasi) as KantorRow[]

  return {
    ...lokasi,
    subsidi: stok?.subsidi ?? 0,
    terjual: stok?.terjual ?? 0,
    komersil: stok?.komersil ?? 0,
    komersil_terjual: stok?.komersil_terjual ?? 0,
    sisa: stok?.subsidi ?? 0,
    tipe,
    kantor,
  }
}

export function getMapMarkers() {
  const db = getDb()
  return db.prepare(`
    SELECT l.id_lokasi, l.nama_perumahan, l.provinsi, l.kabupaten, l.kecamatan,
      l.koordinat, l.foto_url, l.developer,
      cs.subsidi, cs.terjual, cs.subsidi as sisa,
      MIN(tr.harga) as harga_min
    FROM lokasi l
    LEFT JOIN count_stok cs ON l.id_lokasi = cs.id_lokasi
    LEFT JOIN tipe_rumah tr ON l.id_lokasi = tr.id_lokasi
    WHERE l.koordinat IS NOT NULL AND cs.subsidi > 0
    GROUP BY l.id_lokasi
  `).all() as any[]
}
