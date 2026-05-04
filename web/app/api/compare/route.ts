import { NextRequest, NextResponse } from 'next/server'
import { getLokasiList } from '@/lib/db'
import { parseCoordinate, haversineDistance } from '@/lib/geo'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const ids = searchParams.get('ids')?.split(',').filter(Boolean)
  if (!ids || ids.length === 0) {
    return NextResponse.json({ data: [] })
  }

  const lat = searchParams.get('lat') ? Number(searchParams.get('lat')) : undefined
  const lng = searchParams.get('lng') ? Number(searchParams.get('lng')) : undefined

  const result = getLokasiList({
    compare_ids: ids,
    sisa_only: false,
    per_page: 10,
  })

  const detailed = result.data.map((row: any) => {
    if (lat !== undefined && lng !== undefined) {
      const coord = parseCoordinate(row.koordinat)
      if (coord) {
        row.distance = haversineDistance(lat, lng, coord.lat, coord.lng)
      }
    }
    return row
  })

  return NextResponse.json({ data: detailed })
}
