import { NextRequest, NextResponse } from 'next/server'
import { getLokasiList, getMapMarkers, getProvinsiList, getKabupatenList } from '@/lib/db'
import { parseCoordinate, haversineDistance } from '@/lib/geo'
import type { FilterParams } from '@/lib/types'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const action = searchParams.get('action')

  if (action === 'provinsi') {
    return NextResponse.json(getProvinsiList())
  }

  if (action === 'kabupaten') {
    const provinsi = searchParams.get('provinsi') || undefined
    return NextResponse.json(getKabupatenList(provinsi))
  }

  if (action === 'markers') {
    const markers = getMapMarkers()
    return NextResponse.json(markers)
  }

  const filters: FilterParams = {
    search: searchParams.get('search') || undefined,
    provinsi: searchParams.get('provinsi') || undefined,
    kabupaten: searchParams.get('kabupaten') || undefined,
    harga_min: searchParams.get('harga_min') ? Number(searchParams.get('harga_min')) : undefined,
    harga_max: searchParams.get('harga_max') ? Number(searchParams.get('harga_max')) : undefined,
    luas_tanah_min: searchParams.get('luas_tanah_min') ? Number(searchParams.get('luas_tanah_min')) : undefined,
    luas_bangunan_min: searchParams.get('luas_bangunan_min') ? Number(searchParams.get('luas_bangunan_min')) : undefined,
    kamar_tidur: searchParams.get('kamar_tidur') ? Number(searchParams.get('kamar_tidur')) : undefined,
    sisa_only: searchParams.get('sisa_only') !== 'false',
    sort: (searchParams.get('sort') as FilterParams['sort']) || 'terbaru',
    lat: searchParams.get('lat') ? Number(searchParams.get('lat')) : undefined,
    lng: searchParams.get('lng') ? Number(searchParams.get('lng')) : undefined,
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
    per_page: searchParams.get('per_page') ? Number(searchParams.get('per_page')) : 20,
    compare_ids: searchParams.get('compare_ids')?.split(',').filter(Boolean) || undefined,
  }

  const result = getLokasiList(filters)

  if (filters.lat !== undefined && filters.lng !== undefined) {
    result.data = result.data.map((row: any) => {
      const coord = parseCoordinate(row.koordinat)
      if (coord) {
        row.distance = haversineDistance(filters.lat!, filters.lng!, coord.lat, coord.lng)
      }
      return row
    })

    if (filters.sort === 'jarak') {
      result.data.sort((a: any, b: any) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
      const p = filters.page ?? 1
      const pp = filters.per_page ?? 20
      const start = (p - 1) * pp
      result.data = result.data.slice(start, start + pp)
      result.page = p
      result.per_page = pp
      result.total_pages = Math.ceil(result.total / pp)
    }
  }

  return NextResponse.json(result)
}
