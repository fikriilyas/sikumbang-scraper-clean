import { DetailLokasiData } from '../types'
import { parseDetailData } from './parser'

const BASE_URL = 'https://sikumbang.tapera.go.id'

function log(msg: string): void {
  console.log(`[detail] ${new Date().toISOString()} ${msg}`)
}

export async function fetchDetail(
  idLokasi: string
): Promise<DetailLokasiData | null> {
  const url = `${BASE_URL}/lokasi-perumahan/${idLokasi}`
  log(`Fetching: ${url}`)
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
      log(`HTTP ${res.status} for ${idLokasi}`)
      return null
    }
    const html = await res.text()
    return parseDetailData(html)
  } catch (err: any) {
    log(`Error fetching ${idLokasi}: ${err.message}`)
    return null
  }
}

export async function scrapeDetails(
  idLokasiList: string[],
  delayMs: number = 100,
  onProgress?: (current: number, total: number, id: string) => void
): Promise<Map<string, DetailLokasiData>> {
  const results = new Map<string, DetailLokasiData>()
  const total = idLokasiList.length

  for (let i = 0; i < total; i++) {
    const id = idLokasiList[i]
    if (onProgress) onProgress(i + 1, total, id)

    const detail = await fetchDetail(id)
    if (detail) {
      results.set(id, detail)
    }

    if (i < total - 1) {
      await sleep(delayMs)
    }
  }

  log(`Selesai: ${results.size}/${total} detail berhasil`)
  return results
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
