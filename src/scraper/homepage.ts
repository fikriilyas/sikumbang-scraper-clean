import { HomepageData, LokasiListItem } from '../types'
import { parseHomepageData } from './parser'

const BASE_URL = 'https://sikumbang.tapera.go.id'

function log(msg: string): void {
  console.log(`[homepage] ${new Date().toISOString()} ${msg}`)
}

export async function fetchPage(page: number): Promise<HomepageData | null> {
  const url = `${BASE_URL}?page=${page}`
  log(`Fetching page ${page}: ${url}`)
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      signal: AbortSignal.timeout(30000),
    })
    if (!res.ok) {
      log(`HTTP ${res.status} for page ${page}`)
      return null
    }
    const html = await res.text()
    return parseHomepageData(html)
  } catch (err: any) {
    log(`Error fetching page ${page}: ${err.message}`)
    return null
  }
}

export async function scrapeAllLokasi(
  maxPages?: number,
  delayMs: number = 100
): Promise<LokasiListItem[]> {
  const allItems: LokasiListItem[] = []
  let page = 1
  let totalPages = 1

  const firstPage = await fetchPage(1)
  if (!firstPage) {
    log('Gagal fetch halaman pertama, aborting')
    return []
  }

  totalPages = firstPage.maxPage
  if (maxPages) totalPages = Math.min(totalPages, maxPages)

  allItems.push(...firstPage.listLokasi)
  log(`Page 1/${totalPages}: ${firstPage.listLokasi.length} lokasi`)

  for (page = 2; page <= totalPages; page++) {
    await sleep(delayMs)
    const data = await fetchPage(page)
    if (!data) {
      log(`Skip page ${page} (gagal)`)
      continue
    }
    allItems.push(...data.listLokasi)
    log(`Page ${page}/${totalPages}: ${data.listLokasi.length} lokasi (total: ${allItems.length})`)
  }

  const uniqueMap = new Map<string, LokasiListItem>()
  for (const item of allItems) {
    uniqueMap.set(item.idLokasi, item)
  }

  log(`Total unik: ${uniqueMap.size} lokasi dari ${allItems.length} item`)
  return Array.from(uniqueMap.values())
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
