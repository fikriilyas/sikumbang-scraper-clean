import { initDb, closeDb, getDb } from './db/client'
import { upsertLokasi } from './db/repository'
import { fetchPage } from './scraper/homepage'

function log(msg: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19)
  console.log(`[${ts}] ${msg}`)
}

async function scrapeAllIncremental(): Promise<void> {
  initDb()
  log('=== FULL LISTING SCRAPE ===')

  const firstPage = await fetchPage(1)
  if (!firstPage) {
    log('GAGAL: Halaman 1')
    closeDb()
    return
  }

  const totalPages = firstPage.maxPage
  log(`Total halaman: ${totalPages}`)

  let totalBaru = 0
  let totalUpdate = 0
  let processed = 0

  // Save page 1
  for (const item of firstPage.listLokasi) {
    const isNew = upsertLokasi(item)
    if (isNew) totalBaru++; else totalUpdate++
    processed++
  }
  log(`Page 1/${totalPages}: ${firstPage.listLokasi.length} lokasi (total: ${processed})`)

  // Pages 2+
  for (let page = 2; page <= totalPages; page++) {
    const data = await fetchPage(page)
    if (!data) {
      log(`Page ${page}: SKIP (gagal)`)
      continue
    }

    for (const item of data.listLokasi) {
      const isNew = upsertLokasi(item)
      if (isNew) totalBaru++; else totalUpdate++
      processed++
    }

    if (page % 50 === 0 || page === totalPages) {
      const db = getDb()
      const totalDb = (db.prepare('SELECT COUNT(*) as c FROM lokasi').get() as any).c
      log(`Page ${page}/${totalPages}: ${data.listLokasi.length} (total processed: ${processed}, DB: ${totalDb}, baru: ${totalBaru}, update: ${totalUpdate})`)
    }

    // Delay 500ms between pages
    await new Promise(r => setTimeout(r, 500))
  }

  const db = getDb()
  const totalDb = (db.prepare('SELECT COUNT(*) as c FROM lokasi').get() as any).c
  const distinctDb = (db.prepare('SELECT COUNT(DISTINCT id_lokasi) as c FROM lokasi').get() as any).c

  log('')
  log('=== SELESAI ===')
  log(`Total halaman: ${totalPages}`)
  log(`Total diproses: ${processed}`)
  log(`Total di DB: ${totalDb}`)
  log(`Unique di DB: ${distinctDb}`)
  log(`Baru: ${totalBaru}`)
  log(`Update: ${totalUpdate}`)

  closeDb()
}

scrapeAllIncremental().catch(e => {
  console.error('FATAL:', e)
  closeDb()
})
