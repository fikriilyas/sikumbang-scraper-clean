import { initDb, closeDb } from './db/client'
import { upsertLokasi, upsertDetail, getAllLokasiIds, getStats } from './db/repository'
import { scrapeAllLokasi } from './scraper/homepage'
import { scrapeDetails } from './scraper/detail'
import { ScrapeResult } from './types'

const args = process.argv.slice(2)
const DRY_RUN = args.includes('--dry-run')
const MAX_PAGES = args.includes('--pages')
  ? parseInt(args[args.indexOf('--pages') + 1], 10) || undefined
  : 1
const DETAIL_DELAY = parseInt(
  args.includes('--delay')
    ? args[args.indexOf('--delay') + 1]
    : '100',
  10
)

function log(msg: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19)
  console.log(`[${ts}] ${msg}`)
}

async function main(): Promise<void> {
  log('=== SIKUMBANG SCRAPER ===')
  log(`Mode: ${DRY_RUN ? 'DRY RUN (no DB write)' : 'NORMAL'}`)
  log(`Max pages: ${MAX_PAGES === undefined ? 'all' : MAX_PAGES}`)
  log(`Detail delay: ${DETAIL_DELAY}ms`)
  log('')

  const startTime = Date.now()
  const result: ScrapeResult = {
    lokasiBaru: 0,
    lokasiDiupdate: 0,
    tipeBaru: 0,
    errors: [],
    durasiMs: 0,
  }

  if (!DRY_RUN) {
    initDb()
    log('Database initialized')
  }

  // Phase 1: Scrape daftar lokasi dari homepage
  log('Phase 1: Mengambil daftar lokasi...')
  const allLokasi = await scrapeAllLokasi(MAX_PAGES, 2000)
  log(`Dapat ${allLokasi.length} lokasi`)

  // Simpan ke DB
  if (!DRY_RUN) {
    const existingIds = getAllLokasiIds()
    for (const item of allLokasi) {
      const isNew = upsertLokasi(item)
      if (isNew) {
        result.lokasiBaru++
      } else {
        result.lokasiDiupdate++
      }
    }
    log(`DB: ${result.lokasiBaru} baru, ${result.lokasiDiupdate} update`)
  }

  // Phase 2: Scrape detail per lokasi
  log('')
  log('Phase 2: Mengambil detail per lokasi...')
  const idsToScrape = allLokasi.map((l) => l.idLokasi)
  log(`Target: ${idsToScrape.length} lokasi`)

  let successCount = 0
  const detailsMap = await scrapeDetails(idsToScrape, DETAIL_DELAY, (cur, total, id) => {
    if (cur % 5 === 0 || cur === total) {
      log(`Progress: ${cur}/${total} (${Math.round((cur / total) * 100)}%)`)
    }
  })

  log(`Berhasil scrape detail: ${detailsMap.size}/${idsToScrape.length}`)

  // Simpan detail ke DB
  if (!DRY_RUN) {
    for (const [id, detail] of detailsMap) {
      try {
        const { tipeBaru } = upsertDetail(detail)
        result.tipeBaru += tipeBaru
        successCount++
      } catch (err: any) {
        result.errors.push(`Gagal upsert detail ${id}: ${err.message}`)
      }
    }
    log(`Detail tersimpan: ${successCount} lokasi, ${result.tipeBaru} tipe rumah`)
  }

  result.durasiMs = Date.now() - startTime

  log('')
  log('=== HASIL ===')
  log(`Durasi: ${(result.durasiMs / 1000).toFixed(1)} detik`)
  log(`Lokasi baru: ${result.lokasiBaru}`)
  log(`Lokasi update: ${result.lokasiDiupdate}`)
  log(`Tipe rumah: ${result.tipeBaru}`)
  if (result.errors.length > 0) {
    log(`Errors: ${result.errors.length}`)
    result.errors.slice(0, 5).forEach((e) => log(`  - ${e}`))
  }

  if (!DRY_RUN) {
    const stats = getStats()
    log('')
    log('=== STATISTIK DB ===')
    log(`Total lokasi: ${stats.totalLokasi}`)
    log(`Total tipe rumah: ${stats.totalTipe}`)
    log(`Total unit subsidi: ${stats.totalSubsidi}`)
    log(`Total unit terjual: ${stats.totalTerjual}`)
    log(`Sisa tersedia: ${stats.sisaTersedia}`)
  }

  closeDb()
  log('Selesai.')
}

main().catch((err) => {
  console.error('FATAL:', err)
  closeDb()
  process.exit(1)
})
