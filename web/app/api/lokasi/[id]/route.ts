import { NextRequest, NextResponse } from 'next/server'
import { getLokasiDetail } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const detail = getLokasiDetail(params.id)
  if (!detail) {
    return NextResponse.json({ error: 'Lokasi tidak ditemukan' }, { status: 404 })
  }
  return NextResponse.json(detail)
}
