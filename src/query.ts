import { initDb, closeDb, getDb } from './db/client'

initDb()
const db = getDb()

const rows = db.prepare(`
  SELECT
    l.id_lokasi,
    l.nama_perumahan,
    l.provinsi,
    l.kabupaten,
    l.kecamatan,
    l.developer,
    cs.subsidi,
    cs.terjual,
    (cs.subsidi - cs.terjual) as sisa,
    l.foto_url
  FROM lokasi l
  JOIN count_stok cs ON l.id_lokasi = cs.id_lokasi
  WHERE (cs.subsidi - cs.terjual) > 0
  ORDER BY sisa DESC, l.nama_perumahan ASC
`).all() as any[]

console.log('=== SISA RUMAH SUBSIDI TERSEDIA ===')
console.log(`Total lokasi dengan sisa > 0: ${rows.length}`)
console.log('')

console.table(rows.map((r, i) => ({
  '#': i + 1,
  Perumahan: r.nama_perumahan,
  Lokasi: `${r.kabupaten}, ${r.provinsi}`,
  Subsidi: r.subsidi,
  Terjual: r.terjual,
  Sisa: r.sisa,
  Developer: r.developer,
})))

const totalSisa = rows.reduce((sum: number, r: any) => sum + r.sisa, 0)
const totalSubsidi = rows.reduce((sum: number, r: any) => sum + r.subsidi, 0)
const totalTerjual = rows.reduce((sum: number, r: any) => sum + r.terjual, 0)

console.log('')
console.log('=== RINGKASAN ===')
console.log(`Total unit subsidi  : ${totalSubsidi}`)
console.log(`Total unit terjual  : ${totalTerjual}`)
console.log(`Total sisa tersedia : ${totalSisa}`)
console.log(`Persentase terjual  : ${totalSubsidi > 0 ? ((totalTerjual / totalSubsidi) * 100).toFixed(1) : 0}%`)

closeDb()
