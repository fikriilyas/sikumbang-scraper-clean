'use client'

import Link from 'next/link'
import { formatDistance } from '@/lib/geo'

interface LokasiCardProps {
  id_lokasi: string
  nama_perumahan: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  developer: string
  foto_url: string | null
  subsidi: number
  terjual: number
  sisa: number
  harga_min: number | null
  luas_tanah_min?: number | null
  luas_bangunan_min?: number | null
  koordinat: string | null
  distance?: number
  isCompare?: boolean
  onToggleCompare?: (id: string) => void
  compareIds: string[]
}

export default function LokasiCard({
  id_lokasi, nama_perumahan, provinsi, kabupaten, kecamatan, developer,
  foto_url, subsidi, terjual, sisa, harga_min,
  luas_tanah_min, luas_bangunan_min, distance,
  isCompare, onToggleCompare, compareIds,
}: LokasiCardProps) {
  const isSelected = compareIds.includes(id_lokasi)
  const canCompare = compareIds.length < 3 || isSelected
  const persenTerjual = (subsidi + terjual) > 0 ? Math.round((terjual / (subsidi + terjual)) * 100) : 0

  return (
    <div className={`bg-white rounded-xl border ${isSelected ? 'border-accent ring-2 ring-accent/30' : 'border-gray-200'} shadow-sm hover:shadow-md transition-all overflow-hidden`}>
      <div className="relative h-40 bg-gray-100">
        {foto_url ? (
          <img
            src={`https://sikumbang.tapera.go.id${foto_url}`}
            alt={nama_perumahan}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="absolute top-2 left-2">
          {distance !== undefined && (
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium shadow">
              {formatDistance(distance)}
            </span>
          )}
        </div>
        <div className="absolute top-2 right-2">
          <span className={`text-xs px-2 py-1 rounded-full font-medium shadow ${
            sisa > 50 ? 'bg-green-500 text-white' :
            sisa > 10 ? 'bg-accent text-primary' :
            'bg-red-500 text-white'
          }`}>
            {sisa} sisa
          </span>
        </div>
      </div>

      <div className="p-3">
        <Link href={`/rumah/${id_lokasi}`} className="hover:text-primary/80">
          <h3 className="font-semibold text-primary text-sm leading-tight line-clamp-2">{nama_perumahan}</h3>
        </Link>
        <p className="text-xs text-gray-500 mt-1 truncate">{kabupaten}, {provinsi}</p>
        <p className="text-xs text-gray-400 truncate">{developer}</p>

        <div className="flex items-center justify-between mt-2">
          <div>
            {harga_min ? (
              <p className="text-sm font-bold text-primary">Rp{(harga_min / 1e6).toFixed(0)}jt</p>
            ) : (
              <p className="text-xs text-gray-400">-</p>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            {luas_tanah_min && <span>{luas_tanah_min}m²</span>}
            {luas_bangunan_min && <span>/{luas_bangunan_min}m²</span>}
          </div>
        </div>

        <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full ${persenTerjual >= 100 ? 'bg-red-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(persenTerjual, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between mt-3">
          <Link
            href={`/rumah/${id_lokasi}`}
            className="text-xs bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Detail
          </Link>
          <button
            onClick={() => onToggleCompare?.(id_lokasi)}
            disabled={!canCompare && !isSelected}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              isSelected
                ? 'bg-accent text-primary border-accent font-medium'
                : canCompare
                  ? 'border-gray-300 text-gray-500 hover:border-gray-400'
                  : 'border-gray-200 text-gray-300 cursor-not-allowed'
            }`}
          >
            {isSelected ? '✓ Dipilih' : 'Bandingkan'}
          </button>
        </div>
      </div>
    </div>
  )
}
