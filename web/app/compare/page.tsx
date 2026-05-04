'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface CompareItem {
  id_lokasi: string
  nama_perumahan: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  developer: string
  asosiasi: string | null
  koordinat: string | null
  foto_url: string | null
  subsidi: number
  terjual: number
  sisa: number
  harga_min: number | null
  luas_tanah_min: number | null
  luas_bangunan_min: number | null
  distance?: number
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-8"><div className="animate-pulse h-96 bg-gray-200 rounded-xl" /></div>}>
      <CompareContent />
    </Suspense>
  )
}

function CompareContent() {
  const searchParams = useSearchParams()
  const [items, setItems] = useState<CompareItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ids = searchParams.get('ids')
    if (!ids) { setLoading(false); return }

    const fetchCompare = async () => {
      try {
        const params = new URLSearchParams({ ids })
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (pos) => {
            params.set('lat', String(pos.coords.latitude))
            params.set('lng', String(pos.coords.longitude))
            const res = await fetch(`/api/compare?${params}`)
            const data = await res.json()
            setItems(data.data || [])
            setLoading(false)
          }, async () => {
            const res = await fetch(`/api/compare?${params}`)
            const data = await res.json()
            setItems(data.data || [])
            setLoading(false)
          }, { timeout: 5000 })
        } else {
          const res = await fetch(`/api/compare?${params}`)
          const data = await res.json()
          setItems(data.data || [])
          setLoading(false)
        }
      } catch {
        setLoading(false)
      }
    }

    fetchCompare()
  }, [searchParams])

  const formatRp = (n: number | null) => n ? `Rp ${(n / 1e6).toFixed(0)} jt` : '-'
  const formatKm = (km?: number) => {
    if (km === undefined) return '-'
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-96 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h2 className="text-xl font-semibold text-gray-600 mb-2">Belum ada rumah untuk dibandingkan</h2>
        <p className="text-gray-400 mb-4">Pilih 2-3 rumah dari halaman beranda untuk dibandingkan</p>
        <Link href="/" className="text-primary hover:underline">Kembali ke beranda</Link>
      </div>
    )
  }

  const rows: { label: string; getValue: (item: CompareItem) => React.ReactNode }[] = [
    { label: 'Nama', getValue: (i) => <span className="font-semibold">{i.nama_perumahan}</span> },
    { label: 'Lokasi', getValue: (i) => `${i.kabupaten}, ${i.provinsi}` },
    { label: 'Developer', getValue: (i) => i.developer },
    { label: 'Harga Mulai', getValue: (i) => <span className="font-bold text-primary">{formatRp(i.harga_min)}</span> },
    { label: 'Luas Tanah', getValue: (i) => i.luas_tanah_min ? `${i.luas_tanah_min} m²` : '-' },
    { label: 'Luas Bangunan', getValue: (i) => i.luas_bangunan_min ? `${i.luas_bangunan_min} m²` : '-' },
    { label: 'Unit Subsidi', getValue: (i) => i.subsidi },
    { label: 'Terjual', getValue: (i) => i.terjual },
    { label: 'Sisa', getValue: (i) => <span className="font-bold text-green-700">{i.sisa}</span> },
    { label: 'Jarak', getValue: (i) => formatKm(i.distance) },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-primary">Perbandingan Rumah</h1>
        <Link href="/" className="text-sm text-gray-500 hover:text-primary">
          &larr; Kembali
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left p-3 bg-gray-50 border border-gray-200 text-sm text-gray-600 w-36">Kriteria</th>
              {items.map((item) => (
                <th key={item.id_lokasi} className="p-3 bg-gray-50 border border-gray-200 text-center min-w-[200px]">
                  <div className="flex flex-col items-center gap-2">
                    {item.foto_url && (
                      <img
                        src={`https://sikumbang.tapera.go.id${item.foto_url}`}
                        alt={item.nama_perumahan}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    )}
                    <Link href={`/rumah/${item.id_lokasi}`} className="text-sm font-semibold text-primary hover:underline">
                      {item.nama_perumahan}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="p-3 border border-gray-200 text-sm font-medium text-gray-700 bg-white">{row.label}</td>
                {items.map((item) => (
                  <td key={item.id_lokasi} className="p-3 border border-gray-200 text-sm text-center">
                    {row.getValue(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="p-3 border border-gray-200" />
              {items.map((item) => (
                <td key={item.id_lokasi} className="p-3 border border-gray-200 text-center">
                  <Link
                    href={`/rumah/${item.id_lokasi}`}
                    className="inline-block text-sm bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90"
                  >
                    Lihat Detail
                  </Link>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
