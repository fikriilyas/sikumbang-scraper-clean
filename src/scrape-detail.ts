import { initDb, closeDb } from './db/client'
import { upsertDetail, hasDetail } from './db/repository'
import { fetchDetail } from './scraper/detail'

function log(msg: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19)
  console.log(`[${ts}] ${msg}`)
}

async function scrapeDetailsByKabupaten(kabupaten: string): Promise<void> {
  initDb()
  const db = require('better-sqlite3')(
    require('path').join(__dirname, '..', 'data', 'sikumbang.db'),
    { readonly: true }
  )

  const rows = db
    .prepare('SELECT id_lokasi, nama_perumahan FROM lokasi WHERE kabupaten = ? ORDER BY id_lokasi')
    .all(kabupaten) as { id_lokasi: string; nama_perumahan: string }[]
  db.close()

  log(`=== DETAIL SCRAPE: ${kabupaten} (${rows.length} lokasi) ===`)

  let sudahAda = 0
  let baru = 0
  let gagal = 0
  const belum = rows.filter(r => !hasDetail(r.id_lokasi))
  sudahAda = rows.length - belum.length

  log(`Sudah ada detail: ${sudahAda}, perlu scrape: ${belum.length}`)

  for (let i = 0; i < belum.length; i++) {
    const { id_lokasi, nama_perumahan } = belum[i]
    log(`[${i + 1}/${belum.length}] ${id_lokasi}: ${nama_perumahan}`)

    const detail = await fetchDetail(id_lokasi)
    if (detail) {
      try {
        upsertDetail(detail)
        baru++
      } catch (err: any) {
        log(`  ERROR upsert: ${err.message}`)
        gagal++
      }
    } else {
      gagal++
    }

    if (i < belum.length - 1) {
      await new Promise(r => setTimeout(r, 1500))
    }

    if ((i + 1) % 20 === 0) {
      log(`Progress: ${i + 1}/${belum.length} (baru: ${baru}, gagal: ${gagal})`)
    }
  }

  log('')
  log('=== SELESAI ===')
  log(`Kabupaten: ${kabupaten}`)
  log(`Total: ${rows.length}, Sudah: ${sudahAda}, Baru: ${baru}, Gagal: ${gagal}`)

  closeDb()
}

const kabupaten = process.argv[2] || 'KAB GARUT'
scrapeDetailsByKabupaten(kabupaten).catch(e => {
  console.error('FATAL:', e)
  closeDb()
  process.exit(1)
})
