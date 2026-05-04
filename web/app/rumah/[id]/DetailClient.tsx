'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useState, useEffect } from 'react'

const MapSingle = dynamic(() => import('@/components/MapSingle'), { ssr: false })

interface TipeRumah {
  id: number
  status: string
  nama: string
  harga: number
  luas_tanah: number
  luas_bangunan: number
  kamar_tidur: number
  kamar_mandi: number
  foto_tampak: string | null
  foto_denah: string | null
  spesifikasi_atap: string | null
  spesifikasi_dinding: string | null
  spesifikasi_lantai: string | null
  spesifikasi_pondasi: string | null
  jumlah_lantai: number
}

interface Kantor {
  id: number
  alamat: string | null
  nomor: string | null
  no_telp: string | null
  email: string | null
  website: string | null
}

interface DetailData {
  id_lokasi: string
  nama_perumahan: string
  jenis_perumahan: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  kelurahan: string
  developer: string
  asosiasi: string | null
  foto_url: string | null
  koordinat: string | null
  subsidi: number
  terjual: number
  komersil: number
  komersil_terjual: number
  sisa: number
  tipe: TipeRumah[]
  kantor: Kantor[]
}

export default function DetailClient({ detail }: { detail: DetailData }) {
  const [distance, setDistance] = useState<number | null>(null)

  useEffect(() => {
    if (!detail.koordinat || !navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      const parts = detail.koordinat!.split(',').map(Number)
      if (parts.length !== 2) return
      const R = 6371
      const dLat = (parts[0] - pos.coords.latitude) * Math.PI / 180
      const dLng = (parts[1] - pos.coords.longitude) * Math.PI / 180
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(pos.coords.latitude * Math.PI / 180) * Math.cos(parts[0] * Math.PI / 180) * Math.sin(dLng / 2) ** 2
      setDistance(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
    })
  }, [detail.koordinat])

  const fotoBase = 'https://sikumbang.tapera.go.id'
  const persenTerjual = (detail.subsidi + detail.terjual) > 0 ? Math.round((detail.terjual / (detail.subsidi + detail.terjual)) * 100) : 0

  const formatRp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
  const formatKm = (km: number) => km < 1 ? `${Math.round(km * 1000)} m` : km < 100 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-4">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Kembali
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="relative h-56 md:h-72 bg-gray-100">
          {detail.foto_url ? (
            <img src={`${fotoBase}${detail.foto_url}`} alt={detail.nama_perumahan} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h1 className="text-xl md:text-2xl font-bold">{detail.nama_perumahan}</h1>
            <p className="text-sm opacity-90 mt-1">
              {detail.kabupaten}, {detail.provinsi} — {detail.kecamatan}, {detail.kelurahan}
            </p>
          </div>
          {distance !== null && (
            <div className="absolute top-4 right-4 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-full font-medium shadow">
              {formatKm(distance)} dari Anda
            </div>
          )}
        </div>

        <div className="p-4 md:p-6 space-y-6">
          <div className="flex flex-wrap gap-4">
            <div className="bg-gray-50 rounded-lg p-3 flex-1 min-w-[140px]">
              <p className="text-xs text-gray-500">Developer</p>
              <p className="font-medium text-sm text-primary">{detail.developer}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 flex-1 min-w-[140px]">
              <p className="text-xs text-gray-500">Asosiasi</p>
              <p className="font-medium text-sm">{detail.asosiasi || '-'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 flex-1 min-w-[140px]">
              <p className="text-xs text-gray-500">ID Lokasi</p>
              <p className="font-mono text-xs text-gray-600">{detail.id_lokasi}</p>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-primary mb-3">Status Stok</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-700">{detail.subsidi}</p>
                <p className="text-xs text-green-600">Unit Subsidi</p>
              </div>
              <div className="bg-red-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-red-700">{detail.terjual}</p>
                <p className="text-xs text-red-600">Terjual</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-700">{detail.sisa}</p>
                <p className="text-xs text-blue-600">Sisa Tersedia</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-700">{detail.komersil}</p>
                <p className="text-xs text-yellow-600">Komersil</p>
              </div>
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-green-500"
                style={{ width: `${Math.min(persenTerjual, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{persenTerjual}% terjual</p>
          </div>

          {detail.tipe.length > 0 && (
            <div>
              <h2 className="font-semibold text-primary mb-3">Tipe Rumah</h2>
              <div className="space-y-4">
                {detail.tipe.map((t, i) => (
                  <div key={t.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{i + 1}. Tipe {t.nama}</h3>
                        <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${
                          t.status === 'subsidi' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-primary">{formatRp(t.harga)}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs">Luas Tanah</p>
                        <p className="font-medium">{t.luas_tanah} m²</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Luas Bangunan</p>
                        <p className="font-medium">{t.luas_bangunan} m²</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Kamar Tidur</p>
                        <p className="font-medium">{t.kamar_tidur}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Kamar Mandi</p>
                        <p className="font-medium">{t.kamar_mandi}</p>
                      </div>
                    </div>

                    {(t.spesifikasi_atap || t.spesifikasi_dinding || t.spesifikasi_lantai || t.spesifikasi_pondasi) && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs font-medium text-gray-600 mb-2">Spesifikasi Teknis</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {t.spesifikasi_atap && <div><span className="text-gray-500">Atap:</span> {t.spesifikasi_atap}</div>}
                          {t.spesifikasi_dinding && <div><span className="text-gray-500">Dinding:</span> {t.spesifikasi_dinding}</div>}
                          {t.spesifikasi_lantai && <div><span className="text-gray-500">Lantai:</span> {t.spesifikasi_lantai}</div>}
                          {t.spesifikasi_pondasi && <div><span className="text-gray-500">Pondasi:</span> {t.spesifikasi_pondasi}</div>}
                        </div>
                      </div>
                    )}

                    {(t.foto_tampak || t.foto_denah) && (
                      <div className="mt-3 flex gap-2">
                        {t.foto_tampak && (
                          <img src={`${fotoBase}${t.foto_tampak}`} alt="Tampak" className="w-24 h-18 object-cover rounded-lg border" />
                        )}
                        {t.foto_denah && (
                          <img src={`${fotoBase}${t.foto_denah}`} alt="Denah" className="w-24 h-18 object-cover rounded-lg border" />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {detail.koordinat && (
            <div>
              <h2 className="font-semibold text-primary mb-3">Lokasi</h2>
              <div className="h-[300px] rounded-lg overflow-hidden border border-gray-200">
                <MapSingle koordinat={detail.koordinat} nama={detail.nama_perumahan} />
              </div>
            </div>
          )}

          {detail.kantor.length > 0 && (
            <div>
              <h2 className="font-semibold text-primary mb-3">Kantor Pemasaran</h2>
              {detail.kantor.map((k) => (
                <div key={k.id} className="bg-gray-50 rounded-lg p-4 space-y-1 text-sm">
                  {k.alamat && <p><span className="text-gray-500">Alamat:</span> {k.alamat} {k.nomor ? `No. ${k.nomor}` : ''}</p>}
                  <p><span className="text-gray-500">Wilayah:</span> {detail.kecamatan}, {detail.kelurahan}, {detail.kabupaten}</p>
                  {k.no_telp && <p><span className="text-gray-500">Telp:</span> <a href={`tel:${k.no_telp}`} className="text-primary hover:underline">{k.no_telp}</a></p>}
                  {k.email && <p><span className="text-gray-500">Email:</span> <a href={`mailto:${k.email}`} className="text-primary hover:underline">{k.email}</a></p>}
                  {k.website && <p><span className="text-gray-500">Website:</span> <a href={k.website} target="_blank" className="text-primary hover:underline">{k.website}</a></p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
