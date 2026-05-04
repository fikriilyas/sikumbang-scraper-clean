import * as cron from 'node-cron'
import { initDb, closeDb } from './db/client'
import { upsertLokasi, upsertDetail, getAllLokasiIds, getStats, hasDetail } from './db/repository'
import { scrapeAllLokasi } from './scraper/homepage'
import { scrapeDetails } from './scraper/detail'
import fs from 'fs'
import path from 'path'

const LOG_DIR = path.join(__dirname, '..', '..', 'logs')

function log(msg: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19)
  const line = `[${ts}] ${msg}`
  console.log(line)

  try {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true })
    const logFile = path.join(LOG_DIR, `scheduler-${new Date().toISOString().slice(0, 10)}.log`)
    fs.appendFileSync(logFile, line + '\n')
  } catch {}
}

async function runScrape(): Promise<void> {
  const startTime = Date.now()
  log('=== SCHEDULED SCRAPE START ===')

  try {
    initDb()

    // Phase 1: Daftar lokasi
    log('Phase 1: Mengambil daftar lokasi...')
    const allLokasi = await scrapeAllLokasi(undefined, 2000)
    log(`Dapat ${allLokasi.length} lokasi`)

    const existingIds = getAllLokasiIds()
    let baru = 0
    let update = 0
    let errorList: string[] = []

    for (const item of allLokasi) {
      const isNew = upsertLokasi(item)
      if (isNew) baru++
      else update++
    }
    log(`DB: ${baru} baru, ${update} update`)

    // Phase 2: Detail lokasi (cek yang belum punya detail dulu)
    log('Phase 2: Mengambil detail...')
    // Prioritaskan lokasi baru
    const lokasiBaru = allLokasi.filter((l) => !hasDetail(l.idLokasi))

    const lokasiLama = allLokasi.filter((l) => !lokasiBaru.includes(l))

    // Scrape lokasi baru dulu
    const idsBaru = lokasiBaru.map((l) => l.idLokasi)
    const idsLama = lokasiLama.slice(0, 10).map((l) => l.idLokasi) // refresh 10 lama per hari

    const idsToScrape = [...idsBaru, ...idsLama]
    log(`${idsBaru.length} baru + ${idsLama.length} refresh = ${idsToScrape.length} total`)

    const detailsMap = await scrapeDetails(idsToScrape, 100, (cur, total) => {
      if (cur % 10 === 0 || cur === total) {
        log(`Detail progress: ${cur}/${total}`)
      }
    })

    let tipeBaru = 0
    for (const [id, detail] of detailsMap) {
      try {
        const result = upsertDetail(detail)
        tipeBaru += result.tipeBaru
      } catch (err: any) {
        errorList.push(`${id}: ${err.message}`)
      }
    }

    log(`Detail: ${detailsMap.size} berhasil, ${tipeBaru} tipe rumah`)

    const stats = getStats()
    log('')
    log('=== STATISTIK ===')
    log(`Total lokasi: ${stats.totalLokasi}`)
    log(`Total tipe rumah: ${stats.totalTipe}`)
    log(`Unit subsidi: ${stats.totalSubsidi}`)
    log(`Unit terjual: ${stats.totalTerjual}`)
    log(`Sisa tersedia: ${stats.sisaTersedia}`)
    if (errorList.length > 0) log(`Errors: ${errorList.length}`)

    const durasi = ((Date.now() - startTime) / 1000).toFixed(1)
    log(`Durasi: ${durasi} detik`)
  } catch (err: any) {
    log(`FATAL ERROR: ${err.message}`)
    console.error(err)
  } finally {
    closeDb()
  }

  log('=== SCHEDULED SCRAPE END ===')
  log('')
}

// Jadwal: setiap hari jam 06:00 dan 18:00 WIB (23:00 dan 11:00 UTC)
const JADWAL_1 = '0 23 * * *'    // 06:00 WIB
const JADWAL_2 = '0 11 * * *'    // 18:00 WIB

log('Scheduler started')
log(`Jadwal 1: ${JADWAL_1} (06:00 WIB)`)
log(`Jadwal 2: ${JADWAL_2} (18:00 WIB)`)
log('Menunggu jadwal...')
log('')

cron.schedule(JADWAL_1, () => {
  log('Jadwal 1 terpicu (06:00 WIB)')
  runScrape()
})

cron.schedule(JADWAL_2, () => {
  log('Jadwal 2 terpicu (18:00 WIB)')
  runScrape()
})

// Jaga proses tetap berjalan
process.on('SIGINT', () => {
  log('Scheduler dihentikan (SIGINT)')
  process.exit(0)
})

process.on('SIGTERM', () => {
  log('Scheduler dihentikan (SIGTERM)')
  process.exit(0)
})
